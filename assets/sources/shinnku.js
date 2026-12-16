/*
 * 真红小站（shinnku.com）：中文 Galgame 资源站，win/apk/ons/krkr 汉化与生肉。
 *
 * 站点是 Next.js 应用，文件目录走 RSC 数据流：
 *   /files/shinnku/0/win?page=N   分类列表（page>=2 返回该分类全量 inode，约 400KB）
 *   目录里每项带 type/name/info.file_path/info.file_size
 *   下载直链 https://zd.shinnku.top/file/shinnku/<file_path>（支持 Range）
 *
 * 站内没有服务端搜索，插件的搜索在拉回的全量列表里按名字过滤。
 * 网盘类信息（提取码等）原站没有，只有直链。
 */
(function () {
'use strict';

const BASE = 'https://www.shinnku.com';
const CDN = 'https://zd.shinnku.top';
// 资源站没有作品截图，列表用站点标志作统一封面占位。
// 走 Next.js 图片优化端点拿 256px 版本，原始 logo 有 900KB。
const PLACEHOLDER = BASE + '/_next/image?url=%2Fassets%2Fshinnku-logo.png&w=256&q=75';
// 只展示能直接列出游戏文件的目录，目录在插件内分页。
const PAGE_SIZE = 30;
const CATS = [
  {slug: 'shinnku/0/win', label: 'Windows 汉化'},
  {slug: 'shinnku/0/apk', label: 'Android'},
  {slug: 'shinnku/0/ons', label: 'ONS'},
  {slug: 'shinnku/0/krkr', label: 'KRKR'},
];

function paged(entries, req) {
  const page = Number(req?.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1) throw Park.error('CONFIG', '分页参数无效');
  const end = page * PAGE_SIZE;
  const items = entries.slice(end - PAGE_SIZE, end).map(entry => itemOf(entry.index, entry));
  return {items, page, hasNext: end < entries.length, total: entries.length};
}

// 从 RSC 文本提取 inode 项。RSC 里对象是 JSON 片段，用正则抓连续结构。
function parseEntries(html) {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)]
    .map(match => JSON.parse(match[1]));
  const text = chunks.join('');
  const entries = [];
  const seen = new Set();
  // file 项："type":"file","name":"...","info":{"file_path":"...","upload_timestamp":...,"file_size":...}
  const fileRe = /"type":"file","name":"((?:[^"\\]|\\.)+)","info":\{"file_path":"((?:[^"\\]|\\.)+)","upload_timestamp":(\d+),"file_size":(\d+)\}/g;
  for (const match of text.matchAll(fileRe)) {
    const name = JSON.parse('"' + match[1] + '"');
    const filePath = JSON.parse('"' + match[2] + '"');
    const key = filePath;
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({kind: 'file', name, filePath, size: Number(match[4]), ts: Number(match[3])});
  }
  // folder 项不带 info，作为子目录占位跳过（插件只列文件，避免递归翻页）。
  return entries;
}

function idOf(value) {
  // id 编码分类与文件路径："<catIdx>/<filePath>"
  const raw = String(value == null ? '' : value);
  const index = Number(raw.split('/')[0]);
  const filePath = raw.slice(raw.indexOf('/') + 1);
  if (!Number.isInteger(index) || index < 0 || index >= CATS.length || !filePath) {
    throw Park.error('NOT_FOUND', '作品编号无效');
  }
  return {index, filePath, raw};
}

function sizeText(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes, unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit += 1; }
  return value.toFixed(value >= 100 || unit === 0 ? 0 : 2) + ' ' + units[unit];
}

function downloadUrl(filePath) {
  const path = filePath.split('/').map(encodeURIComponent).join('/');
  return CDN + '/file/shinnku/' + path;
}

