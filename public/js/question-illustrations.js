/* ==========================================================================
   Tỉnh Táo Online — Bộ Hình Minh Họa Trực Quan Cho Câu Hỏi (Không Lộ Đáp Án)
   - 1 khung minh họa vector SVG toàn chiều rộng sắc nét (bỏ khung thừa bên phải)
   - 20+ cảnh minh họa riêng khớp chặt ngữ cảnh 60 câu Trang chủ & 60 câu 5 Vùng
   - TUYỆT ĐỐI KHÔNG SỬ DỤNG ICON/EMOJI BÀN PHÍM & KHÔNG LÀM LỘ ĐÁP ÁN
   ========================================================================== */
(() => {
  'use strict';

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('qi-visual-styles')) return;
    const style = document.createElement('style');
    style.id = 'qi-visual-styles';
    style.textContent = `
      .qi-ico {
        display: inline-block;
        width: 1.05em;
        height: 1.05em;
        vertical-align: -0.18em;
        flex-shrink: 0;
      }
      .qi-visual-card {
        position: relative;
        overflow: hidden;
        border-radius: 18px;
        border: 1.5px solid rgba(199, 210, 254, 0.9);
        background: #0f172a;
        box-shadow: 0 8px 22px -10px rgba(30, 58, 138, 0.25);
        margin-bottom: 12px;
      }
      .qi-visual-svg {
        width: 100%;
        height: 152px;
        overflow: hidden;
      }
      .qi-visual-svg svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .qi-visual-pill {
        position: absolute;
        top: 10px;
        left: 12px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(6px);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #f8fafc;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.25;
        pointer-events: none;
      }
      @media (max-width: 640px) {
        .qi-visual-svg {
          height: 132px;
        }
      }
    `;
    document.head.appendChild(style);
  }
  injectStyles();

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Bộ SVG UI icons 100% vector — thay thế hoàn toàn mọi emoji bàn phím
  const UI_ICONS = {
    lock: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>',
    key: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    shield: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    shieldFilled: '<svg class="qi-ico" viewBox="0 0 24 24" fill="#38bdf8" stroke="#0369a1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    shieldEmpty: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    alert: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    bulb: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z"/></svg>',
    speaker: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    speakerOff: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    stop: '<svg class="qi-ico" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    book: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    check: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    cross: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    star: '<svg class="qi-ico" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    bolt: '<svg class="qi-ico" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    chat: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    copyright: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M14.83 14.83a4 4 0 1 1 0-5.66"/></svg>',
    clock: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    trophy: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    award: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    search: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    users: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    boss: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6c0 5.5 3.4 10.4 8 12 4.6-1.6 8-6.5 8-12V5l-8-3z"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15.5c1.5-1 3.5-1 5 0"/></svg>',
    checkSquare: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m9 12 2 2 4-4"/></svg>',
    move: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>',
    edit: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    link: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    list: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    scale: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 7h14"/><path d="M5 7 2 14h6L5 7Z"/><path d="M19 7l-3 7h6l-3-7Z"/><line x1="8" y1="21" x2="16" y2="21"/></svg>',
    map: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
    download: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    printer: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    refresh: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    sparkles: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
    sprout: '<svg class="qi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8Z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2Z"/></svg>'
  };

  const TOPIC_META = {
    password: {
      icon: UI_ICONS.lock,
      rewardIcon: UI_ICONS.key,
      img: 'assets/topic-password-3d.jpg',
      grad: ['#0f172a', '#1d4ed8', '#0284c7'],
      badge: 'Mật khẩu & Bảo mật'
    },
    scam: {
      icon: UI_ICONS.alert,
      rewardIcon: UI_ICONS.search,
      img: 'assets/topic-scam-3d.jpg',
      grad: ['#450a0a', '#be123c', '#f97316'],
      badge: 'Phòng chống Lừa đảo'
    },
    privacy: {
      icon: UI_ICONS.shield,
      rewardIcon: UI_ICONS.shield,
      img: 'assets/topic-privacy-3d.jpg',
      grad: ['#064e3b', '#047857', '#0d9488'],
      badge: 'Bảo vệ Dữ liệu cá nhân'
    },
    netiquette: {
      icon: UI_ICONS.chat,
      rewardIcon: UI_ICONS.users,
      img: 'assets/topic-netiquette-3d.jpg',
      grad: ['#312e81', '#6d28d9', '#db2777'],
      badge: 'Ứng xử văn minh trên mạng'
    },
    copyright: {
      icon: UI_ICONS.copyright,
      rewardIcon: UI_ICONS.award,
      img: 'assets/topic-copyright-3d.jpg',
      grad: ['#1e1b4b', '#4338ca', '#d97706'],
      badge: 'Bản quyền & Sáng tạo số'
    }
  };

  function stripKeyboardEmojis(str) {
    return String(str ?? '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  let uidSeq = 1;

  // Khối dấu hỏi chấm (?) gợi suy nghĩ — không bao giờ làm lộ đáp án!
  function qBadge(x, y, fill = '#f59e0b') {
    return `<g transform="translate(${x},${y})">
      <circle cx="0" cy="0" r="24" fill="${fill}" stroke="#ffffff" stroke-width="3"/>
      <text x="0" y="9" text-anchor="middle" fill="#ffffff" font-size="28" font-weight="900" font-family="sans-serif">?</text>
    </g>`;
  }

  // Minh họa toàn chiều rộng (560x152) khớp chặt ngữ cảnh từng câu hỏi, KHÔNG lộ đáp án
  function buildSceneSvg(topicSlug, text) {
    const t = String(text || '').toLowerCase();
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    const [c1, c2, c3] = meta.grad;
    const gid = `qg_${topicSlug}_${uidSeq++}`;
    let art = '';
    let label = meta.badge;

    if (topicSlug === 'password') {
      if (/(chia sẻ|với ai|người giám hộ|bạn cùng lớp)/i.test(t)) {
        label = 'Tình huống: Chia sẻ mật khẩu';
        art = `
          <rect x="64" y="42" width="128" height="78" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="104" y="64" width="48" height="36" rx="8" fill="#2563eb"/>
          <path d="M114 64 V54 A14 14 0 0 1 142 54 V64" fill="none" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>
          <circle cx="128" cy="82" r="4" fill="#ffffff"/>
          <path d="M198 81 H258" stroke="#bae6fd" stroke-width="3" stroke-dasharray="6 5"/>
          <circle cx="294" cy="54" r="18" fill="#ffffff" fill-opacity="0.94"/><circle cx="294" cy="49" r="6" fill="#0284c7"/><path d="M283 64 C285 57 303 57 305 64" fill="#0284c7"/>
          <circle cx="364" cy="54" r="18" fill="#ffffff" fill-opacity="0.94"/><circle cx="364" cy="49" r="6" fill="#6366f1"/><path d="M353 64 C355 57 373 57 375 64" fill="#6366f1"/>
          <circle cx="329" cy="108" r="18" fill="#ffffff" fill-opacity="0.94"/><circle cx="329" cy="103" r="6" fill="#f43f5e"/><path d="M318 118 C320 111 338 111 340 118" fill="#f43f5e"/>
          <rect x="276" y="76" width="106" height="14" rx="7" fill="rgba(255,255,255,0.2)"/>
          <text x="329" y="86" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="800" font-family="sans-serif">CHIA SẺ CHO AI?</text>
          ${qBadge(470, 78, '#38bdf8')}
        `;
      } else if (/(ngày sinh|tên của chính mình|dễ đoán)/i.test(t)) {
        label = 'Tình huống: Mật khẩu từ thông tin cá nhân';
        art = `
          <rect x="66" y="38" width="136" height="84" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="66" y="38" width="136" height="24" rx="14" fill="#3b82f6"/>
          <text x="134" y="54" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800" font-family="sans-serif">LỊCH NGÀY SINH</text>
          <text x="134" y="92" text-anchor="middle" fill="#1e3a8a" font-size="22" font-weight="900" font-family="monospace">15/08</text>
          <path d="M214 80 H264" stroke="#93c5fd" stroke-width="3" stroke-dasharray="5 4"/>
          <rect x="272" y="46" width="144" height="68" rx="14" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
          <text x="344" y="72" text-anchor="middle" fill="#93c5fd" font-size="10" font-weight="800" font-family="sans-serif">MẬT KHẨU</text>
          <rect x="292" y="82" width="104" height="18" rx="6" fill="#1e293b"/>
          <text x="344" y="95" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="monospace">ten_1508</text>
          ${qBadge(478, 80, '#f59e0b')}
        `;
      } else if (/(phòng tin|rời khỏi|máy tính dùng chung)/i.test(t)) {
        label = 'Tình huống: Máy tính phòng Tin học';
        art = `
          <rect x="86" y="32" width="196" height="92" rx="14" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
          <rect x="98" y="44" width="172" height="66" rx="8" fill="#eff6ff"/>
          <circle cx="136" cy="76" r="16" fill="#bfdbfe"/><circle cx="136" cy="71" r="6" fill="#1d4ed8"/><path d="M124 88 C127 79 145 79 148 88" fill="#1d4ed8"/>
          <rect x="164" y="60" width="88" height="11" rx="5" fill="#93c5fd"/>
          <rect x="164" y="78" width="64" height="11" rx="5" fill="#cbd5e1"/>
          <rect x="158" y="126" width="52" height="8" rx="4" fill="#94a3b8"/>
          <rect x="310" y="50" width="112" height="58" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
          <text x="366" y="76" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="sans-serif">HẾT GIỜ HỌC</text>
          <text x="366" y="94" text-anchor="middle" fill="#bae6fd" font-size="10" font-weight="700" font-family="sans-serif">Nên làm gì tiếp?</text>
          ${qBadge(478, 79, '#38bdf8')}
        `;
      } else if (/(2fa|hai yếu tố|hai lớp|authenticator|sms|otp)/i.test(t)) {
        label = 'Tình huống: Xác thực hai yếu tố (2FA)';
        art = `
          <rect x="68" y="38" width="154" height="82" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="80" y="50" width="130" height="56" rx="8" fill="#1e293b"/>
          <circle cx="110" cy="78" r="4" fill="#38bdf8"/><circle cx="126" cy="78" r="4" fill="#38bdf8"/><circle cx="142" cy="78" r="4" fill="#38bdf8"/><circle cx="158" cy="78" r="4" fill="#38bdf8"/><circle cx="174" cy="78" r="4" fill="#38bdf8"/>
          <path d="M232 79 H282" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/>
          <rect x="294" y="28" width="76" height="104" rx="14" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
          <rect x="303" y="42" width="58" height="74" rx="7" fill="#ecfdf5"/>
          <text x="332" y="66" text-anchor="middle" fill="#047857" font-size="10" font-weight="900" font-family="sans-serif">2FA</text>
          <rect x="310" y="76" width="44" height="22" rx="6" fill="#10b981"/>
          <text x="332" y="91" text-anchor="middle" fill="#fff" font-size="10" font-weight="900" font-family="monospace">*** ***</text>
          ${qBadge(466, 80, '#10b981')}
        `;
      } else if (/(wi-fi|wifi|công cộng|quán cà phê|sân bay)/i.test(t)) {
        label = 'Tình huống: Kết nối Wi-Fi công cộng';
        art = `
          <rect x="74" y="34" width="166" height="90" rx="14" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
          <rect x="86" y="46" width="142" height="64" rx="8" fill="#eff6ff"/>
          <path d="M126 88 Q157 60 188 88" fill="none" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M138 96 Q157 78 176 96" fill="none" stroke="#2563eb" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="157" cy="103" r="5" fill="#1d4ed8"/>
          <rect x="272" y="44" width="146" height="70" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
          <text x="345" y="74" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="900" font-family="sans-serif">WI-FI CÔNG CỘNG</text>
          <text x="345" y="94" text-anchor="middle" fill="#bae6fd" font-size="10" font-weight="700" font-family="sans-serif">Kết nối mở không mật khẩu</text>
          ${qBadge(478, 79, '#f59e0b')}
        `;
      } else if (/(thiết bị lạ|tỉnh khác|rò rỉ|dùng chung|trình quản lý|mã độc|phần mềm độc hại|diệt vi-rút|virus|usb|bảo vệ thiết bị|lưu trữ an toàn)/i.test(t)) {
        label = 'Tình huống: Bảo vệ tài khoản & Thiết bị';
        art = `
          <rect x="72" y="34" width="150" height="88" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="88" y="50" width="118" height="20" rx="6" fill="#fee2e2"/>
          <text x="147" y="64" text-anchor="middle" fill="#b91c1c" font-size="10" font-weight="900" font-family="sans-serif">CẢNH BÁO TÀI KHOẢN</text>
          <rect x="88" y="78" width="90" height="10" rx="5" fill="#cbd5e1"/>
          <rect x="88" y="94" width="112" height="10" rx="5" fill="#e2e8f0"/>
          <path d="M236 78 H282" stroke="#93c5fd" stroke-width="3" stroke-dasharray="5 4"/>
          <path d="M342 36 L388 50 V84 C388 108 368 122 342 130 C316 122 296 108 296 84 V50 Z" fill="#1d4ed8" stroke="#bae6fd" stroke-width="3"/>
          <rect x="328" y="74" width="28" height="24" rx="5" fill="#ffffff"/>
          <path d="M334 74 V66 A8 8 0 0 1 350 66 V74" fill="none" stroke="#ffffff" stroke-width="3.5"/>
          ${qBadge(468, 80, '#f59e0b')}
        `;
      } else {
        label = 'Tình huống: Đặt mật khẩu an toàn';
        art = `
          <rect x="70" y="36" width="218" height="86" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <text x="90" y="60" fill="#1e3a8a" font-size="11" font-weight="900" font-family="sans-serif">ĐĂNG NHẬP TÀI KHOẢN</text>
          <rect x="90" y="70" width="178" height="28" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="2"/>
          <circle cx="114" cy="84" r="4.5" fill="#1d4ed8"/><circle cx="132" cy="84" r="4.5" fill="#1d4ed8"/><circle cx="150" cy="84" r="4.5" fill="#1d4ed8"/><circle cx="168" cy="84" r="4.5" fill="#1d4ed8"/><circle cx="186" cy="84" r="4.5" fill="#1d4ed8"/><circle cx="204" cy="84" r="4.5" fill="#1d4ed8"/>
          <rect x="326" y="64" width="66" height="54" rx="12" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.5"/>
          <path d="M341 64 V48 A18 18 0 0 1 377 48 V64" fill="none" stroke="#fef3c7" stroke-width="6" stroke-linecap="round"/>
          <circle cx="359" cy="87" r="5.5" fill="#78350f"/><rect x="356" y="91" width="6" height="12" rx="2" fill="#78350f"/>
          ${qBadge(474, 80, '#38bdf8')}
        `;
      }
    } else if (topicSlug === 'scam') {
      if (/(trúng|quà|miễn phí|kim cương|hoạt hình|admin_quatang|nạp thẻ)/i.test(t)) {
        label = 'Tình huống: Thông báo trúng thưởng / Quà miễn phí';
        art = `
          <rect x="68" y="32" width="224" height="92" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="68" y="32" width="224" height="26" rx="16" fill="#fef3c7"/>
          <text x="180" y="49" text-anchor="middle" fill="#b45309" font-size="11" font-weight="900" font-family="sans-serif">THÔNG BÁO BẤT NGỜ</text>
          <text x="180" y="80" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800" font-family="sans-serif">"Chúc mừng nhận quà miễn phí!"</text>
          <rect x="116" y="92" width="128" height="22" rx="11" fill="#f97316"/>
          <text x="180" y="106" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="900" font-family="sans-serif">BẤM NHẬN NGAY?</text>
          <rect x="328" y="46" width="76" height="66" rx="12" fill="#fbbf24" stroke="#ffffff" stroke-width="3"/>
          <rect x="360" y="46" width="12" height="66" fill="#e11d48"/>
          <rect x="328" y="72" width="76" height="12" fill="#e11d48"/>
          ${qBadge(476, 80, '#f59e0b')}
        `;
      } else if (/(deepfake|video|công an|\.apk|giọng nói|cuộc gọi)/i.test(t)) {
        label = 'Tình huống: Cuộc gọi lạ & Tệp đính kèm';
        art = `
          <rect x="92" y="24" width="90" height="108" rx="16" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="100" y="36" width="74" height="84" rx="8" fill="#fef2f2"/>
          <circle cx="137" cy="64" r="15" fill="#fca5a5"/>
          <path d="M117 98 C119 82 155 82 157 98" fill="#ef4444"/>
          <rect x="110" y="102" width="54" height="13" rx="6" fill="#dc2626"/>
          <text x="137" y="111.5" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800" font-family="sans-serif">SỐ ĐIỆN THOẠI LẠ</text>
          <rect x="220" y="44" width="186" height="68" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <text x="313" y="70" text-anchor="middle" fill="#991b1b" font-size="11" font-weight="900" font-family="sans-serif">YÊU CẦU KHẨN CẤP</text>
          <text x="313" y="90" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700" font-family="sans-serif">Cuộc gọi video / Tệp .APK</text>
          ${qBadge(476, 78, '#ef4444')}
        `;
      } else if (/(mượn tiền|vay tiền|bình chọn|việc nhẹ|lương cao|chốt đơn)/i.test(t)) {
        label = 'Tình huống: Tin nhắn nhờ chuyển tiền / bình chọn';
        art = `
          <rect x="74" y="32" width="234" height="92" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <circle cx="108" cy="66" r="16" fill="#fecdd3"/>
          <circle cx="108" cy="61" r="6" fill="#be123c"/>
          <path d="M97 76 C99 69 117 69 119 76" fill="#be123c"/>
          <rect x="134" y="48" width="156" height="26" rx="10" fill="#fff1f2" stroke="#fda4af" stroke-width="1.5"/>
          <text x="212" y="65" text-anchor="middle" fill="#9f1239" font-size="10" font-weight="800" font-family="sans-serif">"Cần gấp! Giúp mình ngay nhé..."</text>
          <rect x="134" y="82" width="156" height="26" rx="10" fill="#fef3c7" stroke="#fcd34d" stroke-width="1.5"/>
          <text x="212" y="99" text-anchor="middle" fill="#92400e" font-size="10" font-weight="800" font-family="sans-serif">Gửi link / Chuyển tiền / OTP?</text>
          <rect x="336" y="48" width="76" height="60" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
          <text x="374" y="84" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="900" font-family="sans-serif">SMS</text>
          ${qBadge(476, 78, '#f59e0b')}
        `;
      } else {
        label = 'Tình huống: Đường link & Trang web lạ';
        art = `
          <rect x="64" y="30" width="246" height="96" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="64" y="30" width="246" height="24" rx="16" fill="#fee2e2"/>
          <circle cx="80" cy="42" r="4" fill="#ef4444"/><circle cx="92" cy="42" r="4" fill="#f59e0b"/><circle cx="104" cy="42" r="4" fill="#10b981"/>
          <rect x="80" y="66" width="214" height="26" rx="8" fill="#fef2f2" stroke="#f87171" stroke-width="1.8"/>
          <text x="187" y="83" text-anchor="middle" fill="#991b1b" font-size="11" font-weight="800" font-family="monospace">https://duong-link-la.xyz</text>
          <text x="187" y="112" text-anchor="middle" fill="#64748b" font-size="10" font-weight="700" font-family="sans-serif">Kiểm tra kỹ trước khi tương tác</text>
          <circle cx="372" cy="74" r="28" fill="#ffffff" fill-opacity="0.95" stroke="#fbbf24" stroke-width="4"/>
          <line x1="392" y1="94" x2="412" y2="114" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
          ${qBadge(478, 78, '#f59e0b')}
        `;
      }
    } else if (topicSlug === 'privacy') {
      if (/(chính sách|quyền truy cập|đèn pin|vị trí|danh bạ)/i.test(t)) {
        label = 'Tình huống: Quyền truy cập của ứng dụng';
        art = `
          <rect x="92" y="22" width="124" height="114" rx="16" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
          <rect x="102" y="34" width="104" height="90" rx="8" fill="#ffffff"/>
          <text x="112" y="51" fill="#065f46" font-size="9.5" font-weight="900" font-family="sans-serif">YÊU CẦU QUYỀN</text>
          <text x="112" y="72" fill="#334155" font-size="9.5" font-weight="700" font-family="sans-serif">Vị trí GPS</text>
          <rect x="172" y="63" width="24" height="13" rx="6.5" fill="#10b981"/><circle cx="190" cy="69.5" r="4.5" fill="#fff"/>
          <text x="112" y="92" fill="#334155" font-size="9.5" font-weight="700" font-family="sans-serif">Danh bạ</text>
          <rect x="172" y="83" width="24" height="13" rx="6.5" fill="#10b981"/><circle cx="190" cy="89.5" r="4.5" fill="#fff"/>
          <text x="112" y="112" fill="#334155" font-size="9.5" font-weight="700" font-family="sans-serif">Tin nhắn</text>
          <rect x="172" y="103" width="24" height="13" rx="6.5" fill="#cbd5e1"/><circle cx="178" cy="109.5" r="4.5" fill="#fff"/>
          <rect x="248" y="46" width="166" height="64" rx="14" fill="#ffffff" fill-opacity="0.16" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
          <text x="331" y="74" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="900" font-family="sans-serif">CÀI ĐẶT ỨNG DỤNG</text>
          <text x="331" y="94" text-anchor="middle" fill="#a7f3d0" font-size="10" font-weight="700" font-family="sans-serif">Nên cấp quyền nào?</text>
          ${qBadge(476, 78, '#10b981')}
        `;
      } else if (/(ảnh|hình ảnh|biển tên trường|tập thể|check-in)/i.test(t)) {
        label = 'Tình huống: Chia sẻ hình ảnh lên mạng';
        art = `
          <rect x="80" y="28" width="194" height="100" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="94" y="40" width="166" height="62" rx="10" fill="#d1fae5" stroke="#10b981" stroke-width="1.8"/>
          <circle cx="132" cy="68" r="13" fill="#059669"/>
          <rect x="156" y="56" width="84" height="10" rx="5" fill="#065f46" fill-opacity="0.45"/>
          <rect x="156" y="72" width="60" height="10" rx="5" fill="#065f46" fill-opacity="0.3"/>
          <text x="177" y="118" text-anchor="middle" fill="#065f46" font-size="10" font-weight="800" font-family="sans-serif">TRƯỚC KHI ĐĂNG CÔNG KHAI</text>
          <path d="M352 40 C336 40 324 52 324 68 C324 90 352 118 352 118 C352 118 380 90 380 68 C380 52 368 40 352 40 Z" fill="#10b981" stroke="#ecfdf5" stroke-width="3"/>
          <circle cx="352" cy="68" r="10" fill="#ffffff"/>
          ${qBadge(472, 78, '#f59e0b')}
        `;
      } else if (/(dấu chân|danh tiếng|tuyển sinh|nhiều danh tính|ai tạo sinh|gen ai)/i.test(t)) {
        label = 'Tình huống: Dấu chân số & Danh tính trực tuyến';
        art = `
          <rect x="74" y="34" width="212" height="86" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="90" y="48" width="180" height="24" rx="12" fill="#ecfdf5" stroke="#10b981" stroke-width="1.6"/>
          <text x="180" y="64" text-anchor="middle" fill="#065f46" font-size="10.5" font-weight="800" font-family="sans-serif">Dữ liệu &amp; Dấu vết trực tuyến</text>
          <rect x="90" y="82" width="52" height="22" rx="8" fill="#d1fae5"/><text x="116" y="96" text-anchor="middle" fill="#047857" font-size="9" font-weight="800" font-family="sans-serif">Bài đăng</text>
          <rect x="150" y="82" width="52" height="22" rx="8" fill="#d1fae5"/><text x="176" y="96" text-anchor="middle" fill="#047857" font-size="9" font-weight="800" font-family="sans-serif">Hồ sơ</text>
          <rect x="210" y="82" width="60" height="22" rx="8" fill="#d1fae5"/><text x="240" y="96" text-anchor="middle" fill="#047857" font-size="9" font-weight="800" font-family="sans-serif">Công cụ AI</text>
          <path d="M358 34 L402 48 V80 C402 104 382 118 358 126 C334 118 314 104 314 80 V48 Z" fill="#059669" stroke="#d1fae5" stroke-width="3"/>
          <circle cx="358" cy="76" r="14" fill="#ffffff" fill-opacity="0.92"/>
          ${qBadge(476, 78, '#10b981')}
        `;
      } else {
        label = 'Tình huống: Thông tin định danh cá nhân';
        art = `
          <rect x="74" y="32" width="224" height="92" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <circle cx="114" cy="74" r="20" fill="#a7f3d0"/><circle cx="114" cy="68" r="8" fill="#047857"/><path d="M100 88 C103 78 125 78 128 88" fill="#047857"/>
          <text x="148" y="56" fill="#065f46" font-size="11" font-weight="900" font-family="sans-serif">HỒ SƠ CÁ NHÂN</text>
          <rect x="148" y="66" width="128" height="10" rx="5" fill="#94a3b8"/>
          <rect x="148" y="84" width="96" height="10" rx="5" fill="#cbd5e1"/>
          <rect x="148" y="100" width="112" height="10" rx="5" fill="#cbd5e1"/>
          <circle cx="368" cy="78" r="36" fill="#059669" stroke="#d1fae5" stroke-width="3"/>
          <rect x="352" y="72" width="32" height="24" rx="6" fill="#ffffff"/>
          <path d="M359 72 V64 A9 9 0 0 1 377 64 V72" fill="none" stroke="#ffffff" stroke-width="4"/>
          ${qBadge(476, 78, '#34d399')}
        `;
      }
    } else if (topicSlug === 'netiquette') {
      if (/(bắt nạt|chửi|dọa|chế ảnh|ảnh chế|trêu chọc|chế giễu|doxxing|công kích|xúc phạm|chê bai)/i.test(t)) {
        label = 'Tình huống: Ứng phó công kích & Bắt nạt mạng';
        art = `
          <rect x="70" y="28" width="234" height="98" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="86" y="42" width="166" height="28" rx="12" fill="#ffe4e6" stroke="#fb7185" stroke-width="1.8"/>
          <text x="169" y="60" text-anchor="middle" fill="#be123c" font-size="10.5" font-weight="800" font-family="sans-serif">Bình luận / Tin nhắn công kích</text>
          <rect x="116" y="80" width="172" height="28" rx="12" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>
          <text x="202" y="98" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="700" font-family="sans-serif">Cách xử lý an toàn nhất?</text>
          <path d="M368 34 L412 48 V80 C412 104 392 118 368 126 C344 118 324 104 324 80 V48 Z" fill="#db2777" stroke="#fce7f3" stroke-width="3"/>
          <circle cx="368" cy="78" r="14" fill="#ffffff" fill-opacity="0.92"/>
          ${qBadge(478, 78, '#f472b6')}
        `;
      } else if (/(tin tức|gây sốc|cắt ghép|lan truyền|tranh luận|diễn đàn)/i.test(t)) {
        label = 'Tình huống: Tin lan truyền & Tranh luận trực tuyến';
        art = `
          <rect x="70" y="30" width="232" height="94" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="86" y="44" width="90" height="18" rx="9" fill="#ede9fe"/>
          <text x="131" y="56" text-anchor="middle" fill="#5b21b6" font-size="9.5" font-weight="900" font-family="sans-serif">TIN LAN TRUYỀN</text>
          <rect x="86" y="70" width="198" height="11" rx="5" fill="#cbd5e1"/>
          <rect x="86" y="88" width="154" height="11" rx="5" fill="#e2e8f0"/>
          <circle cx="368" cy="74" r="28" fill="#ffffff" fill-opacity="0.95" stroke="#a855f7" stroke-width="4"/>
          <line x1="388" y1="94" x2="408" y2="114" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
          ${qBadge(478, 78, '#a855f7')}
        `;
      } else if (/(an sinh số|wellbeing|cân bằng|sức khỏe|thời gian sử dụng)/i.test(t)) {
        label = 'Tình huống: An sinh số & Cân bằng trực tuyến';
        art = `
          <rect x="74" y="30" width="218" height="94" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <circle cx="122" cy="77" r="24" fill="#fce7f3" stroke="#ec4899" stroke-width="3"/>
          <line x1="122" y1="77" x2="122" y2="63" stroke="#be185d" stroke-width="3" stroke-linecap="round"/>
          <line x1="122" y1="77" x2="134" y2="83" stroke="#be185d" stroke-width="3" stroke-linecap="round"/>
          <text x="160" y="64" fill="#9d174d" font-size="11" font-weight="900" font-family="sans-serif">AN SINH SỐ</text>
          <text x="160" y="84" fill="#475569" font-size="10" font-weight="700" font-family="sans-serif">Thời gian màn hình</text>
          <text x="160" y="100" fill="#475569" font-size="10" font-weight="700" font-family="sans-serif">&amp; Sức khỏe tinh thần</text>
          <circle cx="368" cy="78" r="34" fill="#db2777" stroke="#fbcfe8" stroke-width="3"/>
          <path d="M354 84 C354 68 370 60 382 62 C382 76 372 90 354 84 Z" fill="#fef08a"/>
          ${qBadge(476, 78, '#ec4899')}
        `;
      } else {
        label = 'Tình huống: Nghi thức số & Giao tiếp văn minh';
        art = `
          <rect x="72" y="32" width="176" height="44" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <text x="160" y="58" text-anchor="middle" fill="#4338ca" font-size="11.5" font-weight="800" font-family="sans-serif">Giao tiếp trực tuyến</text>
          <rect x="136" y="84" width="184" height="42" rx="16" fill="#fce7f3" stroke="#f472b6" stroke-width="2"/>
          <text x="228" y="109" text-anchor="middle" fill="#9d174d" font-size="11" font-weight="800" font-family="sans-serif">Ứng xử thế nào cho phù hợp?</text>
          <circle cx="382" cy="78" r="32" fill="#ffffff" fill-opacity="0.16" stroke="rgba(255,255,255,0.35)" stroke-width="2.5"/>
          <circle cx="371" cy="72" r="7" fill="#fbcfe8"/><circle cx="393" cy="72" r="7" fill="#c7d2fe"/>
          ${qBadge(478, 78, '#ec4899')}
        `;
      }
    } else {
      if (/(ai tạo sinh|công cụ ai|crack|bẻ khóa|tải lậu)/i.test(t)) {
        label = 'Tình huống: Dùng AI & Phần mềm hợp pháp';
        art = `
          <rect x="76" y="30" width="152" height="94" rx="18" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="92" y="46" width="120" height="46" rx="10" fill="#1e1b4b"/>
          <circle cx="132" cy="69" r="8" fill="#38bdf8"/><circle cx="172" cy="69" r="8" fill="#38bdf8"/>
          <text x="152" y="112" text-anchor="middle" fill="#fcd34d" font-size="10.5" font-weight="900" font-family="sans-serif">PHẦN MỀM &amp; AI</text>
          <circle cx="326" cy="78" r="38" fill="#f59e0b" stroke="#fef3c7" stroke-width="3.5"/>
          <text x="326" y="90" text-anchor="middle" fill="#ffffff" font-size="36" font-weight="900" font-family="sans-serif">©</text>
          ${qBadge(466, 78, '#f59e0b')}
        `;
      } else if (/(nhạc|âm thanh|video|podcast|phim|clip)/i.test(t)) {
        label = 'Tình huống: Bản quyền âm nhạc & Video';
        art = `
          <rect x="68" y="30" width="212" height="94" rx="16" fill="#0f172a" stroke="#a5b4fc" stroke-width="2.5"/>
          <rect x="82" y="42" width="184" height="54" rx="10" fill="#1e1b4b"/>
          <polygon points="164,58 164,82 186,70" fill="#fbbf24"/>
          <rect x="84" y="104" width="120" height="7" rx="3.5" fill="#6366f1"/>
          <rect x="208" y="104" width="56" height="7" rx="3.5" fill="#334155"/>
          <circle cx="356" cy="78" r="36" fill="#4f46e5" stroke="#e0e7ff" stroke-width="3.5"/>
          <text x="356" y="76" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="900" font-family="sans-serif">AUDIO /</text>
          <text x="356" y="94" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="900" font-family="sans-serif">VIDEO ©</text>
          ${qBadge(476, 78, '#f59e0b')}
        `;
      } else if (/(bài văn|bài thơ|số liệu|báo cáo|trích dẫn|sao chép)/i.test(t)) {
        label = 'Tình huống: Trích dẫn tài liệu & Liêm chính học thuật';
        art = `
          <rect x="74" y="26" width="196" height="104" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="92" y="40" width="106" height="16" rx="8" fill="#ede9fe"/>
          <text x="145" y="51.5" text-anchor="middle" fill="#5b21b6" font-size="9.5" font-weight="900" font-family="sans-serif">BÀI BÁO CÁO / TÀI LIỆU</text>
          <rect x="92" y="64" width="158" height="9" rx="4.5" fill="#cbd5e1"/>
          <rect x="92" y="80" width="142" height="9" rx="4.5" fill="#cbd5e1"/>
          <rect x="92" y="96" width="118" height="16" rx="8" fill="#fef3c7"/>
          <text x="151" y="107.5" text-anchor="middle" fill="#92400e" font-size="9.5" font-weight="800" font-family="sans-serif">"Trích dẫn nguồn?"</text>
          <circle cx="352" cy="78" r="36" fill="#6366f1" stroke="#e0e7ff" stroke-width="3.5"/>
          <text x="352" y="89" text-anchor="middle" fill="#ffffff" font-size="32" font-weight="900" font-family="sans-serif">“ ”</text>
          ${qBadge(474, 78, '#f59e0b')}
        `;
      } else if (/(giấy phép|cc by|creative commons|ký hiệu ©)/i.test(t)) {
        label = 'Tình huống: Ký hiệu © & Giấy phép Creative Commons';
        art = `
          <rect x="72" y="32" width="218" height="90" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="88" y="46" width="84" height="32" rx="10" fill="#e0e7ff" stroke="#6366f1" stroke-width="2"/>
          <text x="130" y="67" text-anchor="middle" fill="#312e81" font-size="14" font-weight="900" font-family="sans-serif">© Tác giả</text>
          <rect x="184" y="46" width="90" height="32" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
          <text x="229" y="67" text-anchor="middle" fill="#92400e" font-size="13" font-weight="900" font-family="sans-serif">CC BY-SA</text>
          <text x="181" y="104" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="800" font-family="sans-serif">Điều kiện sử dụng tác phẩm số</text>
          <circle cx="364" cy="78" r="36" fill="#4f46e5" stroke="#e0e7ff" stroke-width="3.5"/>
          <text x="364" y="86" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="900" font-family="sans-serif">© / CC</text>
          ${qBadge(476, 78, '#f59e0b')}
        `;
      } else {
        label = 'Tình huống: Hình ảnh & Tác phẩm sáng tạo số';
        art = `
          <rect x="70" y="28" width="194" height="100" rx="16" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="86" y="42" width="162" height="48" rx="10" fill="#e0e7ff"/>
          <polygon points="104,82 138,52 164,74 184,58 214,82" fill="#6366f1"/>
          <circle cx="204" cy="54" r="7" fill="#f59e0b"/>
          <rect x="86" y="98" width="162" height="18" rx="9" fill="#fef3c7"/>
          <text x="167" y="110" text-anchor="middle" fill="#92400e" font-size="9.5" font-weight="900" font-family="sans-serif">Hình ảnh / Tranh vẽ trên mạng</text>
          <circle cx="342" cy="78" r="38" fill="#4f46e5" stroke="#e0e7ff" stroke-width="3.5"/>
          <text x="342" y="77" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="900" font-family="sans-serif">© · CC</text>
          <text x="342" y="97" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="800" font-family="sans-serif">BẢN QUYỀN</text>
          ${qBadge(472, 78, '#f59e0b')}
        `;
      }
    }

    return {
      caption: label,
      svg: `<svg viewBox="0 0 560 152" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="55%" stop-color="${c2}"/>
            <stop offset="100%" stop-color="${c3}"/>
          </linearGradient>
        </defs>
        <rect width="560" height="152" fill="url(#${gid})"/>
        <circle cx="520" cy="22" r="58" fill="#ffffff" fill-opacity="0.07"/>
        <circle cx="30" cy="144" r="64" fill="#ffffff" fill-opacity="0.06"/>
        ${art}
      </svg>`
    };
  }

  // Tạo 1 khung hình minh họa toàn chiều rộng (không còn khung thừa bên phải)
  function renderQuestionVisualCard(topicSlug, questionText, customLabel) {
    injectStyles();
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    const scene = buildSceneSvg(topicSlug, questionText);
    const pillText = stripKeyboardEmojis(customLabel || scene.caption);

    return `
      <div class="qi-visual-card">
        <div class="qi-visual-svg">${scene.svg}</div>
        <div class="qi-visual-pill">${meta.icon}<span>${esc(pillText)}</span></div>
      </div>`;
  }

  window.QuestionVisuals = {
    icons: UI_ICONS,
    topics: TOPIC_META,
    stripKeyboardEmojis,
    buildSceneSvg,
    renderQuestionVisualCard
  };
})();
