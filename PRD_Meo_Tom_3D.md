# ĐẶC TẢ YÊU CẦU SẢN PHẨM & KỸ THUẬT (PRD)
**Tên dự án:** My 3D Talking Cat (Game Mèo 3D tương tác cho bé 3 tuổi)  
**Mục tiêu:** Xây dựng ứng dụng game tương tác nhân vật mèo 3D phong cách dễ thương (tương tự Talking Tom), **không quảng cáo**, **chơi 100% offline trên iPhone**, 100% đồ họa 3D & âm thanh tự tổng hợp bằng code (không dùng tài nguyên ngoài), hỗ trợ đa phòng, cá nhân hóa tên/màu lông và kiểm soát thời gian chơi thông minh.

---

## 1. HỒ SƠ NGƯỜI DÙNG & NGUYÊN TẮC THIẾT KẾ (TODDLER UX)
* **Người dùng chính:** Trẻ em 3 tuổi.
* **Thiết bị mục tiêu:** iPhone (iOS Safari / PWA Standalone Mode).
* **Hướng màn hình:** Cố định **Màn hình dọc (Portrait)**.
* **Giao diện không chữ (Zero-Text UI):** Toàn bộ màn hình chơi chính tuyệt đối không hiển thị chữ viết (ngoại trừ tên mèo in trên vòng cổ). Chỉ sử dụng biểu tượng (icon) tròn, siêu to, màu sắc tươi sáng, có hiệu ứng nảy (bounce) khi chạm.
* **Chống thao tác nhầm & An toàn iOS:**
  * Khóa zoom (`user-scalable=no`, chặn double-tap zoom và pinch-to-zoom).
  * Chặn cuộn trang và kéo tải lại (`overscroll-behavior: none`, `touch-action: none`).
  * **Tuyệt đối không dùng cảm biến lắc điện thoại (No Shake Gesture)** để tránh bé hào hứng làm rơi iPhone.
  * **Chống Spam-Tap:** Khi mèo đang diễn hoạt ảnh đặc biệt (nhai, phun lửa, rùng mình, chóng mặt ngã, đi vệ sinh), tạm khóa nhận thao tác mới trong 1–2 giây để hoạt ảnh diễn ra trọn vẹn, không bị giật hoặc lỗi khung hình.

---

## 2. KIẾN TRÚC KỸ THUẬT (TECH STACK & 100% OFFLINE PWA)
* **Framework:** Vite + React (hoặc Vanilla TypeScript) + **Three.js** (đồ họa 3D).
* **Offline 100% (PWA):**
  * Cấu hình đầy đủ `manifest.json` (`display: "standalone"`, `orientation: "portrait"`, icon app hình mặt mèo dễ thương) và các thẻ meta `apple-mobile-web-app-capable`.
  * Sử dụng `vite-plugin-pwa` (Workbox) để cache toàn bộ bundle (HTML, JS, CSS) ngay lần tải đầu tiên.
  * **BẮT BUỘC:** Không gọi bất kỳ link CDN, Google Fonts, file ảnh hay file âm thanh nào từ Internet. Mọi thư viện cài qua `npm` và đóng gói cục bộ.
* **Lưu trữ cục bộ (Offline Persistence):**
  * `localStorage`: Lưu tên mèo, màu lông hiện tại, trạng thái các thanh nhu cầu, cấu hình hẹn giờ và trạng thái khóa ngủ `HARD_SLEEP`.
  * `IndexedDB`: Lưu bản ghi âm giọng nói của bố mẹ (dạng PCM/Blob) để phát offline hoàn toàn.
* **Tối ưu hiệu năng iPhone:** Duy trì 60fps, giới hạn `pixelRatio = Math.min(window.devicePixelRatio, 2)`, ánh sáng nhẹ nhàng không gây nóng máy.

---

## 3. ĐỒ HỌA 3D TỰ TẠO (PROCEDURAL 3D) & HỆ THỐNG ĐA PHÒNG

### 3.1. Nhân vật Mèo 3D & Cá nhân hóa
* **Tạo hình (Three.js Primitives):** Thân mũm mĩm tỉ lệ chibi, đầu to dễ thương, đôi mắt to có tròng đen biết chớp tự nhiên và liếc theo ngón tay chạm, tai biết vểnh/cụp, mũi hồng, râu mèo, hàm miệng cử động đồng bộ khi nói/ăn/ngáp, 4 chân ngắn và đuôi vẫy nhịp nhàng.
* **Vòng cổ hiển thị Tên mèo:** Mèo đeo một chiếc vòng cổ dễ thương có mặt thẻ bài (tag) ở trước ngực, vẽ tên của mèo bằng `THREE.CanvasTexture` (cập nhật tự động khi phụ huynh đổi tên).
* **Đổi màu lông trực tiếp (Nút Cọ vẽ trên màn hình chính):**
  * Đặt 1 nút tròn nhỏ gọn (icon bảng màu/cọ vẽ) ở góc trên bên trái màn hình chính.
  * Khi bé chạm vào, hiện bảng chọn nhanh 6 bộ lông: **Xám Tom, Vàng cam, Trắng tuyết, Đen-Trắng (Tuxedo), Hồng phấn, Xanh dương pastel**.
  * Mỗi lần đổi màu, mèo lắc mình vui vẻ kèm hiệu ứng hạt ngôi sao lấp lánh bay ra xung quanh.

