/*
 * Manga18X（manga18x.net）：英文成人漫画站。
 *
 * 站点列表/详情/搜索解析 manga18x.net 自身 HTML；章节页的原图指向同源镜像
 * manhwaclub.net，但 manga18x.net 章节页里写的是旧路径（会 302 回首页）。
 * 章节列表与图片改从镜像 manhwaclub.net 的同一 slug 读取，图片可正常解码。
 * 作品语言：英文；内容归属：欧美内容。
 */
(function () {
'use strict';

const BASE = 'https://manga18x.net';
const MIRROR = 'https://manhwaclub.net';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const PER_PAGE = 12;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\/manga\/[A-Za-z0-9._~-]{1,160}\/$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function slugOf(id) {
  return id.replace(/^\/manga\//, '').replace(/\/$/, '');
}

function imageUrl(value, base = BASE) {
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

function imgUrl(img) {
  if (!img) return '';
  const raw = img.getAttribute('data-src') || img.getAttribute('data-original')
    || img.getAttribute('data-lazy-src') || img.getAttribute('src') || '';
  const url = imageUrl(raw);
  if (!url || /logo|avatar|icon|loading|new\.gif|search-loading/i.test(url) || /\.svg(?:\?|$)/i.test(url)) return '';
  return url;
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  const cards = [...doc.querySelectorAll('.page-item-detail, .row.c-tabs-item__content, .c-tabs-item__content')];
  for (const card of cards) {
    const link = card.querySelector('.post-title a, h3 a, h4 a, a[href*="/manga/"]');
    if (!link) continue;
    let url;
    try { url = new URL(link.getAttribute('href'), BASE); } catch (_) { continue; }
    const host = url.hostname.toLowerCase();
    if (host !== 'manga18x.net' && host !== 'www.manga18x.net') continue;
    const id = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
    if (!/^\/manga\/[A-Za-z0-9._~-]+\/$/.test(id) || seen.has(id)) continue;
    const title = text(link) || text(card.querySelector('.post-title, h3, h4')) || link.getAttribute('title') || '';
    if (!title) continue;
    const cover = imgUrl(card.querySelector('img'));
    if (!cover) continue;
    seen.add(id);
    items.push({id, title, cover, url: BASE + id, coverAspect: null, mediaKind: 'comic', language: '英文', badge: '英文', pages: 0, tags: [], authors: []});
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '列表解析失败');
  return items;
}

function chaptersFromDoc(doc, origin) {
  const out = [], seen = new Set();
  for (const a of doc.querySelectorAll('.wp-manga-chapter a')) {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#')) continue;
    try {
      const url = new URL(href, origin);
      const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
      if (!path.startsWith('/manga/') || seen.has(path)) continue;
      seen.add(path);
      out.push({id: path, title: text(a) || 'Chapter ' + (out.length + 1)});
    } catch (_) {}
  }
  return out;
}

Park.register({
  i18n: {
    'zh-Hant': {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': '英文漫畫站，歐美內容，支援最新列表與搜尋',
      '用标题关键词搜索': '用標題關鍵詞搜尋',
      '作品编号无效': '作品編號無效',
      '列表解析失败': '列表解析失敗',
      '详情解析失败': '詳情解析失敗',
      '此作品没有可读的图片': '此作品沒有可讀的圖片',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    ja: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': '英文漫画サイト、欧米コンテンツ、最新一覧と検索に対応',
      '用标题关键词搜索': 'タイトルのキーワードで検索',
      '作品编号无效': '作品IDが無効です',
      '列表解析失败': '一覧の解析に失敗しました',
      '详情解析失败': '詳細の解析に失敗しました',
      '此作品没有可读的图片': 'この作品には閲覧可能な画像がありません',
      '未知列表': '不明なリストです',
      '标签': 'タグ',
    },
    ko: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': '영어 만화 사이트, 서양 콘텐츠, 최신 목록 및 검색 지원',
      '用标题关键词搜索': '제목 키워드로 검색',
      '作品编号无效': '작품 ID가 유효하지 않습니다',
      '列表解析失败': '목록 분석에 실패했습니다',
      '详情解析失败': '상세 분석에 실패했습니다',
      '此作品没有可读的图片': '이 작품에는 볼 수 있는 이미지가 없습니다',
      '未知列表': '알 수 없는 목록입니다',
      '标签': '태그',
    },
    en: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': 'English manga site, Western content, with latest list and search',
      '用标题关键词搜索': 'Search by title keyword',
      '作品编号无效': 'Invalid work ID',
      '列表解析失败': 'Failed to parse the list',
      '详情解析失败': 'Failed to parse the work page',
      '此作品没有可读的图片': 'No readable images for this work',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
    es: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': 'Sitio de manga en inglés, contenido occidental, con lista de novedades y búsqueda',
      '用标题关键词搜索': 'Buscar por palabra clave del título',
      '作品编号无效': 'ID de obra no válido',
      '列表解析失败': 'Error al analizar la lista',
      '详情解析失败': 'Error al analizar la página de la obra',
      '此作品没有可读的图片': 'Esta obra no tiene imágenes legibles',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
    },
    ru: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': 'Англоязычный сайт манги, западный контент: новый список и поиск',
      '用标题关键词搜索': 'Поиск по ключевому слову в названии',
      '作品编号无效': 'Недопустимый ID работы',
      '列表解析失败': 'Не удалось разобрать список',
      '详情解析失败': 'Не удалось разобрать страницу работы',
      '此作品没有可读的图片': 'У этой работы нет читаемых изображений',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
    },
    ar: {
      'Manga18x': 'Manga18x',
      '英文漫画站，欧美内容': 'موقع مانغا بالإنجليزية، محتوى غربي، مع أحدث قائمة والبحث',
      '用标题关键词搜索': 'ابحث بالكلمة المفتاحية في العنوان',
      '作品编号无效': 'معرف العمل غير صالح',
      '列表解析失败': 'فشل تحليل القائمة',
      '详情解析失败': 'فشل تحليل صفحة العمل',
      '此作品没有可读的图片': 'لا توجد صور قابلة للقراءة لهذا العمل',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
    },
  },
  key: 'manga18xnet',
  name: 'Manga18x',
  version: '0.0.2',
  minAppVersion: '0.13.6',
  type: 'comic',
  category: 'doujin',
  language: 'en',
  color: '#455A64',
  homepage: BASE + '/',
  description: '英文漫画站，欧美内容',
  domains: ['manga18x.net', 'manhwaclub.net'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  linkPatterns: ['manga18x\\.net/manga/([A-Za-z0-9._~-]+)'],
  idPattern: '^/manga/[A-Za-z0-9._~-]+/$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async page(path, base = BASE) {
    const response = await this.http.get(base + path, {timeout: 30000, headers: PAGE_HEADERS});
    this.http.ensureOk(response);
    return response.body;
  },

  async listing(page) {
    const current = pageOf(page);
    const path = current === 1 ? '/' : '/page/' + current + '/';
    const html = await this.page(path);
    const items = parseList(html);
    const doc = Park.html.parse(html);
    const hasNext = items.length >= PER_PAGE || !!doc.querySelector('a.next, a[rel="next"], .pagination a');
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
    const path = '/?s=' + encodeURIComponent(keyword.slice(0, 80)) + '&post_type=wp-manga';
    const items = parseList(await this.page(path), true);
    return {items, page: current, hasNext: items.length >= PER_PAGE};
  },

  async mirrorChapters(slug) {
    try {
      const response = await this.http.post(MIRROR + '/manga/' + encodeURIComponent(slug) + '/ajax/chapters/', {
        timeout: 20000,
        headers: {
          Referer: MIRROR + '/manga/' + encodeURIComponent(slug) + '/',
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: '',
      });
      if (response && response.status === 200 && response.body) {
        return chaptersFromDoc(Park.html.parse(response.body), MIRROR);
      }
    } catch (_) {}
    try {
      const html = await this.page('/manga/' + encodeURIComponent(slug) + '/', MIRROR);
      return chaptersFromDoc(Park.html.parse(html), MIRROR);
    } catch (_) { return []; }
  },

  async detail(value) {
    const id = idOf(value);
    const slug = slugOf(id);
    const html = await this.page(id);
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('.post-title h1, .post-title, h1'))
      || String(doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').split('|')[0].trim();
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'))
      || imgUrl(doc.querySelector('.summary_image img, .item-thumb img, img'));
    const chapters = await this.mirrorChapters(slug);
    const tags = [];
    for (const a of doc.querySelectorAll('.genres-content a, .wp-manga-tags-list a, a[href*="/manga-genre/"]')) {
      const name = text(a);
      if (name && name.length <= 30 && !tags.some(t => t.name === name)) tags.push({name, keyword: name});
    }
    const desc = text(doc.querySelector('.description-summary, .summary__content, .manga-excerpt')).slice(0, 2000);
    return {
      id,
      title,
      cover,
      url: BASE + id,
      coverAspect: null,
      uploaded: '',
      subtitle: '',
      mediaKind: 'comic',
      language: '英文',
      badge: '英文',
      pages: 0,
      description: desc,
      tags: tags.length ? [{namespace: 'genre', label: '标签', tags}] : [],
      authors: [],
      chapters: chapters.length > 1 ? chapters : null,
    };
  },

  async chapter(value, chapterId) {
    const id = idOf(value);
    const slug = slugOf(id);
    let target = '';
    if (chapterId && chapterId !== '_') {
      target = chapterId.startsWith('/') ? chapterId : '/manga/' + slug + '/' + chapterId + '/';
    } else {
      const chapters = await this.mirrorChapters(slug);
      target = chapters.length ? chapters[0].id : '';
    }
    if (!target) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    const html = await this.page(target, MIRROR);
    const doc = Park.html.parse(html);
    const pages = [], seen = new Set();
    for (const img of doc.querySelectorAll('.reading-content img')) {
      const url = imgUrl(img);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      pages.push(url);
    }
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: pages.map(url => ({url, headers: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}}))};
  },
});
})();
