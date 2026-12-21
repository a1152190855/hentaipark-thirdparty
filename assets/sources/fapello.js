/*
 * Fapello（fapello.com）：英文 OnlyFans 泄露图集站。
 *
 * 列表   / 与 /page-N/，首页 .img_feed 卡片指向模型页 /<slug>/
 * 详情   /<slug>/，图集在 content/... 路径下，_300px 缩略图可替换为原图
 * 作品语言：英文；内容归属：欧美内容。
 */
(function () {
'use strict';

const BASE = 'https://fapello.com';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const IMAGE_HEADERS = {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'};
const RESERVED = /^(?:assets|content|hot|new|forum|welcome|signup|login|logout|contacts|dmca|2257|privacy|terms|search|search_v2|page-\d+|amateur|cosplay|onlyfans|leaks|video|videos|photo|photos|model|models)$/i;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function slugOf(value) {
  const slug = String(value == null ? '' : value).trim().replace(/^\/+|\/+$/g, '');
  if (!slug || slug.length > 120 || !/^[A-Za-z0-9._-]+$/.test(slug) || RESERVED.test(slug)) {
    throw Park.error('NOT_FOUND', '作品编号无效');
  }
  return slug;
}

function imageUrl(value) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:|^javascript:/i.test(raw)) return '';
    const url = new URL(raw, BASE + '/');
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    if (url.hostname.toLowerCase() !== 'fapello.com') return '';
    if (!/^\/content\//.test(url.pathname)) return '';
    return url.href;
  } catch (_) { return ''; }
}

function fullImage(url) {
  return String(url || '').replace(/_300px(\.(?:jpe?g|png|webp))$/i, '$1');
}

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

function parseList(html) {
  const doc = Park.html.parse(html);
  const map = new Map();
  for (const img of doc.querySelectorAll('img.img_feed')) {
    const link = img.closest('a[href]');
    if (!link) continue;
    let url;
    try { url = new URL(link.getAttribute('href'), BASE + '/'); } catch (_) { continue; }
    if (url.hostname.toLowerCase() !== 'fapello.com') continue;
    const slug = url.pathname.replace(/^\/+|\/+$/g, '');
    if (!slug || RESERVED.test(slug) || !/^[A-Za-z0-9._-]+$/.test(slug)) continue;
    const cover = imageUrl(fullImage(img.getAttribute('src') || img.getAttribute('data-src') || ''));
    if (!cover) continue;
    const title = (img.getAttribute('alt') || slug).trim().slice(0, 160);
    if (!map.has(slug)) map.set(slug, {
      id: slug, title, cover, url: BASE + '/' + slug + '/', coverAspect: 9 / 16,
      uploaded: '', subtitle: '', mediaKind: 'comic', pages: 0, tags: [], authors: [],
    });
  }
  const items = [...map.values()];
  if (!items.length) throw Park.error('PARSE', '列表解析失败');
  return items;
}

async function page(path) {
  const response = await this.http.get(BASE + path, {timeout: 30000, headers: PAGE_HEADERS});
  this.http.ensureOk(response);
  return response.body;
}

function galleryImages(doc) {
  const out = [], seen = new Set();
  for (const img of doc.querySelectorAll('img[src*="/content/"], img[data-src*="/content/"]')) {
    const url = imageUrl(fullImage(img.getAttribute('data-src') || img.getAttribute('src') || ''));
    if (!url || seen.has(url)) continue;
    if (/\/(?:logo|favicon|avatar)[^/]*$/i.test(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '英文图集站，欧美内容': '英文圖集站，歐美內容，支援最新列表',
      '用标题关键词搜索': '用標題關鍵詞搜尋',
      '作品编号无效': '作品編號無效',
      '列表解析失败': '列表解析失敗',
      '详情解析失败': '詳情解析失敗',
      '此作品没有可读的图片': '此作品沒有可讀的圖片',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    en: {
      '英文图集站，欧美内容': 'English image gallery site, Western content, with latest list',
      '用标题关键词搜索': 'Search by title keyword',
      '作品编号无效': 'Invalid work ID',
      '列表解析失败': 'Failed to parse the list',
      '详情解析失败': 'Failed to parse the work page',
      '此作品没有可读的图片': 'No readable images for this work',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
  },
  key: 'fapello',
  name: 'Fapello',
  version: '0.0.2',
  minAppVersion: '0.13.6',
  type: 'comic',
  category: 'gallery',
  language: 'en',
  color: '#EC4899',
  homepage: BASE + '/',
  description: '英文图集站，欧美内容',
  domains: ['fapello.com'],
  network: {mode: 'auto', vpnHint: true},
  imageNetwork: {mode: 'browser', origin: BASE, domains: ['fapello.com']},
  imageHeaders: IMAGE_HEADERS,
  linkPatterns: ['fapello\\.com/([A-Za-z0-9._-]+)/?$'],
  idPattern: '^([A-Za-z0-9._-]{1,120})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  browseLayout: 'grid',

  async listing(pageNo) {
    const current = pageOf(pageNo);
    const path = current > 1 ? '/page-' + current + '/' : '/';
    const html = await page.call(this, path);
    const items = parseList(html);
    const doc = Park.html.parse(html);
    const hasNext = !!doc.querySelector('a[href*="/page-' + (current + 1) + '/"]');
    return {items, page: current, hasNext};
  },

  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing(req.page);
  },

  async detail(value) {
    const slug = slugOf(value);
    const html = await page.call(this, '/' + slug + '/');
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('h2, h1')) || text(doc.querySelector('title')).replace(/\s*-\s*Fapello.*$/i, '');
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const images = galleryImages(doc);
    return {
      id: slug,
      title: title.slice(0, 160),
      cover: images[0] || '',
      url: BASE + '/' + slug + '/',
      coverAspect: 9 / 16,
      uploaded: '',
      subtitle: '',
      mediaKind: 'comic',
      pages: images.length,
      description: String(doc.querySelector('meta[name="description"]')?.getAttribute('content') || '').trim(),
      tags: [],
      authors: [],
      chapters: null,
    };
  },

  async chapter(value) {
    const slug = slugOf(value);
    const html = await page.call(this, '/' + slug + '/');
    const doc = Park.html.parse(html);
    const images = galleryImages(doc);
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: IMAGE_HEADERS}))};
  },
});
})();
