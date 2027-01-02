/* ==========================================================================
   Tỉnh Táo Online — Phòng Thí Nghiệm An Toàn Số (Interactive Cybersecurity Lab)
   1. Máy Đo Độ Mạnh Mật Khẩu (Thời gian thực, đồng hồ đo, 4 tiêu chí, gợi ý cải thiện)
   2. Máy Soi Tin Nhắn & Đường Link Lừa Đảo (7 nhóm dấu hiệu, tô màu từ khóa, hướng dẫn xử lý)
   100% xử lý cục bộ trên trình duyệt — tuyệt đối không lưu, ghi hay gửi dữ liệu người dùng.
   ========================================================================== */
(() => {
  'use strict';

  const COMMON_PASSWORDS = new Set([
    '123456', '12345678', '123456789', '1234567890', 'password', 'matkhau',
    'qwerty', 'admin', 'admin123', 'abc123', '111111', '000000', 'iloveyou',
    'anhyeuem', 'vietnam', 'hocsinh', '654321', '88888888'
  ]);

  // Bộ biểu tượng Lucide SVG đồng bộ (stroke-width 1.9, tuyệt đối không dùng emoji bàn phím)
  const IC = {
    shield: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    shieldCheck: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    shieldAlert: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    lock: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    key: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    scanSearch: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/></svg>',
    eye: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    sparkles: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
    checkCircle: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    circleDash: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/></svg>',
    clock: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    cpu: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>',
    gift: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>',
    landmark: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
    phoneCall: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    msgWarn: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4"/><path d="M12 15h.01"/></svg>',
    clipboard: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>',
    trash: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    rotateCcw: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    arrowRight: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    alertTriangle: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
    linkOff: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    wallet: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    userX: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/></svg>',
    bulb: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    info: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
  };

  // Giữ nguyên 5 tình huống mẫu thực tế của hệ thống, chuẩn hóa nhận diện trực quan
  const PHISHING_SAMPLES = [
    {
      id: 'gift',
      title: 'Tin nhắn trúng thưởng giả mạo',
      shortHint: 'Quà tặng miễn phí & link lạ',
      icon: IC.gift,
      tone: 'bg-amber-50 text-amber-700 border border-amber-200',
      text: 'CHÚC MỪNG! Bạn đã trúng 1 chiếc iPhone 16 Pro Max miễn phí! Bấm ngay vào http://tangqua-trungthuong2026.xyz/nhan-qua và nhập mật khẩu Facebook + mã OTP trong vòng 5 phút trước khi hết hạn!'
    },
    {
      id: 'bank',
      title: 'Giả mạo ngân hàng, yêu cầu cung cấp OTP',
      shortHint: 'Dọa khóa tài khoản & đòi OTP',
      icon: IC.landmark,
      tone: 'bg-rose-50 text-rose-700 border border-rose-200',
      text: 'CẢNH BÁO KHẨN: Tài khoản ngân hàng của bạn sẽ bị KHÓA sau 15 phút do đăng nhập bất thường. Truy cập ngay https://vietcombank-xacminh.top/login để xác thực số thẻ và mã OTP ngay lập tức.'
    },
    {
      id: 'police',
      title: 'Cuộc gọi giả danh cơ quan chức năng',
      shortHint: 'Ép giữ bí mật & cài tệp .apk',
      icon: IC.phoneCall,
      tone: 'bg-purple-50 text-purple-700 border border-purple-200',
      text: 'Cán bộ công an thông báo em liên quan vụ án rửa tiền. Tuyệt đối giữ bí mật không nói với bố mẹ! Tải và cài đặt ngay ứng dụng xác minh qua tệp dichvucong-xacminh.apk gửi trên Zalo.'
    },
    {
      id: 'friend',
      title: 'Bạn bè nhờ bình chọn trên mạng xã hội',
      shortHint: 'Tên miền sai chính tả & đòi OTP',
      icon: IC.msgWarn,
      tone: 'bg-blue-50 text-blue-700 border border-blue-200',
      text: 'Cậu ơi bình chọn cho em gái tớ thi vẽ tranh nhé! Bấm vào link này https://faceb00k-binhchon.click/vote rồi đăng nhập tài khoản Facebook + gửi mã 6 số OTP về máy để xác nhận bình chọn nha!'
    },
    {
      id: 'safe',
      title: 'Tin nhắn chính thức an toàn (mẫu đối chiếu)',
      shortHint: 'Tên miền .gov.vn chính thống',
      icon: IC.shieldCheck,
      tone: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      text: 'Thông báo từ Nhà trường: Lịch sinh hoạt chuyên đề Công dân số diễn ra lúc 8h00 thứ Hai tại Hội trường. Xem tài liệu ôn tập tại cổng thông tin chính thức của Bộ GD&ĐT https://moet.gov.vn.'
    }
  ];

  const DID_YOU_KNOW_TIPS = [
    {
      title: 'Bảo vệ mật khẩu',
      icon: IC.lock,
      text: 'Tăng mật khẩu từ 8 lên 12 ký tự có chữ hoa, số và ký tự đặc biệt giúp tăng thời gian dò phá từ vài phút lên hàng trăm năm.'
    },
    {
      title: 'Bảo mật tài khoản (2FA)',
      icon: IC.shieldCheck,
      text: 'Bật xác thực 2 yếu tố giúp kẻ xấu không thể đăng nhập ngay cả khi chúng vô tình biết mật khẩu của bạn.'
    },
    {
      title: 'Nhận diện website giả mạo',
      icon: IC.linkOff,
      text: 'Luôn soi kỹ từng chữ cái tên miền (ví dụ faceb00k dùng số 0 thay chữ o, hoặc đuôi lạ .xyz, .top, .click).'
    },
    {
      title: 'Bảo vệ mã OTP',
      icon: IC.key,
      text: 'Mã OTP là chìa khóa giao dịch dùng một lần — không ngân hàng, thầy cô hay cơ quan nhà nước nào yêu cầu đọc mã này.'
    },
    {
      title: 'Phòng tránh lừa đảo trực tuyến',
      icon: IC.phoneCall,
      text: 'Khi bị hối thúc hoặc đe dọa giữ bí mật, hãy dừng lại ngay và xác minh trực tiếp với bố mẹ, thầy cô hoặc Tổng đài 111.'
    }
  ];

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ---------- 1. THUẬT TOÁN ĐO ĐỘ MẠNH MẬT KHẨU (GIỮ NGUYÊN CỐT LÕI) ----------
  function evaluatePassword(pw) {
    const raw = String(pw || '');
    const lower = raw.toLowerCase();
    const checks = {
      len12: raw.length >= 12,
      len8: raw.length >= 8,
      upperLower: /[A-Z]/.test(raw) && /[a-z]/.test(raw),
      digit: /\d/.test(raw),
      symbol: /[^A-Za-z0-9]/.test(raw)
    };
    const isCommon = COMMON_PASSWORDS.has(lower);
    const hasDatePattern = /(19|20)\d{2}|(0?[1-9]|[12]\d|3[01])(0?[1-9]|1[0-2])\d{2,4}/.test(raw);
    const hasRepeat = /(.)\1{2,}|0123|1234|2345|abcd|qwer/i.test(raw);

    let charset = 0;
    if (/[a-z]/.test(raw)) charset += 26;
    if (/[A-Z]/.test(raw)) charset += 26;
    if (/\d/.test(raw)) charset += 10;
    if (/[^A-Za-z0-9]/.test(raw)) charset += 32;

    const entropy = raw.length && charset ? raw.length * Math.log2(charset) : 0;
    const seconds = isCommon ? 0.001 : (entropy > 0 ? Math.pow(2, entropy) / 1e10 : 0);

    let crackText = 'Chưa kiểm tra';
    if (raw.length > 0) {
      if (isCommon || seconds < 1) crackText = 'Tức thì (< 1 giây)';
      else if (seconds < 60) crackText = `Khoảng ${Math.round(seconds)} giây`;
      else if (seconds < 3600) crackText = `Khoảng ${Math.round(seconds / 60)} phút`;
      else if (seconds < 86400) crackText = `Khoảng ${Math.round(seconds / 3600)} giờ`;
      else if (seconds < 86400 * 30) crackText = `Khoảng ${Math.round(seconds / 86400)} ngày`;
      else if (seconds < 86400 * 365) crackText = `Khoảng ${Math.round(seconds / (86400 * 30))} tháng`;
      else if (seconds < 86400 * 365 * 1000) crackText = `Khoảng ${Math.round(seconds / (86400 * 365))} năm`;
      else if (seconds < 86400 * 365 * 1e6) crackText = `Khoảng ${Math.round(seconds / (86400 * 365 * 1000))} nghìn năm`;
      else crackText = 'Hàng triệu đến hàng tỷ năm';
    }

    let score = 0;
    if (raw.length >= 6) score += 12;
    if (checks.len8) score += 15;
    if (checks.len12) score += 23;
    if (checks.upperLower) score += 18;
    if (checks.digit) score += 14;
    if (checks.symbol) score += 18;
    if (isCommon) score = Math.min(score, 10);
    if (hasDatePattern) score = Math.max(5, score - 20);
    if (hasRepeat) score = Math.max(5, score - 15);
    score = Math.min(100, Math.max(0, score));

    let level = { tier: 'Chưa kiểm tra', stroke: '#cbd5e1', barCls: 'bg-slate-300', badgeCls: 'bg-slate-100 text-slate-600 border-slate-200', isStrong: false };
    if (raw.length > 0) {
      if (score < 30) {
        level = { tier: 'Rất yếu', stroke: '#dc2626', barCls: 'bg-red-600', badgeCls: 'bg-red-50 text-red-700 border-red-200', isStrong: false };
      } else if (score < 55) {
        level = { tier: 'Yếu', stroke: '#ea580c', barCls: 'bg-orange-500', badgeCls: 'bg-orange-50 text-orange-700 border-orange-200', isStrong: false };
      } else if (score < 75) {
        level = { tier: 'Trung bình', stroke: '#d97706', barCls: 'bg-amber-500', badgeCls: 'bg-amber-50 text-amber-800 border-amber-200', isStrong: false };
      } else if (score < 92) {
        level = { tier: 'Mạnh', stroke: '#059669', barCls: 'bg-emerald-600', badgeCls: 'bg-emerald-50 text-emerald-800 border-emerald-200', isStrong: true };
      } else {
        level = { tier: 'Rất mạnh', stroke: '#4f46e5', barCls: 'bg-indigo-600', badgeCls: 'bg-indigo-50 text-indigo-800 border-indigo-200', isStrong: true };
      }
    }

    const suggestions = [];
    if (raw.length > 0) {
      if (isCommon) suggestions.push('Không sử dụng mật khẩu phổ biến (như 123456, password, matkhau...) vì công cụ tấn công tự động thử trúng ngay lập tức.');
      if (hasDatePattern) suggestions.push('Tránh sử dụng ngày sinh, năm sinh hoặc thông tin cá nhân dễ bị người khác đoán ra.');
      if (hasRepeat) suggestions.push('Tránh chuỗi ký tự lặp lại hoặc liền kề trên bàn phím (1234, abcd, qwer...).');
      if (!checks.len12) suggestions.push('Tăng độ dài mật khẩu lên tối thiểu 12 ký tự để kéo dài đáng kể thời gian bị dò phá.');
      if (!checks.upperLower || !checks.digit || !checks.symbol) suggestions.push('Kết hợp đủ 4 nhóm ký tự: chữ in hoa, chữ thường, chữ số và ký tự đặc biệt.');
    }

    return { hasInput: raw.length > 0, length: raw.length, score, crackText, checks, level, suggestions, isCommon, hasDatePattern, hasRepeat, entropy: Math.round(entropy) };
  }

  function generateStrongSamplePassword() {
    const words = ['CaoBac', 'MeoSo', 'RongXanh', 'SaoSang', 'ThoNgoc', 'CuDem', 'LaChan'];
    const syms = ['@', '#', '!', '$', '%', '&', '*'];
    const w1 = words[Math.floor(Math.random() * words.length)];
    const w2 = words[Math.floor(Math.random() * words.length)];
    const num = Math.floor(100 + Math.random() * 899);
    const sym1 = syms[Math.floor(Math.random() * syms.length)];
    const sym2 = syms[Math.floor(Math.random() * syms.length)];
    return `${w1}${sym1}${num}${w2}${sym2}`;
  }

  // ---------- 2. THUẬT TOÁN SOI TIN NHẮN & ĐƯỜNG LINK LỪA ĐẢO (7 NHÓM DẤU HIỆU) ----------
  function inspectMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;

    const rules = [
      {
        id: 'otp',
        points: 35,
        severity: 'danger',
        icon: IC.key,
        title: 'Yêu cầu cung cấp mã OTP',
        shortWhy: 'Dấu hiệu nguy hiểm — mã OTP chỉ dùng cho chính chủ xác thực giao dịch.',
        detail: 'Không có ngân hàng, trường học hay quản trị viên uy tín nào yêu cầu gửi mã OTP 6 số qua tin nhắn hoặc đường dẫn lạ.',
        re: /(mã\s*(?:6\s*số\s*)?otp|\botp\b|mã\s*xác\s*thực\s*gửi\s*về\s*máy)/gi
      },
      {
        id: 'credentials',
        points: 30,
        severity: 'danger',
        icon: IC.lock,
        title: 'Yêu cầu thông tin đăng nhập',
        shortWhy: 'Nguy cơ đánh cắp tài khoản, thẻ ngân hàng hoặc danh tính cá nhân.',
        detail: 'Yêu cầu nhập mật khẩu, số thẻ, mã PIN hoặc CCCD vào trang không chính thức là thủ đoạn chiếm đoạt tài khoản phổ biến.',
        re: /(mật\s*khẩu|số\s*thẻ|mã\s*pin|cccd|căn\s*cước|đăng\s*nhập\s*tài\s*khoản)/gi
      },
      {
        id: 'suspicious_link',
        points: 35,
        severity: 'danger',
        icon: IC.linkOff,
        title: 'Đường link đáng ngờ hoặc tệp cài đặt lạ',
        shortWhy: 'Cần kiểm tra kỹ nguồn gốc liên kết — có dấu hiệu tên miền giả mạo hoặc mã độc.',
        detail: 'Kẻ xấu thường dùng đuôi miền lạ (.xyz, .top, .click, .tk), viết sai chính tả (faceb00k), dùng HTTP không mã hóa hoặc gửi tệp cài đặt .apk/.exe.',
        re: /(https?:\/\/[^\s]*(\.xyz|\.top|\.tk|\.click|\.vip|faceb00k|vietcombank-|trungthuong|binhchon|nhan-qua)[^\s]*|http:\/\/[^\s]+|bit\.ly\/[^\s]+|tinyurl\.com\/[^\s]+|[a-z0-9._-]+\.(?:apk|exe)\b|cài\s*đặt\s*ứng\s*dụng\s*xác\s*minh)/gi
      },
      {
        id: 'urgency',
        points: 20,
        severity: 'warn',
        icon: IC.clock,
        title: 'Nội dung tạo cảm giác khẩn cấp',
        shortWhy: 'Tạo áp lực thời gian hoặc ép giữ bí mật để làm nạn nhân mất bình tĩnh.',
        detail: 'Các cụm từ hối thúc như "khóa sau 15 phút", "trong vòng 5 phút", "ngay lập tức" hoặc "không nói với bố mẹ" nhằm ngăn bạn kịp kiểm chứng.',
        re: /(khóa\s*(?:tài\s*khoản)?\s*sau\s*\d+\s*phút|trong\s*vòng\s*\d+\s*phút|ngay\s*lập\s*tức|khẩn\s*cấp|cảnh\s*báo\s*khẩn|không\s*nói\s*với\s*(?:bố\s*mẹ|gia\s*đình)|giữ\s*bí\s*mật)/gi
      },
      {
        id: 'bait',
        points: 20,
        severity: 'warn',
        icon: IC.gift,
        title: 'Hứa hẹn trúng thưởng bất thường',
        shortWhy: 'Chiêu thức mồi nhử lợi ích lớn để dụ người dùng bấm vào liên kết.',
        detail: 'Thông báo trúng điện thoại đắt tiền, nhận quà miễn phí hoặc việc nhẹ lương cao bất thường là cái bẫy thu thập dữ liệu.',
        re: /(trúng\s*thưởng|trúng\s*\d+\s*chiếc[^\n,.!]*|miễn\s*phí|nạp\s*kim\s*cương|việc\s*nhẹ\s*lương\s*cao|hoa\s*hồng\s*cao|chốt\s*đơn|tặng\s*iphone)/gi
      },
      {
        id: 'money',
        points: 25,
        severity: 'danger',
        icon: IC.wallet,
        title: 'Yêu cầu chuyển tiền hoặc đóng phí',
        shortWhy: 'Tuyệt đối không giao dịch tài chính theo yêu cầu nhắn tin chưa xác minh.',
        detail: 'Kẻ lừa đảo thường viện cớ mượn tiền gấp, đóng phí nhận thưởng hoặc chuyển khoản chứng minh trong sạch để chiếm đoạt tiền.',
        re: /(chuyển\s*tiền|chuyển\s*khoản|mượn\s*tiền|nạp\s*thẻ|đặt\s*cọc|đóng\s*phí|nhận\s*tiền)/gi
      },
      {
        id: 'impersonation',
        points: 25,
        severity: 'warn',
        icon: IC.userX,
        title: 'Giả mạo tổ chức hoặc cá nhân',
        shortWhy: 'Cần xác minh danh tính người gửi qua kênh liên lạc độc lập.',
        detail: 'Tự xưng cán bộ công an, nhân viên ngân hàng hoặc dùng tài khoản bạn bè bị chiếm quyền để tạo lòng tin và điều hướng làm theo yêu cầu.',
        re: /(cán\s*bộ\s*công\s*an|vụ\s*án\s*rửa\s*tiền|tài\s*khoản\s*ngân\s*hàng\s*của\s*bạn|bình\s*chọn\s*cho\s*em\s*gái)/gi
      }
    ];

    let risk = 0;
    const hits = [];
    const keywordBreakdowns = [];

    rules.forEach(rule => {
      const matches = text.match(rule.re);
      if (matches && matches.length) {
        risk += rule.points;
        const uniqueMatches = [...new Set(matches.map(m => m.trim()))].slice(0, 3);
        hits.push({
          id: rule.id,
          severity: rule.severity,
          icon: rule.icon,
          title: rule.title,
          detail: rule.detail,
          samples: uniqueMatches
        });
        uniqueMatches.forEach(phrase => {
          keywordBreakdowns.push({
            phrase,
            severity: rule.severity,
            reason: rule.shortWhy,
            category: rule.title
          });
        });
      }
    });

    // Tô màu trực tiếp các cụm từ phát hiện được trên bản văn bản đã escape an toàn
    let highlighted = esc(text);
    const orderedHighlights = [...keywordBreakdowns]
      .sort((a, b) => b.phrase.length - a.phrase.length)
      .filter((item, idx, arr) => arr.findIndex(x => x.phrase.toLowerCase() === item.phrase.toLowerCase()) === idx);

    orderedHighlights.forEach(item => {
      const safePhrase = esc(item.phrase);
      const reEsc = safePhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const cls = item.severity === 'danger' ? 'lab-mark-danger' : 'lab-mark-warn';
      highlighted = highlighted.replace(
        new RegExp(`(${reEsc})`, 'gi'),
        `<mark class="${cls}">$1</mark>`
      );
    });

    const hasOfficialGovEdu = /https:\/\/[a-z0-9.-]+\.(gov\.vn|edu\.vn)\b/i.test(text);
    if (hasOfficialGovEdu && hits.length === 0) {
      risk = 0;
    }
    risk = Math.min(100, risk);

    // 4 mức độ rủi ro chuẩn hóa — không bao giờ khẳng định an toàn tuyệt đối chỉ từ từ khóa
    let verdict;
    if (risk === 0) {
      verdict = {
        key: 'safe',
        label: 'An toàn theo các dấu hiệu được kiểm tra',
        summary: hasOfficialGovEdu
          ? 'Không phát hiện dấu hiệu lừa đảo trong bộ quy tắc kiểm tra; liên kết thuộc tên miền chính thống (.gov.vn / .edu.vn) sử dụng HTTPS. Dù vậy, công cụ chỉ phân tích dựa trên mẫu dấu hiệu phổ biến — bạn vẫn nên kiểm tra kỹ nguồn gửi trước khi thao tác.'
          : 'Không phát hiện từ khóa lừa đảo phổ biến trong nội dung này. Tuy nhiên, phân tích tự động không khẳng định an toàn tuyệt đối 100% — hãy luôn cảnh giác nếu người gửi là người lạ.',
        panelCls: 'border-emerald-200 bg-emerald-50/70',
        badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        barCls: 'bg-emerald-600',
        icon: IC.shieldCheck
      };
    } else if (risk < 35) {
      verdict = {
        key: 'caution',
        label: 'Cần thận trọng',
        summary: 'Nội dung có một số yếu tố cần kiểm chứng thêm. Hãy xác nhận lại qua kênh liên hệ chính thức trước khi phản hồi hoặc làm theo.',
        panelCls: 'border-amber-200 bg-amber-50/75',
        badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
        barCls: 'bg-amber-500',
        icon: IC.alertTriangle
      };
    } else if (risk < 65) {
      verdict = {
        key: 'suspicious',
        label: 'Có dấu hiệu lừa đảo',
        summary: 'Phát hiện nhiều dấu hiệu bất thường thường xuất hiện trong kịch bản lừa đảo trực tuyến. Không bấm liên kết và không chia sẻ thông tin cá nhân.',
        panelCls: 'border-orange-300 bg-orange-50/80',
        badgeCls: 'bg-orange-100 text-orange-900 border-orange-300',
        barCls: 'bg-orange-500',
        icon: IC.shieldAlert
      };
    } else {
      verdict = {
        key: 'high',
        label: 'Nguy cơ cao',
        summary: 'Nội dung chứa nhiều dấu hiệu lừa đảo mức độ nghiêm trọng. Dừng tương tác ngay lập tức, không bấm đường dẫn, không cài tệp và báo cho người lớn đáng tin cậy hoặc Tổng đài 111.',
        panelCls: 'border-rose-300 bg-rose-50/80',
        badgeCls: 'bg-rose-100 text-rose-800 border-rose-300',
        barCls: 'bg-rose-600',
        icon: IC.shieldAlert
      };
    }

    return { risk, hits, keywordBreakdowns: orderedHighlights, highlighted, verdict };
  }

  // ---------- RENDER GIAO DIỆN PHÒNG THÍ NGHIỆM AN TOÀN SỐ ----------
  function renderSafetyLabPage() {
    const root = document.getElementById('safety-lab-root');
    if (!root) return;

    let activeSampleIdx = -1;

    root.innerHTML = `
      <div class="lab-shell space-y-6">
        <!-- 1. BANNER GIỚI THIỆU PHÒNG THÍ NGHIỆM -->
        <header class="lab-hero flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div class="space-y-3 max-w-2xl">
            <div class="inline-flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-blue-100">
                ${IC.shield}<span>Phòng mô phỏng tương tác · Tỉnh Táo Online</span>
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-1 text-[11px] font-bold text-emerald-100">
                ${IC.lock}<span>Xử lý cục bộ · Không lưu dữ liệu</span>
              </span>
            </div>

            <h2>PHÒNG THÍ NGHIỆM AN TOÀN SỐ</h2>
            <p>
              Khám phá và thực hành các kỹ năng bảo vệ bản thân trên không gian mạng thông qua những công cụ mô phỏng tương tác.
            </p>

            <div class="flex flex-wrap gap-2.5 pt-1">
              <button type="button" id="lab-jump-pw" class="lab-hero-chip">
                ${IC.key}<span>Thực hành kiểm tra mật khẩu</span>
              </button>
              <button type="button" id="lab-jump-scam" class="lab-hero-chip">
                ${IC.scanSearch}<span>Khám phá cách nhận diện lừa đảo trực tuyến</span>
              </button>
            </div>
          </div>

          <!-- Hình minh họa vector công nghệ số gọn gàng (Khiên bảo mật + Kính lúp + Ổ khóa) -->
          <div class="hidden sm:flex shrink-0 items-center justify-center" aria-hidden="true">
            <svg width="210" height="126" viewBox="0 0 210 126" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="8" width="198" height="110" rx="16" fill="rgba(255,255,255,0.07)" stroke="rgba(148,163,184,0.28)" stroke-width="1.2"/>
              <path d="M24 94 H186" stroke="rgba(148,163,184,0.18)" stroke-dasharray="4 4"/>
              <!-- Khiên bảo mật -->
              <path d="M62 24 L92 34 V60 C92 78 79 90 62 96 C45 90 32 78 32 60 V34 Z" fill="rgba(59,130,246,0.26)" stroke="#93C5FD" stroke-width="2.2"/>
              <rect x="51" y="54" width="22" height="18" rx="4" fill="#FFFFFF"/>
              <path d="M56 54 V48 A6 6 0 0 1 68 48 V54" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="62" cy="63" r="2.2" fill="#1E3A8A"/>
              <!-- Kính lúp soi dữ liệu -->
              <circle cx="144" cy="54" r="22" fill="rgba(124,58,237,0.28)" stroke="#C4B5FD" stroke-width="2.4"/>
              <path d="M134 54 H154 M144 44 V64" stroke="#E0E7FF" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
              <line x1="160" y1="70" x2="176" y2="86" stroke="#DDD6FE" stroke-width="5" stroke-linecap="round"/>
              <!-- Nút tín hiệu -->
              <circle cx="108" cy="40" r="3" fill="#34D399"/>
              <circle cx="114" cy="76" r="2.5" fill="#60A5FA"/>
            </svg>
          </div>
        </header>

        <!-- THANH CHUYỂN ĐỔI 2 CÔNG CỤ PHÒNG THÍ NGHIỆM (TOÀN CHIỀU RỘNG · KHÔNG TRỐNG CỘT) -->
        <div id="lab-tool-switcher" class="lab-switcher-grid" role="tablist" aria-label="Chọn công cụ phòng thí nghiệm">
          <button type="button" id="lab-tab-btn-pw" role="tab" aria-selected="true" aria-controls="lab-tool-password" data-lab-switch="pw" class="lab-switch-btn is-active is-blue">
            <span class="lab-switch-ico">${IC.key}</span>
            <span class="min-w-0 flex-1 text-left">
              <span class="block text-[10.5px] font-extrabold uppercase tracking-wider opacity-75">Công cụ 1 · Bảo mật tài khoản</span>
              <span class="block text-sm sm:text-[15px] font-extrabold leading-snug truncate">Máy Đo Độ Mạnh Mật Khẩu</span>
            </span>
            <span class="lab-switch-pill">Đang mở</span>
          </button>
          <button type="button" id="lab-tab-btn-scam" role="tab" aria-selected="false" aria-controls="lab-tool-scam" data-lab-switch="scam" class="lab-switch-btn is-violet">
            <span class="lab-switch-ico">${IC.scanSearch}</span>
            <span class="min-w-0 flex-1 text-left">
              <span class="block text-[10.5px] font-extrabold uppercase tracking-wider opacity-75">Công cụ 2 · Chống lừa đảo</span>
              <span class="block text-sm sm:text-[15px] font-extrabold leading-snug truncate">Máy Soi Tin Nhắn &amp; Đường Link</span>
            </span>
            <span class="lab-switch-pill">Chuyển công cụ</span>
          </button>
        </div>

        <!-- 2 CÔNG CỤ CHÍNH (MỖI CÔNG CỤ HIỂN THỊ TOÀN CHIỀU RỘNG 5/7 CÂN ĐỐI, KHÔNG TRỐNG MẢNG TRÁI) -->
        <div class="space-y-6">
          <!-- CÔNG CỤ 1: MÁY ĐO ĐỘ MẠNH MẬT KHẨU -->
          <section id="lab-tool-password" role="tabpanel" class="lab-tool-card lab-tool-blue" aria-label="Máy đo độ mạnh mật khẩu">
            <div class="lab-tool-banner lab-banner-blue">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="flex items-start gap-3">
                  <span class="lab-banner-ico bg-white/15 text-sky-200 border border-white/25">${IC.key}</span>
                  <div class="space-y-0.5">
                    <span class="inline-flex items-center rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-100">Công cụ 1 · Bảo mật tài khoản</span>
                    <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug">Máy Đo Độ Mạnh Mật Khẩu</h3>
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <button type="button" id="lab-pw-gen" class="lab-banner-btn-primary">
                    ${IC.sparkles}<span>Tạo mật khẩu mạnh</span>
                  </button>
                  <button type="button" id="lab-pw-reset" class="lab-banner-btn-ghost" title="Thử lại">
                    ${IC.rotateCcw}<span>Thử lại</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="lab-tool-body">
              <div class="grid gap-6 lg:grid-cols-12 items-start">
                <!-- Cột trái (5/12): Hướng dẫn, Nhập liệu & 4 tiêu chí -->
                <div class="lg:col-span-5 space-y-4">
                  <!-- Hướng dẫn 3 bước ngắn -->
                  <div class="lab-steps-bar lab-steps-blue" aria-label="Hướng dẫn sử dụng công cụ đo mật khẩu">
                    <span class="lab-step-item"><span class="lab-step-num">1</span>Nhập mật khẩu mẫu</span>
                    <span class="lab-step-item"><span class="lab-step-num">2</span>Xem đồng hồ phân tích</span>
                    <span class="lab-step-item"><span class="lab-step-num">3</span>Đạt đủ 4 tiêu chí</span>
                  </div>

                  <!-- Khu vực nhập mật khẩu -->
                  <div class="space-y-2">
                    <label for="lab-pw-input" class="block text-xs font-extrabold text-slate-800">Nhập mật khẩu mẫu để kiểm tra theo thời gian thực</label>
                    <div class="lab-pw-input-wrap">
                      <div class="relative flex-1">
                        <input id="lab-pw-input" type="text" autocomplete="off" spellcheck="false" placeholder="Ví dụ: 123456 hoặc MeoSo@2026#AnToan" class="lab-pw-input" />
                        <button type="button" id="lab-pw-toggle" title="Ẩn hoặc hiện mật khẩu" aria-label="Ẩn hoặc hiện mật khẩu" class="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-blue-100/70 hover:text-blue-800 transition">
                          ${IC.eye}
                        </button>
                      </div>
                    </div>
                    <div class="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-blue-700/90">
                      <span>${IC.info}</span>
                      <span>Chỉ nhập mật khẩu mẫu, không nhập mật khẩu thật đang sử dụng.</span>
                    </div>
                  </div>

                  <!-- 4 Tiêu chí đánh giá bảo mật dạng checklist trực quan -->
                  <div class="space-y-2.5 pt-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-extrabold text-slate-800">4 Tiêu chí đánh giá bảo mật</span>
                      <span id="lab-pw-ck-count" class="text-[11px] font-bold text-slate-500">0 / 4 tiêu chí đạt</span>
                    </div>
                    <div id="lab-pw-checks" class="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      <div data-ck="len12" class="lab-ck-item">
                        <span class="inline-flex items-center gap-2 min-w-0"><span class="lab-ck-ico">${IC.circleDash}</span><span>Độ dài ≥ 12 ký tự</span></span>
                        <span class="lab-ck-status">Chưa đạt</span>
                      </div>
                      <div data-ck="upperLower" class="lab-ck-item">
                        <span class="inline-flex items-center gap-2 min-w-0"><span class="lab-ck-ico">${IC.circleDash}</span><span>Chữ hoa &amp; chữ thường</span></span>
                        <span class="lab-ck-status">Chưa đạt</span>
                      </div>
                      <div data-ck="digit" class="lab-ck-item">
                        <span class="inline-flex items-center gap-2 min-w-0"><span class="lab-ck-ico">${IC.circleDash}</span><span>Có chữ số (0–9)</span></span>
                        <span class="lab-ck-status">Chưa đạt</span>
                      </div>
                      <div data-ck="symbol" class="lab-ck-item">
                        <span class="inline-flex items-center gap-2 min-w-0"><span class="lab-ck-ico">${IC.circleDash}</span><span>Ký tự đặc biệt (!@#)</span></span>
                        <span class="lab-ck-status">Chưa đạt</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Cột phải (7/12): Bảng trực quan hóa kết quả đo độ mạnh -->
                <div class="lg:col-span-7 space-y-4">
                  <!-- Trạng thái chờ khi chưa nhập mật khẩu -->
                  <div id="lab-pw-empty" class="lab-empty-stage lab-empty-blue p-8 text-center space-y-3 min-h-[270px] flex flex-col items-center justify-center">
                    <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md">${IC.lock}</div>
                    <div class="text-base font-extrabold text-slate-900">Sẵn sàng đo độ mạnh mật khẩu</div>
                    <p class="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">Gõ một mật khẩu mẫu vào ô bên trái hoặc bấm <strong>Tạo mật khẩu mạnh</strong> để quan sát đồng hồ phân tích &amp; ước tính thời gian hacker bẻ khóa theo thời gian thực.</p>
                  </div>

                  <!-- Trực quan hóa kết quả (chỉ hiển thị khi đã nhập dữ liệu) -->
                  <div id="lab-pw-result" class="hidden lab-result-panel space-y-4">
                    <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                      <!-- Đồng hồ đo độ mạnh dạng vòng cung SVG -->
                      <div class="flex flex-col items-center justify-center shrink-0">
                        <svg class="lab-gauge-svg" viewBox="0 0 144 86" role="img" aria-label="Đồng hồ độ mạnh mật khẩu">
                          <path d="M 16 74 A 56 56 0 0 1 128 74" fill="none" stroke="#e2e8f0" stroke-width="12" stroke-linecap="round"/>
                          <path id="lab-pw-gauge-arc" class="lab-gauge-arc" d="M 16 74 A 56 56 0 0 1 128 74" fill="none" stroke="#dc2626" stroke-width="12" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="176"/>
                          <text id="lab-pw-gauge-score" x="72" y="64" text-anchor="middle" fill="#0f172a" font-size="22" font-weight="800" font-family="Be Vietnam Pro, sans-serif">0</text>
                          <text x="72" y="80" text-anchor="middle" fill="#64748b" font-size="10" font-weight="700" font-family="Be Vietnam Pro, sans-serif">ĐIỂM / 100</text>
                        </svg>
                      </div>

                      <!-- Phân loại & Thống kê thời gian bẻ khóa -->
                      <div class="flex-1 space-y-3 min-w-0">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <span class="text-xs font-bold text-slate-500">Mức độ an toàn</span>
                          <span id="lab-pw-tier" class="inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-extrabold">Rất yếu</span>
                        </div>
                        <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div id="lab-pw-bar" class="h-full rounded-full transition-all duration-300" style="width: 0%"></div>
                        </div>
                        <div class="grid gap-2 sm:grid-cols-2">
                          <div class="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                            <div class="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase text-slate-400">${IC.clock}<span>Thời gian bẻ khóa ước tính</span></div>
                            <div id="lab-pw-crack" class="mt-0.5 text-xs font-extrabold text-slate-900">—</div>
                          </div>
                          <div class="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                            <div class="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase text-slate-400">${IC.cpu}<span>Độ hỗn loạn (Entropy)</span></div>
                            <div id="lab-pw-entropy" class="mt-0.5 text-xs font-extrabold text-indigo-800">0 bits</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Đề xuất cải thiện hoặc phản hồi tích cực -->
                    <div id="lab-pw-feedback" class="rounded-xl border p-3.5 text-xs space-y-1.5"></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- CÔNG CỤ 2: MÁY SOI TIN NHẮN & ĐƯỜNG LINK LỪA ĐẢO -->
          <section id="lab-tool-scam" role="tabpanel" class="hidden lab-tool-card lab-tool-violet" aria-label="Máy soi tin nhắn và đường link lừa đảo">
            <div class="lab-tool-banner lab-banner-violet">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="flex items-start gap-3">
                  <span class="lab-banner-ico bg-white/15 text-violet-200 border border-white/25">${IC.scanSearch}</span>
                  <div class="space-y-0.5">
                    <span class="inline-flex items-center rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-100">Công cụ 2 · Chống lừa đảo</span>
                    <h3 class="text-base sm:text-lg font-extrabold text-white leading-snug">Máy Soi Tin Nhắn &amp; Đường Link</h3>
                  </div>
                </div>
                <button type="button" id="lab-scam-next" class="lab-banner-btn-ghost">
                  <span>Tình huống tiếp theo</span>${IC.arrowRight}
                </button>
              </div>
            </div>

            <div class="lab-tool-body">
              <div class="grid gap-6 lg:grid-cols-12 items-start">
                <!-- Cột trái (5/12 · ghim dính khi cuộn): Tình huống mẫu + Khung nhập nội dung -->
                <div class="lg:col-span-5 lg:sticky lg:top-4 space-y-4">
                  <!-- Hướng dẫn 3 bước ngắn -->
                  <div class="lab-steps-bar lab-steps-violet" aria-label="Hướng dẫn sử dụng công cụ soi lừa đảo">
                    <span class="lab-step-item"><span class="lab-step-num">1</span>Chọn tình huống hoặc dán nội dung</span>
                    <span class="lab-step-item"><span class="lab-step-num">2</span>Nhấn Phân tích</span>
                    <span class="lab-step-item"><span class="lab-step-num">3</span>Xem dấu hiệu &amp; cách xử lý</span>
                  </div>

                  <!-- Khu vực lựa chọn 5 tình huống mẫu -->
                  <div class="space-y-2">
                    <div class="text-xs font-extrabold text-slate-800">Chọn tình huống mô phỏng để thực hành</div>
                    <div class="lab-scenario-grid" id="lab-scenario-list">
                      ${PHISHING_SAMPLES.map((s, idx) => `
                        <button type="button" data-scam-sample="${idx}" class="lab-scenario-card ${idx === PHISHING_SAMPLES.length - 1 ? 'sm:col-span-2' : ''}">
                          <span class="lab-scenario-ico ${s.tone}">${s.icon}</span>
                          <span class="min-w-0 flex-1">
                            <span class="block text-xs font-bold text-slate-900 leading-snug">${esc(s.title)}</span>
                            <span class="block text-[11px] text-slate-500 truncate mt-0.5">${esc(s.shortHint)}</span>
                          </span>
                        </button>`).join('')}
                    </div>
                  </div>

                  <!-- Khu vực nhập nội dung -->
                  <div class="space-y-2.5">
                    <label for="lab-scam-input" class="block text-xs font-extrabold text-slate-800">Nội dung tin nhắn, email hoặc đường dẫn URL cần kiểm tra</label>
                    <textarea id="lab-scam-input" rows="4" placeholder="Nhập hoặc dán tin nhắn, email, đường link đáng ngờ vào đây..." class="lab-textarea"></textarea>
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-violet-700/90">
                        <span>${IC.shield}</span>
                        <span>Chỉ phân tích văn bản cục bộ, không tự động truy cập liên kết đáng ngờ.</span>
                      </span>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <button type="button" id="lab-scam-run" class="lab-btn-primary lab-btn-scan flex-1 min-w-[160px]">
                        ${IC.scanSearch}<span>Phân tích ngay</span>
                      </button>
                      <button type="button" id="lab-scam-paste" class="lab-btn-secondary">
                        ${IC.clipboard}<span>Dán</span>
                      </button>
                      <button type="button" id="lab-scam-clear" class="lab-btn-secondary">
                        ${IC.trash}<span>Xóa</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Cột phải (7/12): Bảng kết quả phân tích chi tiết, không bao giờ để trống cột trái -->
                <div class="lg:col-span-7">
                  <div id="lab-scam-result" class="space-y-3">
                    <div class="lab-empty-stage lab-empty-violet p-8 text-center space-y-3 min-h-[340px] flex flex-col items-center justify-center">
                      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">${IC.scanSearch}</div>
                      <div class="text-base font-extrabold text-slate-900">Sẵn sàng quét dấu hiệu lừa đảo</div>
                      <p class="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">Chọn nhanh một tình huống mẫu ở cột bên trái hoặc dán tin nhắn bất kỳ rồi bấm <strong>Phân tích ngay</strong> để xem bảng đánh giá rủi ro, các cụm từ nguy hiểm được tô nổi và hướng dẫn xử lý an toàn.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- KHU VỰC KIẾN THỨC NGẮN: BẠN CÓ BIẾT? -->
        <section aria-label="Bạn có biết về an toàn số" class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-800">${IC.bulb}</span>
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-slate-800">Bạn có biết?</h3>
          </div>
          <div class="lab-dyk-grid">
            ${DID_YOU_KNOW_TIPS.map(tip => `
              <article class="lab-dyk-card">
                <div class="inline-flex items-center gap-2 text-xs font-extrabold text-[#1e3a8a]">
                  <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-800">${tip.icon}</span>
                  <span>${esc(tip.title)}</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">${esc(tip.text)}</p>
              </article>`).join('')}
          </div>
        </section>
      </div>
    `;

    // ----- Tool switcher (Full-width balanced workspace, zero empty column void) -----
    const switchLabTool = (tool) => {
      const isScam = tool === 'scam';
      const pwPanel = document.getElementById('lab-tool-password');
      const scamPanel = document.getElementById('lab-tool-scam');
      const pwBtn = document.getElementById('lab-tab-btn-pw');
      const scamBtn = document.getElementById('lab-tab-btn-scam');
      pwPanel?.classList.toggle('hidden', isScam);
      scamPanel?.classList.toggle('hidden', !isScam);
      if (pwBtn) {
        pwBtn.classList.toggle('is-active', !isScam);
        pwBtn.setAttribute('aria-selected', String(!isScam));
        const pill = pwBtn.querySelector('.lab-switch-pill');
        if (pill) pill.textContent = !isScam ? 'Đang mở' : 'Chuyển công cụ';
      }
      if (scamBtn) {
        scamBtn.classList.toggle('is-active', isScam);
        scamBtn.setAttribute('aria-selected', String(isScam));
        const pill = scamBtn.querySelector('.lab-switch-pill');
        if (pill) pill.textContent = isScam ? 'Đang mở' : 'Chuyển công cụ';
      }
    };
    root.querySelectorAll('[data-lab-switch]').forEach(btn => {
      btn.addEventListener('click', () => switchLabTool(btn.dataset.labSwitch));
    });

    // ----- Quick jump buttons in hero -----
    document.getElementById('lab-jump-pw')?.addEventListener('click', () => {
      switchLabTool('pw');
      document.getElementById('lab-tool-password')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('lab-pw-input')?.focus();
    });
    document.getElementById('lab-jump-scam')?.addEventListener('click', () => {
      switchLabTool('scam');
      document.getElementById('lab-tool-scam')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('lab-scam-input')?.focus();
    });

    // ----- Wire Tool 1: Password Strength Lab -----
    const pwInput = document.getElementById('lab-pw-input');
    const pwToggle = document.getElementById('lab-pw-toggle');
    const pwEmpty = document.getElementById('lab-pw-empty');
    const pwResult = document.getElementById('lab-pw-result');

    const updatePwUI = () => {
      const res = evaluatePassword(pwInput.value);

      // Checklist 4 tiêu chí luôn cập nhật trực quan
      const ckLabels = {
        len12: 'Độ dài phù hợp (≥ 12 ký tự)',
        upperLower: 'Có chữ hoa và chữ thường',
        digit: 'Có chữ số (0–9)',
        symbol: 'Có ký tự đặc biệt (!@#$%)'
      };
      let passedCount = 0;
      Object.entries(ckLabels).forEach(([k]) => {
        const el = root.querySelector(`[data-ck="${k}"]`);
        if (!el) return;
        const ok = res.hasInput && !!res.checks[k];
        if (ok) passedCount++;
        el.classList.toggle('is-pass', ok);
        const ico = el.querySelector('.lab-ck-ico');
        const st = el.querySelector('.lab-ck-status');
        if (ico) ico.innerHTML = ok ? IC.checkCircle : IC.circleDash;
        if (st) st.textContent = ok ? 'Đã đáp ứng' : 'Chưa đáp ứng';
      });
      const ckCountEl = document.getElementById('lab-pw-ck-count');
      if (ckCountEl) ckCountEl.textContent = `${passedCount} / 4 tiêu chí đạt`;

      // Không hiển thị bảng kết quả khi chưa nhập dữ liệu
      if (!res.hasInput) {
        pwEmpty?.classList.remove('hidden');
        pwResult?.classList.add('hidden');
        return;
      }

      pwEmpty?.classList.add('hidden');
      pwResult?.classList.remove('hidden');

      const arc = document.getElementById('lab-pw-gauge-arc');
      const gaugeScore = document.getElementById('lab-pw-gauge-score');
      const tierEl = document.getElementById('lab-pw-tier');
      const barEl = document.getElementById('lab-pw-bar');
      const crackEl = document.getElementById('lab-pw-crack');
      const entropyEl = document.getElementById('lab-pw-entropy');
      const fbEl = document.getElementById('lab-pw-feedback');

      const dashLen = 176;
      const offset = dashLen - (dashLen * res.score) / 100;
      if (arc) {
        arc.style.strokeDashoffset = String(offset.toFixed(1));
        arc.setAttribute('stroke', res.level.stroke);
      }
      if (gaugeScore) gaugeScore.textContent = String(res.score);
      if (tierEl) {
        tierEl.textContent = res.level.tier;
        tierEl.className = `inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-extrabold ${res.level.badgeCls}`;
      }
      if (barEl) {
        barEl.style.width = `${res.score}%`;
        barEl.className = `h-full rounded-full transition-all duration-300 ${res.level.barCls}`;
      }
      if (crackEl) crackEl.textContent = res.crackText;
      if (entropyEl) entropyEl.textContent = `${res.entropy} bits (${res.length} ký tự)`;

      if (fbEl) {
        if (res.level.isStrong && res.suggestions.length === 0) {
          fbEl.className = 'rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5 text-xs text-emerald-900 space-y-1.5';
          fbEl.innerHTML = `
            <div class="inline-flex items-center gap-1.5 font-extrabold text-emerald-800">${IC.shieldCheck}<span>Mật khẩu mẫu đạt độ an toàn cao!</span></div>
            <p class="leading-relaxed">Mật khẩu đã kết hợp tốt độ dài và đa dạng ký tự. Mẹo thực tế: không dùng chung một mật khẩu cho nhiều tài khoản và luôn bật xác thực 2 yếu tố (2FA).</p>`;
        } else {
          fbEl.className = 'rounded-xl border border-amber-200 bg-amber-50/85 p-3.5 text-xs text-amber-950 space-y-1.5';
          fbEl.innerHTML = `
            <div class="inline-flex items-center gap-1.5 font-extrabold text-amber-900">${IC.alertTriangle}<span>Đề xuất cải thiện mật khẩu:</span></div>
            <ul class="list-disc pl-4 space-y-1 text-[11.5px] leading-relaxed">
              ${res.suggestions.map(s => `<li>${esc(s)}</li>`).join('')}
            </ul>`;
        }
      }
    };

    pwInput?.addEventListener('input', updatePwUI);
    pwToggle?.addEventListener('click', () => {
      const nextType = pwInput.type === 'password' ? 'text' : 'password';
      pwInput.type = nextType;
      pwToggle.innerHTML = nextType === 'password' ? IC.eyeOff : IC.eye;
    });
    document.getElementById('lab-pw-gen')?.addEventListener('click', () => {
      pwInput.value = generateStrongSamplePassword();
      pwInput.type = 'text';
      if (pwToggle) pwToggle.innerHTML = IC.eye;
      updatePwUI();
    });
    document.getElementById('lab-pw-reset')?.addEventListener('click', () => {
      pwInput.value = '';
      updatePwUI();
      pwInput.focus();
    });

    // ----- Wire Tool 2: Phishing & Link Inspector -----
    const scamInput = document.getElementById('lab-scam-input');
    const scamOut = document.getElementById('lab-scam-result');

    const highlightActiveScenario = (idx) => {
      activeSampleIdx = idx;
      root.querySelectorAll('[data-scam-sample]').forEach(btn => {
        btn.classList.toggle('is-active', Number(btn.dataset.scamSample) === idx);
      });
    };

    const resetScamResult = () => {
      scamOut.innerHTML = `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center space-y-2">
          <div class="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-800">${IC.scanSearch}</div>
          <div class="text-sm font-bold text-slate-800">Đã làm mới ô kiểm tra</div>
          <p class="text-xs text-slate-500 max-w-sm mx-auto">Chọn một tình huống mẫu phía trên hoặc dán tin nhắn/URL mới rồi nhấn <strong>Phân tích ngay</strong>.</p>
        </div>`;
    };

    const runInspector = () => {
      const r = inspectMessage(scamInput.value);
      if (!r) {
        scamOut.innerHTML = `
          <div class="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-2.5 text-xs font-bold text-amber-900">
            ${IC.alertTriangle}<span>Vui lòng chọn một tình huống mẫu hoặc nhập tin nhắn/đường link để phân tích.</span>
          </div>`;
        scamInput.focus();
        return;
      }

      const actionSteps = [
        'Không nhấn vào liên kết đáng ngờ hoặc tải tệp cài đặt gửi qua tin nhắn.',
        'Không cung cấp mã OTP, mật khẩu, số thẻ ngân hàng hay CCCD.',
        'Không chuyển tiền hoặc đóng phí theo yêu cầu chưa được xác minh.',
        'Xác minh trực tiếp qua kênh chính thức (hỏi bố mẹ, thầy cô, nhà trường hoặc gọi Tổng đài 111).',
        'Chặn và báo cáo tài khoản hoặc số điện thoại có dấu hiệu lừa đảo.'
      ];

      scamOut.innerHTML = `
        <div class="lab-result-panel border-2 ${r.verdict.panelCls} space-y-4">
          <!-- Bảng đánh giá mức độ rủi ro -->
          <div class="space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${r.verdict.badgeCls}">
                ${r.verdict.icon}<span>${esc(r.verdict.label)}</span>
              </span>
              <span class="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-extrabold text-slate-900">
                Chỉ số rủi ro: ${r.risk}%
              </span>
            </div>
            <div class="h-2.5 w-full overflow-hidden rounded-full bg-white/90 border border-slate-200/70">
              <div class="h-full rounded-full ${r.verdict.barCls} transition-all duration-300" style="width: ${Math.max(4, r.risk)}%"></div>
            </div>
            <p class="text-xs font-medium text-slate-700 leading-relaxed">${esc(r.verdict.summary)}</p>
          </div>

          <!-- Trực quan hóa nội dung đáng ngờ -->
          <div class="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Nội dung đã phân tích</span>
              <span class="text-[11px] font-bold ${r.hits.length ? 'text-rose-700' : 'text-emerald-700'}">
                ${r.hits.length ? `Phát hiện ${r.hits.length} nhóm dấu hiệu` : 'Không thấy từ khóa rủi ro phổ biến'}
              </span>
            </div>
            <div class="text-xs sm:text-[13px] leading-relaxed text-slate-800 break-words">${r.highlighted}</div>

            ${r.keywordBreakdowns.length ? `
              <div class="pt-2.5 border-t border-slate-100 space-y-1.5">
                <div class="text-[11px] font-extrabold text-slate-700">Giải thích từng cụm từ được tô màu:</div>
                <div class="space-y-1.5">
                  ${r.keywordBreakdowns.map(kw => `
                    <div class="flex flex-wrap items-baseline gap-1.5 text-[11.5px] leading-snug">
                      <span class="${kw.severity === 'danger' ? 'lab-mark-danger' : 'lab-mark-warn'}">${esc(kw.phrase)}</span>
                      <span class="text-slate-600">→ ${esc(kw.reason)}</span>
                    </div>`).join('')}
                </div>
              </div>` : ''}
          </div>

          <!-- Các dấu hiệu thực sự được phát hiện -->
          ${r.hits.length ? `
            <div class="space-y-2">
              <div class="text-xs font-extrabold text-slate-900">Chi tiết dấu hiệu phát hiện được (${r.hits.length})</div>
              <div class="grid gap-2.5 sm:grid-cols-2">
                ${r.hits.map(h => `
                  <div class="rounded-xl border bg-white p-3 flex items-start gap-2.5 ${h.severity === 'danger' ? 'border-rose-200' : 'border-amber-200'}">
                    <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${h.severity === 'danger' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}">${h.icon}</span>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold ${h.severity === 'danger' ? 'text-rose-800' : 'text-amber-900'}">${esc(h.title)}</div>
                      <div class="text-[11.5px] text-slate-600 mt-0.5 leading-relaxed">${esc(h.detail)}</div>
                    </div>
                  </div>`).join('')}
              </div>
            </div>` : ''}

          <!-- Khu vực hướng dẫn xử lý -->
          <div class="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div class="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1e3a8a]">
              ${IC.shieldCheck}<span>Hướng dẫn xử lý an toàn</span>
            </div>
            <ul class="space-y-1.5 text-[11.5px] text-slate-700">
              ${actionSteps.map(step => `<li class="flex items-start gap-2"><span class="mt-0.5 text-emerald-600">${IC.checkCircle}</span><span>${esc(step)}</span></li>`).join('')}
            </ul>
          </div>

          <!-- Nút tương tác sau phân tích -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" id="lab-scam-retry" class="lab-btn-secondary !h-9 !text-xs">
              ${IC.rotateCcw}<span>Thử nội dung khác</span>
            </button>
            <button type="button" id="lab-scam-next-inline" class="lab-btn-primary !h-9 !text-xs">
              <span>Chuyển tình huống tiếp theo</span>${IC.arrowRight}
            </button>
          </div>
        </div>`;

      document.getElementById('lab-scam-retry')?.addEventListener('click', () => {
        scamInput.value = '';
        highlightActiveScenario(-1);
        resetScamResult();
        scamInput.focus();
      });
      document.getElementById('lab-scam-next-inline')?.addEventListener('click', loadNextScenario);
    };

    const loadNextScenario = () => {
      const nextIdx = (activeSampleIdx + 1) % PHISHING_SAMPLES.length;
      const sample = PHISHING_SAMPLES[nextIdx];
      if (!sample) return;
      highlightActiveScenario(nextIdx);
      scamInput.value = sample.text;
      runInspector();
    };

    document.getElementById('lab-scam-run')?.addEventListener('click', runInspector);
    document.getElementById('lab-scam-next')?.addEventListener('click', loadNextScenario);
    document.getElementById('lab-scam-clear')?.addEventListener('click', () => {
      scamInput.value = '';
      highlightActiveScenario(-1);
      resetScamResult();
      scamInput.focus();
    });
    document.getElementById('lab-scam-paste')?.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          const clip = await navigator.clipboard.readText();
          if (clip) {
            scamInput.value = clip;
            highlightActiveScenario(-1);
            if (typeof window.showToast === 'function') window.showToast('Đã dán nội dung vào ô kiểm tra!');
            return;
          }
        }
      } catch (_) {}
      scamInput.focus();
      if (typeof window.showToast === 'function') window.showToast('Nhấn Ctrl + V (hoặc giữ vào ô nhập trên điện thoại) để dán nội dung.');
    });

    root.querySelectorAll('[data-scam-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.scamSample);
        const sample = PHISHING_SAMPLES[idx];
        if (!sample) return;
        highlightActiveScenario(idx);
        scamInput.value = sample.text;
        runInspector();
      });
    });
  }

  window.renderSafetyLabPage = renderSafetyLabPage;
})();
