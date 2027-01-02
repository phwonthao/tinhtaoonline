// public/js/tao-bot.js — Táo Bot 3D Hybrid Chatbot (Full 11 Requirements: Chat, History, Catalog Lookup, Consultation Form, Teacher Admin Manager, Call, Excel CSV Export, Anti-Spam)
(function () {
  if (window.__TAO_BOT_LOADED__) return;
  window.__TAO_BOT_LOADED__ = true;

  const LS_HISTORY_KEY = 'tb_chat_history_v1';
  const LS_REQUESTS_KEY = 'tb_support_requests_v1';
  const LS_RATE_KEY = 'tb_rate_timestamps_v1';
  const RATE_WINDOW_MS = 60 * 1000;
  const RATE_MAX_MSGS = 8;

  const URGENT_RE = /(tống tiền|đe dọa|bắt nạt|xâm hại|lộ ảnh|ảnh nhạy cảm|quấy rối|gặp người lạ|cầu cứu|tự hại|bị lừa|mất tiền|111)/i;
  const PII_RE = /(\b0\d{9,10}\b|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}|mật khẩu (của em|của mình|là)\s*[:=])/i;

  const STATUS_META = {
    new: { label: 'Mới', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    contacted: { label: 'Đã liên hệ', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    resolved: { label: 'Đã xử lý', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
  };

  let chatHistory = [];
  let currentMode = 'offline';
  let activePanelTab = 'chat'; // 'chat' | 'consult'
  let isOpen = false;
  let isBusy = false;

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatReplyHtml(text) {
    return escHtml(text)
      .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12px] font-bold text-indigo-700">$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function checkClientRateLimit() {
    const now = Date.now();
    const list = (loadJSON(LS_RATE_KEY, []) || []).filter(ts => now - ts < RATE_WINDOW_MS);
    if (list.length >= RATE_MAX_MSGS) {
      const waitSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - list[0])) / 1000));
      saveJSON(LS_RATE_KEY, list);
      return { limited: true, waitSec, remaining: 0 };
    }
    list.push(now);
    saveJSON(LS_RATE_KEY, list);
    return { limited: false, waitSec: 0, remaining: RATE_MAX_MSGS - list.length };
  }

  function getContext() {
    let role = 'student';
    try {
      if (sessionStorage.getItem('dca_active_role') === 'teacher') role = 'teacher';
    } catch (_) {}
    if (document.body.classList.contains('role-teacher')) role = 'teacher';

    let level = window.__LOCKED_SCHOOL_LEVEL__ || (window.state && window.state.homeLevel) || 'secondary';
    if (!['primary', 'secondary', 'high'].includes(level)) level = 'secondary';
    const nick = (window.state && window.state.student && window.state.student.nickname) ? window.state.student.nickname : '';
    return { role, level, nick };
  }

  function getMascotSrc() {
    const img = document.querySelector('.mascot-avatar');
    return img ? img.getAttribute('src') : 'assets/mascot-robot-3d.jpg';
  }

  // Live catalog lookup from app state (topics, 60 Home questions, 5 map regions, handbook)
  function lookupLiveCatalog(queryText) {
    const tn = normVi(queryText);
    const topics = (window.state && Array.isArray(window.state.topics) && window.state.topics.length)
      ? window.state.topics
      : [
          { slug: 'password', land_name: 'Pháo Đài Mật Khẩu', title: 'Mật khẩu và bảo vệ thiết bị' },
          { slug: 'scam', land_name: 'Chợ Tin Giả', title: 'Phòng tránh lừa đảo trực tuyến' },
          { slug: 'privacy', land_name: 'Kho Lưu Trữ Cá Nhân', title: 'Bảo vệ dữ liệu cá nhân & quyền riêng tư' },
          { slug: 'netiquette', land_name: 'Quảng Trường Giao Tiếp', title: 'Ứng xử văn minh trên mạng' },
          { slug: 'copyright', land_name: 'Thư Viện Sáng Tạo', title: 'Bản quyền số & dùng AI minh bạch' }
        ];
    const allQs = (window.state && Array.isArray(window.state.questions)) ? window.state.questions : [];
    const totalHome = allQs.length || 60;

    if (/(danh muc|catalog|co may vung|bao nhieu cau|khoa hoc|5 chu de|cac chu de|noi dung web|kho hoc lieu)/.test(tn)) {
      const listStr = topics.map((tp, i) => `• **Vùng ${i + 1}: ${tp.land_name || tp.title}** — 4 thử thách tương tác (3 cấp học)`).join('\n');
      return {
        reply: `**Tra cứu kho học liệu Tỉnh Táo Online:**\n• **Trang chủ:** ${totalHome} tình huống chuẩn chia đều 3 cấp học (Tiểu học 20 · THCS 20 · THPT 20).\n• **Bản đồ 5 Vùng đất:**\n${listStr}\n• **Tài liệu bổ trợ:** Cẩm nang 62 trang, 3 Minigame, Phòng Thí Nghiệm Số, Thư viện học liệu và Mạng xã hội.`,
        actions: [
          { type: 'tab', label: 'Mở Bản đồ 5 Vùng', tab: 'world' },
          { type: 'tab', label: 'Về Trang chủ (60 câu)', tab: 'home' }
        ]
      };
    }
    return null;
  }

  function analyzeScamHeuristics(text) {
    const tn = normVi(text);
    const flags = [];
    if (/(http:\/\/|https:\/\/|bit\.ly|tinyurl|t\.me|\.xyz|\.top)/i.test(text) || /(bam vao link|nhan vao link|truy cap link|link nhan qua|link binh chon)/.test(tn)) {
      flags.push('Chứa đường link lạ, link rút gọn hoặc lời dụ bấm link');
    }
    if (/(chuc mung.*trung thuong|trung thuong.*nhan|nhan qua mien phi|tang kim cuong|tang iphone|nap the cao|nhan thuong ngay)/.test(tn)) {
      flags.push('Dùng mồi nhử quà tặng / phần thưởng miễn phí bất ngờ');
    }
    if (/(gui.*otp|doc.*otp|nhap.*otp|cung cap.*otp|gui.*mat khau|nhap.*mat khau|cung cap.*mat khau|chuyen tien ngay|gui cccd|chup cccd|so tai khoan)/.test(tn)) {
      flags.push('Yêu cầu cung cấp mật khẩu, mã OTP, CCCD hoặc chuyển tiền');
    }
    if (/(khoa tai khoan.*trong|trong 5 phut|trong 24h|neu khong se bi khoa|lenh bat|truy to|co quan cong an.*chuyen tien)/.test(tn)) {
      flags.push('Tạo áp lực gấp gáp hoặc mạo danh quản trị viên/cơ quan chức năng');
    }
    return flags;
  }

  function normVi(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/đ/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const STOP_WORDS_VI = new Set([
    'la', 'gi', 'cua', 'cho', 'va', 'hay', 'hoac', 'nhu', 'the', 'nao', 'sao', 'vi',
    'co', 'khong', 'duoc', 'bi', 'khi', 'neu', 'thi', 'voi', 'trong', 'tren', 've',
    'de', 'lam', 'cach', 'huong', 'dan', 'giup', 'minh', 'em', 'toi', 'ban', 'ta',
    'cac', 'nhung', 'mot', 'nhieu', 'nay', 'do', 'kia', 'day', 'rat', 'qua', 'nhe',
    'nha', 'a', 'oi', 'da', 'dang', 'se', 'phai', 'can', 'nen', 'tu', 'den', 'tai',
    'bao', 'nhieu', 'may', 'ai', 'o', 'dau', 'ra', 'vao', 'len', 'xuong', 'het'
  ]);

  function searchQuestionBankRag(rawText) {
    const qs = (window.state && Array.isArray(window.state.questions)) ? window.state.questions : [];
    if (!qs.length) return null;
    const qNorm = normVi(rawText);
    const tokens = qNorm.split(' ').filter(w => w.length >= 2 && !STOP_WORDS_VI.has(w));
    if (tokens.length < 2) return null;

    let best = null;
    let bestScore = 0;
    for (const item of qs) {
      const hay = normVi(`${item.question_text || ''} ${item.explanation || ''} ${item.option_a || ''} ${item.option_b || ''} ${item.option_c || ''} ${item.option_d || ''}`);
      if (!hay) continue;
      let score = 0;
      let hits = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) {
          hits += 1;
          score += tok.length >= 4 ? 2 : 1;
        }
      }
      // Bonus if question text itself matches directly
      const qTextNorm = normVi(item.question_text || '');
      for (const tok of tokens) {
        if (qTextNorm.includes(tok)) score += 1.5;
      }
      const coverage = hits / tokens.length;
      if (hits >= 2 && coverage >= 0.45 && score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    if (!best || bestScore < 4.5) return null;
    const opts = [best.option_a, best.option_b, best.option_c, best.option_d];
    const correctAns = opts[Number(best.correct_index)] || '';
    const explanation = String(best.explanation || '').trim();
    const replyParts = [
      `**Giải đáp theo bộ kiến thức Tỉnh Táo Online:**`,
      correctAns ? `• **Cách xử lý đúng:** ${correctAns}` : '',
      explanation ? `• **Lý giải:** ${explanation}` : ''
    ].filter(Boolean);
    return {
      reply: replyParts.join('\n'),
      slug: best.topic_slug || 'password'
    };
  }

  function analyzePasswordInChat(rawText) {
    // Tìm ứng viên mật khẩu mẫu sau từ khóa "mật khẩu" / "password" / "pass" / "mk"
    const m = rawText.match(/(?:mật khẩu|mat khau|password|pass|\bmk\b)\s*(?:là|la|:|=|mẫu|mau)?\s*["'`“‘]?([^\s"'`”’]+)["'`”’]?/i);
    if (!m || !m[1]) return null;
    const candidate = m[1].replace(/[?,.;:]+$/, '').trim();
    const skipWords = new Set([
      'manh', 'yeu', 'an', 'toan', 'khong', 'ko', 'la', 'gi', 'nao', 'tot', 'nhu',
      'the', 'sao', 'cua', 'em', 'toi', 'minh', 'ban', 'nay', 'do', 'co', 'duoc',
      'bi', 'hack', 'lo', 'quen', 'doi', 'dat', 'tao', 'cach', 'dung', 'chung'
    ]);
    if (candidate.length < 3 || skipWords.has(normVi(candidate))) return null;
    // Chỉ coi là mẫu mật khẩu nếu có ít nhất 1 chữ số, ký tự đặc biệt, hoặc trộn hoa/thường, hoặc nằm trong dấu ngoặc
    const looksLikeSample = /[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(candidate)
      || (/[A-Z]/.test(candidate) && /[a-z]/.test(candidate))
      || /["'`“‘]/.test(rawText);
    if (!looksLikeSample) return null;

    const len = candidate.length;
    const hasLower = /[a-z]/.test(candidate);
    const hasUpper = /[A-Z]/.test(candidate);
    const hasDigit = /\d/.test(candidate);
    const hasSpecial = /[^A-Za-z0-9]/.test(candidate);
    const lower = candidate.toLowerCase();
    const isSequential = /(0123|1234|2345|3456|4567|5678|6789|9876|8765|7654|abcd|qwerty|asdf|zxcv|password|admin|iloveyou)/i.test(lower);
    const isRepeated = /^(.)\1+$/.test(candidate);
    const onlyDigits = /^\d+$/.test(candidate);

    let score = 0;
    if (len >= 12) score += 35;
    else if (len >= 8) score += 20;
    else score += 5;
    if (hasLower) score += 12;
    if (hasUpper) score += 15;
    if (hasDigit) score += 13;
    if (hasSpecial) score += 25;
    if (isSequential) score -= 30;
    if (isRepeated) score -= 35;
    if (onlyDigits && len < 12) score -= 15;
    score = Math.max(0, Math.min(100, score));

    let tier = 'RẤT YẾU';
    let crackTime = 'chưa tới 1 giây';
    if (score >= 85) { tier = 'RẤT MẠNH'; crackTime = 'nhiều thế kỷ'; }
    else if (score >= 65) { tier = 'MẠNH'; crackTime = 'nhiều năm'; }
    else if (score >= 45) { tier = 'TRUNG BÌNH'; crackTime = 'vài ngày đến vài tuần'; }
    else if (score >= 25) { tier = 'YẾU'; crackTime = 'vài giây đến vài phút'; }

    const issues = [];
    if (len < 12) issues.push(`Độ dài mới chỉ **${len} ký tự** (nên từ **12 ký tự** trở lên).`);
    if (!hasUpper) issues.push('Chưa có **chữ in hoa** (A–Z).');
    if (!hasLower) issues.push('Chưa có **chữ thường** (a–z).');
    if (!hasDigit) issues.push('Chưa có **chữ số** (0–9).');
    if (!hasSpecial) issues.push('Chưa có **ký tự đặc biệt** (`@ # $ % ! * ...`).');
    if (isSequential) issues.push('Chứa **dãy ký tự/số liên tiếp quá dễ đoán** (như `1234`, `qwerty`).');
    if (onlyDigits) issues.push('Chỉ toàn chữ số nên công cụ dò mật khẩu bẻ khóa gần như tức thì.');
    if (isRepeated) issues.push('Lặp lại cùng một ký tự.');

    const advice = score >= 65
      ? '**Đánh giá:** Mật khẩu mẫu này có độ an toàn tốt! Nhớ đừng dùng lại cho nhiều tài khoản và hãy bật thêm **xác thực 2 lớp (2FA)**.'
      : `**Cách nâng cấp:** Trộn cụm từ dễ nhớ + chữ hoa + số + ký tự đặc biệt (VD mẫu tham khảo: \`MeoCam#2026!HocTot\`). Lưu ý: chỉ dùng mật khẩu mẫu để thử, **không nhập mật khẩu thật** của bạn nhé!`;

    const detailLines = issues.length
      ? `**Điểm cần khắc phục:**\n• ${issues.join('\n• ')}`
      : '**Tiêu chí đạt chuẩn:** Đủ độ dài, có chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';

    return {
      reply: `**Phân tích mật khẩu mẫu \`${candidate}\`:**\n• **Mức độ:** **${tier}** (${score}/100 điểm) — ước tính bị bẻ khóa trong **${crackTime}**.\n${detailLines}\n${advice}`,
      actions: [
        { type: 'tab', label: 'Mở Máy đo độ mạnh mật khẩu', tab: 'lab' },
        { type: 'land', label: 'Chơi Vùng 1: Pháo Đài Mật Khẩu', slug: 'password' }
      ]
    };
  }

  function getOfflineReply(rawText, ctx) {
    const t = rawText.toLowerCase();
    const tn = normVi(rawText);
    const urgent111 = URGENT_RE.test(rawText) || /(tong tien|de doa|bat nat|xam hai|lo anh|anh nhay cam|quay roi|gap nguoi la|cau cuu|tu hai|bi lua|mat tien)/.test(tn);
    const piiWarning = PII_RE.test(rawText);
    const actions = [];

    if (urgent111) {
      actions.push({ type: 'tel', label: 'Gọi Tổng đài 111 (Miễn phí 24/7)', href: 'tel:111', urgent: true });
      actions.push({ type: 'consult', label: 'Gửi báo cáo / góp ý ẩn danh' });
      const msg = ctx.role === 'teacher'
        ? '**Quy trình hỗ trợ khẩn cấp khi học sinh gặp sự cố mạng:**\n1. **Trấn an học sinh:** Khẳng định lỗi không phải do em.\n2. **Lưu chứng cứ:** Chụp màn hình tin nhắn, tài khoản, thời gian.\n3. **Chặn & báo cáo** tài khoản vi phạm.\n4. **Phối hợp phụ huynh, Ban giám hiệu** và gọi **Tổng đài 111** (miễn phí 24/7).'
        : 'Táo Bot ở đây cùng bạn! Nếu bạn đang lo lắng hay bị đe dọa trên mạng, **lỗi không phải do bạn**. Hãy làm ngay 5 bước an toàn:\n1. **Dừng** trả lời đối phương.\n2. **Không lan truyền** nội dung xấu.\n3. **Lưu** ảnh chụp màn hình làm bằng chứng.\n4. **Báo cáo & chặn** tài khoản xấu.\n5. **Chia sẻ ngay** với cha mẹ, thầy cô hoặc gọi **Tổng đài 111** bên dưới nhé!';
      return { reply: msg, urgent111: true, piiWarning, actions };
    }

    // Nếu người dùng hỏi kiểm tra trực tiếp 1 mật khẩu mẫu (VD: "kiểm tra mật khẩu 1234578 mạnh không")
    const pwEval = analyzePasswordInChat(rawText);
    if (pwEval) {
      return { reply: pwEval.reply, urgent111: false, piiWarning: false, actions: pwEval.actions };
    }

    // Chào hỏi / Cảm ơn / Giới thiệu bản thân
    if (/^(xin chao|chao|hello|hi|hey|alo|chao tao bot|chao ban|good morning|good afternoon|good evening)(\s|$)/.test(tn) && tn.length <= 36) {
      return {
        reply: ctx.role === 'teacher'
          ? 'Xin chào thầy/cô! Mình là **Táo Bot 3D** — trợ lý giáo dục Công dân số. Thầy/cô cần gợi ý **giáo án/hoạt động 15 phút**, **tạo phòng QR**, hay **tra cứu kho 60 câu hỏi & 5 vùng đất** cứ hỏi mình nhé!'
          : 'Chào bạn! Mình là **Táo Bot 3D** — trợ lý an toàn không gian mạng của Tỉnh Táo Online. Bạn đang cần hỏi về **mật khẩu, lừa đảo/OTP, quyền riêng tư, ứng xử văn minh, bản quyền/AI** hay muốn dán một **tin nhắn nghi ngờ** để mình soi giúp nào?',
        urgent111: false, piiWarning, actions: []
      };
    }

    if (/(cam on|thank|thanks|ok cam on|tuyet voi|gioi qua|hay qua)/.test(tn) && tn.length <= 42) {
      return {
        reply: 'Không có gì đâu! Rất vui được đồng hành cùng bạn trên hành trình **Tỉnh Táo Online**. Nếu còn thắc mắc nào về an toàn mạng hay cách dùng web, cứ nhắn cho Táo Bot nhé!',
        urgent111: false, piiWarning, actions: []
      };
    }

    if (/(ban la ai|tao bot la ai|may la ai|gioi thieu|ban lam duoc gi|chuc nang cua ban)/.test(tn)) {
      return {
        reply: 'Mình là **Táo Bot 3D** — trợ lý ảo của nền tảng **Tỉnh Táo Online**.\nMình có thể giúp bạn:\n• **Soi tin nhắn / đường link** nghi ngờ lừa đảo, giả mạo OTP.\n• **Giải đáp kiến thức 5 chủ đề Công dân số:** Mật khẩu & 2FA, Phòng chống lừa đảo, Dữ liệu cá nhân, Ứng xử văn minh, Bản quyền số & AI.\n• **Hướng dẫn sử dụng web:** Phòng lớp QR, Bản đồ 5 Vùng, 3 Minigame, Phòng Thí Nghiệm Số và Giấy khen 5 mức.',
        urgent111: false, piiWarning, actions: [{ type: 'tab', label: 'Mở Bản đồ 5 Vùng', tab: 'world' }]
      };
    }

    const cat = lookupLiveCatalog(rawText);
    if (cat) return { reply: cat.reply, urgent111: false, piiWarning, actions: cat.actions };

    if (/(tu van|lien he|gap giao vien|de lai so|bao cao|gop y|phan hoi)/.test(tn)) {
      actions.push({ type: 'consult', label: 'Mở biểu mẫu Góp ý / Báo cáo ẩn danh' });
      return {
        reply: 'Bạn có thể nhấn nút bên dưới hoặc chuyển sang tab **Góp ý / Báo cáo ẩn danh** để gửi nội dung trực tiếp tới Quản trị viên mà không cần nhập họ tên thật hay số điện thoại nhé!',
        urgent111: false, piiWarning, actions
      };
    }

    if (ctx.role === 'teacher') {
      if (/(cau hoi|thao luan|15 phut|giao an|day hoc|hoat dong|khbd)/.test(tn)) {
        return {
          reply: '**Gợi ý hoạt động thảo luận nhanh 15 phút trên lớp:**\n• **Khởi động (3p):** Chiếu 1 tin nhắn giả mạo trúng thưởng / đòi OTP để học sinh chỉ ra dấu hiệu bất thường.\n• **Thực hành nhóm (7p):** Chia nhóm chinh phục 2 thử thách trong **Bản đồ 5 Vùng** hoặc **Phòng thi QR**.\n• **Chốt quy tắc (5p):** Ôn lại **5 Nút An Toàn** và số **Tổng đài 111**.',
          urgent111: false, piiWarning, actions: []
        };
      }
      if (/(phong qr|tao phong|ma qr|lop hoc|ma hoc sinh)/.test(tn)) {
        return {
          reply: '**Hướng dẫn tạo phòng QR cho lớp học:**\n1. Mở **Cổng Giáo viên** → mục **Tạo lớp & Mã QR**.\n2. Nhập tên lớp, cấp học, số lượng học sinh (hệ thống tự sinh danh sách mã học sinh như `3D-01` → `3D-05`) và có thể nhập đề từ **CSV/Excel/Word**.\n3. Chiếu mã QR lên bảng — học sinh quét QR sẽ tự chọn mã học sinh trong danh sách (mã làm rồi tự ghi chú **Đã được sử dụng**).',
          urgent111: false, piiWarning, actions: []
        };
      }
      if (/(ket qua|giay khen|bao cao|xuat|diem|yeu cau tu van)/.test(tn)) {
        return {
          reply: '**Quản lý kết quả & xuất báo cáo:**\n• Xem tiến độ làm bài chi tiết từng học sinh tại **Cổng Giáo viên → Kết quả HS**.\n• Tại trang **Quản trị (/admin) → Thống kê hệ thống**, thầy/cô có thể xem biểu đồ 5 chủ đề, **Cảnh báo sớm kỹ năng yếu** và xuất **Báo cáo Tổng hợp (PDF/Word)** hoặc **CSV**.',
          urgent111: false, piiWarning, actions: []
        };
      }
    }

    // Kiểm tra tin nhắn / lừa đảo / OTP / Deepfake / bình chọn / việc nhẹ lương cao
    const scamFlags = analyzeScamHeuristics(rawText);
    if (scamFlags.length > 0 || /(lua dao|phishing|deepfake|gia mao|tin gia|kiem tra tin nhan|ma otp|otp|trung thuong|binh chon|viec nhe luong cao|cong an goi|ngan hang goi|link la|duong link|link doc|ma qr doc)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Mở Phòng Thí Nghiệm Số', tab: 'lab' });
      actions.push({ type: 'land', label: 'Luyện Vùng 2: Chợ Tin Giả', slug: 'scam' });
      if (scamFlags.length > 0) {
        const risk = scamFlags.length >= 2 ? 'Mức độ rủi ro: CAO' : 'Mức độ rủi ro: CẦN CẢNH GIÁC';
        return {
          reply: `**Kết quả kiểm tra nhanh (${risk}):**\nDấu hiệu phát hiện:\n• ${scamFlags.join('\n• ')}\n**Khuyến nghị:** Tuyệt đối **không bấm link**, **không đọc mã OTP/mật khẩu**, không chuyển tiền và hãy kiểm tra lại ở **Phòng Thí Nghiệm Số** hoặc hỏi cha mẹ/thầy cô nhé!`,
          urgent111: false, piiWarning, actions
        };
      }
      if (/deepfake|giong noi ai|video call gia|goi video gia/.test(tn)) {
        return {
          reply: '**Cách nhận diện & phòng tránh lừa đảo Deepfake:**\n• **Dấu hiệu:** Video giật/mờ quanh miệng & mắt, âm thanh không khớp khẩu hình, giọng gấp gáp đòi chuyển tiền ngay và thường cắt cuộc gọi sớm.\n• **Cách xử lý:** Tắt máy ngay, gọi lại bằng **số điện thoại quen thuộc** của người thân hoặc hỏi 1 câu bí mật chỉ hai người biết. Tuyệt đối không chuyển tiền khi chưa xác minh trực tiếp!',
          urgent111: false, piiWarning, actions
        };
      }
      return {
        reply: '**Cách nhận diện lừa đảo trực tuyến & tin giả:**\n• **Không cung cấp mã OTP, mật khẩu, CCCD** cho bất kỳ ai — kể cả người tự xưng công an, ngân hàng hay admin game.\n• **Soi kỹ tên miền** trước khi bấm link (cảnh giác link rút gọn, tên miền sai chính tả như `facbook`, `.xyz`, `.top`).\n• **Cảnh giác bẫy tâm lý:** Hứa trúng thưởng, nhờ bình chọn cuộc thi, việc nhẹ lương cao hoặc dọa khóa tài khoản gấp.\n• Bạn có thể dán trực tiếp tin nhắn vào đây hoặc vào **Phòng Thí Nghiệm Số** để máy soi phân tích chi tiết!',
        urgent111: false, piiWarning, actions
      };
    }

    // Mật khẩu / 2FA / Bị hack tài khoản / Wi-Fi công cộng
    if (/(mat khau|password|2fa|xac thuc 2 lop|xac thuc hai lop|bao ve thiet bi|dang xuat|bi hack|mat nick|mat tai khoan|chiem tai khoan|wifi cong cong|wi fi)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Đo độ mạnh mật khẩu', tab: 'lab' });
      actions.push({ type: 'land', label: 'Chơi Vùng 1: Pháo Đài Mật Khẩu', slug: 'password' });
      if (/(bi hack|mat nick|mat tai khoan|chiem tai khoan)/.test(tn)) {
        return {
          reply: '**Xử lý ngay khi nghi bị hack / mất tài khoản:**\n1. **Đổi mật khẩu ngay** (nếu còn truy cập được) sang mật khẩu mới mạnh >= 12 ký tự.\n2. **Đăng xuất tất cả thiết bị lạ** trong phần Cài đặt bảo mật và bật **xác thực 2 lớp (2FA)**.\n3. **Dùng tính năng "Quên mật khẩu / Khôi phục tài khoản"** chính thức của nền tảng (qua email/SĐT khôi phục).\n4. **Báo ngay cho bạn bè & gia đình** không chuyển tiền nếu tài khoản đó nhắn tin vay tiền, và tuyệt đối không thuê "dịch vụ lấy lại nick" trên mạng vì dễ bị lừa tiếp!',
          urgent111: false, piiWarning, actions
        };
      }
      if (/wifi cong cong|wi fi/.test(tn)) {
        return {
          reply: '**An toàn khi dùng Wi-Fi công cộng miễn phí:**\n• Không đăng nhập tài khoản ngân hàng, email chính hay nhập mật khẩu quan trọng trên Wi-Fi mở không mật khẩu.\n• Tắt tự động kết nối Wi-Fi lạ và ưu tiên dùng 4G/5G khi cần giao dịch hoặc đăng nhập tài khoản quan trọng.\n• Luôn kiểm tra biểu tượng ổ khóa **HTTPS** trên trình duyệt.',
          urgent111: false, piiWarning, actions
        };
      }
      const tip = ctx.level === 'primary'
        ? 'Đặt mật khẩu gồm **chữ hoa, chữ thường, chữ số và ký tự đặc biệt** (VD: `MeoCon@2026!`), không dùng tên hay ngày sinh, chỉ chia sẻ với bố mẹ và nhớ **đăng xuất** trên máy tính dùng chung.'
        : 'Dùng mật khẩu dài tối thiểu **12 ký tự** (kết hợp chữ hoa, chữ thường, số, ký tự đặc biệt), mỗi tài khoản quan trọng dùng **1 mật khẩu riêng**, và luôn bật **xác thực 2 lớp (2FA)** bằng ứng dụng xác thực.';
      return { reply: `**Bí kíp Pháo Đài Mật Khẩu:**\n${tip}\nBạn có thể vào **Phòng Thí Nghiệm Số** để kiểm tra thử độ mạnh mật khẩu mẫu nhé!`, urgent111: false, piiWarning, actions };
    }

    // Dữ liệu cá nhân / quyền riêng tư / dấu chân số / người lạ rủ gặp
    if (/(rieng tu|du lieu ca nhan|thong tin ca nhan|dau chan so|quyen ung dung|dinh vi|chia se anh|dang anh|nguoi la|ket ban la|du do|grooming|ru di choi)/.test(tn)) {
      actions.push({ type: 'land', label: 'Chơi Vùng 3: Kho Lưu Trữ Cá Nhân', slug: 'privacy' });
      if (/(nguoi la|ket ban la|du do|grooming|ru di choi)/.test(tn)) {
        return {
          reply: '**Quy tắc an toàn khi nói chuyện với người lạ trên mạng:**\n• Không tiết lộ trường lớp, địa chỉ nhà, số điện thoại, lịch sinh hoạt hay gửi ảnh cá nhân cho người lạ.\n• Tuyệt đối **không tự ý hẹn gặp trực tiếp** người chỉ quen qua mạng; nếu cần trao đổi phải có bố mẹ hoặc người lớn tin cậy đi cùng.\n• Nếu đối phương ép giữ bí mật, tặng quà bất thường hoặc đòi gửi ảnh nhạy cảm → **Chặn ngay, chụp màn hình và báo bố mẹ/thầy cô**!',
          urgent111: false, piiWarning, actions
        };
      }
      return {
        reply: '**Bảo vệ Kho Lưu Trữ Cá Nhân & Dấu chân số:**\n• Giữ kín họ tên đầy đủ, ngày sinh, SĐT, địa chỉ nhà, số CCCD, ảnh thẻ học sinh/đồng phục có phù hiệu trường.\n• Kiểm tra kỹ quyền **Camera, Micro, Vị trí, Danh bạ** trước khi cho phép ứng dụng.\n• Mọi bài đăng, bình luận công khai đều để lại **dấu chân số** lâu dài — hãy suy nghĩ kỹ trước khi đăng!',
        urgent111: false, piiWarning, actions
      };
    }

    // Ứng xử văn minh / mạng xã hội / bình luận / kiểm chứng thông tin
    if (/(ung xu|van minh|binh luan|che anh|noi xau|giao tiep|mang xa hoi|kiem chung|think|tin don)/.test(tn)) {
      actions.push({ type: 'land', label: 'Chơi Vùng 4: Quảng Trường Giao Tiếp', slug: 'netiquette' });
      return {
        reply: '**Ứng xử văn minh trên không gian mạng (Quy tắc THINK):**\nTrước khi đăng hoặc bình luận, hãy tự hỏi:\n• **T (True):** Thông tin có đúng sự thật và đã kiểm chứng từ nguồn uy tín chưa?\n• **H (Helpful):** Có giúp ích cho mọi người không?\n• **I (Inspiring) & N (Necessary):** Có tích cực và cần thiết không?\n• **K (Kind):** Có tử tế, tôn trọng người khác không?\nKhông hùa theo công kích, chế ảnh bêu rếu hay chia sẻ tin đồn chưa kiểm chứng nhé!',
        urgent111: false, piiWarning, actions
      };
    }

    // Bản quyền số / AI / Creative Commons / đạo văn
    if (/(ban quyen|creative commons|trich dan|dao van|sang tao|tri tue nhan tao|chatgpt|gemini|\bai\b|nguon anh)/.test(tn)) {
      actions.push({ type: 'land', label: 'Chơi Vùng 5: Thư Viện Sáng Tạo', slug: 'copyright' });
      return {
        reply: '**Tôn trọng Bản quyền số & Sử dụng AI minh bạch:**\n• Luôn **ghi rõ tên tác giả và đường dẫn nguồn** khi dùng hình ảnh, âm thanh, bài viết của người khác.\n• Ưu tiên tài nguyên có giấy phép **Creative Commons (CC)** phù hợp và không dùng phần mềm lậu (crack) vì tiềm ẩn mã độc.\n• Khi dùng **AI hỗ trợ học tập**: chỉ dùng để gợi ý/tra cứu, luôn **kiểm chứng lại thông tin** và tuyệt đối không sao chép nguyên văn nộp như bài tự làm.',
        urgent111: false, piiWarning, actions
      };
    }

    // Chơi game an toàn / nạp thẻ / nghiện game
    if (/(choi game|nap game|nap the|kim cuong|cay ho|muon acc|nghien game|thoi gian choi)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Thử Minigame An toàn số', tab: 'world' });
      return {
        reply: '**Nguyên tắc chơi game an toàn & lành mạnh:**\n• Không cho mượn tài khoản ("acc"), không nhờ người lạ "cày hộ" và không tin lời rao tặng kim cương/skin miễn phí.\n• Chỉ tải game từ kho chính thức (App Store, Google Play, Steam...), không cài bản mod/hack chứa mã độc.\n• Sắp xếp thời gian chơi hợp lý, nghỉ mắt sau mỗi 30–45 phút và không để game ảnh hưởng học tập/giấc ngủ.',
        urgent111: false, piiWarning, actions
      };
    }

    // Hướng dẫn chức năng trên web: giấy khen, phòng QR, minigame, phòng thí nghiệm, thư viện
    if (/(giay khen|chung nhan|xep loai|5 muc|tai giay khen|in giay khen)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Về Trang chủ làm bài', tab: 'home' });
      return {
        reply: '**Cách nhận Giấy khen Công dân số (5 mức xếp loại):**\n1. Hoàn thành bộ **20 câu hỏi theo cấp học** ở Trang chủ hoặc hoàn thành bài thi trong **Phòng lớp QR**.\n2. Hệ thống tự chấm điểm và cấp ngay Giấy khen theo 5 mức: **Xuất sắc (≥90%) · Giỏi (≥80%) · Khá (≥65%) · Trung bình (≥50%) · Khuyến khích (<50%)**.\n3. Bạn có thể bấm **Tải Giấy Khen (PNG)** hoặc **In Giấy Khen** trực tiếp ngay sau khi nộp bài!',
        urgent111: false, piiWarning, actions
      };
    }

    if (/(vao lop|quet qr|ma phong|tham gia lop|minigame|chat voi nguoi la|trieu phu|co ty phu|phong thi nghiem|thu vien|tai lieu)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Mở Bản đồ & Minigame', tab: 'world' });
      actions.push({ type: 'tab', label: 'Mở Thư viện học liệu', tab: 'materials' });
      return {
        reply: '**Hướng dẫn nhanh các khu vực trên Tỉnh Táo Online:**\n• **Tham gia Phòng lớp QR:** Quét mã QR từ thầy/cô hoặc vào mục **Lớp học** → nhập Mã phòng → chọn đúng **Mã học sinh** của mình trong danh sách.\n• **Bản đồ 5 Vùng & 3 Minigame:** Chinh phục 5 vùng đất + 3 trò chơi (*Chat Với Người Lạ*, *Ai Là Triệu Phú*, *Cờ Tỷ Phú Công Dân Số*).\n• **Phòng Thí Nghiệm Số:** Thực hành đo độ mạnh mật khẩu & soi tin nhắn/link lừa đảo.\n• **Thư viện học liệu số & Cẩm nang 62 trang:** Tra cứu giáo án, bài giảng, phiếu học tập theo 3 cấp học.',
        urgent111: false, piiWarning, actions
      };
    }

    if (/(5 nut|quy tac|xu ly su co)/.test(tn)) {
      actions.push({ type: 'tel', label: 'Gọi Tổng đài 111', href: 'tel:111' });
      return {
        reply: '**5 Nút Xử Lý Khi Gặp Vấn Đề Trên Mạng:**\n1. **Dừng** trò chuyện ngay.\n2. **Không lan truyền** nội dung xấu.\n3. **Lưu** ảnh chụp màn hình làm bằng chứng.\n4. **Báo cáo** và chặn tài khoản xấu.\n5. **Chia sẻ** với cha mẹ, thầy cô hoặc gọi **Tổng đài 111** (miễn phí 24/7).',
        urgent111: false, piiWarning, actions
      };
    }

    if (/(cam nang|62 trang|vung choi|ban do|huong dan)/.test(tn)) {
      actions.push({ type: 'tab', label: 'Mở Cẩm nang 62 trang', tab: 'handbook' });
      actions.push({ type: 'tab', label: 'Mở Bản đồ 5 Vùng', tab: 'world' });
      return {
        reply: '**Khám phá Tỉnh Táo Online:**\n• **Trang chủ:** 60 tình huống chia đều 3 cấp học kèm ảnh minh họa thực tế.\n• **Bản đồ 5 Vùng & Khu Minigame:** 20 thử thách tương tác + 3 trò chơi giáo dục.\n• **Cẩm nang 62 trang:** Tài liệu tra cứu đầy đủ cho học sinh & gia đình.',
        urgent111: false, piiWarning, actions
      };
    }

    // Tra cứu thông minh trong ngân hàng 60 câu hỏi thật của hệ thống (Local RAG)
    const rag = searchQuestionBankRag(rawText);
    if (rag) {
      actions.push({ type: 'land', label: 'Luyện thêm chủ đề này', slug: rag.slug });
      return { reply: rag.reply, urgent111: false, piiWarning, actions };
    }

    actions.push({ type: 'tab', label: 'Mở Phòng Thí Nghiệm Số', tab: 'lab' });
    actions.push({ type: 'tab', label: 'Khám phá 5 Vùng đất', tab: 'world' });
    return {
      reply: `Mình chưa nắm rõ ý câu hỏi "${rawText.slice(0, 80)}" của bạn lắm. Bạn thử hỏi cụ thể hơn theo 1 trong các chủ đề sau để Táo Bot giải đáp chính xác nhé:\n• **An toàn mật khẩu & 2FA** (VD: *"Bị hack nick phải làm sao?"*, *"Cách đặt mật khẩu mạnh"*)\n• **Lừa đảo & Deepfake** (VD: *"Nhận diện tin nhắn giả mạo ngân hàng"*, hoặc **dán thẳng tin nhắn nghi ngờ** vào đây)\n• **Quyền riêng tư, Ứng xử văn minh, Bản quyền số & AI, Chơi game an toàn**\n• **Hướng dẫn web** (VD: *"Cách vào phòng QR"*, *"Cách tải Giấy khen"*)`,
      urgent111: false, piiWarning, actions
    };
  }

  /* ================= CONSULTATION REQUESTS STORAGE (HYBRID MYSQL + LOCALSTORAGE) ================= */
  function getLocalRequests() {
    const list = loadJSON(LS_REQUESTS_KEY, null);
    if (Array.isArray(list)) return list;
    const seed = [];
    saveJSON(LS_REQUESTS_KEY, seed);
    return seed;
  }

  async function saveConsultationRequest(payload) {
    const localItem = {
      id: Date.now(),
      fullName: payload.fullName,
      phone: payload.phone,
      content: payload.content,
      consent: true,
      status: 'new',
      role: payload.role || 'student',
      createdAt: new Date().toISOString()
    };

    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const res = await fetch('/api/chatbot/requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.status === 429) {
          return { ok: false, error: data.error || 'Bạn gửi quá nhanh, vui lòng thử lại sau.' };
        }
        if (res.ok && data && data.request) {
          localItem.id = data.request.id;
          localItem.createdAt = data.request.createdAt || localItem.createdAt;
        }
      } catch (_) {}
    }

    const list = getLocalRequests();
    list.unshift(localItem);
    saveJSON(LS_REQUESTS_KEY, list);
    renderAdminRequestsPanel();
    return { ok: true, request: localItem };
  }

  function getTeacherAuthHeaders(extra) {
    let tok = '';
    try { tok = localStorage.getItem('dca_teacher_token') || sessionStorage.getItem('dca_teacher_token') || ''; } catch (_) {}
    const h = Object.assign({}, extra || {});
    if (tok) h.Authorization = `Bearer ${tok}`;
    return { token: tok, headers: h };
  }

  async function fetchAllRequests() {
    let serverList = null;
    const { token, headers } = getTeacherAuthHeaders();
    if (token && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      try {
        const res = await fetch('/api/chatbot/requests', { headers });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.requests) && data.requests.length > 0) {
            serverList = data.requests;
            saveJSON(LS_REQUESTS_KEY, serverList);
          }
        }
      } catch (_) {}
    }
    return serverList || getLocalRequests();
  }

  async function updateRequestStatus(id, status) {
    const list = getLocalRequests().map(r => String(r.id) === String(id) ? { ...r, status } : r);
    saveJSON(LS_REQUESTS_KEY, list);
    const { token, headers } = getTeacherAuthHeaders({ 'Content-Type': 'application/json' });
    if (token && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      try {
        await fetch(`/api/chatbot/requests/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ status })
        });
      } catch (_) {}
    }
    renderAdminRequestsPanel();
  }

  function exportRequestsCsv(filteredList) {
    const list = Array.isArray(filteredList) ? filteredList : getLocalRequests();
    if (!list.length) {
      if (typeof window.showToast === 'function') window.showToast('Chưa có yêu cầu tư vấn nào để xuất CSV.');
      else alert('Chưa có yêu cầu tư vấn nào để xuất CSV.');
      return;
    }
    const csvEsc = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const header = ['STT', 'Họ tên', 'Số điện thoại', 'Nội dung tư vấn', 'Trạng thái', 'Đồng ý liên hệ', 'Thời gian gửi'];
    const lines = [header.map(csvEsc).join(',')];
    list.forEach((r, idx) => {
      lines.push([
        idx + 1,
        r.fullName,
        `'${r.phone}`,
        r.content,
        (STATUS_META[r.status] && STATUS_META[r.status].label) || r.status,
        r.consent ? 'Đã đồng ý' : 'Chưa',
        new Date(r.createdAt).toLocaleString('vi-VN')
      ].map(csvEsc).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yeu-cau-tu-van-tao-bot-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ================= TEACHER / ADMIN CONSULTATION REQUEST MANAGER ================= */
  let adminSearchQuery = '';
  let adminStatusFilter = 'all';

  function mountAdminRequestsPanel() {
    const dash = document.getElementById('tp-chatbot-requests-slot') || document.getElementById('teacher-dashboard-content');
    if (!dash || document.getElementById('tb-admin-requests-card')) return;

    const card = document.createElement('div');
    card.id = 'tb-admin-requests-card';
    card.className = 'mt-6 rounded-3xl border border-indigo-100 bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/40 p-5 sm:p-6 shadow-sm space-y-4';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-800">🤖 CHATBOT TÁO BOT 3D</div>
          <h3 class="mt-1 text-lg font-black text-slate-900">📋 Quản Lý Yêu Cầu Tư Vấn & Hỗ Trợ</h3>
          <p class="text-xs text-slate-500">Tìm kiếm, lọc trạng thái, gọi điện trực tiếp cho người gửi và xuất danh sách CSV mở bằng Excel.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="tb-admin-refresh" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 transition">🔄 Tải lại</button>
          <button type="button" id="tb-admin-export-csv" class="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700 transition">📥 Xuất CSV (Excel)</button>
        </div>
      </div>

      <div id="tb-admin-stats" class="grid grid-cols-2 sm:grid-cols-4 gap-2.5"></div>

      <div class="flex flex-wrap items-center gap-2.5">
        <input id="tb-admin-search" type="search" placeholder="🔍 Tìm theo tên, số điện thoại hoặc nội dung..." class="flex-1 min-w-[220px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500" />
        <select id="tb-admin-filter" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500">
          <option value="all">Tất cả trạng thái</option>
          <option value="new">🔵 Mới</option>
          <option value="contacted">🟠 Đã liên hệ</option>
          <option value="resolved">🟢 Đã xử lý</option>
        </select>
      </div>

      <div id="tb-admin-table-wrap" class="overflow-x-auto rounded-2xl border border-slate-200 bg-white"></div>
    `;
    dash.appendChild(card);

    card.querySelector('#tb-admin-search').addEventListener('input', (e) => {
      adminSearchQuery = e.target.value.trim().toLowerCase();
      renderAdminRequestsPanel();
    });
    card.querySelector('#tb-admin-filter').addEventListener('change', (e) => {
      adminStatusFilter = e.target.value;
      renderAdminRequestsPanel();
    });
    card.querySelector('#tb-admin-refresh').addEventListener('click', async () => {
      await fetchAllRequests();
      renderAdminRequestsPanel();
    });
    card.querySelector('#tb-admin-export-csv').addEventListener('click', () => {
      exportRequestsCsv(getFilteredAdminRequests(getLocalRequests()));
    });

    fetchAllRequests().then(() => renderAdminRequestsPanel());
  }

  function getFilteredAdminRequests(allList) {
    return allList.filter(r => {
      if (adminStatusFilter !== 'all' && r.status !== adminStatusFilter) return false;
      if (adminSearchQuery) {
        const hay = `${r.fullName} ${r.phone} ${r.content}`.toLowerCase();
        if (!hay.includes(adminSearchQuery)) return false;
      }
      return true;
    });
  }

  function renderAdminRequestsPanel() {
    const statsEl = document.getElementById('tb-admin-stats');
    const wrapEl = document.getElementById('tb-admin-table-wrap');
    if (!statsEl || !wrapEl) return;

    const all = getLocalRequests();
    const counts = { total: all.length, new: 0, contacted: 0, resolved: 0 };
    all.forEach(r => { if (counts[r.status] !== undefined) counts[r.status]++; });

    statsEl.innerHTML = `
      <div class="rounded-2xl border border-slate-200 bg-white p-3"><div class="text-[11px] font-bold text-slate-500">Tổng yêu cầu</div><div class="text-xl font-black text-slate-900">${counts.total}</div></div>
      <div class="rounded-2xl border border-blue-200 bg-blue-50/60 p-3"><div class="text-[11px] font-bold text-blue-700">Mới</div><div class="text-xl font-black text-blue-800">${counts.new}</div></div>
      <div class="rounded-2xl border border-amber-200 bg-amber-50/60 p-3"><div class="text-[11px] font-bold text-amber-700">Đã liên hệ</div><div class="text-xl font-black text-amber-800">${counts.contacted}</div></div>
      <div class="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3"><div class="text-[11px] font-bold text-emerald-700">Đã xử lý</div><div class="text-xl font-black text-emerald-800">${counts.resolved}</div></div>
    `;

    const filtered = getFilteredAdminRequests(all);
    if (!filtered.length) {
      wrapEl.innerHTML = `<div class="p-6 text-center text-xs font-semibold text-slate-500">Chưa có yêu cầu tư vấn nào phù hợp. Người dùng có thể gửi yêu cầu qua tab <strong>📩 Đăng ký tư vấn</strong> trong hộp thoại Táo Bot 3D.</div>`;
      return;
    }

    wrapEl.innerHTML = `
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-600 border-b border-slate-200">
          <tr>
            <th class="px-3.5 py-2.5">Người gửi</th>
            <th class="px-3.5 py-2.5">Số điện thoại</th>
            <th class="px-3.5 py-2.5">Nội dung cần tư vấn</th>
            <th class="px-3.5 py-2.5">Trạng thái</th>
            <th class="px-3.5 py-2.5 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${filtered.map(r => {
            const meta = STATUS_META[r.status] || STATUS_META.new;
            const timeStr = new Date(r.createdAt).toLocaleString('vi-VN');
            return `
              <tr class="hover:bg-slate-50/70">
                <td class="px-3.5 py-3 align-top">
                  <div class="font-extrabold text-slate-900">${escHtml(r.fullName)}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">${escHtml(timeStr)}</div>
                </td>
                <td class="px-3.5 py-3 align-top font-bold text-slate-800 whitespace-nowrap">${escHtml(r.phone)}</td>
                <td class="px-3.5 py-3 align-top text-slate-700 max-w-xs">${escHtml(r.content)}</td>
                <td class="px-3.5 py-3 align-top whitespace-nowrap">
                  <select data-tb-status-id="${escHtml(r.id)}" class="rounded-lg border px-2 py-1 text-[11px] font-extrabold outline-none ${meta.cls}">
                    <option value="new" ${r.status === 'new' ? 'selected' : ''}>Mới</option>
                    <option value="contacted" ${r.status === 'contacted' ? 'selected' : ''}>Đã liên hệ</option>
                    <option value="resolved" ${r.status === 'resolved' ? 'selected' : ''}>Đã xử lý</option>
                  </select>
                </td>
                <td class="px-3.5 py-3 align-top text-right whitespace-nowrap">
                  <a href="tel:${escHtml(r.phone)}" title="Gọi điện cho ${escHtml(r.fullName)}" class="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs hover:bg-emerald-700 transition">📞 Gọi ngay</a>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;

    wrapEl.querySelectorAll('[data-tb-status-id]').forEach(sel => {
      sel.addEventListener('change', () => {
        updateRequestStatus(sel.getAttribute('data-tb-status-id'), sel.value);
      });
    });
  }

  /* ================= STYLES & CHAT UI ================= */
  function injectStyles() {
    if (document.getElementById('tb-chat-styles')) return;
    const style = document.createElement('style');
    style.id = 'tb-chat-styles';
    style.textContent = `
      .mascot-card { cursor: pointer; transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease; }
      .mascot-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(37, 99, 235, 0.35); border-color: rgba(96, 165, 250, 0.65); }
      #tb-fab {
        position: fixed; right: 16px; bottom: 16px; z-index: 44;
        display: flex; align-items: center; gap: 9px;
        padding: 6px 13px 6px 7px; border-radius: 999px;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        color: #fff; border: 1.5px solid rgba(255,255,255,0.24);
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.36);
        cursor: pointer; transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      #tb-fab:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 14px 30px rgba(15, 23, 42, 0.45); }
      #tb-fab img { width: 34px; height: 34px; border-radius: 999px; object-fit: cover; border: 2px solid rgba(255,255,255,0.55); }
      #tb-chat-panel {
        position: fixed; right: 16px; bottom: 72px; z-index: 80;
        width: min(410px, calc(100vw - 24px)); height: min(600px, calc(100vh - 106px));
        display: none; flex-direction: column; overflow: hidden;
        border-radius: 24px; background: #ffffff;
        border: 1px solid rgba(203, 213, 225, 0.9);
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
      }
      #tb-chat-panel.tb-open { display: flex; animation: tbPop 0.2s ease-out; }
      @keyframes tbPop { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
      #tb-messages { flex: 1; overflow-y: auto; padding: 14px; background: #f8fafc; display: flex; flex-direction: column; gap: 10px; }
      .tb-msg { max-width: 88%; padding: 10px 13px; border-radius: 16px; font-size: 13px; line-height: 1.5; word-break: break-word; }
      .tb-msg-bot { align-self: flex-start; background: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-bottom-left-radius: 6px; box-shadow: 0 2px 6px rgba(15,23,42,0.04); }
      .tb-msg-user { align-self: flex-end; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #ffffff; border-bottom-right-radius: 6px; }
      .tb-chip {
        flex-shrink: 0; border-radius: 999px; border: 1px solid #bfdbfe; background: #eff6ff;
        color: #1d4ed8; font-size: 11px; font-weight: 700; padding: 5px 10px; cursor: pointer; transition: all 0.15s;
      }
      .tb-chip:hover { background: #dbeafe; border-color: #60a5fa; }
      .tb-action-btn {
        display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; margin-right: 6px;
        padding: 6px 11px; border-radius: 12px; font-size: 11.5px; font-weight: 800;
        text-decoration: none; cursor: pointer; border: 1px solid #bfdbfe; background: #eff6ff; color: #1d4ed8; transition: all 0.15s;
      }
      .tb-action-btn:hover { background: #dbeafe; }
      .tb-action-urgent { background: #dc2626 !important; color: #fff !important; border-color: #b91c1c !important; box-shadow: 0 4px 12px rgba(220,38,38,0.3); }
      .tb-action-urgent:hover { background: #b91c1c !important; }
      .tb-pii-note { margin-top: 6px; padding: 6px 9px; border-radius: 10px; background: #fef3c7; border: 1px solid #fcd34d; color: #92400e; font-size: 11px; font-weight: 700; }
      .tb-tab-btn { flex: 1; padding: 8px 10px; font-size: 11.5px; font-weight: 800; text-align: center; border-bottom: 2px solid transparent; color: #64748b; transition: all 0.15s; cursor: pointer; }
      .tb-tab-btn.tb-tab-active { color: #1d4ed8; border-bottom-color: #2563eb; background: #eff6ff; }
      @media (max-width: 640px) {
        #tb-fab { right: 12px; bottom: 14px; padding: 6px 12px 6px 6px; }
        #tb-chat-panel { right: 12px; bottom: 72px; width: calc(100vw - 24px); height: min(540px, calc(100vh - 92px)); }
      }
    `;
    document.head.appendChild(style);
  }

  function switchPanelTab(tab) {
    activePanelTab = tab === 'consult' ? 'consult' : 'chat';
    const chatWrap = document.getElementById('tb-view-chat');
    const consultWrap = document.getElementById('tb-view-consult');
    const btnChat = document.getElementById('tb-tab-chat');
    const btnConsult = document.getElementById('tb-tab-consult');
    if (chatWrap) chatWrap.classList.toggle('hidden', activePanelTab !== 'chat');
    if (consultWrap) consultWrap.classList.toggle('hidden', activePanelTab !== 'consult');
    if (btnChat) btnChat.classList.toggle('tb-tab-active', activePanelTab === 'chat');
    if (btnConsult) btnConsult.classList.toggle('tb-tab-active', activePanelTab === 'consult');
  }

  function renderChips() {
    const chipsWrap = document.getElementById('tb-chips');
    if (!chipsWrap) return;
    const { role } = getContext();
    const list = role === 'teacher'
      ? [
          '📚 Tra cứu danh mục học liệu',
          '📝 Gợi ý câu hỏi thảo luận 15 phút',
          '🎯 Cách tạo phòng QR cho lớp',
          '🆘 Quy trình hỗ trợ HS gặp sự cố mạng'
        ]
      : [
          '📚 Tra cứu danh mục 5 vùng & 60 câu hỏi',
          '🔍 Kiểm tra tin nhắn nghi lừa đảo',
          '🔐 Cách đặt mật khẩu mạnh',
          '🆘 Bị bắt nạt / đe dọa trên mạng',
          '🛡️ Gửi góp ý / báo cáo ẩn danh'
        ];
    chipsWrap.innerHTML = list.map(q => `<button type="button" class="tb-chip" data-tb-q="${escHtml(q)}">${escHtml(q)}</button>`).join('');
    chipsWrap.querySelectorAll('[data-tb-q]').forEach(btn => {
      btn.addEventListener('click', () => sendMessage(btn.getAttribute('data-tb-q')));
    });
  }

  function updateModeBadge() {
    const badge = document.getElementById('tb-mode-badge');
    if (!badge) return;
    if (currentMode === 'ai') {
      badge.textContent = '🤖 AI Hybrid';
      badge.className = 'rounded-full bg-emerald-400/25 border border-emerald-300/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-100';
    } else {
      badge.textContent = '⚡ Trợ lý Offline';
      badge.className = 'rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-extrabold text-blue-100';
    }
  }

  function appendMessage(sender, text, extras, skipSave) {
    const box = document.getElementById('tb-messages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `tb-msg ${sender === 'user' ? 'tb-msg-user' : 'tb-msg-bot'}`;
    let html = `<div>${formatReplyHtml(text)}</div>`;

    if (extras && extras.piiWarning) {
      html += `<div class="tb-pii-note">🔒 Nhắc nhỏ bảo mật: Bạn đừng nhập số điện thoại, email hay mật khẩu vào khung chat chung — nếu cần liên hệ tư vấn, hãy dùng tab <strong>📩 Đăng ký tư vấn</strong> có xác nhận đồng ý nhé!</div>`;
    }

    const actions = (extras && Array.isArray(extras.actions)) ? [...extras.actions] : [];
    if (extras && extras.urgent111 && !actions.some(a => a.type === 'tel')) {
      actions.unshift({ type: 'tel', label: '📞 Gọi Tổng đài 111 (Miễn phí 24/7)', href: 'tel:111', urgent: true });
    }

    if (actions.length > 0) {
      html += '<div class="mt-1 flex flex-wrap">';
      for (const act of actions) {
        if (act.type === 'tel') {
          html += `<a href="${escHtml(act.href || 'tel:111')}" class="tb-action-btn ${act.urgent ? 'tb-action-urgent' : ''}">${escHtml(act.label)}</a>`;
        } else if (act.type === 'land') {
          html += `<button type="button" class="tb-action-btn" data-tb-land="${escHtml(act.slug)}">${escHtml(act.label)}</button>`;
        } else if (act.type === 'tab') {
          html += `<button type="button" class="tb-action-btn" data-tb-tab="${escHtml(act.tab)}">${escHtml(act.label)}</button>`;
        } else if (act.type === 'consult') {
          html += `<button type="button" class="tb-action-btn" data-tb-consult="1">${escHtml(act.label)}</button>`;
        }
      }
      html += '</div>';
    }

    div.innerHTML = html;
    div.querySelectorAll('[data-tb-land]').forEach(btn => {
      btn.addEventListener('click', () => {
        const slug = btn.getAttribute('data-tb-land');
        toggleChat(false);
        if (typeof window.switchTab === 'function') window.switchTab('world');
        if (typeof window.startLand === 'function') window.startLand(slug);
      });
    });
    div.querySelectorAll('[data-tb-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tb-tab');
        toggleChat(false);
        if (typeof window.switchTab === 'function') window.switchTab(tab);
      });
    });
    div.querySelectorAll('[data-tb-consult]').forEach(btn => {
      btn.addEventListener('click', () => switchPanelTab('consult'));
    });

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;

    if (!skipSave) {
      chatHistory.push({ sender, text, extras: extras || null, ts: Date.now() });
      if (chatHistory.length > 60) chatHistory = chatHistory.slice(-60);
      saveJSON(LS_HISTORY_KEY, chatHistory);
    }
  }

  async function callHybridBackend(message, ctx, prevHistory) {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const safeHistory = Array.isArray(prevHistory)
        ? prevHistory.slice(-6).map(h => ({ sender: h.sender, text: h.text }))
        : [];
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message,
          role: ctx.role,
          level: ctx.level,
          history: safeHistory
        })
      });
      clearTimeout(timer);
      const data = await res.json();
      if (res.status === 429 && data && data.rateLimited) {
        return { rateLimited: true, error: data.error };
      }
      if (res.ok && data && data.ok && data.reply) return data;
      return null;
    } catch (_) {
      clearTimeout(timer);
      return null;
    }
  }

  async function sendMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || isBusy) return;

    const rl = checkClientRateLimit();
    const warnEl = document.getElementById('tb-rate-warn');
    if (rl.limited) {
      if (warnEl) {
        warnEl.textContent = `Chống spam: Bạn đã gửi tối đa ${RATE_MAX_MSGS} tin/phút. Vui lòng đợi ${rl.waitSec} giây rồi gửi tiếp nhé!`;
        warnEl.classList.remove('hidden');
      }
      return;
    }
    if (warnEl) warnEl.classList.add('hidden');

    isBusy = true;
    const input = document.getElementById('tb-input');
    if (input) input.value = '';

    // Chụp lịch sử TRƯỚC khi thêm câu hỏi mới để tránh gửi trùng 2 lượt user liên tiếp sang Gemini
    const prevHistory = chatHistory.slice(-6).map(h => ({ sender: h.sender, text: h.text }));
    appendMessage('user', text);

    const box = document.getElementById('tb-messages');
    const typing = document.createElement('div');
    typing.className = 'tb-msg tb-msg-bot text-slate-400 italic';
    typing.textContent = 'Táo Bot 3D đang tra cứu & trả lời...';
    if (box) { box.appendChild(typing); box.scrollTop = box.scrollHeight; }

    const ctx = getContext();
    const aiRes = await callHybridBackend(text, ctx, prevHistory);
    if (typing.parentNode) typing.parentNode.removeChild(typing);

    if (aiRes && aiRes.rateLimited) {
      if (warnEl) {
        warnEl.textContent = `⏳ ${aiRes.error}`;
        warnEl.classList.remove('hidden');
      }
    } else if (aiRes && aiRes.reply) {
      currentMode = 'ai';
      updateModeBadge();
      appendMessage('bot', aiRes.reply, { urgent111: aiRes.urgent111, piiWarning: aiRes.piiWarning });
    } else {
      currentMode = 'offline';
      updateModeBadge();
      const off = getOfflineReply(text, ctx);
      appendMessage('bot', off.reply, { urgent111: off.urgent111, piiWarning: off.piiWarning, actions: off.actions });
    }

    isBusy = false;
  }

  function toggleChat(forceState) {
    const panel = document.getElementById('tb-chat-panel');
    const fab = document.getElementById('tb-fab');
    if (!panel) return;
    isOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
    if (isOpen) {
      panel.classList.add('tb-open');
      if (fab) fab.style.display = 'none';
      renderChips();
      updateModeBadge();
      const input = document.getElementById('tb-input');
      if (activePanelTab === 'chat' && input) setTimeout(() => input.focus(), 120);
    } else {
      panel.classList.remove('tb-open');
      if (fab) fab.style.display = '';
    }
  }
  window.openTaoBotChat = () => toggleChat(true);
  window.toggleTaoBotChat = toggleChat;
  window.mountTaoBotAdminPanel = mountAdminRequestsPanel;

  function greetUser(skipSave) {
    const { role } = getContext();
    const msg = role === 'teacher'
      ? 'Xin chào thầy/cô! Mình là **Táo Bot 3D**. Thầy/cô có thể tra cứu kho học liệu, xin gợi ý câu hỏi thảo luận 15 phút hoặc xem phản hồi an toàn mạng ngay trong Cổng Quản trị!'
      : 'Chào bạn! Mình là **Táo Bot 3D** — trợ lý an toàn số của bạn. Bạn có thể tra cứu 5 vùng đất & 60 câu hỏi, dán tin nhắn nghi lừa đảo để kiểm tra, hoặc gửi góp ý/báo cáo ẩn danh (không cần nhập tên thật hay SĐT) nhé!';
    appendMessage('bot', msg, null, skipSave);
  }

  function restoreChatHistory() {
    const saved = loadJSON(LS_HISTORY_KEY, []);
    const box = document.getElementById('tb-messages');
    if (box) box.innerHTML = '';
    if (Array.isArray(saved) && saved.length > 0) {
      chatHistory = saved.slice(-60);
      chatHistory.forEach(item => appendMessage(item.sender, item.text, item.extras, true));
    } else {
      chatHistory = [];
      greetUser(true);
    }
  }

  function mountTaoBot() {
    injectStyles();
    const mascotSrc = getMascotSrc();

    const mascotCard = document.querySelector('.mascot-card');
    if (mascotCard && !mascotCard.dataset.tbBound) {
      mascotCard.dataset.tbBound = '1';
      mascotCard.setAttribute('role', 'button');
      mascotCard.setAttribute('tabindex', '0');
      mascotCard.setAttribute('title', 'Nhấn để trò chuyện với Táo Bot 3D');
      const p = mascotCard.querySelector('p');
      if (p) p.textContent = 'Nhấn để hỏi Táo Bot về an toàn mạng 💬';
      mascotCard.addEventListener('click', () => toggleChat(true));
      mascotCard.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleChat(true); } });
    }

    if (!document.getElementById('tb-fab')) {
      const fab = document.createElement('button');
      fab.id = 'tb-fab';
      fab.type = 'button';
      fab.setAttribute('aria-label', 'Mở trợ lý Táo Bot 3D');
      fab.innerHTML = `
        <img src="${escHtml(mascotSrc)}" alt="Táo Bot 3D" />
        <div class="text-left leading-tight">
          <div class="text-xs font-black">Hỏi Táo Bot 3D</div>
          <div class="text-[10px] text-blue-200 font-semibold">Trợ lý an toàn số</div>
        </div>
      `;
      fab.addEventListener('click', () => toggleChat());
      document.body.appendChild(fab);
    }

    if (!document.getElementById('tb-chat-panel')) {
      const panel = document.createElement('div');
      panel.id = 'tb-chat-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Trợ lý Táo Bot 3D');
      panel.innerHTML = `
        <div class="flex items-center justify-between gap-2 bg-gradient-to-r from-[#0f172a] via-[#1d4ed8] to-[#4f46e5] px-4 py-3 text-white">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${escHtml(mascotSrc)}" alt="Táo Bot 3D" class="h-10 w-10 rounded-full object-cover ring-2 ring-white/50 shrink-0" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-sm font-black truncate">Táo Bot 3D</span>
                <span id="tb-mode-badge" class="rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-extrabold text-blue-100">⚡ Trợ lý Offline</span>
              </div>
              <div class="text-[10.5px] text-blue-100/85 truncate">Lưu lịch sử cục bộ · Giới hạn chống spam</div>
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" id="tb-clear-btn" title="Xóa lịch sử chat trên thiết bị" class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xs hover:bg-white/20 transition">🗑️</button>
            <button type="button" id="tb-close-btn" title="Đóng" aria-label="Đóng Táo Bot" class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/25 transition"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
        </div>

        <!-- Tabs: Chat vs Anonymous Feedback/Report -->
        <div class="flex border-b border-slate-200 bg-white">
          <button type="button" id="tb-tab-chat" class="tb-tab-btn tb-tab-active">💬 Hỏi đáp Táo Bot</button>
          <button type="button" id="tb-tab-consult" class="tb-tab-btn">🛡️ Góp ý / Báo cáo ẩn danh</button>
        </div>

        <!-- View 1: Chat -->
        <div id="tb-view-chat" class="flex flex-1 flex-col min-h-0">
          <div id="tb-messages"></div>
          <div id="tb-rate-warn" class="hidden border-t border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800"></div>
          <div id="tb-chips" class="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2"></div>
          <form id="tb-form" class="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5">
            <input id="tb-input" type="text" maxlength="500" autocomplete="off" placeholder="Hỏi Táo Bot hoặc dán tin nhắn nghi lừa đảo..." class="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 focus:bg-white" />
            <button type="submit" class="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-700 active:scale-95 transition">Gửi</button>
          </form>
        </div>

        <!-- View 2: Anonymous Feedback & Violation Report (No PII collected) -->
        <div id="tb-view-consult" class="hidden flex-1 overflow-y-auto bg-slate-50 p-4">
          <form id="tb-consult-form" class="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div>
              <div class="text-sm font-black text-slate-900">🛡️ Gửi Góp ý / Báo cáo vi phạm (Ẩn danh)</div>
              <p class="mt-0.5 text-[11px] text-slate-500">Không thu thập họ tên thật hay số điện thoại. Nội dung sẽ gửi thẳng về mục Phản hồi &amp; Nhật ký của Quản trị viên.</p>
            </div>
            <div>
              <label for="tb-c-type" class="block text-[11px] font-extrabold text-slate-700 mb-1">Loại phản hồi *</label>
              <select id="tb-c-type" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 focus:bg-white">
                <option value="feedback">💬 Góp ý cải thiện trò chơi / tình huống</option>
                <option value="violation">🚨 Báo cáo nội dung vi phạm / không phù hợp</option>
                <option value="bug">🐞 Báo lỗi kỹ thuật trên website</option>
              </select>
            </div>
            <div>
              <label for="tb-c-target" class="block text-[11px] font-extrabold text-slate-700 mb-1">Chủ đề / Mục liên quan</label>
              <input id="tb-c-target" type="text" maxlength="100" placeholder="VD: Vùng 2 Chợ Tin Giả, câu hỏi số 5..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white" />
            </div>
            <div>
              <label for="tb-c-content" class="block text-[11px] font-extrabold text-slate-700 mb-1">Nội dung góp ý / báo cáo *</label>
              <textarea id="tb-c-content" rows="3" maxlength="1000" required placeholder="Mô tả chi tiết điều bạn muốn góp ý hoặc báo cáo (không ghi SĐT/tên thật)..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white"></textarea>
            </div>
            <div class="rounded-xl border border-rose-100 bg-rose-50/70 p-2.5 text-[11px] font-semibold text-rose-800">
              📞 Nếu em đang gặp nguy hiểm, bị bắt nạt hoặc đe dọa trên mạng, hãy nói ngay với bố mẹ/thầy cô hoặc gọi <a href="tel:111" class="underline font-black">Tổng đài 111 (Miễn phí 24/7)</a>.
            </div>
            <div id="tb-c-msg" class="hidden rounded-xl px-3 py-2 text-[11px] font-bold"></div>
            <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition">📨 Gửi phản hồi ẩn danh</button>
          </form>
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('#tb-close-btn').addEventListener('click', () => toggleChat(false));
      panel.querySelector('#tb-tab-chat').addEventListener('click', () => switchPanelTab('chat'));
      panel.querySelector('#tb-tab-consult').addEventListener('click', () => switchPanelTab('consult'));
      panel.querySelector('#tb-clear-btn').addEventListener('click', () => {
        chatHistory = [];
        try { localStorage.removeItem(LS_HISTORY_KEY); } catch (_) {}
        const box = document.getElementById('tb-messages');
        if (box) box.innerHTML = '';
        greetUser(true);
      });
      panel.querySelector('#tb-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('tb-input');
        if (inp) sendMessage(inp.value);
      });

      panel.querySelector('#tb-consult-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const typeEl = panel.querySelector('#tb-c-type');
        const targetEl = panel.querySelector('#tb-c-target');
        const contentEl = panel.querySelector('#tb-c-content');
        const msgEl = panel.querySelector('#tb-c-msg');

        const type = typeEl ? typeEl.value : 'feedback';
        const targetRef = targetEl ? targetEl.value.trim() : '';
        const content = contentEl ? contentEl.value.trim() : '';

        if (content.length < 5) {
          msgEl.className = 'rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-700';
          msgEl.textContent = 'Vui lòng nhập nội dung ít nhất 5 ký tự nhé.';
          msgEl.classList.remove('hidden');
          return;
        }
        if (PII_RE.test(content)) {
          msgEl.className = 'rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800';
          msgEl.textContent = '⚠️ Nội dung đang chứa SĐT/Email/Mật khẩu. Hãy xóa thông tin cá nhân trước khi gửi để bảo vệ quyền riêng tư nhé!';
          msgEl.classList.remove('hidden');
          return;
        }

        const ctx = getContext();
        try {
          const resp = await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type,
              sender_alias: ctx.nick || 'Học sinh ẩn danh',
              target_ref: targetRef || 'Táo Bot 3D',
              content
            })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            msgEl.className = 'rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-700';
            msgEl.textContent = data.error || 'Không thể gửi phản hồi lúc này.';
            msgEl.classList.remove('hidden');
            return;
          }
          msgEl.className = 'rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800';
          msgEl.textContent = '✅ Đã gửi phản hồi ẩn danh thành công tới Quản trị viên!';
          msgEl.classList.remove('hidden');
          if (targetEl) targetEl.value = '';
          if (contentEl) contentEl.value = '';
        } catch (_) {
          msgEl.className = 'rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-700';
          msgEl.textContent = 'Không kết nối được tới máy chủ.';
          msgEl.classList.remove('hidden');
        }
      });

      restoreChatHistory();
      renderChips();
    }

    mountAdminRequestsPanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountTaoBot);
  } else {
    mountTaoBot();
  }
})();
