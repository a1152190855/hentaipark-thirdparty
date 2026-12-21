/*
 * Cosplay Rule34（cosplayrule34.com）：英文 Cosplay 图集站。
 *
 * 列表   /?page=N，卡片 div.grid-item 用 onclick 跳转 /post/<id>，封面在行内 background-image
 * 详情   /post/<id>，图集来自 a[data-fancybox="gallery"] 与 img.img-fluid
 * 搜索   /search/<关键词>
 * 作品语言：英文；内容归属：欧美内容。
 */
(function () {
'use strict';

const BASE = 'https://cosplayrule34.com';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', Referer: BASE + '/'};
const IMAGE_HEADERS = {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\d{1,12}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function imageUrl(value) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:|^javascript:/i.test(raw)) return '';
    const url = new URL(raw, BASE + '/');
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    if (url.hostname.toLowerCase() !== 'cosplayrule34.com' && !url.hostname.toLowerCase().endsWith('.cosplayrule34.com')) return '';
    return url.href;
  } catch (_) { return ''; }
}

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const card of doc.querySelectorAll('.grid-item, .grid-item-more')) {
    let id = '';
    const onclick = card.getAttribute('onclick') || '';
    const m = /\/post\/(\d+)/.exec(onclick);
    if (m) id = m[1];
    const link = card.querySelector('a[href*="/post/"]');
    if (!id && link) {
      const lm = /\/post\/(\d+)/.exec(link.getAttribute('href') || '');
      if (lm) id = lm[1];
    }
    if (!id || seen.has(id)) continue;
    const style = card.getAttribute('style') || '';
    const bg = /background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i.exec(style);
    const cover = imageUrl(bg ? bg[1] : '');
    if (!cover) continue;
    const titleNode = card.querySelector('a[href="/post/' + id + '"], a[href="/post/' + id + '/"]');
    const title = text(titleNode) || link?.getAttribute('title') || '';
    if (!title) continue;
    seen.add(id);
    items.push({
      id,
      title,
      cover,
      coverAspect: 1 / 1.6,
      uploaded: '',
      subtitle: '',
      mediaKind: 'comic',
      pages: 0,
      tags: [],
      authors: [],
    });
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '列表解析失败');
  return items;
}

async function page(path) {
  const response = await this.http.get(BASE + path, {timeout: 30000, headers: PAGE_HEADERS});
  this.http.ensureOk(response);
  return response.body;
}

