Park.register({
  key: 'cosxive',
  name: 'CosXive',
  version: '0.0.3',
  minAppVersion: '0.1.0',
  type: 'video',
  category: 'shortvideo',
  language: 'en',
  color: '#7C3AED',
  description: 'CosXive 公开 Cosplay 短视频排行、趋势与新着。',
  homepage: 'https://cosxive.net',
  domains: ['cosxive.net'],
  network: { mode: 'auto', origin: 'https://cosxive.net', vpnHint: true },
  imageNetwork: { mode: 'browser', origin: 'https://cosxive.net', domains: ['pbs.twimg.com'] },
  imageHeaders: { Referer: 'https://cosxive.net/' },
  media: { mode: 'native', scope: 'session', origin: 'https://cosxive.net', referrerDomains: ['x.com'] },
  linkPatterns: ['cosxive\\.net/(?:[^/]+/)?(?:post|status)/([a-zA-Z0-9_:-]{1,80})'],
  defaultFeed: 'ranking',
  feeds: [
    { key: 'ranking', label: '排行榜' },
    { key: 'trend', label: '热门' },
    { key: 'new', label: '最新' },
  ],

  async feed(key, { page = 1, cursor } = {}) {
    const entries = await cosxiveList(this, key);
    const start = cursor ? entries.findIndex(item => item.id === cursor) + 1 : 0;
    const offset = page === 1 ? 0 : start || (page - 1) * 20;
    const clips = entries.slice(offset, offset + 20);
    const items = clips.map(cosxiveWork);
    const ids = new Set(items.map(item => item.id));
    const previous = this.store.get('clips', []).filter(item => !ids.has(item.id));
    const recent = clips.map(({ id, media, cosplayerDisplayName, cosplayerUsername, providerPublishedAt, discoveredAt, canonicalUrl }) => ({
      id: String(id), media, cosplayerDisplayName, cosplayerUsername, providerPublishedAt, discoveredAt, canonicalUrl,
    }));
    this.store.set('clips', recent.concat(previous).slice(0, 200));
    const hasNext = offset + items.length < entries.length;
    return { items, page, hasNext, cursor: hasNext ? items[items.length - 1].id : undefined };
  },

  async detail(id) {
    if (!/^[a-zA-Z0-9_:-]{1,80}$/.test(id)) throw Park.error('NOT_FOUND', '作品不存在');
    const item = await cosxiveFind.call(this, id);
    if (!item) throw Park.error('NOT_FOUND', '作品不存在');
    return cosxiveDetail(cosxiveWork(item), item.media || []);
  },

  async videos(id, episodeId) {
    const item = await cosxiveFind.call(this, id);
    const media = (item?.media || []).filter(entry =>
      entry.mediaType === 'video' && cosxiveMedia(entry.sourceUrl) &&
      (!episodeId || episodeId === '_' || String(entry.id) === episodeId));
    if (!media.length) throw Park.error('NOT_FOUND', '未找到可播放的视频');
    return media.map((entry, index) => ({
      label: '原画',
      url: entry.sourceUrl,
      format: entry.sourceUrl.includes('.m3u8') ? 'hls' : 'mp4',
      preferred: index === 0,
      headers: { Referer: 'https://x.com/' },
    }));
  },
});

function cosxiveWork(item) {
  if (!item || !/^[a-zA-Z0-9_:-]{1,80}$/.test(String(item.id || ''))) return null;
  const videos = (item.media || []).filter(entry => entry.mediaType === 'video' && entry.sourceUrl);
  if (!videos.length) return null;
  const first = videos[0];
  const author = item.cosplayerDisplayName || item.cosplayerUsername || '';
  const date = item.providerPublishedAt || item.discoveredAt || '';
  return {
    id: String(item.id),
    title: `@${item.cosplayerUsername || author} · ${date}`.trim(),
    cover: first.thumbnailUrl || item.cosplayerAvatarUrl || '',
    coverAspect: first.width > 0 && first.height > 0 ? first.width / first.height : 16 / 9,
    authors: author ? [author] : [],
    uploader: item.cosplayerUsername || '',
    uploaded: date,
    likes: Number(item.likeCount || 0),
    url: item.canonicalUrl || '',
    mediaKind: 'video',
    contentDomain: 'shortvideo',
  };
}

function cosxiveDetail(work, media) {
  const videos = (media || []).filter(entry => entry.mediaType === 'video' && entry.sourceUrl);
  return {
    ...work,
    description: work.url || '',
    chapters: videos.length > 1 ? videos.map((entry, index) => ({ id: String(entry.id), title: `视频 ${index + 1}` })) : null,
    singleChapterId: videos.length === 1 ? String(videos[0].id) : undefined,
  };
}

async function cosxiveList(source, key) {
  const views = {
    ranking: 'ranking?period=24h&media=video&sort=cosxive',
    trend: 'trend?media=video',
    new: 'new?media=video',
  };
  const data = await source.http.json(`https://cosxive.net/api/adult/snapshots/post/${views[key] || views.ranking}`, {
    headers: { Accept: 'application/json' },
  });
  if (!Array.isArray(data?.items)) throw Park.error('PARSE', '加载失败');
  return data.items.filter(item => item && Array.isArray(item.media)).map(item => ({
    ...item, media: item.media.filter(entry => entry?.mediaType === 'video' && cosxiveMedia(entry.sourceUrl)),
  })).filter(item => item.media.length && /^[a-zA-Z0-9_:-]{1,80}$/.test(String(item.id || '')));
}

function cosxiveMedia(url) {
  return /^https:\/\/video\.twimg\.com\/[^?#]+\.(?:mp4|m3u8)(?:\?tag=\d+)?$/i.test(url);
}

async function cosxiveFind(id) {
  const cached = this.store.get('clips', []).find(item => item.id === String(id));
  if (cached) return cached;
  for (const key of ['ranking', 'trend', 'new']) {
    const item = (await cosxiveList(this, key)).find(entry => String(entry.id) === String(id));
    if (item) return item;
  }
  return null;
}
