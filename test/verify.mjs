// 用官方运行时验证第三方插件：首页、分页、搜索、详情、封面解码、章节/媒体。
// 运行时与宿主取自官方仓库（只读），插件从本仓库加载。
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { verifyNovel } from './runner/novel.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const official = path.resolve(here, '..', '..', 'Hentai-Park-alicesw');
const sourcesRoot = path.resolve(here, '..', 'assets', 'sources');

process.env.PARK_RUNTIME_ROOT = official;
process.env.PARK_SOURCES_ROOT = sourcesRoot;
process.env.PARK_TEST_PROXY = process.env.PARK_TEST_PROXY || process.env.HTTPS_PROXY || '';

const { loadSource, probeImage } = await import(path.join(here, 'runner', 'host.mjs'));

const target = process.argv[2] || 'all';
// 与 index.json 保持一致的站点顺序。
const manifest = JSON.parse(fs.readFileSync(path.join(sourcesRoot, 'index.json'), 'utf8'));
const all = manifest.sources.map(entry => entry.key);
const keys = target === 'all' ? all : [target];

const rows = [];
function record(site, step, ok, detail) {
  rows.push({ site, step, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${site.padEnd(10)} ${step.padEnd(16)} ${detail}`);
}

// 个别站点 CDN 对图片返回 text/plain、text/base64.jpg 之类的 Content-Type，
// 甚至完全不返回；实际字节是正常图片；与官方运行时一致，按魔数（head 十六进制）判定。
function isImageProbe(probe, url) {
  if (/^image\//.test(String(probe.type || ''))) return true;
  const head = String(probe.head || '').toLowerCase();
  // JPEG / GIF / PNG / WEBP / SVG。
  if (head.startsWith('ffd8') || head.startsWith('474946') || head.startsWith('89504e47')
    || head.startsWith('52494646') || head.startsWith('3f3f3f')) return true;
  // AVIF / HEIC 是 ftyp 容器，头 4 字节只是盒子长度，靠扩展名区分。
  return /\.avif|\.heic|\.heif(?:\?|$)/i.test(String(url || ''));
}

for (const key of keys) {
  try {
    const { manifest, call } = await loadSource(key + '.js');
    console.log(`\n== ${manifest.key} ${manifest.version} ${manifest.type}/${manifest.category} ==`);

    const page1 = await call('feed', manifest.defaultFeed, { page: 1, options: {} });
    record(key, 'feed page1', page1.items.length > 0,
      `${page1.items.length} 条 hasNext=${page1.hasNext} 首条=${String(page1.items[0]?.title).slice(0, 30)}`);
    if (!page1.items.length) continue;

    if (page1.hasNext) {
      const page2 = await call('feed', manifest.defaultFeed, { page: 2, cursor: page1.cursor, options: {} });
      const overlap = page2.items.filter(item => page1.items.some(first => first.id === item.id)).length;
      // 原站列表随时可能插入新条目；X豆自己在会话内稳定去重，应严格无重叠。
      const acceptableOverlap = key === 'xidofoo' ? overlap === 0
        : !(overlap === page2.items.length && overlap === page1.items.length);
      record(key, 'feed page2', page2.items.length > 0 && acceptableOverlap,
        `${page2.items.length} 条 与第1页重复=${overlap}${key === 'xidofoo' ? '（要求零重复）' : ''}`);
    } else {
      record(key, 'feed page2', true, '跳过 hasNext=false');
    }

    if (manifest.capabilities.search) {
      // 用固定短词，避免首条标题里的特殊字符影响原站搜索。
      const word = 'test';
      const found = await call('search', { keyword: word, page: 1, filters: {}, options: {} });
      record(key, 'search', Array.isArray(found.items), `关键词=${word} 结果=${found.items.length}`);
    } else {
      record(key, 'search', true, '跳过 未声明');
    }

    const first = page1.items[0];
    const detail = await call('detail', first.id);
    record(key, 'detail', !!detail.title,
      `标题=${String(detail.title).slice(0, 36)} 标签组=${(detail.tags || []).length}`);

    const cover = detail.cover || first.cover;
    if (cover) {
      // 单张图片偶发连接重置时重试一次，避免整站验证被单次抖动打断。
      let probe = null, lastError = '';
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          probe = await probeImage(cover, manifest.imageHeaders || {});
          break;
        } catch (error) {
          lastError = `${error.code || ''} ${error.message || ''}`.trim();
        }
      }
      if (!probe) {
        record(key, 'cover', false, `请求失败 ${lastError.slice(0, 40)}`);
      } else {
        const ok = probe.status === 200 && isImageProbe(probe, cover) && probe.bytes > 1000;
        record(key, 'cover', ok, `${probe.status} ${probe.type} ${probe.bytes}B`);
      }
    } else if (manifest.type === 'novel') {
      record(key, 'cover', true, '使用文字封面');
    } else {
      record(key, 'cover', false, '无封面地址');
    }

    if (manifest.type === 'novel') {
      const result = await verifyNovel(call, first.id, detail);
      record(key, 'textChapter', result.ok, result.detail);
    } else if (manifest.capabilities.videos) {
      const media = await call('videos', first.id, '_');
      const firstMedia = Array.isArray(media) ? media[0] : null;
      record(key, 'videos', !!firstMedia?.url,
        `${Array.isArray(media) ? media.length : 0} 路 首选=${firstMedia?.label} format=${firstMedia?.format}`);
    } else if (manifest.capabilities.chapter) {
      const chapter = await call('chapter', first.id, '_');
      const pages = chapter.pages || [];
      record(key, 'chapter', !!pages[0]?.url, `${pages.length} 页`);
      // 原站可能个别图片文件缺失，检查前 5 页里是否至少有一张能解码。
      let usable = null, checked = 0;
      for (const page of pages.slice(0, 5)) {
        if (!page?.url) continue;
        checked += 1;
        let probe = null;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            probe = await probeImage(page.url, page.headers || manifest.imageHeaders || {});
            break;
          } catch (_) {
            // 单张图片连接失败时重试一次。
          }
        }
        if (!probe) continue;
        if (probe.status === 200 && isImageProbe(probe, page.url) && probe.bytes > 1000) {
          usable = probe;
          break;
        }
      }
      record(key, 'page image', !!usable,
        usable ? `${usable.status} ${usable.type} ${usable.bytes}B` : `前 ${checked} 页均不可用（原站文件缺失）`);
    } else {
      record(key, 'chapter/videos', true, '跳过 未声明');
    }
  } catch (error) {
    record(key, 'error', false, `${error.code || ''} ${error.message}`.trim());
  }
}

const failed = rows.filter(row => !row.ok);
console.log(`\n共 ${rows.length} 项，通过 ${rows.length - failed.length}，失败 ${failed.length}`);
if (failed.length) process.exitCode = 1;
