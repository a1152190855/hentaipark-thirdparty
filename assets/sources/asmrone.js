/*
 * ASMR Online（asmr.one）：中文圈最大的同人音声在线库。
 *
 * 站点是 SPA，数据在 api.asmr-200.com，匿名即可读：
 *   POST /api/works   列表（order: release | dl_count | rate_average_2dp，sort: desc）
 *   GET  /api/search/ 关键词搜索
 *   GET  /api/work/   详情（标题、社团、评分、标签、声优、封面）
 *   GET  /api/tracks/?v=2  音轨树，节点有 hash / title / mediaStreamUrl / mediaDownloadUrl
 * 封面 /api/cover/<id>.jpg 可直接访问。
 * 站点按 Accept-Language 判定中文环境，非中文返回提示页，所有请求都带中文头。
 */
(function () {
'use strict';

const WEB = 'https://asmr.one';
const API = 'https://api.asmr-200.com';
const HEADERS = {'Accept-Language': 'zh-CN,zh;q=0.9'};
const PER_PAGE = 20;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const raw = String(value == null ? '' : value).replace(/^RJ/i, '').replace(/\/+$/, '');
  if (!/^\d{1,9}$/.test(raw)) throw Park.error('NOT_FOUND', '作品编号无效');
  return raw;
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, WEB + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function coverUrl(work) {
  const direct = mediaUrl(work?.mainCoverUrl) || mediaUrl(work?.samCoverUrl) || mediaUrl(work?.thumbnailCoverUrl);
  if (direct) return direct;
  return work?.id ? API + '/api/cover/' + work.id + '.jpg?type=main' : '';
}

// 标签取简体中文名，缺失时退回日文或英文。
function tagName(tag) {
  const i18n = tag?.i18n || {};
  for (const key of ['zh-cn', 'zh-tw', 'ja-jp', 'en-us']) {
    const name = i18n[key]?.name;
    if (typeof name === 'string' && name.trim()) return name.trim();
  }
  return '';
}

function itemOf(work) {
  if (!work || !Number.isSafeInteger(Number(work.id))) throw Park.error('PARSE', '站点返回的数据无效');
  const title = String(work.title || '').trim();
  if (!title) return null;
  const cover = coverUrl(work);
  if (!cover) return null;
  const tags = (work.tags || []).map(tagName).filter(Boolean).slice(0, 30);
  // 站点标注了字幕的才写 chineseSubtitled，其余按未知处理。
  const languageStatus = work.has_subtitle === true ? 'chineseSubtitled' : 'unknown';
  return {
    id: String(work.id),
    title,
    cover,
    url: WEB + '/work/' + work.id,
    coverAspect: null,
    uploaded: String(work.release || work.create_date || ''),
    subtitle: String(work.name || '').slice(0, 80),
    mediaKind: 'voice',
    language: 'ja',
    voiceLanguageStatus: languageStatus,
    tags: [],
    authors: work.name ? [String(work.name)] : [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': '中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放', '作品编号无效': '作品編號無效', '站点返回的数据无效': '站點傳回的資料無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '目录不存在': '目錄不存在', '此作品没有可播放的音轨': '此作品沒有可播放的音軌', '未知列表': '未知列表', '标签': '標籤', '音轨': '音軌', '图片': '圖片'},
    'ja': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': '中国語の同人音声ライブラリ。最新・人気・検索・フォルダ再生に対応', '作品编号无效': '作品番号が無効です', '站点返回的数据无效': 'サイトから無効なデータが返されました', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '目录不存在': 'フォルダが存在しません', '此作品没有可播放的音轨': 'この作品には再生できるトラックがありません', '未知列表': '不明なリストです', '标签': 'タグ', '音轨': 'トラック', '图片': '画像'},
    'ko': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': '중국어 동인 음성 라이브러리. 최신·인기·검색·폴더 재생 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '站点返回的数据无效': '사이트가 잘못된 데이터를 반환했습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '目录不存在': '폴더가 존재하지 않습니다', '此作品没有可播放的音轨': '이 작품에는 재생할 수 있는 트랙이 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그', '音轨': '트랙', '图片': '이미지'},
    'zh-Hans': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': '中文同人音声库，支持最新、热门、关键词搜索与目录播放'},
    'en': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': 'Chinese voice work library with latest, popular, keyword search and folder playback', '作品编号无效': 'Invalid work ID', '站点返回的数据无效': 'The site returned invalid data', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '目录不存在': 'Folder not found', '此作品没有可播放的音轨': 'No playable tracks for this work', '未知列表': 'Unknown list', '标签': 'Tags', '音轨': 'Tracks', '图片': 'Images'},
    'es': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': 'Biblioteca de audios con novedades, populares, búsqueda y reproducción por carpetas', '作品编号无效': 'ID de obra no válido', '站点返回的数据无效': 'El sitio devolvió datos no válidos', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '目录不存在': 'Carpeta no encontrada', '此作品没有可播放的音轨': 'Esta obra no tiene pistas reproducibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas', '音轨': 'Pistas', '图片': 'Imágenes'},
    'ru': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': 'Библиотека аудио: новинки, популярное, поиск и воспроизведение по папкам', '作品编号无效': 'Недопустимый ID работы', '站点返回的数据无效': 'Сайт вернул недопустимые данные', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '目录不存在': 'Папка не найдена', '此作品没有可播放的音轨': 'У этой работы нет воспроизводимых дорожек', '未知列表': 'Неизвестный список', '标签': 'Теги', '音轨': 'Дорожки', '图片': 'Изображения'},
    'ar': {'中文同人音聲庫，支援最新、熱門、關鍵詞搜尋與目錄播放': 'مكتبة أعمال صوتية مع الجديد والأكثر شعبية والبحث والتشغيل حسب المجلد', '作品编号无效': 'معرّف العمل غير صالح', '站点返回的数据无效': 'أعاد الموقع بيانات غير صالحة', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '目录不存在': 'المجلد غير موجود', '此作品没有可播放的音轨': 'لا توجد مسارات قابلة للتشغيل لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم', '音轨': 'المسارات', '图片': 'الصور'},
  },
  key: 'asmrone', name: 'ASMR Online', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'voice', category: 'asmr', language: 'zh', color: '#4A6CF7',
  homepage: WEB + '/',
  description: '中文同人音声库，支持最新、热门、关键词搜索与目录播放（日本内容）',
  domains: ['asmr.one', 'api.asmr-200.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: API},
  imageHeaders: {Referer: WEB + '/', 'Accept-Language': 'zh-CN,zh;q=0.9', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^(\\d{1,9})$',
  defaultFeed: 'popular',
  feeds: [
    {key: 'popular', label: '热门'},
    {key: 'latest', label: '最新'},
    {key: 'rating', label: '高分'},
  ],
  searchHint: '用标题、社团或 RJ 号搜索',
  browseLayout: 'grid',

  async request(path, options) {
    const response = await this.http.request({
      url: API + path,
      timeout: 30000,
      ...options,
      headers: {...HEADERS, ...(options?.headers || {})},
    });
    this.http.ensureOk(response);
    return response.json();
  },
  async listing(order, keyword, page) {
    if (keyword) {
      // 搜索接口不接受 relevance 排序，按默认相关度返回。
      const data = await this.request('/api/search/' + encodeURIComponent(keyword) + '?page=' + page + '&pageSize=' + PER_PAGE);
      const rows = Array.isArray(data?.works) ? data.works : [];
      const items = rows.map(itemOf).filter(Boolean);
      return {items, page, hasNext: rows.length >= PER_PAGE, total: Number(data?.pagination?.totalCount) || undefined};
    }
    const data = await this.request('/api/works', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({order, sort: 'desc', page, pageSize: PER_PAGE}),
    });
    const rows = Array.isArray(data?.works) ? data.works : [];
    const items = rows.map(itemOf).filter(Boolean);
    return {items, page, hasNext: rows.length >= PER_PAGE, total: Number(data?.pagination?.totalCount) || undefined};
  },
  async feed(key, req) {
    const order = key === 'latest' ? 'release' : key === 'rating' ? 'rate_average_2dp' : 'dl_count';
    if (!['popular', 'latest', 'rating'].includes(key)) throw Park.error('CONFIG', '未知列表');
    return this.listing(order, '', pageOf(req.page));
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    return this.listing('', keyword.slice(0, 100), pageOf(req.page));
  },
  async detail(value) {
    const id = idOf(value);
    const work = await this.request('/api/work/' + id);
    const row = itemOf(work);
    if (!row) throw Park.error('PARSE', '详情解析失败');
    const tags = (work.tags || []).map(tagName).filter(Boolean);
    const vas = (work.vas || []).map(voice => String(voice?.name || '')).filter(Boolean);
    const tree = await this.request('/api/tracks/' + id + '?v=2');
    const nodes = Array.isArray(tree) ? tree : [];
    const hasAudio = containsAudio(nodes);
    return {
      ...row,
      description: '',
      voiceMediaForm: hasAudio ? 'audioOnly' : undefined,
      voiceRoot: {id: id, name: String(work.title || ''), type: 'directory'},
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags: tags.map(name => ({name, keyword: name}))}] : [],
      authors: vas.length ? vas : row.authors,
      chapters: null,
    };
  },
  async voiceDirectory(value, directory, options = {}) {
    const id = idOf(value);
    const tree = await this.request('/api/tracks/' + id + '?v=2');
    const nodes = Array.isArray(tree) ? tree : [];
    // directory 为作品根（作品编号或 _）时返回顶层节点，其余按标题路径定位子目录。
    const target = String(directory || id);
    const list = target === id || target === '_' ? nodes : findChildren(nodes, target);
    if (!list) throw Park.error('NOT_FOUND', '目录不存在');
    const items = list.map(node => {
      const title = String(node.title || '');
      if (node.type === 'folder') {
        const childId = childPath(target, title);
        return {id: childId, name: title, type: 'directory'};
      }
      if (node.type === 'audio') {
        return {id: childPath(target, title), name: title, type: 'audio'};
      }
      if (node.type === 'image') {
        return {id: childPath(target, title), name: title, type: 'image'};
      }
      return {id: childPath(target, title), name: title, type: 'other'};
    });
    const page = pageOf(options.page);
    const size = 1000;
    return {items: items.slice((page - 1) * size, page * size), hasNext: page * size < items.length};
  },
  async voiceResource(value, nodeId) {
    const id = idOf(value);
    const found = await this.findNode(id, nodeId);
    if (!found) throw Park.error('NOT_FOUND', '目录不存在');
    const {node} = found;
    if (node.type === 'audio') {
      const url = mediaUrl(node.mediaStreamUrl) || mediaUrl(node.mediaDownloadUrl);
      if (!url) throw Park.error('UNSUPPORTED', '此作品没有可播放的音轨');
      const ext = (new URL(url).pathname.split('.').pop() || 'mp3').toLowerCase();
      return {url, format: ['mp3', 'm4a', 'wav', 'flac'].includes(ext) ? ext : 'mp3'};
    }
    if (node.type === 'image') {
      const url = mediaUrl(node.mediaStreamUrl) || mediaUrl(node.mediaDownloadUrl);
      if (!url) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
      return {url, format: (new URL(url).pathname.split('.').pop() || 'jpg').toLowerCase()};
    }
    throw Park.error('UNSUPPORTED', '此作品没有可播放的音轨');
  },
  async videos(value, nodeId) {
    const id = idOf(value);
    const found = await this.findNode(id, nodeId);
    if (!found) throw Park.error('NOT_FOUND', '目录不存在');
    // 根节点（_）返回第一首音轨，供「直接播放整部」使用。
    let node = found.node;
    if (node.type !== 'audio' && node.type !== 'video') {
      const first = firstPlayable(found.siblings || []);
      if (!first) throw Park.error('UNSUPPORTED', '此作品没有可播放的音轨');
      node = first;
    }
    const url = mediaUrl(node.mediaStreamUrl) || mediaUrl(node.mediaDownloadUrl);
    if (!url) throw Park.error('UNSUPPORTED', '此作品没有可播放的音轨');
    const ext = (new URL(url).pathname.split('.').pop() || 'mp3').toLowerCase();
    const format = ext === 'm3u8' ? 'hls' : ['mp3', 'm4a', 'wav', 'flac', 'mp4'].includes(ext) ? ext : 'mp3';
    return [{url, format, label: String(node.title || '原画'), preferred: true, headers: HEADERS}];
  },
  async findNode(workId, nodeId) {
    const tree = await this.request('/api/tracks/' + workId + '?v=2');
    const nodes = Array.isArray(tree) ? tree : [];
    const wanted = String(nodeId || workId);
    if (wanted === workId || wanted === '_') return {node: {type: 'folder', title: ''}, siblings: nodes};
    return walkTo(nodes, workId, wanted);
  },
});

