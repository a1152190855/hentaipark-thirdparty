/*
 * Konachan（konachan.com）：动漫壁纸与插画图库（Moebooru 内核）。
 *
 * 公开 JSON 接口，无需登录：
 *   /post.json?limit=20&page=N          最新
 *   /post.json?tags=<tag1+tag2>&page=N  标签搜索（+ 逗号转义）
 *   图片地址在 file_url / sample_url / preview_url，分级标记 rating: s/e/q。
 */
(function () {
'use strict';

const BASE = 'https://konachan.com';
const PER_PAGE = 20;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// rating: s=安全 e=成人 q=疑问，按官方语义转成中文说明。
const RATING = {s: '', e: '成人', q: ''};

function itemOf(post) {
  if (!post || !Number.isSafeInteger(post.id)) throw Park.error('PARSE', '站点返回的数据无效');
  const cover = mediaUrl(post.preview_url) || mediaUrl(post.sample_url);
  if (!cover) return null;
  const width = Number(post.width) || 0, height = Number(post.height) || 0;
  const ratingNote = RATING[post.rating] || '';
  return {
    id: String(post.id),
    title: '#' + post.id + (ratingNote ? '（' + ratingNote + '）' : ''),
    cover,
    url: BASE + '/post/show/' + post.id,
    coverAspect: width && height ? width / height : null,
    uploaded: post.created_at ? new Date(post.created_at * 1000).toISOString().slice(0, 10) : '',
    subtitle: String(post.author || '').slice(0, 80),
    mediaKind: 'comic',
    language: '英文',
    badge: '英文',
    pages: 1,
    width: width || undefined,
    height: height || undefined,
    tags: [],
    authors: post.author ? [String(post.author)] : [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': '動漫桌布與插畫圖庫，支援標籤搜尋、解析度與原圖', '作品编号无效': '作品編號無效', '站点返回的数据无效': '站點傳回的資料無效', '列表解析失败': '列表解析失敗', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': 'アニメ壁紙・イラストギャラリー。タグ検索・解像度・原典画像に対応', '作品编号无效': '作品番号が無効です', '站点返回的数据无效': 'サイトから無効なデータが返されました', '列表解析失败': 'リストの解析に失敗しました', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': '애니 배경화면·일러스트 갤러리. 태그 검색·해상도·원본 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '站点返回的数据无效': '사이트가 잘못된 데이터를 반환했습니다', '列表解析失败': '목록 분석에 실패했습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': 'Anime wallpaper and illustration gallery with tag search, resolutions and original files', '作品编号无效': 'Invalid work ID', '站点返回的数据无效': 'The site returned invalid data', '列表解析失败': 'Failed to parse the list', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': 'Galería de ilustraciones y fondos de anime con búsqueda por etiquetas, resoluciones y originales', '作品编号无效': 'ID de obra no válido', '站点返回的数据无效': 'El sitio devolvió datos no válidos', '列表解析失败': 'Error al analizar la lista', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': 'Галерея аниме-обоев и иллюстраций: поиск по тегам, разрешения и оригиналы', '作品编号无效': 'Недопустимый ID работы', '站点返回的数据无效': 'Сайт вернул недопустимые данные', '列表解析失败': 'Не удалось разобрать список', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'动漫壁纸与插画图库，支持标签搜索、分辨率与原图': 'معرض خلفيات ورسوم الأنمي مع بحث الوسوم والدقة والملفات الأصلية', '作品编号无效': 'معرّف العمل غير صالح', '站点返回的数据无效': 'أعاد الموقع بيانات غير صالحة', '列表解析失败': 'فشل تحليل القائمة', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'konachan', name: 'Konachan', version: '0.0.3', minAppVersion: '0.13.6',
  type: 'comic', category: 'illustration', language: 'en', color: '#7C4DFF',
  homepage: BASE + '/',
  description: '动漫壁纸与插画图库（日本内容）',
  domains: ['konachan.com'],
  network: {mode: 'native', vpnHint: true},
  // Cloudflare 验证在浏览器回退里完成，原生请求只带常规头。
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标签搜索，多个标签用空格连接',
  browseLayout: 'grid',

  async api(path, params) {
    const data = await this.http.json(BASE + path, {
      params,
      timeout: 20000,
      headers: {Accept: 'application/json'},
    });
    if (!Array.isArray(data)) throw Park.error('PARSE', '站点返回的数据无效');
    return data;
  },
  async listing(params, req) {
    const page = pageOf(req.page);
    const rows = await this.api('/post.json', {...params, limit: PER_PAGE, page});
    const items = [];
    for (const post of rows) {
      const row = itemOf(post);
      if (row) items.push(row);
    }
    return {items, page, hasNext: rows.length >= PER_PAGE};
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing({}, req);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    // 让运行时编码空格，手工拼加号会被再次转义。
    const tags = keyword.slice(0, 200).split(/\s+/).slice(0, 6).join(' ');
    return this.listing({tags}, req);
  },
  async detail(value) {
    const id = idOf(value);
    const rows = await this.api('/post.json', {tags: 'id:' + id, limit: 1});
    const post = rows.find(row => row.id === Number(id));
    if (!post) throw Park.error('NOT_FOUND', '作品编号无效');
    const row = itemOf(post);
    if (!row) throw Park.error('PARSE', '站点返回的数据无效');
    const tags = String(post.tags || '').split(/\s+/).filter(Boolean);
    return {
      ...row,
      description: '',
      // 详情里的原图地址，章节直接复用。
      original: mediaUrl(post.file_url) || '',
      sample: mediaUrl(post.sample_url) || '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags: tags.map(name => ({name, keyword: name}))}] : [],
      authors: post.author ? [String(post.author)] : [],
      chapters: null,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const id = idOf(value);
    const rows = await this.api('/post.json', {tags: 'id:' + id, limit: 1});
    const post = rows.find(row => row.id === Number(id));
    if (!post) throw Park.error('NOT_FOUND', '作品编号无效');
    const url = mediaUrl(post.file_url) || mediaUrl(post.sample_url);
    if (!url) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: [{url, headers: {Referer: BASE + '/'}}]};
  },
});
})();
