/*
 * 次元宝箱（ciyuanbaoxiang.com）：中文图集站。
 *
 * 站点关闭了公开 WordPress REST API，列表、搜索与详情改用原站 HTML 解析。
 * 列表卡片链接包含文章 ID；文章正文图片按出现顺序作为章节页面。
 * 作品语言：中文；内容归属：中国内容。
 */
(function () {
'use strict';

const CONFIG = {
  "key": "ciyuanbaoxiang",
  "name": "次元宝箱",
  "version": "0.0.1",
  "category": "gallery",
  "color": "#546E7A",
  "language": "zh",
  "description": "中文图集站，中国内容",
  "base": "https://ciyuanbaoxiang.com",
  "domains": [
    "ciyuanbaoxiang.com"
  ],
  "searchHint": "用标题关键词搜索",
  "i18n": {
    "zh": {
      "中文图集站，中国内容": "中文图集站，按分类浏览与搜索",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "zh-Hant": {
      "中文图集站，中国内容": "中文图集站，分類瀏覽與搜尋",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ja": {
      "中文图集站，中国内容": "中文图集サイト、カテゴリ表示と検索に対応",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ko": {
      "中文图集站，中国内容": "中文图集 사이트, 카테고리 탐색과 검색 지원",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "en": {
      "中文图集站，中国内容": "中文 图集 site with category browsing and search",
      "用标题关键词搜索": "Search by title keyword",
      "作品编号无效": "Invalid work ID",
      "站点返回的数据无效": "The site returned invalid data",
      "未知列表": "Unknown list",
      "此作品没有可读的图片": "No readable images for this work",
      "标签": "Tags"
    },
    "es": {
      "中文图集站，中国内容": "Sitio de 图集 en 中文, con navegación por categorías y búsqueda",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ru": {
      "中文图集站，中国内容": "Сайт 图集 (中文), категории и поиск",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ar": {
      "中文图集站，中国内容": "موقع 图集 بلغة 中文، تصفح حسب الفئة والبحث",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    }
  }
};
const BASE = CONFIG.base;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
const PAGE_HEADERS = {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'};

// 图片来自站点自身或 CDN，只校验公网 HTTPS。
// 部分站点正文里写的是 http 图片地址，站点本身支持 https，升级后再校验。
// 个别图片主机在部分出口不可达时，按站点配置经公共图片代理转发（verify 与真机同样适用）。
function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base);
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    const host = url.hostname.toLowerCase();
    const proxyHosts = Array.isArray(CONFIG.proxyHosts) ? CONFIG.proxyHosts.map(item => String(item).toLowerCase()) : [];
    if (proxyHosts.includes(host)) {
      const proxy = `https://wsrv.nl/?url=${encodeURIComponent(url.href)}`;
      return Park.url.parse(proxy, 'https://wsrv.nl/', [new URL(proxy).hostname])?.href || '';
    }
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const stripTags = value => Park.html.unescape(String(value || '').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();

function imagesOf(post) {
  const content = String(post?.content?.rendered || '');
  const out = [], seen = new Set();
  // 图片可能写在 src、data-src、data-lazy-src 或 srcset 里，逐个属性检查。
  const ATTRS = ['src', 'data-src', 'data-lazy-src', 'data-original', 'srcset', 'data-srcset'];
  for (const match of content.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    // 插入视频播放器时常用一张 splash 占位图，尺寸和真实内容图完全不同，跳过。
    if (/\bclass="[^"]*\b(?:fp-splash|video-splash|splash-image)\b/i.test(tag)) continue;
    let candidate = '';
    // 属性值可能用单引号或双引号，两种都要认。
    for (const attr of ATTRS) {
      const found = new RegExp('\\b' + attr + '=["\']([^"\']+)["\']', 'i').exec(tag);
      if (!found) continue;
      const raw = found[1].trim();
      // srcset 形如 "url1 320w, url2 640w"，取最后一个（通常最大）。
      const value = attr.includes('srcset')
        ? raw.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop()
        : raw;
      if (value) { candidate = value; break; }
    }
    const url = imageUrl(candidate, BASE);
    if (!url || seen.has(url)) continue;
    // 过滤主题图标、emoji、头像、占位图等非内容图。
    if (/\/(?:emoji|avatar|icon|logo|spinner|blank|placeholder)\./i.test(url)) continue;
    if (/\/wp-(?:includes|admin)\//i.test(url)) continue;
    if (/\.svg(?:$|\?)/i.test(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

Park.register({
  i18n: CONFIG.i18n,
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'comic', category: CONFIG.category, language: CONFIG.language || 'en', color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  // 部分站点的 WAF 要求图片请求也带 Accept，缺了会返回 403。
  imageHeaders: PAGE_HEADERS,
  idPattern: '^/(?:[^/]+/){2,}[1-9]\\d{0,11}\\.html$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async htmlPage(path) {
    const url = new URL(path, BASE + '/');
    if (url.origin !== BASE) throw Park.error('NOT_FOUND', '作品编号无效');
    const html = await this.http.text(url.href, {timeout: 30000, headers: {Accept: 'text/html,application/xhtml+xml', Referer: BASE + '/'}});
    return {url, doc: Park.html.parse(html)};
  },
  htmlItems(doc) {
    const items = [], seen = new Set();
    for (const anchor of doc.querySelectorAll('a[href]')) {
      let url;
      try { url = new URL(anchor.getAttribute('href'), BASE + '/'); } catch (_) { continue; }
      if (url.origin !== BASE || url.pathname.startsWith('/help/')
        || !/^\/(?:[^/]+\/){2,}[1-9]\d{0,11}\.html$/.test(url.pathname)) continue;
      const id = url.pathname;
      if (seen.has(id)) continue;
      let card = anchor;
      for (let depth = 0; depth < 6 && card; depth += 1, card = card.parentNode) {
        if (card.querySelector && card.querySelector('img[data-lazy-src], img[data-src], img[src]')) break;
      }
      const image = card && card.querySelector ? card.querySelector('img[data-lazy-src], img[data-src], img[src]') : null;
      const cover = imageUrl(image?.getAttribute('data-lazy-src') || image?.getAttribute('data-src') || image?.getAttribute('src'), url.href);
      const title = stripTags(image?.getAttribute('alt') || anchor.getAttribute('title') || anchor.textContent || '');
      if (!cover || !title) continue;
      seen.add(id);
      items.push({id, title, cover, url: url.href, mediaKind: 'comic', contentDomain: 'gallery'});
    }
    return items;
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    const {doc} = await this.htmlPage(page === 1 ? '/' : '/page/' + page + '/');
    const items = this.htmlItems(doc);
    return {items, page, hasNext: items.length >= 20};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const path = '/?s=' + encodeURIComponent(keyword.slice(0, 100)) + (page > 1 ? '&paged=' + page : '');
    const {doc} = await this.htmlPage(path);
    return {items: this.htmlItems(doc), page, hasNext: false};
  },
  async detail(value) {
    const path = String(value || '').trim();
    if (!/^\/(?:[^/]+\/){2,}[1-9]\d{0,11}\.html$/.test(path)) throw Park.error('NOT_FOUND', '作品编号无效');
    const {url, doc} = await this.htmlPage(path);
    const title = stripTags(doc.querySelector('h1')?.textContent || doc.querySelector('title')?.textContent || '');
    const body = doc.querySelector('.entry-content');
    const images = body ? imagesOf({content: {rendered: body.innerHTML || ''}}) : [];
    const cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'), url.href) || images[0] || '';
    if (!title || !cover) throw Park.error('NOT_FOUND', '作品编号无效');
    return {id: path, title, cover, url: url.href, description: stripTags(body?.textContent || '').slice(0, 4000), pages: images.length, chapters: null, singleChapterId: '_', mediaKind: 'comic', contentDomain: 'gallery'};
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const path = String(value || '').trim();
    if (!/^\/(?:[^/]+\/){2,}[1-9]\d{0,11}\.html$/.test(path)) throw Park.error('NOT_FOUND', '作品编号无效');
    const {doc} = await this.htmlPage(path);
    const body = doc.querySelector('.entry-content');
    const images = body ? imagesOf({content: {rendered: body.innerHTML || ''}}) : [];
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: PAGE_HEADERS}))};
  },
});
})();
