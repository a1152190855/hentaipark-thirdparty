/*
 * JAVFC2 (javfc2.com)
 * - 无 Cloudflare 挑战，直接请求 HTML 解析。
 * - 列表：/en/latest（第 2 页起 /en/p/{page}），卡片 a[href*="/watch/"]，封面来自 img srcset/src。
 * - 搜索：/en/search?q={q}&page={page}。
 * - 详情：/en/watch/{slug}.html，播放地址直接写在 JSON-LD contentUrl 的 MP4 上（跳转至 CDN 签名流）。
 */
(function () {
  'use strict';

  const ORIGIN = 'https://javfc2.com';
  const DOMAINS = ['javfc2.com', 'javfc2.xyz'];
  const CACHE_TTL = 60000;
  const SLUG = '[A-Za-z0-9_.-]{2,120}';
  const cache = new Map();

  function siteUrl(value, base = ORIGIN + '/') {
    return Park.url.parse(value, base, DOMAINS);
  }

  function publicUrl(value, base = ORIGIN + '/') {
    try {
      const raw = String(value == null ? '' : value).trim();
      if (!raw || raw.startsWith('data:')) return '';
      const u = new URL(raw, base);
      const parsed = Park.url.parse(u.href, u.href, [u.hostname]);
      return parsed ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function text(node) {
    return node ? Park.html.text(node).replace(/\s+/g, ' ').trim() : '';
  }

  function pageNumber(value) {
    const n = Math.floor(Number(value));
    return Number.isFinite(n) && n > 0 ? n : 1;
  }

  function slugOf(value, base) {
    let path = String(value || '');
    try { path = new URL(path, base).pathname; } catch (_) {}
    const m = new RegExp('^/(?:en/)?watch/(' + SLUG + ')\\.html$').exec(path);
    return m ? m[1] : '';
  }

  function coverFromImg(img, base) {
    if (!img) return '';
    const src = img.getAttribute('data-src') || img.getAttribute('src') || '';
    if (src && !src.startsWith('data:')) return publicUrl(src, base);
    const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
    if (!srcset) return '';
    const last = srcset.split(',').map(p => p.trim().split(/\s+/)[0]).filter(Boolean).pop() || '';
    return publicUrl(last.replace(/\?.*$/, ''), base);
  }

  function itemsOf(doc, base) {
    const items = [];
    const seen = new Set();
    for (const link of doc.querySelectorAll('a[href*="/watch/"]')) {
      const id = slugOf(link.getAttribute('href'), base);
      if (!id || seen.has(id)) continue;
      const card = link.closest('article, .catalog-poster-card, .home-hero-slide') || link;
      const img = card.querySelector('img');
      const rawTitle = (img ? (img.getAttribute('alt') || '') : '').replace(/^Cover\s+/i, '').trim()
        || (link.getAttribute('title') || '').replace(/^Save\s+|\s+to watch later$/gi, '').trim()
        || text(link.querySelector('h2, h3, .title')) || text(link) || id;
      const cover = coverFromImg(img, base);
      if (!cover) continue;
      seen.add(id);
      items.push({
        id,
        title: rawTitle,
        cover,
        coverAspect: 0.707,
        mediaKind: 'video',
        category: 'jav',
      });
    }
    return items;
  }

  async function fetchPage(source, url) {
    return source.http.text(url, { headers: { Referer: ORIGIN + '/' } });
  }

  function mediaOf(html, base) {
    const urls = [];
    const seen = new Set();
    const cleaned = String(html || '').replace(/\\\//g, '/').replace(/\\u002[fF]/g, '/').replace(/\\u003[aA]/g, ':');
    const re = /https?:\/\/[^"'\s<>\\]+?\.(?:mp4|m3u8)(?:\?[^"'\s<>\\]*)?/gi;
    let match;
    while ((match = re.exec(cleaned))) {
      const url = publicUrl(match[0], base);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      urls.push(url);
    }
    return urls;
  }

  async function loadWatch(source, id) {
    const key = String(id == null ? '' : id).trim();
    if (!new RegExp('^' + SLUG + '$').test(key)) throw Park.error('NOT_FOUND', '作品编号无效');
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL) return hit.value;

    const target = siteUrl('/en/watch/' + key + '.html');
    if (!target) throw Park.error('NOT_FOUND', '作品编号无效');
    const html = await fetchPage(source, target.href);
    const doc = Park.html.parse(html);
    const media = mediaOf(html, target.href);
    const tags = [], tagSeen = new Set();
    for (const anchor of doc.querySelectorAll('a[href*="/genre/"]')) {
      const name = text(anchor);
      if (!name || tagSeen.has(name)) continue;
      tagSeen.add(name);
      tags.push({ name, keyword: name });
    }
    const og = doc.querySelector('meta[property="og:image"]');
    const title = text(doc.querySelector('h1'))
      || text((doc.querySelector('meta[property="og:title"]') || { getAttribute: () => '' }).getAttribute('content')).replace(/\s*\|\s*JAVFC2.*$/i, '')
      || key;
    const value = {
      title,
      cover: og ? publicUrl(og.getAttribute('content'), target.href) : '',
      media,
      tags,
      url: target.href,
    };
    cache.set(key, { at: Date.now(), value });
    return value;
  }

  Park.register({
    key: 'javfc2',
    name: 'JAVFC2',
    version: '0.0.7',
    minAppVersion: '0.14.0',
    type: 'video',
    category: 'jav',
      language: 'en',
    color: '#D50000',
    description: 'JAV FC2 视频，最新与搜索，原生 MP4 播放',
    homepage: ORIGIN + '/en',
    domains: DOMAINS,
    network: { mode: 'native', vpnHint: true },
    media: { mode: 'native', scope: 'session', origin: ORIGIN },
    imageHeaders: { Referer: ORIGIN + '/' },
    browseLayout: 'grid',
    defaultFeed: 'latest',
    feeds: [
      { key: 'latest', label: '最新' },
    ],
    linkPatterns: ['javfc2\\.(?:com|xyz)/(?:en/)?watch/(' + SLUG + ')\\.html'],
    idPattern: '^(' + SLUG + ')$',
    i18n: {
      en: {
        '最新': 'Newest',
        '标签': 'Tags',
        '作品编号无效': 'Invalid work id',
        '内容不存在': 'Not found',
        '没有可播放的地址': 'No playable source',
        '请输入关键词': 'Enter a keyword',
        '加载失败': 'Failed to load',
      },
      'zh-Hant': {
        '最新': '最新',
        '标签': '標籤',
        '作品编号无效': '作品編號無效',
        '内容不存在': '內容不存在',
        '没有可播放的地址': '沒有可播放的位址',
        '请输入关键词': '請輸入關鍵詞',
        '加载失败': '載入失敗',
      },
    },

    async feed(key, request = {}) {
      if (key !== 'latest') throw Park.error('UNSUPPORTED', '作品编号无效');
      const pageNo = pageNumber(request.page);
      const path = pageNo > 1 ? '/en/p/' + pageNo : '/en/latest';
      const target = siteUrl(path);
      if (!target) throw Park.error('CONFIG', '内容不存在');
      const html = await fetchPage(this, target.href);
      const items = itemsOf(Park.html.parse(html), target.href);
      return { items, page: pageNo, hasNext: items.length > 0 };
    },

    async search(request = {}) {
      const pageNo = pageNumber(request.page);
      const keyword = String(request.keyword == null ? '' : request.keyword).trim();
      if (!keyword) return { items: [], page: 1, hasNext: false };
      const target = siteUrl('/en/search?q=' + encodeURIComponent(keyword) + (pageNo > 1 ? '&page=' + pageNo : ''));
      if (!target) throw Park.error('CONFIG', '内容不存在');
      const html = await fetchPage(this, target.href);
      const items = itemsOf(Park.html.parse(html), target.href);
      return { items, page: pageNo, hasNext: items.length >= 20 };
    },

    async detail(id) {
      const watch = await loadWatch(this, id);
      return {
        id: String(id).trim(),
        title: watch.title,
        cover: watch.cover,
        coverAspect: 0.707,
        url: watch.url,
        mediaKind: 'video',
        category: 'jav',
        description: '',
        tags: watch.tags.length ? [{ namespace: 'genre', label: '标签', tags: watch.tags }] : [],
        chapters: null,
        singleChapterId: 'main',
      };
    },

    async videos(id) {
      const watch = await loadWatch(this, id);
      if (!watch.media.length) throw Park.error('UNSUPPORTED', '没有可播放的地址');
      return watch.media.map((url, index) => ({
        url,
        quality: index === 0 ? 1080 : 720,
        label: index === 0 ? '原画' : ('线路 ' + (index + 1)),
        format: url.includes('.m3u8') ? 'hls' : 'mp4',
        preferred: index === 0,
        headers: { Referer: watch.url },
      }));
    },

    resolveContentLink(value) {
      const raw = String(value == null ? '' : value).trim();
      const match = new RegExp('javfc2\\.(?:com|xyz)/(?:en/)?watch/(' + SLUG + ')\\.html').exec(raw) ||
        new RegExp('^(' + SLUG + ')$').exec(raw);
      return match ? { type: 'work', id: match[1] } : null;
    },
  });
})();
