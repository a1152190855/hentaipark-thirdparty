/*
 * 2048AI（2048ai.vip）：麻豆传媒 AI 视频、国产自拍、黑料吃瓜与成人短剧站。
 *
 * 数据走官方 JSON API（https://mdaiapi.2346dv1m.work/api/v1）：
 *   - 最新 / 热门视频：GET /videos?page=N&size=20&sortBy=latest|views[&categoryId=...]
 *   - 视频分类：GET /categories?type=video
 *   - 吃瓜帖子：GET /posts?page=N&size=20&sort=latest|hot|recommend（默认包含 8700+ 图文/吃瓜视频）
 *   - 关键词搜索：GET /search?productId=1&q=<关键词>&page=N&size=20&contentType=all|video|drama
 *   - 封面与配图解密：原图经 XOR-2020-zq3-888 处理，统一通过 /image/proxy?path=<relPath>&size=original 输出标准图片
 *   - 视频流播放：通过 /m3u8/proxy?path=<relPath> 获取带签名分片的 HLS 清单
 * 作品语言：中文；内容归属：中国内容。
 */
(function () {
'use strict';

const SITE = 'https://2048ai.vip';
const API = 'https://mdaiapi.2346dv1m.work/api/v1';
const MEDIA_ORIGIN = 'https://madou.ymkizv84.work';
const PAGE_SIZE = 20;
const catCache = { at: 0, values: [] };

const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function validId(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^(?:(?:v|p|d):)?[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function parseRef(value) {
  const id = validId(value);
  if (id.startsWith('p:')) return { kind: 'post', num: id.slice(2), id };
  if (id.startsWith('d:')) return { kind: 'drama', num: id.slice(2), id };
  if (id.startsWith('v:')) return { kind: 'video', num: id.slice(2), id };
  return { kind: 'video', num: id, id };
}

function mediaPath(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  try {
    const u = /^https?:\/\//i.test(text) ? new URL(text) : new URL(text, MEDIA_ORIGIN + '/');
    return u.pathname.replace(/^\/+/, '');
  } catch (_) { return ''; }
}

function imageUrl(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  if (/\/api\/v1\/image\/proxy/i.test(text)) {
    try {
      const u = new URL(text, API);
      return Park.url.parse(u.href, API, [u.hostname])?.href || '';
    } catch (_) { return ''; }
  }
  const rel = mediaPath(text);
  if (!rel) return '';
  // hr-ai 目录图片在 image/proxy 上会返回 502，直接走原图代理前确认前缀；其余 jhimage/jhcomics/lsjimage/sp* 均由 image/proxy 解密为合法 JPEG/WebP/PNG。
  if (rel.startsWith('hr-ai/')) {
    return Park.url.parse(MEDIA_ORIGIN + '/' + rel, MEDIA_ORIGIN, [new URL(MEDIA_ORIGIN).hostname])?.href || '';
  }
  const url = `${API}/image/proxy?path=${encodeURIComponent(rel)}&size=original`;
  return Park.url.parse(url, API, [new URL(API).hostname])?.href || '';
}

function m3u8ProxyUrl(raw) {
  const rel = mediaPath(raw);
  if (!rel) return '';
  if (/\/api\/v1\/m3u8\/proxy/i.test(String(raw || ''))) {
    try {
      const u = new URL(raw, API);
      return Park.url.parse(u.href, API, [u.hostname])?.href || '';
    } catch (_) { return ''; }
  }
  const url = `${API}/m3u8/proxy?path=${encodeURIComponent(rel)}`;
  return Park.url.parse(url, API, [new URL(API).hostname])?.href || '';
}

function formatDuration(sec) {
  const n = Math.floor(Number(sec) || 0);
  if (n <= 0) return undefined;
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = n % 60;
  const pad = v => String(v).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function videoWorkItem(row) {
  if (!row || !row.id || !row.title) return null;
  const id = `v:${row.id}`;
  return {
    id,
    title: String(row.title).trim(),
    cover: imageUrl(row.coverUrl),
    url: `${SITE}/media/videos/${row.id}`,
    coverAspect: 16 / 9,
    duration: formatDuration(row.durationSec),
    uploaded: String(row.publishedAt || ''),
    subtitle: String(row.categoryName || row.authorName || '').trim(),
    mediaKind: 'video',
    tags: [],
    authors: row.authorName ? [String(row.authorName).trim()] : [],
  };
}

function postWorkItem(row) {
  if (!row || !row.id || !row.title) return null;
  const id = `p:${row.id}`;
  const cover = imageUrl(row.coverUrl) || (Array.isArray(row.images) && row.images[0] ? imageUrl(row.images[0]) : '');
  const imgs = Array.isArray(row.images) ? row.images.map(imageUrl).filter(Boolean).slice(0, 4) : [];
  return {
    id,
    title: String(row.title).trim(),
    cover: cover || imgs[0] || '',
    coverImages: imgs.length ? imgs : undefined,
    url: `${SITE}/media/posts/${row.id}`,
    coverAspect: 16 / 9,
    uploaded: String(row.publishedAt || ''),
    subtitle: String(row.categoryName || '').trim(),
    mediaKind: row.videoUrl ? 'video' : 'comic',
    pages: Array.isArray(row.images) ? row.images.length : 0,
    tags: [],
    authors: [],
  };
}

function dramaWorkItem(row) {
  if (!row || !row.id || !row.title) return null;
  const id = `d:${row.id}`;
  return {
    id,
    title: String(row.title).trim(),
    cover: imageUrl(row.coverUrl),
    url: `${SITE}/media/short-dramas/${row.id}/episodes/1`,
    coverAspect: 3 / 4,
    uploaded: String(row.publishedAt || ''),
    subtitle: row.episodeCount ? `共 ${row.episodeCount} 集` : '',
    mediaKind: 'video',
    tags: [],
    authors: [],
  };
}

Park.register({
  i18n: {
    'zh-Hant': {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '中文原創 AI 影片、吃瓜黑料與國產成人站，中國內容',
      '最新视频': '最新影片',
      '热门视频': '熱門影片',
      '黑料吃瓜': '黑料吃瓜',
      '分类': '分類',
      '搜索标题或关键词': '搜尋標題或關鍵詞',
      '作品编号无效': '作品編號無效',
      '站点返回数据无效': '站點返回數據無效',
      '此作品没有可用的播放地址': '此作品沒有可用的播放位址',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    ja: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '中国語 AI 生成アダルト動画・ゴシップ・国産コンテンツ',
      '最新视频': '最新動画',
      '热门视频': '人気動画',
      '黑料吃瓜': '記事・ゴシップ',
      '分类': 'カテゴリ',
      '搜索标题或关键词': 'キーワードで検索',
      '作品编号无效': '作品IDが無効です',
      '站点返回数据无效': 'サイトの応答データが不正です',
      '此作品没有可用的播放地址': '再生可能な動画URLがありません',
      '未知列表': '不明なリストです',
      '标签': 'タグ',
    },
    ko: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '중국어 AI 성인 동영상·가십·자체 제작 콘텐츠',
      '最新视频': '최신 영상',
      '热门视频': '인기 영상',
      '黑料吃瓜': '가십 포스트',
      '分类': '분류',
      '搜索标题或关键词': '제목이나 키워드로 검색',
      '作品编号无效': '작품 ID가 유효하지 않습니다',
      '站点返回数据无效': '사이트 응답 데이터가 올바르지 않습니다',
      '此作品没有可用的播放地址': '재생 가능한 영상 주소가 없습니다',
      '未知列表': '알 수 없는 목록입니다',
      '标签': '태그',
    },
    en: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Chinese AI adult videos, gossip feeds and homemade content',
      '最新视频': 'Latest Videos',
      '热门视频': 'Popular Videos',
      '黑料吃瓜': 'Gossip Posts',
      '分类': 'Category',
      '搜索标题或关键词': 'Search by title or keyword',
      '作品编号无效': 'Invalid work ID',
      '站点返回数据无效': 'Invalid site response data',
      '此作品没有可用的播放地址': 'No playable stream available',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
    es: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Vídeos chinos de IA para adultos y publicaciones con reproductor HLS',
      '最新视频': 'Últimos vídeos',
      '热门视频': 'Populares',
      '黑料吃瓜': 'Publicaciones',
      '分类': 'Categoría',
      '搜索标题或关键词': 'Buscar por título o palabra clave',
      '作品编号无效': 'ID de obra no válido',
      '站点返回数据无效': 'Datos de respuesta no válidos',
      '此作品没有可用的播放地址': 'No hay reproducción disponible',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
    },
    ru: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Китайские ИИ-видео для взрослых, сплетни и домашний контент',
      '最新视频': 'Новые видео',
      '热门视频': 'Популярное',
      '黑料吃瓜': 'Публикации',
      '分类': 'Категория',
      '搜索标题或关键词': 'Поиск по названию или ключевому слову',
      '作品编号无效': 'Недопустимый ID',
      '站点返回数据无效': 'Некорректный ответ сайта',
      '此作品没有可用的播放地址': 'Нет доступного видеопотока',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
    },
    ar: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'مقاطع فيديو صينية بالذكاء الاصطناعي ومنشورات للبالغين',
      '最新视频': 'أحدث الفيديوهات',
      '热门视频': 'الأكثر مشاهدة',
      '黑料吃瓜': 'المنشورات',
      '分类': 'التصنيف',
      '搜索标题或关键词': 'ابحث بالعنوان أو الكلمة المفتاحية',
      '作品编号无效': 'معرف غير صالح',
      '站点返回数据无效': 'بيانات استجابة غير صالحة',
      '此作品没有可用的播放地址': 'لا يوجد بث متاح',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
    },
  },
  key: 'ai2048',
  name: '2048AI',
  version: '0.0.1',
  minAppVersion: '0.13.6',
  type: 'video',
  category: 'adult',
  color: '#EC4899',
  language: 'zh',
  description: '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容',
  homepage: SITE + '/media/posts',
  domains: ['2048ai.vip', 'mdaiapi.2346dv1m.work'],
  network: { mode: 'native', vpnHint: true },
  media: { mode: 'native', scope: 'session', origin: SITE },
  imageHeaders: { Referer: SITE + '/' },
  linkPatterns: [
    '2048ai\\.vip/(?:media/)?videos/(\\d+)',
    '2048ai\\.vip/(?:media/)?posts/(\\d+)',
  ],
  idPattern: '^(?:(?:v|p|d):)?\\d{1,12}$',
  defaultFeed: 'posts',
  feeds: [
    { key: 'posts', label: '黑料吃瓜' },
    { key: 'latest', label: '最新视频' },
    { key: 'hot', label: '热门视频' },
    {
      key: 'category',
      label: '分类',
      options: [{ key: 'category', label: '分类', type: 'select', default: '', dynamic: true, values: [] }],
    },
  ],
  searchHint: '搜索标题或关键词',
  browseLayout: 'grid',

  async apiJson(path, params = {}) {
    const res = await this.http.json(API + path, {
      params,
      timeout: 25000,
      headers: { Accept: 'application/json', Referer: SITE + '/' },
    });
    if (!res || res.code !== 200 || res.data === undefined) {
      throw Park.error('PARSE', '站点返回数据无效');
    }
    return res.data;
  },

  async categoryChoices() {
    if (catCache.values.length && Date.now() - catCache.at < 120000) return catCache.values;
    const rows = await this.apiJson('/categories', { type: 'video' });
    if (!Array.isArray(rows) || !rows.length) throw Park.error('PARSE', '站点返回数据无效');
    const values = rows
      .filter(c => c && c.enabled !== false && c.id && c.name)
      .map(c => ({ value: String(c.id), label: String(c.name).trim() }));
    catCache.at = Date.now();
    catCache.values = values;
    return values;
  },

  async filterOptions(req) {
    if (req.filter !== 'category') throw Park.error('CONFIG', '未知列表');
    return [{ value: '', label: '全部' }, ...(await this.categoryChoices())];
  },

  async feed(key, req = {}) {
    const page = pageOf(req.page);
    if (key === 'posts') {
      const data = await this.apiJson('/posts', { page, size: PAGE_SIZE, sort: 'latest' });
      const items = (data.items || []).map(postWorkItem).filter(Boolean);
      const totalPages = Number(data.totalPages || 0);
      return {
        items,
        page,
        totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : items.length >= PAGE_SIZE,
      };
    }
    if (key === 'latest' || key === 'hot' || key === 'category') {
      const params = { page, size: PAGE_SIZE, sortBy: key === 'hot' ? 'views' : 'latest' };
      if (key === 'category') {
        const cat = String(req.options?.category || '').trim();
        if (cat) {
          if (!/^\d{1,6}$/.test(cat)) throw Park.error('CONFIG', '未知列表');
          params.categoryId = Number(cat);
        }
      }
      const data = await this.apiJson('/videos', params);
      const items = (data.items || []).map(videoWorkItem).filter(Boolean);
      const totalPages = Number(data.totalPages || 0);
      return {
        items,
        page,
        totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : items.length >= PAGE_SIZE,
      };
    }
    throw Park.error('CONFIG', '未知列表');
  },

  async search(req = {}) {
    const keyword = String(req.keyword || '').trim();
    if (!keyword) return { items: [], page: 1, hasNext: false };
    const page = pageOf(req.page);
    const data = await this.apiJson('/search', {
      productId: 1,
      q: keyword.slice(0, 100),
      page,
      size: PAGE_SIZE,
      contentType: 'all',
      sortBy: 'relevance',
    });
    const items = (data.items || []).map(row => {
      if (row.contentType === 'drama') return dramaWorkItem(row);
      return videoWorkItem(row);
    }).filter(Boolean);
    const totalPages = Number(data.totalPages || 0);
    return {
      items,
      page,
      totalPages: totalPages || undefined,
      hasNext: totalPages ? page < totalPages : items.length >= PAGE_SIZE,
    };
  },

  async detail(value) {
    const ref = parseRef(value);
    if (ref.kind === 'post') {
      const d = await this.apiJson('/posts/' + ref.num);
      const title = String(d.title || '').trim();
      if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
      const imgs = Array.isArray(d.images) ? d.images.map(imageUrl).filter(Boolean) : [];
      const cover = imageUrl(d.coverUrl) || imgs[0] || '';
      const tags = (Array.isArray(d.tags) ? d.tags : [])
        .map(t => typeof t === 'string' ? t : t?.name)
        .filter(Boolean)
        .map(name => ({ name: String(name), keyword: String(name) }));
      const desc = String(d.content || '').replace(/\n{3,}/g, '\n\n').slice(0, 4000);
      return {
        id: ref.id,
        title,
        cover,
        images: imgs,
        url: `${SITE}/media/posts/${ref.num}`,
        coverAspect: 16 / 9,
        uploaded: String(d.publishedAt || ''),
        subtitle: String(d.categoryName || '').trim(),
        description: desc,
        mediaKind: d.videoUrl ? 'video' : 'comic',
        tags: tags.length ? [{ namespace: 'tags', label: '标签', tags }] : [],
        authors: [],
        chapters: null,
      };
    }
    if (ref.kind === 'drama') {
      const d = await this.apiJson('/short-dramas/' + ref.num, { productId: 1 });
      const title = String(d.title || '').trim();
      if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
      const eps = Array.isArray(d.episodes) ? d.episodes : [];
      let cover = imageUrl(d.coverUrl);
      // hr-ai 短剧封面代理返回 502 时，回退取第 1 集视频的加密封面（走 jhimage 代理可正常解码）。
      if ((!cover || cover.includes('/hr-ai/')) && eps[0]?.videoId) {
        try {
          const ep = await this.apiJson('/videos/' + eps[0].videoId);
          const epCov = imageUrl(ep.coverUrl);
          if (epCov) cover = epCov;
        } catch (_) {}
      }
      const chapters = eps.map(ep => ({
        id: `v:${ep.videoId}`,
        title: String(ep.titleOverride || ep.title || `第 ${ep.episodeNo || 1} 集`).trim(),
      }));
      return {
        id: ref.id,
        title,
        cover,
        url: `${SITE}/media/short-dramas/${ref.num}/episodes/1`,
        coverAspect: 3 / 4,
        uploaded: String(d.publishedAt || ''),
        subtitle: eps.length ? `共 ${eps.length} 集` : '',
        description: String(d.description || '').slice(0, 4000),
        mediaKind: 'video',
        tags: [],
        authors: [],
        chapters: chapters.length ? chapters : null,
      };
    }
    const d = await this.apiJson('/videos/' + ref.num);
    const title = String(d.title || '').trim();
    if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
    const tags = (Array.isArray(d.tags) ? d.tags : [])
      .map(t => typeof t === 'string' ? t : t?.name)
      .filter(Boolean)
      .map(name => ({ name: String(name), keyword: String(name) }));
    return {
      id: ref.id,
      title,
      cover: imageUrl(d.coverUrl),
      url: `${SITE}/media/videos/${ref.num}`,
      coverAspect: 16 / 9,
      duration: formatDuration(d.durationSec),
      uploaded: String(d.publishedAt || ''),
      subtitle: String(d.categoryName || '').trim(),
      description: String(d.description || '').slice(0, 4000),
      mediaKind: 'video',
      tags: tags.length ? [{ namespace: 'tags', label: '标签', tags }] : [],
      authors: d.authorName ? [String(d.authorName).trim()] : [],
      chapters: null,
    };
  },

  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const ref = parseRef(value);
    if (ref.kind !== 'post') throw Park.error('UNSUPPORTED', '此作品没有可用的图片');
    const d = await this.apiJson('/posts/' + ref.num);
    const imgs = Array.isArray(d.images) ? d.images.map(imageUrl).filter(Boolean) : [];
    const pages = (imgs.length ? imgs : [imageUrl(d.coverUrl)].filter(Boolean)).map(url => ({
      url,
      headers: { Referer: SITE + '/' },
    }));
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可用的图片');
    return { pages };
  },

  async videos(value, episodeId = '_') {
    let ref = parseRef(value);
    if (episodeId && episodeId !== '_') {
      ref = parseRef(episodeId);
    }
    let videoUrl = '';
    if (ref.kind === 'post') {
      const d = await this.apiJson('/posts/' + ref.num);
      videoUrl = d.videoUrl || '';
    } else if (ref.kind === 'drama') {
      const d = await this.apiJson('/short-dramas/' + ref.num, { productId: 1 });
      videoUrl = d.episodes?.[0]?.videoUrl || d.previewVideoUrl || '';
    } else {
      const d = await this.apiJson('/videos/' + ref.num);
      videoUrl = d.videoUrl || '';
    }
    const stream = m3u8ProxyUrl(videoUrl);
    if (!stream) throw Park.error('UNSUPPORTED', '此作品没有可用的播放地址');
    return [{
      url: stream,
      label: '原画',
      format: /\.mp4(?:\?|$)/i.test(stream) ? 'mp4' : 'hls',
      preferred: true,
      headers: { Referer: SITE + '/' },
    }];
  },
});
})();
