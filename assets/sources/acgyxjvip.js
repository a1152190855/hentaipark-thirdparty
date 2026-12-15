/*
 * ACG游戏姬（acgyxjvip3.com）：中文 Galgame / 同人游戏下载站。
 *
 * 站点是 WordPress，列表与搜索走 REST：
 *   /wp-json/wp/v2/posts            最新（orderby=date）
 *   /wp-json/wp/v2/posts?search=    搜索
 *   /wp-json/wp/v2/posts/<id>       详情，正文含介绍图与网盘下载段
 *   /wp-json/wp/v2/comments?post=   评论
 *
 * 正文里的下载段固定是 <h4>百度网盘：编号</h4> 后跟链接与提取码，另有 UC网盘。
 * 站点不提供游戏文件直链，全部是网盘，因此按 external 渠道交给外部应用打开。
 */
(function () {
'use strict';

const CONFIG = {
  "key": "acgyxjvip",
  "name": "ACG游戏姬",
  "version": "0.0.1",
  "category": "game",
  "color": "#FF7043",
  "language": "chinese",
  "description": "中文 Galgame 与同人游戏下载（中国内容）",
  "base": "https://www.acgyxjvip3.com",
  "domains": [
    "acgyxjvip3.com"
  ],
  "searchHint": "用游戏名或社团名搜索"
};
const BASE = CONFIG.base;
const API = BASE + '/wp-json/wp/v2';
const PER_PAGE = 20;
const FIELDS = 'id,title,link,date,excerpt,content';
const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));
// 正文图片与网盘链接都在站点自身或网盘域名下，只校验公网 HTTPS。
const IMAGE_HEADERS = {Referer: BASE + '/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8'};
// 已知网盘域名，用于把下载段里的链接归到渠道。
const CLOUD_HOSTS = /^(?:pan\.baidu\.com|drive\.uc\.cn|pan\.quark\.cn|www\.aliyundrive\.com|www\.alipan\.com|www\.123pan\.com|ww[a-z]?\.lanzou[a-z]?\.com|[a-z0-9-]+\.lanzou[a-z]?\.com|url\d+\.ctfile\.com|mega\.nz)$/i;

