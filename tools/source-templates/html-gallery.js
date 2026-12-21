/*
 * 通用 HTML 图集/漫画站模板。
 *
 * 这个文件不是可直接安装的插件，而是 tools/build_html_new_sources.mjs 的输入模板。
 * 生成时把下面的 CONFIG 占位符替换成实际站点配置，产出一个独立的 <key>.js。
 *
 * 与 WordPress 模板的区别：这里解析站点自身的 HTML，不依赖 REST 接口。
 * 每个站点通过 CONFIG 提供选择器与路径，模板负责通用逻辑：
 *   列表   CONFIG.listPath + 页码参数（第一页可用 CONFIG.listFirst 覆盖）
 *   卡片   CONFIG.itemSelector 命中的容器，取里面的详情链接与封面
 *   详情   CONFIG.detailPath，按 CONFIG.chapterSelector 收集章节；章节懒加载时请求 ajax/chapters/
 *   章节   每一章是一组图片，按 CONFIG.imageSelector 顺序取
 *
 * 站点类型说明：
 *   - category: 'doujin'   同人漫画（多为日/韩/英译作品）
 *   - category: 'gallery'  写真图集
 *   - language              站点内容语言，用于应用内筛选与描述标注
 */
(function () {
'use strict';

const CONFIG = __CONFIG__;
const BASE = CONFIG.base;
const LANGUAGE_LABELS = {
  zh: '中文', 'zh-Hant': '中文', 'zh-Hans': '中文', ja: '日文', en: '英文', ko: '韩文',
  es: '西文', fr: '法文', pt: '葡文', th: '泰文', vi: '越文', id: '印尼文',
  ar: '阿拉伯文', hi: '印地文', ru: '俄文', uk: '乌克兰文', it: '意大利文', de: '德文',
};
const LANGUAGE_LABEL = LANGUAGE_LABELS[CONFIG.language] || '英文';
// 漫画类站点在卡片和详情上标注作品语言，区分中文与外文漫画。
const COMIC_LANGUAGE = CONFIG.category === 'doujin' || CONFIG.category === 'illustration';
const PAGE_HEADERS = {Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!id) throw Park.error('NOT_FOUND', '作品编号无效');
  if (CONFIG.idPattern) {
    if (!new RegExp(CONFIG.idPattern).test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  } else if (!/^\/[A-Za-z0-9._~!$&'()*+,;=:@%/-]{1,300}$/.test(id) || id.includes('..')) {
    // id 是完整站内路径，如 /manga/xxx/。
    throw Park.error('NOT_FOUND', '作品编号无效');
  }
  return id;
}

// 只接受公网 HTTPS；CDN 会更换主机，不按图片主机名过滤。
// 部分站点正文里写的是 http 图片地址，站点支持 https，先升级再校验。
function imageUrl(value, base) {
  try {
    const raw = String(value || '').trim();
    if (!raw || /^data:|^javascript:/i.test(raw)) return '';
    const url = new URL(raw, base);
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    const map = CONFIG.imageHostMap || {};
    if (map[url.hostname.toLowerCase()]) url.hostname = map[url.hostname.toLowerCase()];
    return Park.url.parse(url.href, base, [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function text(node) {
  return Park.html.unescape(String(node?.textContent || '')).replace(/\s+/g, ' ').trim();
}

// 过滤站点图标、头像、占位图与懒加载占位图。
function isPlaceholder(url) {
  return /\/(?:emoji|avatar|icon|logo|spinner|blank|placeholder|banner|ads?|loading|new|search-loading|dflazy|thumbnail)\.(?:gif|png|jpe?g|webp|svg)(?:\?|$)/i.test(url)
    || /\/static\/(?:thumbnail|logo|icon)[^/]*\.(?:gif|png|jpe?g|webp|svg)(?:\?|$)/i.test(url)
    || /(?:^|\/)(?:logo|avatar|icon)[^/]*\.(?:png|jpe?g|webp|svg)(?:\?|$)/i.test(url);
}

// 从单个 img 取地址：懒加载属性优先，其次 srcset，最后 src。
function imageOf(img) {
  if (!img) return '';
  const lazy = img.getAttribute('data-src') || img.getAttribute('data-original')
    || img.getAttribute('data-lazy-src') || img.getAttribute('data-cfsrc')
    || img.getAttribute('data-echo') || img.getAttribute('data-url') || '';
  const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
  let candidate = lazy;
  if (!candidate && srcset) {
    candidate = srcset.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop() || '';
  }
  if (!candidate) candidate = img.getAttribute('src') || '';
  const url = imageUrl(candidate, BASE);
  if (!url || isPlaceholder(url) || /\.svg(?:$|\?)/i.test(url)) return '';
  return url;
}

// 懒加载封面：容器里第一个可用图片。
function coverOf(scope) {
  if (!scope) return '';
  if (scope.tagName && scope.tagName.toUpperCase() === 'IMG') return imageOf(scope);
  for (const img of scope.querySelectorAll('img')) {
    const url = imageOf(img);
    if (url) return url;
  }
  return '';
}

// 详情链接：优先 CONFIG.detailSelector，其次容器里第一个指向内容的 a[href]。
// 容器自身就是 a 标签时（如 <a class="card" href>），直接取容器的 href。
function linkOf(scope) {
  const sel = CONFIG.detailSelector || 'a[href]';
  const link = scope.matches?.('a[href]') ? scope : scope.querySelector(sel) || scope.querySelector('a[href]');
  if (!link) return '';
  const href = link.getAttribute('href') || '';
  if (!href || href.startsWith('#') || /^(javascript|mailto):/i.test(href)) return '';
  try {
    const url = new URL(href, BASE);
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    const self = new URL(BASE).hostname.toLowerCase();
    if (host !== self && host !== self.replace(/^www\./, '') && !host.endsWith('.' + self.replace(/^www\./, ''))) return '';
    return url.pathname + (url.search || '');
  } catch (_) { return ''; }
}

function itemOf(scope) {
  const path = linkOf(scope);
  if (!path) return null;
  const title = text(scope.querySelector(CONFIG.titleSelector || '.title, .name, h2, h3, h4'));
  if (!title) return null;
  const cover = coverOf(scope);
  if (!cover) return null;
  // 作品 id 用完整站内路径：详情页直接按 id 取页面，不丢 /manga/ 这类前缀。
  const id = path.split('?')[0];
  const meta = text(scope.querySelector(CONFIG.metaSelector || '.meta, .info, .date, .chapter'));
  return {
    id,
    title,
    cover,
    url: BASE + path,
    coverAspect: null,
    uploaded: '',
    subtitle: meta && meta !== title ? meta.slice(0, 100) : '',
    mediaKind: 'comic',
    ...(COMIC_LANGUAGE ? {language: LANGUAGE_LABEL, badge: LANGUAGE_LABEL} : {}),
    pages: 0,
    tags: [],
    authors: [],
  };
}

function parseList(html, allowEmpty = false) {
  const doc = Park.html.parse(html);
  const items = [], seen = new Set();
  for (const scope of doc.querySelectorAll(CONFIG.itemSelector)) {
    const row = itemOf(scope);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    items.push(row);
  }
  if (!items.length && !allowEmpty) throw Park.error('PARSE', '列表解析失败');
  return items;
}

// 章节：只接受详情路径下面的一组链接，每章一章。
// 这样侧边栏、推荐位的其它漫画链接不会被误当成章节。
function chaptersOf(doc, id) {
  const out = [], seen = new Set();
  const prefix = id.replace(/\/+$/, '') + '/';
  for (const a of doc.querySelectorAll(CONFIG.chapterSelector || 'a[href]')) {
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#')) continue;
    try {
      const url = new URL(href, BASE);
      if (url.protocol !== 'https:') continue;
      const self = new URL(BASE).hostname.toLowerCase();
      const host = url.hostname.toLowerCase();
      if (host !== self && host !== self.replace(/^www\./, '') && !host.endsWith('.' + self.replace(/^www\./, ''))) continue;
      const path = url.pathname + (url.search || '');
      if (!path.startsWith(prefix) || seen.has(path)) continue;
      seen.add(path);
      out.push({id: path, title: text(a) || '第 ' + (out.length + 1) + ' 章'});
    } catch (_) { /* 跳过非法地址 */ }
  }
  return out;
}

// 章节内图片：按 DOM 顺序取，过滤站点图标与占位图。
function imagesOf(doc) {
  const out = [], seen = new Set();
  const selector = CONFIG.imageSelector
    || '.reading-content img, .read-content img, .chapter-content img, .entry-content img, .post-content img, .gallery-item img, .moreImages img, img.photo-img, .position-relative img, article img';
  for (const img of doc.querySelectorAll(selector)) {
    const url = imageOf(img);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

// 详情页封面：优先站点配置的选择器，其次 og:image，再正文首图/页面图片。
function detailCoverOf(doc, images) {
  if (CONFIG.detailCoverSelector) {
    const sel = CONFIG.detailCoverSelector;
    if (/^meta\[/.test(sel)) {
      const el = doc.querySelector(sel);
      const url = el ? imageUrl(el.getAttribute('content'), BASE) : '';
      if (url && !isPlaceholder(url)) return url;
    } else {
      const scope = doc.querySelector(sel);
      const url = scope ? coverOf(scope) : '';
      if (url) return url;
    }
  }
  const og = imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content'), BASE);
  if (og && !isPlaceholder(og)) return og;
  if (images.length) return images[0];
  return coverOf(doc);
}

const def = {
  i18n: CONFIG.i18n,
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'comic', category: CONFIG.category, language: CONFIG.language || 'en', color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  imageHeaders: CONFIG.noImageReferer
    ? {Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}
    : {Referer: BASE + '/', ...PAGE_HEADERS},
  idPattern: CONFIG.idPattern,
  defaultFeed: 'latest',
  feeds: CONFIG.feeds || [{key: 'latest', label: '最新'}],
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000, headers: PAGE_HEADERS});
    this.http.ensureOk(response);
    return response.body;
  },

  // 章节列表懒加载时（Madara 的 li.wp-manga-chapter 为空）请求站点 ajax/chapters/。
  async loadChapters(id, doc) {
    let list = chaptersOf(doc, id);
    if (list.length) return list;
    if (!CONFIG.ajaxChapters && CONFIG.ajaxChapters !== undefined) return list;
    try {
      const response = await this.http.post(BASE + id.replace(/\/+$/, '') + '/ajax/chapters/', {
        timeout: 20000,
        headers: {
          Referer: BASE + id,
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: '',
      });
      if (response && response.status === 200 && response.body) {
        list = chaptersOf(Park.html.parse(response.body), id);
      }
    } catch (_) { /* 站点没有这个接口时保持空列表 */ }
    return list;
  },

  async listing(page) {
    const current = pageOf(page);
    // 部分站点 /page/1/ 直接报 400 或首页另有入口，第一页可用 CONFIG.listFirst 覆盖。
    const path = current === 1
      ? (CONFIG.listFirst || '/')
      : CONFIG.listPath.replace('{page}', String(current));
    const html = await this.page(path);
    const items = parseList(html);
    const hasNext = items.length >= (CONFIG.perPage || 12)
      || !!Park.html.parse(html).querySelector('a.next, a[rel="next"], .pagination a.next, .wp-block-query-pagination-next');
    return {items, page: current, hasNext};
  },

  async feed(key, req) {
    const feed = (CONFIG.feeds || [{key: 'latest'}])[0];
    if (key !== feed.key) throw Park.error('CONFIG', '未知列表');
    return this.listing(req.page);
  },

  async detail(value) {
    const id = idOf(value);
    const html = await this.page(id.startsWith('/') ? id : '/' + id);
    const doc = Park.html.parse(html);
    const title = text(doc.querySelector(CONFIG.detailTitleSelector || 'h1'))
      || text(doc.querySelector('.post-title, .entry-title, title'));
    if (!title) throw Park.error('PARSE', '详情解析失败');
    const chapters = await this.loadChapters(id, doc);
    const images = imagesOf(doc);
    const tags = [];
    for (const a of doc.querySelectorAll(CONFIG.tagSelector || '.tags a, .tag a, .genre a, a[href*="/tag/"]')) {
      const name = text(a);
      if (!name || name.length > 30) continue;
      tags.push({name, keyword: name});
    }
    return {
      id,
      title,
      cover: detailCoverOf(doc, images),
      url: BASE + id,
      coverAspect: null,
      uploaded: text(doc.querySelector('.date, .time, .update-time')) || '',
      subtitle: text(doc.querySelector('.summary, .description, .intro')) || '',
      mediaKind: 'comic',
      ...(COMIC_LANGUAGE ? {language: LANGUAGE_LABEL, badge: LANGUAGE_LABEL} : {}),
      pages: images.length,
      description: text(doc.querySelector('.summary, .description, .intro')).slice(0, 2000),
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : [],
      authors: [],
      chapters: chapters.length > 1 ? chapters : null,
    };
  },

  async chapter(value, chapterId) {
    const id = idOf(value);
    let target = '';
    if (chapterId && chapterId !== '_') {
      target = chapterId.startsWith('/') ? chapterId : '/' + chapterId;
    } else {
      // verify 与单章模式都传 '_'：优先取详情页里最新的一章；没有章节时读详情页本身。
      const detailDoc = Park.html.parse(await this.page(id));
      const chapters = await this.loadChapters(id, detailDoc);
      target = chapters.length ? chapters[0].id : id;
    }
    let images = imagesOf(Park.html.parse(await this.page(target)));
    if (!images.length && target !== id) {
      // 个别站点最新章文件缺失，退回详情页或上一章再取一次。
      const detailDoc = Park.html.parse(await this.page(id));
      const chapters = await this.loadChapters(id, detailDoc);
      for (const chapter of chapters.slice(1, 5)) {
        images = imagesOf(Park.html.parse(await this.page(chapter.id)));
        if (images.length) break;
      }
      if (!images.length) images = imagesOf(detailDoc);
    }
    if (!images.length) throw Park.error('UNSUPPORTED', '此作品没有可读的图片');
    return {pages: images.map(url => ({url, headers: CONFIG.noImageReferer
      ? {Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'}
      : {Referer: BASE + '/', ...PAGE_HEADERS}}))};
  },
};

// 站点没有文字搜索时不声明 search，应用会隐藏搜索入口。
if (CONFIG.searchPath) {
  def.search = async function (req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const current = pageOf(req.page);
    const path = CONFIG.searchPath
      .replace('{q}', encodeURIComponent(keyword.slice(0, 80)))
      .replace('{page}', String(current));
    const items = parseList(await this.page(path), true);
    return {items, page: current, hasNext: items.length >= (CONFIG.perPage || 12)};
  };
}

Park.register(def);
})();
