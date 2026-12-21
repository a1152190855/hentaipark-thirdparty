#!/usr/bin/env node
// 把内容有变化的插件版本提升一档，保证已安装的用户能收到更新。
//
// 依据是线上已发布清单（sources 分支上的 index.json）：
// 脚本字节变了但版本号没变，应用侧不会提示更新，发布门禁也会拒绝。
//
// 用法：
//   node tools/bump_changed_versions.mjs
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const sources = path.join(root, 'assets', 'sources');
const manifestPath = path.join(sources, 'index.json');

const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');

let published = new Map();
try {
  const raw = execFileSync('git', ['show', 'refs/remotes/origin/sources:index.json'], {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  });
  for (const entry of JSON.parse(raw).sources) published.set(entry.key, entry);
} catch (_) {
  console.log('读取线上已发布清单失败，跳过版本比对');
}

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const bumped = [];
for (const entry of manifest.sources) {
  const old = published.get(entry.key);
  if (!old) continue;
  const code = await readFile(path.join(sources, entry.file));
  if (sha256(code) === String(old.sha256).toLowerCase()) continue;
  // 内容变了：版本号提升一档补丁号。
  const parts = String(old.version).split('.').map(Number);
  if (!parts.every(Number.isFinite)) continue;
  parts[2] += 1;
  const next = parts.join('.');
  if (entry.version === next) continue;
  entry.version = next;
  const file = path.join(sources, entry.file);
  const text = await readFile(file, 'utf8');
  // 脚本内部的 version 字段同步更新，两处必须一致。
  await writeFile(file, text.replace(/version:\s*'\d+\.\d+\.\d+'/,
    `version: '${next}'`).replace(/("version":\s*)"\d+\.\d+\.\d+"/, `$1"${next}"`), 'utf8');
  bumped.push(`${entry.key} ${old.version} -> ${next}`);
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`已提升 ${bumped.length} 个插件版本：`);
for (const line of bumped) console.log('  ' + line);
