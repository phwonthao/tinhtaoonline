CREATE DATABASE IF NOT EXISTS tinhtaoonline
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tinhtaoonline;

-- 1. Bảng Chủ đề (5 vùng đất nhiệm vụ)
CREATE TABLE IF NOT EXISTS topics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  land_name VARCHAR(120) NOT NULL,
  icon VARCHAR(20) NOT NULL,
  description TEXT NOT NULL,
  order_index INT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng Câu hỏi / Tình huống tương tác (60 tình huống: Tiểu học 20 câu, THCS 20 câu, THPT 20 câu)
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  topic_slug VARCHAR(50) NOT NULL,
  school_level ENUM('tieuhoc', 'thcs', 'thpt') NOT NULL DEFAULT 'thpt',
  difficulty ENUM('Biết', 'Hiểu', 'Vận dụng') NOT NULL DEFAULT 'Biết',
  question_text TEXT NOT NULL,
  option_a VARCHAR(500) NOT NULL,
  option_b VARCHAR(500) NOT NULL,
  option_c VARCHAR(500) NOT NULL,
  option_d VARCHAR(500) NOT NULL DEFAULT '',
  correct_index TINYINT NOT NULL,
  explanation TEXT NOT NULL,
  hint VARCHAR(500) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_question (topic_slug, school_level, question_text(190)),
  CONSTRAINT fk_q_topic FOREIGN KEY (topic_slug) REFERENCES topics(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng Học sinh ẩn danh (Không lưu họ tên thật, SĐT hay Email)
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nickname VARCHAR(60) NOT NULL,
  school_level ENUM('tieuhoc', 'thcs', 'thpt') NOT NULL DEFAULT 'thpt',
  class_name VARCHAR(30) NOT NULL,
  avatar VARCHAR(20) NOT NULL DEFAULT '🦊',
  xp INT NOT NULL DEFAULT 0,
  minigame_xp INT NOT NULL DEFAULT 0,
  coins INT NOT NULL DEFAULT 0,
  equipped_cosmetic VARCHAR(30) NOT NULL DEFAULT '',
  cosmetics VARCHAR(500) NOT NULL DEFAULT '[]',
  achievements VARCHAR(1000) NOT NULL DEFAULT '[]',
  badges VARCHAR(500) NOT NULL DEFAULT '["Tân binh số"]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student (nickname, class_name, school_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Tiến độ & Điểm số từng vùng đất
CREATE TABLE IF NOT EXISTS progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  topic_slug VARCHAR(50) NOT NULL,
  best_score INT NOT NULL DEFAULT 0,
  correct_count INT NOT NULL DEFAULT 0,
  total_questions INT NOT NULL DEFAULT 4,
  completed TINYINT(1) NOT NULL DEFAULT 0,
  hints_used INT NOT NULL DEFAULT 0,
  wrong_by_situation TEXT NULL,
  retries INT NOT NULL DEFAULT 0,
  play_time INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_progress (student_id, topic_slug),
  CONSTRAINT fk_p_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_p_topic FOREIGN KEY (topic_slug) REFERENCES topics(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng Tiến độ Nhiệm vụ 2D RPG (4 nhiệm vụ x 5 vùng = 20 nhiệm vụ)
CREATE TABLE IF NOT EXISTS rpg_missions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  region_slug VARCHAR(50) NOT NULL,
  mission_num TINYINT NOT NULL,
  score INT NOT NULL DEFAULT 0,
  attempts INT NOT NULL DEFAULT 1,
  completed TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_rpg_mission (student_id, region_slug, mission_num),
  CONSTRAINT fk_rpg_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_rpg_topic FOREIGN KEY (region_slug) REFERENCES topics(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng Tài khoản Quản trị & Giáo viên (mật khẩu lưu dạng bcrypt hash, phân quyền admin / teacher, hỗ trợ thường & Google)
CREATE TABLE IF NOT EXISTS teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL DEFAULT 'Giáo viên',
  role ENUM('admin', 'teacher') NOT NULL DEFAULT 'teacher',
  provider ENUM('local', 'google') NOT NULL DEFAULT 'local',
  status ENUM('active', 'pending', 'locked') NOT NULL DEFAULT 'active',
  school_name VARCHAR(160) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng Nhật ký trả lời câu hỏi (phục vụ thống kê top 3 câu sai nhiều nhất)
CREATE TABLE IF NOT EXISTS answer_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  question_id INT NOT NULL,
  topic_slug VARCHAR(50) DEFAULT NULL,
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_answer_question (question_id, is_correct),
  INDEX idx_answer_student (student_id),
  CONSTRAINT fk_al_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_al_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng Lớp học / Phòng thi QR
CREATE TABLE IF NOT EXISTS classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mode VARCHAR(20) NOT NULL DEFAULT 'teacher',
  school_name VARCHAR(160) NOT NULL,
  class_name VARCHAR(30) NOT NULL,
  school_level ENUM('tieuhoc', 'thcs', 'thpt', 'sinhvien') NOT NULL DEFAULT 'thcs',
  student_count INT NOT NULL DEFAULT 40,
  teacher_alias VARCHAR(120) NOT NULL,
  role_title VARCHAR(80) NOT NULL DEFAULT 'Giáo viên chủ nhiệm',
  topic_choice VARCHAR(120) NOT NULL DEFAULT 'Tổng hợp – tất cả chủ đề',
  question_count INT NOT NULL DEFAULT 10,
  duration_mins INT NOT NULL DEFAULT 35,
  invite_code VARCHAR(40) NOT NULL UNIQUE,
  is_open TINYINT(1) NOT NULL DEFAULT 1,
  student_codes_json TEXT NULL,
  created_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- 5 CHỦ ĐỀ (VÙNG ĐẤT NHIỆM VỤ)
-- ==========================================================
INSERT INTO topics (slug, title, land_name, icon, description, order_index) VALUES
('password', 'Mật khẩu và bảo mật tài khoản', 'Pháo Đài Mật Khẩu', '🌲', 'Tạo mật khẩu mạnh, quản lý tài khoản an toàn và bật xác thực 2 lớp (2FA).', 1),
('scam', 'Lừa đảo trực tuyến', 'Chợ Tin Giả', '🏙️', 'Nhận diện tin nhắn giả mạo, link độc hại và chiêu trò lừa đảo qua mạng.', 2),
('privacy', 'Bảo vệ dữ liệu cá nhân', 'Kho Lưu Trữ Cá Nhân', '🏰', 'Giữ kín thông tin nhạy cảm, kiểm soát quyền riêng tư và quyền truy cập ứng dụng.', 3),
('netiquette', 'Văn hóa ứng xử trên mạng', 'Quảng Trường Giao Tiếp', '👑', 'Giao tiếp văn minh, kiểm chứng thông tin và phòng chống bắt nạt trực tuyến.', 4),
('copyright', 'Bản quyền số', 'Thư Viện Sáng Tạo', '⛰️', 'Tôn trọng sở hữu trí tuệ, giấy phép mở và trích dẫn nguồn đúng cách.', 5)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- ==========================================================
-- 60 TÌNH HUỐNG TƯƠNG TÁC (TIỂU HỌC: 20 CÂU | THCS: 20 CÂU | THPT: 20 CÂU)
-- Dùng INSERT IGNORE kết hợp khóa UNIQUE (topic_slug, school_level, question_text(190))
-- để import lại schema nhiều lần không bị nhân đôi câu hỏi.
-- ==========================================================
INSERT IGNORE INTO questions (topic_slug, school_level, difficulty, question_text, option_a, option_b, option_c, option_d, correct_index, explanation, hint) VALUES
('password', 'tieuhoc', 'Biết', 'Mật khẩu nào sau đây là an toàn nhất để bảo vệ tài khoản học trực tuyến của em?', '123456', 'matkhau', 'MeoCon@2025!', '', 2, 'Mật khẩu mạnh nên kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt để người khác khó đoán ra.', 'Chọn mật khẩu có cả chữ hoa, chữ thường, số và ký tự đặc biệt.'),
('password', 'tieuhoc', 'Biết', 'Em nên chia sẻ mật khẩu tài khoản học tập của mình với ai?', 'Tất cả bạn cùng lớp', 'Bố mẹ hoặc người giám hộ', 'Người quen trên trò chơi trực tuyến', '', 1, 'Mật khẩu cần được giữ bí mật, chỉ chia sẻ với bố mẹ hoặc người giám hộ để được hỗ trợ khi cần.', 'Chỉ chia sẻ mật khẩu với người lớn đáng tin cậy trong gia đình.'),
('password', 'tieuhoc', 'Hiểu', 'Vì sao em không nên đặt mật khẩu là ngày sinh hoặc tên của chính mình?', 'Vì máy tính không cho phép nhập chữ cái', 'Vì mật khẩu đó quá dài nên khó nhớ', 'Vì người khác dễ dàng đoán ra và đăng nhập trái phép', '', 2, 'Tên và ngày sinh là thông tin dễ tìm thấy, nếu dùng làm mật khẩu thì người xấu có thể đoán trúng rất nhanh.', 'Hãy nghĩ xem thông tin nào người khác dễ đoán nhất.'),
('password', 'tieuhoc', 'Vận dụng', 'Sau khi học xong trên máy tính ở phòng Tin học của trường, em nên làm gì trước khi rời khỏi chỗ ngồi?', 'Tắt màn hình và để nguyên tài khoản đang đăng nhập', 'Đăng xuất (thoát) khỏi tài khoản của mình', 'Ghi mật khẩu ra giấy dán lên màn hình cho lần sau', '', 1, 'Đăng xuất khỏi tài khoản trên máy tính dùng chung giúp tránh việc người dùng sau xem hoặc thay đổi dữ liệu của em.', 'Trên máy dùng chung, luôn thoát tài khoản trước khi rời đi.'),
('scam', 'tieuhoc', 'Biết', 'Khi đang xem hoạt hình trên mạng, một cửa sổ bất ngờ hiện lên báo "Chúc mừng bạn trúng điện thoại miễn phí, bấm vào đây ngay!". Đây là dấu hiệu của điều gì?', 'Phần thưởng từ nhà trường', 'Quảng cáo hoặc đường link có nguy cơ lừa đảo', 'Thông báo cập nhật bài tập về nhà', '', 1, 'Các thông báo trúng thưởng bất ngờ không rõ nguồn gốc thường là bẫy lừa đảo hoặc chứa phần mềm độc hại.', 'Cửa sổ báo trúng quà miễn phí bất ngờ thường không đáng tin.'),
('scam', 'tieuhoc', 'Biết', 'Khi gặp một đường link lạ gửi qua tin nhắn, em nên làm gì đầu tiên?', 'Bấm vào xem thử có gì hay không', 'Gửi tiếp cho nhiều bạn khác cùng xem', 'Không bấm vào và hỏi ý kiến bố mẹ hoặc thầy cô', '', 2, 'Tuyệt đối không bấm vào đường link lạ; hãy hỏi người lớn để kiểm tra độ an toàn trước.', 'Khi chưa rõ đường link có an toàn không, hãy dừng lại và hỏi người lớn.'),
('scam', 'tieuhoc', 'Hiểu', 'Vì sao một người lạ trên mạng có thể giả làm nhân vật hoạt hình hoặc tặng quà miễn phí trong game để nhắn tin cho em?', 'Vì họ muốn lừa em cung cấp thông tin cá nhân hoặc mật khẩu', 'Vì họ có quá nhiều quà nên muốn phát cho mọi người', 'Vì trò chơi bắt buộc người chơi phải kết bạn với người lạ', '', 0, 'Kẻ xấu thường dùng quà tặng hấp dẫn để tạo lòng tin, từ đó đánh cắp tài khoản hoặc thông tin cá nhân của trẻ em.', 'Người lạ trên mạng thường dùng quà miễn phí để lấy lòng tin.'),
('scam', 'tieuhoc', 'Vận dụng', 'Trong một trò chơi trực tuyến, nhân vật tên "Admin_QuaTang" nhắn cho Minh: "Gửi cho chú tên đăng nhập và mật khẩu để chú nạp kim cương miễn phí nhé!". Minh nên chọn cách xử lý nào?', 'Gửi mật khẩu ngay để nhận kim cương', 'Chỉ gửi tên đăng nhập, không gửi mật khẩu', 'Từ chối, không trả lời và báo ngay cho bố mẹ biết', '', 2, 'Không một quản trị viên hợp pháp nào yêu cầu người chơi cung cấp mật khẩu. Minh cần từ chối và báo cho bố mẹ ngay.', 'Quản trị viên thật không bao giờ xin mật khẩu của người chơi.'),
('privacy', 'tieuhoc', 'Biết', 'Thông tin nào sau đây thuộc về danh tính số và thông tin cá nhân cần được bảo vệ?', 'Tên một loài hoa em thích', 'Họ tên, ngày sinh, địa chỉ nhà, số điện thoại', 'Tên nhân vật trong truyện cổ tích', '', 1, 'Họ tên, ngày sinh, địa chỉ nhà và số điện thoại là thông tin định danh cá nhân, cần giữ kín khi tham gia môi trường số.', 'Chọn nhóm thông tin có thể xác định chính xác em là ai và sống ở đâu.'),
('privacy', 'tieuhoc', 'Biết', 'Hình ảnh nào sau đây em không nên đăng công khai trên mạng?', 'Bức tranh phong cảnh em tự vẽ', 'Ảnh chụp biển tên trường, lớp và địa chỉ nhà của em', 'Ảnh một bông hoa trong công viên', '', 1, 'Ảnh có tên trường, lớp hoặc địa chỉ nhà có thể giúp người xấu biết chính xác nơi em học tập và sinh sống.', 'Tránh đăng ảnh làm lộ nơi em học hoặc địa chỉ nhà.'),
('privacy', 'tieuhoc', 'Hiểu', 'Vì sao em cần hỏi ý kiến bố mẹ trước khi điền thông tin cá nhân vào một trang web hoặc ứng dụng mới?', 'Vì bố mẹ biết trang web đó có an toàn và đáng tin cậy hay không', 'Vì bố mẹ gõ bàn phím nhanh hơn em', 'Vì trang web chỉ nhận thông tin từ người lớn', '', 0, 'Người lớn sẽ giúp kiểm tra độ tin cậy và chính sách quyền riêng tư của dịch vụ số để bảo vệ dữ liệu của em.', 'Bố mẹ giúp kiểm tra xem trang web có đáng tin cậy hay không.'),
('privacy', 'tieuhoc', 'Vận dụng', 'Khi đăng ký một trò chơi đố vui học tập, màn hình hỏi "Tên hiển thị của bạn là gì?". Để bảo vệ quyền riêng tư, bạn Lan nên đặt tên hiển thị như thế nào?', 'NguyenThiLan_Lop4A_TruongKimDong', 'Lan_0912345678', 'ThoTrangHamHoc', '', 2, 'Sử dụng biệt danh vui vẻ, không chứa họ tên đầy đủ, số điện thoại hay địa chỉ giúp bảo vệ danh tính cá nhân trên mạng.', 'Chọn biệt danh vui nhộn, không có tên thật, lớp hay số điện thoại.'),
('netiquette', 'tieuhoc', 'Biết', 'Hành vi nào sau đây là biểu hiện của bắt nạt trên mạng?', 'Khen tranh vẽ của bạn rất đẹp', 'Nhắn tin trêu chọc, xúc phạm, nói xấu bạn nhiều lần trên nhóm chat', 'Nhắc bạn nhớ làm bài tập nhóm', '', 1, 'Bắt nạt trên mạng là hành vi cố ý đe dọa, xúc phạm, làm tổn thương tinh thần người khác qua tin nhắn, Internet hoặc mạng xã hội.', 'Bắt nạt trên mạng là hành vi cố ý làm tổn thương bạn khác.'),
('netiquette', 'tieuhoc', 'Biết', 'Khi nhắn tin hỏi bài thầy cô giáo trên ứng dụng học tập, em nên dùng lời lẽ như thế nào?', 'Viết trống không, ngắn gọn cho nhanh', 'Lễ phép, có lời chào hỏi và cảm ơn rõ ràng', 'Viết toàn bộ bằng chữ IN HOA', '', 1, 'Nghi thức số yêu cầu giao tiếp lịch sự, lễ phép và phù hợp với từng đối tượng, đặc biệt là với thầy cô và người lớn.', 'Giao tiếp trên mạng cũng cần lễ phép như ngoài đời thực.'),
('netiquette', 'tieuhoc', 'Hiểu', 'Vì sao em không nên viết bình luận chê bai ngoại hình hoặc chế ảnh trêu đùa bạn trên mạng?', 'Vì bình luận đó tốn nhiều dung lượng mạng', 'Vì lời nói trên mạng vẫn có thể làm bạn buồn, tổn thương và ảnh hưởng danh tiếng của bạn', 'Vì máy tính sẽ tự động xóa bình luận đó', '', 1, 'Giao tiếp trên môi trường số tác động thật đến cảm xúc và sức khỏe tinh thần của người khác, cần tôn trọng bạn bè như ngoài đời thực.', 'Lời nói trên mạng có thể gây tổn thương thật đến cảm xúc người khác.'),
('netiquette', 'tieuhoc', 'Vận dụng', 'Bạn Nam bị một tài khoản lạ nhắn tin chửi mắng, dọa nạt trong lúc chơi game. Nam nên làm gì?', 'Nhắn tin chửi lại thật gay gắt để không bị thua kém', 'Im lặng chịu đựng và không nói với ai', 'Không trả lời, chụp lại màn hình, chặn tài khoản đó và báo cho bố mẹ hoặc thầy cô', '', 2, 'Khi gặp bắt nạt trên mạng, cách an toàn nhất là không đôi co, lưu lại bằng chứng, chặn tài khoản xấu và tìm sự giúp đỡ từ người lớn.', 'Không đôi co, hãy lưu bằng chứng, chặn và báo người lớn.'),
('copyright', 'tieuhoc', 'Biết', '"Bản quyền" đối với một bức tranh vẽ hoặc bài thơ đăng trên mạng có nghĩa là gì?', 'Ai cũng có thể nhận mình là tác giả', 'Quyền của người đã sáng tạo ra tác phẩm đó', 'Tác phẩm đó không bao giờ được chia sẻ', '', 1, 'Bản quyền bảo vệ quyền lợi hợp pháp của tác giả – người đã bỏ công sức sáng tạo ra nội dung số đó.', 'Bản quyền gắn liền với người đã sáng tạo ra tác phẩm.'),
('copyright', 'tieuhoc', 'Biết', 'Khi em tải một bức ảnh đẹp từ Internet để chèn vào bài thuyết trình của mình, em cần làm gì để tôn trọng tác giả?', 'Xóa tên tác giả trên ảnh đi cho đẹp', 'Ghi rõ nguồn hoặc tên tác giả của bức ảnh', 'Nói với cả lớp là ảnh do em tự chụp', '', 1, 'Ghi chú nguồn và tên tác giả là quy tắc cơ bản thể hiện sự trung thực và tôn trọng bản quyền nội dung số.', 'Luôn ghi rõ nguồn hoặc tên tác giả khi dùng tài nguyên của người khác.'),
('copyright', 'tieuhoc', 'Hiểu', 'Vì sao em không nên sao chép nguyên văn bài văn mẫu trên mạng rồi nộp cho cô giáo như bài tự làm của mình?', 'Vì làm vậy là thiếu trung thực, vi phạm bản quyền và em sẽ không tiến bộ', 'Vì chữ trên mạng có phông chữ khác với vở viết', 'Vì bài văn trên mạng lúc nào cũng rất ngắn', '', 0, 'Tự viết bài giúp em rèn luyện tư duy; sao chép bài người khác là hành vi đạo văn và không tôn trọng quyền tác giả.', 'Sao chép nguyên văn bài người khác là thiếu trung thực và không giúp em học tốt hơn.'),
('copyright', 'tieuhoc', 'Vận dụng', 'Nhóm của Hoa muốn dùng một đoạn nhạc nền cho video giới thiệu lớp học. Hoa nên chọn nguồn nhạc nào dưới đây?', 'Tải lậu một bài hát có bản quyền từ trang web không rõ nguồn gốc', 'Chọn bản nhạc trong thư viện âm thanh miễn phí cho phép dùng cho học tập và ghi nguồn', 'Lấy nhạc của kênh khác mà không xin phép và không ghi nguồn', '', 1, 'Sử dụng tài nguyên miễn phí có giấy phép cho phép sử dụng và ghi rõ nguồn là cách làm đúng quy định về bản quyền số.', 'Ưu tiên thư viện âm thanh miễn phí hợp pháp và nhớ ghi nguồn.'),
('password', 'thcs', 'Biết', 'Xác thực hai yếu tố (2FA) khi đăng nhập tài khoản là gì?', 'Nhập lại cùng một mật khẩu đăng nhập hai lần liên tiếp để kiểm tra lỗi gõ', 'Kết hợp mật khẩu với bước xác minh thứ hai (mã OTP hoặc ứng dụng xác thực)', 'Đăng nhập cùng một tài khoản trên hai thiết bị cá nhân song song cùng lúc', 'Đặt hai mật khẩu giống hệt nhau cho tài khoản email và mạng xã hội cá nhân của mình', 1, 'Xác thực hai yếu tố tạo thêm lớp bảo vệ thứ hai, giúp ngăn kẻ xấu truy cập ngay cả khi chúng biết mật khẩu của bạn.', '2FA kết hợp mật khẩu với một bước xác minh độc lập thứ hai.'),
('password', 'thcs', 'Biết', 'Biện pháp nào sau đây giúp bảo vệ thiết bị số khỏi phần mềm độc hại?', 'Tải các bản ứng dụng bẻ khóa (crack) miễn phí từ những trang chia sẻ không rõ nguồn gốc', 'Tắt phần mềm diệt vi-rút mặc định để máy tính chạy nhanh hơn', 'Cập nhật hệ điều hành, ứng dụng thường xuyên và chỉ tải từ kho nguồn chính thức', 'Cắm trực tiếp mọi chiếc USB lạ nhặt được vào máy tính để kiểm tra nội dung bên trong', 2, 'Cập nhật phần mềm giúp vá các lỗ hổng bảo mật, còn tải ứng dụng từ kho chính thức giúp giảm nguy cơ nhiễm mã độc.', 'Ưu tiên cập nhật bản vá bảo mật và tải ứng dụng từ nguồn uy tín.'),
('password', 'thcs', 'Hiểu', 'Vì sao không nên dùng chung một mật khẩu cho cả email, mạng xã hội và tài khoản học tập?', 'Vì phần lớn trang web sẽ khóa tài khoản nếu phát hiện trùng mật khẩu', 'Vì nếu một tài khoản bị lộ, kẻ xấu có thể dễ dàng chiếm đoạt tất cả các tài khoản còn lại', 'Vì trình duyệt phải mã hóa nhiều lần khiến tốc độ truy cập mạng giảm đi', 'Vì mật khẩu dùng chung trên nhiều dịch vụ sẽ tự động hết hạn sau một tuần', 1, 'Dùng mật khẩu riêng biệt cho từng dịch vụ giúp cô lập rủi ro, tránh hiệu ứng dây chuyền khi một dịch vụ bị rò rỉ dữ liệu.', 'Hãy nghĩ đến rủi ro dây chuyền khi một tài khoản bị lộ mật khẩu.'),
('password', 'thcs', 'Vận dụng', 'Huy nhận được email thông báo có thiết bị lạ vừa đăng nhập vào tài khoản mạng xã hội của mình tại một tỉnh khác. Huy nên thực hiện thứ tự hành động nào dưới đây?', 'Bỏ qua email vì định vị mạng xã hội thường báo sai vị trí tỉnh', 'Đổi mật khẩu mạnh ngay, đăng xuất tất cả thiết bị lạ và bật xác thực 2FA', 'Đăng bài công khai lên trang cá nhân để hỏi xem bạn bè nào đang đăng nhập nhầm máy của mình', 'Gỡ cài đặt ứng dụng mạng xã hội khỏi điện thoại nhưng vẫn giữ nguyên toàn bộ mật khẩu cũ', 1, 'Khi nghi ngờ bị truy cập trái phép, cần đổi mật khẩu ngay, ngắt phiên đăng nhập từ thiết bị lạ và kích hoạt 2FA để khóa chặt tài khoản.', 'Cần xử lý triệt để: đổi mật khẩu, đá thiết bị lạ và bật 2FA.'),
('scam', 'thcs', 'Biết', 'Hình thức lừa đảo giả mạo tin nhắn, email hoặc trang web của tổ chức uy tín để đánh cắp thông tin đăng nhập gọi là gì?', 'Tấn công giả mạo (Phishing)', 'Sao lưu dữ liệu định kỳ (Backup)', 'Mã hóa đường truyền (Encryption)', 'Đồng bộ đám mây (Cloud Sync)', 0, 'Phishing là kỹ thuật kẻ xấu giả danh ngân hàng, nhà trường hoặc mạng xã hội để lừa người dùng tự nhập mật khẩu hoặc mã OTP.', 'Đây là thuật ngữ tiếng Anh chỉ hành vi ''câu'' thông tin đăng nhập.'),
('scam', 'thcs', 'Biết', 'Dấu hiệu nào sau đây thường thấy ở một đường link giả mạo (lừa đảo)?', 'Tên miền viết sai chính tả nhẹ (faceb00k-login.xyz) kèm lời thúc giục khẩn cấp', 'Đường dẫn đăng công khai trên cổng thông tin chính thức của trường', 'Liên kết dẫn tới kho học liệu và sách giáo khoa điện tử của Bộ Giáo dục và Đào tạo', 'Trang web hiển thị hướng dẫn sử dụng chi tiết trước khi đăng nhập', 0, 'Kẻ lừa đảo thường tạo tên miền gần giống trang thật kèm nội dung hối thúc ("tài khoản sắp bị khóa sau 5 phút") để nạn nhân mất cảnh giác.', 'Chú ý kỹ các ký tự lạ trong tên miền và tâm lý hối thúc.'),
('scam', 'thcs', 'Hiểu', 'Vì sao tin nhắn mượn tiền từ tài khoản mạng xã hội của người thân hoặc bạn bè vẫn cần được kiểm chứng trước khi chuyển tiền?', 'Vì tài khoản của họ có thể đã bị kẻ xấu chiếm quyền (hack) để lừa đảo người quen', 'Vì mạng xã hội hiện nay đều cấm nhắn tin trao đổi về tiền bạc', 'Vì người thân và bạn bè thường chỉ gọi điện trực tiếp chứ rất ít khi sử dụng tin nhắn chat', 'Vì hệ thống máy chủ mạng có thể tự động chuyển nhầm tin nhắn sang tài khoản người dùng khác', 0, 'Chiếm quyền tài khoản rồi nhắn tin vay tiền người thân là kịch bản lừa đảo rất phổ biến; cần gọi điện thoại trực tiếp để xác minh.', 'Tài khoản mạng xã hội của người quen hoàn toàn có thể bị chiếm quyền.'),
('scam', 'thcs', 'Vận dụng', 'Trang nhận được tin nhắn từ tài khoản Facebook của bạn thân nhờ "bình chọn cho em gái thi vẽ tranh" kèm một đường link lạ yêu cầu đăng nhập tài khoản Facebook và nhập mã OTP gửi về điện thoại. Trang nên làm gì?', 'Nhập tài khoản Facebook và mã OTP ngay để kịp bình chọn giúp em gái bạn thân trước khi hết hạn', 'Chỉ nhập tên đăng nhập với mật khẩu Facebook, không nhập mã OTP', 'Không bấm link, gọi trực tiếp cho bạn thân xác minh và cảnh báo nguy cơ bị chiếm tài khoản', 'Chuyển tiếp đường link bình chọn vào nhóm chat lớp để các bạn cùng bấm', 2, 'Không có cuộc thi hợp pháp nào yêu cầu đăng nhập Facebook qua trang web lạ kèm mã OTP. Trang cần dừng lại và gọi xác minh trực tiếp.', 'Bình chọn qua link lạ đòi mật khẩu + OTP là bẫy chiếm tài khoản.'),
('privacy', 'thcs', 'Biết', '"Chính sách Quyền riêng tư" (Privacy Policy) của một dịch vụ số dùng để làm gì?', 'Nêu rõ cách dịch vụ thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân người dùng', 'Giới thiệu chi tiết toàn bộ tính năng mới và gói dịch vụ nâng cấp', 'Hướng dẫn người dùng tự khắc phục sự cố phần cứng trên điện thoại', 'Công bố bảng giá niêm yết và chế độ bảo hành của thiết bị điện tử', 0, 'Chính sách Quyền riêng tư giúp người dùng hiểu rõ dữ liệu cá nhân của mình sẽ được dịch vụ số xử lý như thế nào.', 'Tài liệu này giải thích cách ứng dụng thu thập và xử lý dữ liệu người dùng.'),
('privacy', 'thcs', 'Biết', '"Dấu chân số" (Digital Footprint) là gì?', 'Số bước chân và quãng đường vận động ghi nhận trên đồng hồ thông minh', 'Dữ liệu, lịch sử truy cập, bình luận và hình ảnh người dùng để lại trên mạng', 'Dữ liệu sinh trắc học dấu vân tay dùng để mở khóa màn hình điện thoại di động hàng ngày', 'Danh sách toàn bộ các phần mềm và trò chơi đã từng được cài đặt trên máy tính cá nhân', 1, 'Mọi bài đăng, bình luận, lượt thích hay thông tin chia sẻ trên mạng đều tạo thành dấu chân số và có thể tồn tại lâu dài.', 'Mỗi hoạt động của bạn trên Internet đều để lại dấu vết dữ liệu.'),
('privacy', 'thcs', 'Hiểu', 'Khi cài đặt một ứng dụng đèn pin trên điện thoại, vì sao em cần cân nhắc nếu ứng dụng đó yêu cầu quyền truy cập Danh bạ, Tin nhắn và Vị trí?', 'Vì các quyền đó không phục vụ đèn pin, dễ dẫn đến thu thập trái phép dữ liệu cá nhân', 'Vì cấp nhiều quyền cùng lúc khiến đèn flash điện thoại sáng yếu đi', 'Vì hệ điều hành điện thoại chỉ cho phép mỗi ứng dụng nhận tối đa một quyền truy cập duy nhất', 'Vì ứng dụng đèn pin cần đọc danh bạ mới có thể bật đèn sáng được', 0, 'Chỉ nên cấp những quyền thực sự cần thiết cho chức năng của ứng dụng để hạn chế việc bị thu thập dữ liệu cá nhân quá mức.', 'Hãy đối chiếu quyền ứng dụng đòi hỏi với chức năng thật sự của nó.'),
('privacy', 'thcs', 'Vận dụng', 'Lớp 8A vừa chụp ảnh tập thể có cả các bạn không thích xuất hiện trên mạng xã hội. Trước khi đăng ảnh lên trang cá nhân ở chế độ công khai, Dũng nên làm gì?', 'Đăng công khai ngay trên trang cá nhân vì ảnh tập thể chụp đẹp và có mặt mình trong khung hình', 'Hỏi ý kiến các bạn, đặt quyền riêng tư phù hợp và không gắn thẻ khi chưa được đồng ý', 'Cắt bớt khung hình chỉ giữ lại nhóm bạn thân rồi đăng công khai kèm đầy đủ tên trường và địa chỉ', 'Chia sẻ ảnh lên các hội nhóm học sinh công cộng để thu hút thêm thật nhiều lượt thích và bình luận', 1, 'Bảo vệ quyền riêng tư trong môi trường số không chỉ là bảo vệ bản thân mà còn tôn trọng quyền riêng tư và hình ảnh của người khác.', 'Cần tôn trọng sự đồng ý và quyền riêng tư hình ảnh của các bạn trong ảnh.'),
('netiquette', 'thcs', 'Biết', 'Nghi thức số (digital etiquette) là gì?', 'Kỹ năng tháo lắp và vệ sinh linh kiện phần cứng của máy tính', 'Tập hợp quy tắc, chuẩn mực và hành vi ứng xử phù hợp trên môi trường số', 'Quy trình thiết kế bố cục màu sắc và giao diện website trực quan cho người dùng cuối', 'Các bước cấu hình bộ phát mạng không dây Wi-Fi ổn định trong phạm vi gia đình và lớp học', 1, 'Nghi thức số bao gồm các chuẩn mực ứng xử văn minh, tôn trọng người khác khi giao tiếp qua Internet, mạng xã hội, email và nền tảng trực tuyến.', 'Đây là bộ chuẩn mực giao tiếp văn minh trên môi trường mạng.'),
('netiquette', 'thcs', 'Biết', 'Trước khi chia sẻ một tin tức gây sốc trên mạng xã hội, hành động nào sau đây thể hiện trách nhiệm của công dân số?', 'Chia sẻ ngay lập tức lên trang cá nhân để trở thành người cập nhật thông tin sớm nhất', 'Kiểm chứng độ tin cậy của thông tin qua báo chí hoặc cơ quan chính thống', 'Viết thêm bình luận giật gân, phóng đại nội dung nhằm thu hút thật nhiều người tương tác', 'Gắn thẻ thật nhiều bạn bè vào phần bình luận bài viết dù chưa xác định rõ đúng hay sai', 1, 'Kiểm tra tính xác thực của thông tin trước khi chia sẻ giúp ngăn chặn tin giả và tránh gây hoang mang cho cộng đồng.', 'Luôn kiểm chứng thông tin từ nguồn chính thống trước khi chia sẻ.'),
('netiquette', 'thcs', 'Hiểu', 'Vì sao trong giao tiếp trực tuyến cần chú ý đến sự đa dạng về văn hóa và thế hệ?', 'Vì tiếng lóng hay biểu tượng có thể bị hiểu nhầm, gây thiếu tôn trọng với đối tượng khác', 'Vì mỗi thế hệ sử dụng một hạ tầng đường truyền Internet riêng biệt', 'Vì người lớn tuổi tại các gia đình hoàn toàn không sử dụng điện thoại thông minh hay mạng xã hội', 'Vì quy tắc giao tiếp văn minh trên mạng chỉ áp dụng cho học sinh', 0, 'Nhận thức sự đa dạng văn hóa và thế hệ giúp điều chỉnh ngôn từ, phong cách giao tiếp phù hợp, tránh xung đột không đáng có.', 'Cách dùng từ ngữ hay biểu tượng cảm xúc có thể mang nghĩa khác nhau tùy đối tượng.'),
('netiquette', 'thcs', 'Vận dụng', 'Trong nhóm chat của lớp, một vài bạn bắt đầu gửi ảnh chế và bình luận chế giễu bạn K. vì bạn trả lời sai trên lớp. Là thành viên trong nhóm, em nên ứng xử thế nào?', 'Thả biểu tượng cười theo các bình luận trêu chọc để hòa đồng với nhóm lớp', 'Chụp ảnh màn hình gửi sang các nhóm lớp khác để cùng bàn tán thêm', 'Không hùa theo, nhắc giữ tôn trọng, động viên bạn K. và báo giáo viên nếu tình trạng tiếp diễn', 'Lặng lẽ bấm rời khỏi nhóm chat chung của lớp và không trao đổi thêm', 2, 'Không cổ vũ bắt nạt trên mạng, biết bảo vệ bạn bè và tìm sự hỗ trợ từ thầy cô là cách ứng xử văn minh và có trách nhiệm.', 'Đứng về phía lẽ phải, bảo vệ bạn và báo thầy cô nếu tình trạng kéo dài.'),
('copyright', 'thcs', 'Biết', 'Ký hiệu © đi kèm tên tác giả và năm xuất bản trên một tài liệu số biểu thị điều gì?', 'Tài liệu được phép tự do sao chép, chỉnh sửa và sử dụng cho mục đích kinh doanh', 'Tài liệu đang được pháp luật bảo hộ quyền tác giả (Copyright)', 'Tài liệu đã hết thời hạn sử dụng và sắp bị xóa khỏi hệ thống', 'Tài liệu kỹ thuật chỉ tương thích riêng với máy tính chạy hệ điều hành Windows', 1, 'Ký hiệu © (Copyright) cho biết tác phẩm được bảo hộ quyền tác giả; việc sao chép, chỉnh sửa hay phân phối cần tuân theo quy định bản quyền.', 'Ký hiệu © là viết tắt của Copyright (bản quyền).'),
('copyright', 'thcs', 'Biết', 'Khi trích dẫn một đoạn số liệu từ trang web vào bài báo cáo môn Khoa học tự nhiên, cách làm nào là đúng?', 'Sao chép nguyên văn toàn bộ số liệu vào báo cáo mà không ghi nguồn', 'Đặt ngoặc kép (hoặc diễn đạt lại) và ghi rõ tác giả/tổ chức, tiêu đề, đường dẫn nguồn', 'Chỉnh sửa lại vài từ ngữ diễn đạt rồi ghi tên mình là tác giả trực tiếp nghiên cứu số liệu đó', 'Đưa số liệu vào báo cáo rồi chỉ ghi dòng chú thích chung là "Nguồn: Google"', 1, 'Trích dẫn cụ thể tên tác giả/tổ chức và nguồn gốc tài liệu vừa đảm bảo tính khoa học, vừa tuân thủ quy tắc tôn trọng bản quyền.', 'Trích dẫn đúng cần nêu rõ tác giả/tổ chức, tiêu đề và đường dẫn nguồn.'),
('copyright', 'thcs', 'Hiểu', 'Điểm khác biệt cơ bản giữa việc dùng hình ảnh có giấy phép Creative Commons (CC) và hình ảnh giữ toàn bộ bản quyền (All Rights Reserved) là gì?', 'Ảnh CC cho phép dùng lại theo điều kiện tác giả công bố mà không cần xin phép từng lần', 'Ảnh gắn giấy phép CC luôn có độ phân giải thấp và chất lượng mờ hơn ảnh All Rights Reserved', 'Ảnh All Rights Reserved vẫn được dùng tự do trên mạng miễn là người dùng không in ra bản giấy', 'Ảnh gắn giấy phép CC là ảnh không có tác giả xác định nên không bao giờ cần phải ghi chú nguồn', 0, 'Giấy phép Creative Commons giúp tác giả chia sẻ tác phẩm linh hoạt hơn, nhưng người dùng vẫn phải tuân thủ đúng điều kiện đi kèm (ví dụ CC BY yêu cầu ghi công).', 'Creative Commons là hệ thống giấy phép chia sẻ mở kèm điều kiện rõ ràng.'),
('copyright', 'thcs', 'Vận dụng', 'Nhóm của An tìm thấy một bộ ảnh minh họa đẹp gắn giấy phép CC BY-NC (Ghi công – Phi thương mại). Nhóm có thể sử dụng bộ ảnh này trong trường hợp nào dưới đây?', 'In hình ảnh lên áo thun bán gây quỹ mà không ghi tên tác giả', 'Chèn vào bài thuyết trình học tập (phi thương mại) và ghi rõ tên tác giả, nguồn ảnh', 'Dùng làm hình ảnh quảng cáo trực tuyến cho gian hàng bán đồ ăn vặt và dụng cụ học tập của lớp', 'Chỉnh sửa lại màu sắc hình ảnh rồi đăng ký bản quyền độc quyền dưới tên đại diện của nhóm mình', 1, 'Giấy phép CC BY-NC cho phép sử dụng cho mục đích phi thương mại (như học tập) với điều kiện phải ghi công tác giả.', 'BY = ghi công tác giả, NC = không dùng cho mục đích thương mại.'),
('password', 'thpt', 'Biết', 'Công cụ nào sau đây được khuyến nghị để tạo và lưu trữ an toàn nhiều mật khẩu mạnh, khác nhau cho hàng chục tài khoản trực tuyến?', 'Lưu toàn bộ mật khẩu vào một tệp văn bản thuần (Notepad) đặt ngay ngoài màn hình chính', 'Trình quản lý mật khẩu (Password Manager) uy tín có cơ chế mã hóa', 'Gửi danh sách toàn bộ tên đăng nhập và mật khẩu vào hộp thoại chat cá nhân để tiện tra cứu', 'Ghi chú đầy đủ mật khẩu vào mục bài viết hoặc phần lưu trữ công khai trên mạng xã hội', 1, 'Trình quản lý mật khẩu giúp tạo mật khẩu ngẫu nhiên có độ phức tạp cao và lưu trữ trong kho mã hóa an toàn.', 'Chọn công cụ chuyên dụng có mã hóa để quản lý mật khẩu.'),
('password', 'thpt', 'Biết', 'Khi bắt buộc phải sử dụng mạng Wi-Fi công cộng (ở quán cà phê, sân bay), biện pháp nào giúp giảm thiểu rủi ro bị nghe lén dữ liệu?', 'Truy cập trang web dùng giao thức HTTP không chứng chỉ để tải nhanh hơn', 'Tránh giao dịch tài chính, ưu tiên HTTPS hoặc dùng mạng riêng ảo (VPN) tin cậy', 'Tắt tạm thời tường lửa bảo vệ trên máy tính xách tay để kết nối mạng công cộng ổn định hơn', 'Bật chế độ chia sẻ tệp công cộng (Public File Sharing) nhằm thuận tiện trao đổi tài liệu nhanh', 1, 'Mạng Wi-Fi công cộng dễ bị tấn công trung gian (Man-in-the-Middle); cần dùng kết nối mã hóa (HTTPS/VPN) và tránh thao tác nhạy cảm.', 'Ưu tiên mã hóa đường truyền (HTTPS/VPN) và tránh giao dịch nhạy cảm.'),
('password', 'thpt', 'Hiểu', 'Vì sao xác thực hai yếu tố bằng ứng dụng xác thực (Authenticator App) hoặc khóa bảo mật vật lý (Security Key) thường được đánh giá an toàn hơn mã OTP gửi qua SMS?', 'Vì OTP qua SMS dễ bị đánh cắp do hoán đổi SIM (SIM swapping) hoặc mã độc đọc tin nhắn', 'Vì nhà mạng viễn thông thường làm chậm tin nhắn mã OTP hơn một giờ', 'Vì khi cài đặt ứng dụng xác thực thì người dùng sẽ không còn phải nhập mật khẩu khi đăng nhập nữa', 'Vì mã OTP qua SMS chỉ nhận được khi điện thoại đang kết nối mạng Wi-Fi', 0, 'Ứng dụng tạo mã TOTP hoặc khóa bảo mật gắn trực tiếp với thiết bị, loại bỏ nguy cơ bị chiếm đoạt số điện thoại qua nhà mạng.', 'SMS dễ gặp rủi ro liên quan đến SIM swapping và mã độc đọc tin nhắn.'),
('password', 'thpt', 'Vận dụng', 'Bạn Minh kiểm tra trên một trang web cảnh báo rò rỉ dữ liệu uy tín và phát hiện địa chỉ email học tập của mình nằm trong danh sách bị lộ từ một diễn đàn cũ cách đây 2 năm. Minh cần xử lý như thế nào để bảo vệ toàn diện hệ thống tài khoản của mình?', 'Không cần thao tác gì thêm vì sự cố lộ dữ liệu đã xảy ra từ 2 năm trước', 'Chỉ đổi mật khẩu riêng của diễn đàn cũ đó và giữ nguyên các dịch vụ khác', 'Đổi mật khẩu mạnh duy nhất cho mọi tài khoản từng dùng chung mật khẩu cũ, bật 2FA và rà soát đăng nhập', 'Xóa lịch sử duyệt web cùng bộ nhớ đệm cookie trên trình duyệt là đủ an toàn', 2, 'Kẻ tấn công thường dùng dữ liệu rò rỉ cũ để thử đăng nhập tự động (Credential Stuffing) vào các dịch vụ khác; cần đổi toàn bộ mật khẩu trùng lặp và bật 2FA.', 'Đề phòng tấn công Credential Stuffing vào mọi tài khoản từng dùng chung mật khẩu.'),
('scam', 'thpt', 'Biết', 'Thủ đoạn sử dụng trí tuệ nhân tạo (AI) để giả mạo khuôn mặt và giọng nói của người thân nhằm gọi video vay tiền được gọi là gì?', 'Lừa đảo bằng Deepfake', 'Tối ưu hóa tìm kiếm (SEO)', 'Điện toán đám mây (Cloud)', 'Học máy có giám sát (ML)', 0, 'Kẻ xấu dùng công nghệ Deepfake tạo video/âm thanh giả giống người thật, thường kéo dài vài giây rồi viện cớ mạng yếu để ép nạn nhân chuyển tiền gấp.', 'Thuật ngữ chỉ công nghệ AI ghép khuôn mặt và giọng nói giả.'),
('scam', 'thpt', 'Biết', 'Trong kịch bản lừa đảo "việc nhẹ lương cao – cộng tác viên chốt đơn trực tuyến", dấu hiệu nhận diện rõ nhất là gì?', 'Yêu cầu ứng viên nộp đầy đủ hồ sơ năng lực, kết quả học tập và thư giới thiệu minh bạch', 'Hứa hoa hồng cao bất thường và ép nạp tiền trước để "làm nhiệm vụ" hoặc "mở khóa đơn"', 'Phỏng vấn trực tiếp tại trụ sở doanh nghiệp có mã số thuế rõ ràng', 'Ký hợp đồng lao động và thanh toán tiền công đúng quy định pháp luật', 1, 'Không có công việc hợp pháp nào yêu cầu người lao động phải tự chuyển tiền ứng trước ngày càng lớn để nhận lại hoa hồng.', 'Bắt buộc nạp tiền trước để nhận hoa hồng cao là dấu hiệu lừa đảo điển hình.'),
('scam', 'thpt', 'Hiểu', 'Vì sao ngay cả khi một trang web có biểu tượng ổ khóa HTTPS, người dùng vẫn không thể mặc định 100% rằng trang web đó không phải là trang lừa đảo?', 'Vì HTTPS chỉ mã hóa đường truyền; kẻ xấu vẫn đăng ký được chứng chỉ cho tên miền giả', 'Vì biểu tượng ổ khóa trên thanh địa chỉ chỉ là hình trang trí mặc định', 'Vì giao thức bảo mật HTTPS chỉ có tác dụng xác thực trên máy tính bàn chứ không chạy trên điện thoại', 'Vì tất cả các trang web lừa đảo trên Internet đều bị trình duyệt chặn không cho cấp chứng chỉ HTTPS', 0, 'HTTPS bảo vệ dữ liệu trên đường truyền chứ không xác nhận chủ sở hữu trang web là đáng tin cậy; cần kiểm tra kỹ tên miền chính xác và nguồn gốc trang.', 'HTTPS chỉ đảm bảo mã hóa kết nối, không đồng nghĩa trang web là chính chủ.'),
('scam', 'thpt', 'Vận dụng', 'Một số điện thoại lạ gọi cho học sinh lớp 11 tự xưng là cán bộ công an, thông báo em liên quan đến vụ án rửa tiền, yêu cầu cài một ứng dụng qua tệp .apk gửi trên Zalo để "xác minh trực tuyến" và dặn không được nói với gia đình. Cách xử lý đúng nhất là gì?', 'Tải và cài đặt ngay tệp ứng dụng .apk theo hướng dẫn qua Zalo để nhanh chóng chứng minh mình vô tội', 'Cung cấp số CCCD và tài khoản ngân hàng của bố mẹ để họ đối chiếu nhanh', 'Ngắt cuộc gọi ngay, tuyệt đối không cài tệp .apk, báo gia đình và xác minh qua công an địa phương', 'Chuyển một khoản tiền nhỏ vào tài khoản họ chỉ định để tạm giữ xác minh', 2, 'Cơ quan công an không làm việc, không yêu cầu cài ứng dụng .apk lạ hay chuyển tiền qua điện thoại. Cài tệp .apk giả mạo sẽ khiến kẻ xấu chiếm quyền điều khiển toàn bộ điện thoại.', 'Tuyệt đối không cài file .apk lạ và không làm theo yêu cầu giữ bí mật với gia đình.'),
('privacy', 'thpt', 'Biết', 'Khi quản lý nhiều danh tính số, nguyên tắc tách biệt danh tính được hiểu là gì?', 'Tạo lập hàng trăm tài khoản ảo để bình luận tranh cãi trên các diễn đàn', 'Tách bạch rõ tài khoản học tập/chuyên nghiệp với tài khoản giải trí và kiểm soát quyền hiển thị', 'Công khai toàn bộ thông tin cá nhân giống hệt nhau trên mọi nền tảng số', 'Tuyệt đối không bao giờ khai báo tên thật trên cổng dịch vụ công trực tuyến', 1, 'Quản lý danh tính số hiệu quả giúp xây dựng danh tiếng trực tuyến tích cực cho học tập/nghề nghiệp và hạn chế lộ lọt thông tin riêng tư.', 'Tách bạch mục đích sử dụng và mức độ công khai của từng tài khoản.'),
('privacy', 'thpt', 'Biết', 'Loại dữ liệu nào sau đây tiềm ẩn rủi ro cao nếu người dùng nhập trực tiếp vào các công cụ AI tạo sinh (Gen AI) công cộng?', 'Đề cương ôn tập kiến thức phổ thông đã được công bố rộng rãi', 'Số CCCD, hồ sơ bệnh án, mật khẩu, dữ liệu mật hoặc thông tin riêng tư của người khác', 'Một đoạn văn nghị luận do chính bản thân tự viết để nhờ công cụ kiểm tra và sửa lỗi chính tả', 'Đề bài và câu hỏi tham khảo về phương pháp chứng minh một bài toán hình học không gian cơ bản', 1, 'Dữ liệu nhập vào công cụ AI công cộng có thể được lưu trữ hoặc dùng để huấn luyện mô hình, nên cần bảo vệ dữ liệu cá nhân khi sử dụng AI.', 'Không đưa thông tin định danh nhạy cảm hoặc dữ liệu mật lên AI công cộng.'),
('privacy', 'thpt', 'Hiểu', 'Khi đọc Chính sách Quyền riêng tư của một ứng dụng mới, điều khoản nào sau đây đáng lo ngại nhất đối với quyền riêng tư của người dùng?', 'Cam kết áp dụng chuẩn mã hóa mạnh đối với toàn bộ dữ liệu người dùng trong quá trình truyền tải', 'Cho phép người dùng chủ động xem, tải xuất và yêu cầu xóa vĩnh viễn dữ liệu cá nhân bất cứ lúc nào', 'Thu thập vị trí nền liên tục và bán/chia sẻ cho bên thứ ba không rõ ràng mà không cho từ chối', 'Thông báo minh bạch mục đích thu thập địa chỉ email cá nhân chỉ để gửi các cảnh báo bảo mật tài khoản', 2, 'Việc thu thập dữ liệu quá mức cần thiết và chia sẻ cho bên thứ ba mà không cho người dùng quyền kiểm soát là dấu hiệu rủi ro lớn về quyền riêng tư.', 'Chú ý điều khoản thu thập dữ liệu nền liên tục và chia sẻ không kiểm soát.'),
('privacy', 'thpt', 'Vận dụng', 'Trước kỳ tuyển sinh đại học và nộp hồ sơ học bổng, Vy muốn rà soát lại danh tiếng trực tuyến của mình. Hành động nào sau đây mang lại hiệu quả thực tế nhất?', 'Xóa sạch toàn bộ ứng dụng mạng xã hội khỏi điện thoại cá nhân nhưng không kiểm tra lại các bài đăng cũ', 'Tìm tên/email mình trên mạng, rà soát quyền riêng tư, ẩn bài cũ chưa phù hợp và gỡ quyền app thừa', 'Đổi ảnh đại diện sang màu đen và tắt bình luận công khai trong một ngày', 'Tạo thêm một tài khoản mới nhưng vẫn để nguyên thông tin nhạy cảm ở tài khoản cũ', 1, 'Chủ động kiểm toán dấu chân số, thu hồi quyền ứng dụng thừa và kiểm soát nội dung công khai là cách quản lý danh tính số bền vững.', 'Kiểm toán toàn diện dấu chân số: tìm tên mình, rà bài cũ và thu hồi quyền app thừa.'),
('netiquette', 'thpt', 'Biết', 'Hành vi tự ý thu thập và đăng tải công khai thông tin cá nhân (địa chỉ nhà, số điện thoại, nơi học tập) của người khác lên mạng nhằm kích động công kích gọi là gì?', 'Doxxing (tiết lộ thông tin cá nhân ác ý)', 'Crowdsourcing (huy động nguồn lực cộng đồng)', 'Brainstorming (kỹ thuật động não tập thể)', 'Fact-checking (kiểm chứng độ xác thực tin)', 0, 'Doxxing là hành vi xâm phạm nghiêm trọng quyền riêng tư, đe dọa an toàn thể chất lẫn tinh thần của nạn nhân và có thể vi phạm pháp luật.', 'Thuật ngữ chỉ hành vi tung thông tin cá nhân người khác lên mạng để công kích.'),
('netiquette', 'thpt', 'Biết', 'An sinh số (Digital Wellbeing) tập trung vào nội dung nào?', 'Chỉ quan tâm tối ưu tốc độ đường truyền Internet và phần cứng', 'Đánh giá tác động của công nghệ số đến sức khỏe thể chất, tinh thần và cảm xúc', 'Khuyến khích người dùng kết nối và vận hành đồng thời càng nhiều thiết bị số càng tốt', 'Bộ tiêu chuẩn kỹ thuật chỉ áp dụng riêng cho kỹ sư làm việc trong ngành công nghệ thông tin', 1, 'An sinh số hướng tới việc cân bằng thời gian sử dụng thiết bị, bảo vệ sức khỏe thể chất, tinh thần và cảm xúc trong môi trường số.', 'Digital Wellbeing hướng đến sức khỏe thể chất và tinh thần khi dùng công nghệ.'),
('netiquette', 'thpt', 'Hiểu', 'Khi tham gia tranh luận về một vấn đề xã hội trên diễn đàn trực tuyến, cách tiếp cận nào thể hiện chuẩn mực ứng xử văn minh và tư duy phản biện?', 'Trực tiếp công kích cá nhân và mỉa mai trình độ hiểu biết của những người đưa ra ý kiến trái chiều', 'Phân tích luận điểm bằng dẫn chứng tin cậy, tôn trọng khác biệt và tránh ngôn từ thù địch', 'Kêu gọi bạn bè đồng loạt gửi báo cáo (report) nhằm khóa tài khoản của người không cùng quan điểm', 'Dùng tài khoản ẩn danh bình luận nặng nề rồi lập tức chặn đối phương', 1, 'Tranh luận văn minh trên không gian mạng dựa trên lập luận, bằng chứng xác thực và sự tôn trọng nhân phẩm của mọi cá nhân.', 'Tranh luận vào luận điểm và dẫn chứng, không công kích cá nhân.'),
('netiquette', 'thpt', 'Vận dụng', 'Một video cắt ghép không rõ ngữ cảnh về một sự việc xảy ra tại trường học đang lan truyền nhanh trên mạng xã hội kèm nhiều bình luận quy chụp gay gắt. Là học sinh THPT, em nên làm gì?', 'Chia sẻ ngay đoạn video kèm dòng trạng thái bày tỏ bức xúc cho mọi người biết', 'Bình luận nêu rõ họ tên và lớp của học sinh trong video cho cộng đồng dễ tìm', 'Không chia sẻ tin chưa kiểm chứng, báo cáo nếu xâm phạm danh dự/riêng tư và chờ thông tin từ trường', 'Tải đoạn video cắt ghép về đăng lại trên kênh cá nhân nhằm tăng thêm lượt xem', 2, 'Từ chối tiếp tay cho thông tin chưa kiểm chứng và bảo vệ danh dự, quyền riêng tư của người liên quan thể hiện bản lĩnh công dân số có trách nhiệm.', 'Không lan truyền tin chưa kiểm chứng và tôn trọng quyền riêng tư của người trong video.'),
('copyright', 'thpt', 'Biết', 'Giấy phép CC BY-SA (Creative Commons Attribution-ShareAlike) yêu cầu người sử dụng lại tác phẩm phải tuân thủ hai điều kiện nào?', 'Thanh toán đầy đủ phí bản quyền cho tác giả và tuyệt đối không được phép chỉnh sửa tác phẩm', 'Ghi công tác giả gốc (BY) và chia sẻ tác phẩm phái sinh theo cùng giấy phép (SA)', 'Chỉ được phép sử dụng tác phẩm trong tối đa 30 ngày và không được đăng tải lại lên Internet', 'Chỉ cần ghi chú tên tác giả gốc, sau đó được quyền đăng ký bản quyền độc quyền cho bản sửa đổi', 1, 'BY (Attribution) yêu cầu ghi nguồn tác giả, còn SA (ShareAlike) yêu cầu mọi bản chỉnh sửa/tạo lập lại phải phát hành dưới giấy phép tương tự.', 'BY = Ghi công (Attribution), SA = Chia sẻ tương tự (ShareAlike).'),
('copyright', 'thpt', 'Biết', 'Khi sử dụng công cụ AI tạo sinh (như tạo văn bản, hình ảnh, mã nguồn) hỗ trợ cho một dự án học tập, việc nào sau đây là đúng về đạo đức và bản quyền số?', 'Khẳng định toàn bộ bài dự án là do bản thân tự nghiên cứu 100% dù phần lớn nội dung do AI tạo ra', 'Minh bạch mức độ dùng AI theo quy định, kiểm chứng thông tin và rà soát rủi ro bản quyền', 'Sao chép nguyên văn câu trả lời của AI vào báo cáo mà không cần đọc lại', 'Yêu cầu AI mô phỏng y hệt phong cách và tác phẩm có bản quyền của họa sĩ khác', 1, 'Sử dụng AI có trách nhiệm đòi hỏi tính minh bạch, tự kiểm chứng độ tin cậy và tôn trọng quyền sở hữu trí tuệ.', 'Dùng AI có trách nhiệm cần minh bạch, kiểm chứng và tôn trọng bản quyền.'),
('copyright', 'thpt', 'Hiểu', 'Vì sao việc dùng phần mềm bẻ khóa (crack) hoặc tải lậu tài liệu, phim ảnh trên các trang web vi phạm bản quyền vừa sai quy định pháp luật vừa tiềm ẩn rủi ro an toàn thông tin?', 'Vừa xâm phạm bản quyền, vừa dễ nhiễm mã độc đánh cắp dữ liệu hoặc ransomware từ tệp crack', 'Vì phần mềm bản quyền hiện nay đều miễn phí hoàn toàn nên không cần dùng crack', 'Vì các tệp phần mềm bẻ khóa và trang tải lậu chỉ chạy ổn định vào ban đêm', 'Vì các trang chia sẻ lậu thường chặn không cho máy tính lưu tệp về ổ cứng', 0, 'Tôn trọng bản quyền phần mềm (hoặc chọn phần mềm mã nguồn mở, bản giáo dục miễn phí hợp pháp) đồng thời bảo vệ thiết bị khỏi mã độc nguy hiểm.', 'File crack thường là con đường phát tán mã độc và ransomware.'),
('copyright', 'thpt', 'Vận dụng', 'Câu lạc bộ Truyền thông của trường THPT muốn sản xuất một video tuyên truyền an toàn mạng đăng lên YouTube công khai. Đội ngũ biên tập đã tìm được: (1) ảnh nền gắn nhãn CC0 (Public Domain), (2) đoạn nhạc gắn nhãn CC BY-ND (Ghi công – Không phái sinh), và (3) một đoạn video cắt từ phim chiếu rạp đang có bản quyền. Phương án xử lý nào là đúng quy định bản quyền nhất?', 'Sử dụng cả 3 tài nguyên miễn là chèn dòng chữ "Nguồn: Sưu tầm" ở cuối video', 'Dùng ảnh CC0; giữ nguyên nhạc CC BY-ND không biến dạng kèm ghi công; bỏ đoạn phim chưa xin phép', 'Chỉ cần tăng nhanh tốc độ phát và lật ngược khung hình đoạn phim chiếu rạp để tránh bị quét bản quyền', 'Xóa tên tác giả của bản nhạc CC BY-ND để phần giới thiệu cuối video gọn gàng hơn', 1, 'Tài nguyên CC0 được dùng tự do; giấy phép ND (NoDerivatives) không cho phép tạo tác phẩm phái sinh/chỉnh sửa; còn phim chiếu rạp có bản quyền không được tự ý trích dùng khi chưa có phép hoặc vượt quá giới hạn ngoại lệ hợp pháp.', 'Kiểm tra đúng điều kiện từng loại giấy phép: CC0 tự do, BY-ND không sửa đổi, phim bản quyền không tự ý trích.');

-- 9. Bảng Đề kiểm tra do giáo viên tạo (Biết – Hiểu – Vận dụng)
CREATE TABLE IF NOT EXISTS teacher_exams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  topic_slug VARCHAR(50) NOT NULL DEFAULT 'ALL',
  question_count INT NOT NULL DEFAULT 10,
  ratio_biet INT NOT NULL DEFAULT 30,
  ratio_hieu INT NOT NULL DEFAULT 30,
  ratio_vandung INT NOT NULL DEFAULT 40,
  duration_mins INT NOT NULL DEFAULT 20,
  question_ids_json TEXT,
  created_by VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Bảng Nhiệm vụ / Bài kiểm tra đã giao cho lớp
CREATE TABLE IF NOT EXISTS teacher_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  exam_id INT DEFAULT NULL,
  title VARCHAR(200) NOT NULL,
  topic_slug VARCHAR(50) NOT NULL DEFAULT 'ALL',
  class_name VARCHAR(60) NOT NULL DEFAULT 'Tất cả lớp',
  room_code VARCHAR(40) DEFAULT NULL,
  question_count INT NOT NULL DEFAULT 10,
  duration_mins INT NOT NULL DEFAULT 20,
  due_date VARCHAR(40) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_assign_code (code),
  INDEX idx_assign_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Bảng Nhật ký thao tác quản trị giáo viên (Audit Log)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_username VARCHAR(100) NOT NULL,
  action VARCHAR(120) NOT NULL,
  detail VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Bảng Điều khiển Khóa / Mở chủ đề & Hạn hoàn thành (Đồng bộ từ /admin sang /)
CREATE TABLE IF NOT EXISTS topic_controls (
  topic_slug VARCHAR(50) NOT NULL PRIMARY KEY,
  is_locked TINYINT(1) NOT NULL DEFAULT 0,
  deadline VARCHAR(40) NOT NULL DEFAULT '',
  updated_by VARCHAR(100) DEFAULT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tc_topic FOREIGN KEY (topic_slug) REFERENCES topics(slug) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO topic_controls (topic_slug, is_locked, deadline) VALUES
('password', 0, ''),
('scam', 0, ''),
('privacy', 0, ''),
('netiquette', 0, ''),
('copyright', 0, '');

-- 13. Bảng Tài liệu Dạy học & Học tập (Đồng bộ giữa Giáo viên và Học sinh)
CREATE TABLE IF NOT EXISTS teaching_materials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'giaon',
  school_level VARCHAR(20) NOT NULL DEFAULT 'ALL',
  topic_slug VARCHAR(50) NOT NULL DEFAULT 'ALL',
  url VARCHAR(1000) NOT NULL DEFAULT '',
  description TEXT NULL,
  visible_to_students TINYINT(1) NOT NULL DEFAULT 1,
  created_by VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO teaching_materials (title, type, school_level, topic_slug, url, description, visible_to_students, created_by)
SELECT 'Hướng dẫn tổ chức hoạt động dạy học (Tiết 45 phút - 3 cấp học)', 'giaon', 'ALL', 'ALL', 'docs/HUONG-DAN-DAY-HOC.md', 'Kịch bản tiết học 45 phút chi tiết cho Tiểu học, THCS, THPT, bộ câu hỏi thảo luận 5 chủ đề và mẫu phiếu đánh giá.', 1, 'system'
WHERE NOT EXISTS (SELECT 1 FROM teaching_materials WHERE url = 'docs/HUONG-DAN-DAY-HOC.md');

INSERT INTO teaching_materials (title, type, school_level, topic_slug, url, description, visible_to_students, created_by)
SELECT 'Cẩm nang Công dân số – An toàn trên không gian mạng (62 trang PDF)', 'khac', 'ALL', 'ALL', 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf', 'Tài liệu học tập đầy đủ 5 chủ đề an toàn mạng, tình huống minh họa, 5 nút xử lý sự cố và Tổng đài 111.', 1, 'system'
WHERE NOT EXISTS (SELECT 1 FROM teaching_materials WHERE url = 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf');

-- 14. Bảng Cấu hình Hệ thống (Chế độ mở bản đồ, thông tin tác giả Đồ án 2, bộ lọc từ khóa, mẫu Giấy khen 5 mức)
CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(80) NOT NULL PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
('unlock_mode', 'free'),
('site_title', 'Tỉnh Táo Online — Công Dân Số & An Toàn Mạng'),
('site_author', 'Nguyễn Thị Phương Thảo'),
('site_email', 'ntphuontthao@gmail.com'),
('site_phone', '081261****'),
('site_hotline', 'Tổng đài 111'),
('site_org', 'Đồ án 2 · Nền tảng Giáo dục Công dân số'),
('handbook_url', 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf'),
('handbook_note', 'Cẩm nang Công dân số 62 trang — Phiên bản chính thức'),
('lesson_plan_url', 'docs/HUONG-DAN-DAY-HOC.md'),
('banned_keywords', 'hack nick,lừa đảo nạp thẻ,đồ ngu,cờ bạc,chửi bới,link bẩn'),
('google_client_id', ''),
('teacher_email_whitelist', '');

-- 15. Bảng Kiểm duyệt Cộng đồng (Mạng xã hội giả lập & Góc Sáng tạo)
CREATE TABLE IF NOT EXISTS community_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  source ENUM('social', 'studio') NOT NULL DEFAULT 'social',
  author_alias VARCHAR(80) NOT NULL DEFAULT 'Công dân số ẩn danh',
  class_name VARCHAR(30) NOT NULL DEFAULT '',
  topic_slug VARCHAR(50) NOT NULL DEFAULT 'netiquette',
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  status ENUM('pending', 'approved', 'hidden') NOT NULL DEFAULT 'pending',
  flagged_keywords VARCHAR(255) NOT NULL DEFAULT '',
  likes_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO community_posts (source, author_alias, class_name, topic_slug, title, content, status, likes_count)
SELECT 'social', 'CáoBạc8B', '8B', 'scam', 'Cảnh giác tin nhắn mượn tiền từ tài khoản bị hack', 'Hôm qua có người nhắn mượn tiền qua Facebook bạn thân, mình gọi điện xác minh trực tiếp thì hóa ra tài khoản bạn bị chiếm quyền. Mọi người nhớ kiểm chứng nhé!', 'approved', 18
WHERE NOT EXISTS (SELECT 1 FROM community_posts WHERE title = 'Cảnh giác tin nhắn mượn tiền từ tài khoản bị hack');

INSERT INTO community_posts (source, author_alias, class_name, topic_slug, title, content, status, likes_count)
SELECT 'studio', 'ThỏNgọc5A', '5A', 'password', 'Poster thông điệp: Mật khẩu mạnh như pháo đài', 'Mật khẩu của em gồm chữ hoa, chữ thường, số và ký tự đặc biệt — không dùng ngày sinh và không chia sẻ cho người lạ!', 'pending', 7
WHERE NOT EXISTS (SELECT 1 FROM community_posts WHERE title = 'Poster thông điệp: Mật khẩu mạnh như pháo đài');

INSERT INTO community_posts (source, author_alias, class_name, topic_slug, title, content, status, likes_count)
SELECT 'social', 'RồngXanhCyber', '10A1', 'copyright', 'Chia sẻ cách ghi nguồn ảnh Creative Commons (CC BY)', 'Khi làm slide thuyết trình, chúng mình luôn ghi rõ tên tác giả + loại giấy phép CC BY để tôn trọng bản quyền số.', 'approved', 24
WHERE NOT EXISTS (SELECT 1 FROM community_posts WHERE title = 'Chia sẻ cách ghi nguồn ảnh Creative Commons (CC BY)');

-- 16. Bảng Phản hồi, Góp ý & Báo cáo vi phạm (Ẩn danh, không lưu PII)
CREATE TABLE IF NOT EXISTS feedback_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('violation', 'feedback', 'bug') NOT NULL DEFAULT 'feedback',
  sender_alias VARCHAR(80) NOT NULL DEFAULT 'Ẩn danh',
  target_ref VARCHAR(120) NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  status ENUM('new', 'in_progress', 'resolved') NOT NULL DEFAULT 'new',
  admin_note VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO feedback_reports (type, sender_alias, target_ref, content, status)
SELECT 'feedback', 'MeoConSố10', 'Vùng 2: Chợ Tin Giả', 'Tình huống Deepfake rất thực tế và dễ hiểu! Em mong có thêm nhiều câu hỏi về lừa đảo qua mã QR.', 'new'
WHERE NOT EXISTS (SELECT 1 FROM feedback_reports WHERE target_ref = 'Vùng 2: Chợ Tin Giả');

INSERT INTO feedback_reports (type, sender_alias, target_ref, content, status)
SELECT 'violation', 'CáoXanh7A', 'Bài đăng cộng đồng #2', 'Báo cáo thử nghiệm kiểm duyệt nội dung và bộ lọc từ khóa trên Mạng xã hội giả lập.', 'new'
WHERE NOT EXISTS (SELECT 1 FROM feedback_reports WHERE target_ref = 'Bài đăng cộng đồng #2');

-- 17. Bảng Yêu cầu Tư vấn / Hỗ trợ Giáo viên & Phụ huynh từ Táo Bot 3D
CREATE TABLE IF NOT EXISTS chatbot_support_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  content TEXT NOT NULL,
  consent TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('new', 'contacted', 'resolved') NOT NULL DEFAULT 'new',
  role VARCHAR(24) DEFAULT 'teacher',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Migration cho database cũ đã tạo trước đó (chạy thủ công 1 lần nếu chưa có cột):
-- ALTER TABLE progress
--   ADD COLUMN hints_used INT NOT NULL DEFAULT 0,
--   ADD COLUMN wrong_by_situation TEXT NULL,
--   ADD COLUMN retries INT NOT NULL DEFAULT 0,
--   ADD COLUMN play_time INT NOT NULL DEFAULT 0;
