/*
 * x豆视频 (xido.foo)
 * - 站点本身是纯静态页，数据来自 Reddit 图站 Scrolller 的 GraphQL。
 *   它自己开了个同域代理 POST /api/gql，把请求转给 api.scrolller.com，所以这里只打自己域。
 * - 频道是 subreddit：/r/tiktokthots（有声精选）、/r/nsfw_gifs（无声）、/r/tiktokporn（合集）、/r/aww。
 *   排序 NEW / TOP / HOT。
 * - 翻页使用 children.iterator，下一页由宿主回传。
 * - 条目里 mediaSources 直接给 zepto.scrolller.com 的 mp4 直链，可以原生播放。
 */
(function () {
  'use strict';

  const ORIGIN = 'https://xido.foo';
  const GQL = ORIGIN + '/api/gql';
  const FALLBACK_GQL = 'https://api.scrolller.com/admin';
  const DOMAINS = ['xido.foo', 'scrolller.com'];
  const PER_PAGE = 24;

  const FEEDS = {
    latest: { sub: '/r/tiktokthots', sort: 'NEW', label: '最新' },
    hot: { sub: '/r/tiktokthots', sort: 'TOP', label: '热门' },
    rising: { sub: '/r/tiktokthots', sort: 'HOT', label: '上升' },
    gifs: { sub: '/r/nsfw_gifs', sort: 'HOT', label: '无声精选' },
    collection: { sub: '/r/tiktokporn', sort: 'NEW', label: '合集' },
  };

  const LIST_QUERY = `query Q($url: String!, $iterator: String, $sortBy: GallerySortBy, $limit: Int!) {
  getSubreddit(data: {url: $url, iterator: $iterator, limit: $limit, sortBy: $sortBy}) {
    id url title itemCount
    children { iterator items { __typename id url title isNsfw hasAudio fullLengthSource redgifsSource mediaSources { url width height } } }
  }
}`;

  const POST_QUERY = `query P($url: String!) {
  getPost(data: {url: $url}) {
    __typename id url title isNsfw hasAudio fullLengthSource redgifsSource
    mediaSources { url width height }
  }
}`;

  const cache = new Map();
  const CACHE_TTL = 60000;

  async function gql(source, query, variables) {
    const endpoints = [
      { url: GQL, origin: ORIGIN, referer: ORIGIN + '/' },
      { url: FALLBACK_GQL, origin: 'https://scrolller.com', referer: 'https://scrolller.com/' },
    ];
    let res = null;
    for (const ep of endpoints) {
      try {
        const candidate = await source.http.post(ep.url, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: ep.origin,
            Referer: ep.referer,
          },
          body: JSON.stringify({ query, variables, authorization: null }),
          readOnly: true,
          timeout: 12000,
        });
        if (candidate && candidate.status >= 200 && candidate.status < 300 && /"data"\s*:/.test(String(candidate.body || ''))) {
          res = candidate;
          break;
        }
        res = candidate;
      } catch (_) { /* 尝试直连 Scrolller 上游 GraphQL */ }
    }
    if (!res) throw Park.error('NETWORK', '加载失败');
    if (res.status < 200 || res.status >= 300) {
      throw Park.error('HTTP', '站点返回 HTTP {status}', { status: res.status, params: { status: res.status } });
    }
    let data;
    try {
      data = JSON.parse(res.body || '{}');
    } catch (_) {
      throw Park.error('PARSE', '加载失败');
    }
    if (data.errors && data.errors.length) {
      throw Park.error('PARSE', String(data.errors[0] && data.errors[0].message || '加载失败'));
    }
    return data.data || {};
  }

  function publicUrl(value) {
    try {
      const raw = String(value == null ? '' : value).trim();
      if (!raw) return '';
      const parsed = Park.url.parse(raw, ORIGIN + '/', ['scrolller.com', 'xido.foo']);
      return parsed ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function text(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  // 封面优先取仍存活的较小缩略图；较大缩略图已被上游清理时仍可加载。
  function coverOf(item) {
    const sources = Array.isArray(item?.mediaSources) ? item.mediaSources : [];
    const webps = sources.filter(s => s && /\.(?:webp|jpe?g|png)(?:[?#]|$)/i.test(String(s.url || '')))
      .slice().sort((a, b) => (Number(a.width) || 0) - (Number(b.width) || 0));
    for (const source of webps) {
      const u = publicUrl(source && source.url);
      if (u) return u;
    }
    return ORIGIN + '/og.png';
  }

  function videoUrls(item) {
    const urls = [];
    const seen = new Set();
    const push = (value) => {
      const url = publicUrl(value);
      if (!url || seen.has(url)) return;
      if (!/\.(?:mp4|m3u8)(?:[?#]|$)/i.test(url)) return;
      seen.add(url);
      urls.push(url);
    };
    push(item.fullLengthSource);
    push(item.redgifsSource);
    const sources = Array.isArray(item.mediaSources) ? item.mediaSources : [];
    for (const s of sources.slice().sort((a, b) => (Number(b.width) || 0) - (Number(a.width) || 0))) {
      if (s) push(s.url);
    }
    return urls;
  }

  function itemOf(post) {
    if (!post || !post.url) return null;
    const id = String(post.url).replace(/^\//, '');
    if (!id) return null;
    return {
      id,
      title: text(post.title) || id,
      cover: coverOf(post),
      coverAspect: 9 / 16,
      mediaKind: 'video',
      category: 'shortvideo',
    };
  }

  async function listPage(source, feedKey, pageNo, cursor) {
    const feed = FEEDS[feedKey];
    if (!feed) throw Park.error('UNSUPPORTED', '作品编号无效');
    // 翻页状态由宿主携带，刷新第一页不复用上次的游标或结果。
    if (pageNo > 1 && (typeof cursor !== 'string' || !cursor.trim())) {
      throw Park.error('CONFIG', '请按顺序加载');
    }
    const iterator = pageNo === 1 ? null : cursor;
    const data = await gql(source, LIST_QUERY, {
      url: feed.sub, iterator, sortBy: feed.sort, limit: PER_PAGE,
    });
    const children = data.getSubreddit?.children;
    if (!Array.isArray(children?.items)) throw Park.error('PARSE', '加载失败');
    const seenKey = `seen:${feedKey}`;
    const seen = new Set(pageNo === 1 ? [] : source.store.get(seenKey, []));
    const items = [];
    for (const post of children.items) {
      if (!post || !post.url || seen.has(String(post.url).replace(/^\//, '')) || !videoUrls(post).length) continue;
      const item = itemOf(post);
      if (!item) continue;
      seen.add(item.id);
      items.push(item);
    }
    // Keep a bounded window: enough to suppress adjacent-page overlap without storing unbounded IDs.
    source.store.set(seenKey, [...seen].slice(-1000));
    const next = children.iterator;
    const hasNext = typeof next === 'string' && !!next.trim() && next !== iterator;
    return { items, page: pageNo, hasNext, cursor: hasNext ? next : undefined };
  }

  async function loadPost(source, id) {
    const key = String(id == null ? '' : id).trim().replace(/^\//, '');
    if (!key || key.length > 200) throw Park.error('NOT_FOUND', '作品编号无效');
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL) return hit.value;
    const data = await gql(source, POST_QUERY, { url: '/' + key });
    const post = data.getPost;
    if (!post || !post.url) throw Park.error('NOT_FOUND', '内容不存在');
    const value = { post, item: itemOf(post) || null, videos: videoUrls(post) };
    cache.set(key, { at: Date.now(), value });
    return value;
  }

  Park.register({
    key: 'xidofoo',
    name: 'x豆视频',
    version: '0.0.7',
    minAppVersion: '0.14.0',
    type: 'video',
    category: 'shortvideo',
    language: 'zh',
    color: '#002FA7',
    description: 'Reddit 竖屏短视频，最新/热门/上升与多个频道，原生 MP4 播放',
    homepage: ORIGIN,
    domains: DOMAINS,
    network: { mode: 'browser', origin: ORIGIN, vpnHint: true },
    imageNetwork: { mode: 'browser', origin: ORIGIN, domains: ['images.scrolller.com', 'scrolller.com'] },
    media: { mode: 'native', scope: 'session', origin: ORIGIN },
    imageHeaders: { Referer: ORIGIN + '/' },
    browseLayout: 'grid',
    defaultFeed: 'latest',
    feeds: [
      { key: 'latest', label: '最新' },
      { key: 'hot', label: '热门' },
      { key: 'rising', label: '上升' },
      { key: 'gifs', label: '无声精选' },
      { key: 'collection', label: '合集' },
    ],
    linkPatterns: ['xido\\.foo/([^/?#]{2,200})'],
    idPattern: '^([^/?#]{2,200})$',
    i18n: {
      en: {
        '最新': 'Newest',
        '热门': 'Popular',
        '上升': 'Rising',
        '无声精选': 'Silent picks',
        '合集': 'Collections',
        '作品编号无效': 'Invalid work id',
        '内容不存在': 'Not found',
        '没有可播放的地址': 'No playable source',
        '加载失败': 'Failed to load',
        '站点返回 HTTP {status}': 'The site returned HTTP {status}',
      },
      'zh-Hant': {
        '最新': '最新',
        '热门': '熱門',
        '上升': '上升',
        '无声精选': '無聲精選',
        '合集': '合集',
        '作品编号无效': '作品編號無效',
        '内容不存在': '內容不存在',
        '没有可播放的地址': '沒有可播放的位址',
        '加载失败': '載入失敗',
        '站点返回 HTTP {status}': '站點回傳 HTTP {status}',
      },
    },

    async feed(key, request = {}) {
      const pageNo = Math.max(1, Math.floor(Number(request.page)) || 1);
      return listPage(this, key, pageNo, request.cursor);
    },

    async detail(id) {
      const { item, post } = await loadPost(this, id);
      if (!item) throw Park.error('NOT_FOUND', '内容不存在');
      return {
        id: item.id,
        title: item.title,
        cover: item.cover,
        coverAspect: 9 / 16,
        url: ORIGIN + '/' + item.id,
        mediaKind: 'video',
        category: 'shortvideo',
        description: '',
        tags: [],
        duration: '',
        chapters: null,
        singleChapterId: 'main',
      };
    },

    async videos(id) {
      const { videos: urls } = await loadPost(this, id);
      if (!urls.length) throw Park.error('UNSUPPORTED', '没有可播放的地址');
      return urls.map((url, index) => ({
        url,
        label: index === 0 ? '原画' : ('备用 ' + (index + 1)),
        format: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
        preferred: index === 0,
      }));
    },

    resolveContentLink(value) {
      const raw = String(value == null ? '' : value).trim();
      const match = /xido\.foo\/([^/?#]{2,200})/.exec(raw) || /^\/?([^/?#]{2,200})$/.exec(raw);
      return match ? { type: 'work', id: decodeURIComponent(match[1]) } : null;
    },
  });
})();
