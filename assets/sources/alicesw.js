/*
 * 爱丽丝书屋（alicesw.com）：中文免费小说站。
 *
 * 站点是 Next.js 应用，数据在 RSC 流里：
 *   列表  /search?sort=latest&page=N（每页 30 本），卡片 a[href^="/books/"]
 *   搜索  /search?q=<关键词>&page=N
 *   详情  /books/<bookNo>，initialChapters 数组给出全部章节 id 与标题
 *   阅读  /read/<chapterId>，正文是 flight 里一块 23:T<hex长度>,<正文> 的纯文本
 * 封面 /api/v1/media/<hash> 可直接访问。
 */
(function () {
'use strict';

const BASE = 'https://www.alicesw.com';
const PER_PAGE = 30;
// 票据接口按浏览器指纹放行：桌面 UA 加同源 fetch 头，移动端 UA 一律 403。
const READER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  'Sec-Fetch-Site': 'same-origin',
  'Sec-Fetch-Mode': 'cors',
  'Sec-Fetch-Dest': 'empty',
};

function pageOf(value) {
  return Math.max(1, Math.floor(Number(value) || 1));
}

// 详情与正文都必须拿到同一个 RSC 文本。
function flightText(html) {
  const chunks = [...String(html).matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)]
    .map(match => {
      try { return JSON.parse(match[1]); } catch (_) { return ''; }
    })
    .filter(Boolean);
  return chunks.join('');
}

// flight 里最长的中文文本块就是章节正文。
function paragraphsOf(body) {
  const source = String(body).replace(/\r\n?/g, '\n');
  // 站点正文有两种存法：纯换行分段，或 <p> 富文本。两者都要按段拆。
  const plain = /<\/?p[\s>]/i.test(source)
    ? Park.html.unescape(source.replace(/<\/(?:p|div|h[1-6]|li|blockquote)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ''))
    : source;
  return plain
    // 站点在正文里夹带零宽字符做水印，显示前去掉。
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, '')
    .split('\n')
    .map(line => line.replace(/[\u3000\u00a0]/g, ' ').trim())
    .filter(Boolean);
}

// 从 flight 里取 JSON 片段：按括号配对截取，不执行页面脚本。
function jsonAt(text, start) {
  const first = text[start];
  if (first !== '{' && first !== '[') return null;
  let depth = 0, quoted = false, escaped = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === '{' || ch === '[') depth += 1;
    else if (ch === '}' || ch === ']') {
      depth -= 1;
      if (depth === 0) {
        try { return JSON.parse(text.slice(start, i + 1)); } catch (_) { return null; }
      }
    }
  }
  return null;
}

function fieldAfter(text, name) {
  const index = text.indexOf('"' + name + '":');
  if (index < 0) return null;
  return jsonAt(text, index + name.length + 3);
}

// 详情页字段是 initialBook，阅读页才是 book。
function bookOf(text) {
  for (const name of ['initialBook', 'book']) {
    const book = fieldAfter(text, name);
    if (book && typeof book === 'object' && book.book_no != null) return book;
  }
  return null;
}

function chaptersOf(text) {
  const rows = fieldAfter(text, 'initialChapters');
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && Number.isSafeInteger(Number(row.id)));
}

// 详情页只列首尾若干章，完整目录要按站内书籍 ID 另取一次。
function totalOf(text) {
  const match = /"initialChapterTotal":(\d{1,6})/.exec(text);
  return match ? Number(match[1]) : 0;
}

function chapterRows(value) {
  const rows = Array.isArray(value) ? value : value?.data;
  if (!Array.isArray(rows)) return [];
  return rows
    .filter(row => row && Number.isSafeInteger(Number(row.chapter_no ?? row.id)))
    .map(row => ({
      id: String(row.chapter_no ?? row.id),
      title: String(row.display_title || row.title || '').trim() || String(row.chapter_no ?? row.id),
    }));
}

function bookNoOf(value) {
  const raw = String(value == null ? '' : value).trim();
  const match = /(?:^|\/books\/|\/)(\d{1,9})\/?$/.exec(raw);
  if (!match) throw Park.error('NOT_FOUND', '作品编号无效');
  return match[1];
}

