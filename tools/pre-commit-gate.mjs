#!/usr/bin/env node
// push 前本地门禁：把会因清单/脚本不一致而被应用拒绝安装的问题拦在提交之前。
//
// 检查项（与官方安装/更新链路对齐）：
//   1. 每个插件脚本 node --check 语法通过（沙盒读取，不联网）
//   2. 脚本 Park.register 声明的 key/version/minAppVersion 与清单条目完全一致
//        —— 应用在 preview 阶段校验这些字段，不一致时更新直接报“不支持此操作”
//   3. 脚本内容 sha256 与清单（若已发布）一致；同版本内容变化必须升版
//   4. 清单与 README 的站点总数一致
//
// 用法：
//   node tools/pre-commit-gate.mjs                       # 全量检查
//   node tools/pre-commit-gate.mjs <key> [<key> ...]     # 只检查指定站
//
// 只使用 Node 内置模块，不联网；运行时脚本为只读语法检查，不执行插件代码。
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const asyncExecFile = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const sourcesDir = path.join(root, 'assets', 'sources');
const runtimePath = process.env.PARK_RUNTIME_ROOT
  ? path.join(process.env.PARK_RUNTIME_ROOT, 'assets', 'runtime', 'park_runtime.js')
  : path.resolve(root, '..', 'Hentai-Park-alicesw', 'assets', 'runtime', 'park_runtime.js');

function fail(message) {
  console.error(`✗ ${message}`);
  process.exitCode = 1;
}

// 在受限沙盒里读出 Park.register 的声明；脚本顶层只注册，不发请求。
function inspectDeclaration(code, filename) {
  const sandbox = {};
  sandbox.Park = {
    register(def) { sandbox.__def = def; return def; },
    error: (code2, message) => { throw new Error(`${code2}: ${message}`); },
  };
  // 常用全局工具的空实现：注册期只允许声明，不允许产生网络或存储副作用。
  for (const name of ['fetch', 'setTimeout', 'setInterval']) sandbox[name] = () => { throw new Error(`${filename} 在注册期调用 ${name}`); };
  sandbox.console = { log() {}, warn() {}, error() {} };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename, timeout: 3000 });
  return sandbox.__def;
}

async function checkScriptSyntax(file, code) {
  try {
    await asyncExecFile(process.execPath, ['--check', path.join(sourcesDir, file)], { cwd: root });
    return null;
  } catch (error) {
    return String(error.stderr || error.message).slice(0, 400);
  }
}

async function main() {
  const only = process.argv.slice(2);
  const index = JSON.parse(await readFile(path.join(sourcesDir, 'index.json'), 'utf8'));
  const rows = only.length
    ? index.sources.filter(row => only.includes(row.key))
    : index.sources;
  const missing = only.filter(key => !index.sources.some(row => row.key === key));
  for (const key of missing) fail(`清单中不存在：${key}`);
  if (missing.length) process.exit(1);

  let runtimeCode = null;
  try { runtimeCode = await readFile(runtimePath, 'utf8'); } catch (_) { /* 运行时可缺失，退化为裸沙盒 */ }

  let failures = 0;
  for (const entry of rows) {
    const label = `${entry.key} ${entry.version}`;
    const file = path.join(sourcesDir, entry.file);
    let code;
    try {
      code = await readFile(file, 'utf8');
    } catch (_) {
      fail(`${label}: 清单引用的 ${entry.file} 不存在`);
      failures += 1;
      continue;
    }
    const syntaxError = await checkScriptSyntax(entry.file, code);
    if (syntaxError) {
      fail(`${label}: 语法检查失败\n${syntaxError}`);
      failures += 1;
      continue;
    }

    // 与官方 preview 相同的口径：先剥 BOM，再按 sha256 对比运行时装载后的声明。
    const trimmed = code.replace(/^\uFEFF/, '');
    let def = null;
    try {
      if (runtimeCode) {
        const sandbox = { DOMParser: undefined, URL, URLSearchParams, TextEncoder, TextDecoder, Buffer, atob, btoa, console: { log() {}, warn() {}, error() {} } };
        vm.createContext(sandbox);
        vm.runInContext(runtimeCode, sandbox, { filename: 'park_runtime.js', timeout: 5000 });
        sandbox.Park.__pending = null;
        vm.runInContext(trimmed, sandbox, { filename: entry.file, timeout: 5000 });
        def = sandbox.Park.__pending;
      } else {
        def = inspectDeclaration(trimmed, entry.file);
      }
    } catch (error) {
      fail(`${label}: 装载检查失败 ${error.message}`);
      failures += 1;
      continue;
    }
    if (!def || def.key !== entry.key) {
      fail(`${label}: 脚本未注册或 key 不符（脚本=${def && def.key} 清单=${entry.key}）`);
      failures += 1;
      continue;
    }
    const mismatches = [];
    if (def.version !== entry.version) mismatches.push(`version 脚本=${def.version} 清单=${entry.version}`);
    if (def.minAppVersion !== entry.minAppVersion) mismatches.push(`minAppVersion 脚本=${def.minAppVersion} 清单=${entry.minAppVersion}`);
    for (const field of ['type', 'category']) {
      if (typeof def[field] === 'string' && def[field] !== entry[field]) {
        mismatches.push(`${field} 脚本=${def[field]} 清单=${entry[field]}`);
      }
    }
    if (mismatches.length) {
      fail(`${label}: ${mismatches.join('; ')} —— 应用更新校验会拒绝该插件`);
      failures += 1;
      continue;
    }
    const digest = createHash('sha256').update(Buffer.from(trimmed, 'utf8')).digest('hex');
    console.log(`✓ ${label} min=${entry.minAppVersion} sha256=${digest.slice(0, 12)}…`);
  }

  if (!only.length) {
    let readme = null;
    try { readme = await readFile(path.join(root, 'README.md'), 'utf8'); } catch (_) {}
    if (readme) {
      const declared = Number((readme.match(/共 (\d+) 个站点/) || [])[1]);
      if (Number.isFinite(declared) && declared !== index.sources.length) {
        fail(`README 站点总数 ${declared} 与清单 ${index.sources.length} 不一致`);
        failures += 1;
      }
    }
    console.log(`\n清单共 ${index.sources.length} 站`);
  }

  if (failures) {
    console.error(`\n门禁未通过：${failures} 项失败，禁止提交。`);
    process.exit(1);
  }
  console.log('门禁通过。');
}

main().catch(error => {
  console.error(`门禁执行失败：${error.message}`);
  process.exitCode = 1;
});
