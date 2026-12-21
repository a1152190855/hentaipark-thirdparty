/*
 * Ruby Comics（rubycomics.net）：英文漫画站。
 *
 * 站点解析自身 HTML，不依赖站点 REST 接口：
 *   列表   /page/{page}/
 *   卡片   .page-item-detail
 *   详情   详情页链接，按章节链接展开
 *   章节   章节页 .reading-content 里的图片按顺序取
 * 作品语言：英文；内容归属：欧美内容。
 * 搜索走 /?s={q}&post_type=wp-manga。
 * Madara 系站点。
 */
(function () {
'use strict';

const CONFIG = {
  "key": "rubycomicsnet",
  "name": "Ruby Comics",
  "version": "0.0.1",
  "category": "doujin",
  "color": "#455A64",
  "language": "en",
  "description": "英文漫画站，欧美内容",
  "base": "https://rubycomics.net",
  "domains": [
    "rubycomics.net"
  ],
  "listPath": "/page/{page}/",
  "searchPath": "/?s={q}&post_type=wp-manga",
  "perPage": 24,
  "itemSelector": ".page-item-detail",
  "titleSelector": ".post-title",
  "detailCoverSelector": "meta[property=\"og:image\"]",
  "chapterSelector": "a[href*=\"chapter-\"]",
  "imageSelector": ".reading-content img",
  "ajaxChapters": true,
  "searchHint": "用标题关键词搜索",
  "i18n": {
    "zh": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容，支持最新列表与搜索",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "zh-Hant": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容，支援最新列表與搜尋",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "ja": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容、最新リストと検索に対応",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "ko": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容, 최신 목록과 검색 지원",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "en": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容 with latest list and search",
      "用标题关键词搜索": "Search by title keyword",
      "作品编号无效": "Invalid work ID",
      "列表解析失败": "Failed to parse the list",
      "详情解析失败": "Failed to parse the work page",
      "此作品没有可读的图片": "No readable images for this work",
      "未知列表": "Unknown list",
      "标签": "Tags"
    },
    "es": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容 con lista de novedades y búsqueda",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "ru": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容: новый список и поиск",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    },
    "ar": {
      "英文漫画站，欧美内容": "英文漫画站，欧美内容 مع أحدث قائمة والبحث",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "列表解析失败": "列表解析失败",
      "详情解析失败": "详情解析失败",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "未知列表": "未知列表",
      "标签": "标签"
    }
  }
};
const BASE = CONFIG.base;
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!id) throw Park.error('NOT_FOUND', '作品编号无效');
  if (CONFIG.idPattern) {
    if (!new RegExp(CONFIG.idPattern).test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  } else if (!/^\/[A-Za-z0-9._~!$&'()*+,;=:@%/-]{1,300}$/.test(id) || id.includes('..')) {
    // id 是完整站内路径，如 /manga/xxx/。
    throw Park.error('NOT_FOUND', '作品编号无效');
  }
  return id;
}

// 只接受公网 HTTPS；CDN 会更换主机，不按图片主机名过滤。
// 部分站点正文里写的是 http 图片地址，站点支持 https，先升级再校验。
function imageUrl(value, base) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:|^javascript:/i.test(raw)) return '';
    const url = new URL(raw, base);
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

// 过滤站点图标、头像、占位图与懒加载占位图。
function isPlaceholder(url) {
  return /\/(?:emoji|avatar|icon|logo|spinner|blank|placeholder|banner|ads?|loading|new|search-loading|dflazy|thumbnail)\.(?:gif|png|jpe?g|webp|svg)(?:\?|$)/i.test(url)
    || /\/static\/(?:thumbnail|logo|icon)[^/]*\.(?:gif|png|jpe?g|webp|svg)(?:\?|$)/i.test(url)
    || /(?:^|\/)(?:logo|avatar|icon)[^/]*\.(?:png|jpe?g|webp|svg)(?:\?|$)/i.test(url);
}

// 从单个 img 取地址：懒加载属性优先，其次 srcset，最后 src。
function imageOf(img) {
  if (!img) return '';
  const lazy = img.getAttribute('data-src') || img.getAttribute('data-original')
    || img.getAttribute('data-lazy-src') || img.getAttribute('data-cfsrc')
    || img.getAttribute('data-echo') || img.getAttribute('data-url') || '';
  const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
  let candidate = lazy;
  if (!candidate && srcset) {
    candidate = srcset.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop() || '';
  }
  if (!candidate) candidate = img.getAttribute('src') || '';
  const url = imageUrl(candidate, BASE);
  if (!url || isPlaceholder(url) || /\.svg(?:$|\?)/i.test(url)) return '';
  return url;
}

