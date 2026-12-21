/*
 * HentaiFox（hentaifox.com）：英文同人本与成人漫画图集站。
 *
 * 列表   /?page=N，卡片 .thumb 里 h2.g_title 与 /gallery/<id>/
 * 搜索   /search/?q=<关键词>&page=N
 * 详情   /gallery/<id>/，正文有 Pages: N 与 /g/<id>/<n>/ 缩略图
 * 图片   阅读页 /g/<id>/<n>/ 的 data-src 形如 .../<galleryDir>/<n>.webp，
 *        页面同时给出总页数，所以只需要一次详情请求就能拼出全部原图地址。
 */
(function () {
'use strict';

const BASE = 'https://hentaifox.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim().replace(/\/+$/, '');
  if (/^\d{1,9}$/.test(id)) return id;
  const match = /\/gallery\/(\d{1,9})\/?$/.exec(id);
  if (match) return match[1];
  throw Park.error('NOT_FOUND', '作品编号无效');
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const text = node => Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();

// 列表卡片：.thumb 里既有缩略图也有标题与分类。
function cardOf(scope) {
  const link = scope.querySelector('a[href^="/gallery/"]');
  if (!link) return null;
  const id = idOf(link.getAttribute('href'));
  const titleNode = scope.querySelector('h2.g_title a') || link;
  const title = text(titleNode);
  if (!title) return null;
  const img = scope.querySelector('img[data-src], img[src]');
  const cover = mediaUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
  if (!cover) return null;
  const cat = text(scope.querySelector('.t_cat'));
  return {
    id,
    title,
    cover,
    url: BASE + '/gallery/' + id + '/',
    coverAspect: null,
    uploaded: '',
    subtitle: cat,
    mediaKind: 'comic',
    language: '英文',
    badge: '英文',
    tags: [],
    authors: [],
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const scope of doc.querySelectorAll('.thumb')) {
    const row = cardOf(scope);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  // 每页固定 20 条，取满表示还有下一页。
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '图集列表解析失败');
  return {items, hasNext: items.length >= 20};
}

function hasNextOf(doc) {
  for (const a of doc.querySelectorAll('a[href*="page="]')) {
    const match = /[?&]page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match) return true;
  }
  return false;
}

// 从封面或缩略图地址取出图集目录，形如 https://i3.hentaifoxcd.com/005/4405989/
function galleryDirOf(html, doc) {
  const cover = mediaUrl(doc.querySelector('.cover img[src]')?.getAttribute('src'));
  const thumb = mediaUrl(doc.querySelector('img[data-src]')?.getAttribute('data-src'));
  const pick = /^https:\/\/[^/]+\/\d+\/\d+\//.exec(cover) || /^https:\/\/[^/]+\/\d+\/\d+\//.exec(thumb);
  return pick ? pick[0] : '';
}

Park.register({
  i18n: {
    'zh-Hant': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': '英文同人本與成人漫畫圖集，支援最新、搜尋、整套原圖', '作品编号无效': '作品編號無效', '图集列表解析失败': '圖集列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可读的图片': '此作品沒有可讀的圖片', '未知列表': '未知列表', '标签': '標籤', '作者': '作者'},
    'ja': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': '英語の同人誌・成人漫画ギャラリー。最新・検索・全ページ画像に対応', '作品编号无效': '作品番号が無効です', '图集列表解析失败': 'ギャラリー一覧の解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可读的图片': 'この作品には閲覧できる画像がありません', '未知列表': '不明なリストです', '标签': 'タグ', '作者': '作者'},
    'ko': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': '영문 동인지·성인 만화 갤러리. 최신·검색·전체 원본 이미지 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '图集列表解析失败': '갤러리 목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可读的图片': '이 작품에는 볼 수 있는 이미지가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그', '作者': '작가'},
    'en': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': 'English doujinshi and adult comic galleries with latest, search and full-page images', '作品编号无效': 'Invalid work ID', '图集列表解析失败': 'Failed to parse the gallery list', '详情解析失败': 'Failed to parse the details', '此作品没有可读的图片': 'No readable images for this work', '未知列表': 'Unknown list', '标签': 'Tags', '作者': 'Artist'},
    'es': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': 'Galerías de doujinshi y cómics para adultos en inglés, con novedades, búsqueda e imágenes completas', '作品编号无效': 'ID de obra no válido', '图集列表解析失败': 'Error al analizar la lista de galerías', '详情解析失败': 'Error al analizar los detalles', '此作品没有可读的图片': 'Esta obra no tiene imágenes legibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas', '作者': 'Autor'},
    'ru': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': 'Галереи додзинси и взрослых комиксов на английском: новинки, поиск и полные изображения', '作品编号无效': 'Недопустимый ID работы', '图集列表解析失败': 'Не удалось разобрать список галерей', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可读的图片': 'У этой работы нет читаемых изображений', '未知列表': 'Неизвестный список', '标签': 'Теги', '作者': 'Автор'},
    'ar': {'英文同人本与成人漫画图集，支持最新、搜索、整套原图': 'معارض دوجينشي وقصص مصورة للبالغين بالإنجليزية مع الجديد والبحث والصور الكاملة', '作品编号无效': 'معرّف العمل غير صالح', '图集列表解析失败': 'فشل تحليل قائمة المعارض', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可读的图片': 'لا توجد صور مقروءة لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم', '作者': 'الرسام'},
  },
  key: 'hentaifox', name: 'HentaiFox', version: '0.0.2', minAppVersion: '0.13.6',
  type: 'comic', category: 'doujin', language: 'en', color: '#E91E63',
  homepage: BASE + '/',
  description: '英文同人本与成人漫画图集（欧美内容）',
  domains: ['hentaifox.com', 'hentaifoxcd.com'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^(\\d{1,9})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标题或标签关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    this.http.ensureOk(response);
    return response.body;
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    // 首页没有页码，第 2 页是 /page/2/，第 3 页起原站写成 /pag/N/。
    const path = page === 1 ? '/' : page === 2 ? '/page/2/' : '/pag/' + page + '/';
    const html = await this.page(path);
    const {items} = parseList(html);
    return {items, page, hasNext: items.length >= 20};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const html = await this.page('/search/?q=' + encodeURIComponent(keyword.slice(0, 100)) + (page > 1 ? '&page=' + page : ''));
    const {items} = parseList(html, true);
    return {items, page, hasNext: items.length >= 20};
  },
  async detail(value) {
    const id = idOf(value);
    const html = await this.page('/gallery/' + id + '/');
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('h1')) || text(doc.querySelector('title'));
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const cover = mediaUrl(doc.querySelector('.cover img[src]')?.getAttribute('src'))
      || mediaUrl(doc.querySelector('img[data-src]')?.getAttribute('data-src'));
    const pages = Number((/Pages:\s*(\d+)/.exec(html) || [])[1] || 0);
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('ul.tags a[href*="/tag/"]')) {
      const name = text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    const artists = [];
    for (const a of doc.querySelectorAll('a[href*="/artist/"], a[href*="/artists/"]')) {
      const name = text(a);
      if (name && !artists.includes(name)) artists.push(name);
    }
    const cat = text(doc.querySelector('a.t_cat'));
    return {
      id,
      title,
      cover,
      url: BASE + '/gallery/' + id + '/',
      coverAspect: null,
      uploaded: '',
      subtitle: cat,
      mediaKind: 'comic',
      language: '英文',
      badge: '英文',
      pages: pages || undefined,
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: artists,
      description: '',
      chapters: null,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const id = idOf(value);
    const html = await this.page('/gallery/' + id + '/');
    const doc = Park.html.parse(html);
    const dir = galleryDirOf(html, doc);
    const pages = Number((/Pages:\s*(\d+)/.exec(html) || [])[1] || 0);
    if (!dir || !pages) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    const list = [];
    for (let n = 1; n <= pages; n += 1) {
      const url = mediaUrl(dir + n + '.webp');
      if (url) list.push({url, headers: {Referer: BASE + '/'}});
    }
    if (!list.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: list};
  },
});
})();