/*
 * kanzenin Komik Doujin Baha（kanzenin.info）：印尼文漫画站。
 *
 * 数据走 WordPress REST 接口 /wp-json/wp/v2/posts，不解析站点 HTML，
 * 因此不依赖页面版式，也不会被 Cloudflare 的前端校验挡住。
 * 一个帖子就是一个作品，正文里的 <img> 按出现顺序作为章节页面。
 * 作品语言：印尼文；内容归属：印尼内容。
 *
 * 印尼文漫画站，印尼内容
 */
(function () {
'use strict';

const CONFIG = {
  "key": "kanzenininfo",
  "name": "kanzenin",
  "version": "0.0.2",
  "category": "doujin",
  "color": "#546E7A",
  "language": "id",
  "description": "印尼文漫画站，印尼内容",
  "base": "https://kanzenin.info",
  "domains": [
    "kanzenin.info"
  ],
  "searchHint": "用标题关键词搜索",
  "i18n": {
    "zh": {
      "印尼文漫画站，印尼内容": "印尼文漫画站，按分类浏览与搜索",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "zh-Hant": {
      "印尼文漫画站，印尼内容": "印尼文漫画站，分類瀏覽與搜尋",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ja": {
      "印尼文漫画站，印尼内容": "印尼文漫画サイト、カテゴリ表示と検索に対応",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ko": {
      "印尼文漫画站，印尼内容": "印尼文漫画 사이트, 카테고리 탐색과 검색 지원",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "en": {
      "印尼文漫画站，印尼内容": "印尼文 漫画 site with category browsing and search",
      "用标题关键词搜索": "Search by title keyword",
      "作品编号无效": "Invalid work ID",
      "站点返回的数据无效": "The site returned invalid data",
      "未知列表": "Unknown list",
      "此作品没有可读的图片": "No readable images for this work",
      "标签": "Tags"
    },
    "es": {
      "印尼文漫画站，印尼内容": "Sitio de 漫画 en 印尼文, con navegación por categorías y búsqueda",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ru": {
      "印尼文漫画站，印尼内容": "Сайт 漫画 (印尼文), категории и поиск",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    },
    "ar": {
      "印尼文漫画站，印尼内容": "موقع 漫画 بلغة 印尼文، تصفح حسب الفئة والبحث",
      "用标题关键词搜索": "用标题关键词搜索",
      "作品编号无效": "作品编号无效",
      "站点返回的数据无效": "站点返回的数据无效",
      "未知列表": "未知列表",
      "此作品没有可读的图片": "此作品没有可读的图片",
      "标签": "标签"
    }
  }
};
const BASE = CONFIG.base;
const API = BASE + '/wp-json/wp/v2';
const LANGUAGE_LABELS = {
  zh: '中文', 'zh-Hant': '中文', 'zh-Hans': '中文', ja: '日文', en: '英文', ko: '韩文',
  es: '西文', fr: '法文', pt: '葡文', th: '泰文', vi: '越文', id: '印尼文',
  ar: '阿拉伯文', hi: '印地文', ru: '俄文', uk: '乌克兰文', it: '意大利文', de: '德文',
};
const LANGUAGE_LABEL = LANGUAGE_LABELS[CONFIG.language] || '英文';
// 漫画类站点在卡片和详情上标注作品语言，区分中文与外文漫画。
const COMIC_LANGUAGE = CONFIG.category === 'doujin' || CONFIG.category === 'illustration';
// 每页条数默认 20，和官方 WordPress 插件一致。
// 取 WP 上限 100 时单站一次要下载数 MB 到十几 MB，集体搜索时会把出口带宽打满，
// 其他站点的封面和预览就一直转圈。少数站点上限更低时用 CONFIG.perPage 单独调。
const PER_PAGE = CONFIG.perPage || 20;
// 只取渲染作品卡片需要的字段，去掉 author/categories/tags 等无关数据。
const FIELDS = 'id,title,link,date,excerpt,content';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
// 部分站点的 WAF 要求图片请求也带 Accept，缺了会返回 403。
// 走图片代理时不带 Referer（代理站会拒绝带 Referer 的请求）。
const PAGE_HEADERS = {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'};
const IMAGE_HEADERS = CONFIG.proxyHosts && CONFIG.proxyHosts.length
  ? {Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}
  : PAGE_HEADERS;

function idOf(value) {
  const id = String(value == null ? '' : value);
  if (!/^[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

// 图片来自站点自身或 CDN，只校验公网 HTTPS。
// 部分站点正文里写的是 http 图片地址，站点本身支持 https，升级后再校验。
// 个别图片主机在部分出口不可达时，按站点配置经公共图片代理转发（verify 与真机同样适用）。
function imageUrl(value, base) {
  try {
    const url = new URL(String(value || '').trim(), base);
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    const host = url.hostname.toLowerCase();
    const proxyHosts = Array.isArray(CONFIG.proxyHosts) ? CONFIG.proxyHosts.map(item => String(item).toLowerCase()) : [];
    if (proxyHosts.includes(host)) {
      const proxy = `https://images.weserv.nl/?url=${encodeURIComponent(url.href)}`;
      return Park.url.parse(proxy, 'https://images.weserv.nl/', [new URL(proxy).hostname])?.href || '';
    }
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const stripTags = value => Park.html.unescape(String(value || '').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();

// WP 的 title/description 是 HTML 片段，需要去掉标签和实体。
function titleOf(post) {
  return stripTags(post?.title?.rendered || post?.title || '');
}

function imagesOf(post) {
  const content = String(post?.content?.rendered || '');
  const out = [], seen = new Set();
  // 图片可能写在 src、data-src、data-lazy-src 或 srcset 里，逐个属性检查。
  const ATTRS = ['src', 'data-src', 'data-lazy-src', 'data-original', 'srcset', 'data-srcset'];
  for (const match of content.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    // 插入视频播放器时常用一张 splash 占位图，尺寸和真实内容图完全不同，跳过。
    if (/\bclass="[^"]*\b(?:fp-splash|video-splash|splash-image)\b/i.test(tag)) continue;
    let candidate = '';
    // 属性值可能用单引号或双引号，两种都要认。
    for (const attr of ATTRS) {
      const found = new RegExp('\\b' + attr + '=["\']([^"\']+)["\']', 'i').exec(tag);
      if (!found) continue;
      const raw = found[1].trim();
      // srcset 形如 "url1 320w, url2 640w"，取最后一个（通常最大）。
      const value = attr.includes('srcset')
        ? raw.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop()
        : raw;
      if (value) { candidate = value; break; }
    }
    const url = imageUrl(candidate, BASE);
    if (!url || seen.has(url)) continue;
    // 过滤主题图标、emoji、头像、占位图等非内容图。
    if (/\/(?:emoji|avatar|icon|logo|spinner|blank|placeholder)\./i.test(url)) continue;
    if (/\/wp-(?:includes|admin)\//i.test(url)) continue;
    if (/\.svg(?:$|\?)/i.test(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

function itemOf(post) {
  if (!post || !Number.isSafeInteger(post.id)) throw Park.error('PARSE', '站点返回的数据无效');
  const title = titleOf(post);
  if (!title) return null;
  const images = imagesOf(post);
  // 没有图片的帖子不是图集，跳过。
  if (!images.length) return null;
  return {
    id: String(post.id),
    title,
    cover: images[0],
    // 原站部分图片文件可能已缺失，其余图片作为封面候选。
    coverImages: images.slice(1, 4),
    url: String(post.link || BASE),
    coverAspect: null,
    uploaded: String(post.date || ''),
    subtitle: stripTags(post.excerpt?.rendered || '').slice(0, 120),
    mediaKind: 'comic',
    ...(COMIC_LANGUAGE ? {language: LANGUAGE_LABEL, badge: LANGUAGE_LABEL} : {}),
    pages: images.length,
    tags: [],
    authors: [],
  };
}

Park.register({
  i18n: CONFIG.i18n,
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'comic', category: CONFIG.category, language: CONFIG.language || 'en', color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  // 部分站点的 WAF 要求图片请求也带 Accept，缺了会返回 403。
  // 走图片代理时不带 Referer（代理站会拒绝带 Referer 的请求）。
  imageHeaders: IMAGE_HEADERS,
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async api(path, params) {
    // 运行时只补 Accept-Encoding，不补 Accept；个别站点的 WAF 缺这个头直接返回 403。
    const data = await this.http.json(API + path, {
      params,
      timeout: 20000,
      headers: {Accept: 'application/json'},
    });
    if (!Array.isArray(data)) throw Park.error('PARSE', '站点返回的数据无效');
    return data;
  },
  async listing(params, page) {
    let current = pageOf(page);
    // 图集帖在混合内容站点里占比可能很低（整页 20 条无图很常见），
    // 空页继续往后翻；每页只有约 0.4–2 MB，翻 6 页仍比原来一次取 100 条轻。
    for (let tries = 0; tries < 6; tries += 1) {
      const rows = await this.api('/posts', {...params, per_page: PER_PAGE, _fields: FIELDS, page: current});
      const items = [];
      for (const post of rows) {
        const row = itemOf(post);
        if (row) items.push(row);
      }
      const hasNext = rows.length >= PER_PAGE;
      // 整页帖子都不含图片时继续往后翻，避免列表出现空页。
      if (items.length || !hasNext) return {items, page: current, hasNext};
      current += 1;
    }
    // 列表不逐条探测图片，封面缺失由详情页补正。
    return {items: [], page: current, hasNext: false};
  },
  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing({orderby: 'date', order: 'desc'}, req.page);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    return this.listing({search: keyword.slice(0, 100), orderby: 'relevance'}, req.page);
  },
  async detail(value) {
    const id = idOf(value);
    const post = await this.http.json(API + '/posts/' + id, {
      timeout: 30000,
      headers: {Accept: 'application/json'},
    });
    if (!post || String(post.id) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const row = itemOf(post);
    if (!row) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    const tags = [];
    for (const term of post._embedded?.['wp:term'] || []) {
      for (const entry of term || []) {
        if (entry && typeof entry.name === 'string' && entry.name.trim()) {
          tags.push({name: entry.name.trim(), keyword: entry.name.trim()});
        }
      }
    }
    return {
      ...row,
      description: stripTags(post.content?.rendered || '').slice(0, 4000),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      chapters: null,
    };
  },
  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const id = idOf(value);
    const post = await this.http.json(API + '/posts/' + id, {
      timeout: 30000,
      headers: {Accept: 'application/json'},
    });
    if (!post || String(post.id) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const images = imagesOf(post);
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: IMAGE_HEADERS}))};
  },
});
})();