// 懒加载封面：容器里第一个可用图片。
function coverOf(scope) {
  if (!scope) return '';
  if (scope.tagName && scope.tagName.toUpperCase() === 'IMG') return imageOf(scope);
  for (const img of scope.querySelectorAll('img')) {
    const url = imageOf(img);
    if (url) return url;
  }
  return '';
}

// 详情链接：优先 CONFIG.detailSelector，其次容器里第一个指向内容的 a[href]。
// 容器自身就是 a 标签时（如 <a class="card" href>），直接取容器的 href。
function linkOf(scope) {
  const sel = CONFIG.detailSelector || 'a[href]';
  const link = scope.matches?.('a[href]') ? scope : scope.querySelector(sel) || scope.querySelector('a[href]');
  if (!link) return '';
  const href = link.getAttribute('href') || '';
  if (!href || href.startsWith('#') || /^(javascript|mailto):/i.test(href)) return '';
  try {
    const url = new URL(href, BASE);
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    const self = new URL(BASE).hostname.toLowerCase();
    if (host !== self && host !== self.replace(/^www\./, '') && !host.endsWith('.' + self.replace(/^www\./, ''))) return '';
    return url.pathname + (url.search || '');
  } catch (_) { return ''; }
}

function itemOf(scope) {
  const path = linkOf(scope);
  if (!path) return null;
  const title = text(scope.querySelector(CONFIG.titleSelector || '.title, .name, h2, h3, h4'));
  if (!title) return null;
  const cover = coverOf(scope);
  if (!cover) return null;
  // 作品 id 用完整站内路径：详情页直接按 id 取页面，不丢 /manga/ 这类前缀。
  const id = path.split('?')[0];
  const meta = text(scope.querySelector(CONFIG.metaSelector || '.meta, .info, .date, .chapter'));
  return {
    id,
    title,
    cover,
    url: BASE + path,
    coverAspect: null,
    uploaded: '',
    subtitle: meta && meta !== title ? meta.slice(0, 100) : '',
    mediaKind: 'comic',
    pages: 0,
    tags: [],
    authors: [],
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const scope of doc.querySelectorAll(CONFIG.itemSelector)) {
    const row = itemOf(scope);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '列表解析失败');
  return items;
}

// 章节：只接受详情路径下面的一组链接，每章一章。
// 这样侧边栏、推荐位的其它漫画链接不会被误当成章节。
function chaptersOf(doc, id) {
  const out = [], seen = new Set();
  const prefix = id.replace(/\/+$/, '') + '/';
  for (const a of doc.querySelectorAll(CONFIG.chapterSelector || 'a[href]')) {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#')) continue;
    try {
      const url = new URL(href, BASE);
      if (url.protocol !== 'https:') continue;
      const self = new URL(BASE).hostname.toLowerCase();
      const host = url.hostname.toLowerCase();
      if (host !== self && host !== self.replace(/^www\./, '') && !host.endsWith('.' + self.replace(/^www\./, ''))) continue;
      const path = url.pathname + (url.search || '');
      if (!path.startsWith(prefix) || seen.has(path)) continue;
      seen.add(path);
      out.push({id: path, title: text(a) || '第 ' + (out.length + 1) + ' 章'});
    } catch (_) { /* 跳过非法地址 */ }
  }
  return out;
}