### 3.2. Hệ thống 4 Phòng 3D (Chuyển cảnh mượt mà)
Chuyển đổi bối cảnh 3D tự động tương ứng với hoạt động bé chọn ở thanh công cụ dưới cùng:
1. **Phòng khách (Living Room):** Sàn gỗ ấm cúng, thảm tròn, cửa sổ ban ngày. Nơi chơi chính, nhại giọng, chọc ghẹo, xoay chóng mặt và đổi màu lông.
2. **Phòng ăn (Kitchen):** Có bàn ăn gỗ trước mặt mèo, tường bếp tươi sáng, khay đựng đồ ăn.
3. **Phòng tắm (Bathroom):** Tường gạch men xanh pastel, bồn tắm/khu vực tắm có vòi hoa sen ở phía trên, và một **buồng vệ sinh có cánh cửa gỗ đóng/mở được** ở bên cạnh.
4. **Phòng ngủ (Bedroom):** Giường đệm êm ái, đèn ngủ đặt đầu giường, cửa sổ bầu trời trăng sao và chiếc **chăn 3D** có thể kéo đắp lên người mèo.

---

## 4. HỆ THỐNG THANH NHU CẦU (STATUS BARS)
* **4 Nút điều hướng kiêm Thanh năng lượng dạng vòng tròn (Radial Progress)** ở thanh công cụ dưới cùng (giống Talking Tom):
  1. **Phòng khách (Icon Mặt cười)** – Vui chơi chính.
  2. **Phòng ăn (Icon Muỗng nĩa)** – Thanh Đói.
  3. **Phòng tắm (Icon Bọt xà phòng & Bồn cầu)** – Thanh Sạch sẽ / Vệ sinh.
  4. **Phòng ngủ (Icon Mặt trăng/Giường)** – Thanh Buồn ngủ.
* **Cơ chế cân bằng cho trẻ 3 tuổi:**
  * Tốc độ tụt vừa phải (khoảng 3–5 phút sẽ có 1 nhu cầu chuyển sang màu vàng/đỏ để gợi ý bé chăm sóc).
  * **Không trừng phạt khi về 0:** Nếu thanh nào về 0, mèo chỉ thể hiện dấu hiệu nhẹ nhàng đáng yêu (ôm bụng kêu đói, xuất hiện vài vết bẩn + 1 con ruồi hoạt hình bay quanh, ngáp ngủ) nhưng **vẫn vui vẻ chơi và nhại giọng bình thường**, không khóc lóc làm bé sợ.
  * **Tự phục hồi khi qua ngày mới:** Nếu đóng app quá 2 tiếng rồi mở lại, các thanh nhu cầu tự động phục hồi lên mức ~75% để bé luôn gặp chú mèo vui vẻ.

---

## 5. TÍNH NĂNG TƯƠNG TÁC CỐT LÕI & MÁY TRẠNG THÁI (STATE MACHINE)

### 5.1. Màn hình khởi động (iOS Audio Unlock)
* Hiển thị chú mèo 3D vẫy tay (kèm tên mèo nếu đã đặt) và **1 nút Play siêu to** ở giữa.
* Khi chạm Play: Mở khóa `AudioContext`, xin quyền Micro (nếu từ chối, game vẫn chạy mượt các tính năng còn lại), và phát câu chào có tên mèo do bố mẹ ghi âm (nếu có).

### 5.2. Nhại giọng nói tự động (Continuous Auto-VAD)
* Ở trạng thái `IDLE`, Micro tự lắng nghe liên tục. Khi phát hiện tiếng bé nói -> mèo đưa tay lên tai, nghiêng đầu (`LISTENING`) kèm vòng sóng âm nhỏ.
* Khi bé im lặng `1.0 giây` (hoặc tối đa `8 giây` thu) -> chuyển sang `MIMICKING`: phát lại giọng bé với `playbackRate` từ `1.4` đến `1.5`, đồng bộ cử động miệng theo biên độ âm thanh.
* **Kỹ thuật bắt buộc cho iOS Safari:** Thu âm trực tiếp dạng PCM (`Float32Array`) qua Web Audio API và phát bằng `AudioBufferSourceNode` để không bị lỗi codec hay trễ trên iPhone.
* **Chống lặp âm (Anti-Feedback):** Bắt buộc tạm ngắt VAD trong suốt thời gian mèo đang phát bất kỳ âm thanh nào + trễ `0.3 giây` sau khi phát xong.

