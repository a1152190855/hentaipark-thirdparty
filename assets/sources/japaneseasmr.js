/*
 * Japanese ASMR（japaneseasmr.com）：日语同人音声收录站，HTML 可直接读取。
 *
 * 列表   /category/rating/maniax/（R18）、/category/rating/sfw/（全年龄）、/category/rating/r-15/
 *        翻页 /category/rating/<分级>/page/N/
 *   卡片 .entry-preview-wrapper 里 h2.entry-title > a，封面 img[data-src]
 *   详情 /<post id>/，每条音轨是 <video title="Track N"><source src="...mp3">
 *   封面与图片在 pic.weeabo0.xyz，音轨在 v.weeab0o.xyz，均可直链。
 * 搜索 ?s= 被 Cloudflare 拦截，插件不声明搜索能力。
 */
(function () {
'use strict';

const BASE = 'https://japaneseasmr.com';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

// 站点用固定路径做分级；键名只允许数字。
const RATINGS = [
  {key: '0', slug: 'maniax', label: 'R18'},
  {key: '1', slug: 'sfw', label: '全年龄'},
  {key: '2', slug: 'r-15', label: 'R15'},
];

function idOf(value) {
  const raw = String(value == null ? '' : value).replace(/\/+$/, '');
  const match = /(?:^|\/)(\d{1,9})$/.exec(raw);
  if (!match) throw Park.error('NOT_FOUND', '作品编号无效');
  return match[1];
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const text = node => Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();

function cardOf(scope) {
  const link = scope.querySelector('h2.entry-title a[href]');
  if (!link) return null;
  const href = link.getAttribute('href') || '';
  const id = idOf(href);
  const title = text(link);
  if (!title) return null;
  const img = scope.querySelector('img[data-src], img[src]');
  const cover = mediaUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
  const date = scope.querySelector('time[datetime]')?.getAttribute('datetime') || '';
  return {
    id,
    title,
    cover,
    url: BASE + '/' + id + '/',
    coverAspect: null,
    uploaded: date,
    subtitle: '',
    mediaKind: 'voice',
    // 本站内容为日语原音，字幕未标注时按未知处理。
    language: 'ja',
    tags: [],
    authors: [],
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const scope of doc.querySelectorAll('.entry-preview-wrapper')) {
    const row = cardOf(scope);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '列表解析失败');
  return items;
}

Park.register({
  i18n: {
    'zh-Hant': {'日语同人音声，按分级浏览，多音轨直链播放': '日語同人音聲，依分級瀏覽，多音軌直鏈播放', '作品编号无效': '作品編號無效', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '此作品没有可播放的音轨': '此作品沒有可播放的音軌', '未知列表': '未知列表', '标签': '標籤', '音轨': '音軌'},
    'ja': {'日语同人音声，按分级浏览，多音轨直链播放': '日本語の同人音声。年齢区分別の閲覧と複数トラックの直接再生に対応', '作品编号无效': '作品番号が無効です', '列表解析失败': 'リストの解析に失敗しました', '详情解析失败': '詳細の解析に失敗しました', '此作品没有可播放的音轨': 'この作品には再生できるトラックがありません', '未知列表': '不明なリストです', '标签': 'タグ', '音轨': 'トラック'},
    'ko': {'日语同人音声，按分级浏览，多音轨直链播放': '일본 동인 음성. 등급별 탐색과 여러 트랙 직접 재생 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '列表解析失败': '목록 분석에 실패했습니다', '详情解析失败': '상세 분석에 실패했습니다', '此作品没有可播放的音轨': '이 작품에는 재생할 수 있는 트랙이 없습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그', '音轨': '트랙'},
    'en': {'日语同人音声，按分级浏览，多音轨直链播放': 'Japanese voice works by age rating with multi-track direct playback', '作品编号无效': 'Invalid work ID', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '此作品没有可播放的音轨': 'No playable tracks for this work', '未知列表': 'Unknown list', '标签': 'Tags', '音轨': 'Tracks'},
    'es': {'日语同人音声，按分级浏览，多音轨直链播放': 'Audios japoneses por clasificación con reproducción directa de varias pistas', '作品编号无效': 'ID de obra no válido', '列表解析失败': 'Error al analizar la lista', '详情解析失败': 'Error al analizar los detalles', '此作品没有可播放的音轨': 'Esta obra no tiene pistas reproducibles', '未知列表': 'Lista desconocida', '标签': 'Etiquetas', '音轨': 'Pistas'},
    'ru': {'日语同人音声，按分级浏览，多音轨直链播放': 'Японские аудио по возрастному рейтингу с прямым воспроизведением дорожек', '作品编号无效': 'Недопустимый ID работы', '列表解析失败': 'Не удалось разобрать список', '详情解析失败': 'Не удалось разобрать подробности', '此作品没有可播放的音轨': 'У этой работы нет воспроизводимых дорожек', '未知列表': 'Неизвестный список', '标签': 'Теги', '音轨': 'Дорожки'},
    'ar': {'日语同人音声，按分级浏览，多音轨直链播放': 'أعمال صوتية يابانية حسب التصنيف العمري مع تشغيل مسارات متعددة مباشرة', '作品编号无效': 'معرّف العمل غير صالح', '列表解析失败': 'فشل تحليل القائمة', '详情解析失败': 'فشل تحليل التفاصيل', '此作品没有可播放的音轨': 'لا توجد مسارات قابلة للتشغيل لهذا العمل', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم', '音轨': 'المسارات'},
  },
  key: 'japaneseasmr', name: 'Japanese ASMR', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'voice', category: 'asmr', language: 'ja', color: '#675B83',
  homepage: BASE + '/',
  description: '日语同人音声，按分级浏览，多音轨直链播放（日本内容）',
  domains: ['japaneseasmr.com', 'v.weeab0o.xyz', 'pic.weeabo0.xyz'],
  // 站点对部分出口返回 Cloudflare 验证页，交给运行时按需回退浏览器。
  network: {mode: 'auto', vpnHint: true},
  // 音轨只提供 HLS 清单，按协议用浏览器媒体。
  media: {mode: 'browser', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  idPattern: '^(\\d{1,9})$',
  defaultFeed: '0',
  feeds: RATINGS.map(row => ({key: row.key, label: row.label})),
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    this.http.ensureOk(response);
    return response.body;
  },
  ratingOf(key) {
    const row = RATINGS.find(item => item.key === String(key));
    if (!row) throw Park.error('CONFIG', '未知列表');
    return row;
  },
  async feed(key, req) {
    const row = this.ratingOf(key);
    const page = pageOf(req.page);
    const path = '/category/rating/' + row.slug + '/' + (page > 1 ? 'page/' + page + '/' : '');
    const items = parseList(await this.page(path));
    return {items, page, hasNext: items.length >= 10};
  },
  async detail(value) {
    const id = idOf(value);
    const html = await this.page('/' + id + '/');
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('h1.entry-title')) || text(doc.querySelector('title')).replace(/\s*[–-]\s*Japanese ASMR$/i, '');
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const img = doc.querySelector('img[data-src], .entry-content img[src]');
    const cover = mediaUrl(img?.getAttribute('data-src') || img?.getAttribute('src'));
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href*="/tag/"]')) {
      const name = text(a);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    // 音轨数量：详情里每个 <video title> 对应一轨。
    const tracks = doc.querySelectorAll('video');
    return {
      id,
      title,
      cover,
      url: BASE + '/' + id + '/',
      coverAspect: null,
      uploaded: doc.querySelector('time[datetime]')?.getAttribute('datetime') || '',
      subtitle: tracks.length ? tracks.length + ' 轨' : '',
      mediaKind: 'voice',
      language: 'ja',
      voiceMediaForm: 'audioOnly',
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      description: '',
      chapters: null,
    };
  },
  async videos(value, episodeId) {
    const id = idOf(value);
    const html = await this.page('/' + id + '/');
    const doc = Park.html.parse(html);
    const list = [];
    for (const video of doc.querySelectorAll('video')) {
      const label = String(video.getAttribute('title') || '').trim();
      for (const source of video.querySelectorAll('source')) {
        const url = mediaUrl(source.getAttribute('src'));
        if (!url) continue;
        const ext = (new URL(url).pathname.split('.').pop() || '').toLowerCase();
        // 有的作品给 mp3/m4a 直链，有的给 m3u8 音频流，两种都收。
        if (ext === 'm3u8') {
          list.push({url, format: 'hls', label: label || 'HLS', headers: {Referer: BASE + '/'}});
        } else if (['mp3', 'm4a', 'wav', 'flac'].includes(ext)) {
          list.push({url, format: ext, label: label || '原画', headers: {Referer: BASE + '/'}});
        } else continue;
        break;
      }
    }
    if (!list.length) throw Park.error('UNSUPPORTED', '此作品没有可播放的音轨');
    list[0].preferred = true;
    return list;
  },
});
})();