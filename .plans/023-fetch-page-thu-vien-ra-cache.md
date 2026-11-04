---
doc: 023
type: plan
title: fetch-page — thư viện và log ra thư mục cache, thư mục skill chỉ còn code
status: done # draft → approved → done
version: 0.1
updated: 2026-11-04
implements: []
sources: [CLAUDE.md, skills/fetch-page/SPEC.md, skills/fetch-page/SKILL.md]
supersedes: []
---

## 1. Problem

Thư mục của skill lấy trang web đang chứa ba loại thứ: code của skill, 22 MB thư viện do agent tự cài lúc dùng
skill, và 6 MB log ghi sau mỗi lần tải lỗi. Máy có hai bản skill (bản trong repo và bản đã cài cho Claude Code), nên
mỗi bản phải cài thư viện riêng. Log rơi vào bản nào đang chạy, và cài lại skill thì log mất. Nếu skill được cài vào
chỗ chỉ đọc, cả bước cài lẫn bước ghi log đều lỗi.

## 2. Goal

- Thư mục skill không có thư mục thư viện, không có thư mục log. Gọi skill vẫn ra bài như trước.
- Lần chạy đầu trên một máy, skill tự cài thư viện vào thư mục cache của người dùng. Hướng dẫn trong skill không có
  bước cài.
- Lần tải lỗi và lần tải có sửa lỗi được ghi vào thư mục cache, không ghi vào thư mục skill.
- Ba lần chạy cùng lúc trên máy chưa cài đều ra bài, không lần nào đọc phải bản cài dở.

**Ngoài scope:** dọn các bản thư viện cũ trong cache. Gói thư viện thành một file commit vào repo.

## 3. Mental model

**Bây giờ chạy thế nào** — Agent đọc hướng dẫn, thấy thư mục skill chưa có thư viện thì chạy lệnh cài vào chính thư
mục skill. Sau đó agent gọi script với một địa chỉ trang. Script tìm thư viện ngay cạnh nó, tải trang, bóc nội dung.
Nếu tải lỗi hoặc phải sửa lỗi, script ghi một dòng log vào thư mục con của thư mục skill.

```mermaid
flowchart LR
  A[agent gọi skill] --> I[cài thư viện vào thư mục skill]
  I --> S[script tải và bóc trang]
  S --> L[(log trong thư mục skill)]
  S --> O[bài markdown]
```

**Sau plan chạy thế nào** — Cùng đường đó. Agent gọi thẳng script. Script tự xem thư mục cache đã có đúng bộ thư viện
chưa, chưa có thì tự cài vào đó. Log cũng ghi vào thư mục cache. Thư mục skill không bị ghi gì.

```mermaid
flowchart LR
  A[agent gọi skill] --> I[script tự cài thư viện vào cache]:::new
  I --> S[script tải và bóc trang]
  S --> L[(log trong cache)]:::new
  S --> O[bài markdown]
  classDef new fill:#fde68a,stroke:#b45309,stroke-width:2px,color:#1b2230
```

**Hành vi đổi ra sao:**

| #     | Tình huống                     | Bây giờ                                  | Sau plan                                       |
| ----- | ------------------------------ | ---------------------------------------- | ---------------------------------------------- |
| `BH1` | lần đầu trên máy               | agent phải chạy lệnh cài trước           | script tự cài, in một dòng báo đang cài        |
| `BH2` | tải lỗi hoặc có sửa lỗi        | log vào thư mục skill                    | log vào thư mục cache                          |
| `BH3` | nhiều lần chạy cùng lúc, chưa cài | agent có thể cài chồng lên nhau       | mỗi lần cài vào chỗ tạm, xong mới đổi tên      |
| `BH4` | đổi version thư viện           | phải nhớ cài lại                         | lần chạy kế tiếp cài vào thư mục mới           |

**Không đụng:** cách tải trang, cách bóc nội dung, vòng sửa lỗi, các flag của script.

---

## 5. Decisions

**Ai quyết:** 🤖 = agent tự quyết, chưa hỏi ai — **chỗ người duyệt phải soi** · 👤 = user chốt lúc bàn (luật 22).

### D0 👤 — Thư viện và log nằm trong thư mục cache của người dùng, không gói thư viện thành file commit

**Lý do:** Andy chọn trong chat 2026-11-04 sau khi so với cách gói `vendor.mjs`. Repo không phải chứa file build.
**Phương án đã loại:** gói `vendor.mjs` bằng esbuild — repo chứa file build, nâng defuddle phải build lại.

### D1 👤 — Thư mục cache: `~/.cache/fetch-page` trên macOS và Linux, `%LOCALAPPDATA%\fetch-page` trên Windows

**Lý do:** `uv`, `gh`, `puppeteer` trên máy này đều dùng `~/.cache`. Windows theo quy ước của `uv`. Andy chốt 2026-11-04.

### D2 🤖 — Mỗi bộ version một thư mục `deps/<hash>/`, hash từ `package.json`, `package-lock.json`, `libraries.mjs`

**Lý do:** bản repo và bản `~/.claude/skills` khác version thì không đè nhau. Version đổi thì tự cài lại.

### D3 🤖 — Cài vào thư mục tạm cạnh đích rồi `renameSync`; thua cuộc đua thì xoá bản tạm, dùng bản đã có

**Lý do:** đổi tên là một bước, lần chạy khác không bao giờ thấy bản cài dở.

### D4 🤖 — Import thư viện qua `libraries.mjs` chép vào `deps/<hash>/`, không ghép đường dẫn vào từng package

**Lý do:** Node tìm `node_modules` từ vị trí file import, nên `export … from 'defuddle/node'` chạy như bình thường.

### D5 🤖 — `FETCH_PAGE_CACHE` đè thư mục cache

**Lý do:** chạy thử trong `.tests/` với cache trống mà không đụng cache thật.

## 6. Design

### DS1 — Cấu trúc file

```text
skills/fetch-page/
  cache.mjs          CACHE_DIR, LOG_DIR, loadLibraries()
  libraries.mjs      export Defuddle, parseHTML, buildFrontmatter, defuddleBundlePath
  fetch-page.mjs     await loadLibraries(); log ghi vào LOG_DIR
<cache>/
  deps/<hash 12 ký tự>/   package.json, package-lock.json, libraries.mjs, node_modules/
  deps/installing-XXXX/   chỉ có trong lúc cài
  logs/                   log.jsonl, fix.jsonl, page-raw/
```

### DS2 — Lần cài

```text
npm ci --omit=dev --no-audit --no-fund --loglevel=error   (cwd: deps/installing-XXXX)
stdout của npm → stderr          # stdout của fetch-page là nội dung trang
stderr: "cài thư viện vào <deps/hash> (chỉ lần đầu)"
lỗi: "không chạy được npm: …" | "npm ci lỗi, mã N" → thoát mã 1
```

## 7. Phases

**Legend:** 🤖 = agent tự kiểm được (chạy lệnh, test, grep) · 👤 = cần người kiểm (số đo thật, UI, hạ tầng).

- [x] 👤 plan này được duyệt — 2026-11-04, Andy ("oke sửa lại fetch-page đi")

### Phase 1 — thư viện và log ra cache

**Goal:** gọi `fetch-page.mjs` khi thư mục skill không có `node_modules/` vẫn ra bài.
**Cover:** DS1 · DS2

**Actions:**

- [x] 🤖 `cache.mjs`: `cacheRoot()` theo D1 · D5, `loadLibraries()` cài theo D2 · D3 — 2026-11-04
- [x] 🤖 `libraries.mjs`: export theo D4 — 2026-11-04
- [x] 🤖 `fetch-page.mjs`: bỏ import `defuddle`, `linkedom`, `createRequire`; `LOG_DIR` lấy từ `cache.mjs` — 2026-11-04
- [x] 🤖 SKILL.md mục Dùng: bỏ bước `npm install`, thêm bảng thư mục cache, `FETCH_PAGE_CACHE`, lỗi npm; mục log, vòng lặp cải tiến, Giới hạn trỏ `<cache>/logs` — 2026-11-04
- [x] 🤖 SPEC.md: mục "Thư viện và log" với lý do từng chỗ — 2026-11-04
- [x] 🤖 README.md dòng `fetch-page`, `.gitignore` bỏ dòng `skills/fetch-page/logs/` — 2026-11-04
- [x] 🤖 Chuyển `skills/fetch-page/logs/` cũ sang `~/.cache/fetch-page/logs/`, xoá `skills/fetch-page/node_modules/` — 2026-11-04

**Gate:**

- [x] 🤖 Cache trống, thư mục skill không có `node_modules/`: lần đầu in dòng cài, ra bài; `--chrome` ra cùng bài — DS1 · DS2 · BH1 — 798 chữ cả hai đường, `deps/965a1d324d9d` có — `.tests/fetch-page/039-nghiem-thu-thu-vien-ra-cache/page.md.log`, `chrome.md.log`, 2026-11-04

### Phase 2 — nghiệm thu

**Goal:** mỗi bullet §2 có một lượt chạy thật, kết quả ghi cạnh ô tick.
**Cover:** —

**Actions:**

- [x] 🤖 Chạy thử ở `.tests/fetch-page/039-nghiem-thu-thu-vien-ra-cache/` với `FETCH_PAGE_CACHE` trỏ vào thư mục đó — 2026-11-04

**Gate:**

- [x] 🤖 §2 bullet 1: `ls skills/fetch-page` không có `node_modules`, `logs`; `replay.mjs` trên 39 trang đã lưu ra cùng kết quả với code ở HEAD — BH1 — 4 trang lệch (004, 008, 027, 028), HEAD lệch đúng 4 trang đó với cùng số chữ — `replay.log`, `replay-head.log`, 2026-11-04
- [x] 🤖 §2 bullet 2: SKILL.md không còn `npm install --prefix`; lần đầu tự cài — BH1 · BH4 — `page.md.log` dòng 1 "cài thư viện vào …/deps/965a1d324d9d (chỉ lần đầu)", 2026-11-04
- [x] 🤖 §2 bullet 3: một lần sửa lỗi ghi `fix.jsonl`, một lần captcha ghi `log.jsonl` và `page-raw/`, cả ba trong `cache/logs/` — BH2 — machinelearningmastery 37 chỗ sửa; arstechnica thoát mã 1 — `mlm.md.log`, `ars.md.log`, 2026-11-04
- [x] 🤖 §2 bullet 4: ba lần chạy song song trên cache trống đều thoát mã 0, ra 798 chữ, `deps/` chỉ còn một thư mục — BH3 — `cache-parallel/deps` chỉ có `965a1d324d9d`, không còn `installing-*` — `parallel-*.md.log`, 2026-11-04
