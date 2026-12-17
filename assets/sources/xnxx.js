/*
 * XNXX（xnxx.com）：综合成人视频站。
 *
 * 列表页为服务器端渲染：/hits（最多观看）、/best/<YYYY-MM>（月度最佳）、
 * /todays-selection（今日精选），第 2 页起在路径末尾追加 /<页码-1>。
 * 搜索 /search/<关键词>，翻页同样追加 /<页码-1>。
 * 列表卡片 div.thumb-block，详情页视频地址在 setVideoUrlHigh / setVideoUrlLow 两个调用里。
 */
(function () {
'use strict';

const BASE = 'https://www.xnxx.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim(), BASE);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// 详情路径 /video-<短编号>/<slug>，slug 可带下划线。
function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\/video-[a-z0-9]+\/.+$/.test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  return id;
}

function cardOf(block) {
  const link = block.querySelector('a.thumb-link[href^="/video-"]') || block.querySelector('a[href^="/video-"]');
  if (!link) return null;
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  if (url.origin !== BASE || !/^\/video-[a-z0-9]+\//.test(url.pathname)) return null;
  const img = block.querySelector('img[data-src]') || block.querySelector('img');
  const cover = imageUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
  const titleLink = block.querySelector('a[title]') || block.querySelector('a.title');
  const title = String(titleLink?.getAttribute('title') || img?.getAttribute('alt') || Park.html.text(titleLink) || '').trim();
  if (!cover || !title) return null;
  return {
    id: url.pathname.replace(/\/+$/, ''),
    title,
    cover,
    url: BASE + url.pathname.replace(/\/+$/, ''),
    coverAspect: 16 / 9,
    mediaKind: 'video',
    subtitle: '',
    uploaded: '',
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const block of doc.querySelectorAll('.thumb-block')) {
    const row = cardOf(block);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return {items, doc};
}

// 翻页条里「下一页」链接后缀为当前页码（第 1 页的下一页是 /1）。
// 末页没有可用的下一页链接。
function hasNext(doc) {
  for (const a of doc.querySelectorAll('a.next')) {
    const href = a.getAttribute('href') || '';
    if (href && href !== '#') return true;
  }
  return false;
}

function monthPath() {
  const now = new Date();
  return '/best/' + now.getUTCFullYear() + '-' + String(now.getUTCMonth() + 1).padStart(2, '0');
}

Park.register({
  i18n: {
    'zh-Hant': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': '綜合成人影片，支援月度最佳、最多觀看與搜尋（歐美內容）', '视频编号无效': '影片編號無效', '视频列表解析失败': '影片列表解析失敗', '视频页面解析失败': '影片頁面解析失敗', '此视频没有可用的媒体地址': '此影片沒有可用的媒體地址', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': '総合成人動画。月間ベスト・最多視聴・検索に対応', '视频编号无效': '動画番号が無効です', '视频列表解析失败': '動画リストの解析に失敗しました', '视频页面解析失败': '動画ページの解析に失敗しました', '此视频没有可用的媒体地址': 'この動画には利用可能なメディアがありません', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': '종합 성인 동영상. 월간 베스트·최다 시청·검색 지원', '视频编号无效': '동영상 번호가 유효하지 않습니다', '视频列表解析失败': '동영상 목록 분석에 실패했습니다', '视频页面解析失败': '동영상 페이지 분석에 실패했습니다', '此视频没有可用的媒体地址': '이 동영상에는 사용 가능한 미디어가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': 'Adult videos with monthly best, most viewed and search', '视频编号无效': 'Invalid video ID', '视频列表解析失败': 'Failed to parse the video list', '视频页面解析失败': 'Failed to parse the video page', '此视频没有可用的媒体地址': 'No available media for this video', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': 'Vídeos para adultos con lo mejor del mes, más vistos y búsqueda', '视频编号无效': 'ID de vídeo no válido', '视频列表解析失败': 'Error al analizar la lista de vídeos', '视频页面解析失败': 'Error al analizar la página del vídeo', '此视频没有可用的媒体地址': 'Este vídeo no tiene medios disponibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': 'Взрослые видео: лучшее за месяц, самое популярное и поиск', '视频编号无效': 'Недопустимый ID видео', '视频列表解析失败': 'Не удалось разобрать список видео', '视频页面解析失败': 'Не удалось разобрать страницу видео', '此视频没有可用的媒体地址': 'Нет доступных медиа для этого видео', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）': 'فيديوهات للبالغين مع الأفضل شهريًا والأكثر مشاهدة والبحث', '视频编号无效': 'معرّف الفيديو غير صالح', '视频列表解析失败': 'فشل تحليل قائمة الفيديو', '视频页面解析失败': 'فشل تحليل صفحة الفيديو', '此视频没有可用的媒体地址': 'لا توجد وسائط متاحة لهذا الفيديو', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'xnxx', name: 'XNXX', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', color: '#E53935', language: 'en',
  description: '综合成人视频，支持月度最佳、最多观看与搜索（欧美内容）',
  homepage: BASE + '/',
  domains: ['xnxx.com', 'xnxx-cdn.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^/video-[a-z0-9]+/.+$',
  defaultFeed: 'best',
  feeds: [
    {key: 'best', label: '月度最佳'},
    {key: 'hits', label: '最多观看'},
    {key: 'today', label: '今日精选'},
  ],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '视频编号无效');
    this.http.ensureOk(response);
    return response.body;
  },
  async listing(basePath, page) {
    const path = basePath + (page > 1 ? '/' + (page - 1) : '');
    const html = await this.page(path);
    const {items, doc} = parseList(html);
    return {items, page, hasNext: hasNext(doc)};
  },
  async feed(key, req) {
    const page = pageOf(req.page);
    if (key === 'hits') return this.listing('/hits', page);
    if (key === 'today') return this.listing('/todays-selection', page);
    if (key === 'best') return this.listing(monthPath(), page);
    throw Park.error('CONFIG', '未知列表');
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const basePath = '/search/' + encodeURIComponent(keyword.slice(0, 80));
    const path = basePath + (page > 1 ? '/' + (page - 1) : '');
    const html = await this.page(path);
    const {items, doc} = parseList(html, true);
    return {items, page, hasNext: items.length ? hasNext(doc) : false};
  },
  async detail(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const doc = Park.html.parse(html);
    const title = Park.html.unescape(String(doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim())
      || String(doc.querySelector('title')?.textContent || '').replace(/\s*-\s*XNXX\.COM\s*$/i, '').trim();
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'));
    const tags = [];
    const tagMatch = /"video_tags":\s*\[([^\]]*)\]/.exec(html);
    if (tagMatch) {
      try {
        for (const t of JSON.parse('[' + tagMatch[1] + ']')) {
          const name = String(typeof t === 'string' ? t : t?.name || '').trim();
          if (name) tags.push({name, keyword: name});
        }
      } catch (_) { /* 标签解析失败不影响详情 */ }
    }
    const uploader = /"uploader":\s*"([^"]+)"/.exec(html);
    const seconds = Number(/property="og:duration"\s+content="(\d+)"/.exec(html)?.[1] || 0);
    return {
      id: path,
      title,
      cover,
      url: BASE + path,
      coverAspect: 16 / 9,
      mediaKind: 'video',
      duration: seconds ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : undefined,
      authors: uploader && uploader[1] ? [Park.html.unescape(uploader[1])] : [],
      description: '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  async videos(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const out = [];
    const add = (raw, label, quality) => {
      let url;
      try {
        const target = new URL(raw, BASE);
        if (target.protocol !== 'https:') return;
        url = Park.url.parse(target.href, BASE, [target.hostname]);
      } catch (_) { return; }
      if (!url) return;
      out.push({url: url.href, label, quality, headers: {Referer: BASE + '/'}});
    };
    const high = /setVideoUrlHigh\('([^']+)'\)/.exec(html);
    const low = /setVideoUrlLow\('([^']+)'\)/.exec(html);
    if (high) add(high[1], '360P', 360);
    if (low) add(low[1], '240P', 240);
    const seen = new Set();
    const list = out.filter(row => !seen.has(row.url) && seen.add(row.url)).sort((a, b) => (b.quality || 0) - (a.quality || 0));
    if (!list.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    list[0].preferred = true;
    return list;
  },
});
})();