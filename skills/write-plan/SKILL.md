---
name: write-plan
description: Viết doc kế hoạch triển khai (plan doc) cho một feature — trình bày trong chat trước, chốt ID công việc, dựng file theo khung cố định 7 section (Problem · Goal · Mental model · Probe · Decisions · Design · Phases — không có probe thì §4 vẫn có, ghi lý do) — §1–§3 viết bằng chữ thường cho người chưa mở repo, §3 có sơ đồ — với ký hiệu 🤖/👤, rồi tick tới đâu làm tới đó, phase cuối nghiệm thu lại từng bullet §2. Dùng khi user nói "lập kế hoạch", "viết plan cho X", "lưu lại plan", "tạo doc plan", "thiết kế X trước khi code", hoặc khi một yêu cầu đủ lớn để cần plan trước khi sửa code. Đọc convention của project (CLAUDE.md / AGENTS.md / thư mục docs) để lấy **binding** — thư mục, hệ ID, doc nguồn, lệnh kiểm — còn **hình dạng doc thì theo skill này**. Kèm `template.md` (copy ra rồi điền) và `verify.py` — lint khung section, sợi dây `P → D → DS → phase`, phủ `DS`, tick/status, ô duyệt, phase nghiệm thu.
---

# Viết doc plan

## Mental model

Plan doc là **nơi quyết định thiết kế sống trong lúc còn có thể đổi**. **Doc nguồn** (PRD, kiến trúc,
backlog…) chỉ nhận thay đổi **sau khi plan được duyệt** — ghi sớm thì mỗi lần đổi hướng là viết lại doc
nguồn một lượt, và doc nguồn biến thành nơi lưu tranh luận.

```mermaid
flowchart TD
  B[Bàn trong chat] --> Q{Còn câu hỏi khả thi<br/>phải probe không?}
  Q -->|có| H["Viết §1–§4<br/>probing"]
  H --> P["Chạy probe,<br/>ghi kết quả vào §4"]
  P --> R[Báo user kết quả<br/>và hướng đi tiếp]
  R --> G["Viết tiếp §5–§7<br/>draft"]
  Q -->|không| F["Viết đủ §1–§7<br/>draft"]
  G --> D[👤 duyệt]
  F --> D
  D --> S["Phase 0: ghi doc nguồn<br/>khi project có doc nguồn"]
  S --> I[Implement, tick tới đâu<br/>xong tới đó]
  I --> N["Phase cuối: nghiệm thu lại §2"]
  classDef n fill:#f3f4f6,stroke:#6b7280,color:#1b2230
  class B,Q,H,P,R,G,F,D,S,I,N n
```

Ngoại lệ **duy nhất** được chạm doc nguồn trước khi duyệt: **thêm ID công việc mới** vào backlog — không
có ID thì plan mồ côi.

Doc chia hai nửa, ngăn bằng `---` sau §3: **§1–§3 cho người đọc**, **§4–§7 cho người làm**. §1–§3 là
phần được người đọc nhiều nhất — người duyệt, người mới vào, người mở lại plan cũ thường dừng ở đó — nên
có luật viết riêng (luật 23): người chưa mở repo đọc là hiểu.

## Bước 0 — đọc **binding** của project (làm trước mọi thứ)

Skill quy định **hình dạng doc**; project quy định **chỗ cắm**. Thứ tự ưu tiên: `CLAUDE.md` / `AGENTS.md`
→ thư mục doc sẵn có (`ls -d .docs .plans docs`, mở plan gần nhất) → hỏi user → default.

| Binding cần biết                                    | Default nếu project không quy định                                           |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| Thư mục + cách đặt tên doc plan                     | `.docs/NNN-slug.md` — không có thì `.plans/NNN-slug.md`; slug lowercase-kebab, `NNN` = số kế tiếp |
| Thư mục code thử của probe                          | `.probes/pN-<slug>/` (§"Code thử của probe")                                 |
| Front matter thêm ngoài bộ chuẩn                    | không có ⇒ dùng đúng bộ ở `template.md`                                      |
| **Doc nguồn** nào phải ghi ở phase 0                | không có ⇒ bỏ hẳn phase 0, để trống số 0, mở màn bằng Phase 1 (luật 2)       |
| **Hệ ID công việc** (backlog/issue/ticket)          | không có ⇒ bỏ bước ID, plan tự mô tả scope                                   |
| Lệnh kiểm để đưa vào checklist                      | `npm test` · `npm run build`; đọc `package.json`/`Makefile` để lấy đúng lệnh |
| Doc design/UI phải tuân theo                        | không có ⇒ bỏ                                                                |
| Việc kèm theo khi deploy (bump version, migration…) | không có ⇒ bỏ                                                                |

⚠️ Plan cũ chỉ cho **binding** (thư mục, cách đánh số, hệ ID, doc nguồn). **Không** lấy hình dạng — thứ
tự section, tên section, cách đánh số heading: plan cũ thường là fork của skill này ở version trước,
copy nó là nhân bản drift.

Project có `CLAUDE.md`/`AGENTS.md` **chép lại luật viết plan** ⇒ nói user rút nó về binding + trỏ tới
skill này, đừng giữ hai bản luật.

## Quy trình — 23 luật

> Đánh số ổn định: doc cũ trích `luật 2`, `luật 10`… là trỏ tới danh sách này.

1. **Chưa được yêu cầu thì không lưu file** — trình bày plan trong chat để review; user nói "lưu lại
   plan" mới ghi. Ngoại lệ: khi lúc bàn lộ ra câu hỏi phải probe và user đồng ý probe, thì agent ghi §1–§4 ra
   file trước khi chạy, để kết quả có chỗ nằm (luật 16). Chỗ nào nhiều nhánh / nhiều tầng thì **dùng skill `explain-with-diagrams`** để bàn —
   link `mermaid.live` mở được ngay, user nhìn hình gật nhanh hơn đọc 20 dòng mô tả. **Để nguyên mode
   mặc định `easy`**: việc lúc này là làm người duyệt nắm vấn đề nhanh, chưa phải đi vào tên file — và
   `D`/`DS` cũng chưa tồn tại, doc còn chưa viết. Sang `--tech` chỉ khi user hỏi sâu vào code. Hai mục
   của nó bê thẳng vào doc được: `Một câu` → **§1**, `Chuyện thật` → **`Bây giờ chạy thế nào`** ở §3.
2. **Duyệt xong mới ghi doc nguồn.** Tới lúc đó quyết định nằm **trong plan doc**. Ngoại lệ duy nhất:
   luật 3. Hai thứ tách riêng, đừng gộp:
   - Ô `- [ ] 👤 plan này được duyệt` đứng **ngay dưới Legend §7, ngoài mọi phase** — nó chặn **cả §7**:
     chưa tick thì không phase nào được bắt đầu.
   - **Phase 0 = "ghi doc nguồn"**, chỉ có khi bước 0 tìm ra doc nguồn. Không có ⇒ **bỏ hẳn phase 0**,
     để trống số 0, plan mở màn bằng Phase 1.
3. **Chốt ID công việc** plan này phủ. Chưa có ID ⇒ dừng, thêm vào backlog trước.
4. **Tạo file bằng cách copy [`template.md`](template.md)** ra đường dẫn theo binding bước 0, rồi điền
   — front matter `type: plan` + `implements: [...]`.
