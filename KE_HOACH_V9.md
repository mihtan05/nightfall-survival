# KE_HOACH_V9 — Thiết kế "Thế giới và nhận diện"

> **Trạng thái:** đã làm xong (`v9e`, 85/85 tiêu chí), xem dòng **Kết quả** dưới từng task. Mốc xuất phát: `v8h`, 79 tiêu chí kiểm.

# PHẦN A — THIẾT KẾ

## 1. Vì sao làm V9

V7–V8 đã làm xong ánh sáng, thời tiết, viền và phản hồi trúng đòn. Chạy thử `v8h` còn thấy bốn chỗ yếu:

1. **Bốn đợt trông như một nơi.** Cùng một nền gạch, chỉ khác màu phủ; đồ trang trí nhỏ và chỉ nằm ở khoảng 3% số ô.
2. **Icon vũ khí khó nhận ra.** Dao Bạc phủ 8% ô 32×32, Hào Quang Độc 10%, Huyết Tiễn 13%, Vòng Huyết Nguyệt 17%. Vũ khí đã tiến hoá vẫn dùng icon cũ.
3. **Vòng Huyết Nguyệt vẽ bằng thanh kiếm**, trong khi tên là trăng và mô tả là cầu máu.
4. **Không có lý do để đi đâu.** Ngoài thùng gỗ, bản đồ không có mục tiêu nào.

**Đạt khi:** nhìn một ảnh chụp không có HUD là biết đang ở đợt nào; nhìn icon trên HUD là biết vũ khí nào; mỗi đợt có một lần người chơi phải tự hỏi "có nên ra đó không?".

## 2. Phạm vi

| Phần | Nội dung | Đổi luật chơi? |
|---|---|---|
| **T1** | Địa hình riêng cho từng đợt | Không |
| **T2** | 12 icon: 6 vũ khí + 6 dạng tiến hoá | Không |
| **T3** | Vòng Huyết Nguyệt thành trăng khuyết | Không |
| **T4** | Bàn thờ: mỗi đợt một lần, 3 loại | **Có** |

**Không làm:** vật cản / va chạm với địa hình, vũ khí hay nhân vật mới (để V10), vẽ lại boss, xếp lại menu, icon bị động, tải asset mới, bloom, WebGL, mục sổ tay hay nhiệm vụ cho bàn thờ.

**Hỏng nếu:** địa hình trông giống vùng nguy hiểm; quái chìm vào nền; bàn thờ thành việc bắt buộc mỗi đợt; game chạy chậm thấy rõ.

## 3. Các cách đã cân nhắc

| Cách | Được | Mất | |
|---|---|---|---|
| **A. Vẽ bằng code: nền riêng + cụm cảnh lớn** | Không tải gì, hợp cách làm hiện tại (`DECOR`, đèn thế giới), chạy được cả khi thiếu ảnh | Hình đơn giản hơn tranh vẽ tay, phải chụp ảnh chỉnh vài lượt | **Chọn** |
| B. Tải bộ gạch CC0 mới | Chi tiết đẹp hơn | Phải duyệt nguồn và giấy phép; dễ lệch phong cách 0x72; phải ghép lại atlas | Để dành nếu A chưa đủ đẹp |
| C. Sinh bản đồ có tường, phòng, vật cản | Khác biệt lớn nhất | Quái cần biết tìm đường, dễ kẹt; phải cân bằng lại cả game | Loại |

V9 theo hướng đã đề xuất trong phiên trước (vẽ bằng code, không tải).

## 4. T1 — Địa hình theo đợt

Hai lớp, đều nằm dưới mọi vật, không va chạm:

- **Lớp nền** (sửa `buildGroundTiles`): tấm 1024×1024 vẽ sẵn như hiện nay, thêm các mảng chất liệu lớn theo đợt, liền mạch qua mép. Bản dự phòng `buildGround` (thiếu atlas) dùng chung hàm vẽ mảng.
- **Cụm cảnh** (mới): hình lớn 120–240 đơn vị, vẽ sẵn lên canvas nhỏ, đặt theo lưới băm giống `propsOnCam` nên cố định theo toạ độ và không lặp theo chu kỳ 1024.

| Đợt | Mảng nền | Cụm cảnh (3 loại mỗi đợt) |
|---|---|---|
| 1 Nghĩa địa thức giấc | Đất ẩm và cỏ úa xanh xám | Dãy mộ có hàng rào gãy · huyệt mộ mở · lối đá dẫn tới cổng đổ |
| 2 Tiếng gọi tử linh | Sàn đá xám tím, thảm rách | Vòng phép vỡ (các đoạn cung rời) · đống xương sọ · cột đá đổ |
| 3 Đất rung chuyển | Đá nâu nứt lớn, không còn lưới gạch | Khe nứt dài ánh hổ phách · tảng đá vỡ · miệng hố sụt |
| 4 Màn đêm cuối cùng | Đất cháy đen, tro xám | Gốc cây cháy · cờ và giáo gãy · mạch than âm ỉ |

```
Đợt 1 (nhìn từ trên)                 Đợt 3
  ┃ ▯ ▯ ▯ ┃   ░cỏ░                     ╲__   ▓đá▓
  ┗━ ━━  ━┛        ▭ huyệt                ╲___╱╲__  khe nứt
        ::lối đá::  ╓ ╖                   ◌ hố sụt
```

**Quy tắc**

- Lưới cụm cảnh: ô 400 đơn vị, lệch ±40, xê nửa ô so với lưới đèn để cụm cảnh nằm giữa các đèn; mỗi ô một cụm; loại và chiều lật theo `hash`. (Bản duyệt ghi 520 ±110; thử 4000 vị trí thì có chỗ không thấy cụm nào, với 400 ±40 luôn thấy 1–5.) Số nằm ở `CFG.land` và `WAVE_DEFS[i].land`.
- **Không được giống đòn đánh:** không hình tròn khép kín, không viền đứt nét, không tô đỏ. Màu phát sáng lệch ≥ 35° sắc độ so với `#ff5040`. Nhân tiện đổi `DECOR.ember` từ `#ff7a2a` (hiện vi phạm) sang `#ffc850`.
- Cụm cảnh tự nó không phát sáng và không thêm đèn vào lightmap.
- Nghỉ giữa đợt: cụm cảnh đổi dần cùng lúc với nền (`drawGround`). Chỉ giữ ảnh của đợt hiện tại và đợt kế.
- Menu dùng cảnh đợt 1. Vô tận (đợt ≥ 5) dùng cảnh đợt 4.
- "Dễ nhìn": cụm cảnh mờ còn 50%.

## 5. T2 — Icon vũ khí

Vẽ bằng code trong `ICON_DRAW`, khung 32×32, viền tối như các icon có sẵn. Hình phủ 35–65% ô.

| Vũ khí | Icon thường | Icon tiến hoá |
|---|---|---|
| Huyết Tiễn | Mũi tên hồng chéo, đầu to | Huyết Vũ: ba mũi tên xoè |
| Vòng Huyết Nguyệt | Trăng khuyết tím | Nguyệt Thực: hai trăng ngược chiều, viền vàng |
| Lôi Phạt | Giữ hình tia sét, chỉnh màu theo vũ khí | Thiên Lôi: tia sét tím rẽ nhánh |
| Dao Bạc | Dao chéo, lưỡi bản rộng | Vạn Đao: ba dao xoè, viền vàng |
| Hào Quang Độc | Làn độc xanh quanh đầu lâu | Huyết Trường: như trên màu đỏ hồng, có giọt máu |
| Sóng Xung Kích | Búa đập, hai vòng cung sóng | Địa Chấn: búa vàng, đất nứt |

