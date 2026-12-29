#!/usr/bin/env node
// README 站点测评表同步：
//   1. 各分类小节标题里的站点数量
//   2. 新增站点在对应分类表里插入一行（按 key 字母序）
// 站点实测数据来自 .tmp-audit/readme-rows.json
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const readmePath = path.join(root, 'README.md');
let text = await readFile(readmePath, 'utf8');

const rows = JSON.parse(await readFile(path.join(root, '.tmp-audit', 'readme-rows.json'), 'utf8'));
// 清单总数从 index.json 取，readme-rows.json 只放本轮新增的行
const index = JSON.parse(await readFile(path.join(root, 'assets', 'sources', 'index.json'), 'utf8'));

const CAT_TITLE = {
  adult: '成人视频', gallery: '三次元图集', doujin: '本子 / 漫画', jav: 'JAV',
  recording: '录播', shortvideo: '短视频', illustration: '二次元图集', anime: '里番',
  game: '游戏', asmr: '音声', novel: '小说', live: '直播', feed: '吃瓜', aiDrama: 'AI 短剧',
};
const CAT_ORDER = ['adult', 'gallery', 'doujin', 'jav', 'recording', 'shortvideo',
  'illustration', 'anime', 'aiDrama', 'game', 'asmr', 'novel', 'live', 'feed'];

const countOf = category => index.sources.filter(s => s.category === category).length;
const cell = value => String(value ?? '').replace(/\|/g, '｜').replace(/\r?\n/g, ' ').trim();
const lines = text.split('\n');
let out = [];
let i = 0;
let currentCat = null;

while (i < lines.length) {
  const line = lines[i];
  // 分类小节标题：### 名称（category，N 个）
  const headMatch = /^### (.+)（([a-zA-Z]+)，(\d+) 个）$/.exec(line);
  if (headMatch) {
    const title = headMatch[1];
    const cat = headMatch[2];
    currentCat = CAT_TITLE[cat] === title ? cat : null;
    if (currentCat) {
      out.push(`### ${title}（${cat}，${countOf(cat)} 个）`);
      i += 1;
      // 表头两行
      out.push(lines[i]); i += 1;
      out.push(lines[i]); i += 1;
      // 表体：直到空行
      const body = [];
      while (i < lines.length && lines[i].trim()) { body.push(lines[i]); i += 1; }
      const existing = new Set(body.map(l => (/^\| `([a-z0-9_]+)`/.exec(l) || [])[1]).filter(Boolean));
      const added = rows.filter(x => x.category === cat && !existing.has(x.key));
      if (added.length) {
        // 只在既有行后面追加，不重排已有行，避免扰动历史顺序
        for (const r of added) {
          body.push(`| \`${r.key}\` | ${cell(r.name)} | ${cell(r.content)} | ${cell(r.region)} | ${cell(r.ms)} | ${cell(r.rank)} | ${cell(r.grade)} | ${cell(r.caps)} |`);
        }
      }
      out.push(...body);
      continue;
    }
  }
  out.push(line);
  i += 1;
}

text = out.join('\n');
const presentCats = new Set([...text.matchAll(/^### .+（([a-zA-Z]+)，\d+ 个）$/gm)].map(m => m[1]));
const extraLines = [];
for (const cat of CAT_ORDER) {
  if (presentCats.has(cat)) continue;
  const catRows = rows.filter(x => x.category === cat);
  if (!catRows.length && !countOf(cat)) continue;
  extraLines.push(`### ${CAT_TITLE[cat] || cat}（${cat}，${countOf(cat)} 个）`, '',
    '| key | 站点 | 内容 | 国家/地区 | 打开耗时 | 流量排名 | 推荐 | 能力 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of catRows) {
    extraLines.push(`| \`${r.key}\` | ${cell(r.name)} | ${cell(r.content)} | ${cell(r.region)} | ${cell(r.ms)} | ${cell(r.rank)} | ${cell(r.grade)} | ${cell(r.caps)} |`);
  }
  extraLines.push('');
}
if (extraLines.length) {
  const marker = '\n### 站点来源\n';
  const at = text.indexOf(marker);
  if (at < 0) throw new Error('README 找不到站点来源小节');
  text = text.slice(0, at) + '\n' + extraLines.join('\n') + text.slice(at);
}
const total = index.sources.length;
text = text.replace(/(本仓库提供另外 )\d+( 个)/, (s, a) => a + total + ' 个');
text = text.replace(/(共 )\d+( 个站点，按官方分类归组)/, (s, a) => a + total + ' 个站点，按官方分类归组');
text = text.replace(/\d+( 个站点全部在同一出口下实测)/, total + ' 个站点全部在同一出口下实测');

await writeFile(readmePath, text, 'utf8');
console.log('README 已更新，站点总数 ' + total);
