#!/usr/bin/env node
// 从 tools/source-templates/html-gallery.js 批量生成 HTML 图集/漫画站插件。
// 站点配置来自 .tmp-audit/html-sites.json（由缓存 HTML 画像整理而来）。
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = await readFile(path.join(root, 'tools', 'source-templates', 'html-gallery.js'), 'utf8');
const sites = JSON.parse(await readFile(path.join(root, '.tmp-audit', 'html-sites.json'), 'utf8'));

const LANG_CN = {
  zh: '中文', ja: '日文', ko: '韩文', th: '泰文', vi: '越南文', id: '印尼文',
  ar: '阿拉伯文', hi: '印地文', ru: '俄文', pt: '葡文', es: '西文', fr: '法文', en: '英文',
};
const REGION = {
  zh: '中国内容', ja: '日本内容', ko: '韩国内容', th: '泰国内容', vi: '越南内容',
  id: '印尼内容', ar: '中东内容', hi: '印度内容', ru: '俄语内容', pt: '葡语内容',
  es: '西语内容', fr: '法语内容',
};
// doujin 用「中文漫画」口径（用户要求：同人漫画区中文站要在描述里标明）。
function describe(site) {
  const langCn = LANG_CN[site.language] || '英文';
  const region = REGION[site.language] || '欧美内容';
  if (site.category === 'doujin') return site.language === 'zh' ? `中文漫画站，中国内容` : `${langCn}漫画站，${region}`;
  return site.language === 'zh' ? `中文图集站，中国内容` : `${langCn}图集站，${region}`;
}

function i18nBlock(site) {
  const desc = describe(site);
  const meaning = {
    zh: `${desc}，支持最新列表与搜索`,
    'zh-Hant': `${desc}，支援最新列表與搜尋`,
    ja: `${desc}、最新リストと検索に対応`,
    ko: `${desc}, 최신 목록과 검색 지원`,
    en: `${desc} with latest list and search`,
    es: `${desc} con lista de novedades y búsqueda`,
    ru: `${desc}: новый список и поиск`,
    ar: `${desc} مع أحدث قائمة والبحث`,
  };
  const out = {};
  for (const [code, text] of Object.entries(meaning)) {
    out[code] = {
      [desc]: text,
      '用标题关键词搜索': code === 'en' ? 'Search by title keyword' : '用标题关键词搜索',
      '作品编号无效': code === 'en' ? 'Invalid work ID' : '作品编号无效',
      '列表解析失败': code === 'en' ? 'Failed to parse the list' : '列表解析失败',
      '详情解析失败': code === 'en' ? 'Failed to parse the work page' : '详情解析失败',
      '此作品没有可读的图片': code === 'en' ? 'No readable images for this work' : '此作品没有可读的图片',
      '未知列表': code === 'en' ? 'Unknown list' : '未知列表',
      '标签': code === 'en' ? 'Tags' : '标签',
    };
  }
  return out;
}

function header(site) {
  const langCn = LANG_CN[site.language] || '英文';
  const region = REGION[site.language] || '欧美内容';
  const host = site.domains[0];
  const note = site.note ? `\n * ${site.note}` : '';
  const listPath = site.listPath;
  const searchPath = site.searchPath || '';
  return `/*
 * ${site.name}（${host}）：${LANG_CN[site.language] || '英文'}${site.category === 'doujin' ? '漫画' : '图集'}站。
 *
 * 站点解析自身 HTML，不依赖站点 REST 接口：
 *   列表   ${listPath}
 *   卡片   ${site.itemSelector}
 *   详情   ${site.detailNote || site.detailPath || '详情页链接，按章节链接展开'}
 *   章节   ${site.chapterNote || '章节页里的正文图片按顺序取'}
 * 作品语言：${langCn}；内容归属：${region}。${searchPath ? `\n * 搜索走 ${searchPath}。` : ''}${note}
 */`;
}

let written = 0;
for (const site of Object.values(sites)) {
  const config = {
    key: site.key,
    name: site.name,
    version: '0.0.1',
    category: site.category,
    color: site.color || '#455A64',
    language: site.language,
    description: describe(site),
    base: site.base,
    domains: site.domains,
    imageHosts: site.imageHosts && site.imageHosts.length ? site.imageHosts : undefined,
    imageHostMap: site.imageHostMap,
    listPath: site.listPath,
    listFirst: site.listFirst,
    searchPath: site.searchPath,
    perPage: site.perPage,
    itemSelector: site.itemSelector,
    titleSelector: site.titleSelector,
    metaSelector: site.metaSelector,
    detailSelector: site.detailSelector,
    detailCoverSelector: site.detailCoverSelector,
    chapterSelector: site.chapterSelector,
    imageSelector: site.imageSelector,
    tagSelector: site.tagSelector,
    detailTitleSelector: site.detailTitleSelector,
    noImageReferer: site.noImageReferer,
    ajaxChapters: site.ajaxChapters,
    idPattern: site.idPattern,
    searchHint: '用标题关键词搜索',
    i18n: i18nBlock(site),
  };
  let code = template.replace('__CONFIG__', JSON.stringify(config, null, 2));
  code = code.replace(/^\/\*[\s\S]*?\*\/\n/, header(site) + '\n');
  await writeFile(path.join(root, '.tmp-audit', 'generated-html2', site.key + '.js'), code, 'utf8');
  written += 1;
}
console.log('已生成 ' + written + ' 个 HTML 图集/漫画插件');
