/*
 * EroRank（twitter-ero-video-ranking.com）：Twitter 短视频排行榜。
 *
 * 列表：/（日榜）、/weekly、/monthly、/trending、/all，翻页 ?page=N
 * 卡片：a[href^="/movie/"]
 * 详情与媒体：/movie/<id> 的 ld+json VideoObject 直接给出 contentUrl（video.twimg.com MP4）
 */
(function () {
'use strict';

const BASE = 'https://twitter-ero-video-ranking.com';
const HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
  Referer: BASE + '/',
};

const FEEDS = {
  latest: { label: '日榜', path: '/' },
  trending: { label: '急上升', path: '/trending' },
  weekly: { label: '周榜', path: '/weekly' },
  monthly: { label: '月榜', path: '/monthly' },
  all: { label: '总榜', path: '/all' },
};

const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const raw = String(value == null ? '' : value).trim().replace(/^\/+/, '').replace(/^movie\//, '');
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(raw)) throw Park.error('NOT_FOUND', '影片不存在');
  return raw;
}

function absUrl(raw) {
  try {
    const text = String(raw || '').trim();
    if (!text || text.startsWith('data:')) return '';
    const u = new URL(text, BASE + '/');
    return u.protocol === 'https:' ? u.href : '';
  } catch (_) { return ''; }
}

function parseList(html, page) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const a of doc.querySelectorAll('a[href*="/movie/"]')) {
    const href = String(a.getAttribute('href') || '').trim();
    const m = /\/movie\/([A-Za-z0-9_-]{4,64})/.exec(href);
    if (!m || seen.has(m[1])) continue;
    const id = m[1];
    const img = a.querySelector('img');
    const cover = absUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
    if (!cover) continue;
    seen.add(id);
    const dur = Park.html.text(a).match(/\b\d{1,2}:\d{2}(?::\d{2})?\b/)?.[0] || '';
    const alt = String(img?.getAttribute('alt') || '').replace(/\s+/g, ' ').trim();
    items.push({
      id,
      title: (alt && !/^X\(Twitter\)/i.test(alt)) ? alt : `X 视频 ${id}`,
      cover,
      url: `${BASE}/movie/${id}`,
      duration: dur,
      mediaKind: 'video',
      contentDomain: 'shortvideo',
    });
  }
  const hasNext = items.length > 0 && [...doc.querySelectorAll('a[href]')].some(link => {
    const href = absUrl(link.getAttribute('href'));
    return href && new URL(href).origin === BASE && Number(new URL(href).searchParams.get('page')) === page + 1;
  });
  return { items, page, hasNext };
}

function parseJsonLdVideo(html) {
  for (const m of String(html || '').matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj && obj['@type'] === 'VideoObject') return obj;
    } catch (_) {}
  }
  return null;
}

Park.register({
  key: 'erorank',
  name: 'EroRank',
  version: '0.0.4',
  minAppVersion: '0.13.6',
  type: 'video',
  category: 'shortvideo',
  language: 'ja',
  color: '#1D4ED8',
  description: 'Twitter 短视频排行榜（日本内容），支持日榜、周榜、月榜与原生 MP4 播放',
  homepage: BASE,
  domains: ['twitter-ero-video-ranking.com'],
  imageHeaders: { Referer: BASE + '/' },
  network: { mode: 'browser', origin: BASE, vpnHint: true },
  media: { mode: 'native', scope: 'session', origin: BASE, referrerDomains: ['x.com'] },
  linkPatterns: ['twitter-ero-video-ranking\\.com/movie/([A-Za-z0-9_-]+)'],
  defaultFeed: 'latest',
  feeds: Object.entries(FEEDS).map(([key, v]) => ({ key, label: v.label })),

  async feed(key, { page = 1 } = {}) {
    const f = FEEDS[key];
    if (!f) throw Park.error('CONFIG', '未知列表');
    const p = pageOf(page);
    const url = p > 1 ? `${BASE}${f.path}?page=${p}` : `${BASE}${f.path}`;
    const html = await this.http.text(url, { timeout: 25000, headers: HEADERS });
    return parseList(html, p);
  },

  async search({ keyword = '', page = 1 } = {}) {
    const q = String(keyword || '').trim();
    if (!q) return { items: [], page: 1, hasNext: false };
    const p = pageOf(page);
    const url = `${BASE}/search?tag=${encodeURIComponent(q.slice(0, 80))}` + (p > 1 ? `&page=${p}` : '');
    const html = await this.http.text(url, { timeout: 25000, headers: HEADERS });
    return parseList(html, p);
  },

  async detail(value, preview) {
    const id = idOf(value);
    const url = `${BASE}/movie/${id}`;
    const html = await this.http.text(url, { timeout: 25000, headers: HEADERS });
    const ld = parseJsonLdVideo(html);
    const doc = Park.html.parse(html);
    const title = String(ld?.name || Park.html.text(doc.querySelector('h1')) || preview?.title || `X 视频 ${id}`).trim();
    const cover = absUrl(ld?.thumbnailUrl) || preview?.cover || '';
    return {
      id,
      title,
      cover,
      url,
      description: String(ld?.description || doc.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim(),
      uploaded: String(ld?.uploadDate || '').slice(0, 10),
      chapters: null,
      singleChapterId: '_',
      mediaKind: 'video',
      contentDomain: 'shortvideo',
    };
  },

  async videos(value) {
    const id = idOf(value);
    const url = `${BASE}/movie/${id}`;
    const html = await this.http.text(url, { timeout: 25000, headers: HEADERS });
    const ld = parseJsonLdVideo(html);
    const urls = [], seen = new Set();
    const add = (raw, preferred) => {
      const u = absUrl(String(raw || '').replace(/&amp;/g, '&'));
      if (!u || seen.has(u)) return;
      const host = new URL(u).hostname;
      if (host !== 'video.twimg.com' && !/(^|\.)twitter-ero-video-ranking\.com$/.test(host)) return;
      seen.add(u);
      urls.push({
        label: '原画',
        url: u,
        format: /\.m3u8(?:\?|$)/i.test(u) ? 'hls' : 'mp4',
        preferred: Boolean(preferred),
        headers: { Referer: host === 'video.twimg.com' ? 'https://x.com/' : url },
      });
    };
    if (ld?.contentUrl) add(ld.contentUrl, true);
    for (const m of html.matchAll(new RegExp(`https?:\\/\\/video\\.twimg\\.com\\/[^"'<>\\s\\\\]*${id}[^"'<>\\s\\\\]*`, 'gi'))) {
      add(m[0], !urls.length);
    }
    if (!urls.length) throw Park.error('UNSUPPORTED', '未找到可解析的视频直链');
    return urls;
  },

  async webVideo(value) {
    const id = idOf(value);
    return {
      url: `${BASE}/movie/${id}`,
      navigationDomains: ['twitter-ero-video-ranking.com'],
      frameDomains: [],
    };
  },
});
})();
