/*
 * javhd高清影院（javhdtv.com）：中文字幕 AV 在线站。
 *
 * 列表：/ 与 /page=N/，搜索 /search/<q>/N/；卡片在 a[href^="/video/"]。
 * 详情：/video/<id>/，window.__ARCHIVE_PLAYER__.rawPath 给出分段 m3u8 的相对路径，
 * 拼上 cdnLine（53terg.oshaeo.com）得到完整地址；AES-128 密钥与分片同域，声明 hls 即可。
 */
(function () {
'use strict';

const BASE = 'https://javhdtv.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 详情页的 data-src 写的是 rerw.oshaeo.com，该主机的域名解析被本地网络污染
// （返回 94 字节的 DNS 错误文本）；同路径在 53terg.oshaeo.com（播放器 cdnLine）返回真图，
// 封面统一替换到该主机。
function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    if (url.hostname === 'rerw.oshaeo.com') url.hostname = '53terg.oshaeo.com';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function idOf(value) {
  const id = String(value == null ? '' : value).trim().replace(/\/+$/, '');
  if (!/^\d{5,20}$/.test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  return id;
}

function cardOf(link) {
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  if (url.origin !== BASE) return null;
  const match = /^\/video\/(\d{5,20})\/?$/.exec(url.pathname);
  if (!match) return null;
  const img = link.querySelector('img[data-src], img');
  const title = String(img?.getAttribute('alt') || img?.getAttribute('title') || link.getAttribute('aria-label') || '').trim();
  const cover = imageUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
  if (!title || !cover) return null;
  const scope = link.closest('.tp4-info-row-item, li');
  const duration = (Park.html.text(scope?.querySelector('.tp4-duration')) || '').trim();
  const clean = title.replace(/-?\d{10,}$/, '').trim();
  return {
    id: match[1], title: clean || title, cover,
    url: BASE + '/video/' + match[1] + '/',
    coverAspect: 16 / 9, mediaKind: 'video', language: 'zh',
    duration: /^\d{1,2}:\d{2}(:\d{2})?$/.test(duration) ? duration : undefined,
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('a[href^="/video/"]')) {
    const row = cardOf(link);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return {items, doc};
}

function hasNextOf(doc, page) {
  for (const a of doc.querySelectorAll('a[href]')) {
    const match = /(?:^|\/)page[=/](\d+)/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {'中文字幕 AV 在线站，支持最新与搜索': '中文字幕 AV 線上站，支援最新與搜尋', '视频编号无效': '影片編號無效', '视频列表解析失败': '影片列表解析失敗', '视频页面解析失败': '影片頁面解析失敗', '此视频没有可用的媒体地址': '此影片沒有可用的媒體地址', '播放线路暂不可用': '播放線路暫不可用'},
    'ja': {'中文字幕 AV 在线站，支持最新与搜索': '中国語字幕 AV 配信サイト。最新と検索に対応', '视频编号无效': '動画番号が無効です', '视频列表解析失败': '動画リストの解析に失敗しました', '视频页面解析失败': '動画ページの解析に失敗しました', '此视频没有可用的媒体地址': 'この動画には利用可能なメディアがありません', '播放线路暂不可用': '再生回線は現在利用できません'},
    'ko': {'中文字幕 AV 在线站，支持最新与搜索': '중국어 자막 AV 스트리밍 사이트. 최신 및 검색 지원', '视频编号无效': '동영상 번호가 유효하지 않습니다', '视频列表解析失败': '동영상 목록 분석에 실패했습니다', '视频页面解析失败': '동영상 페이지 분석에 실패했습니다', '此视频没有可用的媒体地址': '이 동영상에는 사용 가능한 미디어가 없습니다', '播放线路暂不可用': '재생 회선을 일시적으로 사용할 수 없습니다'},
    'en': {'中文字幕 AV 在线站，支持最新与搜索': 'Chinese-subtitled AV streaming site with latest list and search', '视频编号无效': 'Invalid video ID', '视频列表解析失败': 'Failed to parse the video list', '视频页面解析失败': 'Failed to parse the video page', '此视频没有可用的媒体地址': 'No available media for this video', '播放线路暂不可用': 'Playback is temporarily unavailable'},
    'es': {'中文字幕 AV 在线站，支持最新与搜索': 'Sitio de AV con subtítulos en chino, lista de novedades y búsqueda', '视频编号无效': 'ID de vídeo no válido', '视频列表解析失败': 'Error al analizar la lista de vídeos', '视频页面解析失败': 'Error al analizar la página del vídeo', '此视频没有可用的媒体地址': 'Este vídeo no tiene medios disponibles', '播放线路暂不可用': 'La reproducción no está disponible temporalmente'},
    'ru': {'中文字幕 AV 在线站，支持最新与搜索': 'Сайт AV с китайскими субтитрами, список новинок и поиск', '视频编号无效': 'Недопустимый ID видео', '视频列表解析失败': 'Не удалось разобрать список видео', '视频页面解析失败': 'Не удалось разобрать страницу видео', '此视频没有可用的媒体地址': 'Нет доступных медиа для этого видео', '播放线路暂不可用': 'Воспроизведение временно недоступно'},
    'ar': {'中文字幕 AV 在线站，支持最新与搜索': 'موقع بث AV بترجمة صينية مع قائمة الأحدث والبحث', '视频编号无效': 'معرّف الفيديو غير صالح', '视频列表解析失败': 'فشل تحليل قائمة الفيديو', '视频页面解析失败': 'فشل تحليل صفحة الفيديو', '此视频没有可用的媒体地址': 'لا توجد وسائط متاحة لهذا الفيديو', '播放线路暂不可用': 'التشغيل غير متاح مؤقتًا'},
  },
  key: 'javhdtv', name: 'javhd高清影院', version: '0.0.2', minAppVersion: '0.13.6',
  type: 'video', category: 'jav', color: '#E91E63', language: 'zh-Hans',
  description: '中文字幕日本 AV 在线站（日本内容）',
  homepage: BASE + '/', domains: ['javhdtv.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^\\d{5,20}$', idExample: '1985287311237939200',
  linkPatterns: ['javhdtv\\.com/video/(\\d{5,20})(?:[/?#]|$)'],
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用番号或标题关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '视频编号无效');
    this.http.ensureOk(response);
    return response.body;
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    const html = await this.page(page > 1 ? '/page=' + page + '/' : '/');
    const {items, doc} = parseList(html);
    return {items, page, hasNext: hasNextOf(doc, page)};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const html = await this.page('/search/' + encodeURIComponent(keyword.slice(0, 60)) + '/' + (page > 1 ? page : '') + (page > 1 ? '/' : ''));
    const {items, doc} = parseList(html, true);
    return {items, page, hasNext: items.length ? hasNextOf(doc, page) : false};
  },
  async detail(value) {
    const id = idOf(value);
    const html = await this.page('/video/' + id + '/');
    const doc = Park.html.parse(html);
    const title = String(doc.querySelector('h1')?.textContent
      || doc.querySelector('meta[property="og:title"]')?.getAttribute('content')
      || doc.title || '').trim().replace(/ - javhd.*$/, '');
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const img = doc.querySelector('img[data-src*="oshaeo"]');
    const cover = imageUrl(img?.getAttribute('data-src'));
    return {
      id, title, cover, url: BASE + '/video/' + id + '/',
      coverAspect: 16 / 9, mediaKind: 'video', language: 'zh',
      authors: [], description: '', tags: [], chapters: null,
    };
  },
  async videos(value) {
    const id = idOf(value);
    const html = await this.page('/video/' + id + '/');
    const match = /window\.__ARCHIVE_PLAYER__\s*=\s*(\{.*?\});?\s*<\/script>/.exec(html);
    if (!match) throw Park.error('UNSUPPORTED', '播放线路暂不可用');
    let player;
    try { player = JSON.parse(match[1]); } catch (_) { throw Park.error('PARSE', '播放线路暂不可用'); }
    const cdn = String(player.cdnLine || '').replace(/\/+$/, '');
    const raw = String(player.rawPath || '');
    if (!/^https:\/\//.test(cdn) || !/^\/video\/[\w/-]+\.m3u8$/.test(raw)) {
      throw Park.error('UNSUPPORTED', '播放线路暂不可用');
    }
    let url;
    try { url = Park.url.parse(cdn + raw, BASE, [new URL(cdn).hostname]); } catch (_) { url = null; }
    if (!url) throw Park.error('UNSUPPORTED', '播放线路暂不可用');
    return [{
      url: url.href, label: '原画', format: 'hls',
      headers: {Referer: BASE + '/'}, preferred: true,
    }];
  },
});
})();