function idOf(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function imageUrl(value) {
  try {
    const url = new URL(String(value || '').trim(), BASE + '/');
    if (url.protocol === 'http:' && !url.port && !url.username && !url.password) url.protocol = 'https:';
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

const stripTags = value => Park.html.unescape(String(value || '').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();

function titleOf(post) {
  return stripTags(post?.title?.rendered || post?.title || '');
}

// 正文图片按出现顺序去重，过滤主题图标与懒加载占位。
function imagesOf(content) {
  const out = [], seen = new Set();
  const ATTRS = ['src', 'data-src', 'data-lazy-src', 'data-original', 'srcset', 'data-srcset'];
  for (const match of String(content || '').matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    if (/\bclass="[^"]*\b(?:fp-splash|video-splash|splash-image)\b/i.test(tag)) continue;
    let candidate = '';
    for (const attr of ATTRS) {
      const found = new RegExp('\\b' + attr + '="([^"]+)"', 'i').exec(tag);
      if (!found) continue;
      const raw = found[1].trim();
      const value = attr.includes('srcset')
        ? raw.split(',').map(part => part.trim().split(/\s+/)[0]).filter(Boolean).pop()
        : raw;
      if (value) { candidate = value; break; }
    }
    const url = imageUrl(candidate);
    if (!url || seen.has(url)) continue;
    if (/\/(?:emoji|avatar|icon|logo|spinner|blank|placeholder)\./i.test(url)) continue;
    if (/\/wp-(?:includes|admin)\//i.test(url)) continue;
    if (/\.svg(?:$|\?)/i.test(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

// 下载段：<h4>百度网盘：C588555</h4> … <a href="网盘链接"> … 提取码: xxxx
// 逐段切分后取每段第一条网盘链接，编号与提取码一起作为渠道信息。
function downloadsOf(content) {
  const html = String(content || '');
  const out = [];
  const heading = /<h4[^>]*>([\s\S]*?)<\/h4>/gi;
  const marks = [];
  for (const match of html.matchAll(heading)) {
    marks.push({label: stripTags(match[1]), start: match.index, bodyStart: match.index + match[0].length});
  }
  for (let i = 0; i < marks.length; i += 1) {
    const section = html.slice(marks[i].bodyStart, i + 1 < marks.length ? marks[i + 1].start : html.length);
    let link = '';
    for (const match of section.matchAll(/href="([^"]+)"/g)) {
      const url = imageUrl(match[1]);
      if (!url) continue;
      try {
        if (!CLOUD_HOSTS.test(new URL(url).hostname)) continue;
      } catch (_) { continue; }
      link = url;
      break;
    }
    if (!link) continue;
    // 标签形如「百度网盘：C588555」，冒号后是原站自己的资源编号。
    const parts = /^(.+?)[：:]\s*(.*)$/.exec(marks[i].label);
    const provider = (parts ? parts[1] : marks[i].label).trim() || '网盘';
    const code = (parts ? parts[2] : '').trim();
    // 提取码有两种写法：「提取码: zskd」或「密码：abcd」。
    const pass = /(?:提取码|密码|访问码)\s*[：:]\s*([A-Za-z0-9]{3,12})/.exec(section);
    out.push({
      provider,
      url: link,
      code,
      extractionCode: pass ? pass[1] : '',
      size: /([\d.]+\s*(?:GB|MB|G|M))\b/i.exec(section)?.[1] || '',
    });
  }
  return out;
}

function itemOf(post) {
  if (!post || !Number.isSafeInteger(post.id)) throw Park.error('PARSE', '站点返回的数据无效');
  const title = titleOf(post);
  if (!title) return null;
  const images = imagesOf(post.content?.rendered || '');
  const cover = images[0] || '';
  if (!cover) return null;
  return {
    id: String(post.id),
    title,
    cover,
    coverImages: images.slice(1, 4),
    url: String(post.link || BASE),
    coverAspect: null,
    uploaded: String(post.date || ''),
    subtitle: stripTags(post.excerpt?.rendered || '').slice(0, 120),
    mediaKind: 'game',
    tags: [],
    authors: [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {'中文 Galgame 与同人游戏下载（中国内容）': '中文 Galgame / 同人遊戲下載，支援最新、搜尋、評論與網盤管道', '作品编号无效': '作品編號無效', '站点返回的数据无效': '站點傳回的資料無效', '此作品没有可读的图片': '此作品沒有可讀的圖片', '列表解析失败': '列表解析失敗', '详情解析失败': '詳情解析失敗', '未知列表': '未知列表', '网盘': '網盤', '下载': '下載', '标签': '標籤'},
    'en': {'中文 Galgame 与同人游戏下载（中国内容）': 'Chinese Galgame and doujin game downloads with latest, search, comments and cloud channels', '作品编号无效': 'Invalid work ID', '站点返回的数据无效': 'The site returned invalid data', '此作品没有可读的图片': 'No readable images for this work', '列表解析失败': 'Failed to parse the list', '详情解析失败': 'Failed to parse the details', '未知列表': 'Unknown list', '网盘': 'Cloud drive', '下载': 'Download', '标签': 'Tags'},
  },
  key: CONFIG.key, name: CONFIG.name, version: CONFIG.version, minAppVersion: '0.13.6',
  type: 'game', category: CONFIG.category, language: CONFIG.language, color: CONFIG.color,
  homepage: BASE + '/',
  description: CONFIG.description,
  domains: CONFIG.domains,
  network: {mode: 'native', vpnHint: true},
  imageHeaders: IMAGE_HEADERS,
  idPattern: '^(\\d{1,12})$',
  defaultFeed: 'latest',
  feeds: [{key: 'latest', label: '最新'}],
  searchHint: CONFIG.searchHint,
  browseLayout: 'grid',

  async api(path, params) {
    // 运行时只补 Accept-Encoding，不补 Accept；缺这个头个别 WAF 会直接 403。
    const data = await this.http.json(API + path, {
      params,
      timeout: 20000,
      headers: {Accept: 'application/json'},
    });
    if (!Array.isArray(data)) throw Park.error('PARSE', '站点返回的数据无效');
    return data;
  },
  async listing(params, page) {
    const rows = await this.api('/posts', {...params, per_page: PER_PAGE, _fields: FIELDS, page: pageOf(page)});
    const items = [];
    for (const post of rows) {
      const row = itemOf(post);
      if (row) items.push(row);
    }
    return {items, page: pageOf(page), hasNext: rows.length >= PER_PAGE};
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
    if (!row) throw Park.error('PARSE', '详情解析失败');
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
      // 站点开放评论；是否真的能读到由 comments 再判断。
      commentsAvailable: post.comment_status !== 'closed',
    };
  },
  // 站点只有网盘，没有可直连的游戏文件，按 external 渠道交给外部应用。
  async gameResources(value) {
    const id = idOf(value);
    const post = await this.http.json(API + '/posts/' + id, {
      timeout: 30000,
      headers: {Accept: 'application/json'},
    });
    if (!post || String(post.id) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const rows = downloadsOf(post.content?.rendered || '');
    if (!rows.length) return [];
    const channels = [];
    for (const row of rows) {
      // 渠道编号要稳定，用主机加路径算摘要，不能用会过期的参数。
      let digest = '';
      try {
        const parsed = new URL(row.url);
        digest = await Park.crypto.sha256Hex(parsed.origin + parsed.pathname);
      } catch (_) { continue; }
      channels.push({
        id: digest,
        kind: 'external',
        label: row.provider + (row.code ? ' ' + row.code : ''),
        size: row.size || undefined,
      });
    }
    if (!channels.length) return [];
    return [{
      id: id,
      title: titleOf(post),
      version: '',
      size: '',
      status: 'valid',
      testStatus: 'unknown',
      channels,
    }];
  },
  async resolveGameResource(value, resourceId, channelId) {
    const id = idOf(value);
    if (String(resourceId) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const post = await this.http.json(API + '/posts/' + id, {
      timeout: 30000,
      headers: {Accept: 'application/json'},
    });
    if (!post || String(post.id) !== id) throw Park.error('NOT_FOUND', '作品编号无效');
    const rows = downloadsOf(post.content?.rendered || '');
    for (const row of rows) {
      let digest = '';
      try {
        const parsed = new URL(row.url);
        digest = await Park.crypto.sha256Hex(parsed.origin + parsed.pathname);
      } catch (_) { continue; }
      if (digest !== String(channelId)) continue;
      return {
        kind: 'external',
        urls: [row.url],
        url: row.url,
        filename: '',
        extractionCode: row.extractionCode,
        archivePassword: '',
      };
    }
    throw Park.error('NOT_FOUND', '下载渠道已失效');
  },
  async comments(value, req) {
    const id = idOf(value);
    const page = pageOf(req?.page || req?.cursor || 1);
    const parentId = req?.parentId == null ? '' : String(req.parentId);
    if (parentId && !/^[1-9]\d{0,11}$/.test(parentId)) throw Park.error('CONFIG', '分页参数无效');
    // 父楼只取该楼回复，原站按 parent 过滤。
    const params = {post: id, per_page: 20, page, orderby: 'date_gmt', order: 'asc', _fields: 'id,parent,author_name,author_avatar_urls,date,content,link'};
    if (parentId) params.parent = parentId;
    const rows = await this.api('/comments', params);
    const items = [];
    for (const row of rows) {
      if (!Number.isSafeInteger(row.id)) continue;
      const body = Park.comments.html(row.content?.rendered || '', BASE + '/');
      if (!body.length) continue;
      const avatar = Object.values(row.author_avatar_urls || {})[0];
      items.push({
        id: String(row.id),
        author: {
          name: String(row.author_name || ''),
          avatar: Park.comments.url(avatar, BASE) || undefined,
        },
        body,
        date: String(row.date || ''),
        parentId: row.parent ? String(row.parent) : undefined,
        replyCount: 0,
        repliesAvailable: false,
        replies: [],
      });
    }
    return {items, page, hasNext: rows.length >= 20};
  },
});
})();
