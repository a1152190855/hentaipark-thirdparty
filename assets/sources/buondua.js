/*
 * BuonDua（buondua.com）：中日韩 Coser 与写真图集聚合站。
 *
 * 列表   / 与 /?start=偏移量（每页 20 条），卡片在 a.item-link
 * 搜索   /?search=<关键词>
 * 详情   每个原站分页对应一个章节，只读 .article-fulltext 内的图。
 * 图片   i2.buondua.com 直链，带一次性查询串，Referer 需为本站
 */
(function () {
'use strict';

const BASE = 'https://buondua.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 详情路径结尾是纯数字 id，同时作为作品编号。
function idOf(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!/^\/[a-z0-9][a-z0-9-]*-\d{4,8}$/.test(raw)) throw Park.error('NOT_FOUND', '作品编号无效');
  return raw;
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const text = node => Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();

// 卡片：h2 > a.item-link 给标题和路径，img 给封面。
function cardOf(scope) {
  const link = scope.querySelector('h2 a.item-link') || scope.querySelector('a.item-link');
  if (!link) return null;
  const href = link.getAttribute('href') || '';
  if (!/-\d{4,8}$/.test(href.replace(/\/+$/, ''))) return null;
  const title = text(link) || String(scope.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
  if (!title) return null;
  const img = scope.querySelector('img[src]');
  const cover = mediaUrl(img?.getAttribute('src'));
  if (!cover) return null;
  return {
    id: href.replace(/\/+$/, ''),
    title,
    cover,
    url: BASE + href,
    coverAspect: null,
    uploaded: '',
    subtitle: '',
    mediaKind: 'comic',
    tags: [],
    authors: [],
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const scope of doc.querySelectorAll('.item-thumb, .item-content')) {
    const row = cardOf(scope.closest?.('.column, .row, body') || scope);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '图集列表解析失败');
  return items;
}

// 详情页的总页数取自分页控件里的最大 page 值。
function lastPageOf(doc) {
  let max = 1;
  for (const a of doc.querySelectorAll('.article .pagination a[href*="page="]')) {
    const match = /[?&]page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max;
}

function imagesOfDoc(doc) {
  const out = [], seen = new Set();
  for (const img of doc.querySelectorAll('.article-fulltext img[src]')) {
    const url = mediaUrl(img.getAttribute('src'));
    if (!url || seen.has(url)) continue;
    if (!/\.(?:jpe?g|png|webp|gif)(?:\?|$)/i.test(url)) continue;
    if (/\/templates\/|\/image\//i.test(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

Park.register({
  i18n: {
    'zh-Hant': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': '中日韓 Coser 與寫真圖集，支援最新、搜尋、整套原圖', '作品编号无效': '作品編號無效', '图集列表解析失败': '圖集列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可读的图片': '此作品沒有可讀的圖片', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': '中日韓コスプレ・グラビアギャラリー。最新・検索・全ページ画像に対応', '作品编号无效': '作品番号が無効です', '图集列表解析失败': 'ギャラリー一覧の解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可读的图片': 'この作品には閲覧できる画像がありません', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': '한중일 코스프레·화보 갤러리. 최신·검색·전체 원본 이미지 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '图集列表解析失败': '갤러리 목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可读的图片': '이 작품에는 볼 수 있는 이미지가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': 'Chinese, Japanese and Korean cosplay and photo galleries with latest, search and full-page images', '作品编号无效': 'Invalid work ID', '图集列表解析失败': 'Failed to parse the gallery list', '详情解析失败': 'Failed to parse the details', '此作品没有可读的图片': 'No readable images for this work', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': 'Galerías de cosplay y fotografía de China, Japón y Corea con novedades, búsqueda e imágenes completas', '作品编号无效': 'ID de obra no válido', '图集列表解析失败': 'Error al analizar la lista de galerías', '详情解析失败': 'Error al analizar los detalles', '此作品没有可读的图片': 'Esta obra no tiene imágenes legibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': 'Галереи косплея и фото Китая, Японии и Кореи: новинки, поиск и полные изображения', '作品编号无效': 'Недопустимый ID работы', '图集列表解析失败': 'Не удалось разобрать список галерей', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可读的图片': 'У этой работы нет читаемых изображений', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'中日韩 Coser 与写真图集，支持最新、搜索、整套原图': 'معارض أزياء وتصوير من الصين واليابان وكوريا مع الجديد والبحث والصور الكاملة', '作品编号无效': 'معرّف العمل غير صالح', '图集列表解析失败': 'فشل تحليل قائمة المعارض', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可读的图片': 'لا توجد صور مقروءة لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'buondua', name: 'BuonDua', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'comic', category: 'gallery', language: 'chinese', color: '#FF9800',
  homepage: BASE + '/',
  description: '中日韩 Coser 与写真图集（亚洲内容）',
  domains: ['buondua.com', 'i2.buondua.com'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^\\/[a-z0-9][a-z0-9-]*-\\d{4,8}$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用 Coser 名或作品关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    this.http.ensureOk(response);
    return response.body;
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    // 列表翻页用 start 偏移而不是 page 页码，每页 20 条。
    const html = await this.page(page > 1 ? '/?start=' + (page - 1) * 20 : '/');
    const items = parseList(html);
    return {items, page, hasNext: items.length >= 20};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const query = '?search=' + encodeURIComponent(keyword.slice(0, 100)) + (page > 1 ? '&start=' + (page - 1) * 20 : '');
    const items = parseList(await this.page('/' + query), true);
    return {items, page, hasNext: items.length >= 20};
  },
  async detail(value) {
    const slug = idOf(value);
    const html = await this.page(slug);
    const doc = Park.html.parse(html);
    const heading = text(doc.querySelector('.article-header h1')) || text(doc.querySelector('title'));
    const title = heading.replace(/\s*-\s*\(\s*Page\s+\d+\s*\/\s*\d+\s*\)\s*$/i, '').trim();
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const count = Number(/\b(\d+)\s+photos?\b/i.exec(title)?.[1]);
    const last = lastPageOf(doc);
    if (last > 1000) throw Park.error('PARSE', '详情解析失败');
    const images = imagesOfDoc(doc);
    if (!images.length) throw Park.error('PARSE', '详情解析失败');
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href^="/tag/"]')) {
      const name = text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    return {
      id: slug,
      title,
      cover: images[0],
      coverImages: images.slice(1, 4),
      url: BASE + slug,
      coverAspect: null,
      uploaded: '',
      subtitle: '',
      mediaKind: 'comic',
      pages: count || (last === 1 ? images.length : undefined),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      description: '',
      chapters: last === 1 ? null : Array.from({length: last}, (_, n) => ({id: String(n + 1), title: `${n + 1} / ${last}`})),
    };
  },
  async chapter(value, chapterId) {
    const slug = idOf(value);
    const id = chapterId == null || chapterId === '_' ? '1' : String(chapterId);
    if (!/^[1-9]\d{0,2}$|^1000$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
    const doc = Park.html.parse(await this.page(slug + (id === '1' ? '' : '?page=' + id)));
    const current = /\(\s*Page\s+(\d+)\s*\//i.exec(text(doc.querySelector('h1')));
    if ((current?.[1] || '1') !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const pages = imagesOfDoc(doc).map(url => ({url, headers: {Referer: BASE + '/'}}));
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages};
  },
});
})();