- Icon thường giữ khoá cũ (`bolt`, `orbit`…), icon tiến hoá dùng khoá `evo:<id>`.
- Bản tiến hoá phải hiện ở mọi nơi đang lộ trạng thái tiến hoá: thẻ TIẾN HOÁ, kết quả trong công thức, ô trang bị trên HUD, hình bay lên khi chọn, bảng tạm dừng, bảng sát thương, sổ tay.
- Icon vẽ bằng code không làm "bẩn" canvas, nên 6 vũ khí sẽ có icon thật cả khi mở bằng `file://` (hiện lùi về ký tự).

## 6. T3 — Trăng khuyết

- `drawOrbit` vẽ trăng khuyết dựng sẵn thay cho sprite `orb`; lưng trăng hướng ra ngoài, cung kéo phía sau giữ nguyên.
- Bốn bậc theo `WEAPON_LOOK.orbit`: lưỡi mảnh → lưỡi dày → thêm lõi sáng → Nguyệt Thực tím sẫm viền vàng. **Giữ tông tím**, không dùng đỏ máu, vì đỏ dành cho vùng nguy hiểm (luật màu V7).
- Vùng trúng đòn, sát thương, số lượng và tốc độ xoay không đổi. Hình không rộng hơn vùng trúng quá 2 đơn vị để người chơi không hiểu sai tầm.
- Đổi chữ: "Cầu máu xoay quanh người" → "Trăng khuyết xoay quanh người, chém quái chạm phải"; "+1 cầu" → "+1 trăng"; "Số cầu" → "Số trăng"; "3 lưỡi" → "3 trăng".
- Khung kiếm vẫn nằm trong atlas (không ghép lại atlas chỉ vì một khung thừa).

## 7. T4 — Bàn thờ

### Cách chơi

1. Giây thứ 25 của mỗi đợt, một bàn thờ hiện ra cách người chơi 300 đơn vị, kèm một dòng thông báo. Ngoài màn hình thì có mũi tên cùng màu chỉ hướng.
2. Đứng trong vòng 34 đơn vị; thanh tròn đầy sau **2,5 giây** thì kích hoạt. Không cần phím, nên cảm ứng và tay cầm dùng được ngay. Bước ra thì thanh tụt dần (bằng nửa tốc độ đầy), không mất ngay.
3. Lại gần dưới 120 đơn vị thì hiện tên và tác dụng, để biết mình sắp nhận gì trước khi đứng vào.
4. Dùng một lần. Không dùng thì biến mất khi boss ra. Bỏ qua không bị phạt.

### Ba loại

| Bàn thờ | Màu | Tác dụng | Cái giá |
|---|---|---|---|
| **Phước lành** | Xanh lam | 40 giây: +30% sát thương, hồi 2 máu/giây | Phải trụ lại 2,5 giây trong vòng nhỏ giữa đám quái |
| **Khế ước** | Tím | 45 giây: kinh nghiệm ×1,5 | Trong lúc đó quái thường nhanh hơn 25% |
| **Thách đấu** | Vàng | Gọi một tinh anh; hạ nó rơi một rương (như rương boss) | Đánh thêm một tinh anh |

- Mỗi ván xáo một túi 3 loại và rút lần lượt, hết túi mới xáo lại. Vì vậy 3 đợt đầu luôn gặp đủ 3 loại và một ván 4 đợt có tối đa 2 lần Thách đấu.
- Hệ số nhân chồng với vật phẩm sẵn có (Thuốc cuồng nộ, Sách cổ). Boss không bị Khế ước tăng tốc.
- Hiệu ứng đang chạy hiện ở góc dưới trái cùng chỗ với hiệu ứng vật phẩm, có đếm giây.
- Tinh anh thách đấu sinh cách 170 đơn vị, báo trước 1 giây, có mũi tên vàng khi ra ngoài màn hình. Nếu chưa hạ kịp thì nó vẫn ở lại khi boss ra.
- Lần đầu gặp có gợi ý một lần: "Đứng cạnh bàn thờ để kích hoạt".
- Có ở cả Dễ, Ác mộng và Vô tận, cùng một bộ số.

### Dữ liệu và trạng thái

- Số nằm ở `CFG.altar` và bảng `ALTARS` (`data.js`). Trạng thái là `G.altar` (một cái hoặc `null`) và `G.altarBag`; `resetWorld` xoá cả hai. Không lưu vào `META`.
- Bàn thờ **không** là quái: vũ khí, bom, tự ngắm và đếm quái đều bỏ qua nó.
- `p.buffs` thêm `bless`, `pact`. HUD đang tra tên qua `ITEMS[k]`, phải tra thêm `ALTARS`.
- Quái lấy từ kho dùng lại, nên cờ "rơi rương" trên tinh anh phải được xoá trong `spawnEnemy`; nếu không, quái thường sau đó sẽ rơi rương.
- Bàn thờ thuộc về đợt đã sinh ra nó: nhảy đợt, boss ra hoặc sang đợt mới đều xoá nó.

### Hình và âm

Bệ đá vẽ bằng code, trên có tinh thể nổi theo màu từng loại (hình khác nhau: giọt, mắt, hai kiếm chéo để người mù màu vẫn phân biệt được). Vòng tiến trình là **nét liền**, không tô nền, để khác vùng nổ. Có một đèn màu tương ứng trong lightmap. Âm dùng lại tiếng có sẵn (`milestone`, `pickup`, `warn`).

## 8. Ràng buộc

- Chữ và chú thích tiếng Việt. Không thư viện, không bước build, không tải file. Không sửa tay `atlas.js`, `fx-atlas.js`.
- Giữ đường lùi: thiếu atlas, tắt "Ánh sáng đêm", "Giảm loé", "Dễ nhìn" đều chạy đúng.
- **Tương phản:** quái không được khó nhìn hơn `v8h` ở đợt nào. (Bản duyệt ghi "≥ 35% ở cả 4 đợt", nhưng đo 12 chỗ mỗi đợt thì chính `v8h` không đạt: trung vị 43,6 / 34,2 / 27,4 / 51,0%, thấp nhất 32,3 / 21,6 / 15,0 / 31,3%. V8-1 chỉ đo một chỗ ở đợt 3.) Mốc mới: cả trung vị lẫn chỗ thấp nhất của từng đợt không tụt quá 2 điểm so với các số trên. V8-1 vẫn giữ nguyên.
- **Hiệu năng:** đo xen kẽ trước/sau trong cùng phiên bằng `perf()` của V8. Cả V9 tăng ≤ 1,0 ms; khung dài nhất < 33 ms.
- Mỗi phần một bản `window.VER` (`v9a`…`v9d`). Không đẩy lên `main` khi chưa được bảo (đẩy là phát hành).

## 9. Nghiệm thu