function galleryImages(doc) {
  const out = [], seen = new Set();
  for (const a of doc.querySelectorAll('a[data-fancybox="gallery"][href]')) {
    const url = imageUrl(a.getAttribute('href'));
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  if (out.length) return out;
  for (const img of doc.querySelectorAll('img.img-fluid')) {
    const url = imageUrl(img.getAttribute('data-src') || img.getAttribute('src'));
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '英文图集站，欧美内容': '英文圖集站，歐美內容，支援最新列表與搜尋',
      '用标题关键词搜索': '用標題關鍵詞搜尋',
      '作品编号无效': '作品編號無效',
      '列表解析失败': '列表解析失敗',
      '详情解析失败': '詳情解析失敗',
      '此作品没有可读的图片': '此作品沒有可讀的圖片',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    ja: {
      '英文图集站，欧美内容': '英文画像サイト、欧米コンテンツ、最新一覧と検索に対応',
      '用标题关键词搜索': 'タイトルのキーワードで検索',
      '作品编号无效': '作品IDが無効です',
      '列表解析失败': '一覧の解析に失敗しました',
      '详情解析失败': '詳細の解析に失敗しました',
      '此作品没有可读的图片': 'この作品には閲覧可能な画像がありません',
      '未知列表': '不明なリストです',
      '标签': 'タグ',
    },
    ko: {
      '英文图集站，欧美内容': '영어 화보 사이트, 서양 콘텐츠, 최신 목록 및 검색 지원',
      '用标题关键词搜索': '제목 키워드로 검색',
      '作品编号无效': '작품 ID가 유효하지 않습니다',
      '列表解析失败': '목록 분석에 실패했습니다',
      '详情解析失败': '상세 분석에 실패했습니다',
      '此作品没有可读的图片': '이 작품에는 볼 수 있는 이미지가 없습니다',
      '未知列表': '알 수 없는 목록입니다',
      '标签': '태그',
    },
    en: {
      '英文图集站，欧美内容': 'English image gallery site, Western content, with latest list and search',
      '用标题关键词搜索': 'Search by title keyword',
      '作品编号无效': 'Invalid work ID',
      '列表解析失败': 'Failed to parse the list',
      '详情解析失败': 'Failed to parse the work page',
      '此作品没有可读的图片': 'No readable images for this work',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
    es: {
      '英文图集站，欧美内容': 'Sitio de galerías en inglés, contenido occidental, con lista de novedades y búsqueda',
      '用标题关键词搜索': 'Buscar por palabra clave del título',
      '作品编号无效': 'ID de obra no válido',
      '列表解析失败': 'Error al analizar la lista',
      '详情解析失败': 'Error al analizar la página de la obra',
      '此作品没有可读的图片': 'Esta obra no tiene imágenes legibles',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
    },
    ru: {
      '英文图集站，欧美内容': 'Англоязычный сайт галерей, западный контент: новый список и поиск',
      '用标题关键词搜索': 'Поиск по ключевому слову в названии',
      '作品编号无效': 'Недопустимый ID работы',
      '列表解析失败': 'Не удалось разобрать список',
      '详情解析失败': 'Не удалось разобрать страницу работы',
      '此作品没有可读的图片': 'У этой работы нет читаемых изображений',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
    },
    ar: {
      '英文图集站，欧美内容': 'موقع معرض صور بالإنجليزية، محتوى غربي، مع أحدث قائمة والبحث',
      '用标题关键词搜索': 'ابحث بالكلمة المفتاحية في العنوان',
      '作品编号无效': 'معرف العمل غير صالح',
      '列表解析失败': 'فشل تحليل القائمة',
      '详情解析失败': 'فشل تحليل صفحة العمل',
      '此作品没有可读的图片': 'لا توجد صور قابلة للقراءة لهذا العمل',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
    },
  },
  key: 'cosplayrule34',
  name: 'Cosplay Rule34',
  version: '0.0.1',
  minAppVersion: '0.13.6',
  type: 'comic',
  category: 'gallery',
  language: 'en',
  color: '#EC4899',
  homepage: BASE + '/',
  description: '英文图集站，欧美内容',
  domains: ['cosplayrule34.com'],
  network: {mode: 'auto', vpnHint: true},
  imageHeaders: IMAGE_HEADERS,
  linkPatterns: ['cosplayrule34\\.com/post/(\\d+)'],
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async listing(pageNo) {
    const current = pageOf(pageNo);
    const path = current > 1 ? '/?page=' + current : '/';
    const html = await page.call(this, path);
    const items = parseList(html);
    const doc = Park.html.parse(html);
    const hasNext = items.length >= 10 && !!doc.querySelector('a[href*="?page=' + (current + 1) + '"]');
    return {items, page: current, hasNext};
  },

  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing(req.page);
  },

  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const current = pageOf(req.page);
    const base = '/search/' + encodeURIComponent(keyword.slice(0, 80));
    const path = current > 1 ? base + '?page=' + current : base;
    const html = await page.call(this, path);
    const items = parseList(html, true);
    return {items, page: current, hasNext: items.length >= 10};
  },

  async detail(value) {
    const id = idOf(value);
    const html = await page.call(this, '/post/' + id);
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('h1')) || text(doc.querySelector('title')).replace(/\s*-\s*\d+\s*$/, '');
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const images = galleryImages(doc);
    const og = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'));
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href^="/model/"], a[href^="/cosplay/"]')) {
      const name = text(a);
      if (!name || name.length > 40 || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    return {
      id,
      title,
      cover: images[0] || og || '',
      url: BASE + '/post/' + id,
      coverAspect: 1 / 1.6,
      uploaded: '',
      subtitle: '',
      mediaKind: 'comic',
      pages: images.length,
      description: '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      chapters: null,
    };
  },

  async chapter(value) {
    const id = idOf(value);
    const html = await page.call(this, '/post/' + id);
    const doc = Park.html.parse(html);
    const images = galleryImages(doc);
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: IMAGE_HEADERS}))};
  },
});
})();
