/*
 * TOKYO Motion（tokyomotion.net）：日本素人视频站。
 *
 * 列表与搜索为服务器端渲染：/videos（最新）、/videos?o=mr，翻页 ?page=N；搜索 /search?search_query=。
 * 详情页 <video> 里有 /vsrc/sd|hd/<token> 双清晰度 MP4 直链，播放时带站内 Referer。
 */
(function () {
'use strict';

const BASE = 'https://www.tokyomotion.net';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// 详情路径 /video/<数字>/<slug>，slug 部分可省。
function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\/video\/\d+(?:\/[^/]*)?$/.test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  return id;
}

function cardOf(link) {
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  if (url.origin !== BASE || !/^\/video\/\d+/.test(url.pathname)) return null;
  const img = link.querySelector('img[title]');
  const title = String(img?.getAttribute('title') || '').trim();
  const cover = imageUrl(img?.getAttribute('src'));
  if (!title || !cover) return null;
  const scope = link.closest('.well');
  const duration = (Park.html.text(scope?.querySelector('.duration')) || '').trim();
  return {
    id: url.pathname.replace(/\/$/, ''),
    title, cover, url: url.origin + url.pathname,
    coverAspect: 16 / 9, mediaKind: 'video',
    duration: /^\d{1,2}:\d{2}(:\d{2})?$/.test(duration) ? duration : undefined,
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('a.thumb-popu[href^="/video/"]')) {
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
    const match = /page=(\d+)/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {'日本素人视频，支持最新与搜索': '日本素人影片，支援最新與搜尋', '视频编号无效': '影片編號無效', '视频列表解析失败': '影片列表解析失敗', '视频页面解析失败': '影片頁面解析失敗', '此视频没有可用的媒体地址': '此影片沒有可用的媒體地址', '标签': '標籤'},
    'ja': {'日本素人视频，支持最新与搜索': '日本アマチュア動画。最新と検索に対応', '视频编号无效': '動画番号が無効です', '视频列表解析失败': '動画リストの解析に失敗しました', '视频页面解析失败': '動画ページの解析に失敗しました', '此视频没有可用的媒体地址': 'この動画には利用可能なメディアがありません', '标签': 'タグ'},
    'ko': {'日本素人视频，支持最新与搜索': '일본 아마추어 동영상. 최신 및 검색 지원', '视频编号无效': '동영상 번호가 유효하지 않습니다', '视频列表解析失败': '동영상 목록 분석에 실패했습니다', '视频页面解析失败': '동영상 페이지 분석에 실패했습니다', '此视频没有可用的媒体地址': '이 동영상에는 사용 가능한 미디어가 없습니다', '标签': '태그'},
    'en': {'日本素人视频，支持最新与搜索': 'Japanese amateur videos with latest list and search', '视频编号无效': 'Invalid video ID', '视频列表解析失败': 'Failed to parse the video list', '视频页面解析失败': 'Failed to parse the video page', '此视频没有可用的媒体地址': 'No available media for this video', '标签': 'Tags'},
    'es': {'日本素人视频，支持最新与搜索': 'Vídeos amateur japoneses con lista de novedades y búsqueda', '视频编号无效': 'ID de vídeo no válido', '视频列表解析失败': 'Error al analizar la lista de vídeos', '视频页面解析失败': 'Error al analizar la página del vídeo', '此视频没有可用的媒体地址': 'Este vídeo no tiene medios disponibles', '标签': 'Etiquetas'},
    'ru': {'日本素人视频，支持最新与搜索': 'Японские любительские видео со списком новинок и поиском', '视频编号无效': 'Недопустимый ID видео', '视频列表解析失败': 'Не удалось разобрать список видео', '视频页面解析失败': 'Не удалось разобрать страницу видео', '此视频没有可用的媒体地址': 'Нет доступных медиа для этого видео', '标签': 'Теги'},
    'ar': {'日本素人视频，支持最新与搜索': 'فيديوهات هاوية يابانية مع قائمة الأحدث والبحث', '视频编号无效': 'معرّف الفيديو غير صالح', '视频列表解析失败': 'فشل تحليل قائمة الفيديو', '视频页面解析失败': 'فشل تحليل صفحة الفيديو', '此视频没有可用的媒体地址': 'لا توجد وسائط متاحة لهذا الفيديو', '标签': 'الوسوم'},
  },
  key: 'tokyomotion', name: 'Tokyo Motion', version: '0.0.2', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', color: '#E91E63', language: 'ja',
  description: '日本素人视频（日本内容）',
  homepage: BASE + '/', domains: ['tokyomotion.net'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^/video/\\d+(?:/[^/]*)?$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}, {key: 'viewed', label: '最多观看'}],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async page(path, params) {
    const response = await this.http.get(BASE + path, {params, timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '视频编号无效');
    this.http.ensureOk(response);
    return response.body;
  },
  async feed(key, req) {
    if (!['latest', 'viewed'].includes(key)) throw Park.error('CONFIG', '未知列表');
    const page = pageOf(req.page);
    // o=mr 按最新排序（默认按热门），保证翻页内容不重复。
    const html = await this.page('/videos', {o: 'mr', ...(page > 1 ? {page} : {})});
    const {items, doc} = parseList(html);
    return {items, page, hasNext: hasNextOf(doc, page)};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const html = await this.page('/search', {search_query: keyword.slice(0, 80), search_type: 'videos', ...(page > 1 ? {page} : {})});
    const {items, doc} = parseList(html, true);
    return {items, page, hasNext: items.length ? hasNextOf(doc, page) : false};
  },
  async detail(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const doc = Park.html.parse(html);
    const title = String(doc.querySelector('h3.big-title-truncate')?.textContent
      || doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim();
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const video = doc.querySelector('video#vjsplayer');
    const cover = imageUrl(video?.getAttribute('poster'));
    const duration = (Park.html.text(doc.querySelector('.duration')) || '').trim();
    return {
      id: path, title, cover, url: BASE + path,
      coverAspect: 16 / 9, mediaKind: 'video',
      duration: /^\d{1,2}:\d{2}(:\d{2})?$/.test(duration) ? duration : undefined,
      authors: [], description: '',
      tags: [], chapters: null,
    };
  },
  async videos(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const doc = Park.html.parse(html);
    const out = [];
    for (const source of doc.querySelectorAll('video#vjsplayer source[src]')) {
      const raw = source.getAttribute('src') || '';
      let url;
      try {
        const target = new URL(raw, BASE);
        if (target.protocol !== 'https:') continue;
        url = Park.url.parse(target.href, BASE, [target.hostname]);
      } catch (_) { continue; }
      if (!url) continue;
      const label = String(source.getAttribute('title') || '').trim();
      const quality = /\d{3,4}/.exec(label)?.[0];
      out.push({
        url: url.href, label: quality ? quality + 'P' : (label || '原画'),
        quality: quality ? Number(quality) : undefined,
        headers: {Referer: BASE + '/'},
      });
    }
    if (!out.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    out.sort((a, b) => (b.quality || 0) - (a.quality || 0));
    out[0].preferred = true;
    return out;
  },
});
})();
