// Cup2D：只收越南、泰国两个地区的公开图集。
(function () {
'use strict';

const HOME = 'https://cup2d.com/';
const POSTS = HOME + 'wp-json/wp/v2/posts';
const CATEGORIES = {latest: '7,6', vietnam: '7', thailand: '6'};
const EXCLUDED = [22, 47, 2529]; // 泄露、校园、低龄标签
const SIZE = 20;
const DESCRIPTION = '越南、泰国成人写真与 Cosplay 图集';

function imageUrl(value) {
  if (!value) return '';
  const url = Park.url.parse(value, HOME, ['blogger.googleusercontent.com']);
  return url?.origin === 'https://blogger.googleusercontent.com' && url.pathname.startsWith('/img/b/') ? url.href : '';
}

function itemOf(post) {
  if (!Number.isSafeInteger(post?.id) || !post.categories?.some(id => id === 7 || id === 6)
    || !Array.isArray(post.tags) || post.tags.some(id => EXCLUDED.includes(id))
    || (post.content || post.excerpt)?.protected !== false) return null;
  const title = Park.html.text(Park.html.parse('<span>' + (post.title?.rendered || '') + '</span>').querySelector('span'));
  if (!title || /leak|school|teen|loli|underage|未成年|萝莉|學生|学生/i.test(title)) return null;
  return {
    id: String(post.id), title, url: HOME + '?p=' + post.id,
    uploaded: post.date, mediaKind: 'comic', pages: 0, tags: [], authors: [],
  };
}

function pagesOf(content) {
  const doc = Park.html.parse(content);
  const seen = new Set(), pages = [];
  for (const img of doc.querySelectorAll('img')) {
    // 正文 img 通常是 s320 缩略图，外层链接才是大图。不要跟随网盘和广告链接。
    const thumb = imageUrl(img.getAttribute('src'));
    if (!thumb || /\/download[-_.]/i.test(thumb)) continue;
    const link = img.closest('a[href]');
    const url = link ? imageUrl(link.getAttribute('href')) : thumb;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    pages.push(url === thumb ? {url} : {url, fallbacks: [thumb]});
  }
  return pages;
}

Park.register({
  key: 'cup2d', name: 'Cup2D', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'comic', category: 'gallery', language: 'en', color: '#AD456C',
  description: DESCRIPTION, homepage: HOME, domains: ['cup2d.com'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: HOME}, idPattern: '^[1-9]\\d{0,11}$',
  defaultFeed: 'latest', browseLayout: 'grid', searchHint: '搜索标题',
  feeds: [{key: 'latest', label: '最新'}, {key: 'vietnam', label: '越南'}, {key: 'thailand', label: '泰国'}],
  i18n: {
    'zh-Hant': {[DESCRIPTION]: '越南、泰國成人寫真與 Cosplay 圖集', '越南': '越南', '泰国': '泰國'},
    en: {[DESCRIPTION]: 'Adult photography and cosplay sets from Vietnam and Thailand', '越南': 'Vietnam', '泰国': 'Thailand'},
    ja: {[DESCRIPTION]: 'ベトナムとタイの成人向け写真集とコスプレ', '越南': 'ベトナム', '泰国': 'タイ'},
    ko: {[DESCRIPTION]: '베트남과 태국의 성인 화보 및 코스프레 사진집', '越南': '베트남', '泰国': '태국'},
    es: {[DESCRIPTION]: 'Fotografía para adultos y cosplay de Vietnam y Tailandia', '越南': 'Vietnam', '泰国': 'Tailandia'},
    ru: {[DESCRIPTION]: 'Фотосессии для взрослых и косплей из Вьетнама и Таиланда', '越南': 'Вьетнам', '泰国': 'Таиланд'},
    ar: {[DESCRIPTION]: 'مجموعات صور للبالغين وكوسبلاي من فيتنام وتايلاند', '越南': 'فيتنام', '泰国': 'تايلاند'},
  },

  async listing(categories, req, keyword) {
    const page = Math.max(1, Number(req.page) || 1);
    let current = Math.max(page, Number(req.cursor) || page);
    for (let attempt = 0; attempt < 4; attempt++, current++) {
      const response = await this.http.get(POSTS, {params: {
        categories, tags_exclude: EXCLUDED.join(','), page: current, per_page: SIZE,
        orderby: 'id', order: 'desc', ...(keyword ? {search: keyword, search_columns: 'post_title'} : {}),
        _embed: 'wp:featuredmedia', _fields: 'id,title,date,categories,tags,excerpt.protected,_links,_embedded',
      }});
      if (response.status === 400 && response.json().code === 'rest_post_invalid_page_number') break;
      this.http.ensureOk(response);
      const rows = response.json();
      if (!Array.isArray(rows)) throw Park.error('PARSE', '图集数据格式无效');
      const items = [];
      for (const post of rows) {
        const item = itemOf(post);
        const cover = imageUrl(post._embedded?.['wp:featuredmedia']?.[0]?.source_url);
        if (item) items.push({...item, cover});
      }
      const total = Number(response.headers['x-wp-totalpages']);
      const hasNext = Number.isFinite(total) ? current < total : rows.length === SIZE;
      if (items.length || !hasNext) return {items, page, hasNext, cursor: hasNext ? String(current + 1) : null};
    }
    return {items: [], page, hasNext: false};
  },
  async feed(key, req) {
    if (!Object.prototype.hasOwnProperty.call(CATEGORIES, key)) throw Park.error('CONFIG', '未知列表');
    return this.listing(CATEGORIES[key], req);
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim().slice(0, 100);
    if (!keyword) return {items: [], page: 1, hasNext: false};
    return this.listing(CATEGORIES.latest, req, keyword);
  },
  async album(id) {
    if (!/^[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '图集编号无效');
    const post = await this.http.json(POSTS + '/' + id, {params: {
      _embed: 'wp:term', _fields: 'id,title,date,categories,tags,content,_links,_embedded',
    }});
    const item = itemOf(post);
    if (!item || item.id !== String(id)) throw Park.error('NOT_FOUND', '图集编号无效');
    const pages = pagesOf(post.content.rendered);
    if (!pages.length) throw Park.error('UNSUPPORTED', '这一章没有图片');
    const tags = (post._embedded?.['wp:term']?.[1] || []).filter(term => term.name).map(term => ({name: term.name}));
    return {item, pages, tags};
  },
  async detail(id) {
    const {item, pages, tags} = await this.album(id);
    return {...item, cover: pages[0].url, pages: pages.length, chapters: null,
      tags: tags.length ? [{namespace: 'tags', label: '标签', tags}] : []};
  },
  async chapter(id, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '图集编号无效');
    return {pages: (await this.album(id)).pages};
  },
});
})();
