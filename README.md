# Tỉnh Táo Online — Hành Trình Bảo Vệ Thế Giới Số

Ứng dụng web giáo dục công dân số và an toàn trên không gian mạng dành cho học sinh Việt Nam (Tiểu học, THCS, THPT), không thu thập dữ liệu cá nhân thật của học sinh (chỉ dùng `Mã lớp` + `Biệt danh` + `Avatar`).

## 1. Cấu trúc thực tế của dự án
- `public/index.html` — Giao diện chính (Trang chủ, Bản đồ 5 vùng đất, Cẩm nang PDF 62 trang, Mạng xã hội, Lớp học, Sáng tạo, Góc Giáo viên, Minigames).
- `public/js/main.js` — Luồng trò chơi nhiệm vụ 5 vùng đất, ngân hàng **60 tình huống tương tác** (Tiểu học: 20, THCS: 20, THPT: 20) phân 3 mức độ (*Biết*, *Hiểu*, *Vận dụng*) kèm gợi ý, giải thích chi tiết và tự động fallback khi chạy không có MySQL.
- `public/js/profile-and-minigames.js` — Hồ sơ học sinh ẩn danh và trình khởi chạy 2 minigame bổ trợ:
  - `public/minigames/ai_la_trieu_phu_cong_dan_so.html` — Ai Là Triệu Phú Công Dân Số.
  - `public/minigames/co_ty_phu_cong_dan_so.html` — Cờ Tỷ Phú Công Dân Số.
- `public/js/teacher-portal.js` — Góc Giáo viên (Tổng quan, Lớp học & QR, Quản lý câu hỏi, Tạo đề, Nhiệm vụ, Đánh giá năng lực, Báo cáo CSV UTF-8, công tắc Mở tuần tự / Mở tự do, thống kê Top câu sai nhiều nhất).
- `public/js/role-auth-gate.js` — Cổng chọn vai trò Học sinh (ẩn danh) / Giáo viên (tài khoản mật khẩu hoặc Google Sign-In).
- `public/js/handbook-pdf-viewer.js` — Trình đọc **Cẩm nang Công dân số 62 trang** (`public/docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf`).
- `docs/HUONG-DAN-DAY-HOC.md` (và bản tải trực tiếp trên web tại `public/docs/HUONG-DAN-DAY-HOC.md`) — Hướng dẫn tổ chức hoạt động dạy học tiết 45 phút cho 3 cấp học, câu hỏi thảo luận và mẫu phiếu đánh giá.
- `server/server.js` & `server/database.js` — Backend Node.js + Express + MySQL (đồng bộ tiến độ, câu trả lời, bảng xếp hạng, lớp học, đề kiểm tra, nhiệm vụ, nhật ký quản trị).
- `database/schema.sql` & `database/seed-demo.sql` — Lược đồ MySQL đầy đủ 5 chủ đề, 60 tình huống và dữ liệu mẫu demo.
- `public/vendor/README.md` — Hướng dẫn đóng gói thư viện cục bộ khi triển khai 100% offline trên mạng LAN phòng Tin học.
- `tinh-tao-online-app.html` — Bản đóng gói 1 tệp HTML độc lập (dùng `localStorage`) để xem trước nhanh không cần cài Node.js/MySQL.

## 2. Hệ thống 5 chủ đề (5 vùng đất nhiệm vụ)
1. **Vùng 1 (`password`) — Pháo Đài Mật Khẩu:** Mật khẩu và bảo mật tài khoản (tạo mật khẩu mạnh, quản lý tài khoản, xác thực 2 lớp 2FA).
2. **Vùng 2 (`scam`) — Chợ Tin Giả:** Lừa đảo trực tuyến (nhận diện tin nhắn giả mạo, link độc hại, OTP, chiêu trò lừa đảo).
3. **Vùng 3 (`privacy`) — Kho Lưu Trữ Cá Nhân:** Bảo vệ dữ liệu cá nhân (kiểm soát quyền riêng tư, quyền truy cập ứng dụng, dấu chân số).
4. **Vùng 4 (`netiquette`) — Quảng Trường Giao Tiếp:** Văn hóa ứng xử trên mạng (giao tiếp văn minh, kiểm chứng thông tin, phòng chống bắt nạt trực tuyến).
5. **Vùng 5 (`copyright`) — Thư Viện Sáng Tạo:** Bản quyền số (tôn trọng sở hữu trí tuệ, giấy phép mở, trích dẫn nguồn và dùng AI có trách nhiệm).

## 3. Cài đặt và chạy Backend (Node.js + MySQL)
1. Sao chép `.env.example` thành `.env` và điền thông tin kết nối MySQL + `JWT_SECRET`.
2. Import `database/schema.sql` vào MySQL (có thể import thêm `database/seed-demo.sql` nếu cần dữ liệu lớp học mẫu để demo).
3. Tạo tài khoản giáo viên: `npm run create-teacher`.
4. Cài thư viện và khởi chạy:
   ```bash
   npm install
   npm start
   ```
5. Mở trình duyệt tại `http://localhost:3000`.