function chapterIdOf(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!/^[1-9]\d{0,11}$/.test(raw)) throw Park.error('NOT_FOUND', '章节编号无效');
  return raw;
}

function mediaUrl(value) {
  try {
    const url = new URL(String(value || '').trim(), BASE + '/');
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return '';
    return Park.url.parse(url.href, BASE + '/', [url.hostname])?.href || '';
  } catch (_) { return ''; }
}

function coverOf(book) {
  const raw = book?.cover_url;
  if (!raw) return '';
  if (/^https?:/.test(raw)) return mediaUrl(raw);
  return mediaUrl(BASE + raw);
}

Park.register({
  i18n: {
    'zh-Hant': {'中文免费小说，支持最新、搜索与正文阅读': '中文免費小說，支援最新、搜尋與正文閱讀', '作品编号无效': '作品編號無效', '章节编号无效': '章節編號無效', '小说列表解析失败': '小說列表解析失敗', '小说不存在': '小說不存在', '小说正文为空或受限': '小說正文為空或受限', '未知列表': '未知列表', '标签': '標籤', '作者': '作者'},
    'ja': {'中文免费小说，支持最新、搜索与正文阅读': '中国語の無料小説。最新・検索・本文閲覧に対応', '作品编号无效': '作品番号が無効です', '章节编号无效': '章番号が無効です', '小说列表解析失败': '小説一覧の解析に失敗しました', '小说不存在': '小説が存在しません', '小说正文为空或受限': '本文が空か制限されています', '未知列表': '不明なリストです', '标签': 'タグ', '作者': '作者'},
    'ko': {'中文免费小说，支持最新、搜索与正文阅读': '중국어 무료 소설. 최신·검색·본문 읽기 지원', '作品编号无效': '작품 번호가 유효하지 않습니다', '章节编号无效': '챕터 번호가 유효하지 않습니다', '小说列表解析失败': '소설 목록 분석에 실패했습니다', '小说不存在': '소설이 존재하지 않습니다', '小说正文为空或受限': '본문이 비어 있거나 제한되어 있습니다', '未知列表': '알 수 없는 목록입니다', '标签': '태그', '作者': '작가'},
    'en': {'中文免费小说，支持最新、搜索与正文阅读': 'Chinese free novels with latest, search and text reading', '作品编号无效': 'Invalid work ID', '章节编号无效': 'Invalid chapter ID', '小说列表解析失败': 'Failed to parse the novel list', '小说不存在': 'Novel not found', '小说正文为空或受限': 'The chapter text is empty or restricted', '未知列表': 'Unknown list', '标签': 'Tags', '作者': 'Author'},
    'es': {'中文免费小说，支持最新、搜索与正文阅读': 'Novelas chinas gratuitas con novedades, búsqueda y lectura', '作品编号无效': 'ID de obra no válido', '章节编号无效': 'ID de capítulo no válido', '小说列表解析失败': 'Error al analizar la lista de novelas', '小说不存在': 'Novela no encontrada', '小说正文为空或受限': 'El texto del capítulo está vacío o restringido', '未知列表': 'Lista desconocida', '标签': 'Etiquetas', '作者': 'Autor'},
    'ru': {'中文免费小说，支持最新、搜索与正文阅读': 'Китайские бесплатные романы: новинки, поиск и чтение', '作品编号无效': 'Недопустимый ID работы', '章节编号无效': 'Недопустимый ID главы', '小说列表解析失败': 'Не удалось разобрать список романов', '小说不存在': 'Роман не найден', '小说正文为空或受限': 'Текст главы пуст или ограничен', '未知列表': 'Неизвестный список', '标签': 'Теги', '作者': 'Автор'},
    'ar': {'中文免费小说，支持最新、搜索与正文阅读': 'روايات صينية مجانية مع الجديد والبحث وقراءة النص', '作品编号无效': 'معرّف العمل غير صالح', '章节编号无效': 'معرّف الفصل غير صالح', '小说列表解析失败': 'فشل تحليل قائمة الروايات', '小说不存在': 'الرواية غير موجودة', '小说正文为空或受限': 'نص الفصل فارغ أو مقيّد', '未知列表': 'قائمة غير معروفة', '标签': 'الوسوم', '作者': 'المؤلف'},
  },
  key: 'alicesw', name: '爱丽丝书屋', version: '0.0.1', minAppVersion: '0.13.6',
  type: 'novel', category: 'novel', language: 'zh', color: '#8E44AD',
  homepage: BASE + '/',
  description: '中文免费小说，支持最新、搜索与正文阅读（中国内容）',
  domains: ['alicesw.com'],
  network: {mode: 'native', vpnHint: true},
  imageHeaders: {Referer: BASE + '/'},
  idPattern: '^\\d{1,9}$',
  defaultFeed: 'latest',
  feeds: [
    {key: 'latest', label: '最新连载'},
    {key: 'rankings', label: '排行榜'},
  ],
  searchHint: '用书名或作者名搜索',
  browseLayout: 'grid',

  async page(path) {
    const response = await this.http.get(BASE + path, {timeout: 30000});
    this.http.ensureOk(response);
    return response.body;
  },
  async listing(path, page, field) {
    const html = await this.page(path + (page > 1 ? (path.includes('?') ? '&' : '?') + 'page=' + page : ''));
    const text = flightText(html);
    // 列表在 flight 里是 {page,total,total_pages,data[]}，直接读比解析 DOM 全。
    const block = fieldAfter(text, field);
    const rows = Array.isArray(block?.data) ? block.data : [];
    const items = [];
    const seen = new Set();
    for (const row of rows) {
      const id = String(row?.book_no ?? '');
      if (!/^[1-9]\d{0,8}$/.test(id) || seen.has(id)) continue;
      const title = String(row.title || '').replace(/\s+/g, ' ').trim();
      if (!title) continue;
      seen.add(id);
      const words = Number(row.total_words);
      const chapters = Number(row.total_chapters);
      const meta = [String(row.category_name || '').trim(), Number.isFinite(words) && words > 0 ? (words >= 10000 ? (words / 10000).toFixed(1) + ' 万字' : words + ' 字') : '', Number.isFinite(chapters) && chapters > 1 ? chapters + ' 章' : '']
        .filter(Boolean).join(' · ');
      items.push({
        id,
        title,
        cover: coverOf(row),
        url: BASE + '/books/' + id,
        coverAspect: null,
        uploaded: String(row.last_chapter_updated_at || row.updated_at || ''),
        subtitle: meta,
        mediaKind: 'novel',
        language: 'zh',
        tags: [],
        authors: row.author_name ? [String(row.author_name)] : [],
      });
    }
    if (!items.length) throw Park.error('PARSE', '小说列表解析失败');
    const totalPages = Number(block?.total_pages);
    return {items, page, hasNext: Number.isSafeInteger(totalPages) && totalPages > 0 ? page < totalPages : items.length >= PER_PAGE};
  },
  async feed(key, req) {
    const page = pageOf(req.page);
    if (key === 'rankings') return this.listing('/rankings', page, 'ranks');
    if (key !== 'latest') throw Park.error('CONFIG', '未知列表');
    return this.listing('/search?sort=latest', page, 'results');
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return {items: [], page: 1, hasNext: false};
    return this.listing('/search?q=' + encodeURIComponent(keyword.slice(0, 60)), pageOf(req.page), 'results');
  },
  async detail(value) {
    const bookNo = bookNoOf(value);
    const html = await this.page('/books/' + bookNo);
    const text = flightText(html);
    const book = bookOf(text);
    if (!book || String(book.book_no || '') !== bookNo) throw Park.error('NOT_FOUND', '小说不存在');
    const title = String(book.title || '').trim();
    if (!title) throw Park.error('PARSE', '小说不存在');
    const tags = Array.isArray(book.tags) ? book.tags.map(String).filter(Boolean) : [];
    const category = String(book.category_name || '').trim();
    const allTags = category ? [category, ...tags] : tags;
    return {
      id: bookNo,
      title,
      cover: coverOf(book),
      url: BASE + '/books/' + bookNo,
      coverAspect: null,
      uploaded: String(book.updated_at || book.created_at || ''),
      subtitle: String(book.summary || '').slice(0, 120),
      mediaKind: 'novel',
      language: 'zh',
      authors: book.author_name ? [String(book.author_name)] : [],
      tags: allTags.length ? [{namespace: 'tags', label: '标签', tags: [...new Set(allTags)].map(name => ({name, keyword: name}))}] : [],
      description: String(book.summary || ''),
      chapters: await this.chaptersOfBook(bookNo, text, book),
    };
  },
  // 章节列表：详情页自带首尾若干条，条目不足总数时补齐完整目录。
  async chaptersOfBook(bookNo, text, book) {
    const total = totalOf(text);
    let rows = chapterRows(chaptersOf(text));
    if (total > rows.length) {
      const id = Number(book?.id);
      if (!Number.isSafeInteger(id) || id <= 0) return rows.length ? rows : null;
      let body = '';
      try {
        const response = await this.http.get(BASE + '/api/v1/books/' + id + '/chapters', {
          timeout: 25000,
          headers: {Accept: 'application/json', Referer: BASE + '/books/' + bookNo, ...READER_HEADERS},
        });
        if (response.status === 200) body = response.body;
      } catch (_) { body = ''; }
      if (body) {
        try {
          const full = chapterRows(JSON.parse(body));
          if (full.length) rows = full;
        } catch (_) { /* 目录拿不到就退回详情页自带部分 */ }
      }
    }
    if (!rows.length) return null;
    const seen = new Set();
    const unique = rows.filter(row => {
      if (seen.has(row.id)) return false;
      seen.add(row.id);
      return true;
    });
    return unique.length === 1 ? [{id: '_', title: unique[0].title || '正文'}] : unique;
  },
  // 阅读页正文不在 HTML 里：站点先签发短期票据，章节正文用 RC4 加密下发。
  // 票据请求带客户端标识与签名，签名是站内前端公开的两段 FNV-1a 运算。
  readerTicket: {
    token: '',
    expiresAt: 0,
    issuing: null,
  },
  fnv1a(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i) & 255;
      hash = Math.imul(hash, 0x1000193) >>> 0;
    }
    return hash >>> 0;
  },
  clientProof(ts, nonce) {
    const client = 'web-reader-1';
    const first = this.fnv1a('nb-rtk-v1:' + client + ':' + ts + ':' + nonce);
    const second = this.fnv1a('nb-rtk-v1#:' + nonce + ':' + ts + ':' + client + ':' + first.toString(16));
    return first.toString(16).padStart(8, '0') + second.toString(16).padStart(8, '0');
  },
  async ticket(call) {
    const now = Date.now();
    if (this.readerTicket.token && now < this.readerTicket.expiresAt - 60000) return this.readerTicket.token;
    if (this.readerTicket.issuing) return this.readerTicket.issuing;
    const issue = (async () => {
      const ts = Math.floor(now / 1000);
      const bytes = await Park.crypto.randomBytes(8);
      const nonce = bytes.map(value => Number(value).toString(16).padStart(2, '0')).join('');
      const response = await this.http.request({
        url: BASE + '/api/v1/reader/ticket',
        method: 'POST',
        timeout: 20000,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'X-Reader-Client': 'web-reader-1',
          Referer: BASE + '/',
          ...READER_HEADERS,
        },
        body: JSON.stringify({ts, nonce, sig: this.clientProof(ts, nonce)}),
      });
      this.http.ensureOk(response);
      const doc = response.json();
      const token = String(doc?.data?.token || doc?.token || '');
      const ttl = Number(doc?.data?.expires_in || doc?.expires_in || 1200);
      if (!token) throw Park.error('NETWORK', '站点请求失败');
      this.readerTicket.token = token;
      this.readerTicket.expiresAt = Date.now() + (Number.isFinite(ttl) && ttl > 60 ? ttl : 1200) * 1000;
      return token;
    })();
    this.readerTicket.issuing = issue;
    try { return await issue; } finally { this.readerTicket.issuing = null; }
  },
  rc4(bytes, key) {
    const schedule = new Uint8Array(256);
    for (let i = 0; i < 256; i += 1) schedule[i] = i;
    let j = 0;
    for (let i = 0; i < 256; i += 1) {
      j = (j + schedule[i] + key.charCodeAt(i % key.length)) & 255;
      const swap = schedule[i];
      schedule[i] = schedule[j];
      schedule[j] = swap;
    }
    let a = 0;
    j = 0;
    // 前端解码器先丢弃密钥流前 256 字节。
    for (let n = 0; n < 256; n += 1) {
      a = (a + 1) & 255;
      j = (j + schedule[a]) & 255;
      const swap = schedule[a];
      schedule[a] = schedule[j];
      schedule[j] = swap;
    }
    const out = new Uint8Array(bytes.length);
    for (let n = 0; n < bytes.length; n += 1) {
      a = (a + 1) & 255;
      j = (j + schedule[a]) & 255;
      const swap = schedule[a];
      schedule[a] = schedule[j];
      schedule[j] = swap;
      out[n] = bytes[n] ^ schedule[(schedule[a] + schedule[j]) & 255];
    }
    return out;
  },
  decodeChapter(encoded, nonce, token) {
    const clean = String(encoded || '').replace(/\s+/g, '');
    const bytes = Uint8Array.from(atob(clean), ch => ch.charCodeAt(0));
    const plain = this.rc4(bytes, 'nb-rs-v1:' + nonce + ':' + token);
    // 严格 UTF-8：出现替换字符说明密钥或数据不对。
    const text = new TextDecoder('utf-8', {fatal: true}).decode(plain);
    return text;
  },
  async textChapter(value, chapterId) {
    const bookNo = bookNoOf(value);
    // 章节 id 由 detail 里的 initialChapters 提供；没有章节时按作品编号取第一章。
    let target = chapterId && chapterId !== '_' ? chapterIdOf(chapterId) : '';
    if (!target) {
      const html = await this.page('/books/' + bookNo);
      const rows = chaptersOf(flightText(html));
      const first = rows[0];
      if (!first) throw Park.error('UNSUPPORTED', '小说正文为空或受限');
      target = String(first.id);
    }
    const token = await this.ticket();
    const response = await this.http.get(BASE + '/api/v1/chapters/' + target, {
      timeout: 25000,
      headers: {
        Accept: 'application/json',
        'X-Reader-Client': 'web-reader-1',
        'X-Reader-Token': token,
        'X-Reader-Shield': '1',
        Referer: BASE + '/read/' + target,
        ...READER_HEADERS,
      },
    });
    if (response.status === 403) throw Park.error('LOGIN_REQUIRED', '小说正文需要账号或站点权限');
    // 401 是站点对匿名读者的章节配额限制（前几章免费），按登录需求处理。
    if (response.status === 401) throw Park.error('LOGIN_REQUIRED', '小说正文需要账号或站点权限');
    this.http.ensureOk(response);
    let doc;
    try { doc = response.json(); } catch (_) { throw Park.error('PARSE', '小说正文格式无效'); }
    const data = doc?.data || doc;
    const chapter = data?.chapter || {};
    if (String(chapter.chapter_no || '') !== target) throw Park.error('NOT_FOUND', '章节编号无效');
    if (data.can_read !== true) throw Park.error('LOGIN_REQUIRED', '小说正文需要账号或站点权限');
    let body = '';
    if (typeof data.content === 'string' && data.content) {
      body = data.content;
    } else if (typeof data.content_encoded === 'string' && data.content_encoded) {
      try {
        body = this.decodeChapter(data.content_encoded, data.content_nonce, token);
      } catch (_) { throw Park.error('PARSE', '小说正文格式无效'); }
    }
    const paragraphs = paragraphsOf(body);
    if (!paragraphs.length) throw Park.error('PARSE', '小说正文为空或受限');
    const label = String(chapter.display_title || chapter.title || '').trim();
    return {
      title: label || '正文',
      paragraphs,
    };
  },
});
})();