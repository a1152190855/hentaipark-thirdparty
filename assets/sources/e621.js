/*
 * e621 — 公开帖子 API。
 *   GET /posts.json?tags=&limit=&page=   （limit 最大 320，匿名可用）
 *   GET /posts/{id}.json                 （单帖）
 *   GET /tags.json?search[name_matches]=  （标签联想）
 * 原图地址由 md5 推导：static1.e621.net/data/{md5:2}/{md5:2:4}/{md5}.{ext}
 * 匿名请求要求自定义 User-Agent，站点会拒绝默认 UA。
 */
(function () {
'use strict';

const BASE = 'https://e621.net';
const STATIC = 'https://static1.e621.net';
const UA = 'HentaiParkThirdParty/e621 (source plugin)';

const RATINGS = {s: 'safe', q: 'questionable', e: 'r18'};
const ratingOf = value => RATINGS[value] || 'unknown';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
const idOf = value => {
  const id = String(value == null ? '' : value);
  if (!/^[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
};

// 原图地址只由 md5 与扩展名推导，不信任 API 返回的 URL 主机。
function staticUrl(md5, ext) {
  if (!/^[0-9a-f]{32}$/i.test(String(md5 || ''))) return '';
  const hash = String(md5).toLowerCase();
  const suffix = String(ext || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!/^[a-z0-9]{2,5}$/.test(suffix)) return '';
  return STATIC + '/data/' + hash.slice(0, 2) + '/' + hash.slice(2, 4) + '/' + hash + '.' + suffix;
}

const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif']);

function tagsFrom(post) {
  const raw = post && post.tags;
  const groups = [
    ['artist', '画师', 'artist'],
    ['copyright', '作品', 'copyright'],
    ['character', '角色', 'character'],
    ['species', '种族', 'species'],
    ['general', '标签', 'general'],
  ];
  const out = [{namespace: 'rating', label: '原站分级', tags: [{name: 'rating:' + post.rating, keyword: 'rating:' + post.rating}]}];
  for (const [namespace, label, key] of groups) {
    let names = [];
    if (Array.isArray(raw)) {
      // 新接口把标签平铺成数组，无法区分命名空间，仅在 general 中列出。
      if (key === 'general') names = raw.map(String);
    } else if (raw && typeof raw === 'object' && Array.isArray(raw[key])) {
      names = raw[key].map(String);
    }
    const tags = names.filter(Boolean).map(name => ({name: name.replace(/_/g, ' '), keyword: name}));
    if (tags.length) out.push({namespace, label, tags});
  }
  return out;
}

function artistsOf(post) {
  const raw = post && post.tags;
  if (Array.isArray(raw)) return [];
  const list = raw && Array.isArray(raw.artist) ? raw.artist : [];
  return list.map(name => String(name).replace(/_/g, ' ')).filter(Boolean);
}

function item(post) {
  if (!post || !Number.isSafeInteger(post.id)) throw Park.error('PARSE', 'e621 返回的数据无效');
  const meta = post.files && post.files.meta;
  if (!meta) throw Park.error('PARSE', 'e621 返回的数据无效');
  const ext = String(meta.ext || '').toLowerCase();
  // 本插件按图集阅读，动图与视频没有可解码的静态页，列表直接跳过。
  if (!IMAGE_EXT.has(ext)) return null;
  const cover = staticUrl(meta.md5, ext);
  if (!cover) throw Park.error('PARSE', 'e621 返回的数据无效');
  const original = post.files && post.files.original;
  const artists = artistsOf(post);
  const title = (Array.isArray(post.tags) ? [] : (post.tags && post.tags.character) || [])
    .concat((Array.isArray(post.tags) ? [] : (post.tags && post.tags.copyright) || []))
    .map(name => String(name).replace(/_/g, ' '))
    .join('、') || ('e621 #' + post.id);
  const score = post.stats && post.stats.score;
  return {
    id: idOf(post.id),
    title,
    cover,
    url: BASE + '/posts/' + post.id,
    coverAspect: original && original.width && original.height ? original.width / original.height : null,
    likes: post.stats && Number.isFinite(post.stats.fav_count) ? Number(post.stats.fav_count) : undefined,
    score: score && Number.isFinite(score.total) ? Number(score.total) : undefined,
    contentRating: ratingOf(post.rating),
    coverRating: ratingOf(post.rating),
    uploaded: post.created_at || '',
    authors: artists,
    mediaKind: 'comic',
    language: '英文',
    badge: '英文',
    pages: 1,
  };
}

function parseList(rows) {
  if (!Array.isArray(rows)) throw Park.error('PARSE', 'e621 返回的数据无效');
  const items = [];
  for (const post of rows) {
    const row = item(post);
    if (row) items.push(row);
  }
  return items;
}

// 搜索语法直接透传给原站。插件按图集阅读，固定排除动图，避免返回无法解码的 webm/mp4。
function searchTags(keyword, filters) {
  const parts = ['-animated'];
  const text = String(keyword || '').trim();
  if (text) parts.push(text);
  const rating = String((filters && filters.rating) || '');
  if (rating) {
    if (!['s', 'q', 'e'].includes(rating)) throw Park.error('CONFIG', '筛选参数无效');
    parts.push('rating:' + rating);
  }
  const sort = String((filters && filters.sort) || '');
  if (sort) {
    if (!['date', 'score', 'fav'].includes(sort)) throw Park.error('CONFIG', '筛选参数无效');
    parts.push('order:' + (sort === 'date' ? 'id_desc' : sort === 'score' ? 'score' : 'favcount'));
  }
  return parts.join(' ').trim();
}

const ratingOption = {key: 'rating', label: '分级', default: '', values: [
  {value: '', label: '全部'},
  {value: 's', label: '安全'},
  {value: 'q', label: '擦边'},
  {value: 'e', label: 'R18'},
]};
const sortOption = {key: 'sort', label: '排序', default: '', values: [
  {value: '', label: '默认'},
  {value: 'date', label: '最新'},
  {value: 'score', label: '评分'},
  {value: 'fav', label: '收藏数'},
]};

Park.register({
  i18n: {
    'zh-Hant': {
      '兽向插画与动图，官方 API，支持标签与分级筛选': '獸向插畫與動圖，官方 API，支援標籤與分級篩選',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': '支援原站標籤語法，例如 big_breasts solo -male；多個標籤用空格分隔',
      '原站分级': '原站分級',
      '画师': '繪師',
      '作品': '作品',
      '角色': '角色',
      '种族': '種族',
      'e621 返回的数据无效': 'e621 傳回無效資料',
      '作品编号无效': '作品編號無效',
      '筛选参数无效': '篩選參數無效',
    },
    ja: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': 'ケモノ向けイラストとアニメーション。公式 API、タグとレーティングの絞り込みに対応',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': '元サイトのタグ構文に対応。例: big_breasts solo -male。複数タグはスペース区切り',
      '原站分级': '元サイトのレーティング',
      '画师': '絵師',
      '作品': '作品',
      '角色': 'キャラクター',
      '种族': '種族',
      'e621 返回的数据无效': 'e621 の応答データが無効です',
      '作品编号无效': '作品 ID が無効です',
      '筛选参数无效': '絞り込みパラメータが無効です',
    },
    ko: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': '케이모노 일러스트와 애니메이션. 공식 API, 태그와 등급 필터 지원',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': '원본 태그 문법 지원. 예: big_breasts solo -male. 여러 태그는 공백으로 구분',
      '原站分级': '원본 등급',
      '画师': '작가',
      '作品': '작품',
      '角色': '캐릭터',
      '种族': '종족',
      'e621 返回的数据无效': 'e621이 잘못된 데이터를 반환했습니다',
      '作品编号无效': '작품 ID가 올바르지 않습니다',
      '筛选参数无效': '필터 매개변수가 올바르지 않습니다',
    },
    en: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': 'Furry illustrations and animations via the official API, with tags and rating filters',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': 'Uses the site tag syntax, e.g. big_breasts solo -male; separate tags with spaces',
      '原站分级': 'Original rating',
      '画师': 'Artist',
      '作品': 'Series',
      '角色': 'Character',
      '种族': 'Species',
      'e621 返回的数据无效': 'e621 returned invalid data',
      '作品编号无效': 'Invalid work ID',
      '筛选参数无效': 'Invalid filter parameters',
    },
    es: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': 'Ilustraciones y animaciones furry con la API oficial, filtros de etiquetas y clasificación',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': 'Usa la sintaxis de etiquetas del sitio, p. ej. big_breasts solo -male; separa las etiquetas con espacios',
      '原站分级': 'Clasificación original',
      '画师': 'Artista',
      '作品': 'Serie',
      '角色': 'Personaje',
      '种族': 'Especie',
      'e621 返回的数据无效': 'e621 devolvió datos no válidos',
      '作品编号无效': 'ID de obra no válido',
      '筛选参数无效': 'Parámetros de filtro no válidos',
    },
    ru: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': 'Фурри-иллюстрации и анимации через официальный API, фильтры по тегам и рейтингу',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': 'Поддерживается синтаксис тегов сайта, например big_breasts solo -male; теги разделяются пробелами',
      '原站分级': 'Рейтинг сайта',
      '画师': 'Художник',
      '作品': 'Произведение',
      '角色': 'Персонаж',
      '种族': 'Вид',
      'e621 返回的数据无效': 'e621 вернул некорректные данные',
      '作品编号无效': 'Недопустимый ID произведения',
      '筛选参数无效': 'Недопустимые параметры фильтра',
    },
    ar: {
      '兽向插画与动图，官方 API，支持标签与分级筛选': 'رسوم متحركة وصور فورية عبر واجهة برمجة التطبيقات الرسمية مع تصفية الوسوم والتصنيف',
      '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔': 'يدعم صيغة وسوم الموقع مثل big_breasts solo -male؛ افصل الوسوم بمسافات',
      '原站分级': 'تصنيف الموقع الأصلي',
      '画师': 'الفنان',
      '作品': 'العمل',
      '角色': 'الشخصية',
      '种族': 'النوع',
      'e621 返回的数据无效': 'أعاد e621 بيانات غير صالحة',
      '作品编号无效': 'معرّف العمل غير صالح',
      '筛选参数无效': 'معاملات التصفية غير صالحة',
    },
  },
  key: 'e621', name: 'e621', version: '0.0.3', minAppVersion: '0.13.6',
  type: 'comic', category: 'illustration', language: 'en', color: '#012E57',
  homepage: BASE + '/',
  description: '兽向插画与动图（欧美内容）',
  domains: ['e621.net'], network: {mode: 'native', vpnHint: true, headers: {'User-Agent': UA, Accept: 'application/json'}},
  imageHeaders: {'User-Agent': UA},
  linkPatterns: ['e621\\.net/posts/(\\d{1,12})'],
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'popular', feeds: [
    {key: 'popular', label: '热门', options: [ratingOption, sortOption]},
    {key: 'latest', label: '最新', options: [ratingOption, {...sortOption, default: 'date'}]},
    {key: 'explicit', label: 'R18', options: [{...ratingOption, default: 'e'}, sortOption]},
  ],
  searchFilters: [ratingOption, sortOption],
  searchHint: '支持原站标签语法，例如 big_breasts solo -male；多个标签用空格分隔',
  browseLayout: 'grid',

  async api(path, params) {
    const data = await this.http.json(BASE + path, {params, timeout: 30000});
    return data;
  },
  async listing(tags, page) {
    const rows = await this.api('/posts.json', {tags: tags || '*', limit: 40, page: pageOf(page)});
    return {items: parseList(rows), page: pageOf(page), hasNext: Array.isArray(rows) && rows.length >= 40};
  },
  async feed(key, req) {
    if (!['popular', 'latest', 'explicit'].includes(key)) throw Park.error('CONFIG', '筛选参数无效');
    const options = req.options || {};
    const sort = String(options.sort || (key === 'popular' ? 'score' : 'date'));
    const rating = String(options.rating || (key === 'explicit' ? 'e' : ''));
    return this.listing(searchTags('', {rating, sort}), req.page);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    const tags = searchTags(keyword, req.filters);
    if (!tags) return {items: [], page: 1, hasNext: false};
    return this.listing(tags, req.page);
  },
  async searchSuggestions(keyword) {
    const text = String(keyword || '').trim();
    const match = /^(.*\s)?(-?)([^\s:]+)$/.exec(text);
    if (!match || !match[3]) return [];
    const rows = await this.api('/tags.json', {'search[name_matches]': match[3] + '*', 'search[order]': 'count', limit: 10});
    if (!Array.isArray(rows)) throw Park.error('PARSE', 'e621 返回的数据无效');
    return rows.filter(row => row && typeof row.name === 'string').slice(0, 10).map(row => ({
      keyword: (match[1] || '') + match[2] + row.name,
      label: row.name.replace(/_/g, ' '),
      subtitle: Number(row.post_count) ? String(row.post_count) : '',
    }));
  },
  async post(value) {
    const id = idOf(value);
    const data = await this.api('/posts/' + id + '.json');
    const post = data && data.post ? data.post : data;
    if (!post || String(post.id) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    return post;
  },
  async detail(value) {
    const post = await this.post(value);
    const row = item(post);
    if (!row) throw Park.error('UNSUPPORTED', '此作品没有可读的图片或视频');
    return {
      ...row,
      description: String(post.description || ''),
      tags: tagsFrom(post),
      chapters: null,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const post = await this.post(value);
    const meta = post.files && post.files.meta;
    const ext = String((meta && meta.ext) || '').toLowerCase();
    if (!IMAGE_EXT.has(ext)) throw Park.error('UNSUPPORTED', '此作品不是静态图片');
    const url = staticUrl(meta && meta.md5, ext);
    if (!url) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    const original = post.files && post.files.original;
    return {pages: [{url, width: original && original.width, height: original && original.height}]};
  },
});
})();
