/*
 * Multporn — Drupal 站，欧美/同人漫画与动画。
 *   /updated_comics?page=N   最近更新的漫画列表
 *   /new                     最新内容（漫画 + 视频）
 *   /comics/{slug}           作品页，图片在 juicebox 画廊里，可用原图路径
 *   /video/{slug}            视频页（媒体由前端脚本注入，不提供原生播放）
 *   /search?search=&page=N   站内搜索
 * 原图把 /styles/{style}/public/ 从图片地址里去掉即可。
 */
(function () {
'use strict';

const BASE = 'https://multporn.net';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function slugOf(value) {
  const slug = String(value == null ? '' : value);
  if (!/^[a-z0-9][a-z0-9_-]{0,199}$/i.test(slug)) throw Park.error('NOT_FOUND', '作品编号无效');
  return slug;
}

function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// 去掉 Drupal 图片样式前缀，拿到原始文件地址。
function originalUrl(value) {
  const text = String(value || '');
  const match = /^(https:\/\/[^/]+\/sites\/[^/]+\/files\/)styles\/[^/]+\/public\/(.+)$/.exec(text);
  return match ? match[1] + match[2] : text;
}

function cardOf(link) {
  const href = link.getAttribute('href') || '';
  const match = /^\/(comics|video)\/([a-z0-9][a-z0-9_-]{0,199})$/i.exec(href);
  if (!match) return null;
  const cell = link.closest('td') || link.closest('li') || link.parentElement;
  const img = (cell && cell.querySelector('img')) || link.querySelector('img');
  if (!img) return null;
  const title = Park.html.text(link) || String(img.getAttribute('alt') || '').trim();
  const cover = imageUrl(img.getAttribute('src') || img.getAttribute('data-src'), BASE);
  if (!title || !cover) return null;
  const category = [...((cell && cell.querySelectorAll('a[href^="/category/"]')) || [])]
    .map(node => Park.html.text(node)).filter(Boolean);
  return {
    id: match[2],
    title,
    cover,
    url: BASE + href,
    coverAspect: Number(img.getAttribute('width')) && Number(img.getAttribute('height'))
      ? Number(img.getAttribute('width')) / Number(img.getAttribute('height')) : null,
    subtitle: category.join(' · '),
    category: category[0] || undefined,
    tags: category.map(name => ({name, keyword: name})),
    ...(match[1] === 'video' ? {} : {language: '英文', badge: '英文'}),
    mediaKind: match[1] === 'video' ? 'video' : 'comic',
  };
}

// 同一作品在列表里会出现标题与封面两个链接，按 ID 去重。
function parseList(html) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('a[href^="/comics/"], a[href^="/video/"]')) {
    const row = cardOf(link);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length) throw Park.error('PARSE', '作品列表解析失败');
  return items;
}