5. **`## 1. Problem` đứng trước `## 2. Goal`**, cả hai bắt buộc, viết theo luật 23:
   - **Problem** — 2–4 dòng **hiện trạng**: ai đau, đau vì gì, hỏng ở đâu, số đo thật nếu có ("build
     40′", "71 lượt load skill trên 347 transcript"). Chưa nói giải pháp.
   - **Goal** — 3–5 bullet **trạng thái quan sát được** sau khi xong: mở được trang nào, chạy được lệnh
     nào, endpoint trả gì. Viết cái **có**, không viết cái **muốn** — "chạy `npx foo` lên được server ở
     :4000", **không** "cải thiện observability". Thêm `**Ngoài scope:**` nếu dễ bị hiểu lầm là có.
   - **Goal tả hành vi, không tả lượt đo.** "Quan sát được" nghĩa là *ai cũng kiểm được hành vi đó*,
     không phải *kể một lượt chạy*. Mỗi bullet nói cái gì đúng với **mọi** đầu vào trong scope; dữ liệu
     cụ thể dùng để chứng minh — fixture, bed, tài khoản test, ID bản ghi, tên một feature mẫu — là
     **bằng chứng**, gọi tên ở Gate §7 (phase nghiệm thu chạy lại nó, luật 21). "Khách gửi trùng đơn
     trong 24h thì chỉ có một đơn", **không** "chạy `orders-dup.json` ra 1 row".
   - **Phép thử:** thay fixture bằng một fixture khác cùng loại — bullet còn đúng nguyên chữ không?
     Không ⇒ đang viết Gate, chưa phải Goal.
6. **Legend** `🤖` = agent tự kiểm được (lệnh, test, grep) · `👤` = cần người kiểm (số đo thật, hạ tầng,
   UI, quyết định) — đặt **ngay dưới heading `## 7. Phases`**, không để đầu doc, không thành section riêng.
   Ngay dưới Legend là ô `👤 plan này được duyệt` (luật 2), rồi mới tới `### Phase`.
7. **Mỗi phase đúng 4 phần, đủ nhãn:**
   - **Goal** — 1 dòng: sau phase này _dùng được_ cái gì (cùng giọng với §2).
   - **Cover** — 1 dòng `6.x` phase này hiện thực (luật 17).
   - **Actions** — checklist file/hàm/test/doc cụ thể. Action thực thi một quyết định ⇒ ghi `(D<n>)` cuối
     dòng — **chú giải "vì sao dòng này viết thế"**, không phải sổ phủ: `D` không sinh action thì thôi,
     không cần đánh dấu gì (luật 17).
   - **Gate** — checklist **bằng chứng** phase xong: lệnh xanh, số đo, người xác nhận. Chưa đủ Gate thì
     không sang phase sau.

   Mọi item ở Actions và Gate gắn `🤖` hoặc `👤`.

8. **Item phải kiểm được** (`npm pack` → tarball < 2MB), không phải "đã làm xong X".
9. **Backlog trỏ ngược lại**: thêm link tới plan mới ở nhóm ID tương ứng.
10. **Làm tới đâu tick tới đó** — `[ ]` → `[x]` **ngay trong cùng lần làm việc**, không dồn cuối phase,
    không báo "xong" khi plan còn `[ ]`.
    - **Bằng chứng ghi cạnh ô tick**: `- [x] 🤖 pnpm test xanh — 1311 passed / 463 skipped`,
      `- [x] 👤 plan này được duyệt — 2026-09-03`. `[x]` trơ không số/ngày chỉ là lời khai.
    - Item `👤` chưa ai xác nhận ⇒ để `[ ]`, nói rõ đang chờ ai kiểm cái gì.
    - Item không làm được ⇒ để `[ ]` + một dòng lý do ngay dưới (chặn ở đâu, phase sau có bị chặn theo
      không). **Không xoá** — xoá là mất dấu vết phần chưa đạt.
11. **Heading `##` đánh số cứng 1–7** ⇒ `§5` luôn là Decisions, `§7` luôn là Phases, trích chéo liên doc
    không trượt. Bắt buộc đủ 7 section, **kể cả `§4 Probe`**. Ngoại lệ duy nhất: `status: probing` thì
    file dừng ở §4 (luật 16). Plan không có probe thì §4 vẫn giữ heading,
    ghi "Plan này không có probe" rồi liệt kê các câu hỏi khả thi đã xét, mỗi câu một dòng lý do không
    cần probe (§"§4 Probe"). Người duyệt thấy được câu hỏi nào đã được cân nhắc, thay vì phải đoán agent
    quên hay đã xét.
12. **Lead-in chỉ viết khi có quan hệ với plan khác**, dùng đúng 3 nhãn đóng (§Lead-in).
13. **Mỗi quyết định có ID `D0`…`Dn` và ≤5 dòng**, không tính dòng trống. Giữa `**Lý do:**` và `**Phương án đã loại:**` có một dòng trống, để hai phần hiển thị thành hai đoạn. Dài hơn ⇒ chi tiết xuống §6, và `D` **trỏ bằng ID**:
    `→ DS4`, không viết "xem phần thiết kế bên dưới".
14. **`D-ID` · `P-ID` · `DS-ID` · `BH-ID` đều append-only** — không đánh số lại, không tái dùng. Bỏ đi ⇒ giữ
    heading/dòng: gạch ID thành `### ~~D4~~ — <câu quyết định cũ>`, **giữ nguyên câu cũ**, rồi thêm một
    dòng `**Đổi (YYYY-MM-DD):** bỏ — <lý do>` trong thân block (`DS` cũng vậy). Gạch đã nói nó chết; giữ
    câu cũ để sau này đọc §5 còn biết từng chốt cái gì. Phase chỉ cover `DS` đã bỏ ⇒ gạch heading phase
    cùng cách (`### ~~Phase 2~~ — …`), giữ nguyên nội dung và ô `[ ]`, thêm dòng `**Đổi**`. ID **không phải số
    thứ tự**: §6 sắp xếp lại thoải mái cho dễ đọc, `DS3` vẫn là `DS3`.
15. **`status` có đúng 4 giá trị**, đổi tới đâu bump `updated`: `probing` (đã có §1–§4, còn probe chưa
    chạy; plan không cần probe thì bỏ qua) → `draft` (đủ 7 section, mọi probe có kết quả) → `approved` (ô
    `👤 plan được duyệt` được tick) → `done` (mọi Gate đã tick). Plan bị plan khác lật thì **không** đổi
    status — dấu vết nằm ở `supersedes` + lead-in `**Lật:**` của plan mới.
16. **Khả thi kỹ thuật còn là câu hỏi ⇒ probe trước, quyết sau, và plan viết làm hai lượt.** Dấu hiệu cần
    probe: câu trả lời có thể lật một quyết định.
    - **Lượt 1:** viết §1–§4, `status: probing`. §4 có mỗi probe một block `P`, kết quả ghi **chưa chạy**.
      Nhiều câu hỏi chung cách làm là một probe, mỗi câu một chữ cái: `P1a`, `P1b`.
      File dừng ở đó, không có heading §5–§7, vì quyết định lúc này là đoán.
    - **Chạy probe**, rồi ghi kết quả vào chính block `P` đó trong plan.
    - **Lượt 2:** mọi `P` có kết quả thì báo user kết quả và hướng nó dẫn tới, rồi viết §5–§7 và đổi `status`
      sang `draft`.
    - Không có câu hỏi kiểu đó ⇒ viết luôn đủ §1–§7, §4 ghi "Plan này không có probe" kèm lý do (luật 11).

    Các bước chi tiết, hình dạng block và dây nối `P`↔`D`: §"§4 Probe".
17. **Phase phải phủ hết §6** (chỉ §6 — xem vế cuối). Mỗi phase khai dòng `Cover:` ngay dưới Goal, liệt kê
    `DS` mà phase **hoàn thành**; làm dở ghi `DS3 (một phần)`. Ba phép kiểm chéo:
    - **Mỗi `DS` phải có đúng một phase cover trọn.** Không phase nào ⇒ thiết kế chết: cắt `DS` đó hoặc
      thêm phase. Nhiều phase cùng nhận trọn ⇒ contract chưa cắt xong, tách `DS` ra.
    - **Phase không cover `DS` nào** chỉ hợp lệ với phase 0 và phase nghiệm thu (luật 21) — hai phase đó
      không hiện thực contract nào. Còn lại ⇒ đang implement thứ §6 chưa chốt, quay về viết §6 trước.
    - **Gate phải có ít nhất một item chứng minh đúng contract vừa cover** — "gửi trùng key → 409, DB còn
      1 row — DS2", không phải "test xanh" trơn.

    **`D` không có nghĩa vụ phủ — bất đối xứng này là cố ý.** `DS` là **vật giao được**: có trạng thái
    xong/dở, nên "phase nào nhận trọn" có nghĩa. `D` là **ràng buộc**: không có trạng thái xong, được tuân
    ở nhiều phase hoặc chẳng ở đâu cả — `D0 — chọn Postgres`, `D3 — không hỗ trợ multi-tenant v1` là
    quyết định thật mà không action nào "thực thi". Ép `D` phủ như `DS` là ép một nửa số `D` bịa ra việc.
    Sợi dây §5 → §7 vẫn còn, nhưng **một chiều**: action nào có `(D<n>)` thì `D` đó phải tồn tại và chưa
    bị gạch bỏ; chiều ngược lại không bắt buộc.

18. **Trước khi chốt §7: rà bẫy, nhưng không ghi bẫy vào doc.** Liệt kê ra ngoài doc những chỗ dễ hỏng
    (làm sai thứ tự, quên migrate dữ liệu cũ, đụng module không được đụng…). Mỗi cái phải chỉ được **một
    Gate cụ thể** bắt được nó; chỉ không được ⇒ §7 thiếu gate, thêm gate rồi rà lại. Rà xong **vứt danh
    sách** — cái đọng lại là Gate, không phải bảng rủi ro. Rủi ro đã quyết định chấp nhận thì thuộc `D`
    (`D3 — không hỗ trợ multi-tenant v1`), không phải chỗ này.

19. **Chạm plan doc ⇒ chạy `verify.py` rồi mới báo xong.** Sửa file, tick ô, đổi `status` — lần nào cũng
    chạy. ERROR là lỗi **ngữ nghĩa**: sửa **doc**, không sửa linter, không bỏ qua check. Hướng sửa thường
    là một quyết định (cắt `DS` hay thêm phase?) ⇒ nói cho user chọn, đừng tự chọn im lặng.

20. **Chọn cách nhỏ nhất giải được §1, và viết sao cho người khác đọc một lượt là hiểu.**
    - **Không dựng thứ chưa có người dùng thứ hai**: interface một implement, config không ai đổi, lớp
      bọc chỉ gọi xuyên qua, hàng đợi cho hai hàm gọi nhau, cache khi chưa đo được chậm. Cần thật ⇒ phải
      có `P` đo được hoặc một dòng trong `D` chỉ ra ca thứ hai đang nằm trong §2.
    - **Tổng quát hoá khi đã có ≥2 ca thật trong scope.** Một ca thì viết thẳng ca đó; ca thứ hai tới thì
      lúc đó mới tách.
    - `D` nào thêm một tầng · một dependency · một bảng ⇒ dòng **Phương án đã loại** phải nói vì sao cách
      thẳng tay không đủ ("ghi thẳng vào bảng `order` không đủ vì cần đọc chéo 3 service"). **"để sau này
      dễ mở rộng" không phải lý do** — sau này chưa có trong §2.
    - **§1–§3 viết cho người chưa mở repo** — luật 23.
    - Dấu hiệu quá tay, thấy thì cắt: `DS` không phase nào cần (luật 17) · phase "dựng nền" mà xong chẳng
      ai dùng được gì (luật 7 Goal) · plan sinh ra thứ §2 không đòi.

21. **Phase cuối là nghiệm thu: chạy lại §2 trên bản đã ghép đủ.** Gate từng phase chứng minh đúng
    **contract** vừa cover (luật 17) — không chỗ nào chứng minh cái **người dùng thấy** ở §2 đã đứng được.
    Plan xanh hết mà chưa ai mở thử là chuyện có thật. Phase cuối tên `### Phase <n> — nghiệm thu` lấp
    chỗ đó:
    - **Cover để trống** — nó không hiện thực `DS` nào (luật 17).
    - **Gate: một dòng ứng một bullet §2**, ghi cách kiểm + kết quả thật, không phải "test xanh" trơn:
      `- [x] 👤 §2 bullet 2: gửi trùng key → 409, DB còn 1 row — 2026-09-18, Andy xác nhận`.
    - **Bắt buộc kể cả plan chỉ có một phase làm việc** — plan nhỏ mới hay bị tuyên bố xong lúc vừa viết
      xong, chưa chạy.
    - Tick đủ rồi **dán nguyên khối Gate này vào chat**, đó mới là lúc được báo xong (luật 10). Khối Gate
      **là** biên bản nghiệm thu — doc không giữ thêm bảng kết quả thứ hai, hai chỗ thì sớm muộn lệch.

22. **Mỗi `D` ghi ai quyết** — dấu đặt trong heading ngay sau ID: `### D0 🤖 — <câu quyết định>` ·
    `### D3 👤 — <câu quyết định>`. Một dòng `**Ai quyết:**` giải nghĩa hai dấu đặt **ngay dưới heading
    `## 5. Decisions`**, trước `D` đầu tiên — cùng cách Legend đứng dưới §7 (luật 6).
    - **Heading `D` chỉ mang ID · dấu · câu quyết định.** Cấm ngày tháng, tên người, lý do — xuống thân
      block hết, **không trừ `D` đã bỏ** (luật 14). Heading là dòng để lướt; nhét metadata vào là đẩy nội
      dung ra sau.
    - 🤖 = agent tự quyết, chưa hỏi ai. Đây là **danh sách phải soi khi duyệt**: người duyệt lướt §5,
      mắt dừng đúng mấy dòng đó thay vì đọc lại từ đầu.
    - 👤 = user chốt trong lúc bàn.
    - Dấu ghi **xuất xứ lúc viết**, không đổi sau khi duyệt — duyệt cả plan là gật cả hai loại, nhưng đọc
      lại plan cũ vẫn trả lời được "cái này ai quyết". User lật một `D` giữa chừng ⇒ đổi sang 👤, kèm dòng
      `**Đổi (YYYY-MM-DD):**` — **ngày nằm ở đó**, không lên heading.
    - Trùng ký hiệu với Legend §7 nhưng **khác trục**: §7 hỏi *ai kiểm được*, §5 hỏi *ai quyết* — phân
      biệt bằng vị trí, ô tick hay heading `D`.

23. **§1–§3 viết cho người chưa mở repo.** Ba section này được đọc nhiều nhất, và phần lớn người đọc
    dừng ở đó — nên dễ hiểu đứng trước đầy đủ. Người implement cần tên hàm để đối chiếu thì đã có §6–§7.
    - **Cụ thể bằng chuyện xảy ra, không bằng tên trong code**: ai làm gì, lúc nào, hệ thống làm gì,
      cuối cùng người ta thấy gì. "Khách bấm Đặt hàng, server kiểm đơn này gửi rồi chưa" — không phải
      "`POST /orders` → `checkIdem(idem_key)`".
    - **Chỉ gọi tên thứ người đọc thấy hoặc gõ**: nút, trang, lệnh, URL, thông báo lỗi hiện ra. Tên
      hàm · field · biến · file · event · payload · mã trạng thái nội bộ ⇒ §6–§7.
    - **Không trỏ `P` · `D` · `DS`** — đọc §1–§3 không phải lật xuống dưới. Cần kết quả của `P1` thì kể
      luôn kết quả đó bằng một câu ("app tự gửi lại khi chờ quá 5 giây").
    - **Không tự đúc thuật ngữ lai ghép** — gọi tên bằng câu nói việc gì xảy ra.
    - **§3 được kể theo trình tự** ("mỗi phút… rồi… xong thì…") — luật "không narrative" ở §"Luật viết"
      chỉ áp cho §4–§7. Kể một đường là đúng việc của §3.
    - **§3 có hình nếu vẽ được** — chỉ bỏ khi luồng thẳng một mạch ≤3 bước. Dạng mermaid nào cũng được,
      miễn người đọc hiểu ý đồ. Chữ trong hình cũng theo luật này: "kiểm đơn trùng", không phải
      `checkIdem()`. Cách chọn dạng và quy ước hai hình: §"§3 Mental model".
    - **Phép thử**: người chưa mở repo đọc xong kể lại được §1 đau gì, §2 xong thì thấy gì, §3 luồng chạy
      ra sao — mỗi cái một câu. Không kể được ⇒ viết lại bằng chữ thường, đừng thêm tên code cho "cụ thể",
      đừng thêm sơ đồ để bù chữ tối.
    - `verify.py` WARN khi §1–§3 có tên trông như trong code (`foo()`, `camelCase`, `snake_case`, `a.b`,
      `key: value`, `{…}`) hoặc trỏ `P`/`D`/`DS`, và khi §3 không có hình. Lint chỉ bắt được tên code —
      câu tối nghĩa vẫn phải tự đọc.

## Khung cố định — 7 section, không thêm không bớt

| §   | Tên              | Vai                                                                    |
| --- | ---------------- | ---------------------------------------------------------------------- |
| 1   | **Problem**      | đau gì, số đo thật, chưa nói giải pháp                                 |
| 2   | **Goal**         | trạng thái quan sát được sau khi xong + Ngoài scope                    |
| 3   | **Mental model** | **bây giờ chạy thế nào** · **sau plan chạy thế nào** (cùng đường, chỉ chỗ đổi) · hình · hành vi đổi ra sao (`BH1`…`BHn`) · không đụng |
| —   | `---`            | ngăn phần người đọc (1–3, luật 23) với phần người làm (4–7)            |
| 4   | **Probe**        | `### P<n>`, số dùng chung cả project — heading = câu hỏi, nhiều câu chung cách làm thì chia mục con `#### P<n>a`, `#### P<n>b`; `**Biết để làm gì:**` · `**Cách chạy lại:**` · `**Kết quả:**`. Dây nối ID nằm ở `D` (§5). Không có probe ⇒ câu "Plan này không có probe" + mỗi câu hỏi đã xét một dòng lý do |
| 5   | **Decisions**    | `D0`…`Dn`, mỗi D ≤5 dòng, heading ghi 🤖/👤 ai quyết — **cái được duyệt, cái plan sau lật** |
| 6   | **Design**       | `Tổng quan thiết kế` (sơ đồ kiến trúc mức C2, đặt lên hệ thống đang có) · `DS1`…`DSn` append-only — contract đối chiếu được; **số & tên tùy bài toán** |
| 7   | **Phases**       | Legend → ô duyệt → `### Phase 0…n` (Goal · **Cover** · Actions · Gate); phase 0 optional, phase cuối là nghiệm thu |

**Probe → Decisions → Design** là thứ tự bằng chứng → quyết định → khai triển: §4 là **cái đo được**,
§5 là **mục lục lựa chọn** (thứ người duyệt gật, thứ lead-in plan sau trỏ vào), §6 là **chỗ khai triển**
cho người implement.

**Ranh giới cần plan doc:** không có §5 lẫn §6 ⇒ việc không đủ lớn để cần plan doc, làm thẳng. Ngược lại,
chưa viết được §5 vì thiếu dữ kiện ⇒ viết §1–§4 trước, probe xong mới viết §5 (luật 16).

## §3 Mental model — kể một đường hai lần

**§3 giúp người đọc hiểu vấn đề, không phải thiết kế.** Đọc xong §3, người đọc biết hiện nay vướng ở đâu và
sau plan hết vướng ra sao, theo góc nhìn của người dùng. Cách làm bên trong thuộc §6: dữ liệu cất ở đâu, chép
lúc nào, phần nào gọi phần nào. Phép thử cho từng câu và từng hộp trong hình: bỏ nó đi mà người đọc vẫn hiểu
vấn đề, thì chuyển nó sang §6.

§3 trả đúng một câu: **người chưa mở repo đọc xong có kể lại được luồng bằng một câu không?** Viết theo
luật 23 — bằng chữ thường, tên code để dành cho §6–§7. Bốn phần, đúng thứ tự, mỗi phần có một ranh giới
dễ vượt:

| Phần | Nội dung | Đừng lấn sang |
| --- | --- | --- |
| **Bây giờ chạy thế nào** | một đường thật (một request · một job · một lần đồng bộ) từ lúc bắt đầu tới khi xong, kể bằng chuyện xảy ra — kèm hình | **cơ chế**, không phải nỗi đau — ai đau và số đo là §1. Tên hàm, chuỗi gọi hàm, điều kiện chặn từng cái một, payload là §6 |
| **Sau plan chạy thế nào** | cùng đường đó, chỉ nói chỗ khác đi và vì sao chỗ đó giải được §1 — kèm hình | không tả lại đoạn không đổi |
| **Hành vi đổi ra sao** | bảng `BH1`…`BHn` — tình huống · bây giờ · sau plan, tả cái **người dùng thấy** ("app báo đơn đã gửi, lịch sử vẫn một đơn") | khoá theo **hành vi**, không theo file; file nào sửa là §7 Actions; payload, mã lỗi là §6 |
| **Không đụng** | một dòng rào scope, gọi bằng tên người đọc hiểu ("phần thanh toán") | trỏ được về Gate `git diff --stat` thì càng tốt |

Ví dụ phần lời — cùng một luồng, viết hai kiểu:

> ❌ `POST /orders` → `OrderController.create()` → `orderService.insert(payload)` ghi thẳng bảng `order`;
> client `retryOnTimeout()` gửi lại cùng `payload` sau 5s ⇒ 2 row `state: 'new'`.
>
> ✅ Khách bấm Đặt hàng, app gửi đơn lên server, server ghi luôn một đơn mới. Mạng chậm quá 5 giây thì
> app tưởng lỗi và tự gửi lại — server không biết đó là cùng một đơn, nên ghi thêm đơn thứ hai. Khách
> thấy hai đơn giống hệt nhau trong lịch sử.

Bản ❌ đúng từng chữ nhưng chỉ người đã mở repo đọc ra; những tên đó thuộc §6.

**Vì sao kể hai lần.** Một lượt mô tả "hệ thống sau khi xong" đọc thì mượt nhưng người duyệt không thấy
được **cái gì đổi** — họ phải tự nhớ hiện trạng rồi trừ trong đầu. Hai nhãn tách ra thì phép trừ nằm sẵn
trên giấy. Và nhãn cũng chữa một lỗi cũ: bản trước viết "Chạy thế nào" mà không nói đang tả trạng thái
nào, người đọc phải đoán.

**Bảng đi hết nhánh, phần lời chỉ đi một đường.** Đó là lý do bảng không bỏ được: nhánh lỗi và ca biên
không nhét vào một đường kể được. Khác §2 ở chỗ §2 không có cột *bây giờ* và chỉ nói cái người dùng thấy.

**Hình — vẽ nếu vẽ được, dạng tự do:**

- **Mặc định có hình.** Người đọc nắm luồng bằng mắt nhanh hơn đọc chữ. Chỉ bỏ khi luồng thẳng một mạch
  ≤3 bước — lúc đó hình không nói thêm gì. Phần lời vẫn phải tự đứng được: mermaid không render ở
  terminal, diff và một số viewer.
- **Dạng hình tự do.** Mọi dạng mermaid đều dùng được. Mục đích duy nhất: người đọc nhìn hình là hiểu
  vấn đề và ý đồ của plan. Trước khi vẽ, tự hỏi "người đọc cần hiểu điều gì nhất ở plan này", rồi chọn dạng
  cho thấy điều đó rõ nhất. Hình `Bây giờ` chỉ ra chỗ vướng, hình `Sau plan` chỉ ra chỗ đó hết vướng. Hình tả
  kiến trúc hay thứ tự gọi nhau bên trong hệ thống nằm ở §6. Hình không phải kể lại từng câu của phần lời; nếu hình chỉ là phần lời cắt ra từng hộp
  thì thử dạng khác. Ba ví dụ dưới đây vẽ cùng một chuyện đặt hàng, **không phải khuôn để điền, cũng
  không phải danh sách đóng**:

  Hộp là thành phần, việc xảy ra nằm trên mũi tên — thấy ai nối với ai:

  ```mermaid
  flowchart TD
    A[App của khách] -->|1. gửi đơn| S[Server]
    S -->|2. ghi đơn| K[(Kho đơn)]
    S -->|3. báo có đơn mới| B[Bếp]
    A -.->|4. hỏi trạng thái đơn| S
  ```

  Hộp là bước — thấy thứ tự và chỗ rẽ nhánh:

  ```mermaid
  flowchart LR
    A[khách bấm Đặt hàng] --> B{đơn này đã có chưa}
    B -->|chưa| C[ghi đơn mới]
    B -->|rồi| D[trả lại đơn cũ]
  ```

  Trao đổi qua lại theo thời gian — thấy ai chờ ai, việc gì lặp lại:

  ```mermaid
  sequenceDiagram
    participant A as App của khách
    participant S as Server
    A->>S: gửi đơn
    Note over A: chờ quá 5 giây
    A->>S: gửi lại đơn đó
    S-->>A: đơn đã nhận, vẫn một đơn
  ```

- **Chữ trong hình là chữ thường** (luật 23): "khách bấm Đặt hàng", "kiểm đơn trùng", "ghi đơn" —
  không phải tên hàm. Hình ở §3 cho người chưa mở repo, cùng người đọc với phần lời.
- Hình dạng luồng **không** đổi (chỉ đổi field, đổi giá trị) ⇒ vẽ **một** hình. Hai hình y hệt nhau thì
  không so được gì — `verify.py` bắt ca này.
- **Hình `Sau plan` là bản diff của hình `Bây giờ`.** Người đọc lướt màu là biết thêm gì, bớt gì, chưa cần
  đọc chữ. Thứ được thêm hay bị bỏ phải là **một hộp có đánh dấu**, không chỉ nằm trong chữ trên mũi tên:

  | Thứ | Cách vẽ ở `flowchart` |
  | --- | --- |
  | giữ nguyên | hộp xám. Hình `Bây giờ` toàn hộp xám |
  | được thêm | hộp xanh viền dày, dòng đầu ghi **＋ MỚI**, mũi tên mới cũng màu xanh |
  | bị bỏ | hộp đỏ viền đứt, dòng đầu ghi **－ BỎ**. Hộp vẫn nằm trong hình, vì xoá hẳn thì không ai biết nó từng có |

  ```mermaid
  flowchart LR
    A[khách bấm Đặt hàng] --> C["<b>＋ MỚI</b><br/>kiểm đơn trùng"]:::new
    C --> B[ghi đơn]:::same
    A -.-> X["<b>－ BỎ</b><br/>ghi đơn không kiểm"]:::gone
    class A same
    classDef same fill:#f3f4f6,stroke:#6b7280,color:#1b2230
    classDef new fill:#bbf7d0,stroke:#15803d,stroke-width:3px,color:#1b2230
    classDef gone fill:#fee2e2,stroke:#dc2626,stroke-width:2px,stroke-dasharray:6 4,color:#1b2230
  ```

  Dạng khác thì đánh dấu bằng thứ dạng đó có, ví dụ `rect` và chữ "＋ MỚI" ở `sequenceDiagram`.
- Hai hình giữ **cùng dạng, cùng bố cục**, để mắt chỉ phải tìm chỗ đổi. Nếu plan đổi hẳn cách chạy và một
  dạng khác tả bản sau rõ hơn, thì được đổi dạng.
- Màu set thẳng trên node kèm `color:` cho chữ, **không dựa theme** — plan doc bị đọc cả trên GitHub nền
  sáng lẫn IDE nền tối. Đừng bê palette của `explain-with-diagrams` vào file: nó là bộ nền tối cứng cho
  chat, chính skill đó đã tự loại mình khỏi ca dán vào tài liệu.

**Bảng có `BH` mà hình không có ID — cố ý.** `BH2` để Gate ở §7 trỏ ngược (`— BH2`), hai đầu cách nhau
200 dòng nên cần sợi dây, đúng lý do `DS` có số. Hình thì nằm ngay trên bảng, mắt so trong vài giây —
thêm `node D` vào ô chỉ làm bảng khó đọc mà không mua được gì.

**Cái linter không kiểm được:** hành vi trong bảng có khớp logic trên hình không. Nó so được node và
hướng của hai hình khi cả hai là `flowchart`, không biết `409` trên hình với "chặn tạo trùng" trong bảng là một chuyện.

## §4 Probe — luôn có, kể cả khi không probe

Probe = **thăm dò để biết thiết kế có đứng được không**, chạy trước khi chốt `D` (luật 16). Câu trả lời
đã có sẵn từ doc/kinh nghiệm ⇒ không probe, nhưng **§4 vẫn ghi lý do**:

```markdown
## 4. Probe

Plan này không có probe. Không còn câu hỏi khả thi nào có thể lật một quyết định ở §5:

- Pooler có giữ `LISTEN/NOTIFY` 30′ không: plan 012 đã đo, rớt 0/200 (D2).
- Thư viện X có chạy trên runtime Y không: câu trả lời chỉ đổi cách test, không đổi thiết kế.
```

- Mỗi dòng là **một câu hỏi đã xét + vì sao không cần probe**: đã có kết quả ở đâu, docs nói gì, hay
  câu trả lời không đổi được `D` nào. Được trỏ `D` ở đây — đây là lời giải thích, không phải block `P`.
- Không nghĩ ra câu hỏi nào để xét ⇒ vẫn ghi một dòng nói vì sao, ví dụ "mọi thứ plan dùng đã chạy
  trên prod ở plan 008". §4 trống trơn là không nói gì với người duyệt.
- Plan có cả `P` lẫn câu hỏi đã gạt đi ⇒ block `P` trước, danh sách lý do sau.

### Từ lúc bàn tới lúc plan đủ 7 section

| Bước | Agent làm gì | `status` |
| --- | --- | --- |
| 1. Bàn với user | tìm câu hỏi mà câu trả lời lật được một quyết định. Không có câu nào thì viết luôn §1–§7 | `draft` |
| 2. Lượt 1 | viết §1–§4, đưa user xem Problem, Goal và danh sách câu hỏi. Probe tốn tiền hay tạo tài nguyên thì xin phép | `probing` |
| 3. Chạy | chạy từng `P`, chỉ chạy lại câu con chưa có câu trả lời, ghi kết quả vào plan ngay khi có, không dồn tới cuối | `probing` |
| 4. Báo kết quả | nói câu trả lời của từng `P` và hướng nó dẫn tới. Có nhiều hướng thì user chọn | `probing` |
| 5. Lượt 2 | viết §5–§7. `D` dựa vào probe thì ghi `dựa vào P<n>` | `draft` |

- **Kết quả xấu** nghĩa là hướng đang nghĩ không làm được. Agent dừng ở bước 4, báo user, không tự đổi hướng. Nếu
  Goal không đạt được nữa thì sửa §1–§3 cùng user trước khi viết §5.
- **Probe lộ ra câu hỏi mới** ⇒ thêm `P` kế tiếp, giữ `probing`.
- **Đang `draft` hay `approved` mà lộ ra câu hỏi mới** ⇒ thêm `P`, đưa `status` về `probing`, giữ nguyên §5–§7 đã
  viết. Có kết quả thì soát lại các `D` liên quan. Plan đã duyệt thì bỏ tick ô duyệt và xin duyệt lại.
- **Kết quả nằm trong plan.** `**Kết quả:**` mở đầu bằng câu trả lời (có, không, hoặc con số), rồi ngày và phiên
  bản. Code thử và log dài để ở thư mục probe, plan ghi thêm link. Chỉ ghi link là chưa đủ: người đọc plan phải
  thấy câu trả lời mà không mở file khác.

### Code thử của probe

- Mỗi probe có một thư mục `.probes/pN-<slug>/`, `N` là số của `P`. Ví dụ: `P12` nằm ở
  `.probes/p12-notify-pooler/`. Project đặt chỗ khác thì theo binding ở bước 0.
- Thư mục đó **tách khỏi code chính**: có file cấu hình và gói cài riêng, và build, test, lint của project không
  quét nó. Code chính không import code thử.
- `README.md` trong thư mục ghi cách chạy lại và kết quả chi tiết. §4 của plan ghi câu trả lời, ngày, phiên bản,
  và link tới thư mục.
- Khi probe chỉ là một lệnh, agent ghi thẳng lệnh vào `**Cách chạy lại:**` và không tạo thư mục.
- **Số `P` dùng chung cho cả project**, probe mới lấy số kế tiếp sau số lớn nhất trong các plan và trong
  `.probes/`. Mọi probe chung một thư mục `.probes/`, nên hai plan cùng đếm từ `P1` sẽ tranh nhau `p1-…`.

### Hình dạng một block `P`

Mỗi thăm dò một block `### P<n>`, cùng hình dạng với `D` và `DS`: **hỏi gì · biết để làm gì · chạy lại
thế nào · ra số gì**.

```markdown
### P1 — Pooler có giữ được `LISTEN/NOTIFY` 30′ không?

**Biết để làm gì:** rớt thì cả hướng realtime sập, phải quay về polling — thêm một job định kỳ

**Cách chạy lại:** `cd .probes/p1-notify-pooler && npm start`, 200 event

**Kết quả:** **không**, rớt 3/200 sau 6′ — 2026-09-04, pg15.4

- Cả ba event rớt ở lúc pooler đổi kết nối.
- Nối thẳng vào Postgres thì không rớt event nào.
- Chưa đo với hơn một client.
```

- **Dòng trống giữa các phần.** Markdown gộp hai dòng sát nhau thành một đoạn, nên thiếu dòng trống thì lý do và kết
  quả dính liền khi hiển thị.
- **Dòng `**Kết quả:**` chỉ là câu trả lời, ngày và phiên bản.** Chi tiết nằm ở gạch đầu dòng bên dưới, mỗi ý một
  dòng, kể cả điều chưa đo.
- Khi kết quả so sánh nhiều trường hợp theo cùng các tiêu chí, ví dụ status và mã lỗi của từng loại token, thì chi
  tiết là một bảng.

### Nhiều câu hỏi, một probe

**Probe là một cách làm, không phải một câu hỏi.** Khi nhiều câu hỏi cần cùng đầu vào và cùng cách chạy, ví dụ cùng
một token của một dịch vụ, thì chúng là **một** `P`: một số, một thư mục, một cách chạy. Chạy lại một câu thì
kết quả các câu khác giữ nguyên. Mỗi câu hỏi là một mục con có chữ cái, và mang đủ bộ ba: **câu hỏi · biết để làm gì · kết quả**.

```markdown
### P2 — Một API key của cổng thanh toán có đủ cho mọi việc app cần không?

**Cách chạy lại:** `cd .probes/p2-payment-key && npm start`

#### P2a — Key đó có tạo và hoàn được giao dịch thử không?

**Biết để làm gì:** không hoàn được thì app cần thêm key thứ hai cho việc hoàn tiền

**Kết quả:** **có**, hoàn trong 2 giây — 2026-09-04, API v3

#### P2b — Lỗi trả về có phân biệt được key sai với key thiếu quyền không?

**Biết để làm gì:** không phân biệt được thì màn cài đặt chỉ có một câu lỗi chung

**Kết quả:** **chưa chạy**
```

- **Bộ ba đi liền nhau.** Không gom mọi câu hỏi vào một danh sách, mọi lý do vào danh sách thứ hai, mọi kết quả vào
  danh sách thứ ba: người đọc phải dò chữ cái qua ba chỗ mới hiểu một câu.
- Phần chung chỉ có heading của `P` và `**Cách chạy lại:**`. Câu nào có cách đọc kết quả riêng thì ghi trong mục con.
- **Tách thành `P` riêng khi cách làm khác nhau**: khác dịch vụ, khác đầu vào, khác môi trường chạy, hay câu này phải
  có kết quả rồi mới biết hỏi câu kia thế nào.
- Heading của `P` là câu hỏi chung mà các câu con cộng lại trả lời được. Không viết nổi câu đó thì các câu không thuộc
  cùng một probe.
- **`D` trỏ thẳng tới câu nó dựa vào**: `dựa vào P2b`. Trỏ `P2` trơn nghĩa là dựa vào mọi câu của probe.
- Còn một câu chưa chạy thì cả plan vẫn ở `probing`.
- Chữ cái append-only như ID: câu mới lấy chữ kế tiếp, câu bỏ đi thì gạch `#### ~~P2a~~ — …`.

### Dây nối `P`↔`D` — viết một chiều, ở phía `D`

`P` có trước (bằng chứng), `D` có sau (dựng trên bằng chứng), nên dây nối nằm ở §5:
`D2 — **Lý do:** dựa vào `P1``. Bắt `P` khai ngược lại là vẽ cùng một quan hệ hai lần, và đặt `D2` vào
chỗ người đọc gặp nó trước khi §5 định nghĩa.

- **`P` không bao giờ trỏ `D`** — trong `P` mà xuất hiện `D<n>` ⇒ WARN.
- **Không phải `D` nào cũng cần `P`** — bất đối xứng cố ý, cùng kiểu `D`/`DS` ở luật 17. Chọn Postgres
  vì team đang chạy Postgres thì chẳng có gì để đo.
- **Nhiều–nhiều, và cả hai chiều đều viết ở `D`:** `D` đứng trên nhiều `P` ⇒ `**Lý do:**` của nó liệt kê
  hết. Một `P` làm nền cho nhiều `D` ⇒ mấy `D` đó **mỗi cái tự nhắc** `P` ấy. `P` không liệt kê gì.
- **`P` chưa chạy giữ plan ở `probing`** — để nguyên block + `**Kết quả:** **chưa chạy**`; `verify.py` báo ERROR
  nếu `status` đã sang `draft` trở đi. `D` nào nhắc nó là `D` đó chưa có nền, linter in ra.

### Luật viết từng `P`

- **Câu hỏi phải trả được bằng có/không hoặc bằng số**, kể cả từng câu con. "Tìm hiểu về queue" không phải câu hỏi.
- **`**Biết để làm gì:**` tả *ngã ba đường*, không nhắc `D` nào** — `P` ghi lúc **chưa biết**, `D` ghi
  **đã chọn nhánh nào**. Viết không nổi câu "kết quả đổi cái gì" ⇒ probe thừa, cắt.
- **Mỗi `P`, và mỗi câu con, phải có ít nhất một `D` nhắc tới** — không ai dùng thì là probe thừa, cắt. Kiểm từ phía
  người tiêu thụ, cùng cách `DS` phải có phase cover và `BH` phải có Gate nhắc.
- **`**Cách chạy lại:**` ghi đủ để người khác chạy lại** (script · lệnh · commit), không phải "đã thử
  tay thấy được". Probe không chạy lại được thì kết quả của nó không phải bằng chứng.
- `P-ID` append-only như `D` (luật 14), và dùng chung cho cả project (§"Code thử của probe").

**Khác `DS Test Strategy`:** `P` hỏi *có làm được không* — trước khi quyết. Test Strategy đo *đã làm tới
đâu* — sau khi quyết, dùng lại ở Gate §7. Cùng một script phục vụ cả hai thì `DS` đó **trỏ về `P1`**, không chép lại.

## §6 Design — hình dạng tùy bài toán

§6 trả đúng một câu: **người implement cần chốt sẵn cái gì để không phải đoán?** Cái đó khác nhau theo
bài toán, nên §6 **không có bộ subsection cố định** — chỉ có mục mở đầu `Tổng quan thiết kế` và các luật chung:

1. **Một hạng mục cần chốt = một `### DS<n> — <tên hạng mục>`** — `DS1 — Database Schema`,
   `DS2 — API Design`, `DS3 — Test Strategy`. Heading nói **loại contract** để skim được; instance cụ thể
   (`order`, `POST /orders`) nằm trong thân section. Cấm nhãn rỗng không nói loại gì: "Cơ chế", "Chi tiết".
2. **Viết ở dạng đối chiếu được**: bảng field/kiểu/bắt buộc, chữ ký hàm, mẫu request–response, bảng
   state → transition, cây thư mục, bảng ánh xạ cũ → mới. Cách các mảnh chạy cùng nhau thì
   vẽ ở `Tổng quan thiết kế`, không viết thành đoạn văn dài.
3. **Chỉ giữ `DS` có phase cover.** `DS` không xuất hiện ở dòng `Cover:` nào ⇒ không ai build theo, cắt
   (luật 17 — đây là chỗ grep ra được, không phải lời khuyên suông).
4. **Số đo thật ghi kèm điều kiện đo** (version, ngày, cách đo).
5. **`DS-ID` append-only** (luật 14): hạng mục mới lấy số kế tiếp, bỏ thì gạch
   `### ~~DS2~~ — <tên hạng mục cũ>` + dòng `**Đổi (ngày):** bỏ — <lý do>`. ID rời khỏi vị trí nên
   **sắp xếp lại §6 không phá `Cover:`**.

[`template.md`](template.md) điền sẵn §6 bằng ví dụ của **một** bài (bảng field + endpoint + test
strategy) — đọc để lấy **dạng trình bày**, không copy tên section.

### Tổng quan thiết kế — sơ đồ mở đầu §6

Mục này cho người đọc thấy **thiết kế đặt lên hệ thống đang có như thế nào**: hệ thống hiện có những phần nào,
plan thêm gì, sửa gì, và các phần nối với nhau ra sao. Nó nằm ở `### Tổng quan thiết kế`, ngay dưới
`## 6. Design`, trước `DS1`.

**Tổng quan và các `DS` là hai mức zoom của cùng một thiết kế, và cả hai đều đi ra từ các `D` ở §5.** Tổng quan
là cái nhìn chung. Mỗi `DS` phóng to một chỗ trong đó thành contract chi tiết. Thứ tự viết: chốt `D`, vẽ tổng
quan, rồi viết từng `DS`. Khi một `D` đổi, agent sửa cả hai mức.

**Mức kiến trúc hệ thống: C2 (Container) của C4.** Hình cho thấy hệ thống gồm những khối nào, mỗi khối giữ vai gì,
dữ liệu nằm ở kho nào, và ranh giới với dịch vụ ngoài. Một khối là một phần chạy được hoặc một kho dữ liệu.

| Có trong hình | Để cho `DS` (mức C3, C4) |
| --- | --- |
| khối và vai của nó, kho dữ liệu, dịch vụ ngoài | hàm, class, field, endpoint cụ thể, mã lỗi |
| vùng cho biết khối thuộc về ai: web, hệ thống này, dịch vụ ngoài | cấu trúc bên trong một khối |
| mũi tên nói việc hay dữ liệu đi qua giữa hai khối | thứ tự gọi hàm |

- Vẽ C2 bằng `flowchart` với mỗi vùng là một `subgraph`. Cú pháp `C4Container` của mermaid còn thử nghiệm, nên
  không dùng.
- Plan thêm một hệ thống ngoài mới thì có thêm hình C1 (System Context). Plan chỉ đổi bên trong một khối thì hình
  chính là C3 của khối đó, kèm một câu nói khối đó nằm ở đâu trong hệ thống.

**Bắt đầu từ hệ thống hiện tại.** Trước khi vẽ, agent đọc code để biết phần nào đang có và đang nối với nhau
ra sao. Không vẽ theo trí nhớ hay theo doc cũ.

- Hình có cả phần đang có mà thiết kế dựa vào, dù plan không sửa phần đó. Chỉ vẽ phần mới thì người đọc không
  biết nó cắm vào đâu.
- Tên khối là tên thật: tên service, agent, kho dữ liệu trong code hay config. Tên của khối đang có phải grep ra
  được. Dòng dưới tên ghi vai của khối bằng chữ thường.
- Người đọc phân biệt được bốn loại: giữ nguyên, bị sửa, làm mới, bị bỏ. Ở `flowchart` thì dùng màu xám, vàng,
  xanh, đỏ viền đứt, kèm một dòng chú thích màu. Dạng khác thì đánh dấu bằng thứ dạng đó có.
- Khối đang có mà được thêm một hàm là **bị sửa**, không phải làm mới. Tên hàm mới nằm ở `DS`.
- Nếu một phần đang có làm được việc cần làm, thì thiết kế dùng lại nó. Nếu vẫn làm mới, thì một `D` ở §5 ghi
  lý do.
- Dự án mới chưa có code thì ghi một câu nói rõ điều đó, rồi vẽ toàn bộ là phần làm mới.

**Thêm hình khác khi C2 chưa đủ.** C2 không cho thấy thứ tự theo thời gian, vòng đời trạng thái hay quan hệ dữ
liệu. Nếu điều khó hiểu nhất của thiết kế nằm ở đó, thì agent thêm một hình dạng mermaid bất kỳ cho thấy rõ điều
đó. Mục đích là người đọc hiểu thiết kế dễ dàng và chính xác. Ví dụ bên dưới chỉ là một cách, không phải khuôn.

**Nối hai mức với nhau:** mỗi `DS` có mặt trong tổng quan, số ghi ngay tại chỗ nó phóng to. `DS` không vẽ được,
ví dụ `Test Strategy`, thì ghi một dòng dưới hình. Mục này không mang số `DS`, vì không phase nào build riêng nó.

**Kiểm tổng quan** — agent làm trước khi đưa plan cho người duyệt:

| Đối chiếu | Câu hỏi | Ai kiểm |
| --- | --- | --- |
| `D` → tổng quan | Mỗi `D` làm đổi hệ thống có thấy được trong hình không? Hình có gì trái với một `D` không? | agent đọc |
| `D` → `DS` | Mỗi `DS` đi ra từ `D` nào? `D` ghi `→ DS<n>`, hoặc `DS` ghi `(D<n>)` | `verify.py` |
| tổng quan ↔ `DS` | `DS` nào chưa có mặt trong hình? Hộp mới hay bị sửa nào chưa có `DS` tả chi tiết? | `verify.py` |
| tổng quan → code | Phần đang có và mũi tên giữa chúng có đúng với code không? | agent grep từng tên |

Khi `DS` không nối với `D` nào: nếu `D` dẫn tới nó đã có, thì ghi mối nối. Nếu chưa có, thì một quyết định đang
được chốt ngầm trong `DS`: viết nó thành `D` để người duyệt thấy, hoặc cắt `DS` đó.

**Khi nào bỏ:** plan có dưới 3 `DS` và chỉ chạm một thành phần.

```mermaid
%%{init: {'theme':'base','themeVariables':{'titleColor':'#1b2230','textColor':'#1b2230','lineColor':'#64748b','edgeLabelBackground':'#ffffff'},'flowchart':{'subGraphTitleMargin':{'top':6,'bottom':16}}}}%%
flowchart TB
  subgraph WEB["WEB"]
    W["Trang đặt hàng<br/>DS4"]:::chg
  end
  subgraph SYS["HỆ THỐNG ĐƠN HÀNG"]
    A["API đơn hàng<br/>nhận và kiểm đơn<br/>DS2"]:::chg
    K[("Redis<br/>khoá chống trùng 24h<br/>DS3")]:::new
    D[("Postgres<br/>đơn hàng<br/>DS1")]:::chg
  end
  subgraph EXT["ĐƠN VỊ GIAO HÀNG"]
    G["API giao hàng"]:::same
  end
  W -->|gửi đơn| A
  A -->|đơn này<br/>đã có chưa| K
  A -->|ghi đơn| D
  A -->|báo đơn mới| G
  classDef same fill:#f3f4f6,stroke:#6b7280,color:#1b2230
  classDef chg fill:#fde68a,stroke:#b45309,stroke-width:2px,color:#1b2230
  classDef new fill:#bbf7d0,stroke:#15803d,stroke-width:3px,color:#1b2230
  style WEB fill:#eff6ff,stroke:#64748b,stroke-dasharray:4 3,color:#1b2230
  style SYS fill:#eef2ff,stroke:#64748b,stroke-dasharray:4 3,color:#1b2230
  style EXT fill:#faf7f2,stroke:#64748b,stroke-dasharray:4 3,color:#1b2230
  linkStyle default stroke:#64748b,stroke-width:1.5px,color:#1b2230
```

Đọc hình ví dụ: plan thêm một kho Redis, sửa trang đặt hàng, API và Postgres, và không đụng đơn vị giao hàng.
Kiểu dữ liệu, payload, mã lỗi vẫn nằm trong bảng của từng `DS`.

### Hạng mục `DS`

Gợi ý thứ thường phải chốt — chọn đúng bài, **không điền cho đủ bảng**:

| Bài toán              | Hạng mục `DS` thường có — dùng thẳng làm tên heading                               |
| --------------------- | ---------------------------------------------------------------------------------- |
| API / service         | `API Design` (endpoint · payload · mã lỗi) · `Idempotency & Retry`                 |
| Dữ liệu / storage     | `Database Schema` (bảng · index) · `Migration` (cách backfill)                     |
| UI / màn hình         | `State Machine` (state + transition) · `Empty–Loading–Error` (dữ liệu mỗi state)   |
| CLI / tool            | `CLI Surface` (lệnh + flag · exit code) · `Output Format` (stdout/stderr)          |
| Pipeline / job        | `Trigger` · `Đơn vị xử lý & trạng thái` · `Chạy lại` (retry, dedupe)               |
| Thư viện / SDK        | `Public API` (chữ ký) · `Compatibility` (cái gì tính là breaking)                  |
| Doc / skill / prompt  | `Cấu trúc file` · `Trigger` · `Ví dụ vào–ra`                                       |
| Refactor / migration  | `Ánh xạ cũ → mới` · `Kế hoạch tương thích` (giữ gì, xoá khi nào)                   |
| Bài nào có baseline   | `Test Strategy` (fixture · script chấm · lệnh chạy lại · baseline + ngày)          |

## Lead-in — optional, 3 nhãn đóng

Blockquote 2–4 dòng ngay dưới front matter. **Chỉ viết khi** `sources:` chứa một **doc plan khác** (không
tính PRD/SAD/backlog), hoặc plan này đổi hành vi mà một plan cũ đã định nghĩa. Không có quan hệ ⇒ vào
thẳng `## 1. Problem`.

| Nhãn                       | Nội dung                                                    |
| -------------------------- | ----------------------------------------------------------- |
| `**Nối tiếp:**`            | plan cũ làm xong phần nào, plan này giải cái nó để hở       |
| `**Lật:**` + `**Giữ:**`    | D nào của plan cũ bị bác, D nào còn hiệu lực                |
| `**Phụ thuộc:**`           | plan nào phải chạy trước, và vì sao                         |

- Nhãn không có quan hệ ⇒ **bỏ dòng đó**, không viết "không có". Mỗi nhãn ≤1 ý; dài hơn ⇒ nó thuộc §1 hoặc §5.
- **Không** nhét `status` (đã ở front matter) hay phạm vi/ngoài scope (đã ở §2).
- `supersedes: [024]` là **mức doc** cho máy; `**Lật:** D3 · D6 của 024. **Giữ:** D1 · D2` là **mức quyết
  định** cho người — chỉ có field YAML thì người đọc tưởng 024 chết hẳn.

## Doc mẫu — `template.md`

Khung doc nằm ở file riêng cạnh skill này: **[`template.md`](template.md)**. **Copy ra rồi điền**, đừng
gõ lại khung từ trí nhớ — gõ lại là thiếu section (luật 11) và lạc tên nhãn.

```bash
cp .claude/skills/write-plan/template.md .docs/042-slug.md
```

Thay `<…>` bằng giá trị lấy ở bước 0. Bỏ hẳn thứ project không có (doc nguồn, ID, design doc) — nhưng
**không bỏ section nào trong 7 section**, trừ lượt 1 của plan cần probe: xoá từ `## 5.` trở xuống và đặt
`status: probing` (luật 16). Lượt 2 lấy lại §5–§7 từ `template.md`. §6 trong template là ví dụ của **một** bài (bảng field +
endpoint + test strategy): giữ **dạng trình bày**, thay sạch nội dung.

Hai loại chỗ trống, xử lý khác nhau: **`<…>` thay bằng nội dung**, **`_(…)_` xoá đi** — nó là ghi chú
cho người điền, không thuộc plan. `verify.py` đối chiếu từng dòng với `template.md`: dòng nào còn nguyên
là chưa điền — `draft` thì WARN, `approved`/`done` thì ERROR.

`template.md` nguyên bản lint ra **0 ERROR**, nên ERROR đầu tiên sau khi copy là thứ vừa làm hỏng lúc
điền — chạy `verify.py` sớm, đừng đợi viết xong.

## Luật viết

**Chia phase theo _cái gì dùng được trước_, không theo tầng** (không "phase 1 = toàn bộ backend"). Phase
trước không được phụ thuộc phase sau.

**Item phải kiểm được**, không phải "đã làm xong X":

| ✅                                                                       | ❌                    |
| ------------------------------------------------------------------------ | --------------------- |
| `npm pack` → tarball < 2MB                                               | đóng gói xong         |
| Test dedupe: 3 lượt trong 5′ ⇒ **1 row**; lượt thứ 4 sau 16′ ⇒ **2 row** | có test cho dedupe    |
| `git diff --stat` chứng minh `lease.ts` không đổi dòng nào               | không ảnh hưởng lease |

**Văn phong** — áp cho §4–§7. §1–§3 theo luật 23: chữ thường, được kể theo trình tự, không tên code.

- **Không narrative**: câu khẳng định trạng thái ("endpoint trả 409 khi trùng key"), không kể quá trình
  ("đầu tiên ta kiểm tra key, sau đó…").
- **Ngắn nhưng đọc là hiểu ngay** — cắt chữ đệm, không cắt thông tin. Tên file/hàm/field/lệnh viết đủ,
  không viết tắt tự nghĩ ("`POST /orders` trả 409", không "trả lỗi", không "409" trơ trọi).
- Ưu tiên bảng · bullet · mermaid hơn đoạn văn. Một ý một dòng. Sơ đồ dùng ```mermaid, không ASCII art.
- **Sơ đồ trong file: dán code** ```mermaid, không dán link `mermaid.live` — link chỉ dùng lúc bàn
  trong chat (luật 1). Màu set thẳng trên node kèm `color:` cho chữ, **không dựa theme**: plan doc bị
  đọc cả trên GitHub nền sáng lẫn IDE nền tối. Quy ước hai hình trước/sau: xem §"§3 Mental model".
- Đổi quyết định giữa chừng: **một dòng** `**Đổi (YYYY-MM-DD):** <cái mới> — <lý do ngắn>` ngay trong `D`
  tương ứng, không viết lại lịch sử tranh luận. **Bỏ hẳn cũng là một kiểu đổi** — `**Đổi (ngày):** bỏ —
  <lý do>`, cộng gạch ID ở heading (luật 14). Đây là chỗ duy nhất trong `D`/`DS` được mang ngày tháng.
- Không section changelog — git history là changelog. Chỉ bump `version` + `updated`.

**Chạm UI / deploy / migration** ⇒ đưa vào checklist đúng ràng buộc project đã khai ở bước 0 (doc design,
bump version, chạy migration…). Không có ràng buộc nào thì thôi, đừng bịa.

## Kiểm doc — `verify.py`

```bash
python3 .claude/skills/write-plan/verify.py .docs/042-slug.md   # exit 1 nếu có ERROR
```

| Mức       | Bắt gì                                                                                                                                                                                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ERROR** | khung section thiếu · sai tên · sai thứ tự · `Cover:` / `(D<n>)` / `→ DS<n>` / `dựa vào P<n>` trỏ vào ID không tồn tại hoặc đã gạch · `DS` không phase nào nhận trọn (hoặc ≥2 phase cùng nhận) · phase không cover `DS` nào (trừ phase 0 và phase nghiệm thu) · phase thiếu Actions/Gate · §7 thiếu ô `👤 plan này được duyệt` ngoài mọi phase · phase cuối không phải nghiệm thu · `status: approved`/`done` mà còn dòng bê nguyên chỗ trống của `template.md` · Gate trích `BH<n>` không có trong bảng §3 · `P` không `D` nào nhắc tới · tổng quan ghi `DS` không tồn tại hoặc đã gạch · `status: done` mà còn `[ ]` · `status: approved` mà ô duyệt chưa tick · `P` **chưa chạy** hay thiếu kết quả mà `status` không phải `probing` · `status: probing` mà không có `P` nào |
| **WARN**  | `D` dài >5 dòng · `[x]` không có số/ngày làm bằng chứng · item thiếu 🤖/👤 · phase nhận trọn `DSn` mà Gate không nhắc `DSn` · phase nghiệm thu ít item Gate hơn số bullet §2 · `D` thiếu 🤖/👤 ở heading · `D` có ngày tháng ở heading (kể cả `D` đã bỏ) · §1–§3 có tên trông như trong code, cả trong nhãn node · §1–§3 trỏ `P`/`D`/`DS` · §3 không có hình (luật 23) · §6 có từ 3 `DS` mà không có `Tổng quan thiết kế`, hay tổng quan không có hình · `DS` không nối với `D` nào · `DS` không có mặt trong tổng quan · hộp mới hay bị sửa trong tổng quan không ghi `DS` · §3 hai hình giống hệt nhau · khác hướng · không chung node nào · hình `Sau plan` thêm node mà không tô màu · hai hình cùng bộ hộp mà không hộp nào được đánh dấu · còn chỗ trống chưa điền (khi `draft`) · `BH` không Gate nào nhắc · `P` thiếu `**Biết để làm gì:**` / `**Cách chạy lại:**` / `**Kết quả:**` · `P` trỏ ngược về `D<n>` · kết quả của `P` không có ngày, hay chỉ có link · hai phần của `P` dính nhau vì thiếu dòng trống · dòng `**Kết quả:**` dồn nhiều câu · §2 nhắc bed/fixture/dữ liệu mẫu (luật 5)                                                                                                                                                                           |
| **INFO**  | bảng phủ `DS → phase` · `P` chưa chạy thì `D` nào chưa có nền · `D` không action nào trích — **không phải lỗi** (luật 17)                                                                                                                                                                                     |

**Có ERROR thì làm gì** — `verify.py` không tự sửa doc (`--fix` sẽ luôn đoán sai, vì mỗi ERROR có ít nhất
hai hướng sửa lệch nhau về scope):

| ERROR                                       | Hai hướng sửa                                              | Ai quyết                          |
| ------------------------------------------- | ---------------------------------------------------------- | --------------------------------- |
| `DS4` không phase nào cover trọn            | cắt `DS4` (thiết kế thừa) · thêm/đổi phase để nhận nó      | **user** — đây là đổi scope       |
| `Cover:` / `(D<n>)` trỏ ID không tồn tại    | sửa số cho đúng · viết nốt mục còn thiếu                   | agent, nếu rõ ràng là gõ nhầm     |
| phase ≠ 0 không cover `DS` nào              | viết `DS` còn thiếu ở §6 · gộp vào phase khác              | **user** — nội dung §6 phải gật   |
| `status: done` mà còn `[ ]`                 | hạ `status` · làm nốt rồi tick                             | agent hạ status; làm nốt thì hỏi  |
| `draft`/`approved` khi còn `P` **chưa chạy** | chạy probe rồi điền kết quả · đưa `status` về `probing`   | **user** (luật 16)                |
| §7 thiếu ô duyệt ngoài phase                | chuyển dòng đó từ phase 0 ra dưới Legend · viết mới        | agent — chỉ là chuyển chỗ (luật 2) |
| phase cuối không phải nghiệm thu            | thêm phase nghiệm thu · đổi tên phase cuối nếu nó vốn là   | agent dựng khung; Gate ứng bullet §2 thì hỏi (luật 21) |

**Không bắt được, phải tự đọc:** tổng quan §6 có đúng với các `D` và với code hiện tại không · hành vi trong bảng §3 có khớp logic trên hình không
(§"§3 Mental model") · item có kiểm được thật không · Gate có đúng bằng chứng cho contract không ·
phase chia theo "cái dùng được trước" hay theo tầng · `DS` có phải contract đối chiếu được hay chỉ là văn xuôi ·
giải pháp có phải cách nhỏ nhất giải được §1 · §1–§3 người chưa mở repo đọc có hiểu không (luật 23 —
linter chỉ bắt tên code, không bắt câu tối nghĩa).
Lint sạch ≠ plan tốt.

## Bẫy hành vi — thứ `verify.py` không bắt

Lỗi **hình dạng doc** đã có luật + linter lo. Bảng này chỉ giữ lỗi **hành vi**: thứ agent làm _quanh_ cái
doc, không nằm trong doc, nên không grep ra được.

| Bẫy                                                             | Chặn bằng                                                        |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Tự tạo file plan khi user mới chỉ hỏi ý kiến                    | luật 1 — trình bày trong chat trước, user nói "lưu" mới ghi      |
| Copy hình dạng doc từ plan cũ của project                       | bước 0 — plan cũ chỉ cho **binding**; nó thường là fork cũ của skill này |
| Ghi vào doc nguồn ngay khi vừa có ý tưởng                       | luật 2 — gate `👤 plan được duyệt` của phase 0                    |
| Probe chạy rồi nhưng chỉ kể trong chat, doc không có số         | luật 16 — mỗi `P` một dòng §4: cách chạy lại + kết quả + ngày · version |
| Nhiều `P` cùng đầu vào, cùng cách chạy, chỉ khác câu hỏi        | §"Nhiều câu hỏi, một probe" — gộp thành một `P`, mỗi câu một chữ cái    |
| Đánh "xong" khi mới viết xong, chưa chạy                        | luật 10 — chỉ tick khi **chạy được và có bằng chứng** cạnh ô tick |
| Xoá dòng cũ trong backlog khi bỏ scope                          | luật 9 + 14 — backlog trỏ ngược lại; ID append-only, đánh dấu bỏ chứ không xoá |
| Thêm tầng trừu tượng / config / chỗ cắm "cho sau này" mà §2 không đòi | luật 20 — `D` phải nói vì sao cách thẳng tay không đủ; ≥2 ca thật mới tổng quát hoá |
| §1–§3 viết bằng chữ nghe kêu, người chưa mở repo đọc không ra luồng | luật 23 — một đường thật, kể bằng chuyện xảy ra; kể lại được bằng một câu |
| Sửa §3 mơ hồ bằng cách nhồi tên hàm/field cho "cụ thể"          | luật 23 — cụ thể bằng chuyện xảy ra; tên code để dành cho §6–§7   |
| Goal kể một lượt chạy trên fixture cụ thể ("chạy X trên bed Y ra Z") vì hiểu "quan sát được" là "kể lượt đo" | luật 5 — Goal tả hành vi đúng với mọi đầu vào; fixture là bằng chứng, gọi tên ở Gate §7. Phép thử: thay fixture khác, bullet còn đúng không |
| Mọi phase xanh là báo xong, chưa ai chạy thử cái §2 hứa          | luật 21 — phase nghiệm thu, Gate một dòng ứng một bullet §2, dán khối đó vào chat |
