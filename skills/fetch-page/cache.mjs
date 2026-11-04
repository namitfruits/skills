// Thư mục skill chỉ chứa code. Thư viện npm và log nằm trong thư mục cache của người dùng:
//
//   <cache>/deps/<hash>/   thư viện npm: node_modules/ và libraries.mjs. <hash> lấy từ package-lock.json và
//                          libraries.mjs, nên hai bản skill khác version (repo và ~/.claude/skills) không đè nhau.
//   <cache>/logs/          log.jsonl, fix.jsonl, page-raw/ (xem fetch-page.mjs).
//
// <cache> là FETCH_PAGE_CACHE nếu có. Không có thì theo hệ điều hành: %LOCALAPPDATA%\fetch-page trên Windows,
// $XDG_CACHE_HOME/fetch-page hoặc ~/.cache/fetch-page trên macOS và Linux.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skillDir = dirname(fileURLToPath(import.meta.url));
// Các file quyết định nội dung của thư mục thư viện. Đổi một byte là ra <hash> mới, cài lại từ đầu.
const LIBRARY_FILES = ['package.json', 'package-lock.json', 'libraries.mjs'];

function cacheRoot() {
  if (process.env.FETCH_PAGE_CACHE) return process.env.FETCH_PAGE_CACHE;
  if (process.platform === 'win32') return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'fetch-page');
  return join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'fetch-page');
}

export const CACHE_DIR = cacheRoot();
export const LOG_DIR = join(CACHE_DIR, 'logs');

function librariesHash() {
  const hash = createHash('sha256');
  for (const file of LIBRARY_FILES) hash.update(readFileSync(join(skillDir, file)));
  return hash.digest('hex').slice(0, 12);
}

// Cài vào một thư mục tạm cạnh đích rồi đổi tên. Đổi tên là một bước, nên lần chạy khác hoặc thấy thư mục
// đủ, hoặc không thấy gì; không bao giờ đọc phải bản cài dở. Hai lần chạy cùng cài thì lần đổi tên sau
// thua, xoá bản của mình và dùng bản đã có.
function install(target) {
  const depsDir = dirname(target);
  mkdirSync(depsDir, { recursive: true });
  const staging = mkdtempSync(join(depsDir, 'installing-'));
  try {
    for (const file of LIBRARY_FILES) copyFileSync(join(skillDir, file), join(staging, file));
    console.error(`cài thư viện vào ${target} (chỉ lần đầu)`);
    // stdout của npm đẩy sang stderr: stdout của fetch-page là nội dung trang.
    const npm = spawnSync('npm', ['ci', '--omit=dev', '--no-audit', '--no-fund', '--loglevel=error'], {
      cwd: staging,
      stdio: ['ignore', 2, 2],
      shell: process.platform === 'win32',
    });
    if (npm.error) throw new Error(`không chạy được npm: ${npm.error.message}`);
    if (npm.status !== 0) throw new Error(`npm ci lỗi, mã ${npm.status}`);
    try {
      renameSync(staging, target);
    } catch (error) {
      if (!existsSync(target)) throw error;
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

// Trả về những gì fetch-page.mjs cần từ thư viện: Defuddle, parseHTML, buildFrontmatter, defuddleBundlePath.
// Lần đầu (hoặc khi package-lock.json đổi) thì cài trước, cần npm và mạng.
export async function loadLibraries() {
  const target = join(CACHE_DIR, 'deps', librariesHash());
  if (!existsSync(target)) install(target);
  return import(pathToFileURL(join(target, 'libraries.mjs')).href);
}
