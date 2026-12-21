/*
 * Bad.news（bad.news）：中文成人视频聚合站。
 *
 * 列表   / 与 /page-N，卡片 .twi[data-tid]，视频首帧/封面在 video[poster]
 * 详情   /t/<id>，主视频在 meta og:video 与首个 video[data-source]
 * 搜索   /search/q-<关键词>/type-porn/
 * 作品语言：中文；内容归属：中国内容。
 */
(function () {
'use strict';

const BASE = 'https://bad.news';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
const CARD_CACHE = new Map();

function rememberCard(item) {
  if (!item || !item.id) return;
  CARD_CACHE.set(item.id, item);
  while (CARD_CACHE.size > 300) CARD_CACHE.delete(CARD_CACHE.keys().next().value);
}

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^\d{1,15}$/.test(id)) throw Park.error('NOT_FOUND', '视频编号无效');
  return id;
}

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

function absolute(value) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:|^javascript:/i.test(raw)) return '';
    const url = new URL(raw, BASE + '/');
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return url.href;
  } catch (_) { return ''; }
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const card of doc.querySelectorAll('.twi')) {
    const tid = card.getAttribute('data-tid') || card.getAttribute('data-id') || '';
    if (!/^\d{1,15}$/.test(tid) || seen.has(tid)) continue;
    const link = card.querySelector('h3 a.nm, h3 a[href*="/t/"], a[href*="/t/' + tid + '"]');
    let title = text(link);
    if (!title) {
      const v = card.querySelector('video[poster]');
      title = v?.getAttribute('title') || '';
    }
    if (!title) continue;
    const video = card.querySelector('video[poster]');
    let cover = absolute(video?.getAttribute('poster') || video?.getAttribute('data-poster'));
    if (!cover) {
      for (const img of card.querySelectorAll('img')) {
        const raw = img.getAttribute('data-original') || img.getAttribute('data-src') || img.getAttribute('src') || '';
        if (!raw || /lightbox-blank|default_avatar|avatar|logo/i.test(raw)) continue;
        cover = absolute(raw);
        if (cover) break;
      }
    }
    if (!cover) continue;
    const videoUrls = [];
    for (const candidate of [video?.getAttribute('data-source'), card.querySelector('video[data-source]')?.getAttribute('data-source')]) {
      const u = absolute(candidate);
      if (u && !videoUrls.includes(u)) videoUrls.push(u);
    }
    const tags = [];
    for (const a of card.querySelectorAll('a[href*="/tag/"]')) {
      const name = text(a);
      if (name && name.length <= 30 && !tags.some(t => t.name === name)) tags.push({name, keyword: name});
    }
    seen.add(tid);
    const work = {
      id: tid,
      title: title.slice(0, 200),
      cover,
      url: BASE + '/t/' + tid,
      coverAspect: 16 / 16,
      uploaded: '',
      subtitle: '',
      mediaKind: 'video',
      tags,
      authors: [],
    };
    rememberCard({ ...work, videoUrls });
    items.push(work);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return items;
}

