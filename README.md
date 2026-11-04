# skills

Agent skills tôi hay dùng. Cài được cho Claude Code, Codex, Cursor, OpenCode và ~70 agent khác.

[![skills.sh](https://skills.sh/b/namitfruits/skills)](https://skills.sh/namitfruits/skills)

## Cài đặt

```bash
# Cài toàn bộ
npx -y skills@latest add namitfruits/skills

# Cài một skill cụ thể
npx -y skills@latest add namitfruits/skills --skill write-plan

# Xem có gì mà không cài
npx -y skills@latest add namitfruits/skills --list

# Cài global cho Claude Code, không hỏi gì
npx -y skills@latest add namitfruits/skills --skill '*' -g -a claude-code -y
```

Hai chỗ trước tên package là để không bị hỏi gì: `-y` của **npx** trả lời sẵn câu *"Need to install
the following packages… Ok to proceed?"*, còn `@latest` bắt npx bỏ bản cũ trong cache mà lấy bản mới
nhất. `-y` ở cuối dòng là của **`skills add`** — bỏ qua prompt chọn skill và chọn agent. Hai flag
khác nhau, trùng tên.

## Skills

| Skill | Mô tả |
| --- | --- |
| [`write-plan`](skills/write-plan/SKILL.md) | Viết plan doc cho một feature — trình bày trong chat trước, chốt ID công việc, rồi dựng file theo khung cố định 7 section (Problem · Goal · Mental model · Probe · Decisions · Design · Phases — Probe optional); ba section đầu viết bằng chữ thường cho người chưa mở repo, Mental model có sơ đồ; phase có Goal · Actions · Gate với ký hiệu 🤖/👤, tick tới đâu làm tới đó, phase cuối nghiệm thu lại từng bullet Goal. Mỗi quyết định ghi rõ agent tự quyết hay user chốt. Đọc convention của project để lấy binding (thư mục, hệ ID, doc nguồn, lệnh kiểm). Kèm `template.md` copy ra rồi điền + `verify.py` lint khung + sợi dây ID + phủ thiết kế. |
| [`brainstorm`](skills/brainstorm/SKILL.md) | Trao đổi với người dùng để làm rõ điều họ thực sự mong muốn — chỉ làm rõ, chưa phân tích. Tách đề thành các **Module**, cho người dùng tick chọn **Feature** của từng module (cái được tick là scope), chốt bức tranh tổng quan, rồi đi từng module: **người dùng kể trước**, agent hỏi mục tiêu và chỗ còn hở (*cái gì · ai · khi nào · nhận lại gì*), xin một ví dụ thật, rồi nói lại bằng lời mình cho người dùng xác nhận. Không chốt con số, không đào trường hợp lỗi, không viết user story — đó là việc của bước phân tích sau. Ra một file brief `.brainstorm/NNN-slug.md` theo [`templates/brief.md`](skills/brainstorm/templates/brief.md), mọi ý trỏ nguồn về câu hỏi đã hỏi. Cách chạy và lý do thiết kế ở [`SPEC.md`](skills/brainstorm/SPEC.md). Kèm [`templates/modules.md`](skills/brainstorm/templates/modules.md) gợi ý feature cho các module hay gặp và [`scripts/verify.py`](skills/brainstorm/scripts/verify.py) lint file brief. |
| [`estimate-effort`](skills/estimate-effort/SKILL.md) | Ước lượng effort dự án bằng man-day từ functional requirements + techstack. Quy trình 3 bước: Sizing FE/BE → Manday Build → Full SDLC. |
| [`explain-with-diagrams`](skills/explain-with-diagrams/SKILL.md) | Giải thích một cơ chế, một bug hay một kiến trúc bằng sơ đồ mermaid nền tối — mỗi sơ đồ một section, link [mermaid.live](https://mermaid.live) mở được ngay, hình mang cấu trúc còn chữ mang lời giải. Kèm [`mermaid-link.mjs`](skills/explain-with-diagrams/mermaid-link.mjs) sinh link offline + verify round-trip. |
| [`mermaid-diagram-simple`](skills/mermaid-diagram-simple/SKILL.md) | Viết nguồn sơ đồ mermaid nền tối để xem trong chat — chọn loại sơ đồ theo câu hỏi, màu theo ngữ nghĩa bằng `classDef`, chuỗi dài vẽ ngang `LR`, không legend trong hình. Chỉ lo việc vẽ; `explain-with-diagrams` dùng nó. |
| [`mermaid-diagram-design`](skills/mermaid-diagram-design/SKILL.md) | Style spec cho mermaid diagram — "zone-tinted flowchart": subgraph tô nền per vùng, classDef palette, shape có nghĩa. Kèm [`verify.py`](skills/mermaid-diagram-design/verify.py) lint + render 2 nền sáng/tối. |
| [`fetch-page`](skills/fetch-page/SKILL.md) | Lấy nội dung chính của một trang web — mặc định markdown kèm frontmatter, hoặc HTML đã làm sạch, hoặc JSON đủ metadata (`--format md\|html\|json`). Mở trang bằng Chrome headless qua CDP, chạy defuddle ngay trong tab để bỏ menu, quảng cáo, sidebar. Qua được trang Cloudflare "Just a moment..." và trang phải chạy JS mới hiện nội dung. Cần Node ≥ 22, npm, Chrome. Lần chạy đầu script tự cài thư viện vào `~/.cache/fetch-page` (Windows: `%LOCALAPPDATA%\fetch-page`). |
| [`design-uiux`](skills/design-uiux/SKILL.md) | Thiết kế UI thành prototype HTML bấm được như app thật — đọc design system (`DESIGN.md`, file token CSS, component của dự án), đề mơ hồ thì hỏi bằng câu có sẵn đáp án; xếp đề là một màn hay một luồng: một màn thì dựng hai phương án A/B theo tình huống dùng, không hỏi chọn; một luồng thì tách thành các màn, mỗi màn một page, người xem đi hết luồng bằng nút trong page. Mọi page dựng song song bằng agent con; mỗi page có thanh nút vặn dữ liệu, cấu hình (role, bố cục, độ dày), khổ desktop / tablet / mobile, sáng / tối (thiếu giao diện nào thì tự suy ra). Mỗi phương án hay mỗi màn là một page trong `.design-uiux/NNN-slug/`, góp ý thì sửa thẳng page đó. `--auto` để không dừng hỏi khi chạy thử. Đầu ra kiểm bằng [`check.mjs`](skills/design-uiux/scripts/check.mjs) trên mọi tổ hợp nút trước khi giao. Mở bằng `file://`, không cần server; cần Node và Chrome. |
| [`session-metrics`](skills/session-metrics/SKILL.md) | Cài vào một project cách ghi lại từng session Claude Code — prompt, lần gọi model và tool, thời gian, token, subagent, skill — mỗi session một file `.metrics/sessions/<id>.json` đi theo git, nên máy nào pull về cũng xem được session của mọi máy. Lệnh cài chép script vào `.metrics/` và thêm hook vào `.claude/settings.json`, cài lại không nhân đôi hook. File số liệu che secret, bỏ ảnh; bật `"content": "numbers"` để chỉ giữ số liệu. Xem bằng `python3 .metrics/serve_metrics.py`. Cần `python3`, macOS hoặc Linux. Lý do thiết kế ở [`SPEC.md`](skills/session-metrics/SPEC.md). |

## Dùng thử không cài

```bash
npx skills use namitfruits/skills@write-plan | claude
```

## License

MIT — xem [LICENSE](LICENSE).
