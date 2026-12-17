/*
 * TNAFlix（tnaflix.com）：老牌综合成人视频站。
 *
 * 列表 /featured、/new、/toprated，翻页在路径后追加 /<页码>。
 * 搜索 /search?what=<关键词>&page=<页码>。
 * 列表卡片 a.thumb[href]，详情页正文里有 1080p/720p/480p/... 多档 MP4 直链；
 * 标签在 #video-data 的 JSON（tags 逗号分隔），时长在 #video-meta 的 duration（秒）。
 */
(function () {
'use strict';

const BASE = 'https://www.tnaflix.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim(), BASE);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

// 详情路径形如 /<分类>/<标题>/video<数字>，也接受 /<分类>/<标题>/video<数字>。
function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\/[a-z0-9-]+\/[^/]+\/video\d+$/i.test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  return id;
}

function cardOf(link) {
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  if (url.origin !== BASE || !/\/video\d+$/.test(url.pathname)) return null;
  const img = link.querySelector('img');
  const cover = imageUrl(img?.getAttribute('src') || img?.getAttribute('data-src'));
  const title = String(img?.getAttribute('alt') || '').trim();
  if (!cover || !title) return null;
  const duration = (Park.html.text(link.querySelector('.video-duration')) || '').trim();
  const quality = (Park.html.text(link.querySelector('.max-quality')) || '').trim();
  return {
    id: url.pathname,
    title,
    cover,
    url: url.href,
    coverAspect: 16 / 9,
    mediaKind: 'video',
    duration: /^\d{1,2}:\d{2}(?::\d{2})?$/.test(duration) ? duration : undefined,
    subtitle: /\d{3,4}p/.test(quality) ? quality : '',
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const link of doc.querySelectorAll('a.thumb[href]')) {
    const row = cardOf(link);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return {items, doc};
}

function hasNextPage(doc, page) {
  const next = page + 1;
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') || '';
    if (new RegExp('[?&]page=' + next + '(?:&|$)').test(href)) return true;
    if (new RegExp('/' + next + '$').test(href) && /(?:featured|new|toprated)/.test(href)) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': '綜合成人影片，支援精選、最新、評分、分類與搜尋（歐美內容）', '视频编号无效': '影片編號無效', '视频列表解析失败': '影片列表解析失敗', '视频页面解析失败': '影片頁面解析失敗', '此视频没有可用的媒体地址': '此影片沒有可用的媒體地址', '未知列表': '未知列表', '标签': '標籤'},
    'ja': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': '総合成人動画。注目・最新・高評価・カテゴリ・検索に対応', '视频编号无效': '動画番号が無効です', '视频列表解析失败': '動画リストの解析に失敗しました', '视频页面解析失败': '動画ページの解析に失敗しました', '此视频没有可用的媒体地址': 'この動画には利用可能なメディアがありません', '未知列表': '不明なリストです', '标签': 'タグ'},
    'ko': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': '종합 성인 동영상. 추천·최신·평점·카테고리·검색 지원', '视频编号无效': '동영상 번호가 유효하지 않습니다', '视频列表解析失败': '동영상 목록 분석에 실패했습니다', '视频页面解析失败': '동영상 페이지 분석에 실패했습니다', '此视频没有可用的媒体地址': '이 동영상에는 사용 가능한 미디어가 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그'},
    'en': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': 'Adult videos with featured, new, top rated, categories and search', '视频编号无效': 'Invalid video ID', '视频列表解析失败': 'Failed to parse the video list', '视频页面解析失败': 'Failed to parse the video page', '此视频没有可用的媒体地址': 'No available media for this video', '未知列表': 'Unknown list', '标签': 'Tags'},
    'es': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': 'Vídeos para adultos con destacados, novedades, mejor valorados, categorías y búsqueda', '视频编号无效': 'ID de vídeo no válido', '视频列表解析失败': 'Error al analizar la lista de vídeos', '视频页面解析失败': 'Error al analizar la página del vídeo', '此视频没有可用的媒体地址': 'Este vídeo no tiene medios disponibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas'},
    'ru': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': 'Взрослые видео: избранное, новинки, рейтинг, категории и поиск', '视频编号无效': 'Недопустимый ID видео', '视频列表解析失败': 'Не удалось разобрать список видео', '视频页面解析失败': 'Не удалось разобрать страницу видео', '此视频没有可用的媒体地址': 'Нет доступных медиа для этого видео', '未知列表': 'Неизвестный список', '标签': 'Теги'},
    'ar': {'综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）': 'فيديوهات للبالغين مع المختارات والجديد والأعلى تقييمًا والفئات والبحث', '视频编号无效': 'معرّف الفيديو غير صالح', '视频列表解析失败': 'فشل تحليل قائمة الفيديو', '视频页面解析失败': 'فشل تحليل صفحة الفيديو', '此视频没有可用的媒体地址': 'لا توجد وسائط متاحة لهذا الفيديو', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم'},
  },
  key: 'tnaflix', name: 'TNAFlix', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', color: '#E53935', language: 'en',
  description: '综合成人视频，支持精选、最新、评分、分类与搜索（欧美内容）',
  homepage: BASE + '/',
  domains: ['tnaflix.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^/[a-z0-9-]+/[^/]+/video\\d+$',
  defaultFeed: 'featured',
  feeds: [
    {key: 'featured', label: '精选'},
    {key: 'new', label: '最新'},
    {key: 'toprated', label: '最高评分'},
  ],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '视频编号无效');
    this.http.ensureOk(response);
    return response.body;
  },
  async feed(key, req) {
    const page = pageOf(req.page);
    const base = key === 'new' ? '/new' : key === 'toprated' ? '/toprated' : key === 'featured' ? '/featured' : '';
    if (!base) throw Park.error('CONFIG', '未知列表');
    const html = await this.page(base + (page > 1 ? '/' + page : ''));
    const {items, doc} = parseList(html);
    return {items, page, hasNext: hasNextPage(doc, page)};
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const path = '/search?what=' + encodeURIComponent(keyword.slice(0, 80)) + (page > 1 ? '&page=' + page : '');
    const html = await this.page(path);
    const {items, doc} = parseList(html, true);
    return {items, page, hasNext: items.length ? hasNextPage(doc, page) : false};
  },
  async detail(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const doc = Park.html.parse(html);
    const title = Park.html.unescape(String(doc.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim())
      || Park.html.unescape(String(doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '').trim());
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'));
    const tags = [], seen = new Set();
    const tagText = String(doc.querySelector('#video-data')?.textContent || '').trim();
    try {
      const meta = JSON.parse(tagText);
      for (const raw of String(meta?.tags || '').split(',')) {
        const name = Park.html.unescape(raw).trim();
        if (!name || seen.has(name) || /^\d{3,4}p$/i.test(name)) continue;
        seen.add(name);
        tags.push({name, keyword: name});
      }
    } catch (_) { /* 标签区缺失不影响详情 */ }
    let seconds = 0;
    try {
      const meta = JSON.parse(String(doc.querySelector('#video-meta')?.textContent || '').trim());
      seconds = Number(meta?.duration) || 0;
    } catch (_) { /* 时长区缺失 */ }
    return {
      id: path,
      title,
      cover,
      url: BASE + path,
      coverAspect: 16 / 9,
      mediaKind: 'video',
      duration: seconds ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : undefined,
      authors: [],
      description: '',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  async videos(value) {
    const path = idOf(value);
    const html = await this.page(path);
    const out = [], seen = new Set();
    for (const raw of html.match(/https?:[^"'\s<>\\]+\.mp4[^"'\s<>\\]*/g) || []) {
      // 详情页也含推荐位 trailer，只取当前视频的分清晰度文件（...-<数字>p.mp4）。
      if (!/-\d{2,4}p\.mp4$/i.test(raw.split('?')[0])) continue;
      let url;
      try {
        const target = new URL(raw.replace(/&amp;/g, '&'));
        if (target.protocol !== 'https:') continue;
        url = Park.url.parse(target.href, BASE, [target.hostname]);
      } catch (_) { continue; }
      if (!url || seen.has(url.href)) continue;
      seen.add(url.href);
      const quality = /-(\d{2,4})p\.mp4$/i.exec(url.pathname)?.[1];
      out.push({url: url.href, label: quality ? quality + 'P' : '原画', quality: quality ? Number(quality) : undefined, headers: {Referer: BASE + '/'}});
    }
    out.sort((a, b) => (b.quality || 0) - (a.quality || 0));
    if (!out.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    out[0].preferred = true;
    return out;
  },
});
})();