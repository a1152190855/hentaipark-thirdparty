#!/usr/bin/env node
// 从 tools/source-templates/kvs.js 批量生成 KVS 系视频站点插件。
// 站点配置来自 .tmp-audit/kvs-sites.json（由探测结果整理而来）。
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = await readFile(path.join(root, 'tools', 'source-templates', 'kvs.js'), 'utf8');
const sites = JSON.parse(await readFile(path.join(root, '.tmp-audit', 'kvs-sites.json'), 'utf8'));

const LANG_CN = {
  zh: '中文', ja: '日文', ko: '韩文', th: '泰文', vi: '越南文', id: '印尼文',
  ar: '阿拉伯文', hi: '印地文', ru: '俄文', pt: '葡文', es: '西文', fr: '法文', en: '英文',
};
const REGION = {
  zh: '中国内容', ja: '日本内容', ko: '韩国内容', th: '泰国内容', vi: '越南内容',
  id: '印尼内容', ar: '中东内容', hi: '印度内容', ru: '俄语内容', pt: '葡语内容',
  es: '西语内容', fr: '法语内容',
};

function describe(site) {
  const langCn = LANG_CN[site.language] || '英文';
  const region = REGION[site.language] || '欧美内容';
  return `${langCn}视频站，${region}`;
}

function i18nBlock(site) {
  const desc = describe(site);
  const meaning = {
    zh: `${desc}，支持最新、热门与搜索`,
    'zh-Hant': `${desc}，支援最新、熱門與搜尋`,
    ja: `${desc}、最新・人気・検索に対応`,
    ko: `${desc}, 최신·인기·검색 지원`,
    en: `${desc} with latest, popular and search`,
    es: `${desc} con novedades, populares y búsqueda`,
    ru: `${desc}: новинки, популярное и поиск`,
    ar: `${desc} مع الجديد والأكثر شعبية والبحث`,
  };
  const out = {};
  for (const [code, text] of Object.entries(meaning)) {
    out[code] = {
      [desc]: text,
      '用标题关键词搜索': code === 'en' ? 'Search by title keyword' : '用标题关键词搜索',
      '视频编号无效': code === 'en' ? 'Invalid video ID' : '视频编号无效',
      '视频列表解析失败': code === 'en' ? 'Failed to parse the video list' : '视频列表解析失败',
      '视频页面解析失败': code === 'en' ? 'Failed to parse the video page' : '视频页面解析失败',
      '此视频没有可用的媒体地址': code === 'en' ? 'No playable media for this video' : '此视频没有可用的媒体地址',
      '未知列表': code === 'en' ? 'Unknown list' : '未知列表',
      '时长': code === 'en' ? 'Duration' : '时长',
      '清晰度': code === 'en' ? 'Quality' : '清晰度',
    };
  }
  return out;
}

function header(site) {
  const langCn = LANG_CN[site.language] || '英文';
  const region = REGION[site.language] || '欧美内容';
  const host = site.domains[0];
  const media = site.mediaHosts && site.mediaHosts.length
    ? `\n * 媒体文件放在 ${site.mediaHosts.join('、')}，播放时带上 Referer 防盗链。\n *`
    : '';
  const note = site.note ? `\n * ${site.note}` : '';
  const listPath = site.feeds[0].path;
  return `/*
 * ${site.name}（${host}）：${langCn}成人视频站。
 *
 * 站点是 KernelVideoSharing（KVS）模板，列表与详情结构一致：
 *   列表   ${listPath}
 *   详情   ${site.detailPath}
 *   播放   详情页里的 video_url / video_alt_url 变量，对应各清晰度 MP4 直链
 *   封面   列表卡片的缩略图，懒加载属性优先
 * 作品语言：${langCn}；内容归属：${region}。${media}${note}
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
    detailPath: site.detailPath,
    screenshotIndex: site.screenshotIndex,
    nextByCount: site.nextByCount,
    perPage: site.perPage,
    idPattern: site.idPattern,
    feeds: site.feeds,
    defaultFeed: site.feeds[0].key,
    searchPath: site.searchPath || '/search/{q}/{n}',
    searchHint: '用标题关键词搜索',
    imageHosts: site.mediaHosts && site.mediaHosts.length ? site.mediaHosts : undefined,
    i18n: i18nBlock(site),
  };
  let code = template.replace('__CONFIG__', JSON.stringify(config, null, 2));
  code = code.replace(/^\/\*[\s\S]*?\*\/\n/, header(site) + '\n');
  await writeFile(path.join(root, '.tmp-audit', 'generated', site.key + '.js'), code, 'utf8');
  written += 1;
}
console.log('已生成 ' + written + ' 个 KVS 视频插件');