// 章节内图片：按 DOM 顺序取，过滤站点图标与占位图。
function imagesOf(doc) {
  const out = [], seen = new Set();
  const selector = CONFIG.imageSelector
    || '.reading-content img, .read-content img, .chapter-content img, .entry-content img, .post-content img, .gallery-item img, .moreImages img, img.photo-img, .position-relative img, article img';
  for (const img of doc.querySelectorAll(selector)) {
    const url = imageOf(img);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

// 详情页封面：优先站点配置的选择器，其次 og:image，再正文首图/页面图片。
function detailCoverOf(doc, images) {
  if (CONFIG.detailCoverSelector) {
    const sel = CONFIG.detailCoverSelector;
    if (/^meta\[/.test(sel)) {
      const el = doc.querySelector(sel);
      const url = el ? imageUrl(el.getAttribute('content'), BASE) : '';
      if (url && !isPlaceholder(url)) return url;
    } else {
      const scope = doc.querySelector(sel);
      const url = scope ? coverOf(scope) : '';
      if (url) return url;
    }
  }
  const og = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'), BASE);
  if (og && !isPlaceholder(og)) return og;
  if (images.length) return images[0];
  return coverOf(doc);
}

const def = {
  i18n: CONFIG.i18n,
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'comic', category: CONFIG.category, language: CONFIG.language || 'en', color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  imageHeaders: CONFIG.noImageReferer
    ? {Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}
    : {Referer: BASE + '/', ...PAGE_HEADERS},
  idPattern: CONFIG.idPattern,
  defaultFeed: 'latest',
  feeds: CONFIG.feeds || [{key: 'latest', label: '最新'}],
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000, headers: PAGE_HEADERS});
    this.http.ensureOk(response);
    return response.body;
  },

  // 章节列表懒加载时（Madara 的 li.wp-manga-chapter 为空）请求站点 ajax/chapters/。
  async loadChapters(id, doc) {
    let list = chaptersOf(doc, id);
    if (list.length) return list;
    if (!CONFIG.ajaxChapters && CONFIG.ajaxChapters !== undefined) return list;
    try {
      const response = await this.http.post(BASE + id.replace(/\/+$/, '') + '/ajax/chapters/', {
        timeout: 20000,
        headers: {
          Referer: BASE + id,
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: '',
      });
      if (response && response.status === 200 && response.body) {
        list = chaptersOf(Park.html.parse(response.body), id);
      }
    } catch (_) { /* 站点没有这个接口时保持空列表 */ }
    return list;
  },

  async listing(page) {
    const current = pageOf(page);
    // 部分站点 /page/1/ 直接报 400 或首页另有入口，第一页可用 CONFIG.listFirst 覆盖。
    const path = current === 1
      ? (CONFIG.listFirst || '/')
      : CONFIG.listPath.replace('{page}', String(current));
    const html = await this.page(path);
    const items = parseList(html);
    const hasNext = items.length >= (CONFIG.perPage || 12)
      || !!Park.html.parse(html).querySelector('a.next, a[rel="next"], .pagination a.next, .wp-block-query-pagination-next');
    return {items, page: current, hasNext};
  },

  async feed(key, req) {
    const feed = (CONFIG.feeds || [{key: 'latest'}])[0];
    if (key !== feed.key) throw Park.error('CONFIG', '未知列表');
    return this.listing(req.page);
  },

  async detail(value) {
    const id = idOf(value);
    const html = await this.page(id.startsWith('/') ? id : '/' + id);
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector(CONFIG.detailTitleSelector || 'h1'))
      || text(doc.querySelector('.post-title, .entry-title, title'));
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const chapters = await this.loadChapters(id, doc);
    const images = imagesOf(doc);
    const tags = [];
    for (const a of doc.querySelectorAll(CONFIG.tagSelector || '.tags a, .tag a, .genre a, a[href*="/tag/"]')) {
      const name = text(a);
      if (!name || name.length > 30) continue;
      tags.push({name, keyword: name});
    }
    return {
      id,
      title,
      cover: detailCoverOf(doc, images),
      url: BASE + id,
      coverAspect: null,
      uploaded: text(doc.querySelector('.date, .time, .update-time')) || '',
      subtitle: text(doc.querySelector('.summary, .description, .intro')) || '',
      mediaKind: 'comic',
      pages: images.length,
      description: text(doc.querySelector('.summary, .description, .intro')).slice(0, 2000),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      chapters: chapters.length > 1 ? chapters : null,
    };
  },

  async chapter(value, chapterId) {
    const id = idOf(value);
    let target = '';
    if (chapterId && chapterId !== '_') {
      target = chapterId.startsWith('/') ? chapterId : '/' + chapterId;
    } else {
      // verify 与单章模式都传 '_'：优先取详情页里最新的一章；没有章节时读详情页本身。
      const detailDoc = Park.html.parse(await this.page(id));
      const chapters = await this.loadChapters(id, detailDoc);
      target = chapters.length ? chapters[0].id : id;
    }
    let html = await this.page(target);
    let images = imagesOf(Park.html.parse(html));
    if (!images.length) images = RC_AES.decryptChapterImages(html, url => imageUrl(url, BASE));
    if (!images.length && target !== id) {
      // 个别站点最新章文件缺失，退回详情页或上一章再取一次。
      const detailDoc = Park.html.parse(await this.page(id));
      const chapters = await this.loadChapters(id, detailDoc);
      for (const chapter of chapters.slice(1, 5)) {
        images = imagesOf(Park.html.parse(await this.page(chapter.id)));
        if (images.length) break;
      }
      if (!images.length) images = imagesOf(detailDoc);
    }
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: CONFIG.noImageReferer
      ? {Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}
      : {Referer: BASE + '/', ...PAGE_HEADERS}}))};
  },
};

