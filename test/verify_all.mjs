// 并发全量验证：所有插件同时跑，结果写入 test/full_verify_result.json。
import fs from 'node:fs';
import { verifyNovel } from './runner/novel.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const official = path.resolve(here, '..', '..', 'Hentai-Park-alicesw');
process.env.PARK_RUNTIME_ROOT = official;
process.env.PARK_SOURCES_ROOT = path.resolve(here, '..', 'assets', 'sources');
process.env.PARK_TEST_PROXY = process.env.PARK_TEST_PROXY || process.env.HTTPS_PROXY || '';

const { loadSource, probeImage } = await import(path.join(here, 'runner', 'host.mjs'));
const manifest = JSON.parse(fs.readFileSync(path.join(here, '..', 'assets', 'sources', 'index.json'), 'utf8'));

// 个别站点 CDN 对图片返回 text/plain 之类的 Content-Type，甚至完全不返回；
// 实际字节是正常图片；与官方运行时一致，按魔数判定（见 test/verify.mjs 的 isImageProbe）。
function isImageProbe(probe, url) {
  if (/^image\//.test(String(probe.type || ''))) return true;
  const head = String(probe.head || '').toLowerCase();
  if (head.startsWith('ffd8') || head.startsWith('474946') || head.startsWith('89504e47')
    || head.startsWith('52494646') || head.startsWith('3f3f3f')) return true;
  return /\.avif|\.heic|\.heif(?:\?|$)/i.test(String(url || ''));
}

async function verify(key) {
  const steps = [];
  const record = (step, ok, detail) => steps.push({ step, ok, detail });
  try {
    const { manifest: m, call } = await loadSource(key + '.js');
    const page1 = await call('feed', m.defaultFeed, { page: 1, options: {} });
    record('feed', page1.items.length > 0, `${page1.items.length} 条`);
    if (!page1.items.length) return { key, ok: false, steps };

    if (page1.hasNext) {
      const page2 = await call('feed', m.defaultFeed, { page: 2, cursor: page1.cursor, options: {} });
      const overlap = page2.items.filter(i => page1.items.some(f => f.id === i.id)).length;
      const identical = overlap === page2.items.length && overlap === page1.items.length;
      record('page2', page2.items.length > 0 && !identical, `${page2.items.length} 条 重复=${overlap}`);
    }

    const first = page1.items[0];
    const detail = await call('detail', first.id);
    record('detail', !!detail.title, String(detail.title).slice(0, 30));

    const cover = detail.cover || first.cover;
    if (cover) {
      // 单张图片偶发连接重置时重试一次，避免整站验证被单次抖动打断。
      let probe = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          probe = await probeImage(cover, m.imageHeaders || {});
          break;
        } catch (_) {
          // 重试。
        }
      }
      if (!probe) {
        record('cover', false, '请求失败');
      } else {
        record('cover', probe.status === 200 && isImageProbe(probe, cover) && probe.bytes > 1000,
          `${probe.status} ${probe.type} ${probe.bytes}B`);
      }
    }

    if (m.type === 'novel') {
      const result = await verifyNovel(call, first.id, detail);
      record('textChapter', result.ok, result.detail);
    } else if (m.capabilities.videos) {
      const media = await call('videos', first.id, '_');
      record('videos', Array.isArray(media) && media.length > 0 && !!media[0].url,
        `${Array.isArray(media) ? media.length : 0} 路`);
    } else if (m.capabilities.chapter) {
      const chapter = await call('chapter', first.id, '_');
      const pages = chapter.pages || [];
      record('chapter', !!pages[0]?.url, `${pages.length} 页`);
      let usable = false;
      for (const page of pages.slice(0, 5)) {
        if (!page?.url) continue;
        let probe = null;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            probe = await probeImage(page.url, page.headers || m.imageHeaders || {});
            break;
          } catch (_) {
            // 重试。
          }
        }
        if (!probe) continue;
        if (probe.status === 200 && isImageProbe(probe, page.url) && probe.bytes > 1000) {
          usable = true;
          record('page image', true, `${probe.status} ${probe.type} ${probe.bytes}B`);
          break;
        }
      }
      if (!usable) record('page image', false, '前 5 页均不可用');
    }
    return { key, ok: steps.every(s => s.ok), steps };
  } catch (error) {
    record('error', false, `${error.code || ''} ${error.message}`.trim().slice(0, 60));
    return { key, ok: false, steps };
  }
}

const keys = manifest.sources.map(s => s.key);
const results = [];
let index = 0;
// 8 并发曾被出口节点限流（大批 ECONNRESET/NETWORK，单站复测全过），降到 3。
await Promise.all(Array.from({ length: 3 }, async () => {
  while (index < keys.length) {
    const key = keys[index++];
    results.push(await verify(key));
  }
}));

const failed = results.filter(r => !r.ok);
fs.writeFileSync(path.join(here, 'full_verify_result.json'), JSON.stringify({ results, failed }, null, 1));
console.log(`站点 ${results.length}，通过 ${results.length - failed.length}，失败 ${failed.length}`);
for (const row of failed) {
  const bad = row.steps.filter(s => !s.ok).map(s => `${s.step}:${s.detail}`).join(' | ');
  console.log('FAIL', row.key, bad.slice(0, 90));
}
