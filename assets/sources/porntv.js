/*
 * PornTV（porntv.com）：英文成人视频聚合站。
 *
 * 列表   /new（第 2 页起 /new?page=N），卡片 .card[data-public-id] 含目标外链 /out/?l=...
 * 搜索   /search/a/{q}?page={page}
 * 播放   解码跳转目标页的直链 MP4/M3U8，或回退网页播放
 * 作品语言：英文；内容归属：欧美内容。
 */
(function () {
'use strict';

const BASE = 'https://www.porntv.com';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

function b64DecodeUrl(href) {
  const m = /aHR0c[A-Za-z0-9+/=_-]+/.exec(String(href || ''));
  if (!m) return '';
  let b64 = m[0].replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  try {
    const raw = atob(b64);
    const u = /^https?:\/\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+/.exec(raw);
    return u ? u[0].replace(/^http:/i, 'https:') : '';
  } catch (_) { return ''; }
}

function imageUrl(value) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:/i.test(raw)) return '';
    const u = new URL(raw, BASE + '/');
    if (u.protocol === 'http:') u.protocol = 'https:';
    if (u.protocol !== 'https:' || u.port || u.username || u.password) return '';
    return u.href;
  } catch (_) { return ''; }
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const card of doc.querySelectorAll('.card[data-public-id]')) {
    const pid = card.getAttribute('data-public-id') || '';
    const link = card.querySelector('a.item-link[href], a[href*="/out/"]');
    if (!pid || !link) continue;
    const targetUrl = b64DecodeUrl(link.getAttribute('href'));
    if (!targetUrl || seen.has(pid)) continue;
    const img = card.querySelector('img');
    const title = (link.getAttribute('title') || img?.getAttribute('alt') || text(card.querySelector('h3')) || '').trim();
    const cover = imageUrl(img?.getAttribute('data-src') || img?.getAttribute('src') || '');
    if (!title || !cover) continue;
    const dur = text(card.querySelector('.badge'));
    const id = pid + '|' + btoa(unescape(encodeURIComponent(targetUrl))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    seen.add(pid);
    items.push({
      id,
      title: title.slice(0, 200),
      cover,
      url: targetUrl,
      duration: /^\d+:\d{2}(?::\d{2})?$/.test(dur) ? dur : '',
      coverAspect: 16 / 9,
      mediaKind: 'video',
      contentDomain: 'adult',
    });
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '视频列表解析失败');
  return items;
}

function targetFromId(id) {
  const parts = String(id || '').split('|');
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]{4,32}$/.test(parts[0])) {
    throw Park.error('NOT_FOUND', '影片不存在');
  }
  let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  try {
    const url = decodeURIComponent(escape(atob(b64)));
    const u = new URL(url);
    if (u.protocol !== 'https:') throw new Error('bad');
    return u.href;
  } catch (_) { throw Park.error('NOT_FOUND', '影片不存在'); }
}

Park.register({
  key: 'porntv',
  name: 'PornTV',
  version: '0.0.3',
  minAppVersion: '0.13.6',
  type: 'video',
  category: 'adult',
      language: 'en',
  color: '#EA580C',
  description: 'PornTV 视频浏览、搜索与播放',
  homepage: BASE + '/',
  domains: ['porntv.com', 'ttcache.com'],
  imageHeaders: {Referer: BASE + '/'},
  network: {mode: 'auto', origin: BASE, vpnHint: true},
  media: {mode: 'native', scope: 'session', origin: BASE},
  defaultFeed: 'latest',
  feeds: [
    {key: 'latest', label: '最新'},
    {key: 'popular', label: '热门'},
  ],

  async feed(key, {page = 1} = {}) {
    const p = pageOf(page);
    const base = key === 'popular' ? '/popular' : '/new';
    const path = p > 1 ? base + '?page=' + p : base;
    const html = await this.http.text(BASE + path, {headers: PAGE_HEADERS});
    const items = parseList(html);
    return {items, page: p, hasNext: items.length >= 20};
  },

  async search({keyword = '', page = 1} = {}) {
    const q = String(keyword || '').trim();
    if (!q) return {items: [], page: 1, hasNext: false};
    const p = pageOf(page);
    const path = '/search/a/' + encodeURIComponent(q.slice(0, 80)) + (p > 1 ? '?page=' + p : '');
    const html = await this.http.text(BASE + path, {headers: PAGE_HEADERS});
    const items = parseList(html, true);
    return {items, page: p, hasNext: items.length >= 20};
  },

  async detail(id, preview) {
    const targetUrl = targetFromId(id);
    const title = preview?.title || 'PornTV Video';
    const cover = preview?.cover || '';
    return {
      id,
      title,
      cover,
      url: targetUrl,
      description: '',
      chapters: null,
      singleChapterId: '_',
      mediaKind: 'video',
      contentDomain: 'adult',
    };
  },

  async videos(id) {
    const targetUrl = targetFromId(id);
    const res = await this.http.get(targetUrl, {timeout: 25000, headers: PAGE_HEADERS}).catch(() => null);
    const html = String(res?.body || '').replace(/\\\//g, '/').replace(/\\u0026/g, '&');
    const urls = [], seen = new Set();
    for (const m of html.matchAll(/https?:\/\/[^\s"'<>\\]+?\.(?:mp4|m3u8)(?:\?[^\s"'<>\\]*)?/gi)) {
      const u = m[0].replace(/&amp;/g, '&').replace(/^http:/i, 'https:');
      if (/preview/i.test(u) || seen.has(u)) continue;
      seen.add(u);
      urls.push({
        label: /\.m3u8/i.test(u) ? 'HLS' : '原画',
        url: u,
        format: /\.m3u8/i.test(u) ? 'hls' : 'mp4',
        headers: {Referer: targetUrl},
      });
    }
    if (!urls.length) throw Park.error('UNSUPPORTED', '未找到可解析的视频直链');
    urls[0].preferred = true;
    return urls;
  },
});
})();
