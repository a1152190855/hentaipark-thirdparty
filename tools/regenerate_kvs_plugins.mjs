#!/usr/bin/env node
// 用最新模板重写所有 KVS 插件，保留各站原有 CONFIG（名称、分类、描述、列表路径等）。
//
// 用途：模板调整（例如解析规则）后批量同步到已生成的插件。
// 这里只重写脚本，不动版本号：内容变化后由 tools/bump_changed_versions.mjs
// 对照线上已发布清单统一提升版本。
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const sources = path.join(root, 'assets', 'sources');
const template = await readFile(path.join(root, 'tools', 'source-templates', 'kvs.js'), 'utf8');
const manifestPath = path.join(sources, 'index.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

let count = 0;
for (const entry of manifest.sources) {
  const file = path.join(sources, entry.file);
  const code = await readFile(file, 'utf8');
  // 只有模板生成的站点才带这行注释，手写插件（e621、javdb 等）原样跳过。
  if (!code.includes('KernelVideoSharing（KVS）通用站点插件模板')) continue;
  const match = /const CONFIG = (\{[\s\S]*?\n\});/.exec(code);
  if (!match) continue;
  const config = JSON.parse(match[1]);
  const rendered = template.replace('__CONFIG__', () => JSON.stringify(config, null, 2));
  await writeFile(file, rendered, 'utf8');
  count += 1;
}

console.log(`已重写 ${count} 个 KVS 插件`);
