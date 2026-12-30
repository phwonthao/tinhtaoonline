# Hướng Dẫn Tổ Chức Hoạt Động Dạy Học (Tiết 45 Phút)
**Dự án:** TỈNH TÁO ONLINE (`tinhtaoonline`) (*Xây dựng trò chơi học tập tương tác về công dân số và an toàn trên không gian mạng*)

---

## 1. Mục tiêu bài học theo từng cấp

### Tiểu học (Lớp 1–5)
- Nhận biết được mật khẩu mạnh/yếu và hiểu không được chia sẻ mật khẩu cho bạn bè hay người lạ.
- Nhận ra các chiêu trò lừa đảo đơn giản khi xem video, chơi game, mượn điện thoại bố mẹ.
- Biết giữ bí mật thông tin cá nhân (SĐT, địa chỉ, ảnh thẻ học sinh) và luôn hỏi bố mẹ/thầy cô khi gặp tình huống lạ.
- Biết giao tiếp lễ phép trên mạng và xin phép, ghi tên tác giả khi dùng tranh/ảnh của người khác.

### THCS (Lớp 6–9)
- Áp dụng được nguyên tắc bảo mật tài khoản (mật khẩu độc lập, xác thực 2 lớp 2FA, đăng xuất thiết bị dùng chung).
- Phân biệt được email/website giả mạo (Phishing), mã OTP, link rút gọn độc hại và kiểm chứng thông tin trước khi chia sẻ.
- Thiết lập được quyền riêng tư trên mạng xã hội, hiểu rủi ro của check-in thời gian thực và cấp quyền ứng dụng quá mức.
- Ứng xử văn minh, chống bắt nạt trực tuyến, lưu bằng chứng khi bị quấy rối và trích dẫn nguồn đúng cách, tránh phần mềm bẻ khóa (Crack).

### THPT (Lớp 10–12)
- Đánh giá rủi ro nâng cao: Credential Stuffing, rò rỉ dữ liệu cũ, so sánh SMS vs Authenticator App, bảo mật trên Wi-Fi công cộng.
- Nhận diện kịch bản lừa đảo phức tạp: mạo danh người thân vay tiền, bẫy cộng tác viên chốt đơn, cài file `.apk` giả danh cơ quan chức năng.
- Hiểu giá trị của dữ liệu sinh trắc học, "Dấu chân số" (Digital Footprint) và tác động tới hồ sơ đại học/việc làm.
- Vận dụng tư duy phản biện, trách nhiệm pháp lý trên không gian mạng, giấy phép mã nguồn mở (MIT/GPL/CC) và liêm chính học thuật khi dùng AI tạo sinh.

---

## 2. Chuẩn bị trước tiết học

- **Thiết bị:** Máy tính phòng Tin học, máy tính bảng hoặc điện thoại thông minh của học sinh; 01 máy tính giáo viên kết nối máy chiếu/TV.
- **Mạng:** Tất cả thiết bị truy cập chung mạng LAN/Wi-Fi tới địa chỉ server (ví dụ: `http://<IP-máy-giáo-viên>:3000`).
- **Cơ sở dữ liệu:** Đã import `database/schema.sql` (chứa cấu trúc bảng, 5 chủ đề và **60 tình huống**: Tiểu học 20 câu, THCS 20 câu, THPT 20 câu). Chỉ import `database/seed-demo.sql` nếu muốn dữ liệu mẫu để tập huấn trước.
- **Tài khoản giáo viên:** Chạy `npm run create-teacher` để tạo tài khoản quản trị riêng cho giáo viên, đăng nhập trước giờ học ở tab **Trang Quản Trị Giáo Viên**.
- **Quyền riêng tư học sinh:** Nhắc học sinh **không cần tạo tài khoản**, không nhập họ tên thật, SĐT, email hay địa chỉ; chỉ chọn **biệt danh sáng tạo** và mã lớp, sau đó bấm **"Đã hiểu"** ở hộp thông báo quyền riêng tư.

---

## 3. Tiến trình chi tiết tiết học 45 phút (3 kịch bản riêng)

