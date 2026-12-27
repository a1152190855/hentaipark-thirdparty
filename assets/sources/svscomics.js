// Read.SVSComics：成人漫画、Hentai 与 3D 图集。
(function () {
'use strict';

const BASE = 'https://read.svscomics.com';
const DESCRIPTION = '欧美成人漫画、Hentai 与 3D 图集';
const IMAGE_DOMAINS = ['read.svscomics.com'];

function sitePath(value) {
  const url = Park.url.parse(value, BASE, IMAGE_DOMAINS);
  return url?.origin === BASE ? url.pathname : '';
}

function imageUrl(value) {
  return Park.url.parse(value, BASE, IMAGE_DOMAINS)?.href || '';
}

function pageNumber(req) {
  const page = Number(req.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1) throw Park.error('CONFIG', '分页参数无效');
  return page;
}

function titleOf(node) {
  return Park.html.text(node).replace(/\s+/g, ' ').trim();
}

function itemOf(row) {
  const link = row.querySelector('.movie-item__link');
  const path = sitePath(link?.getAttribute('href'));
  const title = titleOf(row.querySelector('.movie-item__title'));
  if (!path || !title) return null;
  const image = row.querySelector('img[data-src], img[src]');
  return {
    id: path,
    title,
    url: BASE + path,
    cover: imageUrl(image?.getAttribute('data-src') || image?.getAttribute('src')),
    uploaded: titleOf(row.querySelector('.movie-item__update')),
    mediaKind: 'comic', pages: 0, tags: [], authors: [],
  };
}

function listing(doc, page) {
  const items = [], seen = new Set();
  for (const row of doc.querySelectorAll('.movie-item')) {
    const item = itemOf(row);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    items.push(item);
  }
  if (!items.length) throw Park.error('PARSE', '站点返回了无效结果');
  const hasNext = [...doc.querySelectorAll('#pagination a[href]')]
    .some(a => sitePath(a.getAttribute('href')) === `/page/${page + 1}/`);
  return {items, page, hasNext};
}

function imagesOf(doc) {
  const images = [], seen = new Set();
  for (const a of doc.querySelectorAll('.xfieldimagegallery a[href], .gallery-container a[href]')) {
    const url = imageUrl(a.getAttribute('href'));
    if (!url || seen.has(url)) continue;
    seen.add(url);
    images.push({url});
  }
  return images;
}

function chaptersOf(doc) {
  const chapters = [], seen = new Set();
  for (const a of doc.querySelectorAll('.svs-chapter-row a[href]')) {
    const path = sitePath(a.getAttribute('href'));
    const match = path.match(/\/chapter-([1-9]\d*)\/$/);
    if (!match || seen.has(path)) continue;
    seen.add(path);
    chapters.push({id: path, title: titleOf(a)});
  }
  return chapters;
}

const i18n = {};
for (const [locale, text] of Object.entries({
  'zh-Hant': '歐美成人漫畫、Hentai 與 3D 圖集',
  en: 'Adult comics, hentai and 3D galleries from the West',
  ja: '欧米の成人向け漫画、Hentai、3Dギャラリー',
  ko: '서양 성인 만화, 헨타이 및 3D 갤러리',
  es: 'Cómics para adultos, hentai y galerías 3D occidentales',
  ru: 'Западные комиксы для взрослых, хентай и 3D-галереи',
  ar: 'رسوم هزلية للبالغين وهنتاي ومعارض ثلاثية الأبعاد غربية',
})) i18n[locale] = {[DESCRIPTION]: text};

Park.register({
  key: 'svscomics', name: 'SVSComics', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'comic', category: 'doujin', language: 'en', color: '#B14A73',
  description: DESCRIPTION, homepage: BASE + '/', domains: ['svscomics.com'],
  network: {mode: 'native', vpnHint: true}, imageHeaders: {Referer: BASE + '/'},
  idPattern: '^/[A-Za-z0-9/_-]+/$', defaultFeed: 'latest', browseLayout: 'grid',
  feeds: [{key: 'latest', label: '最新'}], searchHint: '搜索标题', i18n,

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
    const title = titleOf(doc.querySelector('h1.inner-page__title'));
    const chapters = chaptersOf(doc);
    if (!title || !chapters.length) throw Park.error('PARSE', '作品资料无效');
    return {
      id: path, title, url: BASE + path,
      cover: imageUrl(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')),
      description: titleOf(doc.querySelector('.inner-page__subtitle')),
      mediaKind: 'comic', pages: 0, tags: [], authors: [], chapters,
    };
  },

  async chapter(value, chapterId) {
    const path = sitePath(String(value));
    if (!path) throw Park.error('NOT_FOUND', '作品编号无效');
    let chapterPath = String(chapterId || '');
    if (chapterPath === '_') {
      const detail = await this.page(path);
      chapterPath = chaptersOf(detail)[0]?.id || '';
    }
    if (!/^\/[A-Za-z0-9/_-]+\/chapter-[1-9]\d*\/$/.test(chapterPath)) {
      throw Park.error('NOT_FOUND', '章节编号无效');
    }
    const pages = imagesOf(await this.page(chapterPath));
    if (!pages.length) throw Park.error('UNSUPPORTED', '这一章没有图片');
    return {pages};
  },
});
})();
