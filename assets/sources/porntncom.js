/*
 * PornTN（porntn.com）：英文成人视频站。
 *
 * 站点是 KernelVideoSharing（KVS）模板，列表与详情结构一致：
 *   列表   /latest-updates/
 *   详情   ^/video/\d+/[^/]+/$
 *   播放   详情页里的 video_url / video_alt_url 变量，对应各清晰度 MP4 直链
 *   封面   列表卡片的缩略图，懒加载属性优先
 * 作品语言：英文；内容归属：欧美内容。
 * 欧美综合视频站。
 */
(function () {
'use strict';

const CONFIG = {
  "key": "porntncom",
  "name": "PornTN",
  "version": "0.0.1",
  "category": "adult",
  "color": "#546E7A",
  "language": "en",
  "description": "英文视频站，欧美内容",
  "base": "https://porntn.com",
  "domains": [
    "porntn.com"
  ],
  "detailPath": "^/video/\\d+/[^/]+/$",
  "perPage": 24,
  "idPattern": "^/video/\\d+/[^/]+/$",
  "feeds": [
    {
      "key": "latest",
      "path": "/latest-updates/"
    },
    {
      "key": "popular",
      "path": "/most-popular/"
    }
  ],
  "defaultFeed": "popular",
  "searchPath": "/search/{q}/{n}",
  "searchHint": "用标题关键词搜索",
  "i18n": {
    "zh": {
      "英文视频站，欧美内容": "英文视频站，欧美内容，支持最新、热门与搜索",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "zh-Hant": {
      "英文视频站，欧美内容": "英文视频站，欧美内容，支援最新、熱門與搜尋",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "ja": {
      "英文视频站，欧美内容": "英文视频站，欧美内容、最新・人気・検索に対応",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "ko": {
      "英文视频站，欧美内容": "英文视频站，欧美内容, 최신·인기·검색 지원",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "en": {
      "英文视频站，欧美内容": "英文视频站，欧美内容 with latest, popular and search",
      "用标题关键词搜索": "Search by title keyword",
      "视频编号无效": "Invalid video ID",
      "视频列表解析失败": "Failed to parse the video list",
      "视频页面解析失败": "Failed to parse the video page",
      "此视频没有可用的媒体地址": "No playable media for this video",
      "未知列表": "Unknown list",
      "时长": "Duration",
      "清晰度": "Quality"
    },
    "es": {
      "英文视频站，欧美内容": "英文视频站，欧美内容 con novedades, populares y búsqueda",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "ru": {
      "英文视频站，欧美内容": "英文视频站，欧美内容: новинки, популярное и поиск",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    },
    "ar": {
      "英文视频站，欧美内容": "英文视频站，欧美内容 مع الجديد والأكثر شعبية والبحث",
      "用标题关键词搜索": "用标题关键词搜索",
      "视频编号无效": "视频编号无效",
      "视频列表解析失败": "视频列表解析失败",
      "视频页面解析失败": "视频页面解析失败",
      "此视频没有可用的媒体地址": "此视频没有可用的媒体地址",
      "未知列表": "未知列表",
      "时长": "时长",
      "清晰度": "清晰度"
    }
  }
};
const BASE = CONFIG.base;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value);
  // 传入的是站内路径；未配置 idPattern 时按通用详情路径校验。
  if (CONFIG.idPattern) {
    if (!new RegExp(CONFIG.idPattern).test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  } else if (!isDetail(id)) {
    throw Park.error('NOT_FOUND', '视频编号无效');
  }
  return id;
}

// 封面和图片来自站点自身或 CDN，只校验公网 HTTPS。
function imageUrl(value, base) {
  try {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const url = new URL(raw, base);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// 个别站点列表第 1 张截图为占位空图，配置 screenshotIndex 指定使用第 N 张。
function screenshotUrl(url) {
  if (!url || !CONFIG.screenshotIndex || CONFIG.screenshotIndex === 1) return url;
  return url.replace(/\/(\d+)\.(jpg|jpeg|webp|png)(?=$|\?)/i, (_, _n, ext) => '/' + CONFIG.screenshotIndex + '.' + ext);
}

function parseDuration(text) {
  const match = /^\d{1,2}:\d{2}(?::\d{2})?$/.exec(String(text || '').trim());
  return match ? match[0] : undefined;
}

// 同一站点可能用裸域或 www 子域，两者都算本站。
const SITE_HOST = new URL(BASE).hostname.replace(/^www\./, '');

function sameSite(url) {
  const host = url.hostname.replace(/^www\./, '');
  return url.protocol === 'https:' && host === SITE_HOST;
}

// KVS 卡片有两种写法：容器包住 a（.th > a.card-image），或 a 自身就是 .item。
// 两种情况都按「找到 a、再取其内部 img」处理。
// 详情路径按 CONFIG.detailPath 判断；未配置时接受 KVS 常见形态。
const FALLBACK_DETAIL = /^\/(?:videos?|video|v)\/\d+\/[^/]+\/?$|^\/v\/[^/]+\/?$/;

function isDetail(pathname) {
  if (CONFIG.detailPath) return new RegExp(CONFIG.detailPath).test(pathname);
  return FALLBACK_DETAIL.test(pathname);
}

function cardOf(link) {
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  if (!sameSite(url) || !isDetail(url.pathname)) return null;
  const scope = link.closest('.th, .item, .video-item, article') || link;
  const img = link.querySelector('img') || scope.querySelector('img');
  // 封面优先级：懒加载属性 > img src > picture/srcset。
  // 少数站点的 srcset 指向尺寸不一致的变体，只在没有 img src 时兜底使用。
  const direct = img?.getAttribute('data-original') || img?.getAttribute('data-webp')
    || img?.getAttribute('data-src') || img?.getAttribute('data-lazy-src') || img?.getAttribute('src');
  const source = link.querySelector('picture source[srcset]') || scope.querySelector('picture source[srcset]');
  const srcset = String(source?.getAttribute('srcset') || '');
  // srcset 可能是 "url1 320w, url2 640w"，取最后一个（通常最大）。
  const srcsetUrl = srcset ? srcset.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop() : '';
  const cover = screenshotUrl(imageUrl(direct || srcsetUrl, url.href));
  const title = String(link.getAttribute('title') || img?.getAttribute('alt') || Park.html.text(link)).trim();
  if (!cover || !title) return null;
  const duration = parseDuration(Park.html.text(scope.querySelector('.duration, .time, .video-duration')));
  const quality = Park.html.text(scope.querySelector('.quality, .video-quality'));
  return {
    id: url.pathname,
    title,
    cover,
    url: url.href,
    coverAspect: 16 / 9,
    duration,
    badge: quality || undefined,
  };
}

// 搜索无结果时返回空数组；列表页为空才是解析失败，由调用方判断。
function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('a[href]')) {
    const row = cardOf(link);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return items;
}

function hasNext(html, page) {
  const doc = Park.html.parse(html);
  for (const a of doc.querySelectorAll('a[href]')) {
    const match = /\/(\d+)\/?$/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

// 详情页的播放地址写在 video_url / video_alt_url / video_alt_url2 变量里。
// 部分站点改版后只把地址放进 JSON-LD 的 contentUrl，作为补充来源。
function mediaOf(html) {
  const out = [], seen = new Set();
  const patterns = [
    /video_url\s*:\s*'([^']+)'/g,
    /video_url\s*:\s*"([^"]+)"/g,
    /video_alt_url(\d*)\s*:\s*'([^']+)'/g,
    /video_alt_url(\d*)\s*:\s*"([^"]+)"/g,
  ];
  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) {
      const raw = match[2] || match[1];
      if (!raw || seen.has(raw)) continue;
      seen.add(raw);
      out.push(raw);
    }
  }
  // 清晰度文字与地址一一对应，取同名的 video_url_text / video_alt_url_text。
  const labels = [...html.matchAll(/video(?:_alt)?_url(?:\d*)_text\s*:\s*['"]([^'"]+)['"]/g)]
    .map(match => match[1]);
  const rows = out.map((raw, index) => ({raw, label: labels[index] || ''}));
  for (const match of html.matchAll(/"contentUrl"\s*:\s*"([^"]+)"/g)) {
    const raw = match[1].replace(/\\\//g, '/');
    if (!raw || seen.has(raw)) continue;
    seen.add(raw);
    // 文件名里的 720p / 1080p 用作清晰度标签。
    rows.push({raw, label: /\d{3,4}p/i.exec(raw)?.[0] || ''});
  }
  return rows;
}

