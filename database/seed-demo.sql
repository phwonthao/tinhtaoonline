-- ==========================================================
-- DỮ LIỆU MINH HỌA (TÙY CHỌN) CHO TỈNH TÁO ONLINE (tinhtaoonline)
-- Lưu ý: Chỉ import file này khi muốn thử nghiệm nhanh giao diện.
-- Không import khi triển khai chính thức với dữ liệu học sinh thật.
-- ==========================================================
USE tinhtaoonline;

-- Dữ liệu học sinh mẫu
INSERT INTO students (nickname, school_level, class_name, avatar, xp, badges) VALUES
('RồngXanhCyber', 'thpt', '10A1', '🐉', 200, '["Tân binh số","Chiến sĩ An toàn mạng","Đại sứ Công dân số"]'),
('MeoConSố10', 'thpt', '10A1', '🐱', 160, '["Tân binh số","Chiến sĩ An toàn mạng"]'),
('CáoBạc8B', 'thcs', '8B', '🦊', 120, '["Tân binh số","Học viên Năng động"]'),
('ThỏNgọc5A', 'tieuhoc', '5A', '🐰', 80, '["Tân binh số"]')
ON DUPLICATE KEY UPDATE xp = VALUES(xp);

INSERT INTO progress (student_id, topic_slug, best_score, correct_count, total_questions, completed) VALUES
(1, 'password', 40, 4, 4, 1),
(1, 'scam', 40, 4, 4, 1),
(1, 'privacy', 40, 4, 4, 1),
(1, 'netiquette', 40, 4, 4, 1),
(1, 'copyright', 40, 4, 4, 1),
(2, 'password', 40, 4, 4, 1),
(2, 'scam', 40, 4, 4, 1),
(2, 'privacy', 40, 4, 4, 1),
(2, 'netiquette', 40, 4, 4, 1),
(3, 'password', 40, 4, 4, 1),
(3, 'scam', 40, 4, 4, 1),
(3, 'privacy', 40, 4, 4, 1),
(4, 'password', 40, 4, 4, 1),
(4, 'scam', 40, 4, 4, 1)
ON DUPLICATE KEY UPDATE best_score = VALUES(best_score);


-- 6. Bảng Lớp học (Tạo lớp và cấp giấy khen danh hiệu)

INSERT INTO classes (mode, school_name, class_name, school_level, student_count, teacher_alias, role_title, topic_choice, question_count, duration_mins, invite_code) VALUES
('teacher', 'Trường THPT Digital Hero', '10A1', 'thpt', 42, 'Cô Minh Anh', 'Giáo viên chủ nhiệm', 'Tổng hợp – tất cả chủ đề', 10, 45, 'DH-10A1-2026'),
('teacher', 'Trường THCS Kết Nối', '8B', 'thcs', 38, 'Thầy Hoàng Nam', 'Giáo viên bộ môn', 'Lừa đảo trực tuyến', 10, 35, 'DH-8B-2026'),
('teacher', 'Trường Tiểu học Vĩnh Trường', '4A', 'tieuhoc', 40, 'Cô Thu Hà', 'Giáo viên chủ nhiệm', 'Tổng hợp – tất cả chủ đề', 10, 35, 'DH-4A-2026')
ON DUPLICATE KEY UPDATE teacher_alias = VALUES(teacher_alias);