async function page(path) {
  const response = await this.http.get(BASE + path, {timeout: 30000, mode: 'browser', headers: PAGE_HEADERS});
  this.http.ensureOk(response);
  return response.body;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '中文视频站，中国内容': '中文視頻站，中國內容，支援最新列表與搜尋',
      '用标题关键词搜索': '用標題關鍵詞搜尋',
      '视频编号无效': '視頻編號無效',
      '视频列表解析失败': '視頻列表解析失敗',
      '视频页面解析失败': '視頻頁面解析失敗',
      '此视频没有可用的媒体地址': '此視頻沒有可用的媒體位址',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    en: {
      '中文视频站，中国内容': 'Chinese video site, Chinese content, with latest list and search',
      '用标题关键词搜索': 'Search by title keyword',
      '视频编号无效': 'Invalid video ID',
      '视频列表解析失败': 'Failed to parse the video list',
      '视频页面解析失败': 'Failed to parse the video page',
      '此视频没有可用的媒体地址': 'No playable media for this video',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
  },
  key: 'badnews',
  name: 'Bad.news',
  version: '0.0.2',
  minAppVersion: '0.13.6',
  type: 'video',
  category: 'adult',
  language: 'zh',
  color: '#111827',
  homepage: BASE + '/',
  description: '中文视频站，中国内容',
  domains: ['bad.news', 'pbs.twimg.com', 'video.twimg.com', 'img.lvv2.com'],
  network: {mode: 'auto', vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  imageHeaders: {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'},
  linkPatterns: ['bad\\.news/t/(\\d+)'],
  idPattern: '^(\\d{1,15})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: '用标题关键词搜索',
  browseLayout: 'grid',

  async listing(pageNo) {
    const current = pageOf(pageNo);
    const path = current > 1 ? '/page-' + current : '/';
    const html = await page.call(this, path);
    const items = parseList(html);
    const doc = Park.html.parse(html);
    const hasNext = !!doc.querySelector('a[href*="/page-' + (current + 1) + '"]');
    return {items, page: current, hasNext};
  },

  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing(req.page);
  },

  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const current = pageOf(req.page);
    const path = '/search/q-' + encodeURIComponent(keyword.slice(0, 80)) + '/type-porn/';
    const html = await page.call(this, path);
    return {items: parseList(html, true), page: current, hasNext: false};
  },

  async detail(value, preview) {
    const id = idOf(value);
    const cached = CARD_CACHE.get(id);
    if (cached) {
      return {
        id,
        title: cached.title,
        cover: cached.cover,
        url: cached.url,
        coverAspect: 16 / 16,
        uploaded: '',
        subtitle: '',
        mediaKind: 'video',
        description: '',
        tags: cached.tags?.length ? [{namespace: 'tags', label: '标签', tags: cached.tags}] : [],
        authors: [],
        chapters: null,
        singleChapterId: '_',
      };
    }
    const html = await page.call(this, '/t/' + id);
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector('h1, h3 a.nm, meta[property="og:title"]')) || preview?.title || text(doc.querySelector('title'));
    if (!title) throw Park.error('PARSE', '视频页面解析失败');
    const cover = absolute(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'))
      || absolute(doc.querySelector('video[poster]')?.getAttribute('poster')) || preview?.cover || '';
    const tags = [], seen = new Set();
    for (const a of doc.querySelectorAll('a[href*="/tag/"]')) {
      const name = text(a);
      if (!name || name.length > 30 || seen.has(name)) continue;
      seen.add(name);
      tags.push({name, keyword: name});
    }
    return {
      id,
      title: title.slice(0, 200),
      cover,
      url: BASE + '/t/' + id,
      coverAspect: 16 / 16,
      uploaded: '',
      subtitle: '',
      mediaKind: 'video',
      description: String(doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || '').trim(),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      chapters: null,
      singleChapterId: '_',
    };
  },

  async videos(value) {
    const id = idOf(value);
    const cached = CARD_CACHE.get(id);
    if (cached && cached.videoUrls && cached.videoUrls.length) {
      return cached.videoUrls.map((url, idx) => ({
        url,
        label: idx === 0 ? '原画' : '备用',
        format: /\.m3u8(?:\?|$)/i.test(url) ? 'hls' : 'mp4',
        headers: {Referer: BASE + '/t/' + id},
        preferred: idx === 0,
      }));
    }
    const html = await page.call(this, '/t/' + id);
    const doc = Park.html.parse(html);
    const urls = [], seen = new Set();
    const add = (raw, label) => {
      const url = absolute(raw);
      if (!url || seen.has(url)) return;
      seen.add(url);
      urls.push({url, label, format: /\.m3u8(?:\?|$)/i.test(url) ? 'hls' : 'mp4', headers: {Referer: BASE + '/t/' + id}});
    };
    add(doc.querySelector('meta[property="og:video:secure_url"], meta[property="og:video"]')?.getAttribute('content'), '原画');
    const mainVideo = doc.querySelector('video[data-source], video.my-videos[data-source]');
    if (mainVideo) add(mainVideo.getAttribute('data-source'), 'HLS');
    for (const v of doc.querySelectorAll('video[data-source]')) add(v.getAttribute('data-source'), 'HLS');
    if (!urls.length) throw Park.error('UNSUPPORTED', '此视频没有可用的媒体地址');
    urls[0].preferred = true;
    return urls;
  },
});
})();