// 目录路径用「workId/相对路径」编码，冒号分隔层级，稳定且不含地址。
function childPath(parent, title) {
  return parent + '::' + String(title).replace(/::/g, ':');
}

function splitPath(nodeId) {
  const parts = String(nodeId).split('::');
  const root = parts.shift();
  return {root, segments: parts};
}

function walk(nodes, path, cb) {
  for (const node of nodes) {
    if (cb(node, path)) return true;
    if (node.type === 'folder' && Array.isArray(node.children)) {
      if (walk(node.children, path.concat(String(node.title || '')), cb)) return true;
    }
  }
  return false;
}

function walkTo(nodes, root, nodeId) {
  const {segments} = splitPath(nodeId);
  if (!segments.length) return {node: {type: 'folder', title: ''}, siblings: nodes};
  let siblings = nodes, current = null;
  for (const segment of segments) {
    const list = Array.isArray(siblings) ? siblings : [];
    const hit = list.find(node => String(node.title || '') === segment);
    if (!hit) return null;
    current = hit;
    siblings = Array.isArray(hit.children) ? hit.children : [];
  }
  return {node: current, siblings};
}

function findChildren(nodes, nodeId) {
  const found = walkTo(nodes, splitPath(nodeId).root, nodeId);
  return found && Array.isArray(found.node.children) ? found.node.children : null;
}

function containsAudio(nodes) {
  return walk(nodes, [], (node) => node.type === 'audio');
}

function firstPlayable(nodes) {
  let result = null;
  walk(nodes, [], (node) => {
    if (node.type === 'audio' || node.type === 'video') { result = node; return true; }
    return false;
  });
  return result;
}
})();