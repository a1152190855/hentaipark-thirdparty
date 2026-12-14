#!/usr/bin/env node
// 用最新模板重写所有 WordPress 图集插件，保留各站原有 CONFIG（名称、分类、描述等）。
//
// 用途：模板调整（例如 per_page、请求字段）后批量同步到已生成的插件。
// 这里只重写脚本，不动版本号：内容变化后由 tools/bump_changed_versions.mjs
// 对照线上已发布清单统一提升版本，避免两边各自算版本导致漏更新。
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const sources = path.join(root, 'assets', 'sources');
const template = await readFile(path.join(root, 'tools', 'source-templates', 'wp-gallery.js'), 'utf8');
const manifestPath = path.join(sources, 'index.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

// per_page 统一回到模板默认值，去掉早期为慢站写下的个别覆盖。
const DROP = new Set(['perPage']);

let count = 0;
for (const entry of manifest.sources) {
  const file = path.join(sources, entry.file);
  const code = await readFile(file, 'utf8');
  const match = /const CONFIG = (\{[\s\S]*?\n\});/.exec(code);
  // 只处理模板生成的 WordPress 插件，手写插件原样跳过。
  if (!match || !code.includes('/wp-json/wp/v2')) continue;
  const config = JSON.parse(match[1]);
  for (const key of DROP) delete config[key];
  const rendered = template.replace('__CONFIG__', () => JSON.stringify(config, null, 2));
  await writeFile(file, rendered, 'utf8');
  count += 1;
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`已重写 ${count} 个 WordPress 插件`);
