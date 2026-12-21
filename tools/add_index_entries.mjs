#!/usr/bin/env node
// 把新插件写入 assets/sources/index.json。
// 既有条目顺序完全不动；新条目插入到所属分类那一段的末尾（该分类最后一个条目之后）。
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const indexPath = path.join(root, 'assets', 'sources', 'index.json');
const index = JSON.parse(await readFile(indexPath, 'utf8'));

// 新增站点：key -> { name, description, category, type }
const NEW = JSON.parse(await readFile(path.join(root, '.tmp-audit', 'new-index-entries.json'), 'utf8'));

let added = 0;
for (const [key, meta] of Object.entries(NEW)) {
  if (index.sources.some(s => s.key === key)) continue;
  const entry = {
    key,
    name: meta.name,
    version: meta.version || '0.0.1',
    minAppVersion: meta.minAppVersion || '0.13.6',
    type: meta.type,
    category: meta.category,
    file: key + '.js',
    description: meta.description,
  };
  // 找该分类最后一个条目的位置，插在它后面
  let last = -1;
  for (let i = 0; i < index.sources.length; i += 1) {
    if (index.sources[i].category === meta.category) last = i;
  }
  if (last < 0) {
    // 该分类还没有条目，追加到末尾
    index.sources.push(entry);
  } else {
    index.sources.splice(last + 1, 0, entry);
  }
  added += 1;
}

await writeFile(indexPath, JSON.stringify(index, null, 2) + '\n', 'utf8');
console.log('新增 ' + added + ' 个条目，清单共 ' + index.sources.length + ' 个');
