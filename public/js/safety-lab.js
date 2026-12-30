/* ==========================================================================
   Tỉnh Táo Online — Phòng Thí Nghiệm An Toàn Số (Mini-Lab tương tác thực tế)
   1. Máy đo độ mạnh Mật khẩu theo thời gian thực (4 tiêu chí + Thời gian bẻ khóa)
   2. Máy soi Tin nhắn / Đường link Lừa đảo (Phishing & Scam Inspector)
   100% xử lý cục bộ trên trình duyệt — không gửi mật khẩu hay dữ liệu thật đi đâu.
   ========================================================================== */
(() => {
  'use strict';

  const COMMON_PASSWORDS = new Set([
    '123456', '12345678', '123456789', '1234567890', 'password', 'matkhau',
    'qwerty', 'admin', 'admin123', 'abc123', '111111', '000000', 'iloveyou',
    'anhyeuem', 'vietnam', 'hocsinh', '654321', '88888888'
  ]);

  const PHISHING_SAMPLES = [
    {
      label: '🎁 Trúng thưởng miễn phí',
      text: 'CHÚC MỪNG! Bạn đã trúng 1 chiếc iPhone 16 Pro Max miễn phí! Bấm ngay vào http://tangqua-trungthuong2026.xyz/nhan-qua và nhập mật khẩu Facebook + mã OTP trong vòng 5 phút trước khi hết hạn!'
    },
    {
      label: '🏦 Giả mạo Ngân hàng đòi OTP',
      text: 'CẢNH BÁO KHẨN: Tài khoản ngân hàng của bạn sẽ bị KHÓA sau 15 phút do đăng nhập bất thường. Truy cập ngay https://vietcombank-xacminh.top/login để xác thực số thẻ và mã OTP ngay lập tức.'
    },
    {
      label: '👮 Cuộc gọi giả Công an gửi file .apk',
      text: 'Cán bộ công an thông báo em liên quan vụ án rửa tiền. Tuyệt đối giữ bí mật không nói với bố mẹ! Tải và cài đặt ngay ứng dụng xác minh qua tệp dichvucong-xacminh.apk gửi trên Zalo.'
    },
    {
      label: '💬 Bạn thân nhờ bình chọn Facebook',
      text: 'Cậu ơi bình chọn cho em gái tớ thi vẽ tranh nhé! Bấm vào link này https://faceb00k-binhchon.click/vote rồi đăng nhập tài khoản Facebook + gửi mã 6 số OTP về máy để xác nhận bình chọn nha!'
    },
    {
      label: '✅ Tin nhắn chính thức an toàn (Mẫu đối chiếu)',
      text: 'Thông báo từ Nhà trường: Lịch sinh hoạt chuyên đề Công dân số diễn ra lúc 8h00 thứ Hai tại Hội trường. Xem tài liệu ôn tập tại cổng thông tin chính thức của Bộ GD&ĐT https://moet.gov.vn.'
    }
  ];

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ---------- 1. PASSWORD STRENGTH ENGINE ----------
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
    // Giả định máy tính tấn công thử 10^10 mật khẩu/giây (GPU cluster)
    const seconds = isCommon ? 0.001 : (entropy > 0 ? Math.pow(2, entropy) / 1e10 : 0);

    let crackText = 'Chưa nhập mật khẩu';
    if (raw.length > 0) {
      if (isCommon || seconds < 1) crackText = '⚡ Tức thì (< 1 giây)';
      else if (seconds < 60) crackText = `⚠️ Khoảng ${Math.round(seconds)} giây`;
      else if (seconds < 3600) crackText = `⚠️ Khoảng ${Math.round(seconds / 60)} phút`;
      else if (seconds < 86400) crackText = `🟠 Khoảng ${Math.round(seconds / 3600)} giờ`;
      else if (seconds < 86400 * 30) crackText = `🟠 Khoảng ${Math.round(seconds / 86400)} ngày`;
      else if (seconds < 86400 * 365) crackText = `🟡 Khoảng ${Math.round(seconds / (86400 * 30))} tháng`;
      else if (seconds < 86400 * 365 * 1000) crackText = `🟢 Khoảng ${Math.round(seconds / (86400 * 365))} năm`;
      else if (seconds < 86400 * 365 * 1e6) crackText = `🛡️ Hàng nghìn năm (${Math.round(seconds / (86400 * 365 * 1000))} nghìn năm)`;
      else crackText = '🏆 Hàng triệu đến hàng tỷ năm (Siêu an toàn!)';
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

    let level = { label: 'Chưa kiểm tra', color: 'bg-slate-200', textCls: 'text-slate-500' };
    if (raw.length > 0) {
      if (score < 30) level = { label: 'Rất yếu — Dễ bị hack ngay!', color: 'bg-rose-600', textCls: 'text-rose-700' };
      else if (score < 55) level = { label: 'Yếu — Nên tăng độ dài & thêm ký tự đặc biệt', color: 'bg-orange-500', textCls: 'text-orange-700' };
      else if (score < 75) level = { label: 'Trung bình — Tạm ổn, nên dài ≥ 12 ký tự', color: 'bg-amber-500', textCls: 'text-amber-700' };
      else if (score < 92) level = { label: 'Mạnh — An toàn tốt cho tài khoản học tập', color: 'bg-emerald-500', textCls: 'text-emerald-700' };
      else level = { label: 'Siêu mạnh — Chuẩn Hiệp sĩ Bảo mật!', color: 'bg-indigo-600', textCls: 'text-indigo-700' };
    }

    const warnings = [];
    if (isCommon) warnings.push('Mật khẩu nằm trong danh sách Top mật khẩu phổ biến nhất thế giới — hacker thử phát trúng ngay!');
    if (hasDatePattern) warnings.push('Phát hiện chuỗi giống ngày sinh/năm sinh — người quen hoặc kẻ xấu rất dễ đoán ra.');
    if (hasRepeat) warnings.push('Chứa chuỗi ký tự lặp lại hoặc liên tiếp trên bàn phím (1234, abcd, qwer...).');

    return { score, crackText, checks, level, warnings, entropy: Math.round(entropy) };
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

  // ---------- 2. PHISHING & LINK INSPECTOR ENGINE ----------
  function inspectMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;

    const rules = [
      {
        id: 'otp_pass',
        points: 35,
        title: 'Đòi mã OTP, mật khẩu hoặc thông tin thẻ / CCCD',
        detail: 'Không một ngân hàng, trường học hay quản trị viên thật nào yêu cầu gửi mật khẩu hoặc mã OTP qua tin nhắn/link lạ.',
        re: /(mã\s*otp|\botp\b|mật\s*khẩu|số\s*thẻ|mã\s*pin|cccd|căn\s*cước|tài\s*khoản\s*facebook)/gi
      },
      {
        id: 'apk',
        points: 40,
        title: 'Yêu cầu tải/cài đặt tệp lạ (.apk / .exe) ngoài kho chính thức',
        detail: 'Cài tệp .apk gửi qua Zalo/tin nhắn là thủ đoạn chiếm quyền điều khiển toàn bộ điện thoại phổ biến nhất hiện nay.',
        re: /(\.apk\b|\.exe\b|cài\s*đặt\s*ứng\s*dụng\s*xác\s*minh|tải\s*file\s*lạ)/gi
      },
      {
        id: 'fake_domain',
        points: 30,
        title: 'Đường link có tên miền khả nghi / sai chính tả / không mã hóa HTTP',
        detail: 'Kẻ xấu thường dùng tên miền đuôi lạ (.xyz, .top, .click, .tk), thay chữ o thành số 0 (faceb00k) hoặc link rút gọn che địa chỉ thật.',
        re: /(https?:\/\/[^\s]*(\.xyz|\.top|\.tk|\.click|\.vip|faceb00k|vietcombank-|trungthuong|binhchon|nhan-qua)[^\s]*|http:\/\/[^\s]+|bit\.ly\/[^\s]+|tinyurl\.com\/[^\s]+)/gi
      },
      {
        id: 'urgency',
        points: 20,
        title: 'Tạo áp lực khẩn cấp / hù dọa / ép giữ bí mật',
        detail: 'Tâm lý hối thúc ("khóa sau 5 phút", "không nói với bố mẹ") nhằm khiến nạn nhân hoảng loạn và không kịp kiểm chứng.',
        re: /(khóa\s*(tài\s*khoản)?\s*sau|trong\s*vòng\s*\d+\s*phút|ngay\s*lập\s*tức|khẩn\s*cấp|cảnh\s*báo\s*khẩn|không\s*nói\s*với\s*(bố\s*mẹ|gia\s*đình)|rửa\s*tiền|vụ\s*án)/gi
      },
      {
        id: 'bait',
        points: 20,
        title: 'Mồi nhử quà tặng miễn phí / trúng thưởng / việc nhẹ lương cao',
        detail: 'Thông báo trúng điện thoại, nạp kim cương miễn phí hoặc chốt đơn hoa hồng cao bất thường gần như 100% là bẫy lừa đảo.',
        re: /(trúng\s*thưởng|trúng\s*\d|miễn\s*phí|nạp\s*kim\s*cương|việc\s*nhẹ\s*lương\s*cao|hoa\s*hồng\s*cao|chốt\s*đơn|tặng\s*iphone)/gi
      }
    ];

    let risk = 0;
    const hits = [];
    let highlighted = esc(text);

    rules.forEach(rule => {
      const matches = text.match(rule.re);
      if (matches && matches.length) {
        risk += rule.points;
        hits.push({ title: rule.title, detail: rule.detail, samples: [...new Set(matches)].slice(0, 3) });
      }
    });

    // Tô nổi các cụm từ khả nghi trên văn bản đã escape
    const allSamples = hits.flatMap(h => h.samples).sort((a, b) => b.length - a.length);
    allSamples.forEach(sample => {
      const safeSample = esc(sample);
      const reEsc = safeSample.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      highlighted = highlighted.replace(
        new RegExp(`(${reEsc})`, 'gi'),
        '<mark class="rounded bg-rose-200 px-1 py-0.5 font-extrabold text-rose-950 underline decoration-rose-500">$1</mark>'
      );
    });

    const hasOfficialGovEdu = /https:\/\/[a-z0-9.-]+\.(gov\.vn|edu\.vn)\b/i.test(text);
    if (hasOfficialGovEdu && hits.length === 0) {
      risk = 0;
    }
    risk = Math.min(100, risk);

    let verdict = {
      level: 'safe',
      title: '🟢 Chưa phát hiện dấu hiệu lừa đảo rõ rệt',
      badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      barCls: 'bg-emerald-500',
      advice: hasOfficialGovEdu
        ? 'Đường link sử dụng tên miền chính thức (.gov.vn / .edu.vn) có HTTPS và không đòi mật khẩu/OTP. Tuy vậy em vẫn luôn giữ thói quen kiểm tra kỹ trước khi bấm!'
        : 'Chưa thấy từ khóa lừa đảo điển hình, nhưng nếu người gửi là người lạ thì em vẫn KHÔNG cung cấp thông tin cá nhân và hỏi bố mẹ/thầy cô khi nghi ngờ.'
    };
    if (risk >= 60) {
      verdict = {
        level: 'danger',
        title: '🔴 NGUY HIỂM CAO — Rất nhiều dấu hiệu lừa đảo trực tuyến!',
        badgeCls: 'bg-rose-100 text-rose-800 border-rose-300',
        barCls: 'bg-rose-600',
        advice: 'Áp dụng ngay 5 Nút xử lý: (1) DỪNG tương tác, tuyệt đối không bấm link/cài file .apk/nhập OTP → (2) Không chuyển tiếp → (3) Chụp màn hình lưu bằng chứng → (4) Chặn & Báo cáo → (5) Chia sẻ ngay với bố mẹ, thầy cô hoặc gọi Tổng đài 111.'
      };
    } else if (risk >= 20) {
      verdict = {
        level: 'warn',
        title: '🟠 CẢNH BÁO NGHI NGỜ — Cần kiểm chứng trước khi làm theo!',
        badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
        barCls: 'bg-amber-500',
        advice: 'Tin nhắn có dấu hiệu bất thường. Hãy gọi điện thoại trực tiếp cho người thân/nhà trường để xác minh, tuyệt đối không nhập mật khẩu hay mã OTP.'
      };
    }

    return { risk, hits, highlighted, verdict };
  }

  // ---------- RENDER ----------
  function renderSafetyLabPage() {
    const root = document.getElementById('safety-lab-root');
    if (!root) return;

    root.innerHTML = `
      <div class="space-y-6">
        <!-- Banner -->
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#1d4ed8] to-[#7c3aed] p-6 sm:p-8 text-white shadow-xl">
          <div class="relative z-10 max-w-3xl space-y-2">
            <div class="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wide">
              <span>🔬 MINI-LAB THỰC HÀNH THỰC TẾ</span>
              <span class="rounded-full bg-emerald-400/25 px-2 py-0.5 text-emerald-100">100% xử lý trên máy · Không lưu dữ liệu</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-white">Phòng Thí Nghiệm An Toàn Số</h2>
            <p class="text-xs sm:text-sm text-blue-100/95 leading-relaxed">
              Thực hành trực tiếp 2 kỹ năng quan trọng nhất của Công dân số: <strong>Kiểm tra độ mạnh mật khẩu</strong> (ước tính thời gian hacker bẻ khóa) và <strong>Soi tin nhắn / đường link lừa đảo</strong> theo thời gian thực!
            </p>
          </div>
        </div>

        <div class="grid gap-6 xl:grid-cols-12">
          <!-- CÔNG CỤ A: MÁY ĐO ĐỘ MẠNH MẬT KHẨU -->
          <div class="glass-card rounded-3xl p-5 sm:p-6 xl:col-span-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span class="inline-flex rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-700">CÔNG CỤ 1</span>
                <h3 class="mt-1 text-lg font-black text-slate-900">🔐 Máy Đo Độ Mạnh Mật Khẩu</h3>
              </div>
              <button type="button" id="lab-pw-gen" class="rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 text-xs font-extrabold text-indigo-700 transition">
                🎲 Gợi ý mật khẩu mạnh
              </button>
            </div>

            <div class="space-y-2">
              <label for="lab-pw-input" class="block text-xs font-bold text-slate-700">Nhập thử một mật khẩu mẫu (không nhập mật khẩu thật đang dùng nhé!):</label>
              <div class="flex gap-2">
                <input id="lab-pw-input" type="text" autocomplete="off" placeholder="VD: 123456 hoặc MeoCon@2026#AnToan" class="flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-sm font-bold text-slate-900 outline-none focus:border-blue-600" />
                <button type="button" id="lab-pw-toggle" title="Ẩn / Hiện" class="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-700 hover:bg-slate-100">👁️</button>
              </div>
            </div>

            <!-- Thanh điểm & Thời gian bẻ khóa -->
            <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
              <div class="flex items-center justify-between gap-2 text-xs font-extrabold">
                <span id="lab-pw-label" class="text-slate-500">Hãy gõ thử mật khẩu phía trên...</span>
                <span id="lab-pw-score" class="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-slate-800">0 / 100</span>
              </div>
              <div class="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div id="lab-pw-bar" class="h-full rounded-full bg-slate-300 transition-all duration-300" style="width: 0%"></div>
              </div>
              <div class="grid gap-2 sm:grid-cols-2 pt-1">
                <div class="rounded-xl bg-white border border-slate-200 p-3">
                  <div class="text-[10px] font-bold uppercase text-slate-400">Ước tính thời gian hacker bẻ khóa</div>
                  <div id="lab-pw-crack" class="mt-1 text-xs sm:text-sm font-black text-slate-900">Chưa nhập mật khẩu</div>
                </div>
                <div class="rounded-xl bg-white border border-slate-200 p-3">
                  <div class="text-[10px] font-bold uppercase text-slate-400">Độ hỗn loạn (Entropy)</div>
                  <div id="lab-pw-entropy" class="mt-1 text-xs sm:text-sm font-black text-indigo-700">0 bits</div>
                </div>
              </div>
            </div>

            <!-- 4 Tiêu chí chấm điểm -->
            <div class="space-y-2">
              <div class="text-xs font-extrabold text-slate-700">4 Tiêu chí Mật khẩu Chuẩn An Toàn:</div>
              <div id="lab-pw-checks" class="grid gap-2 sm:grid-cols-2 text-xs font-bold">
                <div data-ck="len12" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500">⬜ Dài tối thiểu 12 ký tự</div>
                <div data-ck="upperLower" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500">⬜ Có cả chữ HOA &amp; chữ thường</div>
                <div data-ck="digit" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500">⬜ Có ít nhất 1 chữ số (0–9)</div>
                <div data-ck="symbol" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500">⬜ Có ký tự đặc biệt (!@#$%...)</div>
              </div>
            </div>

            <div id="lab-pw-warnings" class="hidden rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-bold text-rose-800 space-y-1"></div>
          </div>

          <!-- CÔNG CỤ B: MÁY SOI TIN NHẮN & ĐƯỜNG LINK LỪA ĐẢO -->
          <div class="glass-card rounded-3xl p-5 sm:p-6 xl:col-span-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span class="inline-flex rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700">CÔNG CỤ 2</span>
                <h3 class="mt-1 text-lg font-black text-slate-900">🕵️ Máy Soi Tin Nhắn &amp; Link Lừa Đảo</h3>
              </div>
              <button type="button" id="lab-scam-clear" class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">Xóa ô nhập</button>
            </div>

            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold text-slate-600">Chọn nhanh 1 mẫu thực tế để soi thử:</div>
              <div class="flex flex-wrap gap-1.5">
                ${PHISHING_SAMPLES.map((s, idx) => `
                  <button type="button" data-scam-sample="${idx}" class="rounded-full border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-800 transition">
                    ${esc(s.label)}
                  </button>`).join('')}
              </div>
            </div>

            <div class="space-y-2">
              <textarea id="lab-scam-input" rows="4" placeholder="Dán một tin nhắn, email hoặc đường link đáng ngờ vào đây để máy soi tự động phát hiện bẫy lừa đảo..." class="w-full rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-blue-600"></textarea>
              <button type="button" id="lab-scam-run" class="brand-gradient w-full rounded-2xl py-3 text-xs sm:text-sm font-black text-white shadow-md hover:opacity-95 transition">
                🔍 Phân tích &amp; Soi Dấu Hiệu Lừa Đảo Ngay
              </button>
            </div>

            <div id="lab-scam-result" class="space-y-3">
              <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
                Chọn 1 mẫu phía trên hoặc dán tin nhắn/URL rồi bấm <strong>Phân tích</strong> để xem các dấu hiệu giả mạo được tô đỏ!
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire Password Lab
    const pwInput = document.getElementById('lab-pw-input');
    const updatePwUI = () => {
      const res = evaluatePassword(pwInput.value);
      const bar = document.getElementById('lab-pw-bar');
      const lbl = document.getElementById('lab-pw-label');
      const scr = document.getElementById('lab-pw-score');
      const crk = document.getElementById('lab-pw-crack');
      const ent = document.getElementById('lab-pw-entropy');
      const warn = document.getElementById('lab-pw-warnings');

      bar.style.width = `${res.score}%`;
      bar.className = `h-full rounded-full transition-all duration-300 ${res.level.color}`;
      lbl.textContent = res.level.label;
      lbl.className = `font-extrabold ${res.level.textCls}`;
      scr.textContent = `${res.score} / 100`;
      crk.textContent = res.crackText;
      ent.textContent = `${res.entropy} bits`;

      const labels = {
        len12: 'Dài tối thiểu 12 ký tự',
        upperLower: 'Có cả chữ HOA & chữ thường',
        digit: 'Có ít nhất 1 chữ số (0–9)',
        symbol: 'Có ký tự đặc biệt (!@#$%...)'
      };
      Object.entries(labels).forEach(([k, text]) => {
        const el = root.querySelector(`[data-ck="${k}"]`);
        if (!el) return;
        const ok = res.checks[k];
        el.textContent = `${ok ? '✅' : '⬜'} ${text}`;
        el.className = ok
          ? 'rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-emerald-800'
          : 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500';
      });

      if (res.warnings.length) {
        warn.innerHTML = res.warnings.map(w => `<div>⚠️ ${esc(w)}</div>`).join('');
        warn.classList.remove('hidden');
      } else {
        warn.classList.add('hidden');
      }
    };

    pwInput?.addEventListener('input', updatePwUI);
    document.getElementById('lab-pw-toggle')?.addEventListener('click', () => {
      pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    });
    document.getElementById('lab-pw-gen')?.addEventListener('click', () => {
      pwInput.value = generateStrongSamplePassword();
      pwInput.type = 'text';
      updatePwUI();
    });

    // Wire Phishing Inspector
    const scamInput = document.getElementById('lab-scam-input');
    const scamOut = document.getElementById('lab-scam-result');
    const runInspector = () => {
      const r = inspectMessage(scamInput.value);
      if (!r) {
        scamOut.innerHTML = '<div class="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-800">Vui lòng nhập hoặc chọn 1 mẫu tin nhắn/đường link để soi nhé!</div>';
        return;
      }
      scamOut.innerHTML = `
        <div class="rounded-2xl border p-4 space-y-3 ${r.verdict.badgeCls}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs sm:text-sm font-black">${r.verdict.title}</div>
            <span class="rounded-full bg-white/90 px-3 py-0.5 text-xs font-black text-slate-900">Mức rủi ro: ${r.risk}%</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-white/70">
            <div class="h-full rounded-full ${r.verdict.barCls} transition-all" style="width:${r.risk}%"></div>
          </div>
          <div class="rounded-xl bg-white/90 p-3 text-xs leading-relaxed text-slate-800">
            <div class="text-[10px] font-extrabold uppercase text-slate-400 mb-1">Nội dung đã soi (tô đỏ cụm từ đáng ngờ):</div>
            <div>${r.highlighted}</div>
          </div>
          ${r.hits.length ? `
            <div class="space-y-1.5">
              <div class="text-[11px] font-black uppercase">🚩 Phát hiện ${r.hits.length} dấu hiệu nguy hiểm:</div>
              ${r.hits.map(h => `
                <div class="rounded-xl bg-white/90 p-2.5 text-xs text-slate-800">
                  <div class="font-extrabold text-rose-700">• ${esc(h.title)}</div>
                  <div class="text-[11px] text-slate-600 mt-0.5">${esc(h.detail)}</div>
                </div>`).join('')}
            </div>` : ''}
          <div class="rounded-xl bg-white/95 p-3 text-xs font-bold text-slate-800 border border-slate-200">
            🛡️ <strong>Khuyến nghị:</strong> ${esc(r.verdict.advice)}
          </div>
        </div>`;
    };

    document.getElementById('lab-scam-run')?.addEventListener('click', runInspector);
    document.getElementById('lab-scam-clear')?.addEventListener('click', () => {
      scamInput.value = '';
      scamOut.innerHTML = '<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">Đã xóa nội dung. Chọn mẫu hoặc dán tin nhắn mới để soi!</div>';
    });
    root.querySelectorAll('[data-scam-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sample = PHISHING_SAMPLES[Number(btn.dataset.scamSample)];
        if (sample) {
          scamInput.value = sample.text;
          runInspector();
        }
      });
    });
  }

  window.renderSafetyLabPage = renderSafetyLabPage;
})();