| Mã | Kiểm gì |
|---|---|
| **V9-1** | Đi 2000 đơn vị ở mỗi đợt luôn thấy ≥ 1 cụm cảnh; vị trí cố định; 4 đợt không dùng chung loại nào; đợt 7 không lỗi |
| **V9-2** | Tương phản golem ở 12 chỗ × 4 đợt không tụt quá 2 điểm so với `v8h`; màu phát sáng lệch ≥ 35° |
| **V9-3** | 12 icon đều có ảnh, phủ 35–65% ô, không trùng nhau; sau khi tiến hoá, HUD và sổ tay đổi icon |
| **V9-4** | Trăng vẽ không rộng hơn vùng trúng quá 2 đơn vị; sát thương vòng trong 10 giây với cảnh cố định giống bản cũ |
| **V9-5** | Bàn thờ: hiện đúng giây 25, đứng 2,5 giây thì kích hoạt, bước ra thì tụt; đủ 3 loại trong 3 đợt; hết giờ thì chỉ số về như cũ; tinh anh thách đấu rơi đúng một rương, quái dùng lại sau đó không rơi; ván mới sạch trạng thái |

Sửa kèm: tiêu chí cũ nào dựa vào `orb` hoặc chữ "cầu" thì cập nhật theo. Tổng mong đợi: **84/84**.

**Bot:** thêm lựa chọn để bot đi tới bàn thờ. Chạy 20 ván không dùng và 20 ván luôn dùng. Ván luôn dùng nên thắng **9–14/20** (mốc C3 là 11/20). Vượt 14 thì giảm Thách đấu trước, vì rương cho 2 lần lên cấp và hồi 30% máu. 20 ván vẫn dao động nhiều, nên đây là ngưỡng cảnh báo chứ không phải bằng chứng cân bằng.

**Người thật:** ảnh chụp 4 đợt trước/sau gửi bạn duyệt ngay sau T1, trước khi làm tiếp. Bản V9 cuối cần bạn chơi một ván để đánh giá bàn thờ có vui không; bot không trả lời được câu đó.

## 10. Thứ tự và độ lớn

**T2 → T3 → T1 → T4.** Hai phần nhỏ làm trước vì độc lập và thấy kết quả ngay. T1 cần vài lượt chỉnh theo ảnh. T4 làm cuối vì là phần duy nhất đổi luật chơi, và có thể tách ra bản sau mà ba phần kia vẫn dùng được.

Đây là một đợt lớn cỡ V8. File chạm tới: `data.js`, `render.js`, `game.js`, `icons.js`, `ui-hud.js`, `ui-cards.js`, `ui-menu.js`, `ui.js`, `index.html`, `tools/checks.js`, `tools/balance-bot.js`, `CLAUDE.md`.

## 11. Những điều tôi tự quyết, xin bạn xem lại

1. Trăng màu **tím**, không đỏ máu, để giữ luật màu nguy hiểm.
2. Bàn thờ kích hoạt bằng cách **đứng gần**, không có phím riêng.
3. Mỗi đợt chỉ **một** bàn thờ, và bỏ qua không bị phạt.
4. Địa hình **không có va chạm**.
5. Các con số của bàn thờ (25 giây, 30%, 25%, ×1,5) là điểm bắt đầu, sẽ chỉnh theo bot và lượt chơi thử.

---

# PHẦN B — CÁC BƯỚC LÀM

> **Cho người/agent thực hiện:** BẮT BUỘC dùng skill `superpowers:subagent-driven-development` hoặc `superpowers:executing-plans` để làm từng task. Các bước dùng ô `- [ ]` để theo dõi.

**Mục tiêu:** Bốn đợt có địa hình riêng, vũ khí có icon nhận ra được, Vòng Huyết Nguyệt là trăng khuyết, mỗi đợt có một bàn thờ đáng cân nhắc.

**Kiến trúc:** T1–T3 chỉ ở lớp vẽ và giao diện (`render.js`, `icons.js`, `ui-*.js`). T4 thêm một vật thể duy nhất `G.altar` (không phải quái), cập nhật trong `update()` và vẽ trong `renderScene()`. Mọi số và bảng nằm ở `data.js`.

**Công nghệ:** JS thuần (script thường), Canvas 2D. Kiểm bằng `tools/checks.js` → `runChecks()`.

**Spec:** Phần A ở trên.

## Ràng buộc chung

- Chữ trong game, chú thích, tài liệu: tiếng Việt. Không thư viện, không bước build, không tải file. Không sửa tay `atlas.js`, `fx-atlas.js`.
- Số cân bằng và bảng dữ liệu nằm trong `src/js/data.js`; tọa độ nét vẽ nằm cạnh hàm vẽ.
- Màu phát sáng mới lệch sắc độ ≥ 35° so với `CFG.light.zoneCol` (`#ff5040`, 5°). Vùng nguy hiểm là thứ duy nhất được vẽ đỏ, tròn khép kín, viền đứt nét. Vòng tiến trình bàn thờ phải là nét liền, không tô nền.
- Tương phản: theo mốc `BASE` trong V9-2. Hiệu năng: cả V9 tăng ≤ 1,0 ms trung vị `render(1)` so với Task 0, khung dài nhất < 33 ms.
- Mỗi task đổi `window.VER` (`src/index.html`) và commit bằng tài khoản git của người dùng, **không** có dòng `Co-Authored-By`. Không push.

**Cách chạy kiểm:** `preview_start` cấu hình `nightfall-survival-8766`, mở `http://localhost:8766/src/index.html`, khung **1280×720** (mốc tương phản đo ở cỡ này), `show_pane('preview')`. Nạp `../tools/checks.js?v=<Date.now()>` bằng thẻ `<script>`, bấm `#startBtn`, gọi `runChecks()` qua `setTimeout`, chờ rồi đọc kết quả (mỗi lệnh JS trong pane tối đa 45 giây). "Chạy bộ kiểm" dưới đây nghĩa là cả chuỗi này.

Phép thử mới viết trong `runChecks()`, ngay sau khối `V8-6`, dùng các tên có sẵn: `fresh()`, `v` (= `__vs`), `P()`, `ok(mã, tên, đạt, chi tiết)`.

## Trọng tâm review

Năm tình huống thiết kế ngụ ý nhưng dễ bị bỏ sót; mỗi dòng đã có phép thử ở task ghi kèm.

1. **Bảng chọn thẻ mở giữa lúc đang đứng ở bàn thờ:** thanh tiến trình đứng yên, chơi tiếp từ chỗ cũ, không mất và không tự đầy (Task 5).
2. **Boss ra đúng lúc vừa kích hoạt Thách đấu:** tinh anh vẫn phải xuất hiện, người chơi không mất công đứng (Task 5).
3. **Chơi lại khi Phước lành / Khế ước còn chạy:** ván mới không còn hiệu ứng, quái không còn nhanh (Task 5).
4. **Mở bằng `file://`:** 12 icon vũ khí vẽ bằng code phải hiện, không lùi về ký tự (Task 1).
5. **Màn hình dọc của điện thoại (khoảng 360×780 đơn vị):** luôn thấy cụm cảnh, và nhãn bàn thờ không tràn mép (Task 3, Task 6).

## Cấu trúc file

| File | Trách nhiệm trong V9 |
|---|---|
| `src/js/data.js` | `CFG.land`, `WAVE_DEFS[i].land`, `CFG.altar`, `ALTARS`, một mục `HINTS`, chữ của Vòng Huyết Nguyệt |
| `src/js/icons.js` | 12 hàm vẽ icon vũ khí, `i_bless`, `i_pact`, `weaponIcon()` |
| `src/js/render.js` | mảng nền, `LAND`, `landOnCam`, `drawLand`, `moonImg`, `drawAltar`, `drawAltarUI`, `drawArrow` |
| `src/js/game.js` | `updateAltar`, tác dụng bàn thờ, cờ `e.prize` |
| `src/js/ui-cards.js`, `ui-hud.js`, `ui-menu.js`, `ui.js` | gọi `weaponIcon()`; HUD hiện `bless` / `pact`; hook `__vs.altar` |
| `tools/checks.js`, `tools/balance-bot.js` | V9-1…V9-5; bot biết đi tới bàn thờ |