Park.register({
  i18n: CONFIG.i18n,
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'video', category: CONFIG.category, language: CONFIG.language || 'en', color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  linkPatterns: CONFIG.linkPatterns,
  idPattern: CONFIG.idPattern,
  defaultFeed: CONFIG.defaultFeed,
  feeds: CONFIG.feeds,
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async page(path) {
    // 部分 KVS 站点对未知路径返回 404 但仍渲染完整列表，404 也读正文。
    // 少数站点 TLS 握手偶发断开，原地重试 4 次。
    let lastError;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const response = await this.http.get(BASE + path, {timeout: 30000, allowStatus: [404]});
        this.http.ensureOk(response, [404]);
        return response.body;
      } catch (error) {
        lastError = error;
        if (attempt === 4) throw error;
      }
    }
    throw lastError;
  },
  async listing(path, page) {
    const html = await this.page(path + (page > 1 ? page + '/' : ''));
    const items = parseList(html);
    const next = hasNext(html, page)
      || (CONFIG.nextByCount && items.length >= (CONFIG.perPage || 20));
    return {items, page, hasNext: next};
  },
  async feed(key, req) {
    const feed = CONFIG.feeds.find(item => item.key === key);
    if (!feed) throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    // singlePage：该站翻页返回同一批内容，只提供第一页。
    if (feed.singlePage) {
      const html = await this.page(feed.path);
      return {items: parseList(html), page: 1, hasNext: false};
    }
    return this.listing(feed.path, page);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    // searchPath 默认 /search/{q}/{n}/；个别站点用别的路径（如 /s/{q}/）。
    const pattern = CONFIG.searchPath || '/search/{q}/{n}';
    const path = pattern
      .replace('{q}', encodeURIComponent(keyword))
      .replace('{n}', page > 1 ? page + '/' : '');
    const html = await this.page(path);
    // 搜索没有匹配时原站也返回正常页面，空结果不算解析失败。
    return {items: parseList(html, true), page, hasNext: hasNext(html, page)};
  },
  async detail(value) {
    const path = idOf(value);
    const url = BASE + path;
    const html = await this.page(path);
    const doc = Park.html.parse(html);
    const title = String(doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '')
      .replace(/\s*[-|]\s*[^-|]+$/, '').trim()
      || Park.html.text(doc.querySelector('h1')).trim();
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    let cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')
      || doc.querySelector('video[poster]')?.getAttribute('poster'), url);
    // 部分站点没有 og:image 或 og:image 是小尺寸占位图，此时改用列表里的截图。
    const page0 = await this.thumbnailOf(path);
    if (!cover) {
      cover = page0;
    } else if (page0) {
      const size = await this.contentLength(cover);
      if (size > 0 && size < 2000) cover = page0;
    }
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href*="/tags/"], a[href*="/categories/"]')) {
      const name = Park.html.text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    const models = [];
    for (const a of doc.querySelectorAll('a[href*="/models/"], a[href*="/pornstars/"]')) {
      const name = Park.html.text(a);
      if (name && !models.includes(name)) models.push(name);
    }
    return {
      id: path,
      title,
      cover,
      url,
      description: '',
      authors: models,
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  // 从列表页取该作品的截图地址，用于修正 og:image 占位图的情况。
  async thumbnailOf(path) {
    const html = await this.page(CONFIG.feeds[0].path);
    const doc = Park.html.parse(html);
    for (const link of doc.querySelectorAll('a[href]')) {
      let url;
      try { url = new URL(link.getAttribute('href') || '', BASE); } catch (_) { continue; }
      if (url.pathname !== path) continue;
      const scope = link.closest('.th, .item, .video-item, article') || link;
      const img = link.querySelector('img') || scope.querySelector('img');
      const direct = img?.getAttribute('data-original') || img?.getAttribute('data-webp')
        || img?.getAttribute('data-src') || img?.getAttribute('data-lazy-src') || img?.getAttribute('src');
      const source = link.querySelector('picture source[srcset]') || scope.querySelector('picture source[srcset]');
      const srcset = String(source?.getAttribute('srcset') || '');
      const srcsetUrl = srcset ? srcset.split(',').map(p => p.trim().split(/\s+/)[0]).filter(Boolean).pop() : '';
      return screenshotUrl(imageUrl(direct || srcsetUrl, url.href));
    }
    return '';
  },
  // 读 Content-Length 判断图片是否只是占位图；读不到时返回 0。
  async contentLength(target) {
    try {
      const response = await this.http.get(target, {method: 'HEAD', timeout: 10000});
      const value = Number(response.headers?.['content-length']);
      return Number.isFinite(value) ? value : 0;
    } catch (_) { return 0; }
  },
  async videos(value) {
    const path = idOf(value);
    const url = BASE + path;
    const num = /^\/video\/(\d+)\//.exec(path)?.[1];
    let mediaHtml = '';
    if (num) {
      try {
        const response = await this.http.get(BASE + '/embed/' + num, {
          timeout: 20000,
          headers: {Referer: url, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'},
        });
        if (response && response.ok) mediaHtml = response.body;
      } catch (_) { /* 主站页面存在时直接读详情页 */ }
    }
    if (!mediaHtml) mediaHtml = await this.page(path);
    const out = [];
    for (const row of mediaOf(mediaHtml)) {
      if (!/\.mp4(?:\/|\?|$)/i.test(row.raw)) continue;
      let parsed;
      try {
        const target = new URL(row.raw, url);
        if (target.protocol !== 'https:' || target.username || target.password) continue;
        parsed = Park.url.parse(target.href, url, [target.hostname]);
      } catch (_) { continue; }
      if (!parsed) continue;
      const quality = Number(/\d{3,4}/.exec(row.label)?.[0] || 0);
      out.push({
        url: parsed.href,
        label: quality ? quality + 'P' : (row.label || '原画'),
        quality: quality || undefined,
        headers: {Referer: url},
      });
    }
    const byUrl = new Map();
    for (const row of out) {
      const existing = byUrl.get(row.url);
      if (!existing || (!existing.quality && row.quality)) byUrl.set(row.url, row);
    }
    const list = [...byUrl.values()].sort((a, b) => (b.quality || 0) - (a.quality || 0));
    if (!list.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    list[0].preferred = true;
    return list;
  },
});
})();
