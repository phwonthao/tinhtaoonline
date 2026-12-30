/* ==========================================================================
   Tỉnh Táo Online — Bộ Hình Minh Họa Trực Quan & Icon Vector Cho Câu Hỏi
   - 100% vector SVG sắc nét + kết hợp ảnh 3D 5 vùng đất
   - TUYỆT ĐỐI KHÔNG SỬ DỤNG ICON/EMOJI BÀN PHÍM
   - Tự động chọn đúng cảnh minh họa theo chủ đề và ngữ cảnh từng câu hỏi
   - Tự nạp CSS nội bộ để hiển thị đẹp đồng nhất cả trên Trang chủ lẫn iframe 5 Vùng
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
        display: grid;
        grid-template-columns: minmax(0, 1.38fr) minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        border-radius: 16px;
        border: 1.5px solid rgba(199, 210, 254, 0.9);
        background: linear-gradient(125deg, #f8fafc 0%, #ffffff 55%, #eef2ff 100%);
        padding: 11px;
        box-shadow: 0 4px 14px rgba(30, 58, 138, 0.06);
        margin-bottom: 12px;
      }
      .qi-visual-svg {
        overflow: hidden;
        border-radius: 12px;
        background: #0f172a;
        aspect-ratio: 320 / 156;
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14);
      }
      .qi-visual-svg svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .qi-visual-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        min-width: 0;
        padding: 2px;
      }
      .qi-visual-thumb {
        width: 100%;
        height: 68px;
        border-radius: 11px;
        object-fit: cover;
        border: 1.5px solid rgba(199, 210, 254, 0.9);
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08);
        display: block;
      }
      .qi-visual-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: #e0e7ff;
        color: #3730a3;
        padding: 3px 10px;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.25;
      }
      .qi-visual-caption {
        font-size: 13px;
        font-weight: 800;
        color: #0f172a;
        line-height: 1.35;
      }
      @media (max-width: 640px) {
        .qi-visual-card {
          grid-template-columns: 1fr;
        }
        .qi-visual-meta {
          flex-direction: row;
          align-items: center;
        }
        .qi-visual-thumb {
          width: 68px;
          height: 54px;
          flex-shrink: 0;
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
      accent: '#38bdf8',
      badge: 'Vùng 1 · Pháo Đài Mật Khẩu',
      defaultCaption: 'Bảo mật tài khoản & mật khẩu mạnh'
    },
    scam: {
      icon: UI_ICONS.alert,
      rewardIcon: UI_ICONS.search,
      img: 'assets/topic-scam-3d.jpg',
      grad: ['#450a0a', '#be123c', '#f97316'],
      accent: '#fbbf24',
      badge: 'Vùng 2 · Chợ Tin Giả',
      defaultCaption: 'Nhận diện bẫy lừa đảo trực tuyến'
    },
    privacy: {
      icon: UI_ICONS.shield,
      rewardIcon: UI_ICONS.shield,
      img: 'assets/topic-privacy-3d.jpg',
      grad: ['#064e3b', '#047857', '#0d9488'],
      accent: '#34d399',
      badge: 'Vùng 3 · Kho Lưu Trữ Cá Nhân',
      defaultCaption: 'Bảo vệ dữ liệu & quyền riêng tư'
    },
    netiquette: {
      icon: UI_ICONS.chat,
      rewardIcon: UI_ICONS.users,
      img: 'assets/topic-netiquette-3d.jpg',
      grad: ['#312e81', '#6d28d9', '#db2777'],
      accent: '#f472b6',
      badge: 'Vùng 4 · Quảng Trường Giao Tiếp',
      defaultCaption: 'Ứng xử văn minh & phòng chống bắt nạt'
    },
    copyright: {
      icon: UI_ICONS.copyright,
      rewardIcon: UI_ICONS.award,
      img: 'assets/topic-copyright-3d.jpg',
      grad: ['#1e1b4b', '#4338ca', '#d97706'],
      accent: '#fcd34d',
      badge: 'Vùng 5 · Thư Viện Sáng Tạo',
      defaultCaption: 'Tôn trọng bản quyền & dùng AI có trách nhiệm'
    }
  };

  // Xóa mọi emoji Unicode bàn phím khỏi chuỗi văn bản thuần
  function stripKeyboardEmojis(str) {
    return String(str ?? '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  let uidSeq = 1;

  // Chọn cảnh minh họa SVG trực quan riêng biệt theo nội dung từng tình huống
  function buildSceneSvg(topicSlug, text) {
    const t = String(text || '').toLowerCase();
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    const [c1, c2, c3] = meta.grad;
    const gid = `qg_${topicSlug}_${uidSeq++}`;

    let art = '';
    let tagLabel = meta.defaultCaption;

    if (topicSlug === 'password') {
      if (/(2fa|hai yếu tố|hai lớp|otp|authenticator|xác thực)/i.test(t)) {
        tagLabel = 'Xác thực 2 lớp (2FA) chống chiếm đoạt';
        art = `
          <rect x="38" y="34" width="128" height="84" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
          <rect x="48" y="46" width="108" height="54" rx="6" fill="#1e293b"/>
          <rect x="60" y="58" width="84" height="12" rx="4" fill="#334155"/>
          <circle cx="70" cy="64" r="3" fill="#38bdf8"/><circle cx="80" cy="64" r="3" fill="#38bdf8"/><circle cx="90" cy="64" r="3" fill="#38bdf8"/><circle cx="100" cy="64" r="3" fill="#38bdf8"/>
          <rect x="74" y="76" width="56" height="16" rx="8" fill="#10b981"/>
          <text x="102" y="87" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="sans-serif">BƯỚC 1</text>
          <path d="M172 76 L204 76" stroke="#38bdf8" stroke-width="3" stroke-dasharray="5 4"/>
          <polygon points="202,70 214,76 202,82" fill="#38bdf8"/>
          <rect x="218" y="26" width="68" height="104" rx="14" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
          <rect x="226" y="40" width="52" height="72" rx="6" fill="#ecfdf5"/>
          <text x="252" y="62" text-anchor="middle" fill="#047857" font-size="9" font-weight="800" font-family="sans-serif">MÃ 2FA</text>
          <rect x="232" y="70" width="40" height="22" rx="5" fill="#10b981"/>
          <text x="252" y="84" text-anchor="middle" fill="#fff" font-size="10" font-weight="900" font-family="monospace">849210</text>
        `;
      } else if (/(phòng tin|máy tính|đăng xuất|dùng chung|công cộng|wi-fi|wifi|rò rỉ|thiết bị)/i.test(t)) {
        tagLabel = 'Đăng xuất & Bảo vệ thiết bị dùng chung';
        art = `
          <rect x="40" y="30" width="140" height="88" rx="12" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/>
          <rect x="50" y="40" width="120" height="64" rx="6" fill="#eff6ff"/>
          <circle cx="80" cy="68" r="14" fill="#bfdbfe"/>
          <circle cx="80" cy="64" r="5" fill="#1d4ed8"/>
          <path d="M70 78 C72 71 88 71 90 78" fill="#1d4ed8"/>
          <rect x="102" y="56" width="58" height="10" rx="5" fill="#93c5fd"/>
          <rect x="102" y="72" width="58" height="18" rx="9" fill="#ef4444"/>
          <text x="131" y="84" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="900" font-family="sans-serif">ĐĂNG XUẤT</text>
          <rect x="90" y="120" width="40" height="8" rx="4" fill="#94a3b8"/>
          <path d="M238 30 L278 44 V78 C278 102 260 118 238 126 C216 118 198 102 198 78 V44 Z" fill="#10b981" stroke="#ecfdf5" stroke-width="3"/>
          <path d="M224 78 L234 88 L254 66" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        `;
      } else if (/(chia sẻ|bạn bè|người lạ|giữ bí mật|bố mẹ)/i.test(t)) {
        tagLabel = 'Giữ bí mật Mật khẩu tài khoản';
        art = `
          <rect x="34" y="32" width="154" height="92" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <text x="50" y="54" fill="#1e3a8a" font-size="10" font-weight="900" font-family="sans-serif">QUY TẮC BÍ MẬT</text>
          <rect x="50" y="64" width="122" height="22" rx="7" fill="#dcfce7" stroke="#22c55e" stroke-width="1.5"/>
          <text x="111" y="78" text-anchor="middle" fill="#166534" font-size="9.5" font-weight="800" font-family="sans-serif">Chỉ bố mẹ / giám hộ</text>
          <rect x="50" y="92" width="122" height="22" rx="7" fill="#fee2e2" stroke="#ef4444" stroke-width="1.5"/>
          <text x="111" y="106" text-anchor="middle" fill="#991b1b" font-size="9.5" font-weight="800" font-family="sans-serif">Không gửi bạn / người lạ</text>
          <circle cx="244" cy="78" r="36" fill="#0284c7" stroke="#e0f2fe" stroke-width="3.5"/>
          <rect x="228" y="72" width="32" height="24" rx="6" fill="#ffffff"/>
          <path d="M235 72 V64 A9 9 0 0 1 253 64 V72" fill="none" stroke="#ffffff" stroke-width="4"/>
        `;
      } else {
        tagLabel = 'Tạo Mật khẩu mạnh (Chữ hoa · Số · Ký tự)';
        art = `
          <rect x="36" y="34" width="160" height="88" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <text x="52" y="56" fill="#1e3a8a" font-size="10" font-weight="800" font-family="sans-serif">ĐỘ MẠNH MẬT KHẨU</text>
          <rect x="52" y="64" width="128" height="24" rx="7" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8"/>
          <text x="116" y="80" text-anchor="middle" fill="#1d4ed8" font-size="12" font-weight="900" font-family="monospace">MeoCon@2026!</text>
          <rect x="52" y="96" width="128" height="9" rx="4.5" fill="#e2e8f0"/>
          <rect x="52" y="96" width="118" height="9" rx="4.5" fill="#10b981"/>
          <rect x="218" y="66" width="64" height="54" rx="12" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.5"/>
          <path d="M232 66 V50 A18 18 0 0 1 268 50 V66" fill="none" stroke="#fef3c7" stroke-width="6" stroke-linecap="round"/>
          <circle cx="250" cy="89" r="6" fill="#78350f"/>
          <rect x="247" y="93" width="6" height="12" rx="2" fill="#78350f"/>
        `;
      }
    } else if (topicSlug === 'scam') {
      if (/(deepfake|công an|apk|cuộc gọi|video|mượn tiền|chuyển khoản)/i.test(t)) {
        tagLabel = 'Cảnh giác Giả mạo, Deepfake & File .APK';
        art = `
          <rect x="50" y="24" width="88" height="110" rx="16" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="58" y="36" width="72" height="84" rx="8" fill="#fef2f2"/>
          <circle cx="94" cy="64" r="14" fill="#fca5a5"/>
          <path d="M74 96 C74 82 114 82 114 96" fill="#ef4444"/>
          <rect x="68" y="102" width="52" height="13" rx="6" fill="#dc2626"/>
          <text x="94" y="111.5" text-anchor="middle" fill="#fff" font-size="8" font-weight="800" font-family="sans-serif">SỐ LẠ / APK</text>
          <circle cx="226" cy="78" r="40" fill="#dc2626" stroke="#fef2f2" stroke-width="4"/>
          <line x1="206" y1="58" x2="246" y2="98" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
          <line x1="246" y1="58" x2="206" y2="98" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
        `;
      } else if (/(trúng thưởng|quà|miễn phí|skin|kim cương|nạp thẻ|game)/i.test(t)) {
        tagLabel = 'Bẫy Trúng thưởng & Quà tặng ảo miễn phí';
        art = `
          <rect x="34" y="30" width="160" height="96" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="48" y="44" width="132" height="24" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.6"/>
          <text x="114" y="60" text-anchor="middle" fill="#b45309" font-size="10" font-weight="900" font-family="sans-serif">QUÀ MIỄN PHÍ 100%?</text>
          <text x="114" y="86" text-anchor="middle" fill="#475569" font-size="9.5" font-weight="700" font-family="sans-serif">Đòi đăng nhập / nạp thẻ / OTP</text>
          <rect x="62" y="96" width="104" height="20" rx="10" fill="#dc2626"/>
          <text x="114" y="109" text-anchor="middle" fill="#fff" font-size="9" font-weight="900" font-family="sans-serif">DẤU HIỆU LỪA ĐẢO</text>
          <polygon points="248,30 288,112 208,112" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="244" y="56" width="8" height="28" rx="4" fill="#78350f"/>
          <circle cx="248" cy="96" r="5" fill="#78350f"/>
        `;
      } else {
        tagLabel = 'Phát hiện Đường link & Tin nhắn giả mạo';
        art = `
          <rect x="34" y="30" width="166" height="96" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="34" y="30" width="166" height="24" rx="14" fill="#fee2e2"/>
          <circle cx="48" cy="42" r="4" fill="#ef4444"/><circle cx="60" cy="42" r="4" fill="#f59e0b"/><circle cx="72" cy="42" r="4" fill="#10b981"/>
          <rect x="46" y="64" width="142" height="22" rx="6" fill="#fef2f2" stroke="#ef4444" stroke-width="1.6"/>
          <text x="117" y="79" text-anchor="middle" fill="#b91c1c" font-size="10" font-weight="800" font-family="monospace">faceb00k-qua.xyz</text>
          <rect x="46" y="94" width="100" height="18" rx="9" fill="#dc2626"/>
          <text x="96" y="106" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="sans-serif">KHÔNG BẤM LINK!</text>
          <polygon points="248,30 288,112 208,112" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="244" y="56" width="8" height="28" rx="4" fill="#78350f"/>
          <circle cx="248" cy="96" r="5" fill="#78350f"/>
        `;
      }
    } else if (topicSlug === 'privacy') {
      if (/(quyền truy cập|ứng dụng|đèn pin|ai|dấu chân|cookie|chính sách)/i.test(t)) {
        tagLabel = 'Kiểm soát Quyền ứng dụng & Dấu chân số';
        art = `
          <rect x="46" y="24" width="104" height="112" rx="16" fill="#0f172a" stroke="#34d399" stroke-width="2.5"/>
          <rect x="56" y="36" width="84" height="88" rx="8" fill="#ffffff"/>
          <text x="64" y="53" fill="#065f46" font-size="9" font-weight="800" font-family="sans-serif">QUYỀN ỨNG DỤNG</text>
          <text x="64" y="72" fill="#334155" font-size="9" font-weight="700" font-family="sans-serif">Vị trí GPS</text>
          <rect x="110" y="63" width="22" height="12" rx="6" fill="#cbd5e1"/><circle cx="116" cy="69" r="4.5" fill="#fff"/>
          <text x="64" y="92" fill="#334155" font-size="9" font-weight="700" font-family="sans-serif">Danh bạ</text>
          <rect x="110" y="83" width="22" height="12" rx="6" fill="#cbd5e1"/><circle cx="116" cy="89" r="4.5" fill="#fff"/>
          <text x="64" y="112" fill="#334155" font-size="9" font-weight="700" font-family="sans-serif">Riêng tư</text>
          <rect x="110" y="103" width="22" height="12" rx="6" fill="#10b981"/><circle cx="126" cy="109" r="4.5" fill="#fff"/>
          <path d="M234 32 L274 46 V78 C274 102 256 118 234 126 C212 118 194 102 194 78 V46 Z" fill="#10b981" stroke="#d1fae5" stroke-width="3"/>
          <rect x="220" y="72" width="28" height="24" rx="5" fill="#ffffff"/>
          <path d="M226 72 V64 A8 8 0 0 1 242 64 V72" fill="none" stroke="#ffffff" stroke-width="3.5"/>
        `;
      } else if (/(ảnh|hình|chụp|đăng công khai|check-in|vị trí|trường học|đồng phục)/i.test(t)) {
        tagLabel = 'Kiểm tra Ảnh & Vị trí trước khi đăng';
        art = `
          <rect x="34" y="28" width="154" height="100" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="46" y="40" width="130" height="54" rx="9" fill="#d1fae5" stroke="#10b981" stroke-width="1.6"/>
          <circle cx="82" cy="64" r="12" fill="#059669"/>
          <rect x="104" y="54" width="60" height="9" rx="4" fill="#0f172a"/>
          <rect x="104" y="68" width="44" height="9" rx="4" fill="#0f172a"/>
          <rect x="46" y="100" width="130" height="18" rx="9" fill="#059669"/>
          <text x="111" y="112" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="800" font-family="sans-serif">CHE TÊN TRƯỜNG &amp; ĐỊA CHỈ</text>
          <path d="M244 36 C228 36 216 48 216 64 C216 86 244 118 244 118 C244 118 272 86 272 64 C272 48 260 36 244 36 Z" fill="#10b981" stroke="#ecfdf5" stroke-width="3"/>
          <circle cx="244" cy="64" r="10" fill="#ffffff"/>
          <line x1="216" y1="98" x2="272" y2="42" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
        `;
      } else {
        tagLabel = 'Giữ kín Thông tin định danh cá nhân';
        art = `
          <rect x="34" y="34" width="160" height="92" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <circle cx="68" cy="70" r="18" fill="#a7f3d0"/>
          <circle cx="68" cy="65" r="7" fill="#047857"/>
          <path d="M56 82 C58 74 78 74 80 82" fill="#047857"/>
          <text x="96" y="58" fill="#065f46" font-size="10" font-weight="800" font-family="sans-serif">THẺ THÔNG TIN</text>
          <rect x="96" y="66" width="84" height="10" rx="5" fill="#0f172a"/>
          <rect x="96" y="82" width="66" height="10" rx="5" fill="#0f172a"/>
          <rect x="96" y="98" width="76" height="14" rx="7" fill="#10b981"/>
          <text x="134" y="108" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="800" font-family="sans-serif">ĐÃ CHE BẢO MẬT</text>
          <circle cx="244" cy="80" r="36" fill="#059669" stroke="#d1fae5" stroke-width="3.5"/>
          <rect x="228" y="74" width="32" height="24" rx="6" fill="#ffffff"/>
          <path d="M235 74 V66 A9 9 0 0 1 253 66 V74" fill="none" stroke="#ffffff" stroke-width="4"/>
        `;
      }
    } else if (topicSlug === 'netiquette') {
      if (/(bắt nạt|chửi|dọa|chế ảnh|doxxing|xúc phạm|quấy rối|trêu chọc|công kích)/i.test(t)) {
        tagLabel = 'Chống Bắt nạt mạng & Gọi Tổng đài 111';
        art = `
          <rect x="34" y="30" width="154" height="96" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="46" y="44" width="128" height="24" rx="10" fill="#ffe4e6" stroke="#fb7185" stroke-width="1.5"/>
          <text x="110" y="59" text-anchor="middle" fill="#be123c" font-size="9.5" font-weight="800" font-family="sans-serif">Tin nhắn công kích</text>
          <rect x="46" y="78" width="62" height="22" rx="8" fill="#e11d48"/>
          <text x="77" y="92" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="sans-serif">CHẶN</text>
          <rect x="114" y="78" width="60" height="22" rx="8" fill="#4f46e5"/>
          <text x="144" y="92" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="sans-serif">BÁO CÁO</text>
          <circle cx="242" cy="78" r="38" fill="#db2777" stroke="#fce7f3" stroke-width="3.5"/>
          <text x="242" y="74" text-anchor="middle" fill="#fff" font-size="10" font-weight="800" font-family="sans-serif">TỔNG ĐÀI</text>
          <text x="242" y="96" text-anchor="middle" fill="#fff" font-size="22" font-weight="900" font-family="sans-serif">111</text>
        `;
      } else {
        tagLabel = 'Giao tiếp văn minh & Kiểm chứng tin đồn';
        art = `
          <rect x="36" y="32" width="132" height="44" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <text x="102" y="58" text-anchor="middle" fill="#4338ca" font-size="11" font-weight="800" font-family="sans-serif">Lời nói tử tế</text>
          <rect x="74" y="84" width="138" height="42" rx="14" fill="#fce7f3" stroke="#f472b6" stroke-width="2"/>
          <text x="143" y="109" text-anchor="middle" fill="#9d174d" font-size="11" font-weight="800" font-family="sans-serif">Kiểm chứng trước</text>
          <circle cx="248" cy="74" r="30" fill="#ffffff" fill-opacity="0.95" stroke="#a855f7" stroke-width="4"/>
          <line x1="270" y1="96" x2="288" y2="114" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
          <path d="M236 74 L245 83 L261 65" fill="none" stroke="#10b981" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        `;
      }
    } else {
      if (/(ai|trí tuệ nhân tạo|crack|bẻ khóa|phần mềm)/i.test(t)) {
        tagLabel = 'Dùng AI minh bạch & Phần mềm bản quyền';
        art = `
          <rect x="38" y="32" width="122" height="92" rx="16" fill="#0f172a" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="52" y="48" width="94" height="42" rx="10" fill="#1e1b4b"/>
          <circle cx="80" cy="69" r="8" fill="#38bdf8"/><circle cx="118" cy="69" r="8" fill="#38bdf8"/>
          <text x="99" y="110" text-anchor="middle" fill="#fcd34d" font-size="10" font-weight="900" font-family="sans-serif">AI MINH BẠCH</text>
          <circle cx="236" cy="78" r="38" fill="#f59e0b" stroke="#fef3c7" stroke-width="3.5"/>
          <text x="236" y="89" text-anchor="middle" fill="#ffffff" font-size="34" font-weight="900" font-family="sans-serif">©</text>
        `;
      } else {
        tagLabel = 'Tôn trọng Bản quyền & Ghi rõ nguồn (CC)';
        art = `
          <rect x="36" y="28" width="144" height="102" rx="14" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="50" y="42" width="116" height="44" rx="8" fill="#e0e7ff"/>
          <polygon points="64,78 90,52 112,72 128,58 152,78" fill="#6366f1"/>
          <circle cx="136" cy="52" r="6" fill="#f59e0b"/>
          <rect x="50" y="94" width="116" height="22" rx="6" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="108" y="109" text-anchor="middle" fill="#92400e" font-size="9.5" font-weight="900" font-family="sans-serif">Nguồn: Tác giả · CC BY</text>
          <circle cx="242" cy="78" r="38" fill="#4f46e5" stroke="#e0e7ff" stroke-width="3.5"/>
          <text x="242" y="76" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="900" font-family="sans-serif">CC</text>
          <text x="242" y="96" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800" font-family="sans-serif">BY · SA</text>
        `;
      }
    }

    return {
      caption: tagLabel,
      svg: `<svg viewBox="0 0 320 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(tagLabel)}">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="55%" stop-color="${c2}"/>
            <stop offset="100%" stop-color="${c3}"/>
          </linearGradient>
        </defs>
        <rect width="320" height="156" rx="14" fill="url(#${gid})"/>
        <circle cx="290" cy="24" r="46" fill="#ffffff" fill-opacity="0.08"/>
        <circle cx="24" cy="142" r="52" fill="#ffffff" fill-opacity="0.07"/>
        ${art}
      </svg>`
    };
  }

  // Tạo thẻ Hình Minh Họa trực quan gắn lên từng câu hỏi (Trang chủ & 5 Vùng)
  function renderQuestionVisualCard(topicSlug, questionText, customLabel, assetPrefix = '') {
    injectStyles();
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    const scene = buildSceneSvg(topicSlug, questionText);
    const cleanLabel = stripKeyboardEmojis(customLabel || scene.caption);
    const thumbSrc = `${assetPrefix}${meta.img}`;

    return `
      <div class="qi-visual-card">
        <div class="qi-visual-svg">${scene.svg}</div>
        <div class="qi-visual-meta">
          <img src="${esc(thumbSrc)}" alt="${esc(meta.badge)}" class="qi-visual-thumb" />
          <div class="qi-visual-badge">${meta.icon}<span>${esc(meta.badge)}</span></div>
          <div class="qi-visual-caption">${esc(cleanLabel)}</div>
        </div>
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