---

### Task 0: Mốc "trước V9"

**Files:** Modify: `KE_HOACH_V9.md` (ghi kết quả). Create: `tools/shots/v9-before-wave1..4.png`.

- [x] **Bước 1:** Chạy bộ kiểm trên `v8h`: **79/79** (13/12/2026, 1280×720, pane hiện).
- [ ] **Bước 2:** Đo `render(1)` 120 lần với 300 quái và 6 vũ khí cấp 8, ba lượt, ghi trung vị. Lúc viết kế hoạch ra 0,8 / 0,8 / 0,8 ms (còn 256–276 quái sau 2 giây); đo lại ở phiên làm việc vì số này đổi theo máy.
- [ ] **Bước 3:** Chụp canvas 4 đợt, cùng cảnh cho cả trước và sau: `startGame()`, `skipTo(i)`, người chơi ở `(0, 0)`, 12 golem trên vòng 200 đơn vị, `G.t = 5`, `render(1)`, `cv.toDataURL()`.
- [ ] **Bước 4:** Chạy `runBot()` 20 ván trên tiến trình trắng, ghi số ván thắng. Đây là mốc cho Task 7; mốc C3 (11/20) đo từ trước V7.

**Kết quả:** 79/79; `render(1)` 0,8 ms (≈ 300 quái); bot `v8h` 20 ván thắng 9, thời gian trung vị 650 giây.

---

### Task 1: Icon vũ khí (T2)

**Files:** Modify: `src/js/icons.js`, `src/js/ui-cards.js`, `src/js/ui-hud.js`, `src/js/ui-menu.js`, `src/js/ui.js`, `src/index.html`. Test: `tools/checks.js`.

**Interfaces:**
- Produces: khoá `ICONS` mới `'evo:bolt'`, `'evo:orbit'`, `'evo:lightning'`, `'evo:knife'`, `'evo:aura'`, `'evo:nova'`.
- Produces: `weaponIcon(id: string, evo: boolean): HTMLElement` trong `icons.js` — `evo` đúng thì dùng `'evo:' + id`; ký tự dự phòng luôn là `WEAPONS[id].icon`.

- [ ] **Bước 1: Viết `V9-3` (trượt trước)**

```js
{ // ---- V9-3 (T2): icon vũ khí ----
  const ids = Object.keys(WEAPONS), keys = [...ids, ...ids.map(i => 'evo:' + i)], cover = {}, srcs = new Set();
  for (const k of keys) {
    if (!ICONS[k]) { cover[k] = 0; continue; }
    const im = new Image(); im.src = ICONS[k]; await im.decode(); srcs.add(ICONS[k]);
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
    cover[k] = n / 1024;
  }
  const byCode = keys.every(k => ICON_SPEC[k] && ICON_SPEC[k][0] === 'draw');   // không lấy từ atlas → không "bẩn" canvas trên file://
  fresh(); v.give('knife', 1); const img = () => document.querySelector('#hud .chip.w[title^="Dao Bạc"], #hud .chip.w[title^="Vạn Đao"]').querySelector('img');
  const before = img().src === ICONS.knife; v.evolve('knife'); const after = img().src === ICONS['evo:knife'];
  const book = bookIcon('evo:knife').src === ICONS['evo:knife'], recipe = !!evoRecipe('knife', 8, 3).querySelector('.rn img');
  const vals = Object.values(cover);
  ok('V9-3', '3.1 12 icon vũ khí vẽ bằng code, phủ 35–65% ô, không trùng; tiến hoá thì HUD, sổ tay, công thức dùng icon mới',
    vals.every(x => x >= 0.35 && x <= 0.65) && srcs.size === 12 && byCode && before && after && book && recipe,
    `phủ ${(Math.min(...vals) * 100).toFixed(0)}–${(Math.max(...vals) * 100).toFixed(0)}%, ${srcs.size}/12, code ${byCode}, HUD ${before}/${after}, sổ ${book}, công thức ${recipe}`);
}
```

- [ ] **Bước 2:** Chạy bộ kiểm → `V9-3` trượt (hiện phủ 8–26%, chưa có khoá `evo:`).
- [ ] **Bước 3:** Vẽ 12 icon trong `ICON_DRAW` bằng `poly32` theo bảng ở mục 5 Phần A, trỏ `ICON_SPEC` tới chúng. Màu chính lấy từ `WEAPON_LOOK[id].tiers` (bậc 1 cho bản thường, bậc 4 cho bản tiến hoá) để icon khớp màu vũ khí trong trận. Mỗi dáng phải nhận ra ở 26 px.
- [ ] **Bước 4:** Viết `weaponIcon` và thay ở mọi nơi đang gọi `iconEl` cho vũ khí: thẻ (`renderCards`: `u.kind === 'evo'`), `evoRecipe` (thêm icon tiến hoá vào `.rn`, giữ chữ), `upgradeCue`, `renderDmgList`, `chip`, `renderPause`, `bookIcon`. Trạng thái tiến hoá lấy từ `p.weapons[id].evo`. Với `chip`, `title` cũng đổi sang tên tiến hoá.
- [ ] **Bước 5:** Chạy bộ kiểm → `V9-3` đạt, các tiêu chí khác không giảm; V5-9 9.4 (nút ≥ 44 px) vẫn đạt.
- [ ] **Bước 6:** Chụp HUD, bảng chọn thẻ và sổ tay ở 1280×720 và 375×812. Icon nào không nhận ra thì sửa dáng.
- [ ] **Bước 7:** VER `v9a`, commit `V9 T2: icon riêng cho vũ khí và dạng tiến hoá`.

**Kết quả:** `V9-3` đạt. Icon Hào Quang Độc lúc đầu phủ 71% ô (trượt), thu nhỏ khói còn 64%.

---

### Task 2: Trăng khuyết (T3)

**Files:** Modify: `src/js/render.js` (`drawOrbit`), `src/js/data.js`, `src/index.html`. Test: `tools/checks.js`.

**Interfaces:**
- Produces: `moonImg(tier: 1|2|3|4): HTMLCanvasElement` — ảnh 40×40 vẽ sẵn theo bậc, tâm trăng ở (20, 20), lưng trăng hướng +x, 2 px ảnh = 1 đơn vị khi `w.r × √mArea = 8`.

- [ ] **Bước 1: Viết `V9-4` (trượt trước).** Phép thử đo bề rộng ảnh và chụp lại chỉ số gốc để chắc chắn không ai đổi sát thương.

