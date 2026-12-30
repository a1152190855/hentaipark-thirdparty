(function () {
'use strict';
const xhnBase = 'https://xiaohuangniao.me';

Park.register({
  key: 'xiaohuangniao',
  name: '小黄鸟',
  version: '0.1.3',
  minAppVersion: '0.1.0',
  postShortVideos: true,
  type: 'video',
  category: 'other',
  language: 'zh',
  color: '#FACC15',
  description: '小黄鸟公开 Twitter 帖子，支持图文与视频；站点页可切换短视频模式。',
  homepage: xhnBase,
  domains: ['xiaohuangniao.me', 'x.com', 'twitter.com', 'pbs.twimg.com', 'video.twimg.com'],
  imageNetwork: { mode: 'browser', origin: xhnBase, domains: ['pbs.twimg.com'] },
  imageHeaders: { Referer: xhnBase + '/' },
  network: { mode: 'auto', origin: xhnBase, vpnHint: true },
  media: { mode: 'native', scope: 'session', origin: xhnBase, referrerDomains: ['x.com'] },
  defaultFeed: 'hot',
  feeds: [{ key: 'hot', label: '推荐' }, { key: 'new', label: '最新' }],

  async feed(key, { page = 1 } = {}) {
    return xhnPage(this, page, key === 'hot' ? '&minViewCount=10000' : '');
  },

  async search({ keyword = '', page = 1 } = {}) {
    const query = keyword.trim();
    if (!query) return { items: [], page, hasNext: false };
    return xhnPage(this, page, '', query);
  },

  async detail(id, preview) {
    const entry = await xhnFind(this, id);
    const work = preview || entry?.work;
    if (!work) throw Park.error('NOT_FOUND', '帖子不存在');
    const media = Array.isArray(work.media) ? work.media : [];
    return {
      ...work,
      description: work.text || '',
      subtitle: work.text || '',
      cover: work.cover || '',
      pages: media.filter(m => m.type === 'image').length,
      chapters: media.length ? null : [],
      singleChapterId: '_',
      mediaKind: work.mediaKind,
    };
  },

  async chapter(id) {
    const entry = await xhnFind(this, id);
    if (!entry) throw Park.error('NOT_FOUND', '帖子不存在');
    const pages = entry.media.filter(m => m.type === 'image').map(m => ({ url: m.url }));
    if (!pages.length) throw Park.error('UNSUPPORTED', '该帖子没有图片');
    return { pages };
  },

  async videos(id) {
    const entry = await xhnFind(this, id);
    if (!entry) throw Park.error('NOT_FOUND', '帖子不存在');
    if (!entry.urls.length) throw Park.error('UNSUPPORTED', '该帖子没有可播放的视频');
    return entry.urls.map((url, index) => ({
      label: index === 0 ? '原画' : `线路 ${index + 1}`,
      url, preferred: index === 0,
      format: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
      headers: { Referer: 'https://x.com/' },
    }));
  },

  async webVideo(id) {
    const entry = await xhnFind(this, id);
    if (!entry?.work.url) throw Park.error('NOT_FOUND', '帖子不存在');
    // 只作为站内网页播放入口：不跳转推特原帖，图文帖子保持在本站查看。
    return { url: xhnBase + '/tweets', navigationDomains: ['xiaohuangniao.me'], frameDomains: [] };
  },
});

function xhnImage(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hostname !== 'pbs.twimg.com') return '';
    return url.href;
  } catch (_) { return ''; }
}