// 站点没有文字搜索时不声明 search，应用会隐藏搜索入口。
if (CONFIG.searchPath) {
  def.search = async function (req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const current = pageOf(req.page);
    const path = CONFIG.searchPath
      .replace('{q}', encodeURIComponent(keyword.slice(0, 80)))
      .replace('{page}', String(current));
    const items = parseList(await this.page(path), true);
    return {items, page: current, hasNext: items.length >= (CONFIG.perPage || 12)};
  };
}

// 站点 wp-manga-chapter-images-protection 插件用 AES-256-CBC 加密章节图集，
// 密钥由 wpmangaprotectornonce 与 chapter_data.s 经 OpenSSL EVP_BytesToKey(MD5) 派生。
const RC_AES = (function () {
  function gfMul(a, b) { let p = 0; for (let i = 0; i < 8; i++) { if (b & 1) p ^= a; const hi = a & 0x80; a = (a << 1) & 0xff; if (hi) a ^= 0x1b; b >>= 1; } return p; }
  function rotl8(x, n) { return ((x << n) | (x >> (8 - n))) & 0xff; }
  const SBOX = new Uint8Array(256), INV = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    let b = 0;
    if (i) { let res = 1, base = i, exp = 254; while (exp) { if (exp & 1) res = gfMul(res, base); base = gfMul(base, base); exp >>= 1; } b = res; }
    const s = (b ^ rotl8(b, 1) ^ rotl8(b, 2) ^ rotl8(b, 3) ^ rotl8(b, 4) ^ 0x63) & 0xff;
    SBOX[i] = s; INV[s] = i;
  }
  const RCON = []; { let rc = 1; for (let i = 0; i < 15; i++) { RCON.push(rc); rc = gfMul(rc, 2); } }
  function expandKey(key) {
    const w = [];
    for (let i = 0; i < 8; i++) w.push(Array.from(key.slice(4 * i, 4 * i + 4)));
    for (let i = 8; i < 60; i++) {
      let t = w[i - 1].slice();
      if (i % 8 === 0) { t = [t[1], t[2], t[3], t[0]].map(x => SBOX[x]); t[0] ^= RCON[i / 8 - 1]; }
      else if (i % 8 === 4) t = t.map(x => SBOX[x]);
      w[i] = w[i - 8].map((b, j) => b ^ t[j]);
    }
    return w;
  }
  function addRK(s, w, round) { for (let c = 0; c < 4; c++) { const k = w[round * 4 + c]; for (let r = 0; r < 4; r++) s[4 * c + r] ^= k[r]; } }
  function invShiftRows(s) { const t = s.slice(); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c - r + 4) % 4) + r]; }
  function invMixCol(a) {
    return [
      gfMul(a[0], 14) ^ gfMul(a[1], 11) ^ gfMul(a[2], 13) ^ gfMul(a[3], 9),
      gfMul(a[0], 9) ^ gfMul(a[1], 14) ^ gfMul(a[2], 11) ^ gfMul(a[3], 13),
      gfMul(a[0], 13) ^ gfMul(a[1], 9) ^ gfMul(a[2], 14) ^ gfMul(a[3], 11),
      gfMul(a[0], 11) ^ gfMul(a[1], 13) ^ gfMul(a[2], 9) ^ gfMul(a[3], 14),
    ];
  }
  function decryptBlock(block, w) {
    const s = Array.from(block);
    addRK(s, w, 14);
    for (let round = 13; round >= 1; round--) {
      invShiftRows(s);
      for (let i = 0; i < 16; i++) s[i] = INV[s[i]];
      addRK(s, w, round);
      for (let c = 0; c < 4; c++) { const o = invMixCol([s[4 * c], s[4 * c + 1], s[4 * c + 2], s[4 * c + 3]]); for (let r = 0; r < 4; r++) s[4 * c + r] = o[r]; }
    }
    invShiftRows(s);
    for (let i = 0; i < 16; i++) s[i] = INV[s[i]];
    addRK(s, w, 0);
    return Uint8Array.from(s);
  }
  function aesCbcDecrypt(key, iv, ct) {
    const w = expandKey(key), out = new Uint8Array(ct.length);
    let prev = iv;
    for (let off = 0; off < ct.length; off += 16) {
      const blk = decryptBlock(ct.slice(off, off + 16), w);
      for (let i = 0; i < 16; i++) out[off + i] = blk[i] ^ prev[i];
      prev = ct.slice(off, off + 16);
    }
    let pad = out[out.length - 1];
    if (pad < 1 || pad > 16) pad = 0;
    return out.slice(0, out.length - pad);
  }
  function md5(bytes) {
    const shifts = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    const K = []; for (let i = 0; i < 64; i++) K.push(Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
    const len = bytes.length, total = (((len + 8 + 63) >> 6) << 6);
    const msg = new Uint8Array(total); msg.set(bytes); msg[len] = 0x80;
    const bits = len * 8; for (let i = 0; i < 8; i++) msg[total - 8 + i] = Math.floor(bits / Math.pow(2, 8 * i)) & 0xff;
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    const rol = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;
    for (let off = 0; off < total; off += 64) {
      const M = []; for (let i = 0; i < 16; i++) M[i] = msg[off + 4 * i] | (msg[off + 4 * i + 1] << 8) | (msg[off + 4 * i + 2] << 16) | (msg[off + 4 * i + 3] << 24);
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + K[i] + M[g]) >>> 0;
        A = D; D = C; C = B; B = (B + rol(F, shifts[i])) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const out = new Uint8Array(16);
    for (const pair of [[0, a0], [4, b0], [8, c0], [12, d0]]) for (let i = 0; i < 4; i++) out[pair[0] + i] = (pair[1] >>> (8 * i)) & 0xff;
    return out;
  }
  function hexBytes(hex) { const out = new Uint8Array(hex.length / 2); for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(2 * i, 2 * i + 2), 16) || 0; return out; }
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function b64Bytes(text) {
    const s = String(text || '').replace(/[^A-Za-z0-9+/=]/g, ''), out = [];
    let buf = 0, bits = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i]; if (ch === '=') break;
      const v = B64.indexOf(ch); if (v < 0) continue;
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); }
    }
    return Uint8Array.from(out);
  }
  function utf8(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length;) {
      const b = bytes[i++];
      if (b < 0x80) s += String.fromCharCode(b);
      else if (b < 0xe0) s += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i++] & 0x3f));
      else if (b < 0xf0) { const b2 = bytes[i++], b3 = bytes[i++]; s += String.fromCharCode(((b & 0x0f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)); }
      else { const b2 = bytes[i++], b3 = bytes[i++], b4 = bytes[i++]; let cp = ((b & 7) << 18) | ((b2 & 0x3f) << 12) | ((b3 & 0x3f) << 6) | (b4 & 0x3f); cp -= 0x10000; s += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff)); }
    }
    return s;
  }
  function evpKey(pass, salt, len) {
    const pw = []; for (let i = 0; i < pass.length; i++) pw.push(pass.charCodeAt(i) & 0xff);
    const d = []; let prev = []; const saltArr = Array.from(salt);
    while (d.length < len) { const h = md5(Uint8Array.from(prev.concat(pw, saltArr))); d.push(...h); prev = Array.from(h); }
    return Uint8Array.from(d.slice(0, len));
  }
  return {
    decryptChapterImages(html, decode) {
      const m = String(html || '').match(/var\s+chapter_data\s*=\s*'([^']+)'/);
      if (!m) return [];
      let data;
      try { data = JSON.parse(m[1]); } catch (_) { return []; }
      if (!data || !data.ct || !data.iv || !data.s) return [];
      const nonceMatch = /wpmangaprotectornonce\s*=\s*['"]([^'"]+)['"]/.exec(html) || /protectornonce\s*=\s*['"]([^'"]+)['"]/.exec(html);
      if (!nonceMatch) return [];
      try {
        const key = evpKey(nonceMatch[1], hexBytes(String(data.s)), 32);
        let list = JSON.parse(utf8(aesCbcDecrypt(key, hexBytes(String(data.iv)), b64Bytes(String(data.ct)))));
        if (typeof list === 'string') list = JSON.parse(list);
        if (!Array.isArray(list)) return [];
        const out = [], seen = new Set();
        for (const raw of list) {
          const u = decode(String(raw).replace(/\\\//g, '/'));
          if (!u || seen.has(u)) continue;
          seen.add(u); out.push(u);
        }
        return out;
      } catch (_) { return []; }
    },
  };
})();

Park.register(def);
})();
