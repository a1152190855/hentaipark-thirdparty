const xhnCache = new Map();

function xhnRemember(tweets) {
  for (const tweet of tweets) {
    if (!tweet || typeof tweet !== 'object') continue;
    for (const candidate of [tweet.id, tweet.tweet_id, tweet.tweetId]) {
      const k = String(candidate || '').trim();
      if (k) xhnCache.set(k, tweet);
    }
  }
  while (xhnCache.size > 200) xhnCache.delete(xhnCache.keys().next().value);
}

Park.register({
  key: 'xiaohuangniao',
  name: '小黄鸟',
  version: '0.0.3',
  minAppVersion: '0.1.0',
  type: 'video',
  category: 'shortvideo',
      language: 'zh',
  color: '#FACC15',
  description: '小黄鸟公开 Twitter 短视频，支持热门、最新和关键词搜索。',
  homepage: 'https://xiaohuangniao.me',
  domains: ['xiaohuangniao.me'],
  imageNetwork: { mode: 'browser', origin: 'https://xiaohuangniao.me', domains: ['pbs.twimg.com'] },
  imageHeaders: { Referer: 'https://xiaohuangniao.me/' },
  network: { mode: 'auto', origin: 'https://xiaohuangniao.me', vpnHint: true },
  media: { mode: 'native', origin: 'https://xiaohuangniao.me', domains: ['video.twimg.com'] },
  defaultFeed: 'hot',
  feeds: [
    { key: 'hot', label: '推荐' },
    { key: 'new', label: '最新' },
  ],

  async feed(key, { page }) {
    if (page !== 1) return { items: [], hasNext: false };
    const type = key === 'new' ? 'list-tweets' : 'hot-tweets';
    const data = await xhnRequest.call(this, `${type}&limit=40`);
    const tweets = xhnTweets(data);
    xhnRemember(tweets);
    return { items: tweets.map(xhnWork).filter(Boolean), page: 1, hasNext: false };
  },

  async search({ keyword = '', page = 1 } = {}) {
    if (page !== 1) return { items: [], hasNext: false };
    const data = await xhnRequest.call(this, `search-tweets&query=${encodeURIComponent(keyword)}&limit=40`);
    const tweets = xhnTweets(data);
    xhnRemember(tweets);
    return { items: tweets.map(xhnWork).filter(Boolean), page: 1, hasNext: false };
  },

  async detail(id, preview) {
    const key = String(id || '').trim();
    if (!key) throw Park.error('NOT_FOUND', '影片不存在');
    const tweet = await xhnFindTweet(this, key);
    const work = tweet ? xhnWork(tweet) : preview;
    if (!work) throw Park.error('NOT_FOUND', '影片不存在');
    return { ...work, chapters: null, singleChapterId: '_', description: tweet ? String(tweet.text || work.title) : work.title };
  },

  async videos(id) {
    const key = String(id || '').trim();
    const tweet = await xhnFindTweet(this, key);
    if (!tweet) throw Park.error('NOT_FOUND', '影片不存在');
    const urls = xhnVideoUrls(tweet);
    if (!urls.length) throw Park.error('UNSUPPORTED', '未找到可解析的视频直链');
    return urls.map((item, index) => ({
      label: index === 0 ? '原画' : `线路 ${index + 1}`,
      url: item,
      format: item.includes('.m3u8') ? 'hls' : undefined,
      headers: { Referer: 'https://xiaohuangniao.me/' },
    }));
  },

  async webVideo(id) {
    const key = String(id || '').trim();
    const tweet = await xhnFindTweet(this, key).catch(() => null);
    const statusId = tweet && (tweet.tweetId || tweet.tweet_id) ? String(tweet.tweetId || tweet.tweet_id) : key;
    return {
      url: `https://x.com/i/status/${statusId}`,
      navigationDomains: ['x.com', 'twitter.com'],
      frameDomains: [],
    };
  },
});

async function xhnRequest(query) {
  return this.http.json(`https://xiaohuangniao.me/api/requestdb?type=${query}`, {
    headers: {
      Accept: 'application/json',
      Referer: 'https://xiaohuangniao.me/',
      Origin: 'https://xiaohuangniao.me',
    },
  });
}

function xhnTweets(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.tweets)) return data.tweets;
  if (data && data.tweet) return [data.tweet];
  return data && data.tweet_id ? [data] : [];
}

function xhnVideoUrls(tweet) {
  const media = Array.isArray(tweet && tweet.mediaUrls) ? tweet.mediaUrls : [];
  const seen = new Set();
  const urls = [];
  for (const item of media.slice().sort((a, b) => (Number(b.bitrate) || 0) - (Number(a.bitrate) || 0))) {
    if (!item || item.type !== 'video') continue;
    const url = String(item.url || '');
    if (!/^https:\/\//i.test(url) || seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  return urls;
}

async function xhnFindTweet(source, id) {
  const key = String(id || '').trim();
  if (!key) return null;
  if (xhnCache.has(key)) return xhnCache.get(key);
  for (const type of ['hot-tweets', 'list-tweets']) {
    try {
      const data = await xhnRequest.call(source, `${type}&limit=50`);
      const tweets = xhnTweets(data);
      xhnRemember(tweets);
      for (const tweet of tweets) {
        const siteId = String(tweet.id || tweet.tweet_id || '');
        const tweetId = String(tweet.tweetId || tweet.tweet_id || '');
        if (siteId === key || tweetId === key) return tweet;
      }
    } catch (_) { /* 尝试下一个列表 */ }
  }
  return null;
}

function xhnWork(tweet) {
  if (!tweet) return null;
  const id = String(tweet.id || tweet.tweet_id || tweet.tweetId || '');
  if (!id) return null;
  const urls = xhnVideoUrls(tweet);
  if (!urls.length) return null;
  const mediaUrl = Array.isArray(tweet.mediaUrls) ? tweet.mediaUrls.find(item => item && item.type === 'video') : null;
  const ext = tweet.extendedEntities && Array.isArray(tweet.extendedEntities.media) ? tweet.extendedEntities.media : [];
  const poster = ext.find(item => item && item.url && item.type === 'video') || ext[0];
  const author = tweet.author && typeof tweet.author === 'object' ? tweet.author : {};
  const text = String(tweet.text || tweet.tweet_text || '').trim();
  const firstLine = text.split('\n').map(line => line.trim()).filter(Boolean)[0] || '';
  const title = (firstLine || `@${author.userName || 'Twitter'} 的视频`).slice(0, 120);
  let aspect = 16 / 9;
  const size = poster && poster.sizes && (poster.sizes.medium || poster.sizes.large);
  if (size && Number(size.w) > 0 && Number(size.h) > 0) aspect = Number(size.w) / Number(size.h);
  else if (mediaUrl && Number(mediaUrl.width) > 0 && Number(mediaUrl.height) > 0) aspect = Number(mediaUrl.width) / Number(mediaUrl.height);
  const tweetId = String(tweet.tweetId || tweet.tweet_id || id);
  return {
    id,
    title,
    cover: poster && poster.url ? String(poster.url) : '',
    coverAspect: aspect,
    authors: author.name ? [author.name] : [],
    uploader: author.userName || '',
    uploaded: tweet.tweetCreatedAt || tweet.created_at || '',
    likes: Number(tweet.likeCount || tweet.likes_count || 0),
    views: Number(tweet.viewCount || tweet.views_count || 0),
    url: `https://x.com/i/status/${tweetId}`,
    mediaKind: 'video',
    contentDomain: 'shortvideo',
  };
}
