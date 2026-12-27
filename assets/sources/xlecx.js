// Xlecx.one：公开成人漫画与同人图集。
(function () {
'use strict';

const BASE = 'https://xlecx.one';
const DESCRIPTION = '欧美成人漫画、Hentai 与同人图集';

function sitePath(value) {
  const url = Park.url.parse(value, BASE, ['xlecx.one']);
  return url?.origin === BASE ? url.pathname : '';
}

function imageUrl(value) {
  return Park.url.parse(value, BASE, ['xlecx.one'])?.href || '';
}

function pageNumber(req) {
  const page = Number(req.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1) throw Park.error('CONFIG', '分页参数无效');
  return page;
}

function text(node) {
  return Park.html.text(node).replace(/\s+/g, ' ').trim();
}

function itemOf(row) {
  const link = row.matches?.('a.thumb[href]') ? row : row.querySelector('a.thumb[href]');
  const path = sitePath(link?.getAttribute('href'));
  const title = text(row.querySelector('.thumb__title'));
  if (!path || !title) return null;
  const image = row.querySelector('img[data-src], img[src]');
  return {
    id: path, title, url: BASE + path,
    cover: imageUrl(image?.getAttribute('data-src') || image?.getAttribute('src')),
    mediaKind: 'comic', pages: 0, tags: [], authors: [], uploaded: '',
  };
}

function listing(doc, page) {
  const items = [], seen = new Set();
  for (const row of doc.querySelectorAll('a.thumb')) {
    const item = itemOf(row);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    items.push(item);
  }
  if (!items.length) throw Park.error('PARSE', '站点返回了无效结果');
  const hasNext = [...doc.querySelectorAll('a[href]')]
    .some(a => sitePath(a.getAttribute('href')) === `/page/${page + 1}/`);
  return {items, page, hasNext};
}

function imagesOf(doc) {
  const pages = [], seen = new Set();
  for (const a of doc.querySelectorAll('.xfieldimagegallery a[href]')) {
    const url = imageUrl(a.getAttribute('href'));
    if (!url || seen.has(url)) continue;
    seen.add(url);
    pages.push({url});
  }
  return pages;
}

const i18n = {};
for (const [locale, value] of Object.entries({
  'zh-Hant': '歐美成人漫畫、Hentai 與同人圖集',
  en: 'Adult comics, hentai and doujin galleries from the West',
  ja: '欧米の成人向け漫画、Hentai、同人ギャラリー',
  ko: '서양 성인 만화, 헨타이 및 동인지 갤러리',
  es: 'Cómics para adultos, hentai y galerías doujin occidentales',
  ru: 'Западные комиксы для взрослых, хентай и додзинси',
  ar: 'رسوم هزلية للبالغين وهنتاي ومعارض دوجين غربية',
})) i18n[locale] = {[DESCRIPTION]: value};

Park.register({
  key: 'xlecx', name: 'Xlecx', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'comic', category: 'doujin', language: 'en', color: '#7A4D9E',
  description: DESCRIPTION, homepage: BASE + '/', domains: ['xlecx.one'],
  network: {mode: 'native', vpnHint: true}, imageHeaders: {Referer: BASE + '/'},
  idPattern: '^/[0-9]{1,12}-[A-Za-z0-9/_-]+\\.html$',
  defaultFeed: 'latest', browseLayout: 'grid', feeds: [{key: 'latest', label: '最新'}],
  searchHint: '搜索标题', i18n,

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    this.http.ensureOk(response);
    return Park.html.parse(response.body);
  },

  async feed(key, req) {
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    const page = pageNumber(req);
    return listing(await this.page(page === 1 ? '/' : `/page/${page}/`), page);
  },

  async search(req) {
    const keyword = String(req.keyword || '').trim().slice(0, 100);
    if (!keyword) return {items: [], page: 1, hasNext: false};
    const query = new URLSearchParams({do: 'search', subaction: 'search', story: keyword});
    return listing(await this.page('/index.php?' + query), 1);
  },

  async detail(value) {
    const path = sitePath(String(value));
    if (!path) throw Park.error('NOT_FOUND', '作品编号无效');
    const doc = await this.page(path);
    const title = text(doc.querySelector('h1'));
    const pages = imagesOf(doc);
    if (!title || !pages.length) throw Park.error('PARSE', '作品资料无效');
    return {
      id: path, title, url: BASE + path,
      cover: imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')) || pages[0].url,
      description: text(doc.querySelector('.page__text')),
      mediaKind: 'comic', pages: pages.length, tags: [], authors: [],
      chapters: [{id: '_', title: '整套阅读', count: pages.length}], singleChapterId: '_',
    };
  },

  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '章节编号无效');
    const path = sitePath(String(value));
    if (!path) throw Park.error('NOT_FOUND', '作品编号无效');
    const pages = imagesOf(await this.page(path));
    if (!pages.length) throw Park.error('UNSUPPORTED', '这一章没有图片');
    return {pages};
  },
});
})();
