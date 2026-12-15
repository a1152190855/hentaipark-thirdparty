/*
 * PornHat — 综合成人视频站（KernelVideoSharing 系）。
 *   首页 /、/page/N/ 与搜索 /search/?q=&page=N 返回 .item.thumb-bl 卡片
 *   详情 /video/{slug}/ 用 <video><source label> 列出各清晰度地址
 *   这些地址会 302 到 CDN 的 HLS 主清单，按 format: 'hls' 返回
 *   标签 /tags/{slug}/、频道 /sites/{slug}/、演员 /models/{slug}/
 */
(function () {
'use strict';

const BASE = 'https://www.pornhat.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function slugOf(value) {
  const slug = String(value == null ? '' : value);
  if (!/^[a-z0-9][a-z0-9-]{0,199}$/.test(slug)) throw Park.error('NOT_FOUND', '视频编号无效');
  return slug;
}

// 封面来自 static.pornhat.com，按公网 HTTPS 校验，不绑定主机。
function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function durationOf(text) {
  const match = /^\d{1,2}:\d{2}(?::\d{2})?$/.exec(String(text || '').trim());
  return match ? match[0] : undefined;
}

function cardOf(item) {
  const link = item.querySelector('a[href^="/video/"]');
  if (!link) return null;
  const href = link.getAttribute('href') || '';
  const match = /^\/video\/([a-z0-9][a-z0-9-]{0,199})\/$/.exec(href);
  if (!match) return null;
  const img = link.querySelector('img') || item.querySelector('img');
  const cover = imageUrl(img?.getAttribute('data-original') || img?.getAttribute('data-src') || img?.getAttribute('src'), BASE);
  const title = String(img?.getAttribute('alt') || link.getAttribute('title') || '').trim();
  if (!cover || !title) return null;
  const meta = [...item.querySelectorAll('.video-meta li span')].map(node => Park.html.text(node));
  const models = [...item.querySelectorAll('a[href^="/models/"] span')].map(node => Park.html.text(node)).filter(Boolean);
  return {
    id: match[1],
    title,
    cover,
    url: BASE + href,
    coverAspect: 16 / 9,
    duration: durationOf(meta[0]),
    uploaded: meta[1] || undefined,
    views: meta[2] || undefined,
    authors: models,
  };
}

function parseList(html) {
  const doc = Park.html.parse(html);
  const items = [];
  for (const node of doc.querySelectorAll('.item.thumb-bl')) {
    const row = cardOf(node);
    if (row) items.push(row);
  }
  if (!items.length) throw Park.error('PARSE', '视频列表解析失败');
  return items;
}

// 翻页链接形如 /2/、/popular/2/、/search/{q}/2/，直接比对最后一段页码。
function hasNext(html, page) {
  const doc = Park.html.parse(html);
  for (const a of doc.querySelectorAll('.pagination a[href]')) {
    const match = /\/(\d+)\/?$/.exec(a.getAttribute('href') || '');
    if (match && Number(match[1]) === page + 1) return true;
  }
  return false;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': '綜合成人影片目錄，支援分類、搜尋與 HLS 播放',
      '视频列表解析失败': '影片列表解析失敗',
      '视频编号无效': '影片編號無效',
      '视频页面解析失败': '影片頁面解析失敗',
      '此视频没有可用的媒体地址': '此影片沒有可用的媒體位址',
      '未知列表': '未知清單',
      '标签': '標籤',
      '演员': '演員',
      '频道': '頻道',
      '分类': '分類',
    },
    ja: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': '成人動画の総合カタログ。カテゴリ・検索・HLS 再生に対応',
      '视频列表解析失败': '動画一覧の解析に失敗しました',
      '视频编号无效': '動画 ID が無効です',
      '视频页面解析失败': '動画ページの解析に失敗しました',
      '此视频没有可用的媒体地址': 'この動画には利用可能なメディア URL がありません',
      '未知列表': '不明なリスト',
      '标签': 'タグ',
      '演员': '出演者',
      '频道': 'チャンネル',
      '分类': 'カテゴリ',
    },
    ko: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': '성인 동영상 종합 카탈로그. 카테고리, 검색, HLS 재생 지원',
      '视频列表解析失败': '동영상 목록 분석 실패',
      '视频编号无效': '동영상 ID가 올바르지 않습니다',
      '视频页面解析失败': '동영상 페이지 분석 실패',
      '此视频没有可用的媒体地址': '이 동영상에는 사용 가능한 미디어 주소가 없습니다',
      '未知列表': '알 수 없는 목록',
      '标签': '태그',
      '演员': '출연자',
      '频道': '채널',
      '分类': '카테고리',
    },
    en: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': 'Adult video catalog with categories, search and HLS playback',
      '视频列表解析失败': 'Failed to parse the video list',
      '视频编号无效': 'Invalid video ID',
      '视频页面解析失败': 'Failed to parse the video page',
      '此视频没有可用的媒体地址': 'This video has no available media URL',
      '未知列表': 'Unknown feed',
      '标签': 'Tags',
      '演员': 'Models',
      '频道': 'Channels',
      '分类': 'Categories',
    },
    es: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': 'Catálogo de vídeos para adultos con categorías, búsqueda y reproducción HLS',
      '视频列表解析失败': 'No se pudo analizar la lista de vídeos',
      '视频编号无效': 'ID de vídeo no válido',
      '视频页面解析失败': 'No se pudo analizar la página del vídeo',
      '此视频没有可用的媒体地址': 'Este vídeo no tiene una URL de medios disponible',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
      '演员': 'Modelos',
      '频道': 'Canales',
      '分类': 'Categorías',
    },
    ru: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': 'Каталог видео для взрослых с категориями, поиском и воспроизведением HLS',
      '视频列表解析失败': 'Не удалось разобрать список видео',
      '视频编号无效': 'Недопустимый ID видео',
      '视频页面解析失败': 'Не удалось разобрать страницу видео',
      '此视频没有可用的媒体地址': 'Для этого видео нет доступного адреса медиа',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
      '演员': 'Модели',
      '频道': 'Каналы',
      '分类': 'Категории',
    },
    ar: {
      '综合成人视频目录，支持分类、搜索与 HLS 播放': 'دليل فيديو للبالغين مع التصنيفات والبحث وتشغيل HLS',
      '视频列表解析失败': 'تعذر تحليل قائمة الفيديو',
      '视频编号无效': 'معرّف الفيديو غير صالح',
      '视频页面解析失败': 'تعذر تحليل صفحة الفيديو',
      '此视频没有可用的媒体地址': 'لا يوجد عنوان وسائط متاح لهذا الفيديو',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
      '演员': 'العارضون',
      '频道': 'القنوات',
      '分类': 'التصنيفات',
    },
  },
  key: 'pornhat', name: 'PornHat', version: '0.0.2', minAppVersion: '0.13.6',
  type: 'video', category: 'adult', language: 'en', color: '#FF5252',
  homepage: BASE + '/',
  description: '高清成人视频（欧美内容）',
  domains: ['pornhat.com'], network: {mode: 'native', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/'},
  linkPatterns: ['pornhat\\.com/video/([a-z0-9-]+)/'],
  idPattern: '^([a-z0-9][a-z0-9-]{0,199})$',
  defaultFeed: 'new', feeds: [
    {key: 'new', label: '最新'},
    {key: 'popular', label: '热门'},
    {key: 'trending', label: '趋势'},
  ],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = this.http.ensureOk(await this.http.get(BASE + path, {timeout: 30000}));
    return response.body;
  },
  // 列表分页是路径式：/2/、/popular/2/、/search/{q}/2/。
  async listing(path, page) {
    const html = await this.page(path + (page > 1 ? page + '/' : ''));
    return {items: parseList(html), page, hasNext: hasNext(html, page)};
  },
  async feed(key, req) {
    const page = pageOf(req.page);
    if (key === 'new') return this.listing('/', page);
    if (key === 'popular') return this.listing('/popular/', page);
    if (key === 'trending') return this.listing('/trending/', page);
    throw Park.error('CONFIG', '未知列表');
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const page = pageOf(req.page);
    const html = await this.page('/search/' + encodeURIComponent(keyword) + '/' + (page > 1 ? page + '/' : ''));
    return {items: parseList(html), page, hasNext: hasNext(html, page)};
  },
  async detail(value) {
    const slug = slugOf(value);
    const url = BASE + '/video/' + slug + '/';
    const html = await this.page('/video/' + slug + '/');
    const doc = Park.html.parse(html);
    const title = String(doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '')
      .replace(/\s*-\s*PornHat\s*$/i, '').trim()
      || Park.html.text(doc.querySelector('title')).replace(/\s*-\s*PornHat\s*$/i, '').trim();
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const cover = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')
      || doc.querySelector('video[poster]')?.getAttribute('poster'), url);
    const duration = durationOf([...doc.querySelectorAll('.video-meta li span')].map(n => Park.html.text(n))
      .find(text => /^\d{1,2}:\d{2}(?::\d{2})?$/.test(text)));
    const tags = [];
    const seen = new Set();
    for (const a of doc.querySelectorAll('a[href^="/tags/"]')) {
      const name = Park.html.text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    const models = [];
    for (const a of doc.querySelectorAll('a[href^="/models/"]')) {
      const name = Park.html.text(a);
      if (name && !models.includes(name)) models.push(name);
    }
    return {
      id: slug,
      title,
      cover,
      url,
      description: '',
      duration,
      authors: models,
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  async videos(value) {
    const slug = slugOf(value);
    const url = BASE + '/video/' + slug + '/';
    const html = await this.page('/video/' + slug + '/');
    const doc = Park.html.parse(html);
    const out = [], seen = new Set();
    for (const source of doc.querySelectorAll('video source[src]')) {
      const raw = source.getAttribute('src') || '';
      const label = String(source.getAttribute('label') || '').trim();
      const quality = Number(/\d{3,4}/.exec(label)?.[0] || 0);
      // 同一清晰度可能重复出现（Auto 与具体档位），按标签与地址去重。
      const key = label + '|' + raw;
      if (seen.has(key)) continue;
      let parsed;
      try {
        const target = new URL(raw, url);
        if (target.protocol !== 'https:' || target.username || target.password) continue;
        parsed = Park.url.parse(target.href, url, [target.hostname]);
      } catch (_) { continue; }
      if (!parsed) continue;
      seen.add(key);
      out.push({
        url: parsed.href,
        format: 'hls',
        label: quality ? quality + 'P' : (label || '原画'),
        quality: quality || undefined,
        headers: {Referer: url},
      });
    }
    // Auto 与具体档位指向同一地址时只保留带清晰度的那个。
    const byUrl = new Map();
    for (const row of out) {
      const existing = byUrl.get(row.url);
      if (!existing || (!existing.quality && row.quality)) byUrl.set(row.url, row);
    }
    const list = [...byUrl.values()].sort((a, b) => (b.quality || 0) - (a.quality || 0));
    if (!list.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    list[0].preferred = true;
    return list;
  },
});
})();