```js
{ // ---- V9-4 (T3): trăng khuyết ----
  const has = typeof moonImg === 'function'; let wide = 99, diff = 0; const imgs = new Set();
  if (has) { wide = 0; for (let t = 1; t <= 4; t++) {
    const c = moonImg(t), d = c.getContext('2d').getImageData(0, 0, 40, 40).data; imgs.add(c.toDataURL());
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (d[(y * 40 + x) * 4 + 3] > 100) wide = Math.max(wide, Math.hypot(x + 0.5 - 20, y + 0.5 - 20) / 2);
  } diff = imgs.size; }
  const b = WEAPONS.orbit.base, same = b.dmg === 7 && b.count === 2 && b.radius === 62 && b.spin === 3 && b.r === 8 && b.hitCd === 0.45;
  const txt = [WEAPONS.orbit.desc, ...WEAPONS.orbit.levels.map(l => l.d), COUNT_NAMES.orbit, EVOLUTIONS.orbit.desc].join(' ');
  ok('V9-4', '4.1 Trăng khuyết 4 bậc khác nhau, không rộng hơn vùng trúng (8) quá 2 đơn vị; chỉ số không đổi; chữ không còn "cầu"/"lưỡi"',
    has && wide <= 10 && diff === 4 && same && !/cầu|lưỡi/i.test(txt), `rộng ${wide.toFixed(1)}, ${diff}/4 hình, chỉ số ${same}, chữ ${!/cầu|lưỡi/i.test(txt)}`);
}
```

- [ ] **Bước 2:** Chạy bộ kiểm → `V9-4` trượt.
- [ ] **Bước 3:** Viết `moonImg` (hình tròn trừ hình tròn lệch; màu `col`/`col2` của `WEAPON_LOOK.orbit.tiers[tier-1]`; bậc 3 thêm lõi sáng; bậc 4 viền `#ffd166`). Trong `drawOrbit`, bỏ nhánh sprite `orb` và nhánh vẽ dự phòng, thay bằng ảnh này xoay theo `a`. Giữ cung kéo, vòng quỹ đạo, `SETTINGS.fxAlpha`.
- [ ] **Bước 4:** Đổi chữ đúng như mục 6 Phần A. `SPRITES.orb` giữ nguyên (tiêu chí Giai đoạn 2 còn kiểm).
- [ ] **Bước 5:** Chạy bộ kiểm → `V9-4` đạt; V7-2 (màu cách đỏ ≥ 35°) và `EXP8` vẫn đạt.
- [ ] **Bước 6:** VER `v9b`, commit `V9 T3: Vòng Huyết Nguyệt thành trăng khuyết`.

**Kết quả:** `V9-4` đạt, sát thương vòng không đổi.

---

### Task 3: Khung cụm cảnh và đợt 1 (T1)

**Files:** Modify: `src/js/data.js`, `src/js/render.js`, `src/index.html`. Test: `tools/checks.js`.

**Interfaces:**
- Produces: `CFG.land = { cell: 400, jit: 40, clearA: 0.5 }`; `WAVE_DEFS[i].land = { kinds: [tên, tên, tên], patch: [màu, màu] }`.
- Produces: `LAND[tên] = { w, h, glow?: '#rrggbb', draw(g) }` — `w`, `h` là đơn vị thế giới, 120–240; `draw` vẽ 1 px = 1 đơn vị lên canvas `w×h`. Phần phát sáng phải khai màu ở `glow`.
- Produces: `landOnCam(camX, camY, out, wi): {x, y, h, kind}[]` — chỉ trả các cụm có **khung hình** cắt khung nhìn; `x, y` là tâm.
- Produces: `drawLand(camX, camY, wi, alpha)`.

Tên cụm cảnh, cố định cho cả Task 3 và 4: đợt 1 `graves`, `openGrave`, `gate`; đợt 2 `brokenCircle`, `skullPile`, `fallenPillar`; đợt 3 `fissure`, `shatteredRock`, `sinkhole`; đợt 4 `burntTree`, `brokenBanner`, `emberVein`.

- [ ] **Bước 1: Viết `V9-1` (trượt trước)**

```js
{ // ---- V9-1 (T1): cụm cảnh theo đợt ----
  const has = typeof landOnCam === 'function'; let mn = 99, same = false, uniq = 0, size = false, end = 'chưa có', vw = VW, vh = VH;
  if (has) {
    const walk = () => { for (let i = 0; i < 4; i++) for (let d = 0; d <= 2000; d += 50) for (const [x, y] of [[d, 50], [50, d], [-d, d]]) mn = Math.min(mn, landOnCam(x, y, [], i).length); };
    walk(); VW = 360; VH = 780; walk(); VW = vw; VH = vh;   // cả màn dọc của điện thoại
    same = JSON.stringify(landOnCam(123, 456, [], 1)) === JSON.stringify(landOnCam(123, 456, [], 1));
    const all = WAVE_DEFS.flatMap(w => w.land.kinds); uniq = new Set(all).size;
    size = all.every(k => LAND[k] && LAND[k].w >= 120 && LAND[k].w <= 240 && LAND[k].h >= 120 && LAND[k].h <= 240);
    fresh(); v.skipTo(6); try { render(1); end = 'ok'; } catch (e) { end = e.message; }
  }
  ok('V9-1', '1.1 Cụm cảnh: luôn thấy ≥ 1 ở mọi đợt, cả màn dọc; cố định theo toạ độ; 12 loại không dùng chung; vô tận không lỗi',
    has && mn >= 1 && same && uniq === 12 && size && end === 'ok', `ít nhất ${mn}, cố định ${same}, ${uniq}/12 loại, cỡ ${size}, vô tận ${end}`);
}
```

Nếu `VW`/`VH` không gán được từ ngoài `render.js`, thêm tham số tuỳ chọn cho `landOnCam` thay vì bỏ phần màn dọc.

- [ ] **Bước 2: Viết `V9-2`** — hàm `contrastMap()` đặt ở đầu `checks.js` (gắn vào `window`) để gọi tay được khi chỉnh màu.

```js
window.contrastMap = function () {   // 12 chỗ × 4 đợt: [trung vị, thấp nhất] độ chênh sáng golem/nền (%), khung 1280×720
  const P = G.player, st = G.state, out = []; G.state = 'over';   // dừng update để cảnh đứng yên
  const lum = pts => { let s = 0; for (const [x, y] of pts) { const d = ctx.getImageData(x - 2, y - 2, 4, 4).data; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; } return s / (pts.length * 16); };
  for (let w = 0; w < 4; w++) {
    const a = [];
    for (let k = 0; k < 12; k++) {
      __vs.skipTo(w); for (const q of ['enemies', 'gems', 'bullets', 'fx', 'sfx', 'parts', 'texts']) G[q].clear();
      G.decals.length = 0; G.zones.length = 0; G.shake = 0; P.x = k * 337; P.y = k * 211; G.t = 5 + k * 3;
      const ring = Array.from({ length: 20 }, (_, i) => [P.x + Math.cos(i / 20 * TAU) * 200, P.y + Math.sin(i / 20 * TAU) * 160]);
      const scr = ring.map(([x, y]) => [Math.round(cv.width / 2 + (x - P.x) * ZOOM * SCREEN), Math.round(cv.height / 2 + (y - P.y) * ZOOM * SCREEN)]);
      render(1); const bg = lum(scr);
      for (const [x, y] of ring) { const e = spawnEnemy('golem', x, y); e.inT = 0; e.anim = 0; e.speed = 0; }
      render(1); a.push(100 * Math.abs(lum(scr) - bg) / Math.max(1, bg));
    }
    a.sort((x, y) => x - y); out.push([(a[5] + a[6]) / 2, a[0]]);
  }
  G.enemies.clear(); G.state = st; return out;
};
```

