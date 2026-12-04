# BÁO CÁO GÓP Ý THIẾT KẾ "MATCHDAY" — Football Online

**Từ:** Dev (đối chiếu 31 artboard Matchday với code + dữ liệu thật của repo)
**Ngày:** 2026-12-04
**Trạng thái:** Giao diện Matchday đã được áp vào code và đẩy lên GitHub (commit `ad6aa97`). Báo cáo này liệt kê những chỗ bản thiết kế chưa khớp dữ liệu/luồng thật, để Design sửa ở vòng sau. Mục nào dev đã tự xử lý được thì ghi rõ "Dev đã xử lý", mục còn lại cần Design bổ sung hoặc PO quyết định.

**Điểm đúng cần giữ:** hướng thị giác (nền sân cỏ tối, lime `#C6F432`, Barlow Condensed) dùng được, tương phản nền tảng đạt chuẩn; giá/mô tả/guarantee của 8 pack khớp code; 6 gói nạp khớp; cột bảng xếp hạng P/W/D/L/GD/Pts đúng.

---

## P0 — Cần sửa trước khi dev làm tiếp theo thiết kế

### 1. Hệ thẻ cầu thủ sai mô hình dữ liệu
- Bản thiết kế trộn hai trục: Bronze/Silver/Gold là bậc OVR, còn Live/TOTY/Icon là **Season**. Backend có **8 Season**: `BASE, LIVE, ICON, TOTY, TOTS, HERO, WORLD_CUP, CHAMPIONS_LEAGUE`. Seeder chỉ sinh ICON (OVR ≥100), TOTY (≥95), LIVE (≥85), còn lại BASE — nên thẻ mẫu "Gold OVR 87" trong thiết kế thực tế là LIVE.
- Tên Bronze/Silver/Gold còn trùng với màu cấp nâng cấp (+1 xám, +2–4 bronze, +5–7 silver, +8–10 gold) trong code cũ.
- **Dev đã xử lý:** tách hai trục — Season quyết định màu thẻ (đã tự thêm treatment cho TOTS/HERO/WORLD_CUP/CHAMPIONS_LEAGUE), BASE dùng bậc OVR Bronze <70 / Silver 70–79 / Gold 80+. **Cần Design:** duyệt lại 4 treatment season tự thêm này và chốt tên gọi để không trùng cấp nâng cấp.

### 2. Thẻ chưa test các trường hợp biên thật
- OVR thật vượt 100: huyền thoại 105–110, cộng bonus +10 thành OVR hiệu dụng tối đa **131**, chỉ số mặt thẻ tối đa **151** (3 chữ số). Mẫu thiết kế toàn 2 chữ số.
- Thẻ GK cần mặt riêng: DIV/REF/HAN/POS/KIC + SPD (thiết kế chỉ có PAC/SHO/PAS/DRI/DEF/PHY cho mọi vị trí).
- Tên thật dài tới 22 ký tự và có dấu: "Trent Alexander-Arnold", "Marc-André ter Stegen", "Vinícius Júnior", "İlkay Gündoğan". Mẫu thiết kế toàn tên 1 từ ≤7 ký tự.
- Quốc tịch backend lưu tên đầy đủ ("Korea", "Ivory Coast", "USA"), thiết kế dùng mã FIFA — cần bảng mapping chuẩn + fallback cờ.
- **Dev đã xử lý:** thẻ hiển thị họ (surname) + tooltip tên đầy đủ, OVR/chỉ số 3 chữ số vừa ở mọi cỡ thẻ, mặt thẻ GK riêng, mapping 30+ quốc tịch (Korea→KOR, Ireland→IRL, Russia→RUS, Slovenia→SVN, Guinea→GUI, Vietnam→VIE…). **Cần Design:** duyệt quy tắc hiển thị tên dài ở cỡ thẻ mini (hiện ellipsis).

### 3. Ảnh cầu thủ chưa có trong thiết kế
- Thiết kế chỉ có silhouette giống hệt nhau; backend trước đây không có trường ảnh.
- **Dev đã xử lý:** thêm `imageUrl` vào backend, lấy ảnh cutout thật từ TheSportsDB cho **208/209** cầu thủ seed thật (Raúl không có ảnh dùng được), cầu thủ không có ảnh dùng chân dung minh họa vẽ theo tên/CLB. **Cần PO/Design quyết:** nguồn ảnh hotlink từ TheSportsDB/Wikipedia — quyền sử dụng thương mại chưa được xác minh; nếu phát hành chính thức cần nguồn ảnh có license hoặc tự sản xuất.

### 4. Màn Squad thiếu luồng cốt lõi
- Thiếu nút **Save** + trạng thái dirty/saving (dev làm theo thiết kế sẽ mất dữ liệu đội hình), thiếu menu **9 formation**, tab Lineup/Registered, nút Show more.
- Bench mẫu trùng người với đội hình chính (Brandt, Kimura, Costa vừa đá chính vừa dự bị) — code cấm trùng tên.
- Phạt lệch vị trí thật có 3 mức: cùng nhóm −3, khác nhóm −8, GK lệch −20; thiết kế chỉ minh họa −3 và thẻ vẫn hiện OVR gốc thay vì OVR hiệu dụng.
- "Tap two players to swap" đúng hướng cho mobile nhưng chưa có spec trạng thái (thẻ đang chọn, đích hợp lệ, gỡ khỏi đội, chặn trùng tên). Code hiện dùng drag-and-drop HTML5 (không chạy trên cảm ứng).
- **Dev đã xử lý:** giữ Save/formation menu/tabs của code, slot-tag hiện vị trí + mức phạt thật. **Cần Design:** spec tap-to-swap đầy đủ cho mobile.

### 5. Market: giá mẫu sai lệch lớn, thiếu modal chi tiết
- Giá thật tính từ OVR: OVR 95 → **15.000**, thiết kế ghi 2.400.000 (gấp 160 lần). Mẫu giá sai sẽ làm vỡ kinh tế game nếu dev lấy làm chuẩn.
- Thiết kế lọc Min/Max **price**, code lọc Min/Max **OVR**; thiết kế phân trang số 1–25, code dùng infinite scroll; thiếu menu sort 4 kiểu, toggle grid/list, modal chi tiết cầu thủ (tuổi/chiều cao/cân nặng/body type/work rate/traits), thiếu 6 vị trí (LWB/RWB/LM/RM/LF/RF).
- **Dev đã xử lý:** chip đủ 17 vị trí, giữ infinite scroll + modal chi tiết của code. **Cần Design:** sửa giá mẫu theo công thức, bổ sung modal chi tiết vào bộ thiết kế.

### 6. Packs & Pack Reveal bị rút còn 1 màn
- Nút "Buy" sai semantics: code là **OPEN x1 / BUY x10** mở ngay trừ xu; kho pack chỉ nhận từ quest/nạp tiền. Code có 2 tab Store/Inventory, thiết kế gộp 1 trang.
- Luồng reveal thật có 5 bước (opening → quốc tịch → vị trí → CLB → kết quả) + mở x10; thiết kế chỉ vẽ màn kết quả cuối.
- Ba tính năng bịa ở màn kết quả: "Quick sell", "Add to squad", "Compared with your LW +9" — không có API tương ứng. Ngưỡng Walkout mẫu cũng sai (chỉ OVR ≥110 hoặc ICON; mẫu TOTY 93 ở +3 không thể tồn tại vì TOTY cần OVR gốc ≥95).
- **Cần PO quyết:** có làm Quick sell / Add to squad thật không (cần backend mới), hay bỏ khỏi thiết kế. **Cần Design:** vẽ đủ 5 bước reveal + màn x10.

### 7. Upgrade: toán xác suất và hậu quả thất bại đều sai
- Thiết kế hiện một số "64%" và đóng góp phẳng "+8%". Thật ra xác suất = tổng đóng góp vật liệu × tỉ lệ nền theo cấp (cấp 3 = 64%, cấp 9 = 2%…); với mẫu trong thiết kế, xác suất thật ≈ **0,2%**.
- Copy "giữ nguyên cấp khi thất bại" sai: backend **rớt cấp ngẫu nhiên** khi fail (có safety floor theo vật liệu cùng cầu thủ), vật liệu mất trong mọi trường hợp. Thiếu critical jump (nhảy +2 cấp), thiếu bước chọn target, suspense, các chặn (tối đa 5 vật liệu, không dùng thẻ đá chính, +10 không nâng tiếp).
- **Cần Design:** vẽ lại màn Upgrade theo đúng 2 lớp xác suất + trạng thái rớt cấp + critical jump.

### 8. Trận đấu & Giải đấu
- Modal MatchSim vẽ trận thụ động phút 67' với Skip/Speed x2. Luồng thật là InteractiveMatch toàn màn hình: kick-off, 2–3 Critical Moment phải chọn quyết định theo chỉ số yêu cầu, penalties khi knockout hòa, chặn khi đội hình chưa đủ 11, bảng thống kê sau trận. Quick sim thật là chế độ chọn **trước** trận.
- Trang giải gộp Standings + Knockout trên cùng một League — sai logic: LEAGUE/CONTINENTAL hiện bảng xếp hạng (league thật **20 đội, 38 tuần**), CUP hiện bracket **R16 → QF → SF → Final** (thiết kế chỉ có bán kết + chung kết 4 đội).
- Tên giải và số thưởng mẫu sai: cúp thật là "Grand Victory Cup", châu lục "Inter-Continental Champions Cup"; thưởng thắng thật 2.500 (thiết kế ghi 5.000), không có "Tier bonus". Hai thẻ Locked "Top 4 to qualify" là điều kiện bịa.
- **Cần Design:** vẽ InteractiveMatch thật (Critical Moment, penalties, preview chặn đội hình thiếu), tách màn League khỏi màn Knockout, sửa tên giải/thưởng theo dữ liệu thật, thêm panel Next Fixture + modal thưởng sau trận.

### 9. Login sai trường dữ liệu
- Thiết kế dùng Email + Password; code đăng nhập bằng **Username** + Password, đăng ký cần Username + Email + Password. Thiếu field Username, nút hiện/ẩn mật khẩu, hộp lỗi, trạng thái loading, màn xử lý callback Google (`LoginSuccess`).
- **Dev đã xử lý:** giữ form Username của code trong skin Matchday. **Cần Design:** bổ sung màn LoginSuccess và trạng thái lỗi/loading.

### 10. Thiếu trạng thái + mobile chưa đạt chuẩn chạm
- 31 artboard gần như không có loading/error/empty/disabled/toast cho từng màn.
- Nhiều nút dưới 44px: `.btn-sm` 36px, `.chip` 32px, nút + nạp xu 28/24px, pagination/close 36px. Modal không có biến thể mobile 390px. `overflow:hidden` ở khung mobile che mất tràn ngang thay vì chứng minh không tràn.
- **Dev đã xử lý:** nâng target chạm mobile lên ≥44px, kiểm tra tràn ngang thật ở 390px (đã hết tràn). **Cần Design:** board trạng thái cho từng màn + biến thể modal mobile.

---

## P1 — Cần trước khi nghiệm thu

11. **Dashboard:** "Squad pulse" và Form W/D/L trong thiết kế không có API (dev đã tự tính pulse từ đội hình thật — cần Design duyệt cách trình bày). Giờ đá "Sat · 20:00" là bịa (fixture chỉ có tuần + tên giải). Thiếu trạng thái: chưa đăng nhập, user mới nhận starter pack, đội chưa đủ 11, không có fixture, toast quay về sau thanh toán.
12. **Quests:** loại quest mẫu "Score 5 goals"/"Buy from the market" không thuộc 8 MissionType thật; thưởng mẫu sai (Win 2 thật 6.500, thiết kế 15.000); thiếu thưởng Lucky BP và pack thưởng; reroll phải ghi **−200 xu** và ẩn khi quest đã ready/claimed; reset tối đa **3 giờ** (thiết kế ghi 06:12:30).
13. **TopUp:** 6 gói đúng số liệu nhưng thiếu số dư hiện tại, trạng thái processing PayOS, trạng thái selected phân biệt với Best value, màn quay về success/cancel.
14. **SeasonWrapped / Trophies:** thiết kế thêm coins từng giải + Tier mà API không có. Cần chốt data contract với backend (rank, promoted/relegated/stayed, coins) trước khi vẽ số.
15. **AI Assistant:** thiết kế hứa AI tự xếp đội hình ("Done. I moved Alvarez to CDM") — code hiện chỉ là chat, không thực thi hành động. Cần ghi rõ AI chỉ gợi ý kèm nút đi tới Market/Squad, hoặc spec tool-call phía backend. Thiếu trạng thái typing/lỗi kết nối.
16. **Brand & ngôn ngữ:** thiết kế dùng "Football Online", code cũ dùng "FC CHALLENGE" (title/SEO). Dev đã đổi sang Football Online theo thiết kế — cần PO xác nhận chính thức. Cần chốt một ngôn ngữ UI và bảng thuật ngữ (Defence/Defense, format số 1.250.000, VND/₫).

## P2 — Hoàn thiện

17. Tương phản đuôi gradient thẻ Icon (3.73:1) và Bronze (3.62:1) chưa đạt AA 4.5:1 cho chữ nhỏ ở đáy thẻ — dev đã làm sáng đuôi gradient; Design nên chốt lại palette thẻ chính thức. Thêm spec `:focus-visible` và `prefers-reduced-motion` (dev đã tự thêm).
18. Màu pack Golden Ticket trùng Premium; Icon tím trong thiết kế vs hồng trong code — dev đã remap theo Matchday, cần Design duyệt palette pack cuối.
19. Quyết định số phận `SoloMatch` (trang mồ côi, không được route) và `MatchSimulationModal` (dead code) — hồi sinh hay xóa — để Design không vẽ thừa. Bổ sung màn 404 và menu avatar/logout.

---

## Ghi chú cho Dev (ngoài phạm vi Design, audit phát hiện)

- Định nghĩa "cùng cầu thủ" cho critical jump lệch giữa frontend (cùng tên+season) và backend (cùng templateId).
- `matchScenarios.js` dùng khóa `gkReflexes/gdiving` không khớp trường template `reflexes/diving` — xác suất quyết định GK có thể rơi về mặc định.
- Sort "Price" ở Market thực chất sort theo OVR ở backend.
- `application-prod.properties` đang chứa PayOS API key dạng fallback hardcode trong repo — cần rotate key và chỉ đọc từ biến môi trường.