### 5.3. Tương tác Chạm, Xoay Chóng Mặt & Gọi Tên
* **Chạm/Xoa đầu:** Mèo nhắm mắt thích thú, kêu rừ rừ, bay hạt trái tim.
* **Chọc bụng:** Mèo ôm bụng cười nắc nẻ, rung người.
* **Chạm chân / đuôi:** Mèo nhảy cẫng lên vui nhộn, kêu "meo!".
* **Chạm vào Vòng cổ (Tên mèo):** Mèo vẫy tay vui vẻ và phát lại đoạn ghi âm giọng bố/mẹ (đã tự động đổi giọng cao như mèo Tom) gọi tên mèo/chào bé. Nếu chưa ghi âm, mèo kêu "meo!" vui tươi.
* **Cử chỉ Xoay Ngón Tay làm Mèo Chóng Mặt (Spin Gesture):**
  * Khi bé giữ ngón tay chạm vào mèo và **xoay vòng tròn liên tục** (phát hiện thay đổi góc quanh tâm mèo > 360° trong thời gian ngắn):
  * Mèo xoay tròn theo vòng quay, hai mắt đảo tròn, hiện các **ngôi sao 3D quay vòng trên đỉnh đầu**, phát tiếng quay vù vù + tiếng chóng mặt, rồi mèo **ngã lăn ra sàn một cách hài hước**, nằm 1 giây rồi lắc đầu đứng dậy cười.

### 5.4. Phòng ăn: 5 Món ăn với Phản ứng Đặc biệt
Hỗ trợ cả **Chạm trực tiếp vào món ăn** và **Kéo thả vào miệng mèo** (tối ưu cho bé 3 tuổi):
1. **Con cá:** Mèo há miệng nhai rộp rộp ngon lành, bắn sao vàng.
2. **Bình sữa:** Mèo uống ừng ực sảng khoái, liếm mép vui vẻ.
3. **Quả dâu tây:** Mèo nhai ngọt ngào, bay trái tim hồng.
4. **Que kem:** Mèo ăn xong thì **rùng mình run lập cập vì lạnh**, thân hơi ánh xanh băng giá, răng đánh cầm cập vài giây rồi lắc người trở lại bình thường.
5. **Quả ớt đỏ:** Mặt mèo đỏ bừng lên, **phun ra luồng hạt lửa 3D vui nhộn** từ miệng kèm tiếng "phù!" và nhảy tưng tưng rồi thở phào hạ nhiệt.

### 5.5. Phòng tắm: Tắm Bọt Xà Phòng & Buồng Vệ Sinh Đóng Cửa
* **Tắm rửa (Icon Bọt xà phòng):**
  * Bé **di ngón tay chà qua lại trên người mèo** để tạo ra các quả bong bóng xà phòng 3D trong suốt bám lên người mèo và bay lơ lửng (chạm vào bong bóng sẽ vỡ "bốp!").
  * Xuất hiện nút **Vòi hoa sen**: Khi bé bấm vào, vòi sen phun các hạt nước 3D rơi xuống rửa sạch toàn bộ bọt xà phòng và vết bẩn, mèo rùng mình lắc nước, thanh Sạch sẽ đầy 100%.
* **Đi vệ sinh (Icon Bồn cầu):**
  * Khi bấm nút, mèo chạy lon ton vào **bên trong buồng vệ sinh và đóng cánh cửa lại**.
  * Cánh cửa rung nhẹ kèm hiệu ứng âm thanh vui nhộn/hài hước từ bên trong (2–3 giây).
  * Cửa mở ra, mèo bước ra ngoài vui vẻ, vang lên **tiếng giật nước bồn cầu** và hiệu ứng lấp lánh sạch sẽ, thanh Vệ sinh đầy 100%.

### 5.6. Phòng ngủ: Ngủ Hồi Năng Lượng vs. Ngủ Hết Giờ Chơi (`HARD_SLEEP`)
* **Ngủ thường (Hồi năng lượng):**
  * Trong Phòng ngủ, bé bấm **Nút Đèn ngủ** -> đèn tắt dịu, trăng sao sáng lên, mèo cuộn tròn ngủ và ngáy nhẹ ("Zzz"). Thanh năng lượng đầy nhanh trong `5–10 giây`. Bé có thể bấm bật đèn lại bất kỳ lúc nào để gọi mèo dậy.
