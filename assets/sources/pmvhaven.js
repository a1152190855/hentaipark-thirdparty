/*
 * PMVHaven（pmvhaven.com）：PMV（音乐剪辑成人视频）社区站。
 *
 * 列表与搜索走站点自己的 JSON 接口：
 *   /api/videos?page=N&limit=20          最新
 *   /api/videos/search?q=<关键词>&page=N 搜索
 *   /api/videos/<id>                     详情，videoUrl 是 S3 上的 MP4 直链
 * 缩略图在 thumbnailUrl，个别条目为空时用 thumbnailSizes.md。
 */
(function () {
'use strict';

const BASE = 'https://pmvhaven.com';
const API = BASE + '/api';
const PER_PAGE = 20;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 视频与缩略图都在 S3 上，按公网 HTTPS 校验。
function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^[a-f0-9]{24}$/i.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function coverOf(video) {
  return mediaUrl(video.thumbnailUrl)
    || mediaUrl(video.thumbnailSizes?.lg?.url)
    || mediaUrl(video.thumbnailSizes?.md?.url)
    || mediaUrl(video.thumbnailSizes?.sm?.url);
}

function durationOf(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return undefined;
  const h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = Math.floor(total % 60);
  const two = n => String(n).padStart(2, '0');
  return h ? h + ':' + two(m) + ':' + two(s) : m + ':' + two(s);
}

function itemOf(video) {
  if (!video || typeof video._id !== 'string') throw Park.error('PARSE', '站点返回的数据无效');
  const title = String(video.title || '').trim();
  if (!title) return null;
  const cover = coverOf(video);
  if (!cover) return null;
  return {
    id: video._id,
    title,
    cover,
    url: BASE + '/video/' + video._id,
    coverAspect: 16 / 9,
    uploaded: String(video.uploadDate || video.releaseDate || ''),
    subtitle: String(video.uploader || video.uploaderUsername || '').slice(0, 80),
    mediaKind: 'video',
    duration: durationOf(video.durationSeconds),
    tags: [],
    authors: video.uploader ? [String(video.uploader)] : [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'PMV 音乐剪辑视频（欧美内容）': 'PMV 音樂剪輯影片，支援最新與搜尋', '作品编号无效': '作品編號無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可播放的地址': '此作品沒有可播放的位址', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'PMV 音乐剪辑视频（欧美内容）': 'PMV 音楽編集動画。最新と検索に対応', '作品编号无效': '作品番号が無効です', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可播放的地址': 'この作品には再生できるアドレスがありません', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'PMV 音乐剪辑视频（欧美内容）': 'PMV 음악 편집 영상. 최신과 검색 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可播放的地址': '이 작품에는 재생할 수 있는 주소가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'PMV 音乐剪辑视频（欧美内容）': 'PMV music-edit videos with latest and search', '作品编号无效': 'Invalid work ID', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '此作品没有可播放的地址': 'No playable address for this work', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'PMV 音乐剪辑视频（欧美内容）': 'Vídeos PMV con música editada, listas y búsqueda', '作品编号无效': 'ID de obra no válido', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '此作品没有可播放的地址': 'Esta obra no tiene dirección reproducible', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'PMV 音乐剪辑视频（欧美内容）': 'PMV-видео с музыкальным монтажом, списки и поиск', '作品编号无效': 'Недопустимый ID работы', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可播放的地址': 'У этой работы нет воспроизводимого адреса', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'PMV 音乐剪辑视频（欧美内容）': 'مقاطع PMV المونتاج الموسيقي مع القوائم والبحث', '作品编号无效': 'معرّف العمل غير صالح', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可播放的地址': 'لا يوجد عنوان قابل للتشغيل لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'pmvhaven', name: 'PMVHaven', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', language: 'en', color: '#E91E63',
  homepage: BASE + '/',
  description: 'PMV 音乐剪辑视频（欧美内容）',
  domains: ['pmvhaven.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^[a-f0-9]{24}$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async api(path, params) {
    const data = await this.http.json(API + path, {
      params,
      timeout: 20000,
      headers: {Accept: 'application/json'},
    });
    if (!data || typeof data !== 'object') throw Park.error('PARSE', '站点返回的数据无效');
    return data;
  },
  async listing(path, params, page) {
    const data = await this.api(path, {...params, page, limit: PER_PAGE});
    const rows = Array.isArray(data.videos) ? data.videos : [];
    const items = [];
    for (const video of rows) {
      const row = itemOf(video);
      if (row) items.push(row);
    }
    const hasNext = data.pagination ? data.pagination.hasNext === true : rows.length >= PER_PAGE;
    return {items, page, hasNext};
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    // 不传 sort 用站点默认排序；指定 recent 时相邻页会因浏览量变动重复条目。
    return this.listing('/videos', {}, pageOf(req.page));
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    return this.listing('/videos/search', {q: keyword.slice(0, 100)}, page);
  },
  async detail(value) {
    const id = idOf(value);
    const data = await this.api('/videos/' + id, {});
    const video = data.data || data.video;
    const row = itemOf(video);
    if (!row) throw Park.error('PARSE', '详情解析失败');
    const tags = [];
    for (const tag of video.tags || []) {
      const name = typeof tag === 'string' ? tag : String(tag?.name || '').trim();
      if (name) tags.push({name, keyword: name});
    }
    return {
      ...row,
      description: String(video.description || '').slice(0, 4000),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: video.uploader ? [String(video.uploader)] : [],
      chapters: null,
    };
  },
  async videos(value) {
    const id = idOf(value);
    const data = await this.api('/videos/' + id, {});
    const video = data.data || data.video;
    const list = [];
    const direct = mediaUrl(video?.videoUrl);
    if (direct) {
      const height = Number(video.height) || 0;
      list.push({
        url: direct,
        label: height >= 1080 ? '1080P' : height >= 720 ? '720P' : '原画',
        quality: height || undefined,
        headers: {Referer: BASE + '/'},
      });
    }
    if (!list.length) throw Park.error('UNSUPPORTED', '此作品没有可播放的地址');
    list[0].preferred = true;
    return list;
  },
});
})();
