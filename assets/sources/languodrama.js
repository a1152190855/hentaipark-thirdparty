/*
 * 蓝果短剧（languodrama.com）：中文男同 AI 短剧与 GV 站。
 *
 * 列表：/duanju/（男同短剧）、/original/（蓝果原创）、/gv/（男同 GV），分页 /<栏目>/<页>/；
 * 搜索：/search/video/<关键词>/<页>/；卡片是 a.ll-card__body，封面在 img[data-src]（img[src] 是占位图），
 * data-src 的 #fb 片段是 JPEG 回退地址，不发给服务器，拼地址时去掉。
 * 详情：/video/<id>/，多集短剧的选集在同页 a[data-lw-ep]，各集在 /video/<id>/ep-<n>/；
 * 播放：各集页面 <script id="videoInitialData"> 的 JSON 里 videoSrc 给出当前集 HLS 地址，
 * 封面 posterSrc/coverSrc 也在同一份 JSON 里。
 * 封面经 CDN 按 AES-CBC 加密（与官方黄豆短剧同源），声明 imageDecrypt 后由框架解密，与站点 JS 的
 * crypto-worker 同一密钥；实测解密后为 552×736 WebP（列表）/ 1440×1920 JPEG（详情海报）。
 */
(function () {
'use strict';

const BASE = 'https://languodrama.com';
const FEEDS = {
  latest: {path: '/duanju/'},
  original: {path: '/original/'},
  gv: {path: '/gv/'},
};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const raw = String(value == null ? '' : value).trim()
    .replace(/^\/video\//, '').replace(/\/(?:ep-\d+)?\/?$/, '');
  if (!/^\d{1,20}$/.test(raw)) throw Park.error('NOT_FOUND', '视频编号无效');
  return raw;
}

function episodeOf(value) {
  if (value == null || value === '' || value === '_') return '1';
  const raw = String(value).trim();
  if (!/^[1-9]\d{0,3}$/.test(raw)) throw Park.error('NOT_FOUND', '视频编号无效');
  return raw;
}

// 封面在 pic CDN 上，只校验公网 HTTPS；#fb 片段不属于图片地址，去掉。
function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base || BASE + '/');
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    url.hash = '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function cardOf(link) {
  // 只认主列表卡片；侧栏「猜你喜欢」是无此类的裸 a[href^="/video/"]，每页重复出现，不能混进列表。
  if (!String(link.getAttribute('class') || '').split(/\s+/).includes('ll-card__body')) return null;
  const href = link.getAttribute('href') || '';
  let url;
  try { url = new URL(href, BASE); } catch (_) { return null; }
  const match = /^\/video\/(\d{1,20})\/?$/.exec(url.pathname);
  if (!match) return null;
  const img = link.querySelector('img');
  const cover = imageUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
  if (!cover || cover.includes('cover-placeholder')) return null;
  const title = String(Park.html.text(link.querySelector('h3')) || img?.getAttribute('alt') || '').trim();
  if (!title) return null;
  return {
    id: match[1],
    title,
    cover,
    url: BASE + '/video/' + match[1] + '/',
    coverAspect: 3 / 4,
    mediaKind: 'video',
    language: 'zh',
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
    const match = /\/(\d+)\/?(?:[?#].*)?$/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

// 详情页内嵌 JSON 在 <script id="videoInitialData" type="application/json"> 里。
function detailData(html) {
  for (const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    const text = match[1].trim();
    if (!text.startsWith('{')) continue;
    try {
      const data = JSON.parse(text);
      if (data && (data.videoSrc || data.epPlaySrcs || data.coverSrc)) return data;
    } catch (_) { /* 不是数据块，继续找下一块 */ }
  }
  return null;
}

Park.register({
  i18n: {
    'zh-Hant': {'中文男同 AI 短剧与 GV，中国内容': '中文男同 AI 短劇與 GV，中國內容', '最新': '最新', '蓝果原创': '藍果原創', '男同GV': '男同GV', '用剧名或关键词搜索': '用劇名或關鍵字搜尋', '标签': '標籤', '未知列表': '未知列表', '视频编号无效': '影片編號無效', '视频列表解析失败': '影片列表解析失敗', '视频页面解析失败': '影片頁面解析失敗', '播放线路暂不可用': '播放線路暫不可用'},
    'ja': {'中文男同 AI 短剧与 GV，中国内容': '中国語ゲイ向け AI ショートドラマと GV', '最新': '最新', '蓝果原创': '蓝果原創', '男同GV': 'ゲイGV', '用剧名或关键词搜索': '劇名やキーワードで検索', '标签': 'タグ', '未知列表': '不明な一覧', '视频编号无效': '動画番号が無効です', '视频列表解析失败': '動画リストの解析に失敗しました', '视频页面解析失败': '動画ページの解析に失敗しました', '播放线路暂不可用': '再生回線は現在利用できません'},
    'ko': {'中文男同 AI 短剧与 GV，中国内容': '중국어 게이 AI 숏드라마와 GV', '最新': '최신', '蓝果原创': '蓝果原創', '男同GV': '게이 GV', '用剧名或关键词搜索': '제목이나 키워드로 검색', '标签': '태그', '未知列表': '알 수 없는 목록', '视频编号无效': '동영상 번호가 유효하지 않습니다', '视频列表解析失败': '동영상 목록 분석에 실패했습니다', '视频页面解析失败': '동영상 페이지 분석에 실패했습니다', '播放线路暂不可用': '재생 회선을 일시적으로 사용할 수 없습니다'},
    'en': {'中文男同 AI 短剧与 GV，中国内容': 'Chinese gay AI short dramas and GV', '最新': 'Latest', '蓝果原创': '蓝果原创', '男同GV': 'Gay GV', '用剧名或关键词搜索': 'Search by title or keyword', '标签': 'Tags', '未知列表': 'Unknown list', '视频编号无效': 'Invalid video ID', '视频列表解析失败': 'Failed to parse the video list', '视频页面解析失败': 'Failed to parse the video page', '播放线路暂不可用': 'Playback is temporarily unavailable'},
    'es': {'中文男同 AI 短剧与 GV，中国内容': 'Dramas cortos chinos de IA gay y GV', '最新': 'Más reciente', '蓝果原创': '蓝果原创', '男同GV': 'GV gay', '用剧名或关键词搜索': 'Buscar por título o palabra clave', '标签': 'Etiquetas', '未知列表': 'Lista desconocida', '视频编号无效': 'ID de vídeo no válido', '视频列表解析失败': 'Error al analizar la lista de vídeos', '视频页面解析失败': 'Error al analizar la página del vídeo', '播放线路暂不可用': 'La reproducción no está disponible temporalmente'},
    'ru': {'中文男同 AI 短剧与 GV，中国内容': 'Китайские гей-короткометражки с ИИ и GV', '最新': 'Новое', '蓝果原创': '蓝果原创', '男同GV': 'Гей GV', '用剧名或关键词搜索': 'Поиск по названию или ключевому слову', '标签': 'Теги', '未知列表': 'Неизвестный список', '视频编号无效': 'Недопустимый ID видео', '视频列表解析失败': 'Не удалось разобрать список видео', '视频页面解析失败': 'Не удалось разобрать страницу видео', '播放线路暂不可用': 'Воспроизведение временно недоступно'},
    'ar': {'中文男同 AI 短剧与 GV，中国内容': 'دراما صينية قصيرة بالذكاء الاصطناعي للمثليين وGV', '最新': 'الأحدث', '蓝果原创': '蓝果原创', '男同GV': 'GV للمثليين', '用剧名或关键词搜索': 'البحث بالعنوان أو الكلمة المفتاحية', '标签': 'الوسوم', '未知列表': 'قائمة غير معروفة', '视频编号无效': 'معرّف الفيديو غير صالح', '视频列表解析失败': 'فشل تحليل قائمة الفيديو', '视频页面解析失败': 'فشل تحليل صفحة الفيديو', '播放线路暂不可用': 'التشغيل غير متاح مؤقتًا'},
  },
  key: 'languodrama', name: '蓝果短剧', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'video', category: 'aiDrama', color: '#2563EB', language: 'zh',
  description: '中文男同 AI 短剧与 GV，中国内容',
  homepage: BASE + '/', domains: ['languodrama.com'],
  network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  imageDecrypt: {type: 'aes-cbc', key: 'f5d965df75336270', iv: '97b60394abc2fbe1'},
  idPattern: '^\\d{1,20}$', idExample: '993594',
  linkPatterns: ['languodrama\\.com/video/(\\d{1,20})(?:[/?#]|$)'],
  defaultFeed: 'latest',
  feeds: [
    {key: 'latest', label: '最新'},
    {key: 'original', label: '蓝果原创'},
    {key: 'gv', label: '男同GV'},
  ],
  searchHint: '用剧名或关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    if (response.status === 404) throw Park.error('NOT_FOUND', '视频编号无效');
    this.http.ensureOk(response);
    return response.body;
  },
  async listing(path, page) {
    const html = await this.page(path + (page > 1 ? page + '/' : ''));
    const {items, doc} = parseList(html);
    return {items, page, hasNext: hasNextOf(doc, page)};
  },
  async feed(key, req) {
    const feed = FEEDS[key];
    if (!feed) throw Park.error('CONFIG', '未知列表');
    return this.listing(feed.path, pageOf(req.page));
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const path = '/search/video/' + encodeURIComponent(keyword.slice(0, 60)) + '/' + (page > 1 ? page + '/' : '');
    const html = await this.page(path);
    const {items, doc} = parseList(html, true);
    return {items, page, hasNext: items.length ? hasNextOf(doc, page) : false};
  },
  async detail(value) {
    const id = idOf(value);
    const url = BASE + '/video/' + id + '/';
    const html = await this.page('/video/' + id + '/');
    const doc = Park.html.parse(html);
    const data = detailData(html);
    const title = String(data?.title || Park.html.text(doc.querySelector('h1'))
      || doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '')
      .replace(/\s*[-|]\s*蓝果短剧\s*$/, '').trim();
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const cover = imageUrl(data?.posterSrc || data?.coverSrc
      || doc.querySelector('meta[property="og:image"]')?.getAttribute('content'), url);
    const chapters = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[data-lw-ep]')) {
      const ep = String(a.getAttribute('data-lw-ep') || '').trim();
      if (!/^[1-9]\d{0,3}$/.test(ep) || seen.has(ep)) continue;
      seen.add(ep);
      chapters.push({id: ep, title: '第 ' + ep + ' 集'});
    }
    chapters.sort((a, b) => Number(a.id) - Number(b.id));
    const tags = [...new Set((Array.isArray(data?.tags) ? data.tags : [])
      .map(tag => String(tag || '').trim()).filter(Boolean))]
      .map(name => ({name, keyword: name}));
    return {
      id, title, cover, url,
      coverAspect: 3 / 4, mediaKind: 'video', language: 'zh',
      description: String(data?.description
        || doc.querySelector('meta[name="description"]')?.getAttribute('content') || ''),
      authors: data?.author ? [String(data.author)] : [],
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: chapters.length > 1 ? chapters : null,
      singleChapterId: chapters.length === 1 ? chapters[0].id : (chapters.length ? undefined : '1'),
    };
  },
  async videos(value, episodeId) {
    const id = idOf(value);
    const ep = episodeOf(episodeId);
    const path = ep === '1' ? '/video/' + id + '/' : '/video/' + id + '/ep-' + ep + '/';
    const url = BASE + path;
    const html = await this.page(path);
    const data = detailData(html);
    const raw = String(data?.videoSrc || data?.epPlaySrcs?.[ep] || '').trim();
    let target;
    try { target = new URL(raw, url); } catch (_) { target = null; }
    if (!target || target.protocol !== 'https:' || target.username || target.password
      || !/\.m3u8(?:[?#]|$)/i.test(target.href)) {
      throw Park.error('UNSUPPORTED', '播放线路暂不可用');
    }
    const parsed = Park.url.parse(target.href, url, [target.hostname]);
    if (!parsed) throw Park.error('UNSUPPORTED', '播放线路暂不可用');
    return [{
      url: parsed.href, label: '原画', format: 'hls',
      headers: {Referer: url}, preferred: true,
    }];
  },
});
})();
