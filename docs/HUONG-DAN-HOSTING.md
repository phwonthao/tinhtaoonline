# Hướng Dẫn Chạy Thử Trên Máy & Đưa Website Lên Hosting (Chi Tiết Cho Người Mới)

Hệ thống **Tỉnh Táo Online — Đồ án 2** gồm 2 cổng tách biệt:
- **Trang Người dùng (Học sinh):** `http://localhost:3000/` (hoặc `https://ten-web-cua-ban.onrender.com/`)
- **Trang Quản trị & Giáo viên (Admin):** `http://localhost:3000/admin` (hoặc `https://ten-web-cua-ban.onrender.com/admin`)

---

## Phần 1: Chạy thử trên máy tính Windows (Node.js + XAMPP)

### Bước 1: Cài XAMPP để chạy cơ sở dữ liệu MySQL
1. Tải **XAMPP** miễn phí tại `https://www.apachefriends.org` và cài đặt (bấm Next liên tục).
2. Mở **XAMPP Control Panel**, bấm nút **Start** ở 2 dòng:
   - **Apache** (để mở giao diện quản lý `phpMyAdmin`)
   - **MySQL** (cơ sở dữ liệu của website)
3. Bấm nút **Admin** bên cạnh dòng MySQL (hoặc mở trình duyệt truy cập `http://localhost/phpmyadmin`).
4. Tạo CSDL mới tên `tinhtaoonline` (chọn bảng mã `utf8mb4_unicode_ci`) → vào tab **Import (Nhập)** → chọn tệp `database/schema.sql` → bấm **Import / Thực hiện**.
   - *(Tùy chọn)* Nếu muốn có sẵn 4 học sinh & 3 lớp mẫu để xem giao diện biểu đồ ngay, bạn nhập thêm tệp `database/seed-demo.sql`.

### Bước 2: Tạo tệp cấu hình `.env`
1. Trong thư mục dự án, sao chép tệp `.env.example` thành tệp mới tên `.env`.
2. Mở tệp `.env`, kiểm tra thông số mặc định cho XAMPP:
   ```env
   PORT=3000
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=tinhtaoonline
   DB_SSL=false
   JWT_SECRET=do_an_2_tinh_tao_online_secret_key_2026_bao_mat
   DEFAULT_ADMIN_USER=admin
   DEFAULT_ADMIN_PASS=Admin@123456
   ```

### Bước 3: Cài thư viện và khởi chạy website
Mở **Terminal / PowerShell** trong thư mục dự án (`e:\Do An 2\tinhtaoonline`) và chạy lần lượt 2 lệnh:
```powershell
npm install
npm start
```
Khi màn hình hiện:
`Tỉnh Táo Online đang chạy tại http://localhost:3000 (Trang quản trị: http://localhost:3000/admin)`
là thành công!

- Mở `http://localhost:3000` để trải nghiệm **Trang Học sinh**.
- Mở `http://localhost:3000/admin` và đăng nhập bằng tài khoản Admin khởi tạo (`admin` / `Admin@123456`).
- Vào mục **⚙️ Cấu hình & Nhật ký** để đổi tên tác giả/nhóm Đồ án 2, email, tên trường của bạn, và vào **🔐 Đổi mật khẩu** để đổi mật khẩu Admin.

---

## Phần 2: Đưa Website lên Hosting Miễn Phí (Render.com + TiDB Cloud)

Đây là cách **miễn phí 100%, không cần thẻ Visa**, có sẵn tên miền `https://` và tự cập nhật mỗi khi bạn sửa code.

### Bước 1: Tạo Cơ sở dữ liệu MySQL Cloud miễn phí trên TiDB Cloud
1. Đăng ký tài khoản miễn phí tại `https://tidbcloud.com` (đăng nhập bằng Google hoặc GitHub).
2. Bấm **Create Cluster** → chọn gói **Starter (Free / Serverless)** → chọn khu vực **Singapore** (gần Việt Nam, tốc độ nhanh) → bấm **Create**.
3. Sau khi tạo xong, bấm nút **Connect** → bấm **Generate Password** và lưu lại 4 thông tin:
   - `DB_HOST` (VD: `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`)
   - `DB_PORT` (`4000`)
   - `DB_USER` (VD: `xxxx.root`)
   - `DB_PASSWORD` (mật khẩu vừa tạo)
4. Vào mục **SQL Editor** ngay trên TiDB Cloud, dán nội dung tệp `database/schema.sql` vào và bấm **Run** để khởi tạo toàn bộ 14 bảng và 60 tình huống.

### Bước 2: Đẩy mã nguồn lên GitHub
1. Tạo tài khoản tại `https://github.com` và tạo 1 Repository mới (VD: `do-an-2-tinh-tao-online`).
2. Trong thư mục dự án trên máy, chạy các lệnh sau (tệp `.gitignore` đã tự động loại trừ `.env` và `node_modules`):
   ```powershell
   git init
   git add .
   git commit -m "Hoan thien Do an 2 - Tinh Tao Online"
   git branch -M main
   git remote add origin https://github.com/<TEN-GITHUB-CUA-BAN>/do-an-2-tinh-tao-online.git
   git push -u origin main
   ```

### Bước 3: Triển khai (Deploy) lên Render.com
1. Đăng nhập `https://render.com` bằng tài khoản GitHub của bạn.
2. Bấm **New +** → chọn **Web Service** → chọn repository `do-an-2-tinh-tao-online`.
3. Điền cấu hình (hoặc để Render tự đọc tệp `render.yaml` có sẵn):
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Kéo xuống mục **Environment Variables**, thêm các biến sau:
   - `DB_HOST` = *(host lấy từ TiDB Cloud)*
   - `DB_PORT` = `4000`
   - `DB_USER` = *(user lấy từ TiDB Cloud)*
   - `DB_PASSWORD` = *(password lấy từ TiDB Cloud)*
   - `DB_NAME` = `tinhtaoonline`
   - `DB_SSL` = `true`
   - `JWT_SECRET` = *(chuỗi bí mật ngẫu nhiên dài ít nhất 32 ký tự)*
   - `DEFAULT_ADMIN_USER` = `admin`
   - `DEFAULT_ADMIN_PASS` = *(mật khẩu mạnh bạn tự đặt)*
5. Bấm **Create Web Service** và chờ khoảng 1–2 phút. Khi hiện chữ **Live**, bạn sẽ có đường link chính thức dạng:
   - Trang học sinh: `https://ten-web-cua-ban.onrender.com/`
   - Trang quản trị: `https://ten-web-cua-ban.onrender.com/admin`
   - Kiểm tra kết nối CSDL: `https://ten-web-cua-ban.onrender.com/api/health` (hiện `{"ok":true,"db":"connected"}` là hoàn hảo!).

> **Mẹo khi đi bảo vệ Đồ án 2:** Gói Free của Render sẽ tạm nghỉ sau 15 phút không có truy cập (lần mở đầu tiên mất ~30–50 giây để khởi động lại). Trước khi vào phòng bảo vệ 2 phút, bạn chỉ cần mở sẵn đường link web trên trình duyệt là lúc trình bày sẽ chạy nhanh tức thì!

---

## Phần 3: Phương án thay thế siêu mượt — Railway.app (Tất cả trong 1 chỗ)

Nếu bạn muốn web chạy 24/7 không bao giờ ngủ và tạo cả Node.js + MySQL trên cùng 1 màn hình:
1. Đăng nhập `https://railway.app` bằng GitHub → chọn **New Project** → **Deploy from GitHub repo**.
2. Trong cùng Project, bấm **+ New** → **Database** → **Add MySQL**.
3. Trong phần **Variables** của Web Service, thêm biến `DATABASE_URL` = `${{MySQL.MYSQL_URL}}`, `JWT_SECRET`, `DEFAULT_ADMIN_USER`, `DEFAULT_ADMIN_PASS`. (File `server/database.js` đã hỗ trợ sẵn đọc trực tiếp `DATABASE_URL`!).
4. Bấm **Settings → Networking → Generate Domain** để nhận đường link HTTPS công khai.