* **Ngủ Hết Giờ Chơi (`HARD_SLEEP` – Kiểm soát Screen Time):**
  * Khi đồng hồ hẹn giờ của phụ huynh về `00:00`: Game tự động chuyển sang Phòng ngủ, mèo **ngáp dài một cái rõ to**, tự kéo chăn 3D đắp kín người, đèn phòng tự tắt tối dịu.
  * **Khóa hoàn toàn tương tác:** Ẩn toàn bộ thanh công cụ và **khóa luôn công tắc đèn**. Nếu bé chạm vào mèo, mèo chỉ cựa mình nhẹ, phát tiếng "ưm..." buồn ngủ và bay thêm chữ "Zzz", **không thể đánh thức được**.
  * Lưu trạng thái `HARD_SLEEP` vào `localStorage` (mở lại app mèo vẫn đang ngủ cho đến khi phụ huynh mở khóa).

---

## 6. CỔNG PHỤ HUYNH (PARENTAL GATE)
* **Vị trí:** Icon bánh răng nhỏ, độ mờ thấp (`opacity: 0.35`) ở góc trên bên phải màn hình.
* **Cách mở khóa:** Nhấn giữ liên tục `3 giây` (có vòng tròn đếm tiến độ) HOẶC giải phép cộng đơn giản (ví dụ: `6 + 7 = ?`).
* **Các chức năng bên trong (Giao diện tiếng Việt rõ ràng):**
  1. **Hẹn giờ đi ngủ (Screen Time):** Chọn các mốc `5 phút`, `10 phút`, `15 phút` (mặc định), `20 phút`, `30 phút`, hoặc `Tắt hẹn giờ`. Hiển thị đồng hồ đếm ngược thời gian còn lại.
  2. **Mở khóa nhanh khi mèo đang ngủ hết giờ:**
     * Nút **"Cho chơi thêm 5 phút"** (tự động đánh thức mèo & cộng thêm 5 phút).
     * Nút **"Cho chơi thêm 10 phút"** (tự động đánh thức mèo & cộng thêm 10 phút).
     * Nút **"Đánh thức & Reset giờ chơi"**.
  3. **Tên của mèo & Ghi âm giọng bố/mẹ (Tương tác qua tên):**
     * Ô nhập **Tên mèo** (mặc định: "Miu") -> Cập nhật ngay lên vòng cổ 3D.
     * Bộ ghi âm **Lời chào có tên mèo** (ví dụ: *"Miu chào bé nha!"*): Gồm nút **Ghi âm (tối đa 5 giây)**, nút **Nghe thử (đã tự động chỉnh giọng cao như mèo Tom)** và nút **Xóa**. Lưu offline trong `IndexedDB`.
  4. **Âm thanh & Micro:** Thanh trượt **Âm lượng tổng (0% – 100%)** và công tắc **Bật/Tắt Micro nhại giọng** (dùng khi đang ở nơi ồn ào).

---

## 7. ÂM THANH TỰ TỔNG HỢP (PROCEDURAL WEB AUDIO API)
* **Không có nhạc nền (No BGM):** Yên tĩnh hoàn toàn khi không tương tác.
* **100% Web Audio API (không dùng file nhạc ngoài):** Tổng hợp các hiệu ứng sinh động: tiếng cười khúc khích, tiếng rừ rừ (~25Hz), tiếng "Meow", tiếng nhai rộp rộp, uống ừng ực, tiếng rùng mình lạnh (chattering), tiếng phun lửa (filtered noise burst), tiếng quay chóng mặt (oscillator wobble), tiếng bong bóng vỡ "Bốp!", tiếng nước vòi sen, tiếng vui nhộn sau cửa nhà vệ sinh + tiếng xả nước, tiếng ngáp dài và tiếng ngáy êm dịu.

---

## 8. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA FOR ANTIGRAVITY)
1. **Build sạch & 100% Offline:** `npm run build` không lỗi TypeScript/Console; sau lần mở đầu tiên, tắt Wi-Fi/4G trên iPhone toàn bộ game (kể cả ghi âm giọng bố mẹ, đổi màu, 4 phòng, nhại giọng) vẫn hoạt động trơn tru.
2. **Chuẩn UX iPhone Safari:** Không bị zoom/cuộn màn hình khi bé vuốt chà xà phòng hay xoay ngón tay chóng mặt; Micro và Web Audio hoạt động ổn định, không bị lặp tiếng.
3. **Đầy đủ tính năng:** Toàn bộ 4 phòng 3D, đổi màu lông, vòng cổ tên mèo + ghi âm giọng, 5 món ăn với đủ hiệu ứng lạnh/phun lửa, tắm chà bọt + vòi sen, đi vệ sinh đóng cửa + giật nước, xoay ngón tay chóng mặt, thanh nhu cầu và cơ chế `HARD_SLEEP` + nút gia hạn 5/10 phút trong Cổng phụ huynh.
4. **Tài liệu triển khai:** Kèm file `README.md` ngắn gọn hướng dẫn chạy thử local và cách kéo-thả thư mục `dist/` lên **Netlify Drop** để cài lên màn hình chính iPhone chơi Offline mà không cần server.