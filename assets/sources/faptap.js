/*
 * Faptap（faptap.net）：互动成人视频站，附带 funscript 脚本。
 *
 * 列表与搜索走站点的 JSON 接口：
 *   /api/videos?page=N&limit=42        最新（服务端每页最多 42 条）
 *   /api/videos?q=<关键词>&page=N      搜索
 *   /api/videos/<id>                   详情，stream_url_selfhosted 是 Bunny CDN 的 UUID
 * 播放地址由 UUID 拼出：https://vz-3d77bc0a-a87.b-cdn.net/<uuid>/play_720p.mp4，
 * 同目录还有 playlist.m3u8；封面优先 thumbnail_url，缺省时用同目录的 thumbnail.jpg。
 */
(function () {
'use strict';

const BASE = 'https://faptap.net';
const API = BASE + '/api';
// Bunny CDN 的拉流域名，所有自托管视频都在这个主机下。
const CDN = 'https://vz-3d77bc0a-a87.b-cdn.net';
const PER_PAGE = 42;
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 视频与封面都在 Bunny CDN 上，按公网 HTTPS 校验。
function mediaUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base || BASE + '/');
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\d{10,25}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function durationOf(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return undefined;
  const h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = Math.floor(total % 60);
  const two = n => String(n).padStart(2, '0');
  return h ? h + ':' + two(m) + ':' + two(s) : m + ':' + two(s);
}

// 封面优先级：绝对地址的 thumbnail_url → CDN 同目录 thumbnail.jpg → preview_url。
// 部分条目的 thumbnail_url 是 thumbnails/<id>.webp 这种相对路径，站点上并不存在，
// 拼到本站会返回 SPA 首页，所以只接受带主机的绝对地址。
function coverOf(video) {
  const thumb = String(video.thumbnail_url || '').trim();
  const absolute = /^https:\/\//i.test(thumb) ? mediaUrl(thumb) : '';
  return absolute
    || (video.stream_url_selfhosted ? mediaUrl(CDN + '/' + video.stream_url_selfhosted + '/thumbnail.jpg') : '')
    || mediaUrl(video.preview_url);
}

function itemOf(video) {
  if (!video || typeof video.id !== 'string') throw Park.error('PARSE', '站点返回的数据无效');
  const title = String(video.name || '').trim();
  if (!title) return null;
  const cover = coverOf(video);
  if (!cover) return null;
  const uploader = String(video.user?.username || '').trim();
  return {
    id: video.id,
    title,
    cover,
    url: BASE + '/v/' + video.id,
    coverAspect: 16 / 9,
    uploaded: String(video.created_at || ''),
    subtitle: uploader.slice(0, 80),
    mediaKind: 'video',
    duration: durationOf(video.duration),
    tags: [],
    authors: uploader ? [uploader] : [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'互动成人视频与脚本（欧美内容）': '互動成人影片，支援最新與搜尋', '作品编号无效': '作品編號無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可播放的地址': '此作品沒有可播放的位址', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'互动成人视频与脚本（欧美内容）': 'インタラクティブ成人動画。最新と検索に対応', '作品编号无效': '作品番号が無効です', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可播放的地址': 'この作品には再生できるアドレスがありません', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'互动成人视频与脚本（欧美内容）': '인터랙티브 성인 영상. 최신과 검색 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可播放的地址': '이 작품에는 재생할 수 있는 주소가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'互动成人视频与脚本（欧美内容）': 'Interactive adult videos with latest and search', '作品编号无效': 'Invalid work ID', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '此作品没有可播放的地址': 'No playable address for this work', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'互动成人视频与脚本（欧美内容）': 'Vídeos interactivos para adultos, listas y búsqueda', '作品编号无效': 'ID de obra no válido', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '此作品没有可播放的地址': 'Esta obra no tiene dirección reproducible', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'互动成人视频与脚本（欧美内容）': 'Интерактивные видео для взрослых, списки и поиск', '作品编号无效': 'Недопустимый ID работы', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可播放的地址': 'У этой работы нет воспроизводимого адреса', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'互动成人视频与脚本（欧美内容）': 'مقاطع تفاعلية للبالغين مع القوائم والبحث', '作品编号无效': 'معرّف العمل غير صالح', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可播放的地址': 'لا يوجد عنوان قابل للتشغيل لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'faptap', name: 'Faptap', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', language: 'en', color: '#00BCD4',
  homepage: BASE + '/',
  description: '互动成人视频与脚本（欧美内容）',
  domains: ['faptap.net', 'b-cdn.net'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: CDN},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^\\d{10,25}$',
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
  async listing(params, page) {
    const data = await this.api('/videos', {...params, page, limit: PER_PAGE});
    const rows = Array.isArray(data.data?.videos) ? data.data.videos : [];
    const items = [];
    for (const video of rows) {
      const row = itemOf(video);
      if (row) items.push(row);
    }
    // 接口不返回总页数，按本页是否取满判断还有下一页。
    return {items, page, hasNext: rows.length >= PER_PAGE};
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing({}, pageOf(req.page));
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    return this.listing({q: keyword.slice(0, 100)}, pageOf(req.page));
  },
  async detail(value) {
    const id = idOf(value);
    const data = await this.api('/videos/' + id, {});
    const video = data.data || data.video;
    const row = itemOf(video);
    if (!row) throw Park.error('PARSE', '详情解析失败');
    const tags = [];
    for (const tag of video.tags || []) {
      const name = String(tag?.name || '').trim();
      if (name) tags.push({name, keyword: name});
    }
    return {
      ...row,
      description: String(video.description || '').slice(0, 4000),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  async videos(value) {
    const id = idOf(value);
    const data = await this.api('/videos/' + id, {});
    const video = data.data || data.video;
    const list = [];
    const selfhosted = String(video?.stream_url_selfhosted || '').trim();
    const direct = mediaUrl(video?.stream_url);
    // 自托管的走 Bunny CDN，同一 UUID 下有 m3u8 与 720p MP4 两种形态。
    if (selfhosted) {
      const playlist = mediaUrl(CDN + '/' + selfhosted + '/playlist.m3u8');
      if (playlist) list.push({url: playlist, label: 'HLS', format: 'hls', headers: {Referer: BASE + '/'}});
      const mp4 = mediaUrl(CDN + '/' + selfhosted + '/play_720p.mp4');
      if (mp4) list.push({url: mp4, label: '720P', quality: 720, headers: {Referer: BASE + '/'}});
    }
    if (direct) list.push({url: direct, label: '原画', headers: {Referer: BASE + '/'}});
    if (!list.length) throw Park.error('UNSUPPORTED', '此作品没有可播放的地址');
    // MP4 优先，播放器兼容性比 HLS 好。
    const mp4First = list.filter(row => row.format !== 'hls');
    const ordered = mp4First.length ? mp4First : list;
    ordered[0].preferred = true;
    return ordered;
  },
});
})();