`V9-2` gọi `fresh()`, bật `SETTINGS.light`, đặt `light.failed = false`, rồi so với `BASE = [[43.6, 32.3], [34.2, 21.6], [27.4, 15.0], [51.0, 31.3]]` (đo trên `v8h`; lặp 5 lần chỉ lệch 0,7 điểm ở lần đầu). Đạt khi mỗi số ≥ mốc − 2 **và** mọi `LAND[k].glow` lệch ≥ 35° so với `CFG.light.zoneCol` (dùng lại cách tính `hdist` của V8-3). Trước khi thêm cụm cảnh, chạy một lần để chắc mốc khớp trên `v9b`.

- [ ] **Bước 3:** Chạy bộ kiểm → `V9-1` trượt; phần tương phản của `V9-2` đạt.
- [ ] **Bước 4:** Viết `landOnCam`. Dựa theo `propsOnCam`, tâm ô cộng thêm nửa ô: `x = cx·cell + cell + h % (2·jit+1) − jit` (tương tự cho `y` với `h >>> 12`), `h = hash(cx + 1301, cy + 52711)`, loại `kinds[(h >>> 4) % 3]`, lật khi `h & 1`.
- [ ] **Bước 5:** Viết `drawLand` và gọi trong `drawGround` (cùng `globalAlpha` với nền khi nghỉ giữa đợt) và `renderAttract`. Ảnh dựng khi cần, giữ theo đợt, bỏ ảnh của đợt cách xa hơn 1 như `groundCvs`. "Dễ nhìn" nhân `CFG.land.clearA`.
- [ ] **Bước 6:** Vẽ 3 cụm của đợt 1 và mảng nền đợt 1 (`groundTexture(g, S, wi)`, gọi trước `groundPatches` trong cả `buildGroundTiles` và `buildGround`, liền qua mép). Để test chạy được, 9 tên còn lại khai báo với `draw` rỗng.
- [ ] **Bước 7:** Chạy bộ kiểm → `V9-1`, `V9-2`, `V8-1`, `V7-1` đạt.
- [ ] **Bước 8: DỪNG, hỏi người dùng.** Gửi ảnh đợt 1 trước/sau. Chưa đồng ý về phong cách thì chưa vẽ ba đợt còn lại.
- [ ] **Bước 9:** Commit `V9 T1: khung cụm cảnh và địa hình đợt 1` (chưa đổi VER).

**Kết quả:** người dùng duyệt ảnh. Hai chỗ khác kế hoạch: `V9-2` so cùng một cảnh khi tắt và bật địa hình trong một lần chạy (số tuyệt đối trôi tới 3 điểm giữa các lần đo); giữ cả 12 ảnh cụm cảnh trong bộ nhớ (≈ 2 MB) thay vì xoá bớt.

---

### Task 4: Địa hình đợt 2–4 (T1)

**Files:** Modify: `src/js/render.js`, `src/js/data.js`, `src/index.html`. Test: `tools/checks.js`.

**Interfaces:** Consumes: `LAND`, `drawLand`, `groundTexture`, `contrastMap()` từ Task 3. Không tạo hàm mới.

- [ ] **Bước 1:** Thêm vào `V9-1` điều kiện không cụm nào rỗng: dựng ảnh mỗi loại, số điểm có alpha > 60 phải ≥ 8% khung `w×h`. Chạy → trượt vì 9 loại còn rỗng.
- [ ] **Bước 2:** Vẽ 9 cụm và 3 mảng nền theo bảng mục 4 Phần A. `brokenCircle` gồm ≤ 4 đoạn cung rời, hở ≥ 25% chu vi. `fissure` dùng `#ffc850`. `sinkhole` méo, không tròn đều, không viền sáng. Đợt 3 và 4 che hẳn lưới gạch.
- [ ] **Bước 3:** Đổi `DECOR.ember` từ `#ff7a2a` sang `#ffc850`.
- [ ] **Bước 4:** Chạy bộ kiểm → `V9-1`, `V9-2` đạt. Đợt 3 có ít khoảng trống nhất (thấp nhất 15%): nếu trượt thì làm tối mảng nền, không sửa mốc.
- [ ] **Bước 5:** Đo `render(1)` xen kẽ có/không `drawLand`: tăng ≤ 0,5 ms.
- [ ] **Bước 6: DỪNG, hỏi người dùng.** Gửi 4 cặp ảnh trước/sau, kèm một ảnh đợt 3 có vùng nổ thật đặt cạnh `fissure` và `sinkhole` để kiểm chúng không giống nhau.
- [ ] **Bước 7:** VER `v9c`, commit `V9 T1: địa hình riêng cho đợt 2–4`.

**Kết quả:** người dùng duyệt ảnh. Tương phản trung vị 4 đợt 43,8→49,4; 36,0→50,8; 29,0→75,3; 48,0→102,5. `render(1)` 0,9 ms có và không có `drawLand`. Dựng nền một đợt 27–50 ms (trước ≈ 11), một lần lúc bắt đầu nghỉ.

---

### Task 5: Luật bàn thờ (T4)

**Files:** Modify: `src/js/data.js`, `src/js/game.js`, `src/js/ui.js`. Test: `tools/checks.js`.

**Interfaces:**

```js
CFG.altar = { at: 25, dist: 300, r: 34, hold: 2.5, drain: 0.5, show: 120, light: 90, duel: { dist: 170, tele: 1, hp: 1 } };   // duel.hp: nhân thêm máu tinh anh thách đấu
const ALTARS = {
  bless: { name: 'Phước lành', color: '#5cc8ff', dur: 40, dmg: 1.3, regen: 2, desc: '40 giây: +30% sát thương, hồi 2 máu/giây' },
  pact:  { name: 'Khế ước',    color: '#b583ff', dur: 45, xp: 1.5, speed: 1.25, desc: '45 giây: kinh nghiệm ×1,5 · quái nhanh hơn 25%' },
  duel:  { name: 'Thách đấu',  color: '#ffd166', desc: 'Gọi một tinh anh · hạ nó rơi rương' },
};
```

- Produces: `G.altar: null | { kind, x, y, k: 0..1, wave: number, used: boolean, t: number, sx?, sy? }`; `G.altarBag: string[]`.
- Produces: `spawnAltar(kind?: string): object`, `updateAltar(dt): void`; hook `__vs.altar(kind)` đặt bàn thờ ngay tại chỗ người chơi.
- Produces: `p.buffs.bless`, `p.buffs.pact` (giây còn lại; vòng lặp sẵn có trong `update()` tự trừ); `e.prize: boolean`.

- [ ] **Bước 1: Viết `V9-5` (trượt trước).** Mỗi dòng là một điều kiện phải đúng; `stay()` giữ người chơi tại bàn thờ, đặt `G.enemies.clear()` và máu 1e6 để quái không xen vào.

