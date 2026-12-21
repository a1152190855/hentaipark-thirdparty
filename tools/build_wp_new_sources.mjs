#!/usr/bin/env node
// 从 tools/source-templates/wp-gallery.js 批量生成 WordPress 图集站点插件。
// 新增站点时只改下面的 SITES 表，然后重跑本脚本。
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = await readFile(path.join(root, 'tools', 'source-templates', 'wp-gallery.js'), 'utf8');

// 站点配置由 .tmp-audit/wp-sites.json 提供（语言判定与描述在那边统一生成）。
const sites = JSON.parse(await readFile(path.join(root, '.tmp-audit', 'wp-sites.json'), 'utf8'));

const LANG_CN = {
  zh: '中文', ja: '日文', ko: '韩文', th: '泰文', vi: '越南文', id: '印尼文',
  ar: '阿拉伯文', hi: '印地文', ru: '俄文', pt: '葡文', es: '西文', fr: '法文', en: '英文',
};

// 内容归属：中文站写「中国内容」，其余按语言与站点类型写。
function regionOf(site) {
  const byLang = {
    zh: '中国内容', ja: '日本内容', ko: '韩国内容', th: '泰国内容', vi: '越南内容',
    id: '印尼内容', ar: '中东内容', hi: '印度内容', ru: '俄语内容', pt: '葡语内容',
    es: '西语内容', fr: '法语内容',
  };
  return byLang[site.language] || '欧美内容';
}

// 描述：中文站直接说明是中文漫画/图集；其余写「XX 漫画站，YY 内容」。
function describe(site) {
  const kind = site.category === 'doujin' ? '漫画' : '图集';
  const langCn = LANG_CN[site.language] || '英文';
  if (site.language === 'zh') return `中文${kind}站，${regionOf(site)}`;
  return `${langCn}${kind}站，${regionOf(site)}`;
}

// 八语言说明：正文里每条文案都要给出对应译文。
function i18nBlock(site) {
  const kind = site.category === 'doujin' ? '漫画' : '图集';
  const langCn = LANG_CN[site.language] || '英文';
  const desc = describe(site);
  const meaning = {
    zh: `${langCn}${kind}站，按分类浏览与搜索`,
    'zh-Hant': `${langCn}${kind}站，分類瀏覽與搜尋`,
    ja: `${langCn}${kind}サイト、カテゴリ表示と検索に対応`,
    ko: `${langCn}${kind} 사이트, 카테고리 탐색과 검색 지원`,
    en: `${langCn} ${kind} site with category browsing and search`,
    es: `Sitio de ${kind} en ${langCn}, con navegación por categorías y búsqueda`,
    ru: `Сайт ${kind} (${langCn}), категории и поиск`,
    ar: `موقع ${kind} بلغة ${langCn}، تصفح حسب الفئة والبحث`,
  };
  const out = {};
  for (const [code, text] of Object.entries(meaning)) {
    out[code] = {
      [desc]: text,
      '用标题关键词搜索': code === 'en' ? 'Search by title keyword' : '用标题关键词搜索',
      '作品编号无效': code === 'en' ? 'Invalid work ID' : '作品编号无效',
      '站点返回的数据无效': code === 'en' ? 'The site returned invalid data' : '站点返回的数据无效',
      '未知列表': code === 'en' ? 'Unknown list' : '未知列表',
      '此作品没有可读的图片': code === 'en' ? 'No readable images for this work' : '此作品没有可读的图片',
      '标签': code === 'en' ? 'Tags' : '标签',
    };
  }
  return out;
}

// 文件头注释：把模板说明换成这个站点自己的说明。
function header(site) {
  const kind = site.category === 'doujin' ? '漫画' : '图集';
  const langCn = LANG_CN[site.language] || '英文';
  const host = site.domains[0];
  const lines = [
    '/*',
    ` * ${site.name}（${host}）：${langCn}${kind}站。`,
    ' *',
    ' * 数据走 WordPress REST 接口 /wp-json/wp/v2/posts，不解析站点 HTML，',
    ' * 因此不依赖页面版式，也不会被 Cloudflare 的前端校验挡住。',
    ' * 一个帖子就是一个作品，正文里的 <img> 按出现顺序作为章节页面。',
    ` * 作品语言：${langCn}；内容归属：${regionOf(site)}。`,
    ' *',
    ` * ${site.description}`,
    ' */',
  ];
  return lines.join('\n');
}

let written = 0;
for (const site of Object.values(sites)) {
  const config = {
    key: site.key,
    name: site.name,
    version: '0.0.1',
    category: site.category,
    color: site.color || '#546E7A',
    language: site.language,
    description: describe(site),
    base: site.base,
    domains: site.domains,
    proxyHosts: site.proxyHosts,
    searchHint: '用标题关键词搜索',
    i18n: i18nBlock(site),
  };
  let code = template.replace('__CONFIG__', JSON.stringify(config, null, 2));
  // 模板头注释替换成站点专属说明
  code = code.replace(/^\/\*[\s\S]*?\*\/\n/, header(site) + '\n');
  await writeFile(path.join(root, '.tmp-audit', 'generated', site.key + '.js'), code, 'utf8');
  written += 1;
}
console.log('已生成 ' + written + ' 个 WordPress 图集插件');
