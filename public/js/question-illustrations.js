/* ==========================================================================
   Tỉnh Táo Online — Bộ 60 Hình Ảnh Minh Họa Thực Tế Cho 60 Câu Hỏi (3 Cấp)
   - Đã thay thế hoàn toàn khung minh họa SVG cũ bằng 60 ảnh thực tế 1-1
   - Tự động khớp chính xác 60 câu kể cả khi trộn ngẫu nhiên hoặc tải từ MySQL
   - Hỗ trợ chạm/nhấp vào ảnh để phóng to xem chi tiết trên điện thoại & PC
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
        border: 1.5px solid rgba(203, 213, 225, 0.95);
        background: #0f172a;
        box-shadow: 0 12px 28px -12px rgba(15, 23, 42, 0.28);
        margin-bottom: 14px;
        cursor: zoom-in;
        transition: transform 0.18s ease, box-shadow 0.18s ease;
      }
      .qi-visual-card:hover {
        transform: translateY(-1px);
        box-shadow: 0 16px 34px -12px rgba(30, 58, 138, 0.34);
      }
      .qi-real-img {
        width: 100%;
        height: auto;
        max-height: 340px;
        display: block;
        object-fit: contain;
        margin: 0 auto;
        background: #0f172a;
      }
      .qi-zoom-hint {
        position: absolute;
        right: 10px;
        bottom: 10px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #f8fafc;
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 700;
        pointer-events: none;
      }
      .qi-lightbox {
        position: fixed;
        inset: 0;
        z-index: 420;
        background: rgba(2, 6, 23, 0.88);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
      }
      .qi-lightbox img {
        max-width: min(1080px, 96vw);
        max-height: 90vh;
        border-radius: 16px;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.65);
        object-fit: contain;
      }
      .qi-lightbox-close {
        position: fixed;
        top: 16px;
        right: 18px;
        width: 40px;
        height: 40px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(15, 23, 42, 0.85);
        color: #ffffff;
        font-size: 18px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .qi-lightbox-close:hover {
        background: #e11d48;
      }
      @media (max-width: 640px) {
        .qi-real-img {
          max-height: 245px;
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

  function normQuestionKey(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u201C\u201D"']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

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

  // Bảng ánh xạ trực tiếp 60 câu hỏi trang chủ -> 60 hình ảnh thực tế
  const REAL_QUESTION_IMAGES = {
  "mật khẩu nào sau đây là an toàn nhất để bảo vệ tài khoản học trực tuyến của em?": "/assets/questions-real/Cau_01_TieuHoc_MatKhau.webp",
  "em nên chia sẻ mật khẩu tài khoản học tập của mình với ai?": "/assets/questions-real/Cau_02_TieuHoc_MatKhau.webp",
  "vì sao em không nên đặt mật khẩu là ngày sinh hoặc tên của chính mình?": "/assets/questions-real/Cau_03_TieuHoc_MatKhau.webp",
  "sau khi học xong trên máy tính ở phòng tin học của trường, em nên làm gì trước khi rời khỏi chỗ ngồi?": "/assets/questions-real/Cau_04_TieuHoc_MatKhau.webp",
  "khi đang xem hoạt hình trên mạng, một cửa sổ bất ngờ hiện lên báo chúc mừng bạn trúng điện thoại miễn phí, bấm vào đây ngay!. đây là dấu hiệu của điều gì?": "/assets/questions-real/Cau_05_TieuHoc_LuaDao.webp",
  "khi gặp một đường link lạ gửi qua tin nhắn, em nên làm gì đầu tiên?": "/assets/questions-real/Cau_06_TieuHoc_LuaDao.webp",
  "vì sao một người lạ trên mạng có thể giả làm nhân vật hoạt hình hoặc tặng quà miễn phí trong game để nhắn tin cho em?": "/assets/questions-real/Cau_07_TieuHoc_LuaDao.webp",
  "trong một trò chơi trực tuyến, nhân vật tên admin_quatang nhắn cho minh: gửi cho chú tên đăng nhập và mật khẩu để chú nạp kim cương miễn phí nhé!. minh nên chọn cách xử lý nào?": "/assets/questions-real/Cau_08_TieuHoc_LuaDao.webp",
  "thông tin nào sau đây thuộc về danh tính số và thông tin cá nhân cần được bảo vệ?": "/assets/questions-real/Cau_09_TieuHoc_DuLieu.webp",
  "hình ảnh nào sau đây em không nên đăng công khai trên mạng?": "/assets/questions-real/Cau_10_TieuHoc_DuLieu.webp",
  "vì sao em cần hỏi ý kiến bố mẹ trước khi điền thông tin cá nhân vào một trang web hoặc ứng dụng mới?": "/assets/questions-real/Cau_11_TieuHoc_DuLieu.webp",
  "khi đăng ký một trò chơi đố vui học tập, màn hình hỏi tên hiển thị của bạn là gì?. để bảo vệ quyền riêng tư, bạn lan nên đặt tên hiển thị như thế nào?": "/assets/questions-real/Cau_12_TieuHoc_DuLieu.webp",
  "hành vi nào sau đây là biểu hiện của bắt nạt trên mạng?": "/assets/questions-real/Cau_13_TieuHoc_UngXu.webp",
  "khi nhắn tin hỏi bài thầy cô giáo trên ứng dụng học tập, em nên dùng lời lẽ như thế nào?": "/assets/questions-real/Cau_14_TieuHoc_UngXu.webp",
  "vì sao em không nên viết bình luận chê bai ngoại hình hoặc chế ảnh trêu đùa bạn trên mạng?": "/assets/questions-real/Cau_15_TieuHoc_UngXu.webp",
  "bạn nam bị một tài khoản lạ nhắn tin chửi mắng, dọa nạt trong lúc chơi game. nam nên làm gì?": "/assets/questions-real/Cau_16_TieuHoc_UngXu.webp",
  "bản quyền đối với một bức tranh vẽ hoặc bài thơ đăng trên mạng có nghĩa là gì?": "/assets/questions-real/Cau_17_TieuHoc_BanQuyen.webp",
  "khi em tải một bức ảnh đẹp từ internet để chèn vào bài thuyết trình của mình, em cần làm gì để tôn trọng tác giả?": "/assets/questions-real/Cau_18_TieuHoc_BanQuyen.webp",
  "vì sao em không nên sao chép nguyên văn bài văn mẫu trên mạng rồi nộp cho cô giáo như bài tự làm của mình?": "/assets/questions-real/Cau_19_TieuHoc_BanQuyen.webp",
  "nhóm của hoa muốn dùng một đoạn nhạc nền cho video giới thiệu lớp học. hoa nên chọn nguồn nhạc nào dưới đây?": "/assets/questions-real/Cau_20_TieuHoc_BanQuyen.webp",
  "xác thực hai yếu tố (2fa) khi đăng nhập tài khoản là gì?": "/assets/questions-real/Cau_21_THCS_MatKhau.webp",
  "biện pháp nào sau đây giúp bảo vệ thiết bị số khỏi phần mềm độc hại?": "/assets/questions-real/Cau_22_THCS_MatKhau.webp",
  "vì sao không nên dùng chung một mật khẩu cho cả email, mạng xã hội và tài khoản học tập?": "/assets/questions-real/Cau_23_THCS_MatKhau.webp",
  "huy nhận được email thông báo có thiết bị lạ vừa đăng nhập vào tài khoản mạng xã hội của mình tại một tỉnh khác. huy nên thực hiện thứ tự hành động nào dưới đây?": "/assets/questions-real/Cau_24_THCS_MatKhau.webp",
  "hình thức lừa đảo giả mạo tin nhắn, email hoặc trang web của tổ chức uy tín để đánh cắp thông tin đăng nhập gọi là gì?": "/assets/questions-real/Cau_25_THCS_LuaDao.webp",
  "dấu hiệu nào sau đây thường thấy ở một đường link giả mạo (lừa đảo)?": "/assets/questions-real/Cau_26_THCS_LuaDao.webp",
  "vì sao tin nhắn mượn tiền từ tài khoản mạng xã hội của người thân hoặc bạn bè vẫn cần được kiểm chứng trước khi chuyển tiền?": "/assets/questions-real/Cau_27_THCS_LuaDao.webp",
  "trang nhận được tin nhắn từ tài khoản facebook của bạn thân nhờ bình chọn cho em gái thi vẽ tranh kèm một đường link lạ yêu cầu đăng nhập tài khoản facebook và nhập mã otp gửi về điện thoại. trang nên làm gì?": "/assets/questions-real/Cau_28_THCS_LuaDao.webp",
  "chính sách quyền riêng tư (privacy policy) của một dịch vụ số dùng để làm gì?": "/assets/questions-real/Cau_29_THCS_DuLieu.webp",
  "dấu chân số (digital footprint) là gì?": "/assets/questions-real/Cau_30_THCS_DuLieu.webp",
  "khi cài đặt một ứng dụng đèn pin trên điện thoại, vì sao em cần cân nhắc nếu ứng dụng đó yêu cầu quyền truy cập danh bạ, tin nhắn và vị trí?": "/assets/questions-real/Cau_31_THCS_DuLieu.webp",
  "lớp 8a vừa chụp ảnh tập thể có cả các bạn không thích xuất hiện trên mạng xã hội. trước khi đăng ảnh lên trang cá nhân ở chế độ công khai, dũng nên làm gì?": "/assets/questions-real/Cau_32_THCS_DuLieu.webp",
  "nghi thức số (digital etiquette) là gì?": "/assets/questions-real/Cau_33_THCS_UngXu.webp",
  "trước khi chia sẻ một tin tức gây sốc trên mạng xã hội, hành động nào sau đây thể hiện trách nhiệm của công dân số?": "/assets/questions-real/Cau_34_THCS_UngXu.webp",
  "vì sao trong giao tiếp trực tuyến cần chú ý đến sự đa dạng về văn hóa và thế hệ?": "/assets/questions-real/Cau_35_THCS_UngXu.webp",
  "trong nhóm chat của lớp, một vài bạn bắt đầu gửi ảnh chế và bình luận chế giễu bạn k. vì bạn trả lời sai trên lớp. là thành viên trong nhóm, em nên ứng xử thế nào?": "/assets/questions-real/Cau_36_THCS_UngXu.webp",
  "ký hiệu © đi kèm tên tác giả và năm xuất bản trên một tài liệu số biểu thị điều gì?": "/assets/questions-real/Cau_37_THCS_BanQuyen.webp",
  "khi trích dẫn một đoạn số liệu từ trang web vào bài báo cáo môn khoa học tự nhiên, cách làm nào là đúng?": "/assets/questions-real/Cau_38_THCS_BanQuyen.webp",
  "điểm khác biệt cơ bản giữa việc dùng hình ảnh có giấy phép creative commons (cc) và hình ảnh giữ toàn bộ bản quyền (all rights reserved) là gì?": "/assets/questions-real/Cau_39_THCS_BanQuyen.webp",
  "nhóm của an tìm thấy một bộ ảnh minh họa đẹp gắn giấy phép cc by-nc (ghi công – phi thương mại). nhóm có thể sử dụng bộ ảnh này trong trường hợp nào dưới đây?": "/assets/questions-real/Cau_40_THCS_BanQuyen.webp",
  "công cụ nào sau đây được khuyến nghị để tạo và lưu trữ an toàn nhiều mật khẩu mạnh, khác nhau cho hàng chục tài khoản trực tuyến?": "/assets/questions-real/Cau_41_THPT_MatKhau.webp",
  "khi bắt buộc phải sử dụng mạng wi-fi công cộng (ở quán cà phê, sân bay), biện pháp nào giúp giảm thiểu rủi ro bị nghe lén dữ liệu?": "/assets/questions-real/Cau_42_THPT_MatKhau.webp",
  "vì sao xác thực hai yếu tố bằng ứng dụng xác thực (authenticator app) hoặc khóa bảo mật vật lý (security key) thường được đánh giá an toàn hơn mã otp gửi qua sms?": "/assets/questions-real/Cau_43_THPT_MatKhau.webp",
  "bạn minh kiểm tra trên một trang web cảnh báo rò rỉ dữ liệu uy tín và phát hiện địa chỉ email học tập của mình nằm trong danh sách bị lộ từ một diễn đàn cũ cách đây 2 năm. minh cần xử lý như thế nào để bảo vệ toàn diện hệ thống tài khoản của mình?": "/assets/questions-real/Cau_44_THPT_MatKhau.webp",
  "thủ đoạn sử dụng trí tuệ nhân tạo (ai) để giả mạo khuôn mặt và giọng nói của người thân nhằm gọi video vay tiền được gọi là gì?": "/assets/questions-real/Cau_45_THPT_LuaDao.webp",
  "trong kịch bản lừa đảo việc nhẹ lương cao – cộng tác viên chốt đơn trực tuyến, dấu hiệu nhận diện rõ nhất là gì?": "/assets/questions-real/Cau_46_THPT_LuaDao.webp",
  "vì sao ngay cả khi một trang web có biểu tượng ổ khóa https, người dùng vẫn không thể mặc định 100% rằng trang web đó không phải là trang lừa đảo?": "/assets/questions-real/Cau_47_THPT_LuaDao.webp",
  "một số điện thoại lạ gọi cho học sinh lớp 11 tự xưng là cán bộ công an, thông báo em liên quan đến vụ án rửa tiền, yêu cầu cài một ứng dụng qua tệp .apk gửi trên zalo để xác minh trực tuyến và dặn không được nói với gia đình. cách xử lý đúng nhất là gì?": "/assets/questions-real/Cau_48_THPT_LuaDao.webp",
  "khi quản lý nhiều danh tính số, nguyên tắc tách biệt danh tính được hiểu là gì?": "/assets/questions-real/Cau_49_THPT_DuLieu.webp",
  "loại dữ liệu nào sau đây tiềm ẩn rủi ro cao nếu người dùng nhập trực tiếp vào các công cụ ai tạo sinh (gen ai) công cộng?": "/assets/questions-real/Cau_50_THPT_DuLieu.webp",
  "khi đọc chính sách quyền riêng tư của một ứng dụng mới, điều khoản nào sau đây đáng lo ngại nhất đối với quyền riêng tư của người dùng?": "/assets/questions-real/Cau_51_THPT_DuLieu.webp",
  "trước kỳ tuyển sinh đại học và nộp hồ sơ học bổng, vy muốn rà soát lại danh tiếng trực tuyến của mình. hành động nào sau đây mang lại hiệu quả thực tế nhất?": "/assets/questions-real/Cau_52_THPT_DuLieu.webp",
  "hành vi tự ý thu thập và đăng tải công khai thông tin cá nhân (địa chỉ nhà, số điện thoại, nơi học tập) của người khác lên mạng nhằm kích động công kích gọi là gì?": "/assets/questions-real/Cau_53_THPT_UngXu.webp",
  "an sinh số (digital wellbeing) tập trung vào nội dung nào?": "/assets/questions-real/Cau_54_THPT_UngXu.webp",
  "khi tham gia tranh luận về một vấn đề xã hội trên diễn đàn trực tuyến, cách tiếp cận nào thể hiện chuẩn mực ứng xử văn minh và tư duy phản biện?": "/assets/questions-real/Cau_55_THPT_UngXu.webp",
  "một video cắt ghép không rõ ngữ cảnh về một sự việc xảy ra tại trường học đang lan truyền nhanh trên mạng xã hội kèm nhiều bình luận quy chụp gay gắt. là học sinh thpt, em nên làm gì?": "/assets/questions-real/Cau_56_THPT_UngXu.webp",
  "giấy phép cc by-sa (creative commons attribution-sharealike) yêu cầu người sử dụng lại tác phẩm phải tuân thủ hai điều kiện nào?": "/assets/questions-real/Cau_57_THPT_BanQuyen.webp",
  "khi sử dụng công cụ ai tạo sinh (như tạo văn bản, hình ảnh, mã nguồn) hỗ trợ cho một dự án học tập, việc nào sau đây là đúng về đạo đức và bản quyền số?": "/assets/questions-real/Cau_58_THPT_BanQuyen.webp",
  "vì sao việc dùng phần mềm bẻ khóa (crack) hoặc tải lậu tài liệu, phim ảnh trên các trang web vi phạm bản quyền vừa sai quy định pháp luật vừa tiềm ẩn rủi ro an toàn thông tin?": "/assets/questions-real/Cau_59_THPT_BanQuyen.webp",
  "câu lạc bộ truyền thông của trường thpt muốn sản xuất một video tuyên truyền an toàn mạng đăng lên youtube công khai. đội ngũ biên tập đã tìm được: (1) ảnh nền gắn nhãn cc0 (public domain), (2) đoạn nhạc gắn nhãn cc by-nd (ghi công – không phái sinh), và (3) một đoạn video cắt từ phim chiếu rạp đang có bản quyền. phương án xử lý nào là đúng quy định bản quyền nhất?": "/assets/questions-real/Cau_60_THPT_BanQuyen.webp"
};

  const TOPIC_FALLBACK_REAL_IMG = {
    password: '/assets/questions-real/Cau_21_THCS_MatKhau.webp',
    scam: '/assets/questions-real/Cau_25_THCS_LuaDao.webp',
    privacy: '/assets/questions-real/Cau_31_THCS_DuLieu.webp',
    netiquette: '/assets/questions-real/Cau_34_THCS_UngXu.webp',
    copyright: '/assets/questions-real/Cau_39_THCS_BanQuyen.webp'
  };

  function stripKeyboardEmojis(str) {
    return String(str ?? '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function resolveRealImage(topicSlug, questionText) {
    const key = normQuestionKey(questionText);
    if (REAL_QUESTION_IMAGES[key]) return REAL_QUESTION_IMAGES[key];
    // Dự phòng khớp theo tiền tố 48 ký tự đầu nếu câu hỏi có khác biệt nhỏ về dấu câu
    if (key.length >= 24) {
      const prefix = key.slice(0, 48);
      for (const [k, img] of Object.entries(REAL_QUESTION_IMAGES)) {
        if (k.startsWith(prefix) || prefix.startsWith(k.slice(0, 48))) return img;
      }
    }
    // Khớp thông minh theo từ khóa tình huống cho 60 nhiệm vụ Bản đồ 5 Vùng
    const t = String(questionText || '').toLowerCase();
    const RULES = [
      [/deepfake|giả mạo khuôn mặt|giọng nói|gọi video/, '/assets/questions-real/Cau_45_THPT_LuaDao.webp'],
      [/\.apk|công an|rửa tiền|cán bộ/, '/assets/questions-real/Cau_48_THPT_LuaDao.webp'],
      [/việc nhẹ lương cao|chốt đơn|cộng tác viên/, '/assets/questions-real/Cau_46_THPT_LuaDao.webp'],
      [/ổ khóa https|chứng chỉ https|giao thức https/, '/assets/questions-real/Cau_47_THPT_LuaDao.webp'],
      [/bình chọn|vẽ tranh|em gái/, '/assets/questions-real/Cau_28_THCS_LuaDao.webp'],
      [/mượn tiền|vay tiền|chuyển khoản/, '/assets/questions-real/Cau_27_THCS_LuaDao.webp'],
      [/faceb00k|sai chính tả|hối thúc/, '/assets/questions-real/Cau_26_THCS_LuaDao.webp'],
      [/phishing|tấn công giả mạo/, '/assets/questions-real/Cau_25_THCS_LuaDao.webp'],
      [/admin_quatang|kim cương|nạp/, '/assets/questions-real/Cau_08_TieuHoc_LuaDao.webp'],
      [/hoạt hình|trúng điện thoại|trúng thưởng/, '/assets/questions-real/Cau_05_TieuHoc_LuaDao.webp'],
      [/đường link lạ|link lạ/, '/assets/questions-real/Cau_06_TieuHoc_LuaDao.webp'],
      [/tặng quà|nhân vật hoạt hình/, '/assets/questions-real/Cau_07_TieuHoc_LuaDao.webp'],
      [/authenticator|khóa bảo mật|sim swapping|otp gửi qua sms/, '/assets/questions-real/Cau_43_THPT_MatKhau.webp'],
      [/rò rỉ dữ liệu|diễn đàn cũ|credential stuffing/, '/assets/questions-real/Cau_44_THPT_MatKhau.webp'],
      [/wi-fi|wifi công cộng|quán cà phê|sân bay|vpn/, '/assets/questions-real/Cau_42_THPT_MatKhau.webp'],
      [/trình quản lý mật khẩu|password manager/, '/assets/questions-real/Cau_41_THPT_MatKhau.webp'],
      [/thiết bị lạ|tỉnh khác|email thông báo/, '/assets/questions-real/Cau_24_THCS_MatKhau.webp'],
      [/dùng chung một mật khẩu|trùng mật khẩu/, '/assets/questions-real/Cau_23_THCS_MatKhau.webp'],
      [/mã độc|phần mềm độc hại|diệt vi-rút|usb/, '/assets/questions-real/Cau_22_THCS_MatKhau.webp'],
      [/2fa|xác thực hai yếu tố|hai lớp/, '/assets/questions-real/Cau_21_THCS_MatKhau.webp'],
      [/phòng tin học|máy tính dùng chung|rời khỏi/, '/assets/questions-real/Cau_04_TieuHoc_MatKhau.webp'],
      [/ngày sinh|tên của chính mình/, '/assets/questions-real/Cau_03_TieuHoc_MatKhau.webp'],
      [/chia sẻ mật khẩu|với ai/, '/assets/questions-real/Cau_02_TieuHoc_MatKhau.webp'],
      [/mật khẩu nào.*an toàn|đặt mật khẩu/, '/assets/questions-real/Cau_01_TieuHoc_MatKhau.webp'],
      [/ai tạo sinh|gen ai|cccd|bệnh án/, '/assets/questions-real/Cau_50_THPT_DuLieu.webp'],
      [/tách biệt danh tính|nhiều danh tính/, '/assets/questions-real/Cau_49_THPT_DuLieu.webp'],
      [/vị trí nền|bên thứ ba|điều khoản/, '/assets/questions-real/Cau_51_THPT_DuLieu.webp'],
      [/tuyển sinh|học bổng|rá soát.*danh tiếng|kiểm toán/, '/assets/questions-real/Cau_52_THPT_DuLieu.webp'],
      [/đèn pin|danh bạ|quyền truy cập/, '/assets/questions-real/Cau_31_THCS_DuLieu.webp'],
      [/dấu chân số|digital footprint/, '/assets/questions-real/Cau_30_THCS_DuLieu.webp'],
      [/chính sách quyền riêng tư|privacy policy/, '/assets/questions-real/Cau_29_THCS_DuLieu.webp'],
      [/ảnh tập thể|gắn thẻ|công khai/, '/assets/questions-real/Cau_32_THCS_DuLieu.webp'],
      [/tên hiển thị|biệt danh/, '/assets/questions-real/Cau_12_TieuHoc_DuLieu.webp'],
      [/biển tên trường|địa chỉ nhà/, '/assets/questions-real/Cau_10_TieuHoc_DuLieu.webp'],
      [/doxxing|tiết lộ thông tin cá nhân/, '/assets/questions-real/Cau_53_THPT_UngXu.webp'],
      [/an sinh số|digital wellbeing/, '/assets/questions-real/Cau_54_THPT_UngXu.webp'],
      [/tranh luận|luận điểm|diễn đàn/, '/assets/questions-real/Cau_55_THPT_UngXu.webp'],
      [/video cắt ghép|ngữ cảnh/, '/assets/questions-real/Cau_56_THPT_UngXu.webp'],
      [/đa dạng.*văn hóa|thế hệ|tiếng lóng/, '/assets/questions-real/Cau_35_THCS_UngXu.webp'],
      [/tin tức gây sốc|tin giả|kiểm chứng/, '/assets/questions-real/Cau_34_THCS_UngXu.webp'],
      [/nghi thức số|digital etiquette/, '/assets/questions-real/Cau_33_THCS_UngXu.webp'],
      [/ảnh chế|chế giễu|bắt nạt/, '/assets/questions-real/Cau_36_THCS_UngXu.webp'],
      [/hỏi bài thầy cô|lễ phép/, '/assets/questions-real/Cau_14_TieuHoc_UngXu.webp'],
      [/cc by-sa|sharealike/, '/assets/questions-real/Cau_57_THPT_BanQuyen.webp'],
      [/cc by-nc|phi thương mại/, '/assets/questions-real/Cau_40_THCS_BanQuyen.webp'],
      [/cc0|cc by-nd|phim chiếu rạp|clb truyền thông/, '/assets/questions-real/Cau_60_THPT_BanQuyen.webp'],
      [/crack|tải lậu|ransomware/, '/assets/questions-real/Cau_59_THPT_BanQuyen.webp'],
      [/đạo đức.*ai|minh bạch.*ai/, '/assets/questions-real/Cau_58_THPT_BanQuyen.webp'],
      [/creative commons|all rights reserved/, '/assets/questions-real/Cau_39_THCS_BanQuyen.webp'],
      [/trích dẫn|số liệu|khoa học tự nhiên/, '/assets/questions-real/Cau_38_THCS_BanQuyen.webp'],
      [/ký hiệu ©|copyright/, '/assets/questions-real/Cau_37_THCS_BanQuyen.webp'],
      [/nhạc nền|thư viện âm thanh/, '/assets/questions-real/Cau_20_TieuHoc_BanQuyen.webp'],
      [/văn mẫu|sao chép nguyên văn/, '/assets/questions-real/Cau_19_TieuHoc_BanQuyen.webp'],
      [/bài thuyết trình|ghi rõ nguồn/, '/assets/questions-real/Cau_18_TieuHoc_BanQuyen.webp']
    ];
    for (const [rx, img] of RULES) {
      if (rx.test(t)) return img;
    }
    return TOPIC_FALLBACK_REAL_IMG[topicSlug] || TOPIC_FALLBACK_REAL_IMG.password;
  }

  function openImageLightbox(src, alt) {
    if (typeof document === 'undefined') return;
    document.getElementById('qi-lightbox')?.remove();
    const box = document.createElement('div');
    box.id = 'qi-lightbox';
    box.className = 'qi-lightbox';
    box.innerHTML = `
      <button type="button" class="qi-lightbox-close" aria-label="Đóng ảnh phóng to">✕</button>
      <img src="${esc(src)}" alt="${esc(alt || 'Hình ảnh minh họa thực tế')}" />
    `;
    const close = () => {
      document.removeEventListener('keydown', onEsc);
      box.remove();
    };
    const onEsc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.qi-lightbox-close')) close(); });
    document.body.appendChild(box);
  }

  if (typeof document !== 'undefined' && !window.__QI_LIGHTBOX_BOUND__) {
    window.__QI_LIGHTBOX_BOUND__ = true;
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.qi-visual-card[data-real-img]');
      if (!card) return;
      openImageLightbox(card.dataset.realImg, card.dataset.realAlt || '');
    });
  }

  function buildSceneSvg(topicSlug, questionText) {
    const imgSrc = resolveRealImage(topicSlug, questionText);
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    return {
      caption: meta.badge,
      img: imgSrc,
      svg: `<img src="${esc(imgSrc)}" alt="Minh họa tình huống thực tế" class="qi-real-img" loading="eager" decoding="async" />`
    };
  }

  function renderQuestionVisualCard(topicSlug, questionText, customLabel) {
    injectStyles();
    const meta = TOPIC_META[topicSlug] || TOPIC_META.password;
    const imgSrc = resolveRealImage(topicSlug, questionText);
    const altText = stripKeyboardEmojis(customLabel || meta.badge);

    return `
      <div class="qi-visual-card" data-real-img="${esc(imgSrc)}" data-real-alt="${esc(altText)}" title="Nhấn để phóng to hình ảnh thực tế">
        <img src="${esc(imgSrc)}" alt="${esc(altText)}" class="qi-real-img" loading="eager" decoding="async" />
        <span class="qi-zoom-hint">${UI_ICONS.search}<span>Phóng to</span></span>
      </div>`;
  }

  window.QuestionVisuals = {
    icons: UI_ICONS,
    topics: TOPIC_META,
    stripKeyboardEmojis,
    resolveRealImage,
    buildSceneSvg,
    renderQuestionVisualCard,
    openImageLightbox
  };
})();