### Kịch bản A: Tiểu học (Lớp 1–5) — Ngôn ngữ gần gũi, trực quan
| Thời gian | Hoạt động | Vai trò Giáo viên | Hoạt động Học sinh |
| --- | --- | --- | --- |
| **00–05 phút** | Khởi động | Kể tình huống ngắn: *"Đang chơi game có người lạ hứa tặng 10.000 xu nếu đưa mật khẩu"*. Hướng dẫn chọn cấp **Tiểu học**, nhân vật và nhập biệt danh. | Chọn nhân vật yêu thích, đặt biệt danh không trùng tên thật, bấm **Đã hiểu** ở hộp thông báo quyền riêng tư. |
| **05–23 phút** | Chinh phục 5 vùng đất | Quan sát lớp, hỗ trợ các em đọc câu hỏi khó; khuyến khích đọc kỹ nút **Gợi ý** và hộp **Giải thích**. | Lần lượt chơi 5 vùng đất (ưu tiên *Pháo Đài Mật Khẩu* và *Chợ Tin Giả*). |
| **23–35 phút** | Trò chuyện & củng cố | Mở tab *Kết quả học sinh* → lọc đúng lớp → xem **Top 3 câu sai nhiều nhất**; dùng ngôn ngữ đơn giản giải thích lại từng câu. | Giơ tay chia sẻ cách xử lý khi gặp tin nhắn lạ, quảng cáo nhấp nháy hoặc bị trêu chọc trên mạng. |
| **35–42 phút** | Củng cố vui (tùy chọn) | Cho 1–2 nhóm lên chơi thử **Minigame Cờ Tỷ Phú Công Dân Số** trên máy chiếu. | Cả lớp cổ vũ và đồng thanh hô đáp án A/B/C/D. |
| **42–45 phút** | Tổng kết & dặn dò | Khen thưởng nhóm/cá nhân đạt *Xuất sắc / Tốt*. Xuất CSV lưu kết quả. | Ghi nhớ **3 quy tắc vàng**: *Không bấm link lạ – Không gửi mật khẩu – Luôn hỏi bố mẹ/thầy cô*. |

### Kịch bản B: THCS (Lớp 6–9) — Thực hành & phân tích dữ liệu
| Thời gian | Hoạt động | Vai trò Giáo viên | Hoạt động Học sinh |
| --- | --- | --- | --- |
| **00–05 phút** | Khởi động | Đặt câu hỏi mở: *"Em từng nhận email/link trúng thưởng hoặc lời mời xem ảnh dìm hàng chưa?"*. Chốt quy tắc biệt danh ẩn danh. | Đăng nhập cấp **THCS**, nhập biệt danh + mã lớp, xác nhận thông báo quyền riêng tư. |
| **05–25 phút** | Nhiệm vụ 5 vùng đất | Theo dõi tỷ lệ hoàn thành từng chủ đề trên tab *Kết quả học sinh* theo thời gian thực. | Hoàn thành 20 tình huống THCS về 2FA, Phishing, OTP, quyền riêng tư mạng xã hội, bắt nạt mạng và bản quyền. |
| **25–37 phút** | Phân tích Top 3 câu sai | Chiếu **Top 3 câu học sinh làm sai nhiều nhất** và thống kê hoàn thành từng vùng; tổ chức tranh luận ngắn. | Giải thích vì sao đáp án nhiễu dễ gây nhầm lẫn; đề xuất cách phòng tránh thực tế. |
| **37–45 phút** | Tổng kết & hành động | Xuất báo cáo CSV UTF-8; nhận xét theo 4 mức xếp loại. | Tự kiểm tra cài đặt quyền riêng tư của 1 tài khoản học tập/MXH tại nhà (có sự giám sát của phụ huynh). |

### Kịch bản C: THPT (Lớp 10–12) — Phản biện, pháp lý & đạo đức số
| Thời gian | Hoạt động | Vai trò Giáo viên | Hoạt động Học sinh |
| --- | --- | --- | --- |
| **00–05 phút** | Khởi động | Nêu 2 bối cảnh thực tế tại Việt Nam: bẫy cộng tác viên chốt đơn và cuộc gọi giả danh cài file `.apk`. | Đăng nhập cấp **THPT** bằng biệt danh ẩn danh, mở sẵn bản đồ 5 vùng. |
| **05–23 phút** | Thử thách chuyên sâu | Giám sát tiến độ, lưu ý học sinh chú trọng các câu mức **Hiểu / Vận dụng**. | Hoàn thành 20 tình huống THPT; học sinh xong sớm thử thách thêm *Cờ Tỷ Phú Công Dân Số*. |
| **23–38 phút** | Thảo luận chuyên đề | Chiếu thống kê tỷ lệ hoàn thành & **Top 3 câu sai**. Phân nhóm phản biện nhanh về *Dấu chân số*, *giấy phép MIT/GPL/CC*, và *liêm chính khi dùng AI*. | Đại diện nhóm trình bày lập luận có dẫn chứng, đối chiếu hệ quả pháp lý và an toàn dữ liệu. |
| **38–45 phút** | Đánh giá & lưu hồ sơ | Đánh giá theo thang xếp loại, xuất CSV UTF-8 và hoàn thiện phiếu đánh giá học sinh. | Ghi lại 3 cam kết công dân số cá nhân cho học kỳ. |

---

## 4. Câu hỏi thảo luận gợi ý theo 5 chủ đề

### Chủ đề 1: Mật khẩu và bảo mật tài khoản (*Pháo Đài Mật Khẩu*)
1. Vì sao không nên đặt mật khẩu bằng ngày sinh, số điện thoại hoặc tên thật?
2. Dùng chung một mật khẩu cho nhiều tài khoản gây ra rủi ro dây chuyền như thế nào?
3. Xác thực 2 lớp (2FA) giúp bảo vệ tài khoản ngay cả khi bị lộ mật khẩu ra sao?
4. Khi phát hiện có tin nhắn lạ tự gửi từ tài khoản của mình, thứ tự 3 việc cần làm ngay là gì?

### Chủ đề 2: Lừa đảo trực tuyến (*Chợ Tin Giả*)
1. Nêu ít nhất 3 dấu hiệu nhận biết email hoặc tin nhắn giả mạo (tên miền, giọng điệu hối thúc, quà tặng bất thường).
2. Vì sao tuyệt đối không đọc mã OTP cho bất kỳ ai qua điện thoại hoặc tin nhắn?
3. Khi tài khoản người thân nhắn tin mượn tiền gấp, vì sao phải gọi điện trực tiếp xác nhận thay vì hỏi lại trên chính khung chat đó?
4. Nếu lỡ bấm vào đường link đáng ngờ hoặc gặp cuộc gọi giả danh cơ quan chức năng, em cần báo cho ai đầu tiên?

### Chủ đề 3: Bảo vệ dữ liệu cá nhân (*Kho Lưu Trữ Cá Nhân*)
1. Những thông tin nào không nên đăng công khai lên mạng xã hội?
2. Vì sao việc chụp ảnh thẻ học sinh hoặc CCCD đăng lên mạng lại nguy hiểm?
3. Một ứng dụng trò chơi hoặc chỉnh ảnh đòi quyền đọc SMS/danh bạ/GPS liên tục có đáng ngờ không? Em nên xử lý thế nào?
4. "Dấu chân số" (Digital Footprint) có thể ảnh hưởng đến học sinh trong tương lai như thế nào?

### Chủ đề 4: Văn hóa ứng xử trên mạng (*Quảng Trường Giao Tiếp*)
1. Nếu thấy bạn cùng lớp bị chế ảnh trêu chọc trong nhóm chat, em nên làm gì?
2. Tại sao cần kiểm chứng nguồn tin chính thức trước khi bấm nút "Chia sẻ" tin đồn?
3. Quy trình an toàn nhất khi chính em bị tài khoản ẩn danh đe dọa, bôi nhọ trên mạng là gì?
4. Em hiểu thế nào là "bảo vệ danh dự người khác cũng là bảo vệ chính mình" trên không gian mạng?

### Chủ đề 5: Bản quyền số (*Thư Viện Sáng Tạo*)
1. Khi lấy hình ảnh, đoạn văn trên mạng vào bài thuyết trình, em cần ghi chú gì để tôn trọng tác giả?
2. Vì sao không nên cài phần mềm bẻ khóa (Crack) dù miễn phí?
3. Nhãn bản quyền `CC BY-NC` cho phép và cấm những hành động gì?
4. Khi sử dụng công cụ AI tạo sinh hỗ trợ làm bài tập/sản phẩm dự thi, cách ứng xử minh bạch là gì?

