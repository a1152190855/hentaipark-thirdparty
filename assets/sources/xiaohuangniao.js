(function () {
'use strict';
const xhnBase = 'https://xiaohuangniao.me';

Park.register({
  key: 'xiaohuangniao',
  name: '小黄鸟',
  version: '0.0.5',
  minAppVersion: '0.1.0',
  type: 'video',
  category: 'shortvideo',
  language: 'zh',
  color: '#FACC15',
  description: '小黄鸟公开 Twitter 短视频，支持热门、最新和关键词搜索。',
  homepage: xhnBase,
  domains: ['xiaohuangniao.me'],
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
    if (!work) throw Park.error('NOT_FOUND', '影片不存在');
    return { ...work, chapters: null, singleChapterId: '_', description: work.title };
  },

  async videos(id) {
    const entry = await xhnFind(this, id);
    if (!entry) throw Park.error('NOT_FOUND', '影片不存在');
    return entry.urls.map((url, index) => ({
      label: index === 0 ? '原画' : `线路 ${index + 1}`,
      url, preferred: index === 0,
      format: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
      headers: { Referer: 'https://x.com/' },
    }));
  },

  async webVideo(id) {
    const entry = await xhnFind(this, id);
    if (!entry?.work.url) throw Park.error('NOT_FOUND', '影片不存在');
    return { url: entry.work.url, navigationDomains: ['x.com', 'twitter.com'], frameDomains: [] };
  },
});

function xhnEntry(tweet) {
  const id = String(tweet?.id || tweet?.tweet_id || tweet?.tweetId || '');
  if (!id || !Array.isArray(tweet.mediaUrls)) return null;
  const first = tweet.mediaUrls.find(m => m?.type === 'video' && xhnMedia(m.url));
  const ext = Array.isArray(tweet.extendedEntities?.media) ? tweet.extendedEntities.media : [];
  const poster = ext.find(m => m?.video_info?.variants?.some(v => v.url === first?.url)) ||
    ext.find(m => m?.type === 'video') || ext[0];
  const variants = poster?.video_info?.variants || [];
  const urls = variants.filter(v => v.content_type === 'video/mp4' && xhnMedia(v.url))
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0)).map(v => v.url);
  if (first) urls.unshift(first.url);
  // 部分原帖的 MP4 线路被源站拒绝，HLS 仍可播放和下载，作为备用线路附在后面。
  for (const variant of variants) {
    if (variant.content_type === 'application/x-mpegURL' && xhnMedia(variant.url)) urls.push(variant.url);
  }
  const unique = [...new Set(urls)];
  if (!unique.length) return null;
  const size = poster?.sizes?.medium || poster?.sizes?.large;
  const width = size?.w || first?.width, height = size?.h || first?.height;
  const author = tweet.author || {};
  const text = String(tweet.text || tweet.tweet_text || '').trim();
  const tweetId = String(tweet.tweetId || tweet.tweet_id || id);
  const work = {
    id, title: (text.split('\n')[0] || `@${author.userName || 'Twitter'} 的视频`).slice(0, 120),
    cover: poster?.url || '', coverAspect: width > 0 && height > 0 ? width / height : 16 / 9,
    authors: author.name ? [author.name] : [], uploader: author.userName || '',
    uploaded: tweet.tweetCreatedAt || tweet.created_at || '',
    likes: Number(tweet.likeCount || tweet.likes_count || 0), views: Number(tweet.viewCount || tweet.views_count || 0),
    url: `https://x.com/i/status/${tweetId}`, mediaKind: 'video', contentDomain: 'shortvideo',
  };
  return { work, urls: unique };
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
  // 安卓连续流可在新的脚本实例直接调用 videos，不会先请求 detail。
  const ids = new Set(entries.map(e => e.work.id));
  const previous = source.store.get('clips', []).filter(e => !ids.has(e.work.id));
  source.store.set('clips', entries.concat(previous).slice(0, 200));
  return { items: entries.map(e => e.work), page, hasNext: page < Number(data.totalPages) };
}

async function xhnFind(source, id) {
  const key = String(id || '').trim();
  if (!key) return null;
  const hit = source.store.get('clips', []).find(e => e.work.id === key);
  if (hit) return hit;
  // 新实例的 store 可能还没落盘（翻页写入是异步的），直接向接口回查一次。
  for (const path of [`tweet?page=1&limit=40`, 'requestdb?type=hot-tweets&limit=20']) {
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