function itemOf(catIndex, entry) {
  const title = entry.name.replace(/\.(?:7z|zip|apk|rar|exe)$/i, '');
  if (!title) return null;
  const id = catIndex + '/' + entry.filePath;
  return {
    id,
    title,
    cover: PLACEHOLDER,
    url: BASE + '/files/' + CATS[catIndex].slug,
    coverAspect: null,
    uploaded: entry.ts ? new Date(entry.ts).toISOString().slice(0, 10) : '',
    subtitle: sizeText(entry.size),
    mediaKind: 'game',
    tags: [],
    authors: [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': '中文 Galgame 漢化與生肉資源下載，支援分類瀏覽與名稱搜尋', '作品编号无效': '作品編號無效', '站点返回的数据无效': '站點傳回的資料無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '未知列表': '未知列表', '大小': '大小'},
    'en': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': 'Chinese Galgame localized and raw downloads with category browsing and name search', '作品编号无效': 'Invalid work ID', '站点返回的数据无效': 'The site returned invalid data', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '未知列表': 'Unknown list', '大小': 'Size'},
    'ja': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': '中国語 Galgame の汉化・長肉リソース。カテゴリ閲覧と名前検索に対応', '作品编号无效': '作品番号が無効です', '站点返回的数据无效': 'サイトから無効なデータが返されました', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '未知列表': '不明なリストです', '大小': 'サイズ'},
    'ko': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': '중국어 갤게 한화·로우 리소스 다운로드. 카테고리 탐색과 이름 검색 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '站点返回的数据无效': '사이트가 잘못된 데이터를 반환했습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '未知列表': '알 수 없는 목록입니다', '大小': '크기'},
    'es': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': 'Descargas de Galgame en chino localizado y original, con categorías y búsqueda por nombre', '作品编号无效': 'ID de obra no válido', '站点返回的数据无效': 'El sitio devolvió datos no válidos', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '未知列表': 'Lista desconocida', '大小': 'Tamaño'},
    'ru': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': 'Загрузки китайских Galgame (локализация и оригиналы): категории и поиск по названию', '作品编号无效': 'Недопустимый ID работы', '站点返回的数据无效': 'Сайт вернул недопустимые данные', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '未知列表': 'Неизвестный список', '大小': 'Размер'},
    'ar': {'中文 Galgame 汉化与生肉资源下载，支持分类浏览与名称搜索': 'تنزيلات Galgame الصينية المترجمة والأصلية مع تصفح الفئات والبحث بالاسم', '作品编号无效': 'معرّف العمل غير صالح', '站点返回的数据无效': 'أعاد الموقع بيانات غير صالحة', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '未知列表': 'قائمة غير معروفة', '大小': 'الحجم'},
  },
  key: 'shinnku', name: '真红小站', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'game', category: 'game', language: 'chinese', color: '#E53935',
  homepage: BASE + '/',
  description: '中文 Galgame，Windows、Android、ONS 与 KRKR 分区（中国内容）',
  domains: ['shinnku.com'],
  media: {mode: 'native', origin: BASE, domains: ['zd.shinnku.top']},
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^(\\d{1,2})/.+$',
  defaultFeed: '0',
  feeds: CATS.map((cat, index) => ({key: String(index), label: cat.label})),
  searchHint: '用游戏名关键词搜索',
  browseLayout: 'grid',

  // 拉一个分类的全量列表（page>=2 返回完整 inode）。
  async loadCat(catIndex) {
    const cat = CATS[catIndex];
    const cacheKey = 'cat:' + catIndex;
    const cached = this.memory && this.memory[cacheKey];
    if (cached && cached.at > Date.now() - 10 * 60 * 1000) return cached.entries;
    const response = await this.http.get(BASE + '/files/' + cat.slug + '?page=2', {timeout: 40000});
    this.http.ensureOk(response);
    const entries = parseEntries(response.body).filter(entry => {
      const parts = entry.filePath.split('/');
      return parts.length === 3 && parts[0] === '0' && parts[1] === cat.slug.split('/')[2]
        && parts[2] === entry.name && !/[\\\x00-\x1f]/.test(entry.name) && /^.+\.(7z|zip|apk|rar)$/i.test(entry.name);
    }).map(entry => ({...entry, index: catIndex}));
    if (!entries.length) throw Park.error('PARSE', '列表解析失败');
    this.memory = this.memory || {};
    this.memory[cacheKey] = {at: Date.now(), entries};
    return entries;
  },
  async feed(key, req) {
    if (!/^[0-3]$/.test(String(key))) throw Park.error('CONFIG', '未知列表');
    return paged(await this.loadCat(Number(key)), req);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim().toLowerCase();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const matches = [];
    for (let index = 0; index < CATS.length; index += 1) {
      const entries = await this.loadCat(index);
      matches.push(...entries.filter(entry => entry.name.toLowerCase().includes(keyword)));
    }
    return paged(matches, req);
  },
  async detail(value) {
    const id = idOf(value);
    const entries = await this.loadCat(id.index);
    const entry = entries.find(row => row.filePath === id.filePath);
    if (!entry) throw Park.error('NOT_FOUND', '作品编号无效');
    const row = itemOf(id.index, entry);
    if (!row) throw Park.error('PARSE', '详情解析失败');
    return {
      ...row,
      description: '分类：' + CATS[id.index].label + '　大小：' + sizeText(entry.size),
      tags: [],
      authors: [],
      chapters: null,
    };
  },
  // 只在用户选定资源后向宿主返回直链。
  async gameResources(value) {
    const id = idOf(value);
    const entries = await this.loadCat(id.index);
    const entry = entries.find(row => row.filePath === id.filePath);
    if (!entry) throw Park.error('NOT_FOUND', '作品编号无效');
    const url = downloadUrl(entry.filePath);
    let digest;
    try {
      const parsed = new URL(url);
      digest = await Park.crypto.sha256Hex(parsed.origin + parsed.pathname);
    } catch (_) { throw Park.error('PARSE', '详情解析失败'); }
    return [{
      id: id.raw,
      title: entry.name,
      version: '',
      size: sizeText(entry.size),
      status: 'valid',
      testStatus: 'untested',
      channels: [{id: digest, kind: 'direct', label: entry.name, size: sizeText(entry.size)}],
    }];
  },
  async resolveGameResource(value, resourceId, channelId) {
    const id = idOf(value);
    if (String(resourceId) !== id.raw) throw Park.error('NOT_FOUND', '作品编号无效');
    const entries = await this.loadCat(id.index);
    const entry = entries.find(row => row.filePath === id.filePath);
    if (!entry) throw Park.error('NOT_FOUND', '作品编号无效');
    const url = downloadUrl(entry.filePath);
    const parsed = new URL(url);
    const digest = await Park.crypto.sha256Hex(parsed.origin + parsed.pathname);
    if (digest !== String(channelId)) throw Park.error('NOT_FOUND', '下载渠道已失效');
    return {
      kind: 'direct',
      url,
      filename: entry.name,
      extractionCode: '',
      archivePassword: '',
      headers: {Referer: BASE + '/'},
    };
  },
});
})();