---

## 5. Cách xử lý khi lớp không đủ máy tính

- **Phương án 1 — Chơi theo nhóm (3–4 HS/máy):** Mỗi nhóm cử 1 biệt danh chung (ví dụ: `Nhom2BaoMat`). Sau mỗi câu hỏi, các thành viên đổi vai: *Người đọc tình huống → Người nêu ý kiến → Người phản biện → Người thao tác*.
- **Phương án 2 — Luân phiên trạm học tập:** Chia lớp làm 2 nửa: nửa A chơi trực tiếp trên máy (15 phút), nửa B thảo luận 4 câu hỏi giấy theo chủ đề; sau đó đổi vị trí.
- **Phương án 3 — Chỉ có 1 máy giáo viên + máy chiếu:** Giáo viên điều khiển trò chơi trên màn chiếu, phát 4 thẻ giấy `A / B / C / D` (hoặc giơ tay) cho cả lớp cùng chọn trước khi chốt đáp án và đọc phần giải thích.

---

## 6. Cách sử dụng bảng xếp loại để nhận xét học sinh

| Mức xếp loại | Tỷ lệ đúng | Cách nhận xét & định hướng hỗ trợ |
| --- | --- | --- |
| **Xuất sắc — Hiệp Sĩ Không Gian Mạng (Vàng)** | **≥ 260đ (≥ 80% / 325đ)** | Khen ngợi, ghi nhận danh hiệu *Đại sứ Công dân số*; giao vai trò cố vấn hỗ trợ bạn cùng nhóm ở các câu thảo luận. |
| **Tốt — Thám Tử An Toàn (Bạc)** | **190 – 259đ (58% – 79%)** | Động viên học sinh đã nắm vững phần lớn kỹ năng; nhắc em xem lại phần giải thích của 1–2 câu còn nhầm. |
| **Đạt — Công Dân Số Tập Sự (Đồng)** | **120 – 189đ (37% – 57%)** | Ghi nhận sự cố gắng; hướng dẫn học sinh luyện lại đúng chủ đề có điểm thấp trên bản đồ 5 vùng. |
| **Cần rèn luyện thêm** | **< 120đ (< 37%)** | Không chê trách công khai; trao đổi nhẹ nhàng theo nhóm nhỏ/1-1, phân tích lại tình huống thực tế và giao chơi lại sau buổi học. |

---

## 7. Mẫu phiếu đánh giá học sinh

**Trường:** .......................................... &nbsp; **Lớp:** ............... &nbsp; **Cấp học:** ☐ Tiểu học ☐ THCS ☐ THPT  
**Biệt danh / Nhóm:** .............................. &nbsp; **Ngày thực hiện:** ____/____/2026  

| STT | Tiêu chí đánh giá | Cần cố gắng | Đạt | Tốt / Xuất sắc | Nhận xét của GV |
| --- | --- | :---: | :---: | :---: | --- |
| 1 | Tỷ lệ trả lời đúng các tình huống an toàn mạng | ☐ < 50% | ☐ 50%–<75% | ☐ ≥ 75% (XS ≥90%) | |
| 2 | Tuân thủ bảo vệ dữ liệu cá nhân (dùng biệt danh ẩn danh, không nhập thông tin thật) | ☐ | ☐ | ☐ | |
| 3 | Nhận diện được dấu hiệu lừa đảo / rủi ro mật khẩu và biết cách nhờ người lớn hỗ trợ | ☐ | ☐ | ☐ | |
| 4 | Tham gia thảo luận, ứng xử văn minh và tôn trọng bản quyền số | ☐ | ☐ | ☐ | |

**Tổng điểm (thang 325đ cơ bản + thưởng chuỗi):** ............ &nbsp; **Xếp loại chung:** ☐ Xuất sắc &nbsp; ☐ Tốt &nbsp; ☐ Đạt &nbsp; ☐ Cần cố gắng  
**Ghi chú của giáo viên:** ..........................................................................................................
