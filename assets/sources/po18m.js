(function () {
  'use strict';

  const home = 'https://www.po18m.com';
  const name = 'PO18全本';
  const description = '中文成人小说，支持最新、搜索、目录和分章阅读（中国内容）';
  const translations = {
    'zh-Hant': ['PO18全本', '中文成人小說，支援最新、搜尋、目錄和分章閱讀'],
    en: ['PO18 Quanben', 'Chinese adult novels with latest updates, search, chapter lists and reading'],
    ja: ['PO18全本', '中国語の成人向け小説。新着、検索、目次、章ごとの閲覧に対応'],
    ko: ['PO18 전집', '중국어 성인 소설의 최신 목록, 검색, 목차 및 회차별 읽기 지원'],
    es: ['PO18 Quanben', 'Novelas chinas para adultos con novedades, búsqueda, índice y lectura por capítulos'],
    ru: ['PO18 Quanben', 'Китайские романы для взрослых: новинки, поиск, оглавление и чтение по главам'],
    ar: ['PO18 Quanben', 'روايات صينية للبالغين مع أحدث الإصدارات والبحث والفهرس والقراءة حسب الفصل'],
  };
  const i18n = {};
  for (const [locale, labels] of Object.entries(translations)) {
    i18n[locale] = {[name]: labels[0], [description]: labels[1]};
  }

  const number = /^[1-9]\d{0,11}$/;
  const text = node => Park.html.text(node).trim();
  const bookPath = id => `/book/${id}/`;
  const listPath = page => `/sort/0/${page}.html`;
  const chapterPath = (id, chapter, page) => `/read/${id}/${chapter}${page === 1 ? '' : '_' + page}.html`;
  const meta = (doc, key) => doc.querySelector(`meta[property="og:${key}"]`)?.getAttribute('content')?.trim() || '';

  function pathOf(link) {
    const href = link?.getAttribute('href');
    if (!href) return '';
    const url = Park.url.parse(href, home, ['www.po18m.com']);
    return url?.origin === home ? url.pathname : '';
  }

  function pageOf(req) {
    const page = Number(req.page ?? 1);
    if (!Number.isSafeInteger(page) || page < 1) throw Park.error('CONFIG', '分页参数无效');
    return page;
  }

  async function getPage(source, path) {
    const response = await source.http.get(home + path);
    source.http.ensureOk(response);
    return Park.html.parse(response.body);
  }

  function work(id, title, author) {
    return {
      id, title, url: home + bookPath(id), cover: '', mediaKind: 'novel', language: 'zh',
      authors: author ? [author] : [], category: '', tags: [], uploaded: '', subtitle: '',
    };
  }

  function bookInfo(doc, expectedId) {
    const id = /^https:\/\/www\.po18m\.com\/book\/([1-9]\d{0,11})\/$/.exec(meta(doc, 'url'))?.[1];
    const title = text(doc.querySelector('h1.booktitle'));
    if (!id || !title || (expectedId && id !== expectedId)) throw Park.error('PARSE', '作品资料无效');
    const item = work(id, title, meta(doc, 'novel:author'));
    item.category = meta(doc, 'novel:category');
    item.uploaded = meta(doc, 'novel:update_time');
    item.subtitle = meta(doc, 'description');
    return item;
  }

  function listing(doc, page, search) {
    // 精确匹配时，搜索会直接跳转到书籍详情。
    if (search && doc.querySelector('#list-chapterAll')) {
      return {items: [bookInfo(doc)], page, hasNext: false};
    }
    const items = [];
    const seen = new Set();
    for (const row of doc.querySelectorAll('.bookinfo')) {
      const link = row.querySelector('.bookname a');
      const match = /^\/book\/([1-9]\d{0,11})\/$/.exec(pathOf(link));
      if (!match || !text(link) || seen.has(match[1])) continue;
      const author = /^作者[：:]\s*(.+)$/.exec(text(row.querySelector('.author')))?.[1] || '';
      const item = work(match[1], text(link), author);
      item.subtitle = /^简介[：:]\s*(.+)$/.exec(text(row.querySelector('.update')))?.[1] || '';
      items.push(item);
      seen.add(item.id);
    }
    if (!items.length && !(search && doc.querySelector('form[name="articlesearch"]') && doc.querySelector('.content.book'))) {
      throw Park.error('PARSE', '站点返回了无效结果');
    }
    const next = doc.querySelector('.pages a.next');
    if (!search && next && pathOf(next) !== listPath(page + 1)) throw Park.error('PARSE', '分页链接无效');
    return {items, page, hasNext: !search && !!next};
  }

  Park.register({
    key: 'po18m', name, description, i18n,
    version: '0.0.1', minAppVersion: '0.13.6', apiVersion: 2,
    type: 'novel', category: 'novel', language: 'zh', color: '#AC456A',
    homepage: home + '/', domains: ['po18m.com'],
    network: {mode: 'native', vpnHint: true},
    idPattern: number.source,
    linkPatterns: ['^https://www\\.po18m\\.com/(?:book|read)/([1-9]\\d{0,11})/'],
    defaultFeed: 'latest', feeds: [{key: 'latest', label: '最新'}],

    async feed(key, req) {
      if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
      const page = pageOf(req);
      return listing(await getPage(this, listPath(page)), page, false);
    },

    async search(req) {
      const page = pageOf(req);
      const keyword = String(req.keyword || '').trim();
      if (!keyword || page !== 1) return {items: [], page, hasNext: false};
      const path = '/modules/article/search.php?searchkey=' + encodeURIComponent(keyword) + '&searchtype=all';
      return listing(await getPage(this, path), page, true);
    },

    async detail(value) {
      const id = String(value);
      if (!number.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
      const doc = await getPage(this, bookPath(id));
      const item = bookInfo(doc, id);
      const chapters = [];
      // 只读完整目录，页面顶部的最新章节顺序相反且会重复。
      for (const link of doc.querySelectorAll('#list-chapterAll dd a')) {
        const match = /^\/read\/(\d+)\/([1-9]\d{0,11})\.html$/.exec(pathOf(link));
        if (!match || match[1] !== id || !text(link)) throw Park.error('PARSE', '作品资料无效');
        chapters.push({id: match[2], title: text(link)});
      }
      if (!chapters.length) throw Park.error('PARSE', '目录为空');
      item.description = item.subtitle;
      item.cover = Park.url.parse(meta(doc, 'image'), home, ['img.po18m.com'])?.href || '';
      return {...item, chapters};
    },

    async textChapter(value, chapterId) {
      const id = String(value), chapter = String(chapterId);
      if (!number.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
      if (!number.test(chapter)) throw Park.error('NOT_FOUND', '章节编号无效');
      const paragraphs = [];
      let title, total;
      for (let page = 1; page <= 100; page++) {
        const doc = await getPage(this, chapterPath(id, chapter, page));
        const body = doc.querySelector('#rtext.readcontent');
        const heading = text(doc.querySelector('h1.pt10'));
        if (!body || !heading || pathOf(doc.querySelector('#linkIndex')) !== bookPath(id)) {
          throw Park.error('PARSE', '小说正文为空或受限');
        }
        const counter = /[（(]\s*(\d+)\s*\/\s*(\d+)\s*[）)]$/.exec(heading);
        const label = counter ? heading.slice(0, counter.index).trim() : heading;
        if (page === 1) {
          title = label;
          total = counter ? Number(counter[2]) : 1;
        }
        if (!title || label !== title || Number(counter?.[1] || 1) !== page || Number(counter?.[2] || 1) !== total || total < page || total > 100) {
          throw Park.error('PARSE', '小说正文分页无效');
        }
        for (const link of body.querySelectorAll('a')) {
          if (text(link).includes('返回顶部')) link.remove();
        }
        const parts = Park.html.paragraphs(body);
        if (!parts.length) throw Park.error('PARSE', '小说正文为空或受限');
        paragraphs.push(...parts);
        // 页码与导航必须吻合，不能把半章或下一章当作本章正文。
        const next = doc.querySelector('#linkNext');
        if (page === total && text(next) === '下一章') return {title, paragraphs};
        if (page === total || text(next) !== '下一页' || pathOf(next) !== chapterPath(id, chapter, page + 1)) {
          throw Park.error('PARSE', '小说正文分页无效');
        }
      }
      throw Park.error('PARSE', '小说正文分页无效');
    },
  });
})();
