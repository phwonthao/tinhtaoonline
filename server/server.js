const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();
const db = require('./database');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 16) {
  console.warn('⚠️ CẢNH BÁO: Chưa cấu hình JWT_SECRET hợp lệ trong .env. Hệ thống tạm dùng khóa ngẫu nhiên trong phiên chạy hiện tại.');
  JWT_SECRET = crypto.randomBytes(32).toString('hex');
}

app.use(helmet({ contentSecurityPolicy: false }));
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const DEFAULT_PROD_ORIGINS = [
  'https://tinhtaoonline.onrender.com',
  String(process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '')
].filter(Boolean);
const LAN_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/i;
app.set('trust proxy', 1);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // same-origin / curl / server-side
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (ALLOWED_ORIGINS.length) {
      return cb(null, ALLOWED_ORIGINS.includes(cleanOrigin));
    }
    return cb(null, DEFAULT_PROD_ORIGINS.includes(cleanOrigin) || LAN_ORIGIN_RE.test(cleanOrigin));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Route riêng biệt cho Trang Quản trị (/admin) và Cổng Đăng nhập Giáo viên (/giaovien)
app.get(['/admin', '/admin/'], (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin.html'));
});
app.get(['/giaovien', '/giaovien/'], (req, res) => {
  res.sendFile(path.join(__dirname, '../public/giaovien.html'));
});

app.use(express.static(path.join(__dirname, '../public')));

// Giới hạn tần suất gọi API chung
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.' }
});
app.use('/api/', apiLimiter);

// Giới hạn riêng cho đăng nhập giáo viên và học sinh
const teacherLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.' }
});

const studentLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Quá nhiều yêu cầu đăng nhập từ thiết bị này. Vui lòng thử lại sau.' }
});

const minigameLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn gửi điểm minigame quá nhanh. Vui lòng đợi ít phút rồi thử lại.' }
});

const communitySubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn gửi bài cộng đồng quá nhanh. Vui lòng đợi ít phút rồi thử lại.' }
});

const feedbackSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn gửi phản hồi quá nhanh. Vui lòng đợi ít phút rồi thử lại.' }
});

const gradeAnswerLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn thao tác trả lời/kiểm tra quá nhanh. Vui lòng đợi 1 phút rồi thử lại.' }
});

function isSafeUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s || s.length > 1000) return false;
  if (/[\u0000-\u001F\u007F]/.test(s)) return false;
  if (/^(javascript|data|vbscript|file):/i.test(s)) return false;
  if (/^https?:\/\/[^\s<>"]+$/i.test(s)) return true;
  // Cho phép đường dẫn nội bộ tương đối an toàn (docs/..., assets/..., /docs/..., /assets/...)
  if (/^\/?(docs|assets)\/[a-zA-Z0-9._/%-]+\.[a-zA-Z0-9]{1,8}(\?[^\s<>"]*)?$/i.test(s) && !s.includes('..')) {
    return true;
  }
  return false;
}

const COSMETIC_CATALOG = {
  crown: 30,
  cape: 45,
  glasses: 40,
  shield: 60,
  sparkle: 80
};

function toSafeInt(value, fallback, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

const VALID_LEVELS = ['tieuhoc', 'thcs', 'thpt'];
const VALID_CLASS_LEVELS = ['tieuhoc', 'thcs', 'thpt', 'sinhvien'];
const VALID_TOPICS = ['password', 'scam', 'privacy', 'netiquette', 'copyright'];
const VALID_DIFFS = ['Biết', 'Hiểu', 'Vận dụng'];

const REGION_BADGES = {
  password: 'Password Guardian',
  scam: 'Cyber Detective',
  privacy: 'Data Guardian',
  netiquette: 'Digital Citizen',
  copyright: 'Copyright Guardian'
};

function serverError(res, err, context = 'API') {
  console.error(`[${context}]`, err);
  return res.status(500).json({ error: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.' });
}

function computeRating(pct) {
  const n = Number(pct);
  if (!Number.isFinite(n)) return 'Chưa làm bài';
  if (n >= 90) return 'Xuất sắc';
  if (n >= 80) return 'Giỏi';
  if (n >= 65) return 'Khá';
  if (n >= 50) return 'Trung bình';
  return 'Kém';
}

function validateNickname(raw) {
  if (typeof raw !== 'string') {
    return { error: 'Biệt danh là bắt buộc.', warning: null, clean: '' };
  }
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (clean.length < 2 || clean.length > 20) {
    return { error: 'Biệt danh phải dài từ 2 đến 20 ký tự.', warning: null, clean };
  }
  if (/[<>"'&`]/.test(clean)) {
    return { error: 'Biệt danh không được chứa các ký tự đặc biệt < > " \' & `.', warning: null, clean };
  }
  if (!/^[\p{L}\p{N} _-]+$/u.test(clean)) {
    return { error: 'Biệt danh chỉ cho phép chữ cái (có dấu), số, khoảng trắng, gạch dưới (_) và gạch nối (-).', warning: null, clean };
  }
  if (/@/.test(clean)) {
    return { error: 'Không nhập email làm biệt danh!', warning: null, clean };
  }
  if (/\d{9,12}/.test(clean.replace(/\s+/g, ''))) {
    return { error: 'Không nhập số điện thoại hoặc CCCD!', warning: null, clean };
  }
  const words = clean.split(' ');
  if (words.length >= 3) {
    return { error: 'Không nhập họ tên đầy đủ; hãy dùng biệt danh ngắn gọn!', warning: null, clean };
  }

  let warning = null;
  if (words.length === 2 && /^\p{Lu}\p{Ll}+$/u.test(words[0]) && /^\p{Lu}\p{Ll}+$/u.test(words[1])) {
    warning = 'Biệt danh có dạng giống họ tên thật (ví dụ: Minh Anh). Em nên dùng biệt danh sáng tạo để bảo vệ quyền riêng tư!';
  }
  return { error: null, warning, clean };
}

// Bộ nhớ đệm ngắn (30 giây) kiểm tra trạng thái hoạt động thực tế của Giáo viên/Admin (thu hồi ngay khi bị khóa)
const teacherStatusCache = new Map();
const TEACHER_STATUS_TTL_MS = 30 * 1000;

function invalidateTeacherStatusCache(teacherId) {
  if (teacherId !== undefined && teacherId !== null) {
    teacherStatusCache.delete(Number(teacherId));
  }
}

async function getTeacherLiveStatus(teacherId) {
  const id = Number(teacherId);
  const now = Date.now();
  const cached = teacherStatusCache.get(id);
  if (cached && now - cached.ts < TEACHER_STATUS_TTL_MS) {
    return cached.row;
  }
  const [rows] = await db.query(
    'SELECT id, role, status, is_active FROM teachers WHERE id = ? LIMIT 1',
    [id]
  );
  const row = rows[0] || null;
  teacherStatusCache.set(id, { ts: now, row });
  return row;
}

async function requireTeacher(req, res, next) {
  const auth = req.headers.authorization || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị / giáo viên để thực hiện thao tác này.' });
  }
  let payload;
  try {
    payload = jwt.verify(match[1], JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.' });
  }
  if (!payload || !['teacher', 'admin'].includes(payload.role)) {
    return res.status(403).json({ error: 'Bạn không có quyền truy cập chức năng quản trị.' });
  }
  try {
    const live = await getTeacherLiveStatus(payload.sub);
    if (!live) {
      return res.status(401).json({ error: 'Tài khoản không còn tồn tại trong hệ thống.' });
    }
    if (live.is_active === 0 || live.status === 'locked' || live.status === 'pending') {
      return res.status(403).json({ error: 'Tài khoản đã bị khóa hoặc chưa được phê duyệt. Vui lòng liên hệ Quản trị viên.' });
    }
    const effectiveRole = live.role === 'admin' ? 'admin' : 'teacher';
    req.teacher = {
      id: live.id,
      username: payload.username,
      role: effectiveRole,
      full_name: payload.full_name || payload.username
    };
    return next();
  } catch (err) {
    return serverError(res, err, 'AUTH requireTeacher');
  }
}

function requireAdmin(req, res, next) {
  requireTeacher(req, res, () => {
    if (req.teacher.role !== 'admin') {
      return res.status(403).json({ error: 'Chức năng này chỉ dành cho Quản trị viên (Admin).' });
    }
    return next();
  });
}

function optionalTeacher(req) {
  const auth = req.headers.authorization || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const payload = jwt.verify(match[1], JWT_SECRET);
    if (payload && ['teacher', 'admin'].includes(payload.role)) {
      return { id: payload.sub, username: payload.username, role: payload.role };
    }
  } catch (_) {}
  return null;
}

function requireStudent(req, res, next) {
  const auth = req.headers.authorization || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Phiên đăng nhập học sinh không tồn tại. Vui lòng đăng nhập lại bằng biệt danh và mã lớp.' });
  }
  try {
    const payload = jwt.verify(match[1], JWT_SECRET);
    if (!payload || payload.role !== 'student' || !Number.isInteger(Number(payload.sub))) {
      return res.status(403).json({ error: 'Token không hợp lệ cho phiên học sinh.' });
    }
    req.student = {
      id: Number(payload.sub),
      school_level: payload.school_level,
      class_name: payload.class_name,
      nickname: payload.nickname
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Phiên học sinh đã hết hạn. Vui lòng đăng nhập lại.' });
  }
}

function computeBadges(xp, completedRegions) {
  const badges = ['Tân binh số'];
  if (xp >= 40) badges.push('Học viên Năng động');
  if (xp >= 120) badges.push('Chiến sĩ An toàn mạng');
  if (xp >= 250) badges.push('Hiệp sĩ Bảo mật');
  completedRegions.forEach(slug => {
    if (REGION_BADGES[slug] && !badges.includes(REGION_BADGES[slug])) {
      badges.push(REGION_BADGES[slug]);
    }
  });
  if (completedRegions.length >= 5 && !badges.includes('Đại sứ Công dân số')) {
    badges.push('Đại sứ Công dân số');
  }
  return badges;
}

function computeAchievements(missionsCount, completedRegionsCount, regionBadgesCount) {
  const ach = [];
  if (missionsCount >= 1) ach.push('Khởi hành Anh hùng (Hoàn thành 1 nhiệm vụ)');
  if (completedRegionsCount >= 1) ach.push('Nhà Thám hiểm Số (Chinh phục 1 vùng đất)');
  if (completedRegionsCount >= 5) ach.push('Huyền thoại Tỉnh Táo Online (Chinh phục 5 vùng đất)');
  if (regionBadgesCount >= 5) ach.push('Bộ sưu tập Huy hiệu Tối thượng (Đủ 5 huy hiệu vùng)');
  return ach;
}

function parseJsonArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  return [];
}

function validateQuestionBody(body) {
  const {
    topic_slug,
    school_level,
    difficulty,
    question_text,
    option_a,
    option_b,
    option_c,
    option_d,
    correct_index,
    explanation,
    hint
  } = body || {};

  if (!VALID_TOPICS.includes(topic_slug)) return { error: 'Chủ đề câu hỏi không hợp lệ.' };
  if (!VALID_LEVELS.includes(school_level)) return { error: 'Cấp học phải là tieuhoc, thcs hoặc thpt.' };
  const diff = VALID_DIFFS.includes(difficulty) ? difficulty : 'Biết';
  if (!question_text || String(question_text).trim().length < 5) return { error: 'Nội dung tình huống không được để trống.' };
  const optA = String(option_a || '').trim();
  const optB = String(option_b || '').trim();
  const optC = String(option_c || '').trim();
  const optD = String(option_d || '').trim();
  const isTieuHoc = school_level === 'tieuhoc';
  if (!optA || !optB || !optC) return { error: 'Vui lòng nhập đầy đủ ít nhất 3 phương án A, B, C.' };
  if (!isTieuHoc && !optD) return { error: 'Cấp THCS và THPT yêu cầu nhập đầy đủ 4 phương án A, B, C, D.' };
  const maxIdx = optD ? 3 : 2;
  const cIdx = Number(correct_index);
  if (!Number.isInteger(cIdx) || cIdx < 0 || cIdx > maxIdx) {
    return { error: optD ? 'Chỉ số đáp án đúng phải từ 0 đến 3.' : 'Câu hỏi 3 lựa chọn (để trống D) chỉ cho phép đáp án đúng A, B hoặc C (0–2).' };
  }
  if (!explanation || String(explanation).trim().length < 3) return { error: 'Vui lòng nhập giải thích đáp án.' };

  return {
    error: null,
    data: {
      topic_slug,
      school_level,
      difficulty: diff,
      question_text: String(question_text).trim(),
      option_a: optA,
      option_b: optB,
      option_c: optC,
      option_d: optD,
      correct_index: cIdx,
      explanation: String(explanation).trim(),
      hint: String(hint || '').trim()
    }
  };
}

// ============================================================
// ĐĂNG NHẬP QUẢN TRỊ & GIÁO VIÊN (JWT PHÂN QUYỀN ADMIN / TEACHER)
// ============================================================
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, db: 'connected', time: new Date().toISOString() });
  } catch (err) {
    console.error('[GET /api/health]', err.message);
    res.status(503).json({ ok: false, db: 'disconnected' });
  }
});

app.get('/api/stats/summary', async (req, res) => {
  try {
    const [[stu]] = await db.query('SELECT COUNT(*) AS total_students, COALESCE(SUM(xp), 0) AS total_xp FROM students');
    const [[cls]] = await db.query('SELECT COUNT(*) AS total_classes FROM classes WHERE is_open = 1');
    const [[qs]] = await db.query('SELECT COUNT(*) AS total_questions FROM questions');
    res.json({
      total_students: Number(stu?.total_students || 0),
      total_xp: Number(stu?.total_xp || 0),
      total_classes: Number(cls?.total_classes || 0),
      total_questions: Number(qs?.total_questions || 0)
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/stats/summary');
  }
});

app.post('/api/teacher/login', teacherLoginLimiter, async (req, res) => {
  try {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
    }

    const [rows] = await db.query(
      'SELECT id, username, password_hash, full_name, role, school_name, is_active, status FROM teachers WHERE username = ? LIMIT 1',
      [username]
    );
    if (!rows.length) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }

    const teacher = rows[0];
    if (teacher.status === 'pending') {
      return res.status(403).json({ error: 'Tài khoản Giáo viên này đang chờ Quản trị viên (Admin) phê duyệt. Vui lòng liên hệ Admin để kích hoạt.' });
    }
    if (teacher.is_active === 0 || teacher.status === 'locked') {
      return res.status(403).json({ error: 'Tài khoản này đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.' });
    }

    const ok = await bcrypt.compare(password, teacher.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }

    const role = teacher.role === 'admin' ? 'admin' : 'teacher';
    const fullName = teacher.full_name || teacher.username;
    const token = jwt.sign(
      { sub: teacher.id, username: teacher.username, role, full_name: fullName },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    await writeAuditLog(teacher.username, 'Đăng nhập hệ thống', `Vai trò: ${role}`);
    res.json({
      token,
      teacher: {
        id: teacher.id,
        username: teacher.username,
        full_name: fullName,
        role,
        school_name: teacher.school_name || ''
      }
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/login');
  }
});

// Đăng ký tài khoản Giáo viên mới — BẮT BUỘC ở trạng thái CHỜ ADMIN DUYỆT (status='pending', is_active=0)
// Chống học sinh giả danh giáo viên để xem đề, đáp án hoặc dữ liệu lớp học
app.post('/api/teacher/register', teacherLoginLimiter, async (req, res) => {
  try {
    const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = typeof req.body?.full_name === 'string' ? req.body.full_name.trim().slice(0, 120) : '';
    const schoolName = typeof req.body?.school_name === 'string' ? req.body.school_name.trim().slice(0, 160) : '';

    if (!/^[a-zA-Z0-9._@+-]{4,50}$/.test(username)) {
      return res.status(400).json({ error: 'Tên đăng nhập / Email công tác phải dài 4–50 ký tự (chữ, số, ., _, @, -).' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải dài tối thiểu 6 ký tự.' });
    }
    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Vui lòng nhập họ tên đầy đủ của giáo viên.' });
    }
    if (schoolName.length < 2) {
      return res.status(400).json({ error: 'Vui lòng nhập tên Trường / Đơn vị công tác để Admin đối chiếu.' });
    }

    const [exists] = await db.query('SELECT id FROM teachers WHERE username = ? LIMIT 1', [username]);
    if (exists.length) {
      return res.status(409).json({ error: 'Tên đăng nhập hoặc email này đã tồn tại trong hệ thống.' });
    }

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO teachers (username, password_hash, full_name, role, provider, status, school_name, is_active) VALUES (?, ?, ?, "teacher", "local", "pending", ?, 0)',
      [username, hash, fullName, schoolName]
    );
    await writeAuditLog(username, 'Đăng ký tài khoản GV (Chờ duyệt)', `${fullName} · ${schoolName}`);
    return res.status(201).json({
      ok: true,
      pending: true,
      message: 'Đã gửi hồ sơ đăng ký Giáo viên! Tài khoản đang ở trạng thái CHỜ ADMIN DUYỆT và chỉ có thể đăng nhập sau khi Quản trị viên xác minh kích hoạt.'
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/register');
  }
});

app.put('/api/teacher/change-password', requireTeacher, async (req, res) => {
  try {
    const currentPassword = String(req.body?.current_password || '');
    const newPassword = String(req.body?.new_password || '');
    if (!currentPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải dài tối thiểu 6 ký tự.' });
    }
    const [rows] = await db.query('SELECT id, password_hash FROM teachers WHERE id = ? LIMIT 1', [req.teacher.id]);
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
    const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!ok) return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng.' });
    const hash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE teachers SET password_hash = ? WHERE id = ?', [hash, req.teacher.id]);
    await writeAuditLog(req.teacher.username, 'Đổi mật khẩu cá nhân', 'Thành công');
    res.json({ ok: true, message: 'Đã đổi mật khẩu thành công!' });
  } catch (err) {
    return serverError(res, err, 'PUT /api/teacher/change-password');
  }
});


// ============================================================
// ĐĂNG KÝ / ĐĂNG NHẬP GIÁO VIÊN BẰNG TÀI KHOẢN GOOGLE (OAuth ID Token)
// ============================================================
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const TEACHER_EMAIL_WHITELIST = (process.env.TEACHER_EMAIL_WHITELIST || '')
  .split(',')
  .map(s => s.trim().toLowerCase())
  .filter(Boolean);

app.get('/api/config/google', async (req, res) => {
  try {
    let cid = GOOGLE_CLIENT_ID;
    try {
      const [[row]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'google_client_id' LIMIT 1");
      if (row && row.setting_value && row.setting_value.trim()) cid = row.setting_value.trim();
    } catch (_) {}
    res.json({ enabled: Boolean(cid), clientId: cid });
  } catch (_) {
    res.json({ enabled: Boolean(GOOGLE_CLIENT_ID), clientId: GOOGLE_CLIENT_ID });
  }
});

async function loadGoogleOAuthConfig() {
  let activeClientId = GOOGLE_CLIENT_ID;
  let activeWhitelist = [...TEACHER_EMAIL_WHITELIST];
  try {
    const [cfgRows] = await db.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('google_client_id', 'teacher_email_whitelist')"
    );
    (cfgRows || []).forEach(r => {
      if (r.setting_key === 'google_client_id' && r.setting_value.trim()) activeClientId = r.setting_value.trim();
      if (r.setting_key === 'teacher_email_whitelist' && r.setting_value.trim()) {
        activeWhitelist = r.setting_value.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      }
    });
  } catch (_) {}
  return { activeClientId, activeWhitelist };
}

async function verifyGoogleCredentialToken(credential) {
  const { activeClientId, activeWhitelist } = await loadGoogleOAuthConfig();
  if (!activeClientId) {
    return { status: 503, error: 'Máy chủ chưa cấu hình GOOGLE_CLIENT_ID (có thể thiết lập trong Trang Quản trị /admin).' };
  }
  const cleanCred = typeof credential === 'string' ? credential.trim() : '';
  if (!cleanCred) {
    return { status: 400, error: 'Thiếu mã xác thực Google (credential).' };
  }
  const verifyResp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(cleanCred)}`);
  const info = await verifyResp.json().catch(() => null);
  if (!verifyResp.ok || !info || !info.email) {
    return { status: 401, error: 'Token Google không hợp lệ hoặc đã hết hạn. Vui lòng chọn lại tài khoản Google.' };
  }
  if (info.aud !== activeClientId) {
    return { status: 401, error: 'Google Client ID không khớp với cấu hình máy chủ.' };
  }
  if (String(info.email_verified) !== 'true') {
    return { status: 401, error: 'Email Google chưa được xác minh.' };
  }
  const email = String(info.email).trim().toLowerCase();
  const displayName = String(info.name || email.split('@')[0]).trim();
  const picture = typeof info.picture === 'string' ? info.picture.trim() : '';
  return { ok: true, email, displayName, picture, username: email.slice(0, 50), activeWhitelist };
}

// Bước 1 Đăng ký GV bằng Google: xác thực token Google & trả thông tin email/tên gợi ý để GV điền hồ sơ
app.post('/api/teacher/google/preview', teacherLoginLimiter, async (req, res) => {
  try {
    const v = await verifyGoogleCredentialToken(req.body?.credential);
    if (!v.ok) return res.status(v.status || 401).json({ error: v.error });

    const [existing] = await db.query(
      'SELECT id, username, full_name, school_name, status, is_active FROM teachers WHERE username = ? LIMIT 1',
      [v.username]
    );
    const row = existing[0] || null;
    res.json({
      ok: true,
      email: v.email,
      suggested_name: row?.full_name || v.displayName,
      school_name: row?.school_name || '',
      picture: v.picture,
      exists: Boolean(row),
      status: row?.status || null,
      is_active: row ? row.is_active : null
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/google/preview');
  }
});

// Bước 2 Đăng ký GV bằng Google: lưu hồ sơ với đúng Họ tên Giáo viên & Trường công tác (Chờ Admin duyệt)
app.post('/api/teacher/register-google', teacherLoginLimiter, async (req, res) => {
  try {
    const v = await verifyGoogleCredentialToken(req.body?.credential);
    if (!v.ok) return res.status(v.status || 401).json({ error: v.error });

    const fullName = typeof req.body?.full_name === 'string' ? req.body.full_name.trim().slice(0, 120) : '';
    const schoolName = typeof req.body?.school_name === 'string' ? req.body.school_name.trim().slice(0, 160) : '';
    const optionalPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Vui lòng nhập họ và tên đầy đủ của giáo viên.' });
    }
    if (schoolName.length < 2) {
      return res.status(400).json({ error: 'Vui lòng nhập tên Trường / Đơn vị công tác để Admin đối chiếu.' });
    }
    if (optionalPassword && optionalPassword.length < 6) {
      return res.status(400).json({ error: 'Nếu đặt mật khẩu dự phòng, mật khẩu phải dài tối thiểu 6 ký tự.' });
    }

    const [existing] = await db.query(
      'SELECT id, status, is_active FROM teachers WHERE username = ? LIMIT 1',
      [v.username]
    );
    const passwordHash = await bcrypt.hash(optionalPassword || crypto.randomBytes(24).toString('hex'), 10);

    if (existing.length) {
      if (existing[0].status === 'active' && existing[0].is_active === 1) {
        return res.status(409).json({ error: 'Email Google này đã được phê duyệt và đang hoạt động. Thầy/cô vui lòng chuyển sang tab Đăng nhập.' });
      }
      if (existing[0].status === 'locked') {
        return res.status(403).json({ error: 'Tài khoản Google này đang bị khóa. Vui lòng liên hệ Quản trị viên.' });
      }
      await db.query(
        'UPDATE teachers SET full_name = ?, school_name = ?, password_hash = ?, provider = "google", status = "pending", is_active = 0 WHERE id = ?',
        [fullName, schoolName, passwordHash, existing[0].id]
      );
      await writeAuditLog(v.username, 'Cập nhật hồ sơ ĐK Google (Chờ duyệt)', `${fullName} · ${schoolName}`);
      return res.status(200).json({
        ok: true,
        pending: true,
        email: v.email,
        full_name: fullName,
        school_name: schoolName,
        message: `Đã cập nhật hồ sơ đăng ký cho ${fullName} (${v.email}). Tài khoản đang ở trạng thái CHỜ ADMIN DUYỆT tại /admin.`
      });
    }

    await db.query(
      'INSERT INTO teachers (username, password_hash, full_name, role, provider, status, school_name, is_active) VALUES (?, ?, ?, "teacher", "google", "pending", ?, 0)',
      [v.username, passwordHash, fullName, schoolName]
    );
    await writeAuditLog(v.username, 'Đăng ký tài khoản GV bằng Google (Chờ duyệt)', `${fullName} · ${schoolName}`);
    return res.status(201).json({
      ok: true,
      pending: true,
      email: v.email,
      full_name: fullName,
      school_name: schoolName,
      message: `Đã gửi hồ sơ đăng ký Giáo viên ${fullName} (${v.email})! Sau khi Quản trị viên phê duyệt tại /admin, thầy/cô đăng nhập bằng Google và hệ thống sẽ hiển thị tên "${fullName}".`
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/register-google');
  }
});

app.post('/api/teacher/google', teacherLoginLimiter, async (req, res) => {
  try {
    const v = await verifyGoogleCredentialToken(req.body?.credential);
    if (!v.ok) return res.status(v.status || 401).json({ error: v.error });

    const { email, displayName, username, activeWhitelist } = v;

    const [existing] = await db.query(
      'SELECT id, username, full_name, school_name, role, is_active, status FROM teachers WHERE username = ? LIMIT 1',
      [username]
    );

    let teacher = null;
    let isNew = false;
    if (existing.length) {
      if (existing[0].status === 'pending') {
        return res.status(403).json({ error: 'Email Google này đã đăng ký và đang CHỜ ADMIN DUYỆT. Vui lòng liên hệ Quản trị viên kích hoạt trong trang /admin.' });
      }
      if (existing[0].is_active === 0 || existing[0].status === 'locked') {
        return res.status(403).json({ error: 'Tài khoản Google này đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.' });
      }
      teacher = existing[0];
    } else if (activeWhitelist.includes(email)) {
      const randomSecret = crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 10);
      const [ins] = await db.query(
        'INSERT INTO teachers (username, password_hash, full_name, role, provider, status, is_active) VALUES (?, ?, ?, "teacher", "google", "active", 1)',
        [username, passwordHash, displayName]
      );
      teacher = { id: ins.insertId, username, full_name: displayName, school_name: '', role: 'teacher' };
      isNew = true;
    } else {
      return res.status(403).json({
        error: 'Email Google này chưa đăng ký tài khoản Giáo viên. Thầy/cô vui lòng chuyển sang tab "Đăng ký Giáo viên" → chọn "Đăng ký bằng Google" để điền Họ tên & Trường công tác gửi Admin duyệt.'
      });
    }

    const role = teacher.role === 'admin' ? 'admin' : 'teacher';
    const registeredName = teacher.full_name || displayName;
    const token = jwt.sign(
      { sub: teacher.id, username: teacher.username, full_name: registeredName, email, role, provider: 'google' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    await writeAuditLog(teacher.username, 'Đăng nhập Google', `${registeredName} · Vai trò: ${role}`);
    res.json({
      token,
      isNew,
      teacher: {
        id: teacher.id,
        username: teacher.username,
        email,
        full_name: registeredName,
        school_name: teacher.school_name || '',
        role
      }
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/google');
  }
});

app.get('/api/teacher/me', requireTeacher, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, username, full_name, role, school_name, is_active FROM teachers WHERE id = ? LIMIT 1',
      [req.teacher.id]
    );
    if (!rows.length || rows[0].is_active === 0) {
      return res.status(401).json({ error: 'Tài khoản không tồn tại hoặc đã bị khóa.' });
    }
    res.json({ teacher: rows[0] });
  } catch (err) {
    res.json({ teacher: req.teacher });
  }
});

// ============================================================
// CHỦ ĐỀ & CÂU HỎI
// ============================================================
app.get('/api/topics', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM topics ORDER BY order_index ASC');
    res.json(rows);
  } catch (err) {
    return serverError(res, err, 'GET /api/topics');
  }
});

// Lọc câu hỏi riêng biệt theo từng cấp học (tieuhoc / thcs / thpt)
app.get('/api/questions', async (req, res) => {
  try {
    const { topic, level } = req.query;
    let sql = 'SELECT * FROM questions WHERE 1=1';
    const params = [];
    if (topic) {
      sql += ' AND topic_slug = ?';
      params.push(topic);
    }
    if (level && VALID_LEVELS.includes(level)) {
      sql += ' AND school_level = ?';
      params.push(level);
    }
    sql += ' ORDER BY id ASC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    return serverError(res, err, 'GET /api/questions');
  }
});

app.post('/api/questions', requireTeacher, async (req, res) => {
  try {
    const { error, data } = validateQuestionBody(req.body);
    if (error) return res.status(400).json({ error });

    const [result] = await db.query(
      `INSERT INTO questions (topic_slug, school_level, difficulty, question_text, option_a, option_b, option_c, option_d, correct_index, explanation, hint)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.topic_slug, data.school_level, data.difficulty, data.question_text, data.option_a, data.option_b, data.option_c, data.option_d, data.correct_index, data.explanation, data.hint]
    );
    res.status(201).json({ id: result.insertId, message: 'Đã thêm tình huống mới!' });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Câu hỏi này đã tồn tại trong cùng chủ đề và cấp học.' });
    }
    return serverError(res, err, 'POST /api/questions');
  }
});

app.put('/api/questions/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Mã câu hỏi không hợp lệ.' });
    }
    const { error, data } = validateQuestionBody(req.body);
    if (error) return res.status(400).json({ error });

    const [result] = await db.query(
      `UPDATE questions
       SET topic_slug = ?, school_level = ?, difficulty = ?, question_text = ?,
           option_a = ?, option_b = ?, option_c = ?, option_d = ?,
           correct_index = ?, explanation = ?, hint = ?
       WHERE id = ?`,
      [data.topic_slug, data.school_level, data.difficulty, data.question_text, data.option_a, data.option_b, data.option_c, data.option_d, data.correct_index, data.explanation, data.hint, id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Không tìm thấy câu hỏi cần sửa.' });
    }
    res.json({ id, ...data, message: 'Đã cập nhật tình huống!' });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Nội dung câu hỏi bị trùng với một câu đã có.' });
    }
    return serverError(res, err, 'PUT /api/questions/:id');
  }
});

app.delete('/api/questions/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Mã câu hỏi không hợp lệ.' });
    }
    const [result] = await db.query('DELETE FROM questions WHERE id = ?', [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Không tìm thấy câu hỏi cần xóa.' });
    }
    res.json({ message: 'Đã xóa câu hỏi!' });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/questions/:id');
  }
});

// ============================================================
// ĐĂNG NHẬP HỌC SINH & TIẾN ĐỘ
// ============================================================
app.post('/api/students/login', studentLoginLimiter, async (req, res) => {
  try {
    const { nickname, school_level, class_name, avatar } = req.body || {};

    const nickCheck = validateNickname(nickname);
    if (nickCheck.error) return res.status(400).json({ error: nickCheck.error });

    if (typeof class_name !== 'string' || !class_name.trim()) {
      return res.status(400).json({ error: 'Tên lớp là bắt buộc.' });
    }
    const cleanClass = class_name.trim().toUpperCase();
    if (cleanClass.length > 30 || /[<>"'&`]/.test(cleanClass)) {
      return res.status(400).json({ error: 'Tên lớp không hợp lệ.' });
    }

    if (!VALID_LEVELS.includes(school_level)) {
      return res.status(400).json({ error: 'Cấp học không hợp lệ (chọn tieuhoc, thcs hoặc thpt).' });
    }

    const cleanNick = nickCheck.clean;
    const av = (typeof avatar === 'string' && avatar.trim().length <= 16) ? avatar.trim() : '🦊';

    await db.query(
      `INSERT INTO students (nickname, school_level, class_name, avatar)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE avatar = VALUES(avatar)`,
      [cleanNick, school_level, cleanClass, av]
    );

    const [students] = await db.query(
      'SELECT * FROM students WHERE nickname = ? AND school_level = ? AND class_name = ?',
      [cleanNick, school_level, cleanClass]
    );
    const student = students[0];
    student.badges = parseJsonArray(student.badges);
    student.cosmetics = parseJsonArray(student.cosmetics);
    student.achievements = parseJsonArray(student.achievements);

    const [progressRows] = await db.query('SELECT * FROM progress WHERE student_id = ?', [student.id]);
    const [rpgRows] = await db.query('SELECT * FROM rpg_missions WHERE student_id = ?', [student.id]);

    const token = jwt.sign(
      {
        sub: student.id,
        role: 'student',
        school_level: student.school_level,
        class_name: student.class_name,
        nickname: student.nickname
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      token,
      student,
      progress: progressRows,
      rpg_missions: rpgRows,
      warning: nickCheck.warning
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/students/login');
  }
});

// Học sinh tự xóa dữ liệu ẩn danh của chính mình (quyền riêng tư)
app.delete('/api/students/me', requireStudent, async (req, res) => {
  try {
    const studentId = req.student.id;
    await db.query('DELETE FROM students WHERE id = ?', [studentId]);
    if (typeof broadcastLeaderboardUpdate === 'function') broadcastLeaderboardUpdate();
    res.json({ ok: true, deleted_id: studentId });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/students/me');
  }
});

// Ghi log từng lần trả lời câu hỏi của học sinh
app.post('/api/answers', requireStudent, gradeAnswerLimiter, async (req, res) => {
  try {
    const studentId = req.student.id;
    const questionId = Number(req.body?.question_id);
    const topicSlug = typeof req.body?.topic_slug === 'string' ? req.body.topic_slug : '';
    const isCorrect = req.body?.is_correct ? 1 : 0;

    if (!Number.isInteger(studentId) || studentId <= 0 || !Number.isInteger(questionId) || questionId <= 0) {
      return res.status(400).json({ error: 'Thông tin câu trả lời không hợp lệ.' });
    }
    if (topicSlug && !VALID_TOPICS.includes(topicSlug)) {
      return res.status(400).json({ error: 'Chủ đề không hợp lệ.' });
    }

    await db.query(
      'INSERT INTO answer_log (student_id, question_id, topic_slug, is_correct) VALUES (?, ?, ?, ?)',
      [studentId, questionId, topicSlug || null, isCorrect]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    return serverError(res, err, 'POST /api/answers');
  }
});

async function recalcStudentStats(studentId) {
  const [progRows] = await db.query('SELECT * FROM progress WHERE student_id = ?', [studentId]);
  const [rpgRows] = await db.query('SELECT * FROM rpg_missions WHERE student_id = ? AND completed = 1', [studentId]);
  const [[stu]] = await db.query('SELECT minigame_xp, coins FROM students WHERE id = ?', [studentId]);
  const progByTopic = {};
  progRows.forEach(p => {
    progByTopic[p.topic_slug] = Math.max(progByTopic[p.topic_slug] || 0, Number(p.best_score || 0));
  });
  const rpgByTopic = {};
  rpgRows.forEach(m => {
    rpgByTopic[m.region_slug] = (rpgByTopic[m.region_slug] || 0) + Number(m.score || 0);
  });
  const allTopicSlugs = new Set([...Object.keys(progByTopic), ...Object.keys(rpgByTopic)]);
  let regionXp = 0;
  allTopicSlugs.forEach(slug => {
    regionXp += Math.max(progByTopic[slug] || 0, rpgByTopic[slug] || 0);
  });
  const miniXp = Number(stu?.minigame_xp || 0);
  const totalXp = regionXp + miniXp;

  const regionCountMap = {};
  rpgRows.forEach(r => {
    regionCountMap[r.region_slug] = (regionCountMap[r.region_slug] || 0) + 1;
  });
  const completedRegions = Object.keys(regionCountMap).filter(slug => regionCountMap[slug] >= 4);
  progRows.forEach(p => {
    if (p.completed === 1 && !completedRegions.includes(p.topic_slug)) completedRegions.push(p.topic_slug);
  });

  const badges = computeBadges(totalXp, completedRegions);
  const regionBadgesCount = Object.values(REGION_BADGES).filter(b => badges.includes(b)).length;
  const achievements = computeAchievements(rpgRows.length, completedRegions.length, regionBadgesCount);

  await db.query('UPDATE students SET xp = ?, badges = ?, achievements = ? WHERE id = ?', [
    totalXp,
    JSON.stringify(badges),
    JSON.stringify(achievements),
    studentId
  ]);

  if (typeof broadcastLeaderboardUpdate === 'function') broadcastLeaderboardUpdate();

  return { xp: totalXp, coins: Number(stu?.coins || 0), badges, achievements, progRows, rpgRows };
}

// Đảm bảo bảng progress có đủ 4 cột thống kê 5 vùng bắn máy bay (migration an toàn)
let progressColsReady = false;
async function ensureProgressArcadeColumns() {
  if (progressColsReady) return;
  const cols = [
    ['hints_used', 'INT NOT NULL DEFAULT 0'],
    ['wrong_by_situation', 'TEXT NULL'],
    ['retries', 'INT NOT NULL DEFAULT 0'],
    ['play_time', 'INT NOT NULL DEFAULT 0']
  ];
  for (const [colName, colDef] of cols) {
    try {
      await db.query(`ALTER TABLE progress ADD COLUMN ${colName} ${colDef}`);
    } catch (e) {
      // Bỏ qua nếu cột đã tồn tại (ER_DUP_FIELDNAME = 1060)
    }
  }
  progressColsReady = true;
}

// Tính trần điểm hợp lệ cho 5 vùng Bắn Máy Bay (10 + 15 + 15 + 25 = 65đ cơ bản + tối đa +5đ/câu từ câu đúng liên tiếp thứ 3)
function computeMaxArcadeScore(correctCount, totalQ) {
  const weights = [25, 15, 15, 10]; // Sắp xếp giảm dần để luôn bao phủ trường hợp đúng bất kỳ tổ hợp câu nào
  let baseMax = 0;
  for (let i = 0; i < correctCount; i++) {
    baseMax += i < weights.length ? weights[i] : 15;
  }
  const streakBonus = correctCount >= 3 ? (correctCount - 2) * 5 : 0;
  return baseMax + streakBonus; // 4/4 đúng => 65 + 10 = 75đ/vùng; 0/4 => 0đ
}

app.post('/api/progress', requireStudent, async (req, res) => {
  try {
    await ensureProgressArcadeColumns();
    const studentId = req.student.id;
    const topic_slug = req.body?.topic_slug;
    const rawTotal = Math.min(100, Math.max(1, Math.floor(Number(req.body?.total_questions) || 4)));
    const correctCount = Math.min(rawTotal, Math.max(0, Math.floor(Number(req.body?.correct_count) || 0)));
    const maxAllowedScore = computeMaxArcadeScore(correctCount, rawTotal);
    const rawScore = Number(req.body?.score ?? req.body?.best_score ?? 0);
    const score = Math.min(maxAllowedScore, Math.max(0, Math.floor(rawScore)));
    const totalQ = Math.max(1, Number(req.body?.total_questions) || 4);
    const completed = req.body?.completed ? 1 : 0;
    const hintsUsed = Math.max(0, Math.floor(Number(req.body?.hints_used ?? req.body?.hintsUsed ?? 0)));
    const retries = Math.max(0, Math.floor(Number(req.body?.retries ?? 0)));
    const playTime = Math.max(0, Math.floor(Number(req.body?.play_time ?? req.body?.playTime ?? 0)));
    const rawWrong = req.body?.wrong_by_situation ?? req.body?.wrongBySituation ?? null;
    const wrongBySituation = rawWrong ? (typeof rawWrong === 'string' ? rawWrong : JSON.stringify(rawWrong)) : null;

    if (!Number.isInteger(studentId) || studentId <= 0 || !VALID_TOPICS.includes(topic_slug)) {
      return res.status(400).json({ error: 'Dữ liệu tiến độ không hợp lệ.' });
    }

    await db.query(
      `INSERT INTO progress (student_id, topic_slug, best_score, correct_count, total_questions, completed, hints_used, wrong_by_situation, retries, play_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         best_score = GREATEST(best_score, VALUES(best_score)),
         correct_count = GREATEST(correct_count, VALUES(correct_count)),
         total_questions = VALUES(total_questions),
         completed = GREATEST(completed, VALUES(completed)),
         hints_used = GREATEST(hints_used, VALUES(hints_used)),
         wrong_by_situation = COALESCE(VALUES(wrong_by_situation), wrong_by_situation),
         retries = GREATEST(retries, VALUES(retries)),
         play_time = GREATEST(play_time, VALUES(play_time))`,
      [studentId, topic_slug, score, correctCount, totalQ, completed, hintsUsed, wrongBySituation, retries, playTime]
    );

    const updated = await recalcStudentStats(studentId);
    const pct = Math.round((correctCount / totalQ) * 100);
    res.json({
      xp: updated.xp,
      badges: updated.badges,
      achievements: updated.achievements,
      progress: updated.progRows,
      accuracy_pct: pct,
      rating: computeRating(pct)
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/progress');
  }
});

// Nộp kết quả phòng lớp QR / tự học đồng bộ nguyên tử 1 lần (bắt buộc có JWT hợp lệ HOẶC invite_code phòng lớp đang mở)
app.post('/api/classroom/submit', studentLoginLimiter, async (req, res) => {
  try {
    await ensureProgressArcadeColumns();
    const { nickname, school_level, class_name, avatar, topics, play_time, total_correct, total_questions, xp, invite_code, student_code } = req.body || {};

    // 1. Kiểm tra xác thực: chấp nhận (a) JWT học sinh/giáo viên/admin hợp lệ HOẶC (b) mã phòng QR (invite_code) đang mở
    let verifiedStudentToken = null;
    let verifiedTeacherToken = null;
    const authHeader = req.headers.authorization || '';
    const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (bearerMatch) {
      try {
        const decoded = jwt.verify(bearerMatch[1], JWT_SECRET);
        if (decoded && decoded.role === 'student' && Number.isInteger(Number(decoded.sub))) {
          verifiedStudentToken = decoded;
        } else if (decoded && ['teacher', 'admin'].includes(decoded.role)) {
          verifiedTeacherToken = decoded;
        }
      } catch (_) {}
    }

    let verifiedRoom = null;
    const cleanInvite = typeof invite_code === 'string' ? invite_code.trim().toUpperCase() : '';
    if (!verifiedStudentToken && !verifiedTeacherToken) {
      if (!cleanInvite) {
        return res.status(401).json({ error: 'Thiếu xác thực phiên học sinh hoặc mã phòng lớp (invite_code).' });
      }
      const [roomRows] = await db.query(
        'SELECT id, class_name, school_level, is_open, student_codes_json FROM classes WHERE UPPER(invite_code) = ? LIMIT 1',
        [cleanInvite]
      );
      if (!roomRows.length) {
        return res.status(404).json({ error: 'Mã phòng lớp không tồn tại.' });
      }
      if (roomRows[0].is_open === 0) {
        return res.status(403).json({ error: 'Phòng lớp này hiện đã đóng, không thể nộp bài.' });
      }
      verifiedRoom = roomRows[0];
      const roomCodes = parseJsonArray(verifiedRoom.student_codes_json)
        .map(c => String(c || '').trim().toUpperCase())
        .filter(Boolean);
      if (roomCodes.length > 0) {
        const providedCode = String(student_code || nickname || '').trim().toUpperCase();
        const codeMatched = roomCodes.some(c => c === providedCode || providedCode.startsWith(c) || c.startsWith(providedCode));
        if (!codeMatched) {
          return res.status(403).json({ error: 'Mã học sinh không thuộc danh sách lớp học này.' });
        }
      }
    }

    // 2. Xác định danh tính học sinh chuẩn (nếu có JWT học sinh thì ràng buộc đúng danh tính trong token)
    let cleanNick = '';
    let cleanClass = '';
    let cleanLevel = 'thcs';
    if (verifiedStudentToken) {
      cleanNick = String(verifiedStudentToken.nickname || '').trim();
      cleanClass = String(verifiedStudentToken.class_name || '').trim().toUpperCase();
      cleanLevel = VALID_LEVELS.includes(verifiedStudentToken.school_level) ? verifiedStudentToken.school_level : 'thcs';
    } else {
      const nickCheck = validateNickname(nickname);
      if (nickCheck.error) return res.status(400).json({ error: nickCheck.error });
      cleanNick = nickCheck.clean;

      if (verifiedRoom) {
        cleanClass = String(verifiedRoom.class_name || cleanInvite).trim().toUpperCase().slice(0, 30);
        const rLvl = verifiedRoom.school_level === 'sinhvien' ? 'thpt' : verifiedRoom.school_level;
        cleanLevel = VALID_LEVELS.includes(rLvl) ? rLvl : 'thcs';
      } else {
        if (typeof class_name !== 'string' || !class_name.trim()) {
          return res.status(400).json({ error: 'Tên lớp là bắt buộc.' });
        }
        cleanClass = class_name.trim().toUpperCase();
        if (cleanClass.length > 30 || /[<>"'&`]/.test(cleanClass)) {
          return res.status(400).json({ error: 'Tên lớp không hợp lệ.' });
        }
        cleanLevel = VALID_LEVELS.includes(school_level) ? school_level : 'thcs';
      }
    }
    const av = (typeof avatar === 'string' && avatar.trim().length <= 16) ? avatar.trim() : 'stu-01';

    await db.query(
      `INSERT INTO students (nickname, school_level, class_name, avatar)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE avatar = VALUES(avatar)`,
      [cleanNick, cleanLevel, cleanClass, av]
    );
    const [stuRows] = await db.query(
      'SELECT * FROM students WHERE nickname = ? AND school_level = ? AND class_name = ?',
      [cleanNick, cleanLevel, cleanClass]
    );
    const student = stuRows[0];
    if (!student) return res.status(500).json({ error: 'Không tạo được hồ sơ học sinh.' });

    let topicList = Array.isArray(topics) ? topics.filter(item => item && VALID_TOPICS.includes(item.topic_slug)) : [];
    const playSec = Math.max(1, Math.floor(Number(play_time) || 60));

    // Dự phòng cho bộ câu hỏi tự tạo (CSV/Excel/Word) không gắn topic_slug chuẩn: phân bổ đều về 5 chủ đề
    if (!topicList.length && (Number(total_questions) > 0 || Number(xp) > 0)) {
      const totQ = Math.max(1, Math.floor(Number(total_questions) || 20));
      const corQ = Math.min(totQ, Math.max(0, Math.floor(Number(total_correct) || 0)));
      const ratio = corQ / totQ;
      const perTopicQ = Math.max(1, Math.round(totQ / VALID_TOPICS.length));
      const perTopicCorrect = Math.min(perTopicQ, Math.round(perTopicQ * ratio));
      const perTopicScore = Math.max(corQ > 0 ? 1 : 0, Math.round(ratio * 65));
      topicList = VALID_TOPICS.map(slug => ({
        topic_slug: slug,
        score: perTopicScore,
        correct_count: perTopicCorrect,
        total_questions: perTopicQ
      }));
    }

    let savedTopics = 0;
    for (const item of topicList) {
      const slug = item && item.topic_slug;
      if (!VALID_TOPICS.includes(slug)) continue;
      const totalQ = Math.min(100, Math.max(1, Math.floor(Number(item.total_questions) || 4)));
      const correctQ = Math.min(totalQ, Math.max(0, Math.floor(Number(item.correct_count) || 0)));
      const maxAllowed = computeMaxArcadeScore(correctQ, totalQ);
      const rawScore = Number(item.score ?? Math.round((correctQ / totalQ) * 65));
      const score = Math.min(maxAllowed, Math.max(0, Math.floor(rawScore)));

      await db.query(
        `INSERT INTO progress (student_id, topic_slug, best_score, correct_count, total_questions, completed, hints_used, wrong_by_situation, retries, play_time)
         VALUES (?, ?, ?, ?, ?, 1, 0, NULL, 0, ?)
         ON DUPLICATE KEY UPDATE
           best_score = GREATEST(best_score, VALUES(best_score)),
           correct_count = GREATEST(correct_count, VALUES(correct_count)),
           total_questions = VALUES(total_questions),
           completed = 1,
           play_time = GREATEST(play_time, VALUES(play_time))`,
        [student.id, slug, score, correctQ, totalQ, playSec]
      );
      savedTopics++;
    }

    const updated = await recalcStudentStats(student.id);
    res.json({
      ok: true,
      student_id: student.id,
      saved_topics: savedTopics,
      xp: updated.xp,
      badges: updated.badges,
      progress: updated.progRows
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/classroom/submit');
  }
});

// Ghi nhận điểm thưởng từ minigame (Cờ Tỷ Phú, Ai Là Triệu Phú)
app.post('/api/minigame/complete', requireStudent, minigameLimiter, async (req, res) => {
  try {
    const studentId = req.student.id;
    const rawXp = Number(req.body?.xp_gain);
    const xpGain = Number.isFinite(rawXp) ? Math.min(100, Math.max(0, Math.round(rawXp))) : 0;
    const coinGain = Math.round(xpGain / 2);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ error: 'Thiếu mã học sinh hợp lệ.' });
    }

    await db.query(
      'UPDATE students SET minigame_xp = minigame_xp + ?, coins = coins + ? WHERE id = ?',
      [xpGain, coinGain, studentId]
    );
    const updated = await recalcStudentStats(studentId);
    res.json({
      xp: updated.xp,
      coins: updated.coins,
      badges: updated.badges,
      achievements: updated.achievements,
      xp_gain: xpGain,
      coin_gain: coinGain
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/minigame/complete');
  }
});

// Hoàn thành 1 nhiệm vụ 2D RPG (Không cộng trùng XP/Coins nếu chơi lại)
app.post('/api/rpg/mission-complete', requireStudent, gradeAnswerLimiter, async (req, res) => {
  try {
    const studentId = req.student.id;
    const region_slug = req.body?.region_slug;
    const mNum = Number(req.body?.mission_num);
    const xpVal = toSafeInt(req.body?.xp_reward, 25, 0, 35);
    const coinVal = toSafeInt(req.body?.coin_reward, 15, 0, 25);

    if (!Number.isInteger(studentId) || studentId <= 0 || !VALID_TOPICS.includes(region_slug) || !Number.isInteger(mNum) || mNum < 1 || mNum > 4) {
      return res.status(400).json({ error: 'Thông tin nhiệm vụ không hợp lệ.' });
    }

    const [existing] = await db.query(
      'SELECT * FROM rpg_missions WHERE student_id = ? AND region_slug = ? AND mission_num = ?',
      [studentId, region_slug, mNum]
    );

    const alreadyCompleted = existing.length > 0 && existing[0].completed === 1;

    if (alreadyCompleted) {
      await db.query(
        'UPDATE rpg_missions SET attempts = attempts + 1, score = GREATEST(score, ?) WHERE id = ?',
        [xpVal, existing[0].id]
      );
    } else {
      await db.query(
        `INSERT INTO rpg_missions (student_id, region_slug, mission_num, score, attempts, completed)
         VALUES (?, ?, ?, ?, 1, 1)`,
        [studentId, region_slug, mNum, xpVal]
      );
      await db.query('UPDATE students SET coins = coins + ? WHERE id = ?', [coinVal, studentId]);
    }

    const [rpgRows] = await db.query('SELECT * FROM rpg_missions WHERE student_id = ? AND completed = 1', [studentId]);
    const regionCountMap = {};
    const regionScoreMap = {};
    rpgRows.forEach(r => {
      regionCountMap[r.region_slug] = (regionCountMap[r.region_slug] || 0) + 1;
      regionScoreMap[r.region_slug] = (regionScoreMap[r.region_slug] || 0) + Number(r.score);
    });

    for (const [slug, cnt] of Object.entries(regionCountMap)) {
      if (cnt >= 4) {
        await db.query(
          `INSERT INTO progress (student_id, topic_slug, best_score, correct_count, total_questions, completed)
           VALUES (?, ?, ?, 4, 4, 1)
           ON DUPLICATE KEY UPDATE
             best_score = GREATEST(best_score, VALUES(best_score)),
             completed = 1`,
          [studentId, slug, regionScoreMap[slug] || 100]
        );
      }
    }

    const updated = await recalcStudentStats(studentId);
    res.json({
      already_completed: alreadyCompleted,
      xp: updated.xp,
      coins: updated.coins,
      badges: updated.badges,
      achievements: updated.achievements,
      rpg_missions: updated.rpgRows,
      progress: updated.progRows
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/rpg/mission-complete');
  }
});

// Mua hoặc trang bị vật phẩm bằng Xu
app.post('/api/rpg/cosmetic', requireStudent, async (req, res) => {
  try {
    const { cosmetic_id, action } = req.body || {};
    const studentId = req.student.id;
    if (action === 'buy' && !Object.prototype.hasOwnProperty.call(COSMETIC_CATALOG, cosmetic_id)) {
      return res.status(400).json({ error: 'Vật phẩm không tồn tại trong danh mục.' });
    }
    const [[student]] = await db.query('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return res.status(404).json({ error: 'Không tìm thấy học sinh.' });

    let owned = parseJsonArray(student.cosmetics);
    let coins = Number(student.coins || 0);
    let equipped = student.equipped_cosmetic || '';

    if (action === 'buy') {
      if (!owned.includes(cosmetic_id)) {
        const price = COSMETIC_CATALOG[cosmetic_id];
        if (coins < price) return res.status(400).json({ error: 'Không đủ xu để mở khóa vật phẩm này!' });
        coins -= price;
        owned.push(cosmetic_id);
      }
      equipped = cosmetic_id;
    } else if (action === 'equip') {
      if (owned.includes(cosmetic_id) || cosmetic_id === '') equipped = cosmetic_id;
    }

    await db.query('UPDATE students SET coins = ?, cosmetics = ?, equipped_cosmetic = ? WHERE id = ?', [
      coins,
      JSON.stringify(owned),
      equipped,
      studentId
    ]);

    res.json({ coins, cosmetics: owned, equipped_cosmetic: equipped });
  } catch (err) {
    return serverError(res, err, 'POST /api/rpg/cosmetic');
  }
});

// Real-time Server-Sent Events (SSE) đẩy cập nhật Bảng xếp hạng tức thì
const leaderboardSseClients = new Set();
function broadcastLeaderboardUpdate() {
  const payload = `event: leaderboard\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`;
  for (const res of leaderboardSseClients) {
    try { res.write(payload); } catch (_) { leaderboardSseClients.delete(res); }
  }
}

app.get('/api/leaderboard/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
  leaderboardSseClients.add(res);
  const keepAlive = setInterval(() => {
    try { res.write(': ping\n\n'); } catch (_) {}
  }, 25000);
  req.on('close', () => {
    clearInterval(keepAlive);
    leaderboardSseClients.delete(res);
  });
});

// Bảng xếp hạng công khai (kèm điểm 5 chủ đề & tiến độ ẩn danh để đồng bộ mọi màn hình)
app.get('/api/leaderboard', async (req, res) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    const level = req.query.level;
    let sql = 'SELECT id, nickname, school_level, class_name, avatar, xp, badges, updated_at FROM students';
    const params = [];
    if (level && VALID_LEVELS.includes(level)) {
      sql += ' WHERE school_level = ?';
      params.push(level);
    }
    sql += ' ORDER BY xp DESC, updated_at DESC LIMIT 100';
    const [rows] = await db.query(sql, params);
    const [progRows] = await db.query('SELECT student_id, topic_slug, best_score, correct_count, total_questions, completed, updated_at FROM progress');
    const scoreMap = {};
    const arcadeMap = {};
    const compMap = {};
    (progRows || []).forEach(p => {
      if (!scoreMap[p.student_id]) scoreMap[p.student_id] = {};
      if (!arcadeMap[p.student_id]) arcadeMap[p.student_id] = {};
      scoreMap[p.student_id][p.topic_slug] = Number(p.best_score || 0);
      arcadeMap[p.student_id][p.topic_slug] = {
        bestScore: Number(p.best_score || 0),
        correctCount: Number(p.correct_count || 0),
        totalQuestions: Number(p.total_questions || 4),
        completed: p.completed === 1,
        updatedAt: p.updated_at
      };
      if (p.completed === 1) compMap[p.student_id] = (compMap[p.student_id] || 0) + 1;
    });
    res.json(rows.map(s => ({
      ...s,
      badges: parseJsonArray(s.badges),
      scores: scoreMap[s.id] || {},
      arcade_details: arcadeMap[s.id] || {},
      completed_topics_count: compMap[s.id] || 0
    })));
  } catch (err) {
    return serverError(res, err, 'GET /api/leaderboard');
  }
});

// Kết quả chi tiết cho giáo viên (bảo vệ bằng JWT)
app.get('/api/teacher/results', requireTeacher, async (req, res) => {
  try {
    const { school_level, class_name } = req.query;
    let sql = 'SELECT * FROM students WHERE 1=1';
    const params = [];
    if (school_level && VALID_LEVELS.includes(school_level)) {
      sql += ' AND school_level = ?';
      params.push(school_level);
    }
    if (class_name && String(class_name).trim() && class_name !== 'ALL') {
      sql += ' AND UPPER(class_name) = ?';
      params.push(String(class_name).trim().toUpperCase());
    }
    sql += ' ORDER BY xp DESC, updated_at DESC';

    const [students] = await db.query(sql, params);
    const [progress] = await db.query('SELECT * FROM progress');
    const [rpgRows] = await db.query('SELECT * FROM rpg_missions WHERE completed = 1');

    const scoreMap = {};
    const arcadeMap = {};
    const statsMap = {};
    progress.forEach(p => {
      if (!scoreMap[p.student_id]) scoreMap[p.student_id] = {};
      scoreMap[p.student_id][p.topic_slug] = Number(p.best_score || 0);

      let parsedWrong = {};
      if (p.wrong_by_situation) {
        try {
          const obj = typeof p.wrong_by_situation === 'string' ? JSON.parse(p.wrong_by_situation) : p.wrong_by_situation;
          if (obj && typeof obj === 'object') parsedWrong = obj;
        } catch (_) {}
      }
      if (!arcadeMap[p.student_id]) arcadeMap[p.student_id] = {};
      arcadeMap[p.student_id][p.topic_slug] = {
        bestScore: Number(p.best_score || 0),
        correctCount: Number(p.correct_count || 0),
        totalQuestions: Number(p.total_questions || 4),
        completed: p.completed === 1,
        hintsUsed: Number(p.hints_used || 0),
        retries: Number(p.retries || 0),
        playTime: Number(p.play_time || 0),
        wrongBySituation: parsedWrong,
        updatedAt: p.updated_at
      };

      if (!statsMap[p.student_id]) {
        statsMap[p.student_id] = { correct: 0, total: 0, completedTopics: 0, hintsUsed: 0, retries: 0, playTime: 0 };
      }
      statsMap[p.student_id].correct += Number(p.correct_count || 0);
      statsMap[p.student_id].total += Number(p.total_questions || 0);
      statsMap[p.student_id].hintsUsed += Number(p.hints_used || 0);
      statsMap[p.student_id].retries += Number(p.retries || 0);
      statsMap[p.student_id].playTime += Number(p.play_time || 0);
      if (p.completed === 1) statsMap[p.student_id].completedTopics += 1;
    });

    const missionCounts = {};
    rpgRows.forEach(r => {
      missionCounts[r.student_id] = (missionCounts[r.student_id] || 0) + 1;
    });

    const data = students.map(s => {
      const st = statsMap[s.id] || { correct: 0, total: 0, completedTopics: 0 };
      const accuracyPct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : null;
      return {
        ...s,
        badges: parseJsonArray(s.badges),
        achievements: parseJsonArray(s.achievements),
        scores: scoreMap[s.id] || {},
        arcade_details: arcadeMap[s.id] || {},
        hints_used: st.hintsUsed || 0,
        retries: st.retries || 0,
        play_time: st.playTime || 0,
        total_correct: st.correct,
        total_questions: st.total,
        accuracy_pct: accuracyPct,
        rating: accuracyPct === null ? 'Chưa làm bài' : computeRating(accuracyPct),
        completed_topics_count: st.completedTopics,
        completed_missions_count: missionCounts[s.id] || 0
      };
    });

    res.json(data);
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/results');
  }
});

// Báo cáo thống kê cho giáo viên: tỷ lệ hoàn thành từng chủ đề + top 3 câu làm sai nhiều nhất
app.get('/api/teacher/analytics', requireTeacher, async (req, res) => {
  try {
    const { school_level, class_name } = req.query;
    let stuSql = 'SELECT id FROM students WHERE 1=1';
    const stuParams = [];
    if (school_level && VALID_LEVELS.includes(school_level)) {
      stuSql += ' AND school_level = ?';
      stuParams.push(school_level);
    }
    if (class_name && String(class_name).trim() && class_name !== 'ALL') {
      stuSql += ' AND UPPER(class_name) = ?';
      stuParams.push(String(class_name).trim().toUpperCase());
    }
    const [stuRows] = await db.query(stuSql, stuParams);
    const ids = stuRows.map(r => r.id);
    const totalStudents = ids.length;

    const topicCompletion = {};
    const topicAccuracy = {};
    VALID_TOPICS.forEach(t => {
      topicCompletion[t] = { completed_students: 0, total_students: totalStudents, completion_pct: 0 };
      topicAccuracy[t] = { correct: 0, wrong: 0, total: 0, accuracy_pct: 0 };
    });

    const ratingDistribution = { 'Xuất sắc': 0, 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Kém': 0, 'Chưa làm bài': 0 };
    let totalPlays = 0;
    let topWrong = [];
    if (ids.length > 0) {
      const [compRows] = await db.query(
        'SELECT topic_slug, COUNT(DISTINCT student_id) AS cnt FROM progress WHERE completed = 1 AND student_id IN (?) GROUP BY topic_slug',
        [ids]
      );
      compRows.forEach(r => {
        if (topicCompletion[r.topic_slug]) {
          topicCompletion[r.topic_slug].completed_students = Number(r.cnt);
          topicCompletion[r.topic_slug].completion_pct = Math.round((Number(r.cnt) / totalStudents) * 100);
        }
      });

      const [progAcc] = await db.query(
        'SELECT student_id, topic_slug, correct_count, total_questions, retries FROM progress WHERE student_id IN (?)',
        [ids]
      );
      const stuTotals = {};
      progAcc.forEach(p => {
        const c = Number(p.correct_count || 0);
        const tot = Number(p.total_questions || 0);
        totalPlays += 1 + Number(p.retries || 0);
        if (topicAccuracy[p.topic_slug]) {
          topicAccuracy[p.topic_slug].correct += c;
          topicAccuracy[p.topic_slug].wrong += Math.max(0, tot - c);
          topicAccuracy[p.topic_slug].total += tot;
        }
        if (!stuTotals[p.student_id]) stuTotals[p.student_id] = { c: 0, t: 0 };
        stuTotals[p.student_id].c += c;
        stuTotals[p.student_id].t += tot;
      });
      VALID_TOPICS.forEach(t => {
        const ta = topicAccuracy[t];
        ta.accuracy_pct = ta.total > 0 ? Math.round((ta.correct / ta.total) * 100) : 0;
      });
      ids.forEach(sid => {
        const st = stuTotals[sid];
        if (!st || st.t <= 0) ratingDistribution['Chưa làm bài']++;
        else {
          const label = computeRating(Math.round((st.c / st.t) * 100));
          if (ratingDistribution[label] !== undefined) ratingDistribution[label]++;
        }
      });

      const [wrongRows] = await db.query(
        `SELECT q.id, q.topic_slug, q.school_level, q.question_text,
                SUM(CASE WHEN a.is_correct = 0 THEN 1 ELSE 0 END) AS wrong_count,
                COUNT(*) AS attempt_count
         FROM answer_log a
         JOIN questions q ON q.id = a.question_id
         WHERE a.student_id IN (?)
         GROUP BY q.id, q.topic_slug, q.school_level, q.question_text
         HAVING SUM(CASE WHEN a.is_correct = 0 THEN 1 ELSE 0 END) > 0
         ORDER BY wrong_count DESC, (SUM(CASE WHEN a.is_correct = 0 THEN 1 ELSE 0 END) / COUNT(*)) DESC
         LIMIT 5`,
        [ids]
      );
      topWrong = wrongRows.map(w => ({
        id: w.id,
        topic_slug: w.topic_slug,
        school_level: w.school_level,
        question_text: w.question_text,
        wrong_count: Number(w.wrong_count),
        attempt_count: Number(w.attempt_count),
        wrong_pct: w.attempt_count > 0 ? Math.round((Number(w.wrong_count) / Number(w.attempt_count)) * 100) : 0
      }));
    }

    res.json({
      total_students: totalStudents,
      total_plays: totalPlays,
      topic_completion: topicCompletion,
      topic_accuracy: topicAccuracy,
      rating_distribution: ratingDistribution,
      top_wrong_questions: topWrong
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/analytics');
  }
});

// ============================================================
// LỚP HỌC (Chống lộ đáp án correct_index cho công khai + Kiểm soát quyền sở hữu)
// ============================================================
function sanitizeCustomQuestionsPublic(list) {
  return (Array.isArray(list) ? list : []).map(q => ({
    id: q.id,
    topic_slug: q.topic_slug || 'password',
    difficulty: q.difficulty || 'Hiểu',
    question_text: q.question_text || '',
    option_a: q.option_a || '',
    option_b: q.option_b || '',
    option_c: q.option_c || '',
    option_d: q.option_d || '',
    hint: q.hint || ''
  }));
}

function canManageOwnedById(req, createdById) {
  if (!req.teacher) return false;
  if (req.teacher.role === 'admin') return true;
  if (createdById === null || createdById === undefined) return true; // Tương thích dữ liệu cũ trước khi lưu created_by
  return Number(createdById) === Number(req.teacher.id);
}

function canManageOwnedByUsername(req, createdByUsername) {
  if (!req.teacher) return false;
  if (req.teacher.role === 'admin') return true;
  if (!createdByUsername) return true;
  return String(createdByUsername).toLowerCase() === String(req.teacher.username || '').toLowerCase();
}

app.get('/api/classes', async (req, res) => {
  try {
    const caller = optionalTeacher(req);
    const [rows] = await db.query('SELECT * FROM classes ORDER BY created_at DESC');
    res.json(rows.map(r => {
      const codes = parseJsonArray(r.student_codes_json);
      const rawQuestions = parseJsonArray(r.custom_questions_json);
      const canSeeAnswers = Boolean(
        caller && (caller.role === 'admin' || !r.created_by || Number(r.created_by) === Number(caller.id))
      );
      const { student_codes_json, custom_questions_json, ...safeRow } = r;
      return {
        ...safeRow,
        is_open: r.is_open !== 0,
        student_codes: canSeeAnswers ? codes : [],
        student_codes_count: codes.length,
        requires_student_code: codes.length > 0,
        custom_questions: canSeeAnswers ? rawQuestions : sanitizeCustomQuestionsPublic(rawQuestions),
        custom_questions_count: rawQuestions.length
      };
    }));
  } catch (err) {
    return serverError(res, err, 'GET /api/classes');
  }
});

// Tra cứu thông tin tham gia 1 phòng lớp QR cụ thể (trả danh sách mã HS + trạng thái Đã được sử dụng đồng bộ từ CSDL)
app.get('/api/classes/join/:invite_code', gradeAnswerLimiter, async (req, res) => {
  try {
    const inviteCode = String(req.params.invite_code || '').trim().toUpperCase();
    if (!inviteCode || inviteCode.length > 40) {
      return res.status(400).json({ ok: false, error: 'Mã phòng không hợp lệ.' });
    }
    const [rows] = await db.query(
      'SELECT id, class_name, school_name, school_level, teacher_alias, topic_choice, question_count, duration_mins, invite_code, is_open, student_codes_json FROM classes WHERE UPPER(invite_code) = ? LIMIT 1',
      [inviteCode]
    );
    if (!rows.length) return res.status(404).json({ ok: false, error: 'Không tìm thấy phòng lớp.' });
    const r = rows[0];
    if (r.is_open === 0) return res.status(403).json({ ok: false, error: 'Phòng lớp hiện đang tạm đóng.' });

    const officialCodes = parseJsonArray(r.student_codes_json)
      .map(c => String(c || '').trim().toUpperCase())
      .filter(Boolean);

    const usedCodesSet = new Set();
    if (officialCodes.length > 0) {
      const [stuRows] = await db.query(
        `SELECT DISTINCT s.nickname
         FROM students s
         WHERE UPPER(s.class_name) = UPPER(?)
           AND (s.xp > 0 OR EXISTS (SELECT 1 FROM progress p WHERE p.student_id = s.id))`,
        [r.class_name]
      );
      const nicksUpper = (stuRows || []).map(x => String(x.nickname || '').trim().toUpperCase()).filter(Boolean);
      officialCodes.forEach(code => {
        const isUsed = nicksUpper.some(n =>
          n === code ||
          n.startsWith(code + ' ') ||
          n.startsWith(code + '-') ||
          n.startsWith(code + '_')
        );
        if (isUsed) usedCodesSet.add(code);
      });
    }

    res.json({
      ok: true,
      id: r.id,
      invite_code: r.invite_code,
      class_name: r.class_name,
      school_name: r.school_name,
      school_level: r.school_level,
      teacher_alias: r.teacher_alias,
      topic_choice: r.topic_choice,
      question_count: r.question_count,
      duration_mins: r.duration_mins,
      is_open: true,
      student_codes: officialCodes,
      used_student_codes: Array.from(usedCodesSet)
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/classes/join/:invite_code');
  }
});

// Xác thực Mã học sinh ẩn danh của phòng lớp QR ngay trên máy chủ (không lộ danh sách mã công khai)
app.post('/api/classes/verify-student-code', gradeAnswerLimiter, async (req, res) => {
  try {
    const inviteCode = String(req.body?.invite_code || '').trim().toUpperCase();
    const studentCode = String(req.body?.student_code || '').trim().toUpperCase();
    if (!inviteCode || !studentCode || studentCode.length > 30) {
      return res.status(400).json({ ok: false, valid: false, error: 'Thiếu mã phòng hoặc mã học sinh hợp lệ.' });
    }
    const [rows] = await db.query('SELECT student_codes_json, is_open FROM classes WHERE UPPER(invite_code) = ? LIMIT 1', [inviteCode]);
    if (!rows.length) return res.status(404).json({ ok: false, valid: false, error: 'Không tìm thấy phòng lớp.' });
    if (rows[0].is_open === 0) return res.status(403).json({ ok: false, valid: false, error: 'Phòng lớp hiện đang đóng.' });
    const officialCodes = parseJsonArray(rows[0].student_codes_json).map(c => String(c || '').trim().toUpperCase()).filter(Boolean);
    if (officialCodes.length > 0 && !officialCodes.includes(studentCode)) {
      return res.status(403).json({ ok: false, valid: false, error: 'Mã học sinh không thuộc danh sách lớp này. Hãy kiểm tra lại mã thầy/cô đã phát!' });
    }
    res.json({ ok: true, valid: true, student_code: studentCode });
  } catch (err) {
    return serverError(res, err, 'POST /api/classes/verify-student-code');
  }
});

// Chấm điểm câu hỏi riêng của lớp ngay trên máy chủ (tránh lộ đáp án correct_index xuống trình duyệt)
app.post('/api/classes/grade-answer', gradeAnswerLimiter, async (req, res) => {
  try {
    const inviteCode = String(req.body?.invite_code || '').trim().toUpperCase();
    const questionId = String(req.body?.question_id || '').trim();
    const chosenIndex = Number(req.body?.chosen_index);
    if (!inviteCode || !questionId || !Number.isInteger(chosenIndex) || chosenIndex < 0 || chosenIndex > 3) {
      return res.status(400).json({ error: 'Thông tin chấm điểm không hợp lệ.' });
    }
    const [rows] = await db.query('SELECT custom_questions_json, is_open FROM classes WHERE UPPER(invite_code) = ? LIMIT 1', [inviteCode]);
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy phòng lớp.' });
    if (rows[0].is_open === 0) return res.status(403).json({ error: 'Phòng lớp hiện đang đóng.' });
    const qs = parseJsonArray(rows[0].custom_questions_json);
    const q = qs.find(item => String(item.id || '') === questionId);
    if (!q) return res.status(404).json({ error: 'Không tìm thấy câu hỏi trong bộ đề của lớp.' });
    const correctIndex = Math.min(3, Math.max(0, Number(q.correct_index) || 0));
    res.json({
      ok: true,
      is_correct: chosenIndex === correctIndex,
      correct_index: correctIndex,
      explanation: String(q.explanation || 'Đáp án đúng theo bộ câu hỏi của giáo viên.')
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/classes/grade-answer');
  }
});

app.post('/api/classes', requireTeacher, async (req, res) => {
  try {
    const { mode, school_name, class_name, school_level, student_count, teacher_alias, role_title, topic_choice, question_count, duration_mins } = req.body || {};
    const cleanClass = (typeof class_name === 'string' ? class_name : '').trim().toUpperCase();
    if (!cleanClass || cleanClass.length > 30) {
      return res.status(400).json({ error: 'Tên lớp là bắt buộc (tối đa 30 ký tự).' });
    }
    const lvl = VALID_CLASS_LEVELS.includes(school_level) ? school_level : 'thcs';
    const teacher = (typeof teacher_alias === 'string' && teacher_alias.trim() ? teacher_alias.trim() : 'Giáo viên Tin học').slice(0, 120);
    const school = (typeof school_name === 'string' && school_name.trim() ? school_name.trim() : 'Trường học Tỉnh Táo Online').slice(0, 160);
    const inviteCode = `DH-${cleanClass}-${Math.floor(100 + Math.random() * 899)}`;
    const payload = {
      mode: mode || 'teacher',
      school_name: school,
      class_name: cleanClass,
      school_level: lvl,
      student_count: Math.min(200, Math.max(1, Number(student_count) || 40)),
      teacher_alias: teacher,
      role_title: (typeof role_title === 'string' && role_title.trim() ? role_title.trim() : 'Giáo viên chủ nhiệm').slice(0, 80),
      topic_choice: (typeof topic_choice === 'string' && topic_choice.trim() ? topic_choice.trim() : 'Tổng hợp – tất cả chủ đề').slice(0, 120),
      question_count: Math.min(100, Math.max(1, Number(question_count) || 10)),
      duration_mins: Math.min(180, Math.max(5, Number(duration_mins) || 35)),
      invite_code: inviteCode,
      created_by: req.teacher.id
    };
    const [result] = await db.query(
      'INSERT INTO classes (mode, school_name, class_name, school_level, student_count, teacher_alias, role_title, topic_choice, question_count, duration_mins, invite_code, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [payload.mode, payload.school_name, payload.class_name, payload.school_level, payload.student_count, payload.teacher_alias, payload.role_title, payload.topic_choice, payload.question_count, payload.duration_mins, payload.invite_code, payload.created_by]
    );
    res.status(201).json({ id: result.insertId, ...payload });
  } catch (err) {
    return serverError(res, err, 'POST /api/classes');
  }
});


// ============================================================
// ĐẢM BẢO BẢNG MỞ RỘNG & AUDIT LOG
// ============================================================
async function ensureTeacherPortalTables() {
  try {
    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS admin_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        teacher_username VARCHAR(100) NOT NULL,
        action VARCHAR(120) NOT NULL,
        detail VARCHAR(255) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_audit_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } catch (err) {
    console.error('[DB init teacher portal tables]', err.message);
  }
}

async function writeAuditLog(username, action, detail) {
  try {
    await db.query(
      'INSERT INTO admin_audit_logs (teacher_username, action, detail) VALUES (?, ?, ?)',
      [String(username || 'Giáo viên').slice(0, 100), String(action || '').slice(0, 120), String(detail || '').slice(0, 255)]
    );
  } catch (_) {}
}

// ============================================================
// SỬA / XÓA LỚP HỌC (Kiểm tra quyền sở hữu / Admin)
// ============================================================
app.put('/api/classes/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID lớp không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM classes WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
    if (!canManageOwnedById(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể chỉnh sửa lớp học do chính mình tạo (hoặc cần quyền Admin).' });
    }
    const { school_name, class_name, school_level, student_count, teacher_alias, role_title, topic_choice, question_count, duration_mins } = req.body || {};
    const cleanClass = (typeof class_name === 'string' ? class_name : '').trim().toUpperCase();
    if (!cleanClass || cleanClass.length > 30) return res.status(400).json({ error: 'Tên lớp không hợp lệ.' });
    const lvl = VALID_CLASS_LEVELS.includes(school_level) ? school_level : 'thcs';
    await db.query(
      'UPDATE classes SET school_name=?, class_name=?, school_level=?, student_count=?, teacher_alias=?, role_title=?, topic_choice=?, question_count=?, duration_mins=? WHERE id=?',
      [
        String(school_name || 'Trường học Tỉnh Táo Online').slice(0, 160),
        cleanClass,
        lvl,
        Math.min(200, Math.max(1, Number(student_count) || 40)),
        String(teacher_alias || 'Giáo viên Tin học').slice(0, 120),
        String(role_title || 'Giáo viên chủ nhiệm').slice(0, 80),
        String(topic_choice || 'Tổng hợp – tất cả chủ đề').slice(0, 120),
        Math.min(100, Math.max(1, Number(question_count) || 10)),
        Math.min(180, Math.max(5, Number(duration_mins) || 35)),
        id
      ]
    );
    await writeAuditLog(req.teacher?.username, 'Cập nhật lớp học', cleanClass);
    res.json({ ok: true, id, class_name: cleanClass });
  } catch (err) {
    return serverError(res, err, 'PUT /api/classes/:id');
  }
});

app.delete('/api/classes/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID lớp không hợp lệ.' });
    const [existing] = await db.query('SELECT class_name, created_by FROM classes WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
    if (!canManageOwnedById(req, existing[0].created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể xóa lớp học do chính mình tạo (hoặc cần quyền Admin).' });
    }
    await db.query('DELETE FROM classes WHERE id = ?', [id]);
    await writeAuditLog(req.teacher?.username, 'Xóa lớp học', existing[0]?.class_name || `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/classes/:id');
  }
});

// ============================================================
// ĐỀ KIỂM TRA (teacher_exams)
// ============================================================
app.get('/api/teacher/exams', requireTeacher, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM teacher_exams ORDER BY created_at DESC LIMIT 100');
    res.json(rows);
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/exams');
  }
});

app.post('/api/teacher/exams', requireTeacher, async (req, res) => {
  try {
    const { title, topic_slug, question_count, ratio_biet, ratio_hieu, ratio_vandung, duration_mins, question_ids } = req.body || {};
    const cleanTitle = String(title || 'Đề kiểm tra An toàn số').trim().slice(0, 200);
    const qCount = toSafeInt(question_count, 10, 1, 100);
    const rBiet = toSafeInt(ratio_biet, 30, 0, 100);
    const rHieu = toSafeInt(ratio_hieu, 30, 0, 100);
    const rVd = toSafeInt(ratio_vandung, 40, 0, 100);
    const dur = toSafeInt(duration_mins, 20, 5, 180);
    const idsJson = JSON.stringify(Array.isArray(question_ids) ? question_ids : []);
    const [result] = await db.query(
      'INSERT INTO teacher_exams (title, topic_slug, question_count, ratio_biet, ratio_hieu, ratio_vandung, duration_mins, question_ids_json, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [cleanTitle, String(topic_slug || 'ALL').slice(0, 50), qCount, rBiet, rHieu, rVd, dur, idsJson, req.teacher?.username || null]
    );
    await writeAuditLog(req.teacher?.username, 'Tạo đề kiểm tra', `${cleanTitle} (${qCount} câu)`);
    res.status(201).json({
      id: result.insertId,
      title: cleanTitle,
      topic_slug: String(topic_slug || 'ALL').slice(0, 50),
      question_count: qCount,
      ratio_biet: rBiet,
      ratio_hieu: rHieu,
      ratio_vandung: rVd,
      duration_mins: dur,
      question_ids_json: idsJson
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/exams');
  }
});

app.delete('/api/teacher/exams/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID đề không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM teacher_exams WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy đề kiểm tra.' });
    if (!canManageOwnedByUsername(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể xóa đề kiểm tra do mình tạo (hoặc cần quyền Admin).' });
    }
    await db.query('DELETE FROM teacher_exams WHERE id = ?', [id]);
    await writeAuditLog(req.teacher?.username, 'Xóa đề kiểm tra', `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/teacher/exams/:id');
  }
});

// ============================================================
// GIAO NHIỆM VỤ (teacher_assignments)
// ============================================================
app.get('/api/teacher/assignments', requireTeacher, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM teacher_assignments ORDER BY created_at DESC LIMIT 200');
    res.json(rows.map(r => ({
      id: r.id,
      code: r.code,
      exam_id: r.exam_id,
      title: r.title,
      topic_slug: r.topic_slug,
      className: r.class_name,
      room_code: r.room_code,
      count: r.question_count,
      duration: r.duration_mins,
      deadline: r.due_date || '',
      active: Boolean(r.is_active),
      created_at: r.created_at
    })));
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/assignments');
  }
});

app.get('/api/assignments/by-code/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) return res.status(400).json({ error: 'Thiếu mã nhiệm vụ.' });
    const [rows] = await db.query('SELECT id, code, title, topic_slug, class_name, room_code, question_count, duration_mins, due_date, is_active FROM teacher_assignments WHERE code = ? AND is_active = 1 LIMIT 1', [code]);
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ đang mở.' });
    res.json(rows[0]);
  } catch (err) {
    return serverError(res, err, 'GET /api/assignments/by-code/:code');
  }
});

app.post('/api/teacher/assignments', requireTeacher, async (req, res) => {
  try {
    const { code, exam_id, title, topic_slug, className, room_code, count, duration, deadline, active } = req.body || {};
    const cleanCode = String(code || `NV-${Math.random().toString(36).slice(2, 6).toUpperCase()}`).trim().toUpperCase().slice(0, 40);
    const cleanTitle = String(title || 'Nhiệm vụ An toàn số').trim().slice(0, 200);
    const qCount = Math.min(100, Math.max(1, Number(count) || 10));
    const dur = Math.min(180, Math.max(5, Number(duration) || 20));
    const isAct = active === false ? 0 : 1;
    const [result] = await db.query(
      'INSERT INTO teacher_assignments (code, exam_id, title, topic_slug, class_name, room_code, question_count, duration_mins, due_date, is_active, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        cleanCode,
        exam_id ? Number(exam_id) : null,
        cleanTitle,
        String(topic_slug || 'ALL').slice(0, 50),
        String(className || 'Tất cả lớp').slice(0, 60),
        room_code ? String(room_code).trim().toUpperCase().slice(0, 40) : null,
        qCount,
        dur,
        deadline ? String(deadline).slice(0, 40) : null,
        isAct,
        req.teacher?.username || null
      ]
    );
    await writeAuditLog(req.teacher?.username, 'Giao nhiệm vụ', `${cleanTitle} (${cleanCode})`);
    res.status(201).json({
      id: result.insertId,
      code: cleanCode,
      title: cleanTitle,
      className: String(className || 'Tất cả lớp').slice(0, 60),
      count: qCount,
      duration: dur,
      deadline: deadline ? String(deadline).slice(0, 40) : '',
      active: Boolean(isAct)
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/assignments');
  }
});

app.patch('/api/teacher/assignments/:id/toggle', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID nhiệm vụ không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM teacher_assignments WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
    if (!canManageOwnedByUsername(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể thay đổi nhiệm vụ do mình tạo (hoặc cần quyền Admin).' });
    }
    await db.query('UPDATE teacher_assignments SET is_active = IF(is_active = 1, 0, 1) WHERE id = ?', [id]);
    const [rows] = await db.query('SELECT is_active, code FROM teacher_assignments WHERE id = ?', [id]);
    await writeAuditLog(req.teacher?.username, 'Đổi trạng thái nhiệm vụ', rows[0]?.code || `ID ${id}`);
    res.json({ ok: true, id, active: Boolean(rows[0]?.is_active) });
  } catch (err) {
    return serverError(res, err, 'PATCH /api/teacher/assignments/:id/toggle');
  }
});

app.delete('/api/teacher/assignments/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID nhiệm vụ không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM teacher_assignments WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ.' });
    if (!canManageOwnedByUsername(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể xóa nhiệm vụ do mình tạo (hoặc cần quyền Admin).' });
    }
    await db.query('DELETE FROM teacher_assignments WHERE id = ?', [id]);
    await writeAuditLog(req.teacher?.username, 'Xóa nhiệm vụ', `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/teacher/assignments/:id');
  }
});

// ============================================================
// NHẬT KÝ QUẢN TRỊ (admin_audit_logs)
// ============================================================
app.get('/api/teacher/audit-logs', requireTeacher, async (req, res) => {
  try {
    const isAdm = req.teacher.role === 'admin';
    const [rows] = isAdm
      ? await db.query('SELECT id, teacher_username, action, detail, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 80')
      : await db.query('SELECT id, teacher_username, action, detail, created_at FROM admin_audit_logs WHERE teacher_username = ? ORDER BY created_at DESC LIMIT 80', [req.teacher.username]);
    res.json(rows.map(r => ({
      id: r.id,
      user: r.teacher_username,
      action: r.action,
      detail: r.detail || '',
      time: new Date(r.created_at).toLocaleString('vi-VN')
    })));
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/audit-logs');
  }
});

app.post('/api/teacher/audit-logs', requireTeacher, gradeAnswerLimiter, async (req, res) => {
  try {
    const cleanAction = String(req.body?.action || '').trim().slice(0, 120);
    const cleanDetail = String(req.body?.detail || '').trim().slice(0, 300);
    if (cleanAction.length < 2) return res.status(400).json({ error: 'Hành động nhật ký không hợp lệ.' });
    await writeAuditLog(req.teacher?.username, cleanAction, cleanDetail);
    res.status(201).json({ ok: true });
  } catch (err) {
    return serverError(res, err, 'POST /api/teacher/audit-logs');
  }
});

// ============================================================
// QUẢN LÝ TÀI KHOẢN GIÁO VIÊN & ADMIN (CHỈ ADMIN)
// ============================================================
app.get('/api/admin/users', requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, username, full_name, role, provider, status, school_name, is_active, created_at FROM teachers ORDER BY FIELD(role, "admin", "teacher"), created_at DESC'
    );
    res.json(rows.map(r => ({
      ...r,
      provider: r.provider || 'local',
      status: r.status || (r.is_active ? 'active' : 'locked'),
      is_active: Boolean(r.is_active)
    })));
  } catch (err) {
    return serverError(res, err, 'GET /api/admin/users');
  }
});

app.post('/api/admin/users', requireAdmin, async (req, res) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.full_name || '').trim().slice(0, 120) || 'Giáo viên';
    const role = req.body?.role === 'admin' ? 'admin' : 'teacher';
    const provider = req.body?.provider === 'google' ? 'google' : 'local';
    const status = ['active', 'pending', 'locked'].includes(req.body?.status) ? req.body.status : 'active';
    const isActive = status === 'active' ? 1 : 0;
    const schoolName = String(req.body?.school_name || '').trim().slice(0, 160);

    if (!/^[a-zA-Z0-9._@+-]{3,50}$/.test(username)) {
      return res.status(400).json({ error: 'Tên đăng nhập / Email Google không hợp lệ (3–50 ký tự).' });
    }
    const rawPass = provider === 'google' && !password ? crypto.randomBytes(16).toString('hex') : password;
    if (rawPass.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải dài tối thiểu 6 ký tự.' });
    }

    const hash = await bcrypt.hash(rawPass, 10);
    const [result] = await db.query(
      'INSERT INTO teachers (username, password_hash, full_name, role, provider, status, school_name, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [username, hash, fullName, role, provider, status, schoolName, isActive]
    );
    await writeAuditLog(req.teacher.username, 'Tạo tài khoản', `${username} (${role}/${provider})`);
    res.status(201).json({
      id: result.insertId,
      username,
      full_name: fullName,
      role,
      provider,
      status,
      school_name: schoolName,
      is_active: Boolean(isActive)
    });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Tên đăng nhập này đã tồn tại.' });
    }
    return serverError(res, err, 'POST /api/admin/users');
  }
});

app.put('/api/admin/users/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tài khoản không hợp lệ.' });

    const [existing] = await db.query('SELECT id, username, role FROM teachers WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });

    const fullName = String(req.body?.full_name || '').trim().slice(0, 120) || existing[0].username;
    const role = req.body?.role === 'admin' ? 'admin' : 'teacher';
    const provider = req.body?.provider === 'google' ? 'google' : 'local';
    const schoolName = String(req.body?.school_name || '').trim().slice(0, 160);
    const status = ['active', 'pending', 'locked'].includes(req.body?.status)
      ? req.body.status
      : (req.body?.is_active === false || req.body?.is_active === 0 ? 'locked' : 'active');
    const isActive = status === 'active' ? 1 : 0;
    const newPassword = String(req.body?.password || '');

    if (id === req.teacher.id && (!isActive || role !== 'admin')) {
      return res.status(400).json({ error: 'Không thể tự khóa hoặc hạ quyền tài khoản Admin đang đăng nhập.' });
    }

    if (newPassword) {
      if (newPassword.length < 6) return res.status(400).json({ error: 'Mật khẩu mới tối thiểu 6 ký tự.' });
      const hash = await bcrypt.hash(newPassword, 10);
      await db.query(
        'UPDATE teachers SET full_name=?, role=?, provider=?, status=?, school_name=?, is_active=?, password_hash=? WHERE id=?',
        [fullName, role, provider, status, schoolName, isActive, hash, id]
      );
    } else {
      await db.query(
        'UPDATE teachers SET full_name=?, role=?, provider=?, status=?, school_name=?, is_active=? WHERE id=?',
        [fullName, role, provider, status, schoolName, isActive, id]
      );
    }

    invalidateTeacherStatusCache(id);
    await writeAuditLog(req.teacher.username, 'Cập nhật tài khoản', `${existing[0].username} (${role}, ${status})`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'PUT /api/admin/users/:id');
  }
});

app.patch('/api/admin/users/:id/status', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').trim();
    if (!Number.isInteger(id) || id <= 0 || !['active', 'pending', 'locked'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái tài khoản không hợp lệ.' });
    }
    if (id === req.teacher.id && status !== 'active') {
      return res.status(400).json({ error: 'Không thể tự khóa tài khoản Admin đang đăng nhập.' });
    }
    const isActive = status === 'active' ? 1 : 0;
    await db.query('UPDATE teachers SET status = ?, is_active = ? WHERE id = ?', [status, isActive, id]);
    invalidateTeacherStatusCache(id);
    const [[u]] = await db.query('SELECT username FROM teachers WHERE id = ?', [id]);
    await writeAuditLog(req.teacher.username, status === 'active' ? 'Duyệt / Mở khóa tài khoản' : 'Khóa tài khoản', u?.username || `ID ${id}`);
    res.json({ ok: true, id, status, is_active: Boolean(isActive) });
  } catch (err) {
    return serverError(res, err, 'PATCH /api/admin/users/:id/status');
  }
});

app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tài khoản không hợp lệ.' });
    if (id === req.teacher.id) {
      return res.status(400).json({ error: 'Không thể tự xóa tài khoản đang đăng nhập.' });
    }
    const [existing] = await db.query('SELECT username FROM teachers WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
    await db.query('DELETE FROM teachers WHERE id = ?', [id]);
    invalidateTeacherStatusCache(id);
    await writeAuditLog(req.teacher.username, 'Xóa tài khoản', existing[0].username);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/admin/users/:id');
  }
});

// ============================================================
// QUẢN LÝ CHỦ ĐỀ, KHÓA/MỞ CHỦ ĐỀ, TÀI LIỆU & CẤU HÌNH HỆ THỐNG
// ============================================================
app.put('/api/topics/:slug', requireAdmin, async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!VALID_TOPICS.includes(slug)) return res.status(400).json({ error: 'Chủ đề không hợp lệ.' });
    const title = String(req.body?.title || '').trim().slice(0, 120);
    const landName = String(req.body?.land_name || '').trim().slice(0, 120);
    const description = String(req.body?.description || '').trim().slice(0, 600);
    if (!title || !landName) return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên chủ đề và tên vùng đất.' });
    await db.query('UPDATE topics SET title=?, land_name=?, description=? WHERE slug=?', [title, landName, description, slug]);
    await writeAuditLog(req.teacher.username, 'Cập nhật chủ đề', `${slug}: ${landName}`);
    res.json({ ok: true, slug, title, land_name: landName, description });
  } catch (err) {
    return serverError(res, err, 'PUT /api/topics/:slug');
  }
});

app.get('/api/topic-controls', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT topic_slug, is_locked, deadline, updated_by, updated_at FROM topic_controls');
    const [[unlockRow]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'unlock_mode' LIMIT 1");
    const controls = {};
    VALID_TOPICS.forEach(slug => {
      controls[slug] = { locked: false, deadline: '' };
    });
    (rows || []).forEach(r => {
      controls[r.topic_slug] = {
        locked: Boolean(r.is_locked),
        deadline: r.deadline || '',
        updated_by: r.updated_by || null,
        updated_at: r.updated_at || null
      };
    });
    res.json({ unlock_mode: unlockRow?.setting_value || 'free', controls });
  } catch (err) {
    return serverError(res, err, 'GET /api/topic-controls');
  }
});

app.put('/api/topic-controls/:slug', requireAdmin, async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!VALID_TOPICS.includes(slug)) return res.status(400).json({ error: 'Chủ đề không hợp lệ.' });
    const isLocked = req.body?.locked ? 1 : 0;
    const deadline = String(req.body?.deadline || '').trim().slice(0, 40);
    await db.query(
      `INSERT INTO topic_controls (topic_slug, is_locked, deadline, updated_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_locked = VALUES(is_locked), deadline = VALUES(deadline), updated_by = VALUES(updated_by)`,
      [slug, isLocked, deadline, req.teacher.username]
    );
    await writeAuditLog(req.teacher.username, isLocked ? 'Khóa chủ đề' : 'Mở chủ đề', `${slug}${deadline ? ' (Hạn: ' + deadline + ')' : ''}`);
    res.json({ ok: true, topic_slug: slug, locked: Boolean(isLocked), deadline });
  } catch (err) {
    return serverError(res, err, 'PUT /api/topic-controls/:slug');
  }
});

app.get('/api/materials', async (req, res) => {
  try {
    const teacher = optionalTeacher(req);
    const showAll = teacher && String(req.query?.all || '') === '1';
    const sql = showAll
      ? 'SELECT * FROM teaching_materials ORDER BY created_at DESC'
      : 'SELECT * FROM teaching_materials WHERE visible_to_students = 1 ORDER BY created_at DESC';
    const [rows] = await db.query(sql);
    res.json(rows.map(r => ({ ...r, visible_to_students: Boolean(r.visible_to_students) })));
  } catch (err) {
    return serverError(res, err, 'GET /api/materials');
  }
});

app.post('/api/materials', requireTeacher, async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim().slice(0, 200);
    const type = String(req.body?.type || 'giaon').trim().slice(0, 30);
    const schoolLevel = String(req.body?.school_level || 'ALL').trim().slice(0, 20);
    const topicSlug = String(req.body?.topic_slug || 'ALL').trim().slice(0, 50);
    const url = String(req.body?.url || '').trim().slice(0, 1000);
    const description = String(req.body?.description || '').trim().slice(0, 1500);
    const visible = req.body?.visible_to_students === false ? 0 : 1;

    if (!title || !url) return res.status(400).json({ error: 'Vui lòng nhập tiêu đề và đường dẫn tài liệu.' });
    if (!isSafeUrl(url)) return res.status(400).json({ error: 'Đường dẫn tài liệu không hợp lệ (chỉ chấp nhận https://, http:// hoặc docs/...).' });

    const [result] = await db.query(
      'INSERT INTO teaching_materials (title, type, school_level, topic_slug, url, description, visible_to_students, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, type, schoolLevel, topicSlug, url, description, visible, req.teacher.username]
    );
    await writeAuditLog(req.teacher.username, 'Thêm tài liệu dạy học', title);
    res.status(201).json({
      id: result.insertId,
      title,
      type,
      school_level: schoolLevel,
      topic_slug: topicSlug,
      url,
      description,
      visible_to_students: Boolean(visible),
      created_by: req.teacher.username
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/materials');
  }
});

app.put('/api/materials/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tài liệu không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM teaching_materials WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy học liệu cần cập nhật.' });
    if (!canManageOwnedByUsername(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể chỉnh sửa học liệu do chính mình tải lên (hoặc cần quyền Admin).' });
    }
    const title = String(req.body?.title || '').trim().slice(0, 200);
    const type = String(req.body?.type || 'giaon').trim().slice(0, 30);
    const schoolLevel = String(req.body?.school_level || 'ALL').trim().slice(0, 20);
    const topicSlug = String(req.body?.topic_slug || 'ALL').trim().slice(0, 50);
    const url = String(req.body?.url || '').trim().slice(0, 1000);
    const description = String(req.body?.description || '').trim().slice(0, 1500);
    const visible = req.body?.visible_to_students === false ? 0 : 1;
    if (!title || !url) return res.status(400).json({ error: 'Thiếu tiêu đề hoặc đường dẫn tài liệu.' });
    if (!isSafeUrl(url)) return res.status(400).json({ error: 'Đường dẫn tài liệu không hợp lệ (chỉ chấp nhận https://, http:// hoặc docs/...).' });
    await db.query(
      'UPDATE teaching_materials SET title=?, type=?, school_level=?, topic_slug=?, url=?, description=?, visible_to_students=? WHERE id=?',
      [title, type, schoolLevel, topicSlug, url, description, visible, id]
    );
    await writeAuditLog(req.teacher.username, 'Cập nhật tài liệu', title);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'PUT /api/materials/:id');
  }
});

app.delete('/api/materials/:id', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID tài liệu không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, title, created_by FROM teaching_materials WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy học liệu cần xóa.' });
    if (!canManageOwnedByUsername(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể xóa học liệu do chính mình tải lên (hoặc cần quyền Admin).' });
    }
    await db.query('DELETE FROM teaching_materials WHERE id = ?', [id]);
    await writeAuditLog(req.teacher.username, 'Xóa tài liệu dạy học', existing.title || `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/materials/:id');
  }
});

const DEFAULT_CERT_TEMPLATES = [
  { tier: 'Xuất sắc', minPct: 90, icon: '🏆', title: 'HIỆP SĨ CÔNG DÂN SỐ XUẤT SẮC', note: 'Xuất sắc làm chủ toàn diện 5 kỹ năng an toàn trên không gian mạng!' },
  { tier: 'Giỏi', minPct: 80, icon: '🥇', title: 'CHIẾN BINH CÔNG DÂN SỐ GIỎI', note: 'Nắm vững kỹ năng bảo vệ tài khoản, phòng tránh lừa đảo và ứng xử văn minh!' },
  { tier: 'Khá', minPct: 65, icon: '🥈', title: 'CÔNG DÂN SỐ NĂNG ĐỘNG (KHÁ)', note: 'Nền tảng an toàn số tốt — tiếp tục rèn luyện để đạt mức Giỏi và Xuất sắc!' },
  { tier: 'Trung bình', minPct: 50, icon: '📘', title: 'NGƯỜI KHÁM PHÁ THẾ GIỚI SỐ', note: 'Đã hoàn thành nhiệm vụ — hãy ôn thêm Cẩm nang 62 trang để nâng cao điểm số!' },
  { tier: 'Kém', minPct: 0, icon: '🌱', title: 'GIẤY KHEN KHUYẾN KHÍCH', note: 'Cảm ơn em đã tham gia rèn luyện! Hãy xem lại giải thích từng câu và thử lại để nâng cao thành tích nhé!' }
];

const DEFAULT_MEDIA_LIBRARY = {
  regions: [
    { slug: 'password', name: 'Vùng 1: Pháo Đài Mật Khẩu', image: 'assets/topic-password-3d.jpg' },
    { slug: 'scam', name: 'Vùng 2: Chợ Tin Giả', image: 'assets/topic-scam-3d.jpg' },
    { slug: 'privacy', name: 'Vùng 3: Kho Lưu Trữ Cá Nhân', image: 'assets/topic-privacy-3d.jpg' },
    { slug: 'netiquette', name: 'Vùng 4: Quảng Trường Giao Tiếp', image: 'assets/topic-netiquette-3d.jpg' },
    { slug: 'copyright', name: 'Vùng 5: Thư Viện Sáng Tạo', image: 'assets/topic-copyright-3d.jpg' }
  ],
  avatars: [
    { id: 'mascot', name: 'Táo Bot 3D (Mascot)', image: 'assets/mascot-robot-3d.jpg' },
    { id: 'teacher-banner', name: 'Cô Giáo 3D (Banner)', image: 'assets/teacher-3d-banner.jpg' },
    { id: 'logo', name: 'Logo Tỉnh Táo Online', image: 'assets/logo-tinh-tao-online.png' }
  ]
};

const DEFAULT_SITE_SETTINGS = {
  unlock_mode: 'free',
  site_title: 'Tỉnh Táo Online — Công Dân Số & An Toàn Mạng',
  site_author: 'Nguyễn Thị Phương Thảo',
  site_email: 'ntphuontthao@gmail.com',
  site_phone: '081261****',
  site_hotline: 'Tổng đài 111',
  site_org: 'Nền tảng Giáo dục Công dân số',
  handbook_url: 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf',
  handbook_note: 'Cẩm nang Công dân số 62 trang — Phiên bản chính thức',
  lesson_plan_url: 'docs/HUONG-DAN-DAY-HOC.md',
  banned_keywords: 'hack nick,lừa đảo nạp thẻ,đồ ngu,cờ bạc,chửi bới,link bẩn',
  google_client_id: '',
  teacher_email_whitelist: '',
  gemini_api_key: '',
  gemini_model: 'gemini-2.5-flash-lite',
  certificate_templates_json: JSON.stringify(DEFAULT_CERT_TEMPLATES),
  media_library_json: JSON.stringify(DEFAULT_MEDIA_LIBRARY)
};

app.get('/api/settings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT setting_key, setting_value FROM site_settings');
    const settings = { ...DEFAULT_SITE_SETTINGS };
    (rows || []).forEach(r => { settings[r.setting_key] = r.setting_value; });
    const rawKey = (settings.gemini_api_key || process.env.GEMINI_API_KEY || '').trim();
    settings.gemini_configured = Boolean(rawKey);
    const teacher = optionalTeacher(req);
    if (teacher && teacher.role === 'admin') {
      settings.gemini_key_masked = rawKey ? `${rawKey.slice(0, 6)}••••••••${rawKey.slice(-4)}` : '';
    } else {
      delete settings.teacher_email_whitelist;
    }
    delete settings.gemini_api_key;
    res.json(settings);
  } catch (err) {
    return serverError(res, err, 'GET /api/settings');
  }
});

app.post('/api/admin/test-gemini', requireAdmin, async (req, res) => {
  try {
    let apiKey = String(req.body?.gemini_api_key || '').trim();
    let model = String(req.body?.gemini_model || '').trim();
    if (!apiKey) {
      const [[kRow]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'gemini_api_key' LIMIT 1");
      apiKey = (kRow?.setting_value || process.env.GEMINI_API_KEY || '').trim();
    }
    if (!model) {
      const [[mRow]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'gemini_model' LIMIT 1");
      model = (mRow?.setting_value || process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite').trim();
    }
    if (!model || /^gemini-3\.5/i.test(model)) {
      model = 'gemini-2.5-flash';
    }
    if (!apiKey) {
      return res.status(400).json({ ok: false, error: 'Chưa nhập GEMINI_API_KEY.' });
    }
    const callGemini = async (mName) => {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Chào ngắn gọn 1 câu bằng tiếng Việt xác nhận Táo Bot 3D đã kết nối Gemini thành công.' }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 80 }
        })
      });
      clearTimeout(timer);
      const data = await apiRes.json().catch(() => ({}));
      return { apiRes, data };
    };

    const tryModels = [...new Set([model, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'].filter(Boolean))];
    let usedModel = tryModels[0];
    let apiRes = null;
    let data = {};
    for (const candidate of tryModels) {
      usedModel = candidate;
      ({ apiRes, data } = await callGemini(candidate));
      if (apiRes.ok) break;
      if (apiRes.status === 403 || /api key not valid|invalid api key/i.test(String(data?.error?.message || ''))) break;
    }

    if (!apiRes?.ok && apiRes?.status !== 403 && !/api key not valid|invalid api key/i.test(String(data?.error?.message || ''))) {
      try {
        const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
        if (listRes.ok) {
          const listJson = await listRes.json().catch(() => ({}));
          const found = (listJson?.models || [])
            .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent') && /^models\/gemini-/i.test(m.name || '') && !/(embedding|imagen|veo|tts|audio|live|image)/i.test(m.name || ''))
            .map(m => m.name.replace(/^models\//, ''))
            .filter(m => !tryModels.includes(m))
            .slice(0, 3);
          for (const candidate of found) {
            usedModel = candidate;
            ({ apiRes, data } = await callGemini(candidate));
            if (apiRes.ok) break;
          }
        }
      } catch (_) {}
    }

    if (apiRes?.ok && usedModel !== model) {
      await db.query("INSERT INTO site_settings (setting_key, setting_value) VALUES ('gemini_model', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)", [usedModel]).catch(() => {});
    }
    if (!apiRes || !apiRes.ok) {
      return res.status(400).json({ ok: false, error: data?.error?.message || `Gemini trả về mã lỗi ${apiRes?.status || 500}. Kiểm tra lại API Key hoặc tên model.` });
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || 'Kết nối thành công!';
    res.json({ ok: true, model: usedModel, reply });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Không kết nối được máy chủ Google Gemini: ' + err.message });
  }
});

app.put('/api/settings', requireTeacher, async (req, res) => {
  try {
    const body = req.body || {};
    const teacherAllowed = ['unlock_mode'];
    const adminAllowed = Object.keys(DEFAULT_SITE_SETTINGS);
    const allowed = req.teacher.role === 'admin' ? adminAllowed : teacherAllowed;

    const updatedKeys = [];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        const raw = body[key];
        let val = typeof raw === 'object' && raw !== null ? JSON.stringify(raw) : String(raw ?? '').trim();
        const maxLen = key.endsWith('_json') ? 12000 : 1000;
        val = val.slice(0, maxLen);
        if (key === 'unlock_mode' && !['free', 'sequential'].includes(val)) val = 'free';
        if ((key === 'handbook_url' || key === 'lesson_plan_url') && val && !isSafeUrl(val)) {
          return res.status(400).json({ error: `Đường dẫn cấu hình ${key} không hợp lệ (chỉ chấp nhận https://, http:// hoặc docs/...).` });
        }
        await db.query(
          'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
          [key, val]
        );
        updatedKeys.push(key);
      }
    }
    if (!updatedKeys.length) {
      return res.status(403).json({ error: 'Không có mục cấu hình hợp lệ hoặc bạn cần quyền Admin để chỉnh sửa cấu hình này.' });
    }
    await writeAuditLog(req.teacher.username, 'Cập nhật cấu hình hệ thống', updatedKeys.join(', '));
    res.json({ ok: true, updated: updatedKeys });
  } catch (err) {
    return serverError(res, err, 'PUT /api/settings');
  }
});

// ============================================================
// KIỂM DUYỆT CỘNG ĐỒNG (MẠNG XÃ HỘI GIẢ LẬP & GÓC SÁNG TẠO)
// ============================================================
async function getBannedKeywordsList() {
  try {
    const [[row]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'banned_keywords' LIMIT 1");
    const raw = row?.setting_value ?? DEFAULT_SITE_SETTINGS.banned_keywords;
    return String(raw).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  } catch (_) {
    return [];
  }
}

app.get('/api/community/posts', async (req, res) => {
  try {
    const teacher = optionalTeacher(req);
    const showAll = teacher && String(req.query?.all || '') === '1';
    const source = ['social', 'studio'].includes(req.query?.source) ? req.query.source : '';
    const status = ['pending', 'approved', 'hidden'].includes(req.query?.status) ? req.query.status : '';
    const where = [];
    const params = [];
    if (!showAll) {
      where.push("status = 'approved'");
    } else if (status) {
      where.push('status = ?');
      params.push(status);
    }
    if (source) {
      where.push('source = ?');
      params.push(source);
    }
    const sql = `SELECT * FROM community_posts ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 200`;
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    return serverError(res, err, 'GET /api/community/posts');
  }
});

app.post('/api/community/posts', communitySubmitLimiter, async (req, res) => {
  try {
    const source = req.body?.source === 'studio' ? 'studio' : 'social';
    const authorAlias = String(req.body?.author_alias || 'Công dân số ẩn danh').trim().slice(0, 80);
    const className = String(req.body?.class_name || '').trim().toUpperCase().slice(0, 30);
    const topicSlug = VALID_TOPICS.includes(req.body?.topic_slug) ? req.body.topic_slug : 'netiquette';
    const title = String(req.body?.title || '').trim().slice(0, 200);
    const content = String(req.body?.content || '').trim().slice(0, 2000);

    if (title.length < 3 || content.length < 5) {
      return res.status(400).json({ error: 'Vui lòng nhập tiêu đề và nội dung đầy đủ.' });
    }
    const banned = await getBannedKeywordsList();
    const hay = `${title} ${content}`.toLowerCase();
    const matched = banned.filter(kw => hay.includes(kw));
    const status = 'pending';

    const [result] = await db.query(
      'INSERT INTO community_posts (source, author_alias, class_name, topic_slug, title, content, status, flagged_keywords) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [source, authorAlias, className, topicSlug, title, content, status, matched.join(', ')]
    );
    res.status(201).json({
      id: result.insertId,
      status,
      flagged_keywords: matched.join(', '),
      message: matched.length
        ? 'Bài viết chứa từ khóa cần kiểm tra và đã gửi tới quản trị viên kiểm duyệt.'
        : 'Đã gửi bài viết thành công! Bài sẽ hiển thị sau khi được kiểm duyệt.'
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/community/posts');
  }
});

app.patch('/api/admin/community/posts/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').trim();
    if (!Number.isInteger(id) || id <= 0 || !['pending', 'approved', 'hidden'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái kiểm duyệt không hợp lệ.' });
    }
    await db.query('UPDATE community_posts SET status = ? WHERE id = ?', [status, id]);
    const labelMap = { approved: 'Duyệt bài cộng đồng', hidden: 'Ẩn bài cộng đồng', pending: 'Chuyển bài chờ duyệt' };
    await writeAuditLog(req.teacher.username, labelMap[status], `Bài viết ID ${id}`);
    res.json({ ok: true, id, status });
  } catch (err) {
    return serverError(res, err, 'PATCH /api/admin/community/posts/:id');
  }
});

app.delete('/api/admin/community/posts/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID bài viết không hợp lệ.' });
    await db.query('DELETE FROM community_posts WHERE id = ?', [id]);
    await writeAuditLog(req.teacher.username, 'Xóa bài cộng đồng', `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/admin/community/posts/:id');
  }
});

// ============================================================
// PHẢN HỒI, GÓP Ý & BÁO CÁO VI PHẠM (ẨN DANH, KHÔNG LƯU PII)
// ============================================================
app.post('/api/feedback', feedbackSubmitLimiter, async (req, res) => {
  try {
    const type = ['violation', 'feedback', 'bug'].includes(req.body?.type) ? req.body.type : 'feedback';
    const senderAlias = String(req.body?.sender_alias || 'Ẩn danh').trim().slice(0, 80);
    const targetRef = String(req.body?.target_ref || '').trim().slice(0, 120);
    const content = String(req.body?.content || '').trim().slice(0, 1500);
    if (content.length < 5) {
      return res.status(400).json({ error: 'Vui lòng nhập nội dung phản hồi hoặc báo cáo (tối thiểu 5 ký tự).' });
    }
    const [result] = await db.query(
      'INSERT INTO feedback_reports (type, sender_alias, target_ref, content, status) VALUES (?, ?, ?, ?, "new")',
      [type, senderAlias, targetRef, content]
    );
    res.status(201).json({ ok: true, id: result.insertId, message: 'Cảm ơn bạn đã gửi phản hồi! Quản trị viên sẽ xem xét sớm nhất.' });
  } catch (err) {
    return serverError(res, err, 'POST /api/feedback');
  }
});

app.get('/api/admin/feedback', requireAdmin, async (req, res) => {
  try {
    const type = ['violation', 'feedback', 'bug'].includes(req.query?.type) ? req.query.type : '';
    const status = ['new', 'in_progress', 'resolved'].includes(req.query?.status) ? req.query.status : '';
    const where = [];
    const params = [];
    if (type) { where.push('type = ?'); params.push(type); }
    if (status) { where.push('status = ?'); params.push(status); }
    const sql = `SELECT * FROM feedback_reports ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY FIELD(status, "new", "in_progress", "resolved"), created_at DESC LIMIT 200`;
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    return serverError(res, err, 'GET /api/admin/feedback');
  }
});

app.patch('/api/admin/feedback/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '').trim();
    const adminNote = String(req.body?.admin_note || '').trim().slice(0, 500);
    if (!Number.isInteger(id) || id <= 0 || !['new', 'in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái phản hồi không hợp lệ.' });
    }
    await db.query('UPDATE feedback_reports SET status = ?, admin_note = ? WHERE id = ?', [status, adminNote, id]);
    await writeAuditLog(req.teacher.username, 'Xử lý phản hồi / báo cáo', `ID ${id} → ${status}`);
    res.json({ ok: true, id, status, admin_note: adminNote });
  } catch (err) {
    return serverError(res, err, 'PATCH /api/admin/feedback/:id');
  }
});

app.delete('/api/admin/feedback/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID phản hồi không hợp lệ.' });
    await db.query('DELETE FROM feedback_reports WHERE id = ?', [id]);
    await writeAuditLog(req.teacher.username, 'Xóa phản hồi / báo cáo', `ID ${id}`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/admin/feedback/:id');
  }
});

// ============================================================
// ============================================================
// SAO LƯU & KHÔI PHỤC DỮ LIỆU 1 CHẠM (BACKUP / RESTORE JSON)
// ============================================================
const BACKUP_ALLOWED_SETTINGS = [
  'banned_keywords', 'site_author', 'site_email', 'site_phone', 'site_hotline', 'site_org',
  'handbook_url', 'handbook_note', 'lesson_plan_url',
  'media_library_json', 'certificate_templates_json',
  'google_client_id', 'teacher_email_whitelist', 'gemini_model'
];

app.get('/api/admin/backup', requireAdmin, async (req, res) => {
  try {
    const [settingRows] = await db.query('SELECT setting_key, setting_value FROM site_settings');
    const settings = {};
    settingRows.forEach(r => {
      if (BACKUP_ALLOWED_SETTINGS.includes(r.setting_key)) {
        settings[r.setting_key] = r.setting_value;
      }
    });
    const [questions] = await db.query(
      'SELECT topic_slug, school_level, difficulty, question_text, option_a, option_b, option_c, option_d, correct_index, explanation, hint FROM questions ORDER BY id ASC'
    );
    const [topics] = await db.query('SELECT slug, title, land_name, description, order_index FROM topics ORDER BY order_index ASC');
    let topicControls = [];
    try {
      const [tcRows] = await db.query('SELECT topic_slug, is_locked, deadline FROM topic_controls');
      topicControls = tcRows;
    } catch (_) {}
    let materials = [];
    try {
      const [matRows] = await db.query(
        'SELECT title, type, school_level, topic_slug, url, description, visible_to_students FROM teaching_materials ORDER BY id ASC'
      );
      materials = matRows.map(m => ({ ...m, visible_to_students: Boolean(m.visible_to_students) }));
    } catch (_) {}

    const snapshot = {
      meta: {
        app: 'tinhtaoonline',
        version: '2.1',
        exported_at: new Date().toISOString(),
        exported_by: req.teacher?.username || 'admin',
        note: 'Bản sao lưu tự động hệ thống Tỉnh Táo Online (không bao gồm khóa bí mật GEMINI_API_KEY hay mật khẩu).'
      },
      settings,
      topics,
      topic_controls: topicControls,
      questions,
      materials
    };

    await writeAuditLog(
      req.teacher?.username || 'admin',
      'Sao lưu dữ liệu hệ thống (JSON)',
      `${questions.length} câu hỏi, ${materials.length} tài liệu, ${Object.keys(settings).length} cấu hình`
    );
    res.json(snapshot);
  } catch (err) {
    return serverError(res, err, 'GET /api/admin/backup');
  }
});

app.post('/api/admin/restore', requireAdmin, async (req, res) => {
  try {
    const payload = req.body || {};
    const snapshot = payload.snapshot || payload;
    const mode = payload.mode === 'replace' ? 'replace' : 'merge';
    if (!snapshot || typeof snapshot !== 'object' || snapshot.meta?.app !== 'tinhtaoonline') {
      return res.status(400).json({ error: 'File sao lưu không hợp lệ (không đúng định dạng Tỉnh Táo Online JSON).' });
    }

    let restoredSettings = 0;
    if (snapshot.settings && typeof snapshot.settings === 'object') {
      for (const [k, v] of Object.entries(snapshot.settings)) {
        if (!BACKUP_ALLOWED_SETTINGS.includes(k)) continue;
        let strVal = typeof v === 'string' ? v : JSON.stringify(v);
        if (k === 'gemini_model' && /^gemini-3\.5/i.test(strVal)) strVal = 'gemini-3.1-flash-lite';
        await db.query(
          'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
          [k, strVal]
        );
        restoredSettings++;
      }
    }

    let restoredTopics = 0;
    if (Array.isArray(snapshot.topics)) {
      for (const t of snapshot.topics) {
        if (!t || !VALID_TOPICS.includes(t.slug)) continue;
        await db.query(
          'UPDATE topics SET title = ?, land_name = ?, description = ? WHERE slug = ?',
          [String(t.title || '').slice(0, 150), String(t.land_name || '').slice(0, 150), String(t.description || '').slice(0, 500), t.slug]
        );
        restoredTopics++;
      }
    }

    let restoredTopicControls = 0;
    if (Array.isArray(snapshot.topic_controls)) {
      for (const tc of snapshot.topic_controls) {
        if (!tc || !VALID_TOPICS.includes(tc.topic_slug)) continue;
        await db.query(
          `INSERT INTO topic_controls (topic_slug, is_locked, deadline, updated_by)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE is_locked = VALUES(is_locked), deadline = VALUES(deadline), updated_by = VALUES(updated_by)`,
          [tc.topic_slug, tc.is_locked ? 1 : 0, String(tc.deadline || '').slice(0, 40), req.teacher?.username || 'admin']
        );
        restoredTopicControls++;
      }
    }

    let restoredQuestions = 0;
    let skippedQuestions = 0;
    if (Array.isArray(snapshot.questions) && snapshot.questions.length) {
      if (mode === 'replace') {
        await db.query('DELETE FROM questions');
      }
      const [existingQs] = await db.query('SELECT school_level, topic_slug, question_text FROM questions');
      const existingSet = new Set(existingQs.map(q => `${q.school_level}||${q.topic_slug}||${String(q.question_text || '').trim().toLowerCase()}`));

      for (const q of snapshot.questions) {
        if (!q || !VALID_TOPICS.includes(q.topic_slug) || !VALID_LEVELS.includes(q.school_level)) continue;
        const qText = String(q.question_text || '').trim();
        if (!qText || !q.option_a || !q.option_b || !q.option_c) continue;
        const sig = `${q.school_level}||${q.topic_slug}||${qText.toLowerCase()}`;
        if (existingSet.has(sig)) {
          skippedQuestions++;
          continue;
        }
        const diff = ['Biết', 'Hiểu', 'Vận dụng'].includes(q.difficulty) ? q.difficulty : 'Hiểu';
        const cIdx = Math.min(3, Math.max(0, Number(q.correct_index) || 0));
        await db.query(
          `INSERT INTO questions (topic_slug, school_level, difficulty, question_text, option_a, option_b, option_c, option_d, correct_index, explanation, hint)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            q.topic_slug, q.school_level, diff, qText,
            String(q.option_a || ''), String(q.option_b || ''), String(q.option_c || ''), String(q.option_d || ''),
            cIdx, String(q.explanation || ''), String(q.hint || '')
          ]
        );
        existingSet.add(sig);
        restoredQuestions++;
      }
    }

    let restoredMaterials = 0;
    if (Array.isArray(snapshot.materials) && snapshot.materials.length) {
      if (mode === 'replace') {
        await db.query('DELETE FROM teaching_materials');
      }
      const [existingMats] = await db.query('SELECT title, url FROM teaching_materials');
      const matSet = new Set(existingMats.map(m => `${String(m.title || '').trim().toLowerCase()}||${String(m.url || '').trim().toLowerCase()}`));
      for (const m of snapshot.materials) {
        if (!m) continue;
        const title = String(m.title || '').trim().slice(0, 200);
        const url = String(m.url || '').trim().slice(0, 1000);
        if (!title || !url) continue;
        const sig = `${title.toLowerCase()}||${url.toLowerCase()}`;
        if (matSet.has(sig)) continue;
        const mType = String(m.type || m.category || 'giaon').trim().slice(0, 30);
        const mLvl = String(m.school_level || 'ALL').trim().slice(0, 20);
        const mTopic = String(m.topic_slug || 'ALL').trim().slice(0, 50);
        const mDesc = String(m.description || '').trim().slice(0, 1500);
        const mVis = m.visible_to_students === false || m.visible_to_students === 0 ? 0 : 1;
        await db.query(
          'INSERT INTO teaching_materials (title, type, school_level, topic_slug, url, description, visible_to_students, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [title, mType, mLvl, mTopic, url, mDesc, mVis, req.teacher?.username || 'admin']
        );
        matSet.add(sig);
        restoredMaterials++;
      }
    }

    await writeAuditLog(
      req.teacher?.username || 'admin',
      'Khôi phục dữ liệu từ sao lưu JSON',
      `Chế độ ${mode}: +${restoredSettings} cấu hình, +${restoredQuestions} câu hỏi, +${restoredMaterials} tài liệu, +${restoredTopicControls} khóa vùng (bỏ qua ${skippedQuestions} câu trùng)`
    );

    res.json({
      ok: true,
      mode,
      restored_settings: restoredSettings,
      restored_topics: restoredTopics,
      restored_topic_controls: restoredTopicControls,
      restored_questions: restoredQuestions,
      restored_materials: restoredMaterials,
      skipped_questions: skippedQuestions
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/admin/restore');
  }
});

// CHUÔNG THÔNG BÁO QUẢN TRỊ (/api/admin/notifications)
// ============================================================
app.get('/api/admin/notifications', requireTeacher, async (req, res) => {
  try {
    const [[pPosts]] = await db.query("SELECT COUNT(*) AS cnt FROM community_posts WHERE status = 'pending'");
    const [[nFb]] = await db.query("SELECT COUNT(*) AS cnt FROM feedback_reports WHERE status = 'new'");
    const [[pTc]] = await db.query("SELECT COUNT(*) AS cnt FROM teachers WHERE status = 'pending'");
    const [latestFb] = await db.query("SELECT id, type, sender_alias, target_ref, created_at FROM feedback_reports WHERE status = 'new' ORDER BY created_at DESC LIMIT 5");
    const [latestPosts] = await db.query("SELECT id, source, author_alias, title, flagged_keywords, created_at FROM community_posts WHERE status = 'pending' ORDER BY created_at DESC LIMIT 5");

    const pendingPosts = Number(pPosts?.cnt || 0);
    const newFeedback = Number(nFb?.cnt || 0);
    const pendingTeachers = Number(pTc?.cnt || 0);
    res.json({
      total_unread: pendingPosts + newFeedback + pendingTeachers,
      pending_posts: pendingPosts,
      new_feedback: newFeedback,
      pending_teachers: pendingTeachers,
      items: [
        ...latestPosts.map(p => ({
          kind: 'community',
          sec: 'community',
          title: `Bài chờ duyệt (${p.source === 'studio' ? 'Góc Sáng tạo' : 'Mạng xã hội'}): ${p.title}`,
          sub: `${p.author_alias}${p.flagged_keywords ? ' · ⚠️ Từ khóa: ' + p.flagged_keywords : ''}`,
          time: p.created_at
        })),
        ...latestFb.map(f => ({
          kind: 'feedback',
          sec: 'feedback',
          title: `${f.type === 'violation' ? '🚨 Báo cáo vi phạm' : '💬 Góp ý mới'}: ${f.target_ref || 'Hệ thống'}`,
          sub: `Từ: ${f.sender_alias}`,
          time: f.created_at
        }))
      ]
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/admin/notifications');
  }
});

// Chi tiết kết quả & xóa dữ liệu học sinh thử nghiệm
app.get('/api/teacher/students/:id/detail', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID học sinh không hợp lệ.' });
    const [[student]] = await db.query('SELECT * FROM students WHERE id = ? LIMIT 1', [id]);
    if (!student) return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
    const [progress] = await db.query('SELECT * FROM progress WHERE student_id = ? ORDER BY updated_at DESC', [id]);
    const [answers] = await db.query(
      `SELECT a.id, a.question_id, a.topic_slug, a.is_correct, a.created_at, q.question_text, q.difficulty
       FROM answer_log a
       LEFT JOIN questions q ON q.id = a.question_id
       WHERE a.student_id = ?
       ORDER BY a.created_at DESC LIMIT 60`,
      [id]
    );
    res.json({
      student: {
        ...student,
        badges: parseJsonArray(student.badges),
        achievements: parseJsonArray(student.achievements)
      },
      progress,
      answers
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/teacher/students/:id/detail');
  }
});

app.delete('/api/admin/students/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID học sinh không hợp lệ.' });
    const [existing] = await db.query('SELECT nickname, class_name FROM students WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Không tìm thấy học sinh.' });
    await db.query('DELETE FROM students WHERE id = ?', [id]);
    broadcastLeaderboardUpdate();
    await writeAuditLog(req.teacher.username, 'Xóa dữ liệu học sinh', `${existing[0].nickname} (${existing[0].class_name})`);
    res.json({ ok: true, id });
  } catch (err) {
    return serverError(res, err, 'DELETE /api/admin/students/:id');
  }
});

// Bật/tắt mở phòng thi & lưu danh sách mã HS ẩn danh cho lớp (kiểm tra quyền sở hữu / Admin)
app.patch('/api/classes/:id/toggle', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID lớp không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM classes WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
    if (!canManageOwnedById(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể đóng/mở phòng lớp do mình tạo (hoặc cần quyền Admin).' });
    }
    await db.query('UPDATE classes SET is_open = IF(is_open = 1, 0, 1) WHERE id = ?', [id]);
    const [[row]] = await db.query('SELECT class_name, is_open FROM classes WHERE id = ?', [id]);
    await writeAuditLog(req.teacher.username, row?.is_open ? 'Mở phòng lớp học' : 'Đóng phòng lớp học', row?.class_name || `ID ${id}`);
    res.json({ ok: true, id, is_open: Boolean(row?.is_open) });
  } catch (err) {
    return serverError(res, err, 'PATCH /api/classes/:id/toggle');
  }
});

app.put('/api/classes/:id/codes', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID lớp không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM classes WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
    if (!canManageOwnedById(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể cập nhật mã học sinh cho lớp của mình (hoặc cần quyền Admin).' });
    }
    const codes = Array.isArray(req.body?.student_codes) ? req.body.student_codes.slice(0, 200) : [];
    await db.query('UPDATE classes SET student_codes_json = ? WHERE id = ?', [JSON.stringify(codes), id]);
    await writeAuditLog(req.teacher.username, 'Cập nhật mã học sinh ẩn danh', `Lớp ID ${id} (${codes.length} mã)`);
    res.json({ ok: true, id, student_codes: codes });
  } catch (err) {
    return serverError(res, err, 'PUT /api/classes/:id/codes');
  }
});

// Lưu bộ câu hỏi riêng của lớp (từ file CSV / Excel / Word của giáo viên)
app.put('/api/classes/:id/questions', requireTeacher, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID lớp không hợp lệ.' });
    const [[existing]] = await db.query('SELECT id, created_by FROM classes WHERE id = ? LIMIT 1', [id]);
    if (!existing) return res.status(404).json({ error: 'Không tìm thấy lớp học.' });
    if (!canManageOwnedById(req, existing.created_by)) {
      return res.status(403).json({ error: 'Bạn chỉ có thể cập nhật đề cho lớp của mình (hoặc cần quyền Admin).' });
    }
    const rawList = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 120) : [];
    const cleaned = rawList.map((q, idx) => ({
      id: `cls_${id}_${idx + 1}`,
      topic_slug: VALID_TOPICS.includes(q.topic_slug) ? q.topic_slug : 'password',
      difficulty: VALID_DIFFS.includes(q.difficulty) ? q.difficulty : 'Hiểu',
      question_text: String(q.question_text || '').trim().slice(0, 600),
      option_a: String(q.option_a || '').trim().slice(0, 300),
      option_b: String(q.option_b || '').trim().slice(0, 300),
      option_c: String(q.option_c || '').trim().slice(0, 300),
      option_d: String(q.option_d || '').trim().slice(0, 300),
      correct_index: Math.min(3, Math.max(0, Number(q.correct_index) || 0)),
      explanation: String(q.explanation || 'Đáp án đúng theo bộ câu hỏi của giáo viên.').trim().slice(0, 600),
      hint: String(q.hint || '').trim().slice(0, 300)
    })).filter(q => q.question_text.length >= 3 && q.option_a && q.option_b);

    await db.query(
      'UPDATE classes SET custom_questions_json = ?, question_count = ? WHERE id = ?',
      [JSON.stringify(cleaned), cleaned.length || 10, id]
    );
    await writeAuditLog(req.teacher.username, 'Đẩy bộ câu hỏi riêng cho lớp', `Lớp ID ${id} (${cleaned.length} câu)`);
    res.json({ ok: true, id, count: cleaned.length, custom_questions: cleaned });
  } catch (err) {
    return serverError(res, err, 'PUT /api/classes/:id/questions');
  }
});

// Hybrid Chatbot Táo Bot 3D (AI Gemini + Offline fallback, bảo vệ endpoint quản trị bằng JWT)
const createChatbotRouter = require('./routes/chatbot');
app.use('/api/chatbot', createChatbotRouter(requireTeacher));

async function ensureExtendedSchema() {
  await ensureTeacherPortalTables();
  const safeAlter = async (sql) => {
    try { await db.query(sql); } catch (_) {}
  };
  await safeAlter("ALTER TABLE teachers ADD COLUMN full_name VARCHAR(120) NOT NULL DEFAULT 'Giáo viên'");
  await safeAlter("ALTER TABLE teachers ADD COLUMN role ENUM('admin','teacher') NOT NULL DEFAULT 'teacher'");
  await safeAlter("ALTER TABLE teachers ADD COLUMN provider ENUM('local','google') NOT NULL DEFAULT 'local'");
  await safeAlter("ALTER TABLE teachers ADD COLUMN status ENUM('active','pending','locked') NOT NULL DEFAULT 'active'");
  await safeAlter("ALTER TABLE teachers ADD COLUMN school_name VARCHAR(160) NOT NULL DEFAULT ''");
  await safeAlter('ALTER TABLE teachers ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('ALTER TABLE classes ADD COLUMN is_open TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('ALTER TABLE classes ADD COLUMN student_codes_json TEXT NULL');
  await safeAlter('ALTER TABLE classes ADD COLUMN custom_questions_json LONGTEXT NULL');
  await safeAlter('ALTER TABLE classes ADD COLUMN created_by INT DEFAULT NULL');

  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS topic_controls (
        topic_slug VARCHAR(50) NOT NULL PRIMARY KEY,
        is_locked TINYINT(1) NOT NULL DEFAULT 0,
        deadline VARCHAR(40) NOT NULL DEFAULT '',
        updated_by VARCHAR(100) DEFAULT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    for (const slug of VALID_TOPICS) {
      await db.query('INSERT IGNORE INTO topic_controls (topic_slug, is_locked, deadline) VALUES (?, 0, "")', [slug]);
    }

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const [[matCnt]] = await db.query('SELECT COUNT(*) AS cnt FROM teaching_materials');
    if (Number(matCnt?.cnt || 0) === 0) {
      await db.query(
        `INSERT INTO teaching_materials (title, type, school_level, topic_slug, url, description, visible_to_students, created_by) VALUES
         ('Hướng dẫn tổ chức hoạt động dạy học (Tiết 45 phút - 3 cấp học)', 'giaon', 'ALL', 'ALL', 'docs/HUONG-DAN-DAY-HOC.md', 'Kịch bản tiết học 45 phút chi tiết cho Tiểu học, THCS, THPT, bộ câu hỏi thảo luận 5 chủ đề và mẫu phiếu đánh giá.', 1, 'system'),
         ('Cẩm nang Công dân số – An toàn trên không gian mạng (62 trang PDF)', 'khac', 'ALL', 'ALL', 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf', 'Tài liệu học tập đầy đủ 5 chủ đề an toàn mạng, tình huống minh họa, 5 nút xử lý sự cố và Tổng đài 111.', 1, 'system')`
      );
    }

    await db.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(80) NOT NULL PRIMARY KEY,
        setting_value TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    for (const [k, v] of Object.entries(DEFAULT_SITE_SETTINGS)) {
      await db.query('INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)', [k, v]);
    }

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const [[cpCnt]] = await db.query('SELECT COUNT(*) AS cnt FROM community_posts');
    if (Number(cpCnt?.cnt || 0) === 0) {
      await db.query(
        `INSERT INTO community_posts (source, author_alias, class_name, topic_slug, title, content, status, likes_count) VALUES
         ('social', 'CáoBạc8B', '8B', 'scam', 'Cảnh giác tin nhắn mượn tiền từ tài khoản bị hack', 'Hôm qua có người nhắn mượn tiền qua Facebook bạn thân, mình gọi điện xác minh trực tiếp thì hóa ra tài khoản bạn bị chiếm quyền. Mọi người nhớ kiểm chứng nhé!', 'approved', 18),
         ('studio', 'ThỏNgọc5A', '5A', 'password', 'Poster thông điệp: Mật khẩu mạnh như pháo đài', 'Mật khẩu của em gồm chữ hoa, chữ thường, số và ký tự đặc biệt — không dùng ngày sinh và không chia sẻ cho người lạ!', 'pending', 7),
         ('social', 'RồngXanhCyber', '10A1', 'copyright', 'Chia sẻ cách ghi nguồn ảnh Creative Commons (CC BY)', 'Khi làm slide thuyết trình, chúng mình luôn ghi rõ tên tác giả + loại giấy phép CC BY để tôn trọng bản quyền số.', 'approved', 24)`
      );
    }

    await db.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const [[fbCnt]] = await db.query('SELECT COUNT(*) AS cnt FROM feedback_reports');
    if (Number(fbCnt?.cnt || 0) === 0) {
      await db.query(
        `INSERT INTO feedback_reports (type, sender_alias, target_ref, content, status) VALUES
         ('feedback', 'MeoConSố10', 'Vùng 2: Chợ Tin Giả', 'Tình huống Deepfake rất thực tế và dễ hiểu! Em mong có thêm nhiều câu hỏi về lừa đảo qua mã QR.', 'new'),
         ('violation', 'CáoXanh7A', 'Bài đăng cộng đồng #2', 'Báo cáo thử nghiệm kiểm duyệt nội dung và bộ lọc từ khóa trên Mạng xã hội giả lập.', 'new')`
      );
    }

    // Tự động cân bằng độ dài 4 phương án A-D cho 40 câu THCS & THPT trong MySQL (chống chọn lụi theo câu dài nhất)
    try {
      const balPath = path.join(__dirname, 'balanced-questions-data.json');
      const fsSync = require('fs');
      if (fsSync.existsSync(balPath)) {
        const balList = JSON.parse(fsSync.readFileSync(balPath, 'utf8'));
        if (Array.isArray(balList) && balList.length) {
          for (const bq of balList) {
            await db.query(
              `UPDATE questions SET option_a = ?, option_b = ?, option_c = ?, option_d = ?
               WHERE school_level = ? AND question_text = ?`,
              [bq.option_a, bq.option_b, bq.option_c, bq.option_d, bq.school_level, bq.question_text]
            );
          }
        }
      }
    } catch (qSyncErr) {
      console.warn('⚠️ Bỏ qua đồng bộ cân bằng đáp án:', qSyncErr.message);
    }

    // Tự động sửa tên model Gemini cũ không hợp lệ (gemini-3.5-flash-lite / gemini-3.0-flash -> gemini-2.5-flash-lite)
    try {
      const [[gmRow]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'gemini_model' LIMIT 1");
      if (gmRow && gmRow.setting_value && /^gemini-3\.5/i.test(String(gmRow.setting_value).trim())) {
        await db.query("UPDATE site_settings SET setting_value = 'gemini-3.1-flash-lite' WHERE setting_key = 'gemini_model'");
      }
    } catch (_) {}

    // Đồng bộ tên mẫu Giấy Khen (bỏ "CHỨNG NHẬN THAM GIA" -> "GIẤY KHEN KHUYẾN KHÍCH")
    try {
      const [[certRow]] = await db.query("SELECT setting_value FROM site_settings WHERE setting_key = 'certificate_templates_json' LIMIT 1");
      if (certRow && certRow.setting_value && /CHỨNG NHẬN THAM GIA/i.test(certRow.setting_value)) {
        const fixedCertJson = certRow.setting_value.replace(/CHỨNG NHẬN THAM GIA/gi, 'GIẤY KHEN KHUYẾN KHÍCH');
        await db.query("UPDATE site_settings SET setting_value = ? WHERE setting_key = 'certificate_templates_json'", [fixedCertJson]);
      }
    } catch (_) {}

    // Tự động khởi tạo tài khoản Admin mặc định nếu chưa có tài khoản nào trong bảng teachers
    const [[tcCnt]] = await db.query('SELECT COUNT(*) AS cnt FROM teachers');
    if (Number(tcCnt?.cnt || 0) === 0) {
      const defUser = (process.env.DEFAULT_ADMIN_USER || 'admin').trim();
      const defPass = process.env.DEFAULT_ADMIN_PASS || 'Admin@123456';
      const hash = await bcrypt.hash(defPass, 10);
      await db.query(
        'INSERT INTO teachers (username, password_hash, full_name, role, provider, status, school_name, is_active) VALUES (?, ?, ?, "admin", "local", "active", "Đồ án 2 · Tỉnh Táo Online", 1)',
        [defUser, hash, 'Nguyễn Thị Phương Thảo']
      );
      console.log(`🔐 Đã tự động tạo tài khoản Admin khởi tạo: "${defUser}" (hãy đổi mật khẩu sau khi đăng nhập /admin).`);
    }
  } catch (err) {
    console.warn('⚠️ Bỏ qua tự động khởi tạo bảng mở rộng (chưa kết nối MySQL):', err.message);
  }
}

ensureExtendedSchema();
app.listen(PORT, () => {
  console.log(`Tỉnh Táo Online đang chạy tại http://localhost:${PORT} (Trang quản trị: http://localhost:${PORT}/admin)`);
});
