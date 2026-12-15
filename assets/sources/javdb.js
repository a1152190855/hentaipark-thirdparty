/*
 * JavDB（javdb.com）：JAV 数据库站点。
 *
 * 站点不带年龄 Cookie 也能返回完整列表与详情；详情页提供封面与整套样本图（CDN 直链，无鉴权），
 * 因此做成 type: 'comic' 的图集阅读——每个番号一个作品，样本图按顺序作为章节页面。
 * 列表：/（最新）、/censored（有码）、/western（欧美），翻页 ?page=N；搜索 /search?q=。
 * 详情：/v/<id>，样本图在 a.tile-item[href*=samples]。
 */
(function () {
'use strict';

const BASE = 'https://javdb.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 图片来自站点自身 CDN（c0.jdbstatic.com），只校验公网 HTTPS。
function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^[a-zA-Z0-9]{4,12}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

// 列表卡片：.movie-list .item 下的 a.box。
function cardsOf(doc) {
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('.movie-list a.box[href^="/v/"]')) {
    const match = /^\/v\/([a-zA-Z0-9]{4,12})$/.exec(new URL(link.getAttribute('href'), BASE).pathname);
    if (!match || seen.has(match[1])) continue;
    const title = String(link.getAttribute('title') || '').trim();
    const img = link.querySelector('img');
    const cover = imageUrl(img?.getAttribute('src'));
    if (!title || !cover) continue;
    seen.add(match[1]);
    const code = (link.querySelector('.video-title strong')?.textContent || '').trim();
    const duration = (link.querySelector('.meta')?.textContent || '').match(/\d+\s*分鍾/)?.[0];
    items.push({
      id: match[1], title, cover, url: BASE + '/v/' + match[1],
      coverAspect: 16 / 9, workCode: code || undefined,
      duration: duration || undefined, mediaKind: 'comic',
      pages: 0, tags: [], authors: [],
    });
  }
  return items;
}

function hasNextOf(doc, page) {
  for (const a of doc.querySelectorAll('a[href]')) {
    const match = /[?&]page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'JAV 資料庫樣本圖集，支援有碼與歐美列表、搜尋', '作品编号无效': '作品編號無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可读的样本图': '此作品沒有可讀的樣本圖', '未知列表': '未知列表', '样本图': '樣本圖', '标签': '標籤', '演员': '演員', '该作品需要登录后查看': '該作品需要登入後查看'},
    'ja': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'JAV データベースのサンプル画像集。有籍・欧米リストと検索に対応', '作品编号无效': '作品番号が無効です', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可读的样本图': 'この作品には閲覧できるサンプル画像がありません', '未知列表': '不明なリストです', '样本图': 'サンプル画像', '标签': 'タグ', '演员': '出演者', '该作品需要登录后查看': 'この作品の閲覧にはログインが必要です'},
    'ko': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'JAV 데이터베이스 샘플 이미지 모음. 유록·서양 목록과 검색 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可读的样本图': '이 작품에는 볼 수 있는 샘플 이미지가 없습니다', '未知列表': '알 수 없는 목록입니다', '样本图': '샘플 이미지', '标签': '태그', '演员': '배우', '该作品需要登录后查看': '이 작품을 보려면 로그인이 필요합니다'},
    'en': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'JAV database sample galleries with censored and western lists, plus search', '作品编号无效': 'Invalid work ID', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '此作品没有可读的样本图': 'No readable sample images for this work', '未知列表': 'Unknown list', '样本图': 'Samples', '标签': 'Tags', '演员': 'Actors', '该作品需要登录后查看': 'Sign in on the site to view this work'},
    'es': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'Galerías de muestra de la base de datos JAV con listas censuradas y occidentales, y búsqueda', '作品编号无效': 'ID de obra no válido', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '此作品没有可读的样本图': 'Esta obra no tiene imágenes de muestra legibles', '未知列表': 'Lista desconocida', '样本图': 'Muestras', '标签': 'Etiquetas', '演员': 'Actores', '该作品需要登录后查看': 'Inicia sesión en el sitio para ver esta obra'},
    'ru': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'Галереи образцов базы данных JAV со списками цензурированных и западных, а также поиск', '作品编号无效': 'Недопустимый ID работы', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可读的样本图': 'У этой работы нет читаемых образцов изображений', '未知列表': 'Неизвестный список', '样本图': 'Образцы', '标签': 'Теги', '演员': 'Актёры', '该作品需要登录后查看': 'Для просмотра этой работы нужен вход на сайт'},
    'ar': {'JAV 数据库样本图集，支持有码与欧美列表、搜索': 'معارض عينات من قاعدة بيانات JAV مع قوائم مراقبة وغربية وبحث', '作品编号无效': 'معرّف العمل غير صالح', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可读的样本图': 'لا توجد صور عينات مقروءة لهذا العمل', '未知列表': 'قائمة غير معروفة', '样本图': 'العينات', '标签': 'الوسوم', '演员': 'الممثلون', '该作品需要登录后查看': 'يتطلب عرض هذا العمل تسجيل الدخول في الموقع'},
  },
  key: 'javdb', name: 'JavDB', version: '0.0.3', minAppVersion: '0.13.6',
  type: 'comic', category: 'jav', color: '#E91E63', language: 'zh-Hant',
  description: '日本 JAV 数据库与样本图集（日本内容）',
  homepage: BASE + '/', domains: ['javdb.com'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^[a-zA-Z0-9]{4,12}$', idExample: 'bKvE0A',
  linkPatterns: ['javdb\\.com/v/([a-zA-Z0-9]{4,12})(?:[/?#]|$)'],
  // 默认用有码列表：无码作品的详情页需要登录，最新列表里混着这类条目。
  defaultFeed: 'censored',
  feeds: [{key: 'censored', label: '有码'}, {key: 'latest', label: '最新'}, {key: 'western', label: '欧美'}],
  searchHint: '搜索番号或作品名',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '作品编号无效');
    this.http.ensureOk(response);
    return Park.html.parse(response.body);
  },
  async listing(path, req) {
    const page = pageOf(req.page);
    const url = BASE + path + (page > 1 ? (path.includes('?') ? '&' : '?') + 'page=' + page : '');
    const response = await this.http.get(url, {timeout: 30000});
    this.http.ensureOk(response);
    const doc = Park.html.parse(response.body);
    const items = cardsOf(doc);
    if (!items.length) throw Park.error('PARSE', '列表解析失败');
    return {items, page, hasNext: hasNextOf(doc, page)};
  },
  async feed(key, req) {
    const paths = {latest: '/', censored: '/censored', western: '/western'};
    if (!(key in paths)) throw Park.error('CONFIG', '未知列表');
    return this.listing(paths[key], req);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const response = await this.http.get(BASE + '/search', {
      params: {q: keyword.slice(0, 100), f: 'all', ...(page > 1 ? {page} : {})}, timeout: 30000});
    this.http.ensureOk(response);
    const doc = Park.html.parse(response.body);
    const items = cardsOf(doc);
    // 搜索无结果时原站返回空列表页，不算解析失败。
    return {items, page, hasNext: items.length ? hasNextOf(doc, page) : false};
  },
  async detail(value) {
    const id = idOf(value);
    const doc = await this.page('/v/' + id);
    const title = String(doc.querySelector('.video-detail .current-title')?.textContent || '').trim();
    if (!title) {
      // 部分作品（多为无码）详情页需要登录，原站会返回登入页。
      const login = doc.querySelector('form[action="/auth/signin"], form[action="/user_sessions"]');
      if (login) throw Park.error('LOGIN_REQUIRED', '该作品需要登录后查看');
      throw Park.error('PARSE', '详情解析失败');
    }
    const cover = imageUrl(doc.querySelector('.video-detail a[href*="covers"] img')?.getAttribute('src')
      || doc.querySelector('.video-detail a[href*="covers"]')?.getAttribute('href'));
    const samples = [];
    for (const node of doc.querySelectorAll('a.tile-item[href*="samples"]')) {
      const url = imageUrl(node.getAttribute('href'));
      if (url && !samples.includes(url)) samples.push(url);
    }
    const rows = new Map();
    for (const block of doc.querySelectorAll('.movie-panel-info .panel-block')) {
      const label = (block.querySelector('strong')?.textContent || '').replace(/[:\s]/g, '');
      rows.set(label, Park.html.text(block.querySelector('.value') || block));
    }
    const workCode = (rows.get('番號') || '').replace(/\s+/g, '');
    const durationText = rows.get('時長') || '';
    const uploaded = (rows.get('日期') || '').match(/\d{4}-\d{2}-\d{2}/)?.[0] || '';
    const authors = [];
    for (const a of doc.querySelectorAll('.movie-panel-info a[href^="/actors/"]')) {
      const name = Park.html.text(a).trim();
      if (name && !authors.includes(name)) authors.push(name);
    }
    const tags = [];
    for (const a of doc.querySelectorAll('.movie-panel-info .value a[href^="/tags"]')) {
      const name = Park.html.text(a).trim();
      if (name && !tags.includes(name)) tags.push(name);
    }
    return {
      id, title, cover, url: BASE + '/v/' + id,
      coverAspect: 16 / 9, workCode: workCode || undefined,
      duration: durationText || undefined, uploaded,
      authors, mediaKind: 'comic', pages: samples.length,
      description: Park.html.text(doc.querySelector('.video-detail .synopsis') || '') || '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags: tags.map(name => ({name, keyword: name}))}] : [],
      chapters: null,
      coverImages: samples.slice(1, 4),
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const id = idOf(value);
    const doc = await this.page('/v/' + id);
    const pages = [];
    for (const node of doc.querySelectorAll('a.tile-item[href*="samples"]')) {
      const url = imageUrl(node.getAttribute('href'));
      if (url && !pages.some(page => page.url === url)) {
        pages.push({url, headers: {Referer: BASE + '/'}});
      }
    }
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可读的样本图');
    return {pages, title: '样本图'};
  },
});
})();