function hasNext(html, page) {
  const doc = Park.html.parse(html);
  for (const a of doc.querySelectorAll('a[href]')) {
    const match = /[?&]page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': '歐美與同人漫畫，支援分類、搜尋與整套原圖閱讀',
      '作品列表解析失败': '作品列表解析失敗',
      '作品编号无效': '作品編號無效',
      '作品页面解析失败': '作品頁面解析失敗',
      '此作品没有可读的图片': '此作品沒有可讀的圖片',
      '未知列表': '未知清單',
      '分类': '分類',
      '标签': '標籤',
    },
    ja: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': '欧米・同人漫画。カテゴリ・検索・全原画像の閲覧に対応',
      '作品列表解析失败': '作品一覧の解析に失敗しました',
      '作品编号无效': '作品 ID が無効です',
      '作品页面解析失败': '作品ページの解析に失敗しました',
      '此作品没有可读的图片': 'この作品には閲覧可能な画像がありません',
      '未知列表': '不明なリスト',
      '分类': 'カテゴリ',
      '标签': 'タグ',
    },
    ko: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': '서양·동인 만화. 카테고리, 검색, 전체 원본 이미지 보기 지원',
      '作品列表解析失败': '작품 목록 분석 실패',
      '作品编号无效': '작품 ID가 올바르지 않습니다',
      '作品页面解析失败': '작품 페이지 분석 실패',
      '此作品没有可读的图片': '이 작품에는 볼 수 있는 이미지가 없습니다',
      '未知列表': '알 수 없는 목록',
      '分类': '카테고리',
      '标签': '태그',
    },
    en: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': 'Western and doujin comics with categories, search and full original-image reading',
      '作品列表解析失败': 'Failed to parse the work list',
      '作品编号无效': 'Invalid work ID',
      '作品页面解析失败': 'Failed to parse the work page',
      '此作品没有可读的图片': 'This work has no readable images',
      '未知列表': 'Unknown feed',
      '分类': 'Category',
      '标签': 'Tags',
    },
    es: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': 'Cómics occidentales y doujin con categorías, búsqueda y lectura de originales',
      '作品列表解析失败': 'No se pudo analizar la lista de obras',
      '作品编号无效': 'ID de obra no válido',
      '作品页面解析失败': 'No se pudo analizar la página de la obra',
      '此作品没有可读的图片': 'Esta obra no tiene imágenes legibles',
      '未知列表': 'Lista desconocida',
      '分类': 'Categoría',
      '标签': 'Etiquetas',
    },
    ru: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': 'Западные и додзинси-комиксы: категории, поиск и чтение всех оригиналов',
      '作品列表解析失败': 'Не удалось разобрать список произведений',
      '作品编号无效': 'Недопустимый ID произведения',
      '作品页面解析失败': 'Не удалось разобрать страницу произведения',
      '此作品没有可读的图片': 'У этого произведения нет доступных изображений',
      '未知列表': 'Неизвестный список',
      '分类': 'Категория',
      '标签': 'Теги',
    },
    ar: {
      '欧美与同人漫画，支持分类、搜索与整套原图阅读': 'قصص مصورة غربية ودوجينشي مع التصنيفات والبحث وقراءة الصور الأصلية',
      '作品列表解析失败': 'تعذر تحليل قائمة الأعمال',
      '作品编号无效': 'معرّف العمل غير صالح',
      '作品页面解析失败': 'تعذر تحليل صفحة العمل',
      '此作品没有可读的图片': 'لا توجد صور قابلة للقراءة لهذا العمل',
      '未知列表': 'قائمة غير معروفة',
      '分类': 'التصنيف',
      '标签': 'الوسوم',
    },
  },
  key: 'multporn', name: 'Multporn', version: '0.0.3', minAppVersion: '0.13.6',
  type: 'comic', category: 'doujin', language: 'en', color: '#6D4C41',
  homepage: BASE + '/',
  description: '成人漫画、同人志与视频（欧美内容）',
  domains: ['multporn.net'], network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/'},
  linkPatterns: ['multporn\\.net/(?:comics|video)/([a-z0-9][a-z0-9_-]{0,199})'],
  idPattern: '^([a-z0-9][a-z0-9_-]{0,199})$',
  defaultFeed: 'updated', feeds: [
    {key: 'updated', label: '最近更新'},
    {key: 'new', label: '最新'},
  ],
  searchHint: '用作品名或角色名搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = this.http.ensureOk(await this.http.get(BASE + path, {timeout: 30000}));
    return response.body;
  },
  async listing(path, page) {
    const html = await this.page(path + (page > 1 ? '?page=' + (page - 1) : ''));
    return {items: parseList(html), page, hasNext: hasNext(html, page)};
  },
  async feed(key, req) {
    const page = pageOf(req.page);
    if (key === 'updated') return this.listing('/updated_comics', page);
    if (key === 'new') return this.listing('/new', page);
    throw Park.error('CONFIG', '未知列表');
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const suffix = page > 1 ? '&page=' + (page - 1) : '';
    const html = await this.page('/search?search=' + encodeURIComponent(keyword) + suffix);
    return {items: parseList(html), page, hasNext: hasNext(html, page)};
  },
  async detail(value) {
    const slug = slugOf(value);
    // 漫画与视频共用 slug 空间，先按漫画取，失败再按视频取。
    let kind = 'comics';
    let html;
    try {
      html = await this.page('/comics/' + slug);
    } catch (error) {
      if (error.code !== 'NOT_FOUND') throw error;
      kind = 'video';
      html = await this.page('/video/' + slug);
    }
    const doc = Park.html.parse(html);
    const title = Park.html.text(doc.querySelector('h1')) || Park.html.text(doc.querySelector('title'));
    if (!title) throw Park.error('PARSE', '作品页面解析失败');
    const cover = imageUrl(originalUrl(doc.querySelector('img[src*="/com_preview/"], img[src*="/styles/"]')?.getAttribute('src')), BASE);
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href^="/category/"]')) {
      const name = Park.html.text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    return {
      id: slug,
      title,
      cover,
      url: BASE + '/' + kind + '/' + slug,
      description: '',
      ...(kind === 'video' ? {} : {language: '英文', badge: '英文'}),
      mediaKind: kind === 'video' ? 'video' : 'comic',
      tags: tags.length ? [{namespace: 'category', label: '分类', tags}] : [],
      chapters: null,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const slug = slugOf(value);
    const html = await this.page('/comics/' + slug);
    const doc = Park.html.parse(html);
    const pages = [], seen = new Set();
    // 漫画图集由 juicebox 加载，medium 尺寸按顺序出现；换成原图路径阅读。
    for (const img of doc.querySelectorAll('img[src*="/styles/juicebox_medium/public/"]')) {
      const url = imageUrl(originalUrl(img.getAttribute('src')), BASE);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      pages.push({url, headers: {Referer: BASE + '/'}});
    }
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages};
  },
});
})();
