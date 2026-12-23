// 并发验证 WordPress 图集插件：列表、详情、章节一次跑完。
// 结果写入 test/wp_verify_result.json。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const official = path.resolve(here, '..', '..', 'Hentai-Park-alicesw');
process.env.PARK_RUNTIME_ROOT = official;
process.env.PARK_SOURCES_ROOT = path.resolve(here, '..', 'assets', 'sources');
process.env.PARK_TEST_PROXY = process.env.PARK_TEST_PROXY || process.env.HTTPS_PROXY || '';

const keys = fs.readFileSync(path.join(here, 'wp_keys.txt'), 'utf8').split('\n').filter(Boolean);
const host = await import(path.join(here, 'runner', 'host.mjs'));

async function check(key) {
  try {
    const { call } = await host.loadSource(key + '.js');
    const page1 = await call('feed', 'latest', { page: 1, options: {} });
    if (!page1.items.length) throw new Error('empty');
    const detail = await call('detail', page1.items[0].id);
    const chapter = await call('chapter', page1.items[0].id, '_');
    if (!chapter.pages?.length) throw new Error('no pages');
    return { key, ok: true, pages: chapter.pages.length, cover: !!detail.cover };
  } catch (error) {
    return { key, ok: false, error: `${error.code || ''} ${error.message}`.trim().slice(0, 50) };
  }
}

const results = [];
let index = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (index < keys.length) {
    const key = keys[index++];
    results.push(await check(key));
  }
}));

const ok = results.filter(row => row.ok);
const fail = results.filter(row => !row.ok);
fs.writeFileSync(path.join(here, 'wp_verify_result.json'), JSON.stringify({ ok, fail }, null, 1));
console.log(`通过 ${ok.length} 失败 ${fail.length}`);
for (const row of fail) console.log('FAIL', row.key, row.error);