function xhnEntry(tweet) {
  const id = String(tweet?.id || tweet?.tweet_id || tweet?.tweetId || '');
  if (!id) return null;
  const ext = Array.isArray(tweet.extendedEntities?.media) ? tweet.extendedEntities.media : [];
  const rawMedia = Array.isArray(tweet.mediaUrls) && tweet.mediaUrls.length ? tweet.mediaUrls : ext;
  // GIF（animated_gif）是动图不是视频：不进播放流，只作为图片展示；避免
  // “看起来是图片的帖子出现在播放列表里”，且直链失效时播放会回退跳转推特。
  const firstVideo = rawMedia.find(m => m?.type === 'video' && xhnMedia(m.url)) ||
    ext.find(m => m?.type === 'video' && xhnMedia(m.url));
  const poster = ext.find(m => m?.video_info?.variants?.some(v => v.url === firstVideo?.url)) ||
    ext.find(m => m?.type === 'video') || ext[0];
  const variants = poster?.video_info?.variants || [];
  const hls = variants.filter(v => v.content_type === 'application/x-mpegURL' && xhnMedia(v.url)).map(v => v.url);
  const mp4 = variants.filter(v => v.content_type === 'video/mp4' && xhnMedia(v.url))
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0)).map(v => v.url);
  if (firstVideo && xhnMedia(firstVideo.url)) mp4.unshift(firstVideo.url);
  const orderedMp4 = [...new Set(mp4)];
  const urls = [...new Set([...orderedMp4, ...hls])];

  const media = [], photos = new Set();
  let videoAdded = false;
  for (const item of rawMedia) {
    if (!item) continue;
    if (item.type === 'photo' || item.type === 'animated_gif') {
      const url = xhnImage(item.url || item.media_url_https);
      if (url && !photos.has(url)) {
        photos.add(url);
        media.push({ type: 'image', url, preview: url });
      }
    } else if (item.type === 'video' && urls.length && !videoAdded) {
      videoAdded = true;
      media.push(xhnVideoMedia(orderedMp4[0] || hls[0] || '', poster));
    }
  }
  if (!videoAdded && urls.length) media.push(xhnVideoMedia(orderedMp4[0] || hls[0] || '', poster));
  if (!media.length) return null;

  const first = media[0];
  const author = tweet.author || {};
  const text = String(tweet.text || tweet.tweet_text || '').trim();
  const tweetId = String(tweet.tweetId || tweet.tweet_id || id);
  const size = poster?.sizes?.medium || poster?.sizes?.large;
  const firstPhoto = rawMedia.find(m => m?.type === 'photo');
  const width = Number(firstPhoto?.width || size?.w || firstVideo?.width) || 0;
  const height = Number(firstPhoto?.height || size?.h || firstVideo?.height) || 0;
  const work = {
    id,
    title: (text.split('\n')[0] || `@${author.userName || 'Twitter'} 的帖子`).slice(0, 120),
    text, subtitle: text,
    cover: first.preview || '',
    coverAspect: width > 0 && height > 0 ? width / height : 16 / 9,
    authors: author.name ? [author.name] : [], uploader: author.userName || '',
    uploaded: tweet.tweetCreatedAt || tweet.created_at || '',
    likes: Number(tweet.likeCount || tweet.likes_count || 0), views: Number(tweet.viewCount || tweet.views_count || 0),
    url: `https://x.com/i/status/${tweetId}`,
    media,
    mediaKind: first.type === 'video' ? 'video' : 'comic',
    presentation: 'post',
    pages: media.length,
  };
  return { work, media, urls };
}

function xhnVideoMedia(url, poster) {
  return {
    type: 'video', url,
    format: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
    preview: xhnImage(poster?.media_url_https || poster?.url),
    headers: { Referer: 'https://x.com/' },
  };
}

function xhnMedia(url) {
  return /^https:\/\/video\.twimg\.com\/[^?#]+\.(?:mp4|m3u8)(?:\?tag=\d+)?$/i.test(url);
}

async function xhnRequest(source, path) {
  const result = await source.http.json(xhnBase + '/api/' + path, {
    headers: { Accept: 'application/json', Referer: xhnBase + '/tweets' },
  });
  const data = result?.data;
  if (!Array.isArray(data?.tweets)) throw Park.error('PARSE', '加载失败');
  return data;
}

async function xhnPage(source, page, filter, keyword) {
  const path = keyword ? `search/tweets?q=${encodeURIComponent(keyword)}&` : 'tweet?';
  const data = await xhnRequest(source, `${path}page=${page}&limit=20${filter}`);
  const entries = data.tweets.filter(t => page === 1 || !t.isPinned).map(xhnEntry).filter(Boolean);
  const ids = new Set(entries.map(e => e.work.id));
  const previous = source.store.get('clips', []).filter(e => !ids.has(e.work.id));
  source.store.set('clips', entries.concat(previous).slice(0, 200));
  const total = Number(data.totalPages);
  const hasNext = Number.isFinite(total) && total > 0 ? page < total : Boolean(data.hasNext);
  return { items: entries.map(e => e.work), page, hasNext };
}

async function xhnFind(source, id) {
  const key = String(id || '').trim();
  if (!key) return null;
  const hit = source.store.get('clips', []).find(e => e.work.id === key);
  if (hit) return hit;
  for (const path of ['tweet?page=1&limit=40', 'requestdb?type=hot-tweets&limit=20']) {
    let rows;
    try {
      const result = await source.http.json(xhnBase + '/api/' + path, { headers: { Accept: 'application/json', Referer: xhnBase + '/' } });
      rows = result?.data?.tweets || result?.data;
    } catch (_) { continue; }
    if (!Array.isArray(rows)) continue;
    const entry = xhnEntry(rows.find(t => [t.id, t.tweetId, t.tweet_id].includes(key)));
    if (entry) {
      source.store.set('clips', [entry, ...source.store.get('clips', []).filter(e => e.work.id !== key)].slice(0, 200));
      return entry;
    }
  }
  return null;
}
})();