```js
{ // ---- V9-5 (T4): bàn thờ ----
  const R = {}, has = typeof updateAltar === 'function';
  if (has) {
    const base = () => { fresh(); P().hp = P().maxHp = 1e6; G.xpNeed = 1e9; G.enemies.clear(); }, calmTick = s => { for (let i = 0; i < s * 10; i++) { G.enemies.clear(); v.tick(0.1); } };
    const go = () => { P().x = G.altar.x; P().y = G.altar.y; };
    base(); calmTick(24.8); R.som = !G.altar; calmTick(0.4); R.dung25 = !!G.altar && Math.abs(Math.hypot(G.altar.x - P().x, G.altar.y - P().y) - 300) < 1;
    go(); calmTick(1.5); const k1 = G.altar.k; P().x += 200; calmTick(1); R.tut = k1 > 0.5 && G.altar.k < k1 && G.altar.k > 0;   // bước ra: tụt dần, không về 0 ngay
    go(); G.state = 'levelup'; const k2 = G.altar.k; v.tick(3); R.theDung = G.altar.k === k2; G.state = 'play';                     // đang chọn thẻ: đứng yên
    // Phước lành
    base(); const d0 = dmgMul(P()); v.altar('bless'); calmTick(2.4); const chua = !P().buffs.bless; calmTick(0.3);
    R.phuoc = chua && Math.abs(dmgMul(P()) / d0 - 1.3) < 1e-9 && P().buffs.bless > 39; P().hp = 100; calmTick(5); R.hoi = Math.abs(P().hp - 110) < 1;
    calmTick(40); R.hetPhuoc = dmgMul(P()) === d0;
    // Khế ước: quái thường nhanh 25%, boss không; kinh nghiệm ×1,5
    const run = (type, pact) => { base(); P().buffs.pact = pact ? 45 : 0; const e = type === 'boss' ? v.spawnBoss('boss') : spawnEnemy(type); Object.assign(e, { x: P().x + 300, y: P().y, speed: 50, nextSkill: 99 }); const x = e.x; v.tick(0.5); return x - e.x; };
    R.nhanh = Math.abs(run('golem', true) / run('golem', false) - 1.25) < 0.03; R.boss = Math.abs(run('boss', true) / run('boss', false) - 1) < 0.03;
    base(); P().buffs.pact = 45; const x0 = G.xp; addXp(10); R.kn = Math.abs(G.xp - x0 - 15 * P().xpMul) < 1e-6;
    // Thách đấu: đúng 1 tinh anh, hạ rơi đúng 1 rương; quái dùng lại từ kho không rơi rương
    const prizes = () => G.enemies.items.filter(e => !e.dead && e.prize), chests = () => G.gems.items.filter(g => g.kind === 'chest').length;
    base(); v.altar('duel'); v.tick(2.6); v.tick(1.2); R.duel = prizes().length === 1 && prizes()[0].elite;
    if (R.duel) { const e = prizes()[0]; e.x = P().x + 250; killEnemy(e); R.ruong = chests() === 1; v.tick(0.1); for (let i = 0; i < 20; i++) killEnemy(spawnEnemy('skeleton', P().x + 260, P().y)); R.khongLay = chests() === 1; }
    // Boss ra ngay sau khi kích hoạt: tinh anh vẫn tới; bàn thờ chưa dùng thì biến mất
    base(); v.altar('duel'); v.tick(2.6); G.wave.phase = 'boss'; v.spawnBoss('bossZombie'); v.tick(1.5); R.bossRa = prizes().length === 1;
    base(); v.altar('bless'); G.altar.x += 500; G.wave.phase = 'boss'; v.spawnBoss('bossZombie'); v.tick(0.2); R.bien = !G.altar;
    // Túi: 3 đợt đầu đủ 3 loại; mỗi đợt đúng một
    base(); const seen = []; for (let i = 0; i < 4; i++) { v.skipTo(i); calmTick(25.3); seen.push(G.altar && G.altar.kind); G.altar = null; calmTick(1); if (G.altar) seen.push('thừa'); }
    R.tui = new Set(seen.slice(0, 3)).size === 3 && seen.length === 4;
    // Ván mới sạch
    base(); v.altar('pact'); P().buffs.pact = 45; startGame(); R.sach = !G.altar && !P().buffs.pact && !P().buffs.bless && G.altarBag.length === 0;
  }
  const bad = Object.keys(R).filter(k => !R[k]);
  ok('V9-5', '5.1 Bàn thờ: hiện giây 25, trụ 2,5 giây, 3 loại đúng tác dụng và hết hạn, không lỗi khi boss ra / chọn thẻ / chơi lại', has && !bad.length, has ? (bad.length ? 'sai: ' + bad.join(', ') : `${Object.keys(R).length} điều kiện`) : 'chưa có updateAltar');
}
```

- [ ] **Bước 2:** Chạy bộ kiểm → `V9-5` trượt ("chưa có updateAltar").
- [ ] **Bước 3:** Thêm `CFG.altar`, `ALTARS`, và mục `HINTS` `{ id: 'altar', text: 'Đứng cạnh bàn thờ để kích hoạt', test: () => !!G.altar }`.
- [ ] **Bước 4:** Viết `spawnAltar`, `updateAltar` trong `game.js`; gọi `updateAltar(dt)` trong `update()` ngay sau `updateCrates(dt)`. Trình tự một bàn thờ:
  - Sinh khi `phase === 'fight'`, `w.t ≥ at` và `!w.altarDone`; đặt `w.altarDone = true` (nằm trên `G.wave`, nên đợt mới tự đặt lại). Báo bằng `banner('Bàn thờ xuất hiện!', ALTARS[kind].name)`. Túi rỗng thì nạp `shuffle(['bless', 'pact', 'duel'])`.
  - Chưa dùng mà `phase !== 'fight'` hoặc `G.wave.i !== wave` → `G.altar = null`.
  - Trong `r`: `k += dt / hold`; ngoài: `k -= dt / hold × drain`; kẹp 0..1. Đầy thì `used = true` và phát tác dụng.
  - `duel`: lưu điểm gọi `sx, sy` (cách người chơi `duel.dist`, góc ngẫu nhiên), chờ `duel.tele` giây kể cả khi boss đã ra, rồi `spawnElite()`, đặt lại `x`, `y`, `inT = CFG.spawnIn`, `prize = true`, nhân `hp`/`maxHp` với `duel.hp`. `bless`/`pact` và `duel` xong việc thì `G.altar = null`.
- [ ] **Bước 5:** Nối tác dụng: `dmgMul` nhân `ALTARS.bless.dmg`; hồi máu cạnh `p.regen`; `addXp` nhân `ALTARS.pact.xp`; `updateEnemies` nhân `spd` với `ALTARS.pact.speed` khi `!e.boss` (không sửa `e.speed`, để hết hạn tự về). `killEnemy`: tinh anh có `prize` gọi `dropPickup(e.x, e.y, 'chest', 0)`.
- [ ] **Bước 6:** Xoá trạng thái: `e.prize = false` trong `spawnEnemy`; `altar: null, altarBag: []` trong `resetWorld` và giá trị đầu của `G`; `bless: 0, pact: 0` trong `newPlayer().buffs`. Thêm `__vs.altar`.
- [ ] **Bước 7:** Chạy bộ kiểm → `V9-5` đạt; V6/V8 không giảm.
- [ ] **Bước 8:** Commit `V9 T4: luật bàn thờ` (chưa đổi VER vì chưa có hình).

**Kết quả:** `V9-5` đạt 17 điều kiện. Cú lao của Kỵ sĩ xương không bị Khế ước tăng tốc (vạch báo trước tính theo tốc độ lao cố định).

---

### Task 6: Hình, HUD và âm của bàn thờ (T4)

**Files:** Modify: `src/js/render.js`, `src/js/icons.js`, `src/js/ui-hud.js`, `src/js/game.js`, `src/index.html`. Test: `tools/checks.js`.

**Interfaces:**
- Consumes: `G.altar`, `ALTARS`, `CFG.altar`, `p.buffs.bless/pact`, `e.prize` từ Task 5.
- Produces: `drawAltar()` (bệ và tinh thể, gọi sau `drawProps`, dưới quái), `drawAltarUI(p)` (vòng tiến trình, nhãn, mũi tên, điểm gọi tinh anh; gọi cạnh `drawWarnings`, trên lightmap), `drawArrow(p, x, y, color)` (tách từ đoạn chỉ hướng boss hiện có).

