# 🐱 My 3D Talking Cat (Game Mèo 3D tương tác cho bé 3 tuổi)

Ứng dụng game tương tác nuôi mèo 3D phong cách Talking Tom, thiết kế đặc biệt cho trẻ em 3 tuổi (**Zero-Text UI**, không quảng cáo), hoạt động **100% Offline trên iPhone (iOS Safari / PWA Standalone Mode)**, đồ họa và âm thanh tự tổng hợp bằng code 100%.

---

## 📱 ĐẶC TÍNH NỔI BẬT

1. **Đồ họa 3D Procedural (Three.js)**:
   - Nhân vật Mèo Chibi mũm mĩm tỉ lệ vàng, mắt to tròn biết chớp tự nhiên, tai vểnh, hàm miệng đồng bộ khi nói/ăn.
   - 6 bộ lông đổi nhanh (Xám Tom, Vàng cam, Trắng tuyết, Tuxedo, Hồng phấn, Xanh pastel) kèm hiệu ứng nổ hạt sao lấp lánh.
   - Thẻ bài vòng cổ vẽ tên động bằng `THREE.CanvasTexture` (tùy chỉnh tên trong Cổng phụ huynh).
   - 4 căn phòng 3D: **Phòng khách** (vui chơi, xoay chóng mặt), **Phòng ăn** (bàn ăn + 5 món ăn), **Phòng tắm** (chà bọt xà phòng, vòi sen, buồng vệ sinh có cửa đóng/mở), **Phòng ngủ** (đèn ngủ tắt/mở, chăn 3D đắp kín).

2. **Âm thanh Procedural 100% bằng code (Web Audio API)**:
   - Không dùng file MP3/WAV ngoài: tự tạo tiếng mèo meo, tiếng rừ rừ (purr 24Hz), tiếng nhai rộp rộp, uống sữa ừng ực, rùng mình kem lạnh, phun lửa ớt cay, tiếng xịt nước vòi sen, tiếng giật nước bồn cầu, tiếng ngáp và ngáy Zzz.
   - Mở khóa AudioContext chuẩn chính sách bảo mật iOS WebKit qua nút Play to ban đầu.

3. **Nhại giọng nói tự động (Continuous Auto-VAD)**:
   - Thu âm PCM `Float32Array` trực tiếp, nhận diện giọng nói bé (VAD) khi bé nói và tự phát lại giọng lảnh lót (`playbackRate = 1.45x`) kèm cử động môi (Lip-sync).
   - Cơ chế Anti-Feedback: tự động ngắt micro khi mèo đang phát âm thanh + trễ 300ms chống tiếng hú/lặp vô tận.

4. **Tương tác Cảm ứng Độc đáo cho Trẻ 3 tuổi (Toddler Proof)**:
   - **Xoay ngón tay chóng mặt (Spin Gesture)**: Giữ ngón tay và xoay tròn > 360° quanh mèo -> Mèo chóng mặt, mắt đảo vòng, sao bay quanh đầu rồi ngã lăn ra sàn hài hước.
   - **Chà bọt tắm**: Vuốt ngón tay qua lại trên thân mèo để tạo bọt xà phòng 3D lơ lửng, bấm vòi sen phun nước rửa sạch.
   - **5 món ăn phản ứng đặc biệt**: Cá (nhai giòn), Sữa (uống ừng ực), Dâu tây (bay tim), Que kem (rùng mình run cầm cập vì lạnh), Quả ớt (mặt đỏ bừng, phun luồng hạt lửa 3D).

5. **Cổng Phụ Huynh & Khóa Ngủ Screen Time (`HARD_SLEEP`)**:
   - Khóa cổng bằng cách nhấn giữ 3 giây (vòng tròn tiến độ) hoặc giải phép cộng.
   - Hẹn giờ chơi: 5p, 10p, 15p (mặc định), 20p, 30p hoặc Tắt.
   - Khi hết giờ: Tự chuyển về phòng ngủ, mèo ngáp to, kéo chăn 3D đắp kín người, đèn tắt dịu, khóa toàn bộ thanh điều khiển (chạm vào chỉ kêu "Zzz...").
   - Nút gia hạn nhanh: "+5 phút", "+10 phút", "Đánh thức & Reset".
   - Ghi âm lời chào giọng bố/mẹ lưu offline vào `IndexedDB` (khi bé chạm vào vòng cổ sẽ phát ra).

---

## 🚀 HƯỚNG DẪN CHẠY THỬ LOCAL

Dự án tương thích hoàn toàn với macOS Ventura 13.7.8 (Mac 2017) và Node 18+:

```bash
# 1. Chạy máy chủ dev
npm run dev

# 2. Hoặc kiểm tra bản build đóng gói
npm run build
npm run preview
```

---

## 📲 HƯỚNG DẪN CÀI LÊN IPHONE CHƠI 100% OFFLINE (NETLIFY DROP)

iOS Safari yêu cầu giao thức **HTTPS** để cấp quyền Microphone và cho phép cài Web App ra Màn hình chính (PWA Standalone Mode). Bạn có thể triển khai lên mạng miễn phí chỉ trong 30 giây:

1. **Biên dịch bản build**:
   ```bash
   npm run build
   ```
   Thư mục `dist/` sẽ được sinh ra (dung lượng siêu nhẹ ~700KB, chứa sẵn Service Worker precache toàn bộ).

2. **Kéo-thả lên Netlify Drop**:
   - Mở trình duyệt trên máy Mac và truy cập: **[https://app.netlify.com/drop](https://app.netlify.com/drop)**
   - Kéo nguyên thư mục `dist` trong dự án thả vào ô tải lên của Netlify.
   - Netlify sẽ cấp cho bạn ngay 1 đường link HTTPS (ví dụ: `https://my-talking-cat.netlify.app`).

3. **Cài đặt lên iPhone 12 Pro / 12 Pro Max**:
   - Dùng **Safari** trên iPhone mở đường link HTTPS trên.
   - Bấm nút **Chia sẻ (Share)** hình ô vuông có mũi tên lên ở thanh công cụ dưới của Safari.
   - Chọn **"Thêm vào Màn hình chính" (Add to Home Screen)** -> Bấm **Thêm (Add)**.
   - Ứng dụng sẽ xuất hiện với icon mặt mèo cam dễ thương trên màn hình chính của iPhone.
   - **Tắt hoàn toàn Wi-Fi / 4G (Bật chế độ máy bay)** và mở app từ Màn hình chính: Game vẫn chạy mượt mà 60 FPS, đầy đủ âm thanh, nhại giọng và không có bất kỳ quảng cáo hay kết nối mạng nào!
