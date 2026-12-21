/*
 * HentaiEra — 英文本子/同人志图集站。
 *   分类 /category/{slug}/?page=N  可稳定分页（首页 /?page=2 与原站缓存冲突，不采用）
 *   搜索 /search/?key=&page=N
 *   详情 /gallery/{id}/ 给出标题、标签与封面
 *   阅读器 /view/{id}/{n}/ 用隐藏字段 image_dir、gallery_id、s_id、pages 描述整套图片
 *   图片 https://m{s_id}.hentaiera.com/{image_dir}/{gallery_id}/{n}.webp
 */
(function () {
'use strict';

const BASE = 'https://hentaiera.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
const idOf = value => {
  const id = String(value == null ? '' : value);
  if (!/^\d{1,12}$/.test(id)) throw Park.error('NOT_FOUND', '图集编号无效');
  return id;
};

// 图片主机随 s_id 变化，只校验公网 HTTPS，不绑定具体主机名。
function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function cardOf(a) {
  const href = a.getAttribute('href') || '';
  const match = /^\/gallery\/(\d+)\/$/.exec(href);
  if (!match) return null;
  const img = a.querySelector('img');
  const cover = imageUrl(img?.getAttribute('data-src') || img?.getAttribute('src'), BASE);
  const title = Park.html.text(a.querySelector('.gallery_title, h2')) || String(img?.getAttribute('alt') || '').trim();
  if (!cover || !title) return null;
  const category = Park.html.text(a.querySelector('.gallery_cat'));
  return {
    id: match[1],
    title,
    cover,
    url: BASE + href,
    coverAspect: null,
    subtitle: category,
    category: category || undefined,
    language: '英文',
    badge: '英文',
    tags: [],
    authors: [],
  };
}

// 每张卡片会出现两次（封面与标题各一个链接），按 ID 去重。
// 搜索无结果时返回空数组；列表页为空才是解析失败，由调用方判断。
function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const a of doc.querySelectorAll('a[href^="/gallery/"]')) {
    const row = cardOf(a);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '图集列表解析失败');
  return items;
}

// 翻页链接是 //hentaiera.com/category/x/?page=N 形式，直接比对页码。
function hasNext(html, page) {
  const doc = Park.html.parse(html);
  for (const a of doc.querySelectorAll('a.page-link[href]')) {
    const match = /[?&]page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': '英文本子與同人誌圖集，支援分類、搜尋與整套原圖閱讀',
      '图集列表解析失败': '圖集列表解析失敗',
      '图集编号无效': '圖集編號無效',
      '图集页面解析失败': '圖集頁面解析失敗',
      '未知列表': '未知清單',
      '标签': '標籤',
      '分类': '分類',
    },
    ja: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': '英語の同人誌・漫画ギャラリー。カテゴリ・検索・全原画像の閲覧に対応',
      '图集列表解析失败': 'ギャラリー一覧の解析に失敗しました',
      '图集编号无效': 'ギャラリー ID が無効です',
      '图集页面解析失败': 'ギャラリーページの解析に失敗しました',
      '未知列表': '不明なリスト',
      '标签': 'タグ',
      '分类': 'カテゴリ',
    },
    ko: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': '영어 동인지·만화 갤러리. 카테고리, 검색, 전체 원본 이미지 보기 지원',
      '图集列表解析失败': '갤러리 목록 분석 실패',
      '图集编号无效': '갤러리 ID가 올바르지 않습니다',
      '图集页面解析失败': '갤러리 페이지 분석 실패',
      '未知列表': '알 수 없는 목록',
      '标签': '태그',
      '分类': '카테고리',
    },
    en: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': 'English doujinshi and manga galleries with categories, search and full original-image reading',
      '图集列表解析失败': 'Failed to parse the gallery list',
      '图集编号无效': 'Invalid gallery ID',
      '图集页面解析失败': 'Failed to parse the gallery page',
      '未知列表': 'Unknown feed',
      '标签': 'Tags',
      '分类': 'Category',
    },
    es: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': 'Galerías de doujinshi y manga en inglés con categorías, búsqueda y lectura de originales',
      '图集列表解析失败': 'No se pudo analizar la lista de galerías',
      '图集编号无效': 'ID de galería no válido',
      '图集页面解析失败': 'No se pudo analizar la página de la galería',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
      '分类': 'Categoría',
    },
    ru: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': 'Англоязычные додзинси и манга: категории, поиск и чтение всех оригиналов',
      '图集列表解析失败': 'Не удалось разобрать список галерей',
      '图集编号无效': 'Недопустимый ID галереи',
      '图集页面解析失败': 'Не удалось разобрать страницу галереи',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
      '分类': 'Категория',
    },
    ar: {
      '英文本子与同人志图集，支持分类、搜索与整套原图阅读': 'معارض دوجينشي ومانغا بالإنجليزية مع التصنيفات والبحث وقراءة الصور الأصلية',
      '图集列表解析失败': 'تعذر تحليل قائمة المعارض',
      '图集编号无效': 'معرّف المعرض غير صالح',
      '图集页面解析失败': 'تعذر تحليل صفحة المعرض',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
      '分类': 'التصنيف',
    },
  },
  key: 'hentaiera', name: 'HentaiEra', version: '0.0.3', minAppVersion: '0.13.6',
  type: 'comic', category: 'doujin', language: 'en', color: '#F4511E',
  homepage: BASE + '/',
  description: '成人漫画与同人志（欧美内容）',
  domains: ['hentaiera.com'], network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/'},
  linkPatterns: ['hentaiera\\.com/gallery/(\\d+)'],
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'doujinshi',
  feeds: [
    {key: 'doujinshi', label: '同人志'},
    {key: 'western', label: '欧美'},
    {key: 'image-set', label: '图集'},
    {key: 'artist-cg', label: '画师CG'},
  ],
  searchHint: '用作品名、角色名或标签搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = this.http.ensureOk(await this.http.get(BASE + path, {timeout: 30000}));
    return {html: response.body, url: response.url || BASE + path};
  },
  async listing(path, page) {
    const suffix = page > 1 ? '?page=' + page : '';
    const {html} = await this.page(path + suffix);
    return {items: parseList(html), page, hasNext: hasNext(html, page)};
  },
  async feed(key, req) {
    if (!['doujinshi', 'western', 'image-set', 'artist-cg'].includes(key)) throw Park.error('CONFIG', '未知列表');
    return this.listing('/category/' + key + '/', pageOf(req.page));
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const suffix = page > 1 ? '&page=' + page : '';
    const {html} = await this.page('/search/?key=' + encodeURIComponent(keyword) + suffix);
    // 搜索没有匹配时原站也返回正常页面，空结果不算解析失败。
    return {items: parseList(html, true), page, hasNext: hasNext(html, page)};
  },
  async detail(value) {
    const id = idOf(value);
    const url = BASE + '/gallery/' + id + '/';
    const {html} = await this.page('/gallery/' + id + '/');
    const doc = Park.html.parse(html);
    const title = Park.html.text(doc.querySelector('h1')) || Park.html.text(doc.querySelector('title'));
    if (!title) throw Park.error('PARSE', '图集页面解析失败');
    const cover = imageUrl(doc.querySelector('img.lazy[data-src]')?.getAttribute('data-src'), url);
    const tags = [];
    for (const a of doc.querySelectorAll('a.tag[href]')) {
      const href = a.getAttribute('href') || '';
      const match = /^\/tags\/([a-z0-9-]+)\/$/.exec(href);
      const name = Park.html.text(a.querySelector('.item_name')) || Park.html.text(a);
      if (match && name) tags.push({name, keyword: name});
    }
    const pages = Number((doc.querySelector('#pages')?.getAttribute('value') || '').trim());
    return {
      id,
      title,
      cover,
      url,
      language: '英文',
      badge: '英文',
      description: '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
      pages: Number.isSafeInteger(pages) && pages > 0 ? pages : undefined,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '图集编号无效');
    const id = idOf(value);
    // 阅读器首屏给出整套图片的主机与目录，页码由 pages 字段决定。
    const {html} = await this.page('/view/' + id + '/1/');
    const doc = Park.html.parse(html);
    const field = name => (doc.querySelector('#' + name)?.getAttribute('value') || '').trim();
    const dir = field('image_dir'), gallery = field('gallery_id'), site = field('s_id');
    const total = Number(field('pages'));
    if (!/^[a-z0-9]{1,8}$/i.test(dir) || !/^[a-z0-9]{6,16}$/i.test(gallery) || !/^\d{1,4}$/.test(site) ||
        !Number.isSafeInteger(total) || total < 1 || total > 2000) {
      throw Park.error('PARSE', '图集页面解析失败');
    }
    const pages = [];
    for (let index = 1; index <= total; index += 1) {
      const url = imageUrl('https://m' + site + '.hentaiera.com/' + dir + '/' + gallery + '/' + index + '.webp', BASE);
      if (!url) throw Park.error('PARSE', '图集页面解析失败');
      pages.push({url, headers: {Referer: BASE + '/'}});
    }
    return {pages};
  },
});
})();