- [ ] **Bước 1: Thêm điều kiện vào `R` của `V9-5` (vẫn một lời gọi `ok`, trượt trước):**
  - Với từng loại: `v.altar(kind)` rồi `render(1)` không lỗi khi bật/tắt `SETTINGS.light`, `SETTINGS.clear`, `SETTINGS.noFlash`.
  - `P().buffs.bless = 40; P().buffs.pact = 45; updateHud()` → `#buffs` có 2 ô, `title` là "Phước lành" và "Khế ước", đều có `<img>`.
  - Bàn thờ cách 500 đơn vị → `drawArrow` được gọi 1 lần với màu của loại đó; trong màn → 0 lần (bọc `window.drawArrow` để đếm).
  - Nhãn ở khung 360 đơn vị ngang: đặt bàn thờ sát mép trái và phải, đo bằng cách bọc `ctx.fillText` → `x ± measureText/2` nằm trong khung nhìn.
- [ ] **Bước 2:** Chạy → trượt.
- [ ] **Bước 3:** Viết `drawAltar`. Bệ đá chung; ba tinh thể khác **dáng**: giọt (Phước lành), mắt (Khế ước), hai kiếm chéo (Thách đấu), nhấp nhô nhẹ, đứng yên khi `calm()`. Thêm đèn `CFG.altar.light` trong `drawLights`, sau vùng nổ và trước đèn thế giới.
- [ ] **Bước 4:** Viết `drawAltarUI`. Vòng `r` nét liền mờ, cung tiến trình đậm theo `k`; nhãn tên + `desc` khi cách dưới `show` đơn vị, kẹp trong khung nhìn; mũi tên khi ra ngoài màn. Điểm gọi tinh anh: vòng vàng nét liền thu nhỏ trong `duel.tele` giây. Tinh anh `prize` ngoài màn cũng có mũi tên `#ffd166`. Mũi tên boss giữ nguyên hình và màu.
- [ ] **Bước 5:** HUD: `ITEM_BUFFS` thêm `'bless'`, `'pact'`; tên lấy từ `ITEMS[k] || ALTARS[k]`. Icon `i_bless`, `i_pact` vẽ bằng code trong `icons.js`.
- [ ] **Bước 6:** Âm, dùng tiếng có sẵn: xuất hiện `milestone`, kích hoạt `pickup`; Thách đấu không thêm tiếng vì `spawnElite` đã phát `warn`.
- [ ] **Bước 7:** Chạy bộ kiểm → `V9-5` đạt đủ cả điều kiện mới. V8-3 vẫn đếm 1–6 đèn (phép thử đó không có bàn thờ).
- [ ] **Bước 8:** Chơi tay trong pane: kích hoạt cả ba loại một lần bằng phím, và một lần ở khung 375×812 bằng joystick. Chụp ảnh từng loại.
- [ ] **Bước 9:** VER `v9d`, commit `V9 T4: hình, HUD và âm của bàn thờ`.

**Kết quả:** `V9-5` đạt 22 điều kiện; chơi được bằng phím và bằng joystick ở 375×812. Thêm: lúc kích hoạt hiện tên và tác dụng ở giữa màn.

---

### Task 7: Cân bằng, nghiệm thu, bàn giao

**Files:** Modify: `tools/balance-bot.js`, `CLAUDE.md`, `README.md` (nếu có mô tả luật chơi), `KE_HOACH_V9.md`; `src/js/data.js` nếu phải chỉnh số.

**Interfaces:** Consumes: `G.altar`, `CFG.altar`. Produces: `runBot({ altar: true })`; báo cáo thêm `altars` (số lần dùng theo loại).

- [ ] **Bước 1:** Bot: khi `opts.altar` và có `G.altar` chưa dùng, coi bàn thờ là đích thay cho ngọc khi `near < 3`; đã ở trong `r` thì thôi kéo về đích nhưng vẫn né. Mặc định (không `altar`) bot không đổi hành vi.
- [ ] **Bước 2:** 20 ván không dùng và 20 ván dùng, tiến trình trắng, bằng `setTimeout` từng ván. Ghi số thắng, số bàn thờ dùng mỗi ván, cấp cuối.
- [ ] **Bước 3:** So với mốc Task 0. Nhóm dùng bàn thờ thắng 9–14/20 thì giữ số. Trên 14: `duel.hp` 1 → 1,5, rồi `bless.dmg` 1,3 → 1,2 (không đụng tới rương vì dùng chung với boss). Dưới 9: `pact.speed` 1,25 → 1,15. Mỗi lần chỉ đổi một số rồi chạy lại 20 ván. Nếu bot dùng trung bình dưới 1 bàn thờ mỗi ván thì kết quả không nói lên gì: sửa bot trước.
- [ ] **Bước 4:** Bộ kiểm → 84/84. Nếu mốc Task 0 đã có tiêu chí chập chờn, nêu tên và chạy lại riêng, không bỏ qua.
- [ ] **Bước 5:** Hiệu năng: `render(1)` ≤ mốc + 1,0 ms; 60 giây đợt 4 với 300 quái, khung dài nhất < 33 ms.
- [ ] **Bước 6:** Tắt "Ánh sáng đêm", bật "Giảm loé", bật "Dễ nhìn", từng cái một: cảnh đúng, không lỗi. Tab Vô tận đợt 6: có bàn thờ.
- [ ] **Bước 7:** Cập nhật `CLAUDE.md` (mục V9, số tiêu chí 84, VER, tên hàm mới) và ghi **Kết quả** dưới từng task.
- [ ] **Bước 8:** Commit `V9 Task 7: nghiệm thu, cập nhật tài liệu`. Gửi người dùng 4 cặp ảnh và phiếu dưới đây. Không push.

**Kết quả:** bot 1280×720 (khoá khung nhìn), lưu trắng, 20 ván mỗi nhóm: dùng bàn thờ thắng 16/20 (2,5 bàn thờ mỗi ván), không dùng 15/20 → không làm lệch độ khó; `CFG.altar.duel.hp` 1,5. Cả hai nhóm đều trên mục tiêu C3 (thắng 5–6/10) nên độ khó chung cần chỉnh riêng. Tỉ lệ thắng của bot đổi mạnh theo khung nhìn (vòng sinh quái tính theo tầm nhìn): mọi số bot cũ không ghi khung nhìn, kể cả mốc `v8h` 9/20, không so trực tiếp được. `render(1)` 1,2–1,6 ms (≈ 270 quái, 6 vũ khí cấp 8), đợt 4 với ≈ 300 quái trong 60 giây: khung dài nhất 25 và 26 ms (hai lượt; lượt đầu có một khung 58 ms không lặp lại).

## Phiếu chơi thử cho người thật (một ván)

1. Nhìn màn hình, bạn có phân biệt được bốn đợt không?
2. Có lúc nào bạn tưởng địa hình là vùng nguy hiểm, hoặc mất dấu quái không?
3. Nhìn HUD có biết ngay đang có vũ khí nào không?
4. Bàn thờ: có lần nào bạn phân vân rồi bỏ qua không? Loại nào luôn lấy, loại nào không bao giờ lấy?
5. Mở `src/index.html` bằng bấm đúp: icon vũ khí có hiện không?
