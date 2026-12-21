(function () {
const CONFIG = {
  "manifest": {
    "key": "hstream",
    "name": "HStream",
    "version": "0.0.2",
    "minAppVersion": "0.1.0",
    "type": "video",
    "category": "anime",
    "color": "#2563EB",
    "description": "HStream 里番视频，支持搜索和原站播放。",
    "homepage": "https://hstream.moe",
    "domains": [
      "hstream.moe"
    ],
    "imageHeaders": {
      "Referer": "https://hstream.moe/"
    },
    "network": {
      "mode": "auto",
      "origin": "https://hstream.moe",
      "vpnHint": true
    },
    "media": {
      "mode": "native",
      "scope": "session",
      "origin": "https://hstream.moe"
    },
    "linkPatterns": [
      "hstream\\.moe/((?:video|watch|hentai|20)[a-zA-Z0-9/_-]+)"
    ],
    "defaultFeed": "latest",
    "feeds": [
      {
        "key": "latest",
        "label": "最新"
      }
    ],
    "language": "en"
  },
  "base": "https://hstream.moe/",
  "latest": "/search?order=recently-uploaded",
  "hot": null,
  "search": "/search?q={q}&page={page}",
  "pageStyle": "query",
  "cardPath": "/hentai/",
  "fullPage": 12,
  "mediaDomains": [
    "hstream.moe"
  ],
  "navigationDomains": [
    "hstream.moe"
  ],
  "frameDomains": []
};
Park.register({
  ...CONFIG.manifest,
  async feed(key, { page }) {
    const path = key === 'hot' && CONFIG.hot ? CONFIG.hot : CONFIG.latest;
    const html = await this.http.text(genericVideoUrl(path, page));
    return genericVideoList(html, page);
  },
  async search({ keyword = '', page = 1 } = {}) {
    const path = CONFIG.search.replace('{q}', encodeURIComponent(keyword)).replace('{page}', String(page));
    const html = await this.http.text(genericVideoUrl(path, page));
    return genericVideoList(html, page);
  },
  async detail(id, preview) {
    const url = genericVideoDetailUrl(id);
    const doc = Park.html.parse(await this.http.text(url));
    const title = Park.html.text(doc.querySelector('h1,.entry-title,.video-title')) || preview?.title || doc.title;
    if (!title) throw Park.error('NOT_FOUND', '影片不存在');
    return {
      id, title,
      cover: preview?.cover || doc.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
      description: doc.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      chapters: null, singleChapterId: '_', url,
      mediaKind: 'video', contentDomain: CONFIG.manifest.category,
    };
  },
  async videos(id) {
    const pageUrl = genericVideoDetailUrl(id);
    const page = await this.http.get(pageUrl, {headers: {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'}});
    this.http.ensureOk(page);
    const html = page.body || '';
    const eid = /id="e_id"[^>]*value="(\d+)"/.exec(html)?.[1] || /name="e_id"[^>]*value="(\d+)"/.exec(html)?.[1];
    if (!eid) throw Park.error('UNSUPPORTED', '未找到剧集编号');
    let jar = await this.cookies.get(pageUrl);
    let xsrf = jar['XSRF-TOKEN'] || jar['xsrf-token'] || '';
    if (!xsrf) {
      jar = await this.cookies.get('https://hstream.moe/');
      xsrf = jar['XSRF-TOKEN'] || jar['xsrf-token'] || '';
    }
    const headers = {
      'X-Requested-With': 'XMLHttpRequest',
      Referer: pageUrl,
      Origin: 'https://hstream.moe',
      Accept: 'application/json',
    };
    if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf);
    const response = await this.http.post('https://hstream.moe/player/api', {
      json: {episode_id: Number(eid)},
      headers,
      timeout: 20000,
    });
    if (!response.ok) throw Park.error('UNSUPPORTED', '播放接口请求失败');
    const data = response.json() || {};
    const stream = String(data.stream_url || '').replace(/^\/+|\/+$/g, '');
    const domains = Array.isArray(data.stream_domains) && data.stream_domains.length
      ? data.stream_domains
      : (Array.isArray(data.asia_stream_domains) ? data.asia_stream_domains : []);
    const out = [];
    for (const domain of domains.slice(0, 4)) {
      const base = String(domain || '').replace(/\/+$/, '');
      if (!base || !stream) continue;
      out.push({
        label: '720P',
        url: base + '/' + stream + '/x264.720p.mp4',
        format: 'mp4',
        headers: {Referer: pageUrl},
      });
    }
    if (!out.length) throw Park.error('UNSUPPORTED', '播放接口未返回视频地址');
    return out;
  },
  async webVideo(id) {
    return {
      url: genericVideoDetailUrl(id),
      navigationDomains: CONFIG.navigationDomains,
      frameDomains: CONFIG.frameDomains,
    };
  },
});

function genericVideoUrl(path, page) {
  let value = path || '/';
  if (value.includes('{page}')) return new URL(value.replace('{page}', String(page)), CONFIG.base).href;
  if (page > 1) {
    if (CONFIG.pageStyle === 'query') value += (value.includes('?') ? '&' : '?') + 'page=' + page;
    else {
      const parts = value.split('?');
      const base = parts[0].replace(/\/$/, '');
      value = `${base}/page/${page}/` + (parts[1] ? `?${parts[1]}` : '');
    }
  }
  return new URL(value, CONFIG.base).href;
}

function genericVideoDetailUrl(id) {
  const url = new URL(String(id).replace(/^\/+/, ''), CONFIG.base);
  if (url.protocol !== 'https:' || url.hostname !== new URL(CONFIG.base).hostname) throw Park.error('NOT_FOUND', '影片不存在');
  return url.href;
}

function genericVideoList(html, page) {
  const doc = Park.html.parse(html);
  const items = [];
  const seen = new Set();
  const containers = [...doc.querySelectorAll('article,.video-item,.video-preview-item,.thumb-block,.post,.item,.episode-item,.group')];
  const links = [];
  for (const container of containers) {
    const link = container.querySelector(CONFIG.cardPath ? `a[href*="${CONFIG.cardPath}"]` : 'a[href]');
    if (link) links.push({ link, container });
  }
  if (!links.length) {
    for (const link of doc.querySelectorAll(CONFIG.cardPath ? `a[href*="${CONFIG.cardPath}"]` : 'a[href]')) {
      if (link.querySelector('img')) links.push({ link, container: link });
    }
  }
  for (const { link, container } of links) {
    let url;
    try { url = new URL(link.getAttribute('href'), CONFIG.base); } catch (_) { continue; }
    if (url.protocol !== 'https:' || url.hostname !== new URL(CONFIG.base).hostname) continue;
    const id = url.pathname.replace(/^\/+|\/+$/g, '');
    if (!id || seen.has(id) || genericVideoSkip(id)) continue;
    const image = container.querySelector('img') || link.querySelector('img');
    const title = image?.getAttribute('alt') || link.getAttribute('title') || Park.html.text(container.querySelector('h1,h2,h3,.title,.entry-title')) || Park.html.text(link);
    if (!title || title.length > 500) continue;
    const cover = genericVideoImage(image);
    seen.add(id);
    items.push({
      id, title: title.replace(/\s+/g, ' ').trim(), cover,
      duration: Park.html.text(container.querySelector('.duration,.time,.video-duration')),
      mediaKind: 'video', contentDomain: CONFIG.manifest.category,
    });
  }
  return { items, page, hasNext: Boolean(doc.querySelector('a.next,.nextpostslink,a[rel="next"],.pagination .next')) || items.length >= CONFIG.fullPage };
}

function genericVideoSkip(id) {
  return /^(?:wp-json|wp-content|wp-admin|category|tag|tags|actor|actors|actress|model|models|page|search|login|register|privacy|dmca|contact|about|terms|2257)(?:\/|$)/i.test(id) ||
    /^(?:album|cosplayer|cosplayers|coser|go|reels|favorites|archives|hidden)(?:\/|$)/i.test(id);
}

function genericVideoImage(image) {
  if (!image) return '';
  let value = image.getAttribute('data-src') || image.getAttribute('data-original') || image.getAttribute('src') || '';
  if ((!value || value.startsWith('data:')) && image.getAttribute('srcset')) value = image.getAttribute('srcset').split(',').pop().trim().split(' ')[0];
  try { return new URL(value, CONFIG.base).href; } catch (_) { return ''; }
}

function genericVideoMedia(html) {
  const urls = new Set();
  const matches = html.match(/https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/gi) || [];
  for (const raw of matches) {
    const url = raw.replace(/&amp;/g, '&');
    try {
      const host = new URL(url).hostname;
      const own = new URL(CONFIG.base).hostname;
      const allowed = host === own || CONFIG.mediaDomains.some(domain => {
        if (domain.startsWith('*.')) return host.endsWith(domain.slice(1)) && host !== domain.slice(2);
        return host === domain || host.endsWith('.' + domain);
      });
      if (allowed) urls.add(url);
    } catch (_) {}
  }
  return [...urls];
}
})();
