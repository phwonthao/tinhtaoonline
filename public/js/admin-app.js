/* ==========================================================================
   Tỉnh Táo Online — Trang Quản Trị & Giáo Viên Độc Lập (/admin)
   3 Nhóm chức năng:
   1. Quản trị nội dung: 5 Chủ đề & Tình huống · Cẩm nang & Tài liệu · Kiểm duyệt Cộng đồng · Thư viện & Giấy khen
   2. Quản trị tài khoản: Tài khoản & Phân quyền · Lớp học & Hồ sơ cá nhân
   3. Báo cáo & Liên hệ: Thống kê hệ thống (5 mức) · Phản hồi & Nhật ký (Audit Log)
   ========================================================================== */
(() => {
  'use strict';

  const TOKEN_KEY = 'dca_teacher_token';
  const USER_KEY = 'dca_teacher_username';
  const ROLE_KEY = 'dca_admin_user_role';
  const THEME_KEY = 'dca_admin_dark_mode';

  const TOPICS = [
    { slug: 'password', short: 'V1', label: 'Mật khẩu & Bảo mật', land: 'Pháo Đài Mật Khẩu', icon: '🔐' },
    { slug: 'scam', short: 'V2', label: 'Lừa đảo trực tuyến', land: 'Chợ Tin Giả', icon: '🕵️' },
    { slug: 'privacy', short: 'V3', label: 'Bảo vệ dữ liệu cá nhân', land: 'Kho Lưu Trữ Cá Nhân', icon: '🛡️' },
    { slug: 'netiquette', short: 'V4', label: 'Ứng xử trên mạng', land: 'Quảng Trường Giao Tiếp', icon: '💬' },
    { slug: 'copyright', short: 'V5', label: 'Bản quyền số', land: 'Thư Viện Sáng Tạo', icon: '©️' }
  ];

  const LEVEL_MAP = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT', sinhvien: 'Sinh viên', ALL: 'Tài liệu liên cấp' };
  const MAT_TYPES = {
    giaon: 'Giáo án',
    slide: 'Bài giảng trình chiếu',
    phieu: 'Phiếu học tập',
    thaoluan: 'Tài liệu thảo luận',
    rubric: 'Rubric đánh giá',
    video: 'Video bài giảng',
    khac: 'Tài liệu tham khảo'
  };

  const SECTION_META = {
    questions: {
      group: 'Quản trị nội dung',
      title: '5 Chủ đề & Tình huống',
      sub: 'Quản lý câu hỏi theo 3 cấp học · 3 mức (Biết / Hiểu / Vận dụng), nhập/xuất CSV và khóa/mở vùng',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>'
    },
    handbook: {
      group: 'Quản trị nội dung',
      title: 'Cẩm nang & Tài liệu',
      sub: 'Cập nhật Cẩm nang 62 trang, giáo án mẫu, kho tài liệu 3 cấp học và chân trang Tổng đài 111',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
    },
    community: {
      group: 'Quản trị nội dung',
      title: 'Kiểm duyệt Cộng đồng',
      sub: 'Duyệt / ẩn bài đăng Mạng xã hội giả lập, sản phẩm Góc Sáng tạo và bộ lọc từ khóa cấm',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
    },
    library: {
      group: 'Quản trị nội dung',
      title: 'Thư viện & Giấy khen 5 mức',
      sub: 'Quản lý ảnh 5 vùng đất 3D, avatar 3D và cấu hình 5 mẫu Giấy khen (Xuất sắc → Kém)',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>'
    },
    users: {
      group: 'Quản trị tài khoản',
      title: 'Tài khoản & Phân quyền',
      sub: 'Duyệt / khóa tài khoản Giáo viên (thường & Google) và phân quyền Admin / Giáo viên / Học sinh',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
    },
    classes: {
      group: 'Quản trị tài khoản',
      title: 'Lớp học & Hồ sơ cá nhân',
      sub: 'Giám sát phòng lớp QR, đổi mật khẩu, cấu hình Google OAuth, AI Gemini & Sao lưu JSON',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'
    },
    stats: {
      group: 'Báo cáo & Liên hệ',
      title: 'Thống kê hệ thống',
      sub: 'Lượt chơi, cảnh báo sớm kỹ năng yếu, biểu đồ 5 chủ đề, 5 mức xếp loại & xuất báo cáo PDF/Word',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'
    },
    feedback: {
      group: 'Báo cáo & Liên hệ',
      title: 'Phản hồi & Nhật ký (Audit Log)',
      sub: 'Xử lý báo cáo vi phạm, góp ý từ người dùng và theo dõi toàn bộ nhật ký thao tác quản trị',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
    }
  };

  const state = {
    user: null,
    section: 'stats',
    topics: [],
    questions: [],
    students: [],
    analytics: null,
    classes: [],
    exams: [],
    assignments: [],
    topicControls: {},
    unlockMode: 'free',
    materials: [],
    users: [],
    settings: {},
    communityPosts: [],
    feedbackList: [],
    botRequests: [],
    auditLogs: [],
    notifications: { total_unread: 0, items: [] },
    // Filters
    statLevel: 'ALL',
    statClass: 'ALL',
    resSearch: '',
    qTopic: 'ALL',
    qLevel: 'ALL',
    qDiff: 'ALL',
    qSearch: '',
    comSource: 'ALL',
    comStatus: 'ALL',
    fbType: 'ALL',
    fbStatus: 'ALL',
    auditSearch: '',
    certPreviewIdx: 0,
    importPreview: []
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; }
  }
  function setSession(token, teacher) {
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(USER_KEY, teacher.username || '');
      sessionStorage.setItem(ROLE_KEY, teacher.role || 'teacher');
    } catch (_) {}
  }
  function clearSession() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(ROLE_KEY);
      sessionStorage.removeItem('dca_active_role');
      sessionStorage.removeItem('dca_teacher_demo');
    } catch (_) {}
  }

  let toastTimer = null;
  function closeToast() {
    const el = $('#adm-toast');
    if (el) el.classList.add('hidden');
    clearTimeout(toastTimer);
  }
  function toast(msg, type = 'ok') {
    const el = $('#adm-toast');
    if (!el) return;
    const isErr = type === 'error' || type === true;
    const duration = isErr ? 4600 : 3400;
    el.className = `adm-toast-banner ${isErr ? 'is-err' : 'is-ok'}`;
    el.innerHTML = `
      <div class="adm-toast-card" role="dialog" aria-modal="false">
        <button type="button" id="adm-toast-close" class="adm-toast-close" aria-label="Đóng thông báo">✕</button>
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${isErr ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'} shadow-inner">
          ${isErr
            ? '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
            : '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'}
        </div>
        <h4 class="mt-3 text-base font-black ${isErr ? 'text-rose-700' : 'text-slate-900'}">${isErr ? 'Có lỗi xảy ra' : 'Thông báo hệ thống'}</h4>
        <p class="mt-1.5 text-sm font-semibold text-slate-600 leading-relaxed break-words">${esc(msg)}</p>
        <div class="mt-4 flex justify-center">
          <button type="button" id="adm-toast-ok" class="rounded-xl px-5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 ${isErr ? 'bg-rose-600' : 'bg-indigo-600'}">Đã hiểu</button>
        </div>
        <div class="adm-toast-progress" style="animation-duration:${duration}ms"></div>
      </div>
    `;
    el.querySelector('#adm-toast-close')?.addEventListener('click', closeToast);
    el.querySelector('#adm-toast-ok')?.addEventListener('click', closeToast);
    el.onclick = (e) => { if (e.target === el) closeToast(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(closeToast, duration);
  }

  function admConfirm(title, message, confirmLabel = 'Xác nhận xóa') {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'fixed inset-0 z-[360] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs';
      wrap.innerHTML = `
        <div class="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 text-center overflow-hidden" style="animation:admToastPop 0.24s cubic-bezier(0.22,1.12,0.36,1)">
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500"></div>
          <button type="button" data-cf-cancel aria-label="Đóng" class="adm-toast-close">✕</button>
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-inner">
            <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <h3 class="mt-3.5 text-lg font-black text-slate-900">${esc(title)}</h3>
          <p class="mt-1.5 text-sm font-medium text-slate-600 leading-relaxed">${esc(message)}</p>
          <div class="mt-5 flex items-center justify-center gap-2.5">
            <button type="button" data-cf-cancel class="adm-btn-soft !px-5 !py-2.5 text-xs font-extrabold">Hủy bỏ</button>
            <button type="button" data-cf-ok class="rounded-xl bg-rose-600 hover:bg-rose-700 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition">${esc(confirmLabel)}</button>
          </div>
        </div>
      `;
      const finish = (val) => {
        document.removeEventListener('keydown', onKey);
        wrap.remove();
        resolve(val);
      };
      const onKey = (e) => { if (e.key === 'Escape') finish(false); };
      document.addEventListener('keydown', onKey);
      wrap.addEventListener('click', (e) => { if (e.target === wrap) finish(false); });
      wrap.querySelectorAll('[data-cf-cancel]').forEach(b => b.addEventListener('click', () => finish(false)));
      wrap.querySelector('[data-cf-ok]')?.addEventListener('click', () => finish(true));
      document.body.appendChild(wrap);
    });
  }

  async function api(path, opts = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch(path, Object.assign({}, opts, { headers }));
    let data = null;
    try { data = await resp.json(); } catch (_) {}
    if (resp.status === 401 && path !== '/api/teacher/login') {
      clearSession();
      showLoginScreen('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
    return { ok: resp.ok, status: resp.status, data };
  }

  function isAdmin() {
    return state.user && state.user.role === 'admin';
  }
  function topicMeta(slug) {
    return TOPICS.find(t => t.slug === slug) || { slug, short: '', label: slug, land: slug, icon: '📌' };
  }
  function parseJsonSafe(raw, fallback) {
    try { return typeof raw === 'string' ? JSON.parse(raw) : (raw || fallback); } catch (_) { return fallback; }
  }

  function closeModal() {
    const root = $('#adm-modal-root');
    if (root) root.innerHTML = '';
  }

  function openModal(title, bodyHtml, maxWidth = 'max-w-2xl') {
    const root = $('#adm-modal-root');
    if (!root) return null;
    root.innerHTML = `
      <div id="adm-modal-overlay" class="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
        <div class="w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200">
          <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <h3 class="text-base font-black text-slate-900">${esc(title)}</h3>
            <button type="button" id="adm-modal-close" class="adm-btn-soft !rounded-full !py-1 !px-3 text-xs">✕ Đóng</button>
          </div>
          <div class="p-5 overflow-y-auto flex-1">${bodyHtml}</div>
        </div>
      </div>`;
    $('#adm-modal-close')?.addEventListener('click', closeModal);
    $('#adm-modal-overlay')?.addEventListener('click', (e) => { if (e.target.id === 'adm-modal-overlay') closeModal(); });
    return $('#adm-modal-overlay');
  }

  // ---------- DARK MODE (Lucian UX/UI #447) ----------
  function applyTheme(dark) {
    document.body.classList.toggle('adm-dark', dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const btn = $('#adm-theme-toggle');
    if (btn) btn.setAttribute('aria-checked', String(!!dark));
    try { localStorage.setItem(THEME_KEY, dark ? '1' : '0'); } catch (_) {}
  }

  // ---------- NOTIFICATIONS ----------
  function renderNotificationBell() {
    const badge = $('#adm-notif-badge');
    const dd = $('#adm-notif-dropdown');
    const n = state.notifications || { total_unread: 0, items: [] };
    if (badge) {
      if (n.total_unread > 0) {
        badge.textContent = n.total_unread > 99 ? '99+' : String(n.total_unread);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
    if (!dd) return;

    const tagForSec = (sec) => {
      if (sec === 'community') return { label: 'Cộng đồng', dot: 'bg-amber-500', pill: 'bg-amber-100 text-amber-800' };
      if (sec === 'feedback') return { label: 'Phản hồi', dot: 'bg-rose-500', pill: 'bg-rose-100 text-rose-700' };
      if (sec === 'users') return { label: 'Tài khoản', dot: 'bg-blue-500', pill: 'bg-blue-100 text-blue-700' };
      return { label: 'Hệ thống', dot: 'bg-indigo-500', pill: 'bg-indigo-100 text-indigo-700' };
    };

    const items = Array.isArray(n.items) ? n.items : [];
    dd.innerHTML = `
      <div class="adm-notif-head flex items-center justify-between gap-2 px-4 py-3.5" data-no-edu-icon="1">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <svg class="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </span>
          <div class="min-w-0">
            <div class="text-sm font-black tracking-tight text-white">Trung tâm Thông báo</div>
            <div class="text-[11px] font-semibold text-blue-100/90">${n.total_unread > 0 ? `${n.total_unread} mục cần xử lý` : 'Tất cả đã được xử lý'}</div>
          </div>
        </div>
        <button type="button" id="adm-notif-close" aria-label="Đóng thông báo" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-xs font-black text-white transition">✕</button>
      </div>

      <div class="p-3.5 space-y-3">
        <div class="grid grid-cols-3 gap-2 text-center" data-no-edu-icon="1">
          <button type="button" data-n-jump="community" class="adm-notif-kpi">
            <div class="text-lg font-black text-amber-600 leading-none">${n.pending_posts || 0}</div>
            <div class="mt-1 text-[10.5px] font-bold text-slate-600">Bài chờ duyệt</div>
          </button>
          <button type="button" data-n-jump="feedback" class="adm-notif-kpi">
            <div class="text-lg font-black text-rose-600 leading-none">${n.new_feedback || 0}</div>
            <div class="mt-1 text-[10.5px] font-bold text-slate-600">Phản hồi mới</div>
          </button>
          <button type="button" data-n-jump="users" class="adm-notif-kpi">
            <div class="text-lg font-black text-blue-600 leading-none">${n.pending_teachers || 0}</div>
            <div class="mt-1 text-[10.5px] font-bold text-slate-600">GV chờ duyệt</div>
          </button>
        </div>

        <div class="max-h-[270px] overflow-y-auto space-y-1.5 pr-0.5">
          ${items.length ? items.map(it => {
            const tg = tagForSec(it.sec);
            return `
              <button type="button" data-n-jump="${esc(it.sec)}" class="adm-notif-item">
                <span class="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${tg.dot} ring-4 ring-slate-100"></span>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${tg.pill}">${tg.label}</span>
                  </div>
                  <div class="mt-1 text-[12.5px] font-extrabold text-slate-900 leading-snug line-clamp-2">${esc(it.title)}</div>
                  <div class="mt-0.5 text-[11px] font-medium text-slate-500 truncate">${esc(it.sub)}</div>
                </div>
                <span class="self-center text-slate-400 text-xs font-bold">→</span>
              </button>`;
          }).join('') : `
            <div class="rounded-2xl border border-dashed border-slate-200 py-7 px-4 text-center">
              <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div class="mt-2 text-xs font-extrabold text-slate-800">Không có thông báo tồn đọng</div>
              <div class="mt-0.5 text-[11px] text-slate-500">Hệ thống đang hoạt động ổn định.</div>
            </div>`}
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3.5 py-2.5 text-[11.5px]" data-no-edu-icon="1">
        <button type="button" data-n-jump="feedback" class="font-extrabold text-indigo-700 hover:underline">Mở Phản hồi &amp; Nhật ký →</button>
        <button type="button" id="adm-notif-refresh" class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-100">Làm mới</button>
      </div>`;

    dd.querySelector('#adm-notif-close')?.addEventListener('click', () => dd.classList.add('hidden'));
    dd.querySelector('#adm-notif-refresh')?.addEventListener('click', async () => {
      await loadAllData();
      renderSection();
      toast('Đã cập nhật danh sách thông báo mới nhất.');
    });
    $$('[data-n-jump]', dd).forEach(btn => {
      btn.addEventListener('click', () => {
        dd.classList.add('hidden');
        switchSection(btn.dataset.nJump);
      });
    });
  }

  // ---------- AUTH & DATA LOADING ----------
  function showLoginScreen(errMsg = '') {
    document.documentElement.classList.remove('adm-locked');
    document.body.classList.remove('adm-locked');
    $('#adm-app-shell')?.classList.add('hidden');
    $('#adm-login-screen')?.classList.remove('hidden');
    const errEl = $('#adm-login-error');
    if (errEl) {
      if (errMsg) { errEl.textContent = errMsg; errEl.classList.remove('hidden'); }
      else errEl.classList.add('hidden');
    }
  }

  async function enterApp(teacher) {
    state.user = teacher;
    document.documentElement.classList.add('adm-locked');
    document.body.classList.add('adm-locked');
    $('#adm-login-screen')?.classList.add('hidden');
    $('#adm-app-shell')?.classList.remove('hidden');

    $('#adm-user-name').textContent = teacher.full_name || teacher.username;
    $('#adm-user-handle').textContent = `@${teacher.username} · ${isAdmin() ? 'Admin' : 'Giáo viên'}`;
    const badge = $('#adm-role-badge');
    if (badge) {
      const ico = isAdmin()
        ? '<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
        : '<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>';
      badge.innerHTML = `${ico}<span>@${esc(teacher.username)}</span>`;
    }
    const navUsers = $('#nav-btn-users');
    if (navUsers) navUsers.classList.toggle('hidden', !isAdmin());

    await loadAllData();
    renderSection();
  }

  async function loadAllData() {
    const reqs = [
      api('/api/topics'),
      api('/api/questions'),
      api('/api/teacher/results'),
      api(`/api/teacher/analytics?school_level=${encodeURIComponent(state.statLevel)}&class_name=${encodeURIComponent(state.statClass)}`),
      api('/api/classes'),
      api('/api/topic-controls'),
      api('/api/materials?all=1'),
      api('/api/settings'),
      api('/api/community/posts?all=1'),
      api('/api/admin/feedback'),
      api('/api/teacher/audit-logs'),
      api('/api/admin/notifications'),
      api('/api/chatbot/requests')
    ];
    if (isAdmin()) reqs.push(api('/api/admin/users'));

    const res = await Promise.allSettled(reqs);
    const val = (i) => (res[i] && res[i].status === 'fulfilled' && res[i].value.ok) ? res[i].value.data : null;

    if (Array.isArray(val(0))) state.topics = val(0);
    if (Array.isArray(val(1))) state.questions = val(1);
    if (Array.isArray(val(2))) state.students = val(2);
    if (val(3)) state.analytics = val(3);
    if (Array.isArray(val(4))) state.classes = val(4);
    if (val(5)) { state.topicControls = val(5).controls || {}; state.unlockMode = val(5).unlock_mode || 'free'; }
    if (Array.isArray(val(6))) state.materials = val(6);
    if (val(7)) state.settings = val(7);
    if (Array.isArray(val(8))) state.communityPosts = val(8);
    if (Array.isArray(val(9))) state.feedbackList = val(9);
    if (Array.isArray(val(10))) state.auditLogs = val(10);
    if (val(11)) state.notifications = val(11);
    if (val(12) && Array.isArray(val(12).requests)) state.botRequests = val(12).requests;
    if (isAdmin() && Array.isArray(val(13))) state.users = val(13);

    renderNotificationBell();
  }

  async function refreshAnalyticsOnly() {
    const r = await api(`/api/teacher/analytics?school_level=${encodeURIComponent(state.statLevel)}&class_name=${encodeURIComponent(state.statClass)}`);
    if (r.ok && r.data) state.analytics = r.data;
  }

  function switchSection(sec) {
    if (sec === 'users' && !isAdmin()) {
      toast('Chức năng quản trị tài khoản chỉ dành cho Admin.', 'error');
      return;
    }
    state.section = sec;
    $$('#adm-nav .adm-nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.sec === sec));
    const meta = SECTION_META[sec] || SECTION_META.stats;
    const titleEl = $('#adm-page-title');
    const subEl = $('#adm-page-sub');
    const grpEl = $('#adm-page-group');
    const icoEl = $('#adm-page-icon');
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.sub;
    if (grpEl) {
      grpEl.textContent = meta.group;
      grpEl.className = `adm-hdr-group adm-grp-${sec}`;
    }
    if (icoEl) {
      icoEl.innerHTML = meta.icon;
      icoEl.className = `adm-hdr-ico adm-tone-${sec}`;
    }
    $('#adm-sidebar')?.classList.remove('open');
    $('#adm-backdrop')?.classList.add('hidden');
    renderSection();
    const scroller = $('#adm-scroll-wrap');
    if (scroller) scroller.scrollTop = 0;
    try { window.scrollTo(0, 0); } catch (_) {}
  }

  function getUniqueClasses() {
    const set = new Set();
    state.classes.forEach(c => c.class_name && set.add(String(c.class_name).toUpperCase()));
    state.students.forEach(s => s.class_name && set.add(String(s.class_name).toUpperCase()));
    return [...set].sort();
  }

  // =========================================================================
  // 1A. 5 CHỦ ĐỀ & TÌNH HUỐNG (NHẬP / XUẤT + KHÓA/MỞ CHỦ ĐỀ)
  // =========================================================================
  function getFilteredQuestions() {
    const q = state.qSearch.trim().toLowerCase();
    return state.questions.filter(item => {
      if (state.qTopic !== 'ALL' && item.topic_slug !== state.qTopic) return false;
      if (state.qLevel !== 'ALL' && item.school_level !== state.qLevel) return false;
      if (state.qDiff !== 'ALL' && item.difficulty !== state.qDiff) return false;
      if (q && !String(item.question_text || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function exportQuestionsCsv() {
    const list = getFilteredQuestions();
    if (!list.length) return toast('Không có câu hỏi để xuất.', 'error');
    const letters = ['A', 'B', 'C', 'D'];
    const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['ID', 'Chủ đề', 'Cấp học', 'Mức độ', 'Câu hỏi', 'A', 'B', 'C', 'D', 'Đáp án', 'Giải thích', 'Gợi ý'];
    const lines = [header.map(csvEsc).join(',')];
    list.forEach(q => {
      lines.push([
        q.id, topicMeta(q.topic_slug).label, LEVEL_MAP[q.school_level] || q.school_level, q.difficulty,
        q.question_text, q.option_a, q.option_b, q.option_c, q.option_d || '',
        letters[Number(q.correct_index) || 0], q.explanation, q.hint || ''
      ].map(csvEsc).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `bo-cau-hoi-cong-dan-so-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast(`Đã xuất ${list.length} tình huống ra file CSV!`);
  }

  function renderQuestionsSection() {
    const list = getFilteredQuestions();
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <!-- 5 Chủ đề & Điều khiển khóa/mở -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🗺️ 5 Chủ đề cốt lõi &amp; Điều khiển Bản đồ</h3>
            <p class="text-xs text-slate-500">Chỉnh sửa mô tả, bật/tắt khóa vùng và chế độ Mở tuần tự đồng bộ trực tiếp sang Học sinh.</p>
          </div>
          <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-extrabold">
            <button type="button" data-umode="free" class="rounded-lg px-3 py-1 transition ${state.unlockMode === 'free' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'}">🔓 Mở tự do</button>
            <button type="button" data-umode="sequential" class="rounded-lg px-3 py-1 transition ${state.unlockMode === 'sequential' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'}">🪜 Mở tuần tự</button>
          </div>
        </div>
        <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          ${(state.topics.length ? state.topics : TOPICS).map(t => {
            const cnt = state.questions.filter(q => q.topic_slug === t.slug).length;
            const cfg = state.topicControls[t.slug] || { locked: false, deadline: '' };
            return `
              <div class="rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${cfg.locked ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-slate-50/70'}">
                <div>
                  <div class="flex items-center justify-between text-xs font-black text-slate-900">
                    <span>${esc(t.icon || '📌')} ${esc(t.land_name || t.land)}</span>
                    <span class="adm-badge bg-indigo-100 text-indigo-800">${cnt} câu</span>
                  </div>
                  <div class="mt-1 text-[11px] font-semibold text-slate-500">${esc(t.title || t.label)}</div>
                </div>
                <div class="space-y-1.5">
                  <input type="date" data-tc-date="${esc(t.slug)}" value="${esc(cfg.deadline || '')}" title="Hạn hoàn thành" class="adm-input !py-1 !text-[11px]" ${isAdmin() ? '' : 'disabled'} />
                  <div class="flex items-center justify-between gap-1">
                    ${isAdmin() ? `
                      <button type="button" data-tc-toggle="${esc(t.slug)}" class="rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-white ${cfg.locked ? 'bg-emerald-600' : 'bg-rose-600'}">${cfg.locked ? '🔓 Mở' : '🔒 Khóa'}</button>
                      <button type="button" data-edit-topic="${esc(t.slug)}" class="text-[11px] font-extrabold text-blue-600 hover:underline">✏️ Sửa</button>
                    ` : `<span class="text-[10.5px] font-bold ${cfg.locked ? 'text-rose-600' : 'text-emerald-700'}">${cfg.locked ? 'Đang khóa' : 'Đang mở'}</span>`}
                  </div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- Thanh lọc & Nhập/Xuất -->
      <div class="adm-card p-4 flex flex-wrap items-center gap-2">
        <input id="q-search" type="search" value="${esc(state.qSearch)}" placeholder="Tìm nội dung tình huống..." class="adm-input !w-52" />
        <select id="q-topic" class="adm-input !w-auto">
          <option value="ALL">Tất cả 5 chủ đề</option>
          ${TOPICS.map(t => `<option value="${t.slug}" ${state.qTopic === t.slug ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
        </select>
        <select id="q-level" class="adm-input !w-auto">
          <option value="ALL">3 cấp học</option>
          <option value="tieuhoc" ${state.qLevel === 'tieuhoc' ? 'selected' : ''}>Tiểu học</option>
          <option value="thcs" ${state.qLevel === 'thcs' ? 'selected' : ''}>THCS</option>
          <option value="thpt" ${state.qLevel === 'thpt' ? 'selected' : ''}>THPT</option>
        </select>
        <select id="q-diff" class="adm-input !w-auto">
          <option value="ALL">3 mức độ</option>
          <option value="Biết" ${state.qDiff === 'Biết' ? 'selected' : ''}>Biết</option>
          <option value="Hiểu" ${state.qDiff === 'Hiểu' ? 'selected' : ''}>Hiểu</option>
          <option value="Vận dụng" ${state.qDiff === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
        </select>
        <div class="ml-auto flex flex-wrap gap-2">
          <button type="button" id="btn-export-q" class="adm-btn-soft">📤 Xuất CSV (<span id="q-export-count">${list.length}</span>)</button>
          <button type="button" id="btn-import-q" class="adm-btn-soft">📥 Nhập Excel/CSV</button>
          <button type="button" id="btn-add-q" class="adm-btn-primary">+ Thêm tình huống</button>
        </div>
      </div>

      <!-- Danh sách tình huống -->
      <div id="q-list-wrap" class="space-y-3">
        ${renderQuestionListHtml(list)}
      </div>`;
  }

  function renderQuestionListHtml(list) {
    const letters = ['A', 'B', 'C', 'D'];
    if (!list.length) return '<div class="adm-card p-8 text-center text-xs text-slate-400">Không tìm thấy câu hỏi phù hợp.</div>';
    return list.map(q => {
      const opts = [q.option_a, q.option_b, q.option_c, q.option_d].filter(Boolean);
      return `
        <div class="adm-card p-4 space-y-2.5">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="adm-badge bg-slate-100 text-slate-700">#${q.id}</span>
              <span class="adm-badge bg-indigo-50 text-indigo-700">${topicMeta(q.topic_slug).icon} ${esc(topicMeta(q.topic_slug).label)}</span>
              <span class="adm-badge bg-blue-50 text-blue-700">${esc(LEVEL_MAP[q.school_level] || q.school_level)}</span>
              <span class="adm-badge bg-amber-50 text-amber-800">${esc(q.difficulty)}</span>
            </div>
            ${isAdmin() ? `
            <div class="flex gap-1.5 shrink-0">
              <button type="button" data-q-edit="${q.id}" class="adm-btn-soft !py-1 !px-2.5 text-[11px]">✏️ Sửa</button>
              <button type="button" data-q-del="${q.id}" class="rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700">🗑️ Xóa</button>
            </div>` : ''}
          </div>
          <p class="text-sm font-extrabold text-slate-900">${esc(q.question_text)}</p>
          <div class="grid gap-1.5 sm:grid-cols-2 text-xs">
            ${opts.map((txt, idx) => `
              <div class="rounded-xl px-3 py-2 border ${idx === Number(q.correct_index) ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-900' : 'border-slate-200 bg-slate-50/70 text-slate-700'}">
                <strong>${letters[idx]}.</strong> ${esc(txt)} ${idx === Number(q.correct_index) ? '✅' : ''}
              </div>`).join('')}
          </div>
          <div class="rounded-xl bg-blue-50/60 border border-blue-100 px-3 py-2 text-[11.5px] text-slate-700">
            <strong>💡 Giải thích:</strong> ${esc(q.explanation)}
            ${q.hint ? `<div class="mt-0.5 text-slate-500"><strong>Gợi ý:</strong> ${esc(q.hint)}</div>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  // =========================================================================
  // 1B. CẨM NANG 62 TRANG, GIÁO ÁN & THÔNG TIN LIÊN HỆ CHÂN TRANG
  // =========================================================================
  function renderHandbookSection() {
    const s = state.settings || {};
    return `
      <div class="grid gap-5 lg:grid-cols-12 items-stretch">
        <!-- Cẩm nang 62 trang & Giáo án mẫu -->
        <div class="adm-card p-5 lg:col-span-6 flex flex-col justify-between gap-4 border-t-[3px] border-t-blue-600">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-slate-900">📘 Cẩm nang 62 trang &amp; Giáo án mẫu 45 phút</h3>
              <p class="text-xs text-slate-500 mt-0.5">Cập nhật đường dẫn tài liệu chính thức hiển thị cho học sinh &amp; giáo viên.</p>
            </div>
            <a href="/docs/HUONG-DAN-DAY-HOC.md" download class="adm-btn-soft !py-1.5 !px-3 text-[11px] shrink-0">📥 Tải giáo án (.md)</a>
          </div>
          <form id="hb-config-form" class="flex-1 flex flex-col justify-between gap-3 text-xs">
            <div class="space-y-3">
              <div>
                <label class="font-bold block mb-1">Đường dẫn tệp Cẩm nang 62 trang (PDF)</label>
                <input id="hb-url" class="adm-input" value="${esc(s.handbook_url || 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf')}" />
              </div>
              <div>
                <label class="font-bold block mb-1">Ghi chú phiên bản Cẩm nang</label>
                <input id="hb-note" class="adm-input" value="${esc(s.handbook_note || '')}" />
              </div>
              <div>
                <label class="font-bold block mb-1">Đường dẫn Giáo án mẫu 45 phút</label>
                <input id="hb-lesson" class="adm-input" value="${esc(s.lesson_plan_url || 'docs/HUONG-DAN-DAY-HOC.md')}" />
              </div>
            </div>
            <div class="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
              ${isAdmin() ? '<button type="submit" class="adm-btn-primary">💾 Lưu cập nhật Cẩm nang</button>' : '<span class="adm-badge bg-slate-100 text-slate-600">Chỉ Admin được sửa cấu hình này</span>'}
              <a href="/${esc((s.handbook_url || 'docs/Cam-nang-Cong-dan-so-62-trang-Chi-tiet.pdf').replace(/^\/+/, ''))}" target="_blank" class="adm-btn-soft">👁️ Mở xem PDF 62 trang</a>
            </div>
          </form>
        </div>

        <!-- Thông tin liên hệ chân trang (Tổng đài 111) -->
        <div class="adm-card p-5 lg:col-span-6 flex flex-col justify-between gap-4 border-t-[3px] border-t-indigo-600">
          <div>
            <h3 class="text-sm font-black text-slate-900">📞 Thông tin Liên hệ Chân trang &amp; Tổng đài 111</h3>
            <p class="text-xs text-slate-500 mt-0.5">Hiển thị đồng bộ ở chân trang của Trang Người dùng (/).</p>
          </div>
          <form id="footer-config-form" class="flex-1 flex flex-col justify-between gap-3 text-xs">
            <div class="space-y-3">
              <div class="grid gap-3 sm:grid-cols-2">
                <div><label class="font-bold block mb-1">Tác giả Đồ án 2</label><input id="fc-author" class="adm-input" value="${esc(s.site_author || 'Nguyễn Thị Phương Thảo')}" ${isAdmin() ? '' : 'disabled'} /></div>
                <div><label class="font-bold block mb-1">Email liên hệ</label><input id="fc-email" class="adm-input" value="${esc(s.site_email || 'ntphuontthao@gmail.com')}" ${isAdmin() ? '' : 'disabled'} /></div>
                <div><label class="font-bold block mb-1">Số điện thoại liên hệ</label><input id="fc-phone" class="adm-input" value="${esc(s.site_phone || '081261****')}" ${isAdmin() ? '' : 'disabled'} /></div>
                <div><label class="font-bold block mb-1">Đường dây nóng khẩn cấp</label><input id="fc-hotline" class="adm-input" value="${esc(s.site_hotline || 'Tổng đài 111')}" ${isAdmin() ? '' : 'disabled'} /></div>
              </div>
              <div><label class="font-bold block mb-1">Đơn vị / Ghi chú chân trang</label><input id="fc-org" class="adm-input" value="${esc(s.site_org || 'Đồ án 2 · Nền tảng Giáo dục Công dân số')}" ${isAdmin() ? '' : 'disabled'} /></div>
            </div>
            <div class="pt-3 border-t border-slate-100">
              ${isAdmin() ? '<button type="submit" class="adm-btn-primary">💾 Lưu thông tin chân trang</button>' : '<span class="adm-badge bg-slate-100 text-slate-600">Chỉ Admin được sửa thông tin chân trang</span>'}
            </div>
          </form>
        </div>
      </div>

      <!-- Thư viện học liệu số phân theo 3 Cấp học & Loại học liệu -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">Thư viện Học liệu Số (${state.materials.length})</h3>
            <p class="text-xs text-slate-500">Phân khu rõ ràng theo <strong>Tiểu học · THCS · THPT · Tài liệu liên cấp</strong> và từng loại học liệu (Giáo án, Bài giảng trình chiếu, Phiếu học tập, Tài liệu thảo luận, Rubric đánh giá, Video bài giảng, Tài liệu tham khảo).</p>
          </div>
          <button type="button" id="btn-new-mat" class="adm-btn-primary">+ Thêm học liệu mới</button>
        </div>

        <div class="grid gap-2 grid-cols-2 sm:grid-cols-5">
          ${[
            { k: 'ALL_VIEW', lbl: 'Toàn bộ học liệu', cnt: state.materials.length },
            { k: 'tieuhoc', lbl: 'Tiểu học (Lớp 1–5)', cnt: state.materials.filter(m => m.school_level === 'tieuhoc').length },
            { k: 'thcs', lbl: 'THCS (Lớp 6–9)', cnt: state.materials.filter(m => m.school_level === 'thcs').length },
            { k: 'thpt', lbl: 'THPT (Lớp 10–12)', cnt: state.materials.filter(m => m.school_level === 'thpt').length },
            { k: 'ALL', lbl: 'Tài liệu liên cấp', cnt: state.materials.filter(m => !['tieuhoc','thcs','thpt'].includes(m.school_level)).length }
          ].map(tb => `
            <button type="button" data-adm-mat-lvl="${tb.k}" class="rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${(state.matLvl || 'ALL_VIEW') === tb.k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'}">
              <div>${tb.lbl}</div>
              <div class="text-[11px] opacity-80">${tb.cnt} học liệu</div>
            </button>`).join('')}
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-bold text-slate-500">Loại học liệu:</span>
          <button type="button" data-adm-mat-type="ALL" class="rounded-full border px-2.5 py-1 text-[11px] font-bold ${(state.matType || 'ALL') === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'}">Toàn bộ</button>
          ${Object.entries(MAT_TYPES).map(([k, v]) => `
            <button type="button" data-adm-mat-type="${k}" class="rounded-full border px-2.5 py-1 text-[11px] font-bold ${(state.matType || 'ALL') === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}">${esc(v)}</button>
          `).join('')}
        </div>

        ${(() => {
          const lvF = state.matLvl || 'ALL_VIEW';
          const tpF = state.matType || 'ALL';
          const filtered = state.materials.filter(m => {
            if (tpF !== 'ALL' && m.type !== tpF) return false;
            if (lvF === 'ALL') return !['tieuhoc', 'thcs', 'thpt'].includes(m.school_level);
            if (lvF !== 'ALL_VIEW' && m.school_level !== lvF) return false;
            return true;
          });
          if (!filtered.length) return '<div class="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">Chưa có học liệu nào trong phân khu này. Bấm "+ Thêm học liệu mới" để bổ sung.</div>';
          const groups = lvF === 'ALL_VIEW'
            ? [
                { k: 'tieuhoc', title: 'Tiểu học (Lớp 1–5)', pill: 'bg-sky-600 text-white' },
                { k: 'thcs', title: 'Trung học cơ sở (Lớp 6–9)', pill: 'bg-indigo-600 text-white' },
                { k: 'thpt', title: 'Trung học phổ thông (Lớp 10–12)', pill: 'bg-purple-600 text-white' },
                { k: 'ALL', title: 'Học liệu áp dụng cho cả ba cấp học', pill: 'bg-emerald-600 text-white' }
              ]
            : [{ k: lvF, title: LEVEL_MAP[lvF] || 'Học liệu', pill: 'bg-indigo-600 text-white' }];
          return `<div class="space-y-4">${groups.map(g => {
            const list = g.k === 'ALL'
              ? filtered.filter(m => !['tieuhoc', 'thcs', 'thpt'].includes(m.school_level))
              : (lvF === 'ALL_VIEW' ? filtered.filter(m => m.school_level === g.k) : filtered);
            if (!list.length) return '';
            return `
              <div class="space-y-2">
                <div class="flex items-center justify-between text-xs font-black text-slate-800">
                  <span class="inline-flex items-center gap-2"><span class="rounded-full px-2.5 py-0.5 text-[10px] ${g.pill}">${esc(g.title)}</span></span>
                  <span class="text-slate-500">${list.length} mục</span>
                </div>
                <div class="grid gap-4 ${list.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'}">
                  ${list.map(m => `
                    <div class="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                      <div class="space-y-1.5">
                        <div class="flex flex-wrap gap-1.5">
                          <span class="adm-badge bg-indigo-50 text-indigo-700">${esc(MAT_TYPES[m.type] || m.type)}</span>
                          <span class="adm-badge bg-slate-100 text-slate-700">${esc(LEVEL_MAP[m.school_level] || m.school_level)}</span>
                          ${m.visible_to_students === false ? '<span class="adm-badge bg-amber-50 text-amber-800">Nội bộ GV</span>' : ''}
                        </div>
                        <div class="text-sm font-extrabold text-slate-900">${esc(m.title)}</div>
                        <p class="text-xs text-slate-500">${esc(m.description || '')}</p>
                      </div>
                      <div class="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                        <a href="${esc((() => { const raw = String(m.url || '').trim(); if (!raw || /^(javascript|data|vbscript|file):/i.test(raw)) return '#'; return /^https?:\/\//i.test(raw) ? raw : '/' + raw.replace(/^\/+/, ''); })())}" target="_blank" rel="noopener noreferrer" class="text-xs font-extrabold text-blue-600 hover:underline">Truy cập tài liệu</a>
                        <div class="flex items-center gap-1.5">
                          <button type="button" data-edit-mat="${m.id}" class="adm-btn-soft !py-1 !px-2.5 text-[11px]">Sửa</button>
                          <button type="button" data-del-mat="${m.id}" class="rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 text-[11px] font-bold text-rose-700">Xóa</button>
                        </div>
                      </div>
                    </div>`).join('')}
                </div>
              </div>`;
          }).filter(Boolean).join('')}</div>`;
        })()}
      </div>`;
  }

  // =========================================================================
  // 1C. KIỂM DUYỆT CỘNG ĐỒNG & BỘ LỌC TỪ KHÓA
  // =========================================================================
  function renderCommunitySection() {
    const filtered = state.communityPosts.filter(p => {
      if (state.comSource !== 'ALL' && p.source !== state.comSource) return false;
      if (state.comStatus !== 'ALL' && p.status !== state.comStatus) return false;
      return true;
    });
    const kwList = String(state.settings.banned_keywords || '').split(',').map(x => x.trim()).filter(Boolean);

    return `
      <!-- Bộ lọc từ khóa cấm -->
      <div class="adm-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🚫 Bộ lọc Từ khóa Cấm / Nhạy cảm</h3>
            <p class="text-xs text-slate-500">Các bài đăng Mạng xã hội giả lập hoặc Góc Sáng tạo chứa từ khóa này sẽ tự động gắn cờ cảnh báo để Admin duyệt.</p>
          </div>
          <span class="adm-badge bg-rose-50 text-rose-700">${kwList.length} từ khóa đang chặn</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${kwList.map(kw => `<span class="adm-badge bg-rose-100 text-rose-800">⚠️ ${esc(kw)}</span>`).join('')}
        </div>
        ${isAdmin() ? `
        <form id="kw-form" class="flex flex-wrap gap-2">
          <input id="kw-input" class="adm-input flex-1 min-w-[240px]" value="${esc(state.settings.banned_keywords || '')}" placeholder="Nhập các từ khóa phân cách bằng dấu phẩy (VD: hack nick, lừa đảo...)" />
          <button type="submit" class="adm-btn-primary">💾 Lưu bộ lọc từ khóa</button>
        </form>` : '<div class="text-[11px] font-bold text-slate-500">Chế độ chỉ xem · Chỉ Admin được cập nhật bộ lọc từ khóa cấm.</div>'}
      </div>

      <!-- Lọc & Kiểm duyệt bài đăng (Gọn gàng, tối ưu không gian 2 cột) -->
      <div class="adm-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <select id="com-source" class="adm-input !w-auto">
            <option value="ALL">Tất cả nguồn</option>
            <option value="social" ${state.comSource === 'social' ? 'selected' : ''}>Mạng xã hội giả lập</option>
            <option value="studio" ${state.comSource === 'studio' ? 'selected' : ''}>Góc Sáng tạo</option>
          </select>
          <select id="com-status" class="adm-input !w-auto">
            <option value="ALL">Tất cả trạng thái</option>
            <option value="pending" ${state.comStatus === 'pending' ? 'selected' : ''}>Chờ duyệt</option>
            <option value="approved" ${state.comStatus === 'approved' ? 'selected' : ''}>Đã duyệt</option>
            <option value="hidden" ${state.comStatus === 'hidden' ? 'selected' : ''}>Đã ẩn</option>
          </select>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span class="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-amber-800">Chờ duyệt: ${state.communityPosts.filter(p => p.status === 'pending').length}</span>
          <span class="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800">Đã duyệt: ${state.communityPosts.filter(p => p.status === 'approved').length}</span>
          <span class="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-slate-700">Hiển thị ${filtered.length} / ${state.communityPosts.length} bài</span>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        ${filtered.length ? filtered.map(p => {
          const stCls = p.status === 'approved' ? 'bg-emerald-100 text-emerald-800'
            : p.status === 'hidden' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-800';
          const borderTop = p.status === 'approved' ? 'border-t-emerald-500'
            : p.status === 'hidden' ? 'border-t-slate-400' : 'border-t-amber-500';
          const stLbl = p.status === 'approved' ? '✅ Đã duyệt' : p.status === 'hidden' ? '🙈 Đã ẩn' : '⏳ Chờ duyệt';
          return `
            <div class="adm-card p-5 border-t-[3px] ${borderTop} flex flex-col justify-between gap-3.5">
              <div class="space-y-2.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="adm-badge ${p.source === 'studio' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">${p.source === 'studio' ? '🎨 Góc Sáng tạo' : '🌐 Mạng xã hội'}</span>
                  <span class="adm-badge ${stCls}">${stLbl}</span>
                  <span class="adm-badge bg-slate-100 text-slate-700">👤 ${esc(p.author_alias)}${p.class_name ? ` · Lớp ${esc(p.class_name)}` : ''}</span>
                  ${p.flagged_keywords ? `<span class="adm-badge bg-rose-100 text-rose-700">🚩 Từ khóa: ${esc(p.flagged_keywords)}</span>` : ''}
                </div>
                <h4 class="text-[15px] font-black text-slate-900 leading-snug">${esc(p.title)}</h4>
                <p class="text-xs text-slate-600 leading-relaxed">${esc(p.content)}</p>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <span class="text-[11px] font-semibold text-slate-400">${p.created_at ? new Date(p.created_at).toLocaleDateString('vi-VN') : 'Vừa gửi'}</span>
                <div class="flex gap-1.5">
                  ${p.status !== 'approved' ? `<button type="button" data-post-act="${p.id}" data-post-st="approved" class="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-[11px] font-extrabold text-white transition">✅ Duyệt hiển thị</button>` : ''}
                  ${p.status !== 'hidden' ? `<button type="button" data-post-act="${p.id}" data-post-st="hidden" class="adm-btn-soft !py-1.5 !px-3 text-[11px]">🙈 Ẩn bài</button>` : ''}
                  <button type="button" data-post-del="${p.id}" class="rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition">Xóa</button>
                </div>
              </div>
            </div>`;
        }).join('') : '<div class="adm-card lg:col-span-2 p-8 text-center text-xs text-slate-400">Không có bài đăng nào trong bộ lọc hiện tại.</div>'}
      </div>`;
  }

  // =========================================================================
  // 1D. THƯ VIỆN 3D & MẪU GIẤY KHEN 5 MỨC (XUẤT SẮC → KÉM)
  // =========================================================================
  function getCertTemplates() {
    const fallback = [
      { tier: 'Xuất sắc', minPct: 90, icon: '🏆', title: 'HIỆP SĨ CÔNG DÂN SỐ XUẤT SẮC', note: 'Xuất sắc làm chủ toàn diện 5 kỹ năng an toàn trên không gian mạng!' },
      { tier: 'Giỏi', minPct: 80, icon: '🥇', title: 'CHIẾN BINH CÔNG DÂN SỐ GIỎI', note: 'Nắm vững kỹ năng bảo vệ tài khoản, phòng tránh lừa đảo và ứng xử văn minh!' },
      { tier: 'Khá', minPct: 65, icon: '🥈', title: 'CÔNG DÂN SỐ NĂNG ĐỘNG (KHÁ)', note: 'Nền tảng an toàn số tốt — tiếp tục rèn luyện để đạt mức Giỏi và Xuất sắc!' },
      { tier: 'Trung bình', minPct: 50, icon: '📘', title: 'NGƯỜI KHÁM PHÁ THẾ GIỚI SỐ', note: 'Đã hoàn thành nhiệm vụ — hãy ôn thêm Cẩm nang 62 trang để nâng cao điểm số!' },
      { tier: 'Kém', minPct: 0, icon: '🌱', title: 'GIẤY KHEN KHUYẾN KHÍCH', note: 'Cảm ơn em đã tham gia rèn luyện! Hãy xem lại giải thích từng câu và thử lại để nâng cao thành tích nhé!' }
    ];
    const parsed = parseJsonSafe(state.settings.certificate_templates_json, fallback);
    if (!Array.isArray(parsed) || parsed.length !== 5) return fallback;
    return parsed.map(c => ({
      ...c,
      title: String(c.title || '').replace(/CHỨNG NHẬN THAM GIA/gi, 'GIẤY KHEN KHUYẾN KHÍCH')
    }));
  }

  function getMediaLibrary() {
    const fallback = {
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
    return parseJsonSafe(state.settings.media_library_json, fallback);
  }

  function renderLibrarySection() {
    const media = getMediaLibrary();
    const certs = getCertTemplates();
    const curCert = certs[state.certPreviewIdx] || certs[0];

    return `
      <!-- Thư viện ảnh 5 vùng & Avatar 3D -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🖼️ Thư viện Ảnh 5 Vùng đất 3D &amp; Mascot/Avatar 3D</h3>
            <p class="text-xs text-slate-500">Quản lý hình ảnh hiển thị cho 5 vùng đất bản đồ và các nhân vật 3D trên hệ thống.</p>
          </div>
          ${isAdmin() ? '<button type="button" id="btn-save-media" class="adm-btn-primary">💾 Lưu cấu hình Thư viện</button>' : '<span class="adm-badge bg-slate-100 text-slate-600">Chỉ Admin được lưu</span>'}
        </div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          ${(media.regions || []).map((r, i) => `
            <div class="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/70">
              <img src="/${esc(r.image.replace(/^\/+/, ''))}" alt="${esc(r.name)}" class="h-28 w-full object-cover" />
              <div class="p-2.5 space-y-1.5">
                <div class="text-[11px] font-black text-slate-900 truncate">${esc(r.name)}</div>
                <input data-media-reg="${i}" class="adm-input !py-1 !text-[11px] font-mono" value="${esc(r.image)}" />
              </div>
            </div>`).join('')}
        </div>
        <div class="grid gap-3 sm:grid-cols-3 pt-2">
          ${(media.avatars || []).map((av, i) => `
            <div class="rounded-2xl border border-slate-200 p-3 flex items-center gap-3 bg-slate-50/60">
              <img src="/${esc(av.image.replace(/^\/+/, ''))}" alt="${esc(av.name)}" class="h-14 w-14 rounded-xl object-cover shrink-0 border border-slate-200" />
              <div class="min-w-0 flex-1 space-y-1">
                <div class="text-xs font-extrabold text-slate-900 truncate">${esc(av.name)}</div>
                <input data-media-av="${i}" class="adm-input !py-1 !text-[11px] font-mono" value="${esc(av.image)}" />
              </div>
            </div>`).join('')}
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-black text-slate-900">🧑‍🎓 Bộ 40 Avatar 3D Học sinh &amp; 40 Avatar 3D Giáo viên (Đang hoạt động)</span>
            <span class="adm-badge bg-emerald-100 text-emerald-700">80 nhân vật 3D ẩn danh</span>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-slate-200 bg-white p-2.5 space-y-1.5">
              <div class="text-[11px] font-extrabold text-blue-700">Bảng Avatar 3D Học sinh (stu-01 → stu-40)</div>
              <img src="/assets/avatars-student-sheet.jpg" alt="Avatar 3D Học sinh" class="w-full h-40 object-contain rounded-lg bg-slate-50" />
            </div>
            <div class="rounded-xl border border-slate-200 bg-white p-2.5 space-y-1.5">
              <div class="text-[11px] font-extrabold text-indigo-700">Bảng Avatar 3D Giáo viên (tc-01 → tc-40)</div>
              <img src="/assets/avatars-teacher-sheet.jpg" alt="Avatar 3D Giáo viên" class="w-full h-40 object-contain rounded-lg bg-slate-50" />
            </div>
          </div>
        </div>
      </div>

      <!-- Mẫu Giấy khen 5 mức -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🎖️ Quản lý Mẫu Giấy Khen 5 Mức Xếp Loại (Xuất sắc → Kém)</h3>
            <p class="text-xs text-slate-500">Chỉnh sửa danh hiệu, ngưỡng % và lời khen cho từng mức xếp loại; bấm chọn mức để xem trước &amp; in thử.</p>
          </div>
          <div class="flex gap-2">
            <button type="button" onclick="window.print()" class="adm-btn-soft no-print">🖨️ In mẫu đang xem</button>
            ${isAdmin() ? '<button type="button" id="btn-save-certs" class="adm-btn-primary no-print">💾 Lưu 5 mẫu Giấy khen</button>' : '<span class="adm-badge bg-slate-100 text-slate-600 no-print">Chỉ Admin được lưu</span>'}
          </div>
        </div>

        <div class="grid gap-5 lg:grid-cols-12">
          <div class="lg:col-span-6 space-y-2.5 no-print">
            ${certs.map((c, idx) => `
              <div class="rounded-2xl border p-3 space-y-2 cursor-pointer transition ${idx === state.certPreviewIdx ? 'border-blue-500 bg-blue-50/40' : 'border-slate-200'}" data-cert-pick="${idx}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-black text-slate-900">${esc(c.icon)} Mức ${idx + 1}: ${esc(c.tier)}</span>
                  <span class="text-[11px] font-bold text-slate-500">Ngưỡng ≥ <input data-cert-min="${idx}" type="number" min="0" max="100" value="${c.minPct}" class="w-12 rounded border border-slate-300 px-1 text-center font-black" />%</span>
                </div>
                <input data-cert-title="${idx}" class="adm-input !py-1.5 !text-xs font-bold" value="${esc(c.title)}" />
                <input data-cert-note="${idx}" class="adm-input !py-1.5 !text-xs" value="${esc(c.note)}" />
              </div>`).join('')}
          </div>

          <div class="lg:col-span-6 flex items-center">
            <div class="cert-box w-full p-6 text-center space-y-3">
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">${esc(state.settings.site_org || 'ĐỒ ÁN 2 · TỈNH TÁO ONLINE')}</div>
              <div class="text-2xl font-black text-indigo-900">GIẤY KHEN CÔNG DÂN SỐ</div>
              <div class="text-xs text-slate-600">Xếp loại: <strong>${esc(curCert.tier)} (≥ ${curCert.minPct}%)</strong></div>
              <div class="text-xl font-black text-blue-700">RồngXanhCyber (Mẫu xem trước)</div>
              <div class="inline-block rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-black text-amber-900">${esc(curCert.icon)} ${esc(curCert.title)}</div>
              <p class="text-xs text-slate-700 max-w-md mx-auto leading-relaxed">${esc(curCert.note)}</p>
              <div class="flex justify-between pt-3 text-[11px] text-slate-600 border-t border-amber-200/70">
                <span>Tác giả: <strong>${esc(state.settings.site_author || 'Nguyễn Thị Phương Thảo')}</strong></span>
                <span>Ngày cấp: <strong>${new Date().toLocaleDateString('vi-VN')}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // =========================================================================
  // 2A. TÀI KHOẢN & PHÂN QUYỀN (ADMIN / GIÁO VIÊN THƯỜNG & GOOGLE / HS ẨN DANH)
  // =========================================================================
  function renderUsersSection() {
    return `
      <!-- Ma trận phân quyền 3 vai trò -->
      <div class="grid gap-3 md:grid-cols-3">
        <div class="adm-card p-4 border-l-4 border-l-amber-500 space-y-1">
          <div class="text-xs font-black text-amber-700">👑 Admin (Quản trị viên)</div>
          <p class="text-[11.5px] text-slate-600">Toàn quyền quản trị nội dung, duyệt/khóa Giáo viên, cấu hình Google OAuth, kiểm duyệt cộng đồng và xem Audit Log.</p>
        </div>
        <div class="adm-card p-4 border-l-4 border-l-blue-600 space-y-1">
          <div class="text-xs font-black text-blue-700">👩‍🏫 Giáo viên (Thường &amp; Google)</div>
          <p class="text-[11.5px] text-slate-600">Quản lý lớp học QR, xem thống kê kết quả HS, xuất báo cáo CSV, thêm tình huống và tổ chức tiết học.</p>
        </div>
        <div class="adm-card p-4 border-l-4 border-l-emerald-500 space-y-1">
          <div class="text-xs font-black text-emerald-700">🧑‍🎓 Học sinh (Ẩn danh — Không PII)</div>
          <p class="text-[11.5px] text-slate-600">Chơi bằng <strong>Biệt danh + Mã lớp + Avatar</strong>. Không lưu họ tên thật, SĐT, email hay CCCD. Hiện có <strong>${state.students.length}</strong> hồ sơ ẩn danh.</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-black text-slate-900">Danh sách Tài khoản Quản trị &amp; Giáo viên (${state.users.length})</h3>
        <button type="button" id="btn-new-user" class="adm-btn-primary">+ Tạo tài khoản Giáo viên / Admin</button>
      </div>

      <div class="adm-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[820px] text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-600">
              <tr>
                <th class="px-4 py-3">Tài khoản</th>
                <th class="px-3 py-3">Họ tên hiển thị</th>
                <th class="px-3 py-3 text-center">Loại đăng nhập</th>
                <th class="px-3 py-3 text-center">Vai trò</th>
                <th class="px-3 py-3 text-center">Trạng thái</th>
                <th class="px-4 py-3 text-right">Duyệt / Khóa / Sửa</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${state.users.map(u => {
                const st = u.status || (u.is_active ? 'active' : 'locked');
                const stBadge = st === 'active' ? 'bg-emerald-100 text-emerald-700' : st === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700';
                const stText = st === 'active' ? '✅ Hoạt động' : st === 'pending' ? '⏳ Chờ duyệt' : '🔒 Đã khóa';
                return `
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-4 py-3 font-mono font-extrabold text-slate-900">@${esc(u.username)} ${u.id === state.user.id ? '<span class="text-[10px] text-blue-600">(Bạn)</span>' : ''}</td>
                    <td class="px-3 py-3 font-bold">${esc(u.full_name)}<div class="text-[10px] text-slate-400">${esc(u.school_name || '')}</div></td>
                    <td class="px-3 py-3 text-center"><span class="adm-badge ${u.provider === 'google' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'}">${u.provider === 'google' ? '🔵 Google' : '🔑 Thường'}</span></td>
                    <td class="px-3 py-3 text-center"><span class="adm-badge ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}">${u.role === 'admin' ? '👑 Admin' : '👩‍🏫 Giáo viên'}</span></td>
                    <td class="px-3 py-3 text-center"><span class="adm-badge ${stBadge}">${stText}</span></td>
                    <td class="px-4 py-3 text-right whitespace-nowrap">
                      ${u.id !== state.user.id && st !== 'active' ? `<button type="button" data-u-st="${u.id}" data-u-val="active" class="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white mr-1">Duyệt / Mở</button>` : ''}
                      ${u.id !== state.user.id && st === 'active' ? `<button type="button" data-u-st="${u.id}" data-u-val="locked" class="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white mr-1">Khóa</button>` : ''}
                      <button type="button" data-u-edit="${u.id}" class="adm-btn-soft !py-1 !px-2 text-[11px]">✏️ Sửa</button>
                      ${u.id !== state.user.id ? `<button type="button" data-u-del="${u.id}" data-u-name="${esc(u.username)}" class="ml-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1 text-[11px] font-bold text-rose-700">Xóa</button>` : ''}
                    </td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  // =========================================================================
  // 2B. LỚP HỌC QR, ĐỔI MẬT KHẨU ADMIN & CẤU HÌNH GOOGLE_CLIENT_ID
  // =========================================================================
  function renderClassesAndProfileSection() {
    const s = state.settings || {};
    return `
      <!-- Giám sát phòng lớp QR -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🏫 Giám sát Phòng Lớp học &amp; Mã QR (${state.classes.length} lớp)</h3>
            <p class="text-xs text-slate-500">Tạo phòng học QR, đóng/mở phòng, sinh danh sách mã học sinh ẩn danh để phát trên lớp.</p>
          </div>
          <button type="button" id="btn-new-class" class="adm-btn-primary">+ Tạo lớp học &amp; Phòng QR</button>
        </div>

        <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          ${state.classes.length ? state.classes.map(c => {
            const isOpen = c.is_open !== false;
            const codes = Array.isArray(c.student_codes) ? c.student_codes : [];
            const joined = state.students.filter(st => String(st.class_name || '').toUpperCase() === String(c.class_name || '').toUpperCase()).length;
            return `
              <div class="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-black text-slate-900">Lớp ${esc(c.class_name)}</span>
                    <span class="font-mono text-xs font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-lg">${esc(c.invite_code)}</span>
                  </div>
                  <div class="text-[11px] text-slate-500">${esc(c.school_name)} · ${esc(LEVEL_MAP[c.school_level] || c.school_level)} · ${isOpen ? '🟢 Đang mở' : '⏸️ Đã đóng'}</div>
                  <div class="text-[11px] font-bold text-slate-700">Đã vào: ${joined}/${c.student_count} HS · Mã ẩn danh: ${codes.length}</div>
                </div>
                <div class="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                  <button type="button" data-cls-qr="${c.id}" class="adm-btn-primary !py-1 !px-2.5 text-[11px]">📱 QR</button>
                  <button type="button" data-cls-codes="${c.id}" class="adm-btn-soft !py-1 !px-2 text-[11px]">🎫 Mã HS</button>
                  <button type="button" data-cls-toggle="${c.id}" class="adm-btn-soft !py-1 !px-2 text-[11px]">${isOpen ? 'Đóng' : 'Mở'}</button>
                  <button type="button" data-cls-del="${c.id}" class="ml-auto rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">Xóa</button>
                </div>
              </div>`;
          }).join('') : '<div class="md:col-span-3 py-6 text-center text-xs text-slate-400">Chưa có lớp học nào.</div>'}
        </div>
      </div>

      <!-- Hồ sơ cá nhân, Đổi mật khẩu & Cấu hình GOOGLE_CLIENT_ID -->
      <div class="grid gap-5 lg:grid-cols-2">
        <div class="adm-card p-5 space-y-4">
          <div>
            <h3 class="text-sm font-black text-slate-900">🔐 Hồ sơ &amp; Đổi mật khẩu (@${esc(state.user.username)})</h3>
            <p class="text-xs text-slate-500">Họ tên: <strong>${esc(state.user.full_name)}</strong> · Vai trò: <strong>${isAdmin() ? 'Quản trị viên (Admin)' : 'Giáo viên'}</strong></p>
          </div>
          <form id="adm-chpass-form" class="space-y-3 text-xs">
            <div><label class="font-bold block mb-1">Mật khẩu hiện tại *</label><input id="cp-old" type="password" class="adm-input" required /></div>
            <div><label class="font-bold block mb-1">Mật khẩu mới (≥ 6 ký tự) *</label><input id="cp-new" type="password" minlength="6" class="adm-input" required /></div>
            <div><label class="font-bold block mb-1">Xác nhận mật khẩu mới *</label><input id="cp-confirm" type="password" minlength="6" class="adm-input" required /></div>
            <button type="submit" class="adm-btn-primary">Cập nhật mật khẩu</button>
          </form>
        </div>

        ${isAdmin() ? `
        <div class="adm-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-slate-900">🤖 Cấu hình AI Gemini cho Chatbot Táo Bot 3D</h3>
              <p class="text-xs text-slate-500">Kích hoạt AI Gemini miễn phí từ Google AI Studio để Táo Bot trả lời thông minh theo thời gian thực.</p>
            </div>
            <span class="adm-badge ${s.gemini_configured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}">${s.gemini_configured ? '✨ AI Gemini Đã bật' : '⚡ Đang chạy Offline'}</span>
          </div>
          <form id="gemini-cfg-form" class="space-y-3 text-xs">
            <div>
              <label class="font-bold block mb-1">GEMINI_API_KEY ${s.gemini_key_masked ? `<span class="font-mono text-emerald-700">(Đang lưu: ${esc(s.gemini_key_masked)})</span>` : ''}</label>
              <input id="gm-key" type="password" class="adm-input font-mono" placeholder="${s.gemini_configured ? 'Nhập khóa mới nếu muốn thay đổi (để trống nếu giữ nguyên)' : 'Dán khóa AIza... lấy miễn phí từ aistudio.google.com/apikey'}" />
            </div>
            <div class="grid gap-3 sm:grid-cols-2 items-end">
              <div>
                <label class="font-bold block mb-1">Model AI Gemini</label>
                <select id="gm-model" class="adm-input">
                  <option value="gemini-2.5-flash-lite" ${(!s.gemini_model || s.gemini_model === 'gemini-2.5-flash-lite' || /^gemini-3\./i.test(s.gemini_model)) ? 'selected' : ''}>gemini-2.5-flash-lite (Khuyên dùng · Nhanh &amp; Tiết kiệm)</option>
                  <option value="gemini-2.5-flash" ${s.gemini_model === 'gemini-2.5-flash' ? 'selected' : ''}>gemini-2.5-flash (Thông minh hơn)</option>
                  <option value="gemini-2.0-flash" ${s.gemini_model === 'gemini-2.0-flash' ? 'selected' : ''}>gemini-2.0-flash (Phiên bản ổn định)</option>
                </select>
              </div>
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="adm-btn-soft text-center">🔑 Lấy khóa miễn phí tại Google AI Studio ↗</a>
            </div>
            <div id="gm-test-out" class="hidden rounded-xl px-3 py-2 text-[11.5px] font-bold"></div>
            <div class="flex flex-wrap gap-2">
              <button type="submit" class="adm-btn-primary">💾 Lưu cấu hình AI Gemini</button>
              <button type="button" id="btn-test-gemini" class="adm-btn-soft">🧪 Kiểm tra kết nối AI ngay</button>
            </div>
          </form>
        </div>

        <div class="adm-card p-5 space-y-4 lg:col-span-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🔵 Cấu hình Google Sign-In (GOOGLE_CLIENT_ID)</h3>
            <p class="text-xs text-slate-500">Cho phép Giáo viên đăng nhập nhanh bằng tài khoản Google theo danh sách email được cấp phép.</p>
          </div>
          <form id="google-cfg-form" class="grid gap-3 sm:grid-cols-2 text-xs items-end">
            <div>
              <label class="font-bold block mb-1">GOOGLE_CLIENT_ID</label>
              <input id="gc-cid" class="adm-input font-mono" value="${esc(s.google_client_id || '')}" placeholder="xxxx.apps.googleusercontent.com" />
            </div>
            <div>
              <label class="font-bold block mb-1">Danh sách Email Giáo viên (TEACHER_EMAIL_WHITELIST)</label>
              <input id="gc-wl" class="adm-input font-mono" value="${esc(s.teacher_email_whitelist || '')}" placeholder="giaovien1@gmail.com, giaovien2@truong.edu.vn" />
            </div>
            <div class="sm:col-span-2"><button type="submit" class="adm-btn-primary">💾 Lưu cấu hình Google OAuth</button></div>
          </form>
        </div>

        <!-- SAO LƯU & KHÔI PHỤC DỮ LIỆU 1 CHẠM (BACKUP / RESTORE JSON) -->
        <div class="adm-card p-5 space-y-4 lg:col-span-2 border-l-4 border-l-indigo-600">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10.5px] font-extrabold text-indigo-700">BẢO VỆ DỮ LIỆU HỆ THỐNG</div>
              <h3 class="mt-1 text-sm font-black text-slate-900">💾 Sao lưu &amp; Khôi phục Dữ liệu 1 Chạm (Backup / Restore JSON)</h3>
              <p class="text-xs text-slate-500">Tải toàn bộ cấu hình (từ khóa cấm, thông tin chân trang, 5 mẫu Giấy khen, thư viện 3D, Cẩm nang) và ngân hàng câu hỏi thành 1 tệp JSON dự phòng để khôi phục bất cứ lúc nào.</p>
            </div>
            <button type="button" id="btn-backup-json" class="adm-btn-primary shrink-0">⬇️ Tải file Sao lưu (.json)</button>
          </div>
          <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span class="adm-badge bg-blue-50 text-blue-700">📝 ${state.questions.length} câu hỏi</span>
            <span class="adm-badge bg-amber-50 text-amber-800">🏆 5 mẫu Giấy khen</span>
            <span class="adm-badge bg-rose-50 text-rose-700">🛡️ Bộ lọc từ khóa cấm</span>
            <span class="adm-badge bg-emerald-50 text-emerald-700">🎨 Thư viện 3D &amp; Chân trang 111</span>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-wrap items-center gap-3 text-xs">
            <div class="flex-1 min-w-[220px]">
              <label for="restore-json-file" class="block text-[11px] font-extrabold text-slate-700 mb-1">Chọn file sao lưu Tỉnh Táo Online (.json) để khôi phục:</label>
              <input id="restore-json-file" type="file" accept=".json,application/json" class="adm-input !py-1.5 !text-xs bg-white" />
            </div>
            <div class="min-w-[190px]">
              <label for="restore-json-mode" class="block text-[11px] font-extrabold text-slate-700 mb-1">Chế độ khôi phục câu hỏi:</label>
              <select id="restore-json-mode" class="adm-input !py-1.5 !text-xs">
                <option value="merge">Bổ sung câu hỏi mới (An toàn)</option>
                <option value="replace">Ghi đè toàn bộ ngân hàng câu hỏi</option>
              </select>
            </div>
            <div class="self-end">
              <button type="button" id="btn-restore-json" class="adm-btn-soft !bg-indigo-600 !text-white !border-indigo-600 hover:opacity-95">⬆️ Khôi phục dữ liệu</button>
            </div>
          </div>
          <p class="text-[11px] text-slate-500">🔒 Vì lý do bảo mật, tệp sao lưu <strong>không xuất</strong> khóa bí mật <code>GEMINI_API_KEY</code> và mật khẩu tài khoản Admin.</p>
        </div>` : ''}
      </div>`;
  }

  // =========================================================================
  // 3A. THỐNG KÊ HỆ THỐNG (LƯỢT CHƠI, TỶ LỆ ĐÚNG/SAI 5 CHỦ ĐỀ, 5 MỨC XẾP LOẠI)
  // =========================================================================
  function getFilteredStudents() {
    const q = state.resSearch.trim().toLowerCase();
    return state.students.filter(s => {
      if (state.statLevel !== 'ALL' && s.school_level !== state.statLevel) return false;
      if (state.statClass !== 'ALL' && String(s.class_name || '').toUpperCase() !== state.statClass) return false;
      if (q && !String(s.nickname || '').toLowerCase().includes(q) && !String(s.class_name || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function exportResultsCsv() {
    const rows = getFilteredStudents();
    if (!rows.length) return toast('Không có dữ liệu học sinh để xuất.', 'error');
    const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['STT', 'Biệt danh', 'Cấp học', 'Lớp', 'V1 Mật khẩu', 'V2 Lừa đảo', 'V3 Dữ liệu', 'V4 Ứng xử', 'V5 Bản quyền', 'Hoàn thành', 'Tỷ lệ đúng (%)', 'Xếp loại (5 mức)', 'Tổng XP'];
    const lines = [headers.map(csvEsc).join(',')];
    rows.forEach((s, i) => {
      const sc = s.scores || {};
      lines.push([
        i + 1, s.nickname, LEVEL_MAP[s.school_level] || s.school_level, s.class_name,
        sc.password || 0, sc.scam || 0, sc.privacy || 0, sc.netiquette || 0, sc.copyright || 0,
        `${s.completed_topics_count || 0}/5`, s.accuracy_pct ?? '', s.rating || 'Chưa làm bài', s.xp || 0
      ].map(csvEsc).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `thong-ke-hoc-sinh-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast(`Đã xuất báo cáo CSV (${rows.length} học sinh).`);
  }

  const TOPIC_REVIEWS = {
    password: 'Ôn tập KHBD Chủ đề 1 (Mật khẩu & 2FA), Cẩm nang Phần 01 (tr.8) và thực hành Máy đo độ mạnh Mật khẩu.',
    scam: 'Ôn tập KHBD Chủ đề 2 (Lừa đảo OTP/Link giả), Cẩm nang Phần 02 (tr.18) và thực hành Máy soi Tin nhắn Lừa đảo.',
    privacy: 'Ôn tập KHBD Chủ đề 3 (Bảo vệ dữ liệu cá nhân), Cẩm nang Phần 03 (tr.28) và bài tập kiểm tra quyền riêng tư.',
    netiquette: 'Ôn tập KHBD Chủ đề 4 (Ứng xử văn minh & Tổng đài 111), Cẩm nang Phần 04 (tr.38) và tình huống thảo luận nhóm.',
    copyright: 'Ôn tập KHBD Chủ đề 5 (Bản quyền số & Trích dẫn nguồn), Cẩm nang Phần 05 (tr.49) và thực hành ghi nguồn CC.'
  };

  function buildEarlyWarningData(ta) {
    return TOPICS.map(t => {
      const acc = ta[t.slug] || { correct: 0, wrong: 0, total: 0, accuracy_pct: 0 };
      const total = Number(acc.total || 0);
      const wrong = Number(acc.wrong || 0);
      const wrongPct = total > 0 ? Math.round((wrong / total) * 100) : 0;
      const severity = total === 0 ? 'empty' : (wrongPct >= 40 ? 'high' : (wrongPct >= 25 ? 'medium' : 'good'));
      return { ...t, total, correct: Number(acc.correct || 0), wrong, accuracyPct: Number(acc.accuracy_pct || 0), wrongPct, severity, advice: TOPIC_REVIEWS[t.slug] || '' };
    }).sort((a, b) => {
      const rank = { high: 0, medium: 1, good: 2, empty: 3 };
      if (rank[a.severity] !== rank[b.severity]) return rank[a.severity] - rank[b.severity];
      return b.wrongPct - a.wrongPct;
    });
  }

  function buildSchoolReportHtml() {
    const rows = getFilteredStudents();
    const an = state.analytics || {};
    const ta = an.topic_accuracy || {};
    const tc = an.topic_completion || {};
    const rd = an.rating_distribution || { 'Xuất sắc': 0, 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Kém': 0, 'Chưa làm bài': 0 };
    const topWrong = an.top_wrong_questions || [];
    const warnings = buildEarlyWarningData(ta);
    const totalStu = rows.length;
    const totalPlays = Number(an.total_plays || 0);
    const avgXp = totalStu ? Math.round(rows.reduce((sum, r) => sum + Number(r.xp || 0), 0) / totalStu) : 0;
    const activeWarnings = warnings.filter(w => w.total > 0);
    const weakest = activeWarnings[0] || null;
    const strongest = activeWarnings.length ? [...activeWarnings].sort((a, b) => b.accuracyPct - a.accuracyPct)[0] : null;
    const scopeLbl = `${state.statLevel === 'ALL' ? 'Cả 3 cấp (Tiểu học, THCS, THPT)' : (LEVEL_MAP[state.statLevel] || state.statLevel)} · ${state.statClass === 'ALL' ? 'Toàn hệ thống' : 'Lớp ' + state.statClass}`;
    const todayStr = new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const authorName = state.settings.site_author || 'Nguyễn Thị Phương Thảo';
    const highRiskCount = warnings.filter(w => w.severity === 'high').length;

    const autoComment = activeWarnings.length
      ? `Qua tổng hợp dữ liệu thực nghiệm từ <b>${totalStu}</b> học sinh ẩn danh với <b>${totalPlays}</b> lượt thực hành trên hệ thống Tỉnh Táo Online:
         chủ đề học sinh nắm vững nhất là <b>${esc(strongest.label)}</b> (đạt tỷ lệ đúng <b>${strongest.accuracyPct}%</b>).
         Ngược lại, kỹ năng cần tăng cường ôn tập ưu tiên là <b>${esc(weakest.label)}</b> (tỷ lệ trả lời sai <b>${weakest.wrongPct}%</b>).
         ${highRiskCount > 0 ? `Hệ thống cảnh báo sớm ghi nhận <b>${highRiskCount} chủ đề</b> có tỷ lệ sai từ 40% trở lên cần giáo viên tổ chức tiết củng cố bằng Kế hoạch bài dạy và Phòng Thí nghiệm Số.` : 'Nhìn chung tỷ lệ nắm kiến thức của học sinh ở mức tích cực, không có chủ đề vượt ngưỡng rủi ro cao (≥ 40% sai).'}`
      : `Hiện có <b>${totalStu}</b> hồ sơ học sinh ẩn danh trong phạm vi báo cáo. Chưa có đủ lượt trả lời tình huống để hệ thống đánh giá chi tiết tỷ lệ đúng/sai từng chủ đề.`;

    const tierRows = ['Xuất sắc', 'Giỏi', 'Khá', 'Trung bình', 'Kém', 'Chưa làm bài'].map(k => {
      const cnt = Number(rd[k] || 0);
      const pct = totalStu ? Math.round((cnt / totalStu) * 100) : 0;
      return `<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:700;">${k}</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">${cnt}</td><td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">${pct}%</td></tr>`;
    }).join('');

    const topicRows = TOPICS.map(t => {
      const acc = ta[t.slug] || { correct: 0, wrong: 0, total: 0, accuracy_pct: 0 };
      const comp = tc[t.slug] || { completion_pct: 0 };
      const wPct = acc.total > 0 ? Math.round((acc.wrong / acc.total) * 100) : 0;
      const stLbl = acc.total === 0 ? 'Chưa có dữ liệu' : (wPct >= 40 ? 'Cảnh báo cao (Cần ôn gấp)' : (wPct >= 25 ? 'Cần lưu ý' : 'Đạt tốt'));
      return `<tr>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:700;">${t.short}. ${esc(t.label)}</td>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">${acc.correct} / ${acc.total}</td>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#047857;">${acc.accuracy_pct}%</td>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;color:#be123c;">${wPct}%</td>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">${comp.completion_pct}%</td>
        <td style="padding:7px 10px;border:1px solid #cbd5e1;">${stLbl}</td>
      </tr>`;
    }).join('');

    const stuRowsHtml = rows.slice(0, 40).map((s, i) => {
      const sc = s.scores || {};
      return `<tr>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${i + 1}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:700;">${esc(s.nickname)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${esc(LEVEL_MAP[s.school_level] || s.school_level)} · ${esc(s.class_name)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${sc.password || 0}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${sc.scam || 0}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${sc.privacy || 0}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${sc.netiquette || 0}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">${sc.copyright || 0}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">${esc(s.rating || 'Chưa làm bài')}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;font-weight:700;">${s.xp || 0} XP</td>
      </tr>`;
    }).join('');

    return `
      <div id="school-report-doc" style="font-family:'Times New Roman',Georgia,serif;color:#0f172a;line-height:1.55;font-size:13.5px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
          <tr>
            <td style="width:45%;text-align:center;vertical-align:top;">
              <div style="font-weight:700;text-transform:uppercase;font-size:12.5px;">HỆ THỐNG GIÁO DỤC CÔNG DÂN SỐ</div>
              <div style="font-weight:900;text-transform:uppercase;font-size:13.5px;color:#1e3a8a;">TỈNH TÁO ONLINE</div>
              <div style="width:110px;border-bottom:1.5px solid #0f172a;margin:4px auto 0;"></div>
            </td>
            <td style="width:55%;text-align:center;vertical-align:top;">
              <div style="font-weight:700;text-transform:uppercase;font-size:12.5px;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
              <div style="font-weight:700;font-size:13px;">Độc lập - Tự do - Hạnh phúc</div>
              <div style="width:150px;border-bottom:1.5px solid #0f172a;margin:4px auto 6px;"></div>
              <div style="font-style:italic;font-size:12px;">Ngày xuất báo cáo: ${todayStr}</div>
            </td>
          </tr>
        </table>

        <div style="text-align:center;margin:14px 0 18px;">
          <h2 style="margin:0;font-size:18px;font-weight:900;text-transform:uppercase;color:#0f172a;">BÁO CÁO TỔNG HỢP KẾT QUẢ THỰC NGHIỆM</h2>
          <div style="font-weight:700;font-size:14px;color:#1e3a8a;margin-top:3px;">Nền tảng Trò chơi Học tập Tương tác về Công dân số &amp; An toàn trên Không gian mạng</div>
          <div style="font-size:12.5px;color:#475569;margin-top:4px;">Phạm vi thống kê: <b>${esc(scopeLbl)}</b> · Tác giả đồ án: <b>${esc(authorName)}</b></div>
        </div>

        <h3 style="font-size:14px;font-weight:800;margin:14px 0 6px;color:#1e3a8a;">I. TỔNG QUAN SỐ LIỆU THỰC NGHIỆM</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <tr>
            <td style="width:25%;padding:10px;border:1px solid #cbd5e1;text-align:center;background:#f8fafc;">
              <div style="font-size:11.5px;color:#475569;">Học sinh tham gia (Ẩn danh)</div>
              <div style="font-size:20px;font-weight:900;color:#1d4ed8;">${totalStu}</div>
            </td>
            <td style="width:25%;padding:10px;border:1px solid #cbd5e1;text-align:center;background:#f8fafc;">
              <div style="font-size:11.5px;color:#475569;">Tổng lượt chơi ghi nhận</div>
              <div style="font-size:20px;font-weight:900;color:#6d28d9;">${totalPlays}</div>
            </td>
            <td style="width:25%;padding:10px;border:1px solid #cbd5e1;text-align:center;background:#f8fafc;">
              <div style="font-size:11.5px;color:#475569;">Điểm XP trung bình</div>
              <div style="font-size:20px;font-weight:900;color:#b45309;">${avgXp} XP</div>
            </td>
            <td style="width:25%;padding:10px;border:1px solid #cbd5e1;text-align:center;background:#f8fafc;">
              <div style="font-size:11.5px;color:#475569;">Ngân hàng tình huống</div>
              <div style="font-size:20px;font-weight:900;color:#047857;">${state.questions.length} câu</div>
            </td>
          </tr>
        </table>

        <h3 style="font-size:14px;font-weight:800;margin:14px 0 6px;color:#1e3a8a;">II. PHÂN BỔ 5 MỨC XẾP LOẠI HỌC SINH</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <thead>
            <tr style="background:#eff6ff;">
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">Mức xếp loại</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Số lượng học sinh</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Tỷ lệ (%)</th>
            </tr>
          </thead>
          <tbody>${tierRows}</tbody>
        </table>

        <h3 style="font-size:14px;font-weight:800;margin:14px 0 6px;color:#1e3a8a;">III. TỶ LỆ ĐÚNG / SAI THEO 5 CHỦ ĐỀ CÔNG DÂN SỐ</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <thead>
            <tr style="background:#eff6ff;">
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">Chủ đề</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Số câu đúng / Tổng</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Tỷ lệ Đúng</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Tỷ lệ Sai</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:center;">Hoàn thành</th>
              <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;">Đánh giá sớm</th>
            </tr>
          </thead>
          <tbody>${topicRows}</tbody>
        </table>

        <h3 style="font-size:14px;font-weight:800;margin:14px 0 6px;color:#1e3a8a;">IV. NHẬN XÉT CHUYÊN MÔN &amp; ĐỀ XUẤT SƯ PHẠM</h3>
        <div style="border:1px solid #bfdbfe;background:#f8fafc;padding:11px 14px;border-radius:8px;margin-bottom:10px;">
          <p style="margin:0 0 8px;text-align:justify;">${autoComment}</p>
          ${warnings.filter(w => w.severity === 'high' || w.severity === 'medium').length ? `
            <div style="font-weight:700;margin-bottom:4px;">Khuyến nghị ôn tập trọng tâm:</div>
            <ul style="margin:0;padding-left:18px;">
              ${warnings.filter(w => w.severity === 'high' || w.severity === 'medium').map(w => `<li><b>${esc(w.label)} (${w.wrongPct}% sai):</b> ${esc(w.advice)}</li>`).join('')}
            </ul>` : ''}
          ${topWrong.length ? `
            <div style="font-weight:700;margin-top:8px;margin-bottom:4px;">Top tình huống học sinh dễ nhầm lẫn nhất:</div>
            <ol style="margin:0;padding-left:18px;">
              ${topWrong.slice(0, 5).map(w => `<li>${esc(w.question_text)} <i>(${w.wrong_pct}% sai)</i></li>`).join('')}
            </ol>` : ''}
        </div>

        <h3 style="font-size:14px;font-weight:800;margin:14px 0 6px;color:#1e3a8a;">V. BẢNG KẾT QUẢ HỌC SINH ẨN DANH (${rows.length > 40 ? '40/' + rows.length + ' HS tiêu biểu' : rows.length + ' HS'})</h3>
        <p style="margin:0 0 6px;font-size:12px;font-style:italic;color:#475569;">Cam kết quyền riêng tư: Hệ thống chỉ lưu biệt danh, mã lớp và điểm số — tuyệt đối không lưu họ tên thật, SĐT, email hay CCCD của học sinh.</p>
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:18px;">
          <thead>
            <tr style="background:#eff6ff;">
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">STT</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Biệt danh</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">Cấp / Lớp</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">V1</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">V2</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">V3</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">V4</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">V5</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:center;">Xếp loại</th>
              <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:right;">Tổng XP</th>
            </tr>
          </thead>
          <tbody>${stuRowsHtml || '<tr><td colspan="10" style="padding:10px;border:1px solid #cbd5e1;text-align:center;">Chưa có dữ liệu học sinh trong bộ lọc này.</td></tr>'}</tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin-top:20px;text-align:center;">
          <tr>
            <td style="width:50%;padding:8px;">
              <div style="font-weight:700;">XÁC NHẬN CỦA NHÀ TRƯỜNG / GIẢNG VIÊN</div>
              <div style="font-style:italic;font-size:12px;">(Ký và ghi rõ họ tên)</div>
              <div style="height:56px;"></div>
            </td>
            <td style="width:50%;padding:8px;">
              <div style="font-weight:700;">NGƯỜI LẬP BÁO CÁO</div>
              <div style="font-style:italic;font-size:12px;">(Ký và ghi rõ họ tên)</div>
              <div style="height:44px;"></div>
              <div style="font-weight:700;">${esc(state.user?.full_name || authorName)}</div>
            </td>
          </tr>
        </table>
      </div>`;
  }

  function openComprehensiveReportModal() {
    const docHtml = buildSchoolReportHtml();
    const ov = openModal('📄 Báo cáo Tổng hợp Đồ án & Nhà trường (Chuẩn In PDF / Word)', `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3 text-xs">
          <span class="font-bold text-indigo-900">Báo cáo tổng hợp tự động theo bộ lọc hiện tại — sẵn sàng in PDF nộp trường hoặc tải file Word (.doc) đưa vào Đồ án 2.</span>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-rpt-print-pdf" class="adm-btn-soft !bg-white !text-slate-900">🖨️ In / Lưu PDF</button>
            <button type="button" id="btn-rpt-dl-word" class="adm-btn-primary">📘 Tải file Word (.doc)</button>
          </div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-inner">
          ${docHtml}
        </div>
      </div>`, 'max-w-4xl');

    ov?.querySelector('#btn-rpt-print-pdf')?.addEventListener('click', () => {
      const w = window.open('', '_blank', 'width=960,height=780');
      if (!w) return toast('Trình duyệt đã chặn cửa sổ in. Hãy cho phép Pop-up và thử lại.', 'error');
      w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Báo cáo Tổng hợp - Tỉnh Táo Online</title><style>@page{size:A4;margin:16mm;}body{margin:0;padding:12px;background:#fff;}</style></head><body>${docHtml}</body></html>`);
      w.document.close();
      w.focus();
      setTimeout(() => { w.print(); }, 260);
    });

    ov?.querySelector('#btn-rpt-dl-word')?.addEventListener('click', () => {
      const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"><title>Bao cao Tong hop Tinh Tao Online</title><style>@page{size:A4;margin:2cm 2cm 2cm 2.5cm;}body{font-family:'Times New Roman',serif;font-size:13pt;}</style></head><body>${docHtml}</body></html>`;
      const blob = new Blob(['\uFEFF' + wordHtml], { type: 'application/msword;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Bao-cao-Tong-hop-Tinh-Tao-Online-${new Date().toISOString().slice(0, 10)}.doc`;
      a.click();
      toast('Đã tải xuống Báo cáo Tổng hợp định dạng Word (.doc)! Bạn có thể mở trực tiếp bằng Microsoft Word.');
    });
  }

  function renderStatsSection() {
    const classes = getUniqueClasses();
    const rows = getFilteredStudents();
    const an = state.analytics || {};
    const tc = an.topic_completion || {};
    const ta = an.topic_accuracy || {};
    const rd = an.rating_distribution || { 'Xuất sắc': 0, 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Kém': 0, 'Chưa làm bài': 0 };
    const topWrong = an.top_wrong_questions || [];
    const warnings = buildEarlyWarningData(ta);
    const totalPlays = Number(an.total_plays || 0);
    const totalStu = rows.length;
    const avgXp = totalStu ? Math.round(rows.reduce((sum, r) => sum + Number(r.xp || 0), 0) / totalStu) : 0;

    return `
      <!-- Bộ lọc -->
      <div class="adm-card p-4 flex flex-wrap items-center gap-2.5 no-print">
        <span class="text-xs font-extrabold text-slate-700">🔎 Lọc thống kê:</span>
        <select id="stat-level" class="adm-input !w-auto">
          <option value="ALL">Tất cả 3 cấp học</option>
          <option value="tieuhoc" ${state.statLevel === 'tieuhoc' ? 'selected' : ''}>Tiểu học</option>
          <option value="thcs" ${state.statLevel === 'thcs' ? 'selected' : ''}>THCS</option>
          <option value="thpt" ${state.statLevel === 'thpt' ? 'selected' : ''}>THPT</option>
        </select>
        <select id="stat-class" class="adm-input !w-auto">
          <option value="ALL">Tất cả lớp</option>
          ${classes.map(c => `<option value="${esc(c)}" ${state.statClass === c ? 'selected' : ''}>Lớp ${esc(c)}</option>`).join('')}
        </select>
        <input id="res-search" type="search" value="${esc(state.resSearch)}" placeholder="Tìm biệt danh HS..." class="adm-input !w-44" />
        <div class="ml-auto flex flex-wrap gap-2">
          <button type="button" id="btn-school-report" class="adm-btn-soft !border-indigo-200 !bg-indigo-50 !text-indigo-800 hover:!bg-indigo-100">📄 Báo cáo Tổng hợp (PDF / Word)</button>
          <button type="button" id="btn-res-csv" class="adm-btn-primary">📥 Xuất Excel (CSV)</button>
        </div>
      </div>

      <!-- 4 KPI -->
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="adm-card p-5 border-t-4 border-t-blue-600">
          <div class="text-xs font-bold text-slate-500">Học sinh tham gia (Ẩn danh)</div>
          <div class="mt-1.5 text-3xl font-black text-blue-600">${totalStu}</div>
          <div class="text-[11px] text-slate-400">Không thu thập dữ liệu cá nhân thật</div>
        </div>
        <div class="adm-card p-5 border-t-4 border-t-purple-600">
          <div class="text-xs font-bold text-slate-500">Tổng lượt chơi ghi nhận</div>
          <div class="mt-1.5 text-3xl font-black text-purple-600">${totalPlays}</div>
          <div class="text-[11px] text-slate-400">Tính trên toàn bộ 5 vùng đất</div>
        </div>
        <div class="adm-card p-5 border-t-4 border-t-amber-500">
          <div class="text-xs font-bold text-slate-500">Điểm XP trung bình</div>
          <div class="mt-1.5 text-3xl font-black text-amber-600">${avgXp} XP</div>
          <div class="text-[11px] text-slate-400">Ngân hàng ${state.questions.length} tình huống</div>
        </div>
        <div class="adm-card p-5 border-t-4 border-t-emerald-500">
          <div class="text-xs font-bold text-slate-500">Phòng lớp QR đang mở</div>
          <div class="mt-1.5 text-3xl font-black text-emerald-600">${state.classes.filter(c => c.is_open !== false).length} / ${state.classes.length}</div>
          <div class="text-[11px] text-slate-400">Cập nhật trực tiếp từ MySQL</div>
        </div>
      </div>

      <!-- CẢNH BÁO SỚM KỸ NĂNG YẾU THEO THỜI GIAN THỰC (EARLY WARNING DASHBOARD) -->
      <div class="adm-card p-5 space-y-3.5 border-l-4 border-l-rose-500">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="adm-badge bg-rose-100 text-rose-700">EARLY WARNING · THỜI GIAN THỰC</span>
              <span class="text-[11px] font-bold text-slate-500">Ngưỡng cảnh báo: ≥ 40% sai (Cao) · 25–39% (Lưu ý)</span>
            </div>
            <h3 class="mt-1 text-sm font-black text-slate-900">🚨 Cảnh báo Sớm Kỹ năng Yếu &amp; Gợi ý Giáo án Ôn tập</h3>
          </div>
        </div>
        <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          ${warnings.map(w => {
            const boxCls = w.severity === 'high' ? 'border-rose-300 bg-rose-50/75'
              : w.severity === 'medium' ? 'border-amber-300 bg-amber-50/75'
              : w.severity === 'good' ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-slate-200 bg-slate-50/70';
            const pillCls = w.severity === 'high' ? 'bg-rose-600 text-white'
              : w.severity === 'medium' ? 'bg-amber-500 text-white'
              : w.severity === 'good' ? 'bg-emerald-600 text-white'
              : 'bg-slate-200 text-slate-600';
            const pillTxt = w.severity === 'high' ? `Nguy cơ cao · ${w.wrongPct}% sai`
              : w.severity === 'medium' ? `Cần lưu ý · ${w.wrongPct}% sai`
              : w.severity === 'good' ? `Đạt tốt · ${w.accuracyPct}% đúng`
              : 'Chưa có lượt trả lời';
            return `
              <div class="rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 ${boxCls}">
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between gap-1.5">
                    <span class="text-xs font-black text-slate-900">${w.short} · ${esc(w.label)}</span>
                  </div>
                  <span class="inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${pillCls}">${pillTxt}</span>
                  <p class="text-[11px] text-slate-700 leading-relaxed pt-0.5">${esc(w.advice)}</p>
                </div>
                <div class="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70 no-print">
                  <button type="button" data-ew-handbook class="rounded-lg bg-white border border-slate-200 px-2 py-1 text-[10.5px] font-extrabold text-indigo-700 hover:bg-indigo-50">📚 Giáo án</button>
                  <button type="button" data-ew-topic="${esc(w.slug)}" class="rounded-lg bg-white border border-slate-200 px-2 py-1 text-[10.5px] font-extrabold text-slate-700 hover:bg-slate-100">📝 Xem câu hỏi</button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 5 Mức xếp loại toàn hệ thống -->
      <div class="adm-card p-5 space-y-3">
        <h3 class="text-sm font-black text-slate-900">🏅 Phân bổ 5 Mức Xếp Loại Toàn Hệ Thống (Xuất sắc → Kém)</h3>
        <div class="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          ${[
            ['Xuất sắc', '≥ 90%', 'bg-amber-50 border-amber-300 text-amber-800', '🏆'],
            ['Giỏi', '80–89%', 'bg-emerald-50 border-emerald-300 text-emerald-800', '🥇'],
            ['Khá', '65–79%', 'bg-blue-50 border-blue-300 text-blue-800', '🥈'],
            ['Trung bình', '50–64%', 'bg-orange-50 border-orange-300 text-orange-800', '📘'],
            ['Kém', '< 50%', 'bg-rose-50 border-rose-300 text-rose-800', '🌱'],
            ['Chưa làm bài', '—', 'bg-slate-50 border-slate-200 text-slate-700', '⏳']
          ].map(([k, sub, cls, ic]) => `
            <div class="rounded-2xl border p-3.5 ${cls}">
              <div class="text-xs font-extrabold">${ic} ${k}</div>
              <div class="mt-1 text-2xl font-black">${rd[k] || 0}</div>
              <div class="text-[10px] opacity-80">${sub}</div>
            </div>`).join('')}
        </div>
      </div>

      <!-- 2 BIỂU ĐỒ TRỰC QUAN CHART.JS (CÓ NÚT TẢI ẢNH PNG CHO BÁO CÁO WORD) -->
      <div class="grid gap-5 lg:grid-cols-12">
        <div class="adm-card p-5 lg:col-span-7 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-slate-900">📊 Biểu đồ Cột: Tỷ lệ Đúng / Sai theo 5 Chủ đề (%)</h3>
              <p class="text-[11px] text-slate-500">Trực quan hóa điểm mạnh và lỗ hổng kiến thức của học sinh.</p>
            </div>
            <button type="button" id="btn-dl-chart-bar" class="adm-btn-soft !py-1 !px-2.5 text-[11px] no-print">📥 Tải ảnh PNG</button>
          </div>
          <div class="relative h-64 w-full"><canvas id="adm-chart-topics"></canvas></div>
        </div>

        <div class="adm-card p-5 lg:col-span-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-black text-slate-900">🍩 Biểu đồ Donut: 5 Mức Xếp Loại</h3>
              <p class="text-[11px] text-slate-500">Phân bổ Xuất sắc → Giỏi → Khá → Trung bình → Kém.</p>
            </div>
            <button type="button" id="btn-dl-chart-donut" class="adm-btn-soft !py-1 !px-2.5 text-[11px] no-print">📥 Tải ảnh PNG</button>
          </div>
          <div class="relative h-64 w-full"><canvas id="adm-chart-ratings"></canvas></div>
        </div>
      </div>

      <!-- Tỷ lệ Đúng / Sai & Hoàn thành theo 5 Chủ đề -->
      <div class="grid gap-5 lg:grid-cols-12">
        <div class="adm-card p-5 lg:col-span-7 space-y-4">
          <h3 class="text-sm font-black text-slate-900">📈 Tỷ lệ Đúng / Sai &amp; Hoàn thành theo 5 Chủ đề</h3>
          <div class="space-y-3.5">
            ${TOPICS.map(t => {
              const acc = ta[t.slug] || { correct: 0, wrong: 0, total: 0, accuracy_pct: 0 };
              const comp = tc[t.slug] || { completed_students: 0, total_students: totalStu, completion_pct: 0 };
              return `
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
                    <span>${t.icon} ${esc(t.label)}</span>
                    <span class="text-[11px] text-slate-500">Đúng: <strong class="text-emerald-600">${acc.correct}</strong> · Sai: <strong class="text-rose-600">${acc.wrong}</strong> (${acc.accuracy_pct}% đúng) · Xong: ${comp.completion_pct}%</span>
                  </div>
                  <div class="h-2.5 w-full rounded-full bg-rose-100 overflow-hidden">
                    <div class="h-full rounded-full bg-emerald-500 transition-all" style="width:${acc.accuracy_pct}%"></div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="adm-card p-5 lg:col-span-5 space-y-3">
          <h3 class="text-sm font-black text-amber-800">⚠️ Top 5 Tình huống Sai nhiều nhất</h3>
          ${topWrong.length ? `
            <div class="divide-y divide-slate-100 text-xs">
              ${topWrong.map((w, i) => `
                <div class="py-2.5 flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <span class="adm-badge bg-rose-100 text-rose-700 mr-1">#${i + 1}</span>
                    <span class="font-semibold text-slate-800">${esc(w.question_text)}</span>
                  </div>
                  <span class="shrink-0 font-black text-rose-600">${w.wrong_pct}% sai</span>
                </div>`).join('')}
            </div>` : '<p class="text-xs text-slate-400 text-center py-6">Chưa có dữ liệu trả lời sai.</p>'}
        </div>
      </div>

      <!-- Bảng kết quả từng HS -->
      <div class="adm-card overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 class="text-sm font-black text-slate-900">🧑‍🎓 Bảng kết quả chi tiết từng học sinh (<span id="res-count-lbl">${rows.length}</span>)</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[900px] text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-600">
              <tr>
                <th class="px-4 py-3">Biệt danh (Ẩn danh)</th>
                <th class="px-3 py-3">Cấp / Lớp</th>
                <th class="px-2 py-3 text-center">V1</th>
                <th class="px-2 py-3 text-center">V2</th>
                <th class="px-2 py-3 text-center">V3</th>
                <th class="px-2 py-3 text-center">V4</th>
                <th class="px-2 py-3 text-center">V5</th>
                <th class="px-3 py-3 text-center">Xếp loại</th>
                <th class="px-3 py-3 text-right">Tổng XP</th>
                <th class="px-3 py-3 text-right no-print">Thao tác</th>
              </tr>
            </thead>
            <tbody id="res-tbody" class="divide-y divide-slate-100">
              ${renderStudentRowsHtml(rows)}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderStudentRowsHtml(rows) {
    if (!rows.length) return '<tr><td colspan="10" class="py-8 text-center text-slate-400">Chưa có dữ liệu học sinh phù hợp.</td></tr>';
    return rows.map(s => {
      const sc = s.scores || {};
      const rCls = s.rating === 'Xuất sắc' ? 'bg-amber-100 text-amber-800'
        : s.rating === 'Giỏi' ? 'bg-emerald-100 text-emerald-800'
        : s.rating === 'Khá' ? 'bg-blue-100 text-blue-800'
        : s.rating === 'Trung bình' ? 'bg-orange-100 text-orange-800'
        : s.rating === 'Kém' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600';
      return `
        <tr>
          <td class="px-4 py-2.5 font-extrabold text-slate-900">${esc(s.nickname)}</td>
          <td class="px-3 py-2.5"><span class="adm-badge bg-indigo-50 text-indigo-700">${esc(LEVEL_MAP[s.school_level] || s.school_level)} · ${esc(s.class_name)}</span></td>
          <td class="px-2 py-2.5 text-center font-bold">${sc.password || 0}</td>
          <td class="px-2 py-2.5 text-center font-bold">${sc.scam || 0}</td>
          <td class="px-2 py-2.5 text-center font-bold">${sc.privacy || 0}</td>
          <td class="px-2 py-2.5 text-center font-bold">${sc.netiquette || 0}</td>
          <td class="px-2 py-2.5 text-center font-bold">${sc.copyright || 0}</td>
          <td class="px-3 py-2.5 text-center"><span class="adm-badge ${rCls}">${esc(s.rating || 'Chưa làm bài')}</span></td>
          <td class="px-3 py-2.5 text-right font-black text-blue-600">${s.xp || 0} XP</td>
          <td class="px-3 py-2.5 text-right whitespace-nowrap no-print">
            <button type="button" data-stu-detail="${s.id}" class="adm-btn-soft !py-1 !px-2 text-[11px]">Chi tiết</button>
            <button type="button" data-stu-del="${s.id}" data-stu-name="${esc(s.nickname)}" class="ml-1 rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">Xóa</button>
          </td>
        </tr>`;
    }).join('');
  }

  // =========================================================================
  // 3B. PHẢN HỒI, BÁO CÁO VI PHẠM & NHẬT KÝ QUẢN TRỊ (AUDIT LOG)
  // =========================================================================
  function renderFeedbackAndAuditSection() {
    const fbRows = state.feedbackList.filter(f => {
      if (state.fbType !== 'ALL' && f.type !== state.fbType) return false;
      if (state.fbStatus !== 'ALL' && f.status !== state.fbStatus) return false;
      return true;
    });
    const aq = state.auditSearch.trim().toLowerCase();
    const logs = state.auditLogs.filter(l => !aq || `${l.user} ${l.action} ${l.detail}`.toLowerCase().includes(aq));

    return `
      <div class="grid gap-5 lg:grid-cols-12">
        <!-- Báo cáo vi phạm & Góp ý -->
        <div class="adm-card p-5 lg:col-span-7 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-black text-slate-900">🚨 Báo cáo Vi phạm &amp; Góp ý (${fbRows.length})</h3>
            <div class="flex gap-1.5">
              <select id="fb-type" class="adm-input !w-auto !py-1 !text-xs">
                <option value="ALL">Tất cả loại</option>
                <option value="violation" ${state.fbType === 'violation' ? 'selected' : ''}>Báo cáo vi phạm</option>
                <option value="feedback" ${state.fbType === 'feedback' ? 'selected' : ''}>Góp ý</option>
                <option value="bug" ${state.fbType === 'bug' ? 'selected' : ''}>Báo lỗi kỹ thuật</option>
              </select>
              <select id="fb-status" class="adm-input !w-auto !py-1 !text-xs">
                <option value="ALL">Mọi trạng thái</option>
                <option value="new" ${state.fbStatus === 'new' ? 'selected' : ''}>Mới</option>
                <option value="in_progress" ${state.fbStatus === 'in_progress' ? 'selected' : ''}>Đang xử lý</option>
                <option value="resolved" ${state.fbStatus === 'resolved' ? 'selected' : ''}>Đã giải quyết</option>
              </select>
            </div>
          </div>

          <div class="space-y-3 max-h-[540px] overflow-y-auto">
            ${fbRows.length ? fbRows.map(f => {
              const tBadge = f.type === 'violation' ? 'bg-rose-100 text-rose-700' : f.type === 'bug' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700';
              const tLbl = f.type === 'violation' ? '🚨 Vi phạm' : f.type === 'bug' ? '🐞 Báo lỗi' : '💬 Góp ý';
              const sBadge = f.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : f.status === 'in_progress' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700';
              const sLbl = f.status === 'resolved' ? 'Đã giải quyết' : f.status === 'in_progress' ? 'Đang xử lý' : 'Mới';
              return `
                <div class="rounded-2xl border border-slate-200 p-3.5 space-y-2 text-xs">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <div class="flex flex-wrap gap-1.5">
                      <span class="adm-badge ${tBadge}">${tLbl}</span>
                      <span class="adm-badge ${sBadge}">${sLbl}</span>
                      <span class="font-bold text-slate-600">👤 ${esc(f.sender_alias)}</span>
                    </div>
                    <span class="text-[10px] text-slate-400">${new Date(f.created_at).toLocaleString('vi-VN')}</span>
                  </div>
                  ${f.target_ref ? `<div class="text-[11px] font-bold text-indigo-700">Mục liên quan: ${esc(f.target_ref)}</div>` : ''}
                  <p class="text-slate-800 leading-relaxed">${esc(f.content)}</p>
                  <div class="flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-100">
                    <input data-fb-note="${f.id}" value="${esc(f.admin_note || '')}" placeholder="Ghi chú xử lý của Admin..." class="adm-input flex-1 !py-1 !text-xs" />
                    <select data-fb-st="${f.id}" class="adm-input !w-auto !py-1 !text-xs">
                      <option value="new" ${f.status === 'new' ? 'selected' : ''}>Mới</option>
                      <option value="in_progress" ${f.status === 'in_progress' ? 'selected' : ''}>Đang xử lý</option>
                      <option value="resolved" ${f.status === 'resolved' ? 'selected' : ''}>Đã giải quyết</option>
                    </select>
                    <button type="button" data-fb-save="${f.id}" class="adm-btn-primary !py-1 !px-2.5 text-[11px]">Lưu</button>
                    <button type="button" data-fb-del="${f.id}" class="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">Xóa</button>
                  </div>
                </div>`;
            }).join('') : '<p class="py-8 text-center text-xs text-slate-400">Không có phản hồi hoặc báo cáo vi phạm nào.</p>'}
          </div>
        </div>

        <!-- Nhật ký Quản trị (Audit Log) -->
        <div class="adm-card p-5 lg:col-span-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-black text-slate-900">📜 Nhật ký Quản trị (Audit Log)</h3>
            <span class="text-[11px] font-bold text-slate-400"><span id="audit-count-lbl">${logs.length}</span> bản ghi</span>
          </div>
          <input id="audit-search" type="search" value="${esc(state.auditSearch)}" placeholder="Lọc nhật ký thao tác..." class="adm-input !py-1.5 !text-xs" />
          <div id="audit-list-wrap" class="max-h-[490px] overflow-y-auto divide-y divide-slate-100 text-xs">
            ${renderAuditLogsHtml(logs)}
          </div>
        </div>
      </div>

      <!-- Yêu cầu Tư vấn Giáo viên & Phụ huynh từ Táo Bot 3D -->
      <div class="adm-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-black text-slate-900">🤖 Yêu cầu Tư vấn &amp; Hỗ trợ từ Táo Bot 3D (${state.botRequests.length})</h3>
            <p class="text-xs text-slate-500">Tổng hợp yêu cầu liên hệ của giáo viên và phụ huynh gửi qua Chatbot Táo Bot 3D (không thu thập SĐT học sinh).</p>
          </div>
          <button type="button" id="btn-bot-req-csv" class="adm-btn-soft !py-1.5 !px-3 text-xs">📥 Xuất CSV tư vấn</button>
        </div>
        ${state.botRequests.length ? `
          <div class="grid gap-3 md:grid-cols-2">
            ${state.botRequests.map(reqItem => {
              const stCls = reqItem.status === 'resolved' ? 'bg-emerald-100 text-emerald-700'
                : reqItem.status === 'contacted' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700';
              const stTxt = reqItem.status === 'resolved' ? 'Đã xử lý'
                : reqItem.status === 'contacted' ? 'Đã liên hệ' : 'Mới';
              return `
                <div class="rounded-2xl border border-slate-200 p-3.5 space-y-2 text-xs">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="adm-badge ${stCls}">${stTxt}</span>
                      <span class="font-extrabold text-slate-900">${esc(reqItem.fullName)}</span>
                      <span class="font-mono text-[11px] font-bold text-blue-700">${esc(reqItem.phone)}</span>
                    </div>
                    <span class="text-[10px] text-slate-400">${reqItem.createdAt ? new Date(reqItem.createdAt).toLocaleString('vi-VN') : ''}</span>
                  </div>
                  <p class="text-slate-700 leading-relaxed">${esc(reqItem.content)}</p>
                  <div class="flex items-center justify-end gap-2 pt-1.5 border-t border-slate-100">
                    <select data-bot-req-st="${reqItem.id}" class="adm-input !w-auto !py-1 !text-xs">
                      <option value="new" ${reqItem.status === 'new' ? 'selected' : ''}>Mới</option>
                      <option value="contacted" ${reqItem.status === 'contacted' ? 'selected' : ''}>Đã liên hệ</option>
                      <option value="resolved" ${reqItem.status === 'resolved' ? 'selected' : ''}>Đã xử lý</option>
                    </select>
                    <button type="button" data-bot-req-save="${reqItem.id}" class="adm-btn-primary !py-1 !px-2.5 text-[11px]">Cập nhật</button>
                  </div>
                </div>`;
            }).join('')}
          </div>` : '<p class="py-6 text-center text-xs text-slate-400">Chưa có yêu cầu tư vấn nào từ Táo Bot 3D.</p>'}
      </div>`;
  }

  function renderAuditLogsHtml(logs) {
    if (!logs.length) return '<p class="py-8 text-center text-slate-400">Chưa có nhật ký nào phù hợp.</p>';
    return logs.map(log => `
      <div class="py-2.5 flex items-start justify-between gap-2">
        <div>
          <span class="font-extrabold text-indigo-600">@${esc(log.user)}</span>
          <span class="mx-1 text-slate-400">·</span>
          <span class="font-bold text-slate-900">${esc(log.action)}</span>
          ${log.detail ? `<div class="text-[11px] text-slate-500 mt-0.5">${esc(log.detail)}</div>` : ''}
        </div>
        <span class="shrink-0 text-[10px] text-slate-400">${esc(log.time)}</span>
      </div>`).join('');
  }

  // ---------- MODALS (REUSABLE) ----------
  function drawQrToCanvas(canvas, text, size = 220) {
    if (!canvas || typeof window.qrcode !== 'function') return;
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const ctx = canvas.getContext('2d');
    canvas.width = size; canvas.height = size;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
    const cell = size / (count + 4);
    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(Math.round((c + 2) * cell), Math.round((r + 2) * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }

  function openQuestionModal(existing = null) {
    const q = existing || {
      topic_slug: 'password', school_level: 'thcs', difficulty: 'Biết',
      question_text: '', option_a: '', option_b: '', option_c: '', option_d: '',
      correct_index: 0, explanation: '', hint: ''
    };
    const html = `
      <form id="adm-q-form" class="space-y-3 text-xs">
        <div class="grid gap-3 sm:grid-cols-3">
          <div><label class="font-bold block mb-1">Chủ đề</label>
            <select id="qf-topic" class="adm-input">${TOPICS.map(t => `<option value="${t.slug}" ${q.topic_slug === t.slug ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select>
          </div>
          <div><label class="font-bold block mb-1">Cấp học</label>
            <select id="qf-level" class="adm-input">
              <option value="tieuhoc" ${q.school_level === 'tieuhoc' ? 'selected' : ''}>Tiểu học</option>
              <option value="thcs" ${q.school_level === 'thcs' ? 'selected' : ''}>THCS</option>
              <option value="thpt" ${q.school_level === 'thpt' ? 'selected' : ''}>THPT</option>
            </select>
          </div>
          <div><label class="font-bold block mb-1">Mức độ</label>
            <select id="qf-diff" class="adm-input">
              <option value="Biết" ${q.difficulty === 'Biết' ? 'selected' : ''}>Biết</option>
              <option value="Hiểu" ${q.difficulty === 'Hiểu' ? 'selected' : ''}>Hiểu</option>
              <option value="Vận dụng" ${q.difficulty === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
            </select>
          </div>
        </div>
        <div><label class="font-bold block mb-1">Nội dung tình huống *</label><textarea id="qf-text" rows="3" class="adm-input" required>${esc(q.question_text)}</textarea></div>
        <div class="grid gap-2 sm:grid-cols-2">
          <div><label class="font-bold block mb-1">Phương án A *</label><input id="qf-a" class="adm-input" value="${esc(q.option_a)}" required /></div>
          <div><label class="font-bold block mb-1">Phương án B *</label><input id="qf-b" class="adm-input" value="${esc(q.option_b)}" required /></div>
          <div><label class="font-bold block mb-1">Phương án C *</label><input id="qf-c" class="adm-input" value="${esc(q.option_c)}" required /></div>
          <div><label class="font-bold block mb-1">Phương án D</label><input id="qf-d" class="adm-input" value="${esc(q.option_d)}" /></div>
        </div>
        <div class="grid gap-2 sm:grid-cols-3">
          <div><label class="font-bold block mb-1">Đáp án đúng</label>
            <select id="qf-correct" class="adm-input">
              <option value="0" ${Number(q.correct_index) === 0 ? 'selected' : ''}>A</option>
              <option value="1" ${Number(q.correct_index) === 1 ? 'selected' : ''}>B</option>
              <option value="2" ${Number(q.correct_index) === 2 ? 'selected' : ''}>C</option>
              <option value="3" ${Number(q.correct_index) === 3 ? 'selected' : ''}>D</option>
            </select>
          </div>
          <div class="sm:col-span-2"><label class="font-bold block mb-1">Gợi ý</label><input id="qf-hint" class="adm-input" value="${esc(q.hint)}" /></div>
        </div>
        <div><label class="font-bold block mb-1">Giải thích đáp án *</label><textarea id="qf-explain" rows="2" class="adm-input" required>${esc(q.explanation)}</textarea></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="document.getElementById('adm-modal-close').click()" class="adm-btn-soft">Hủy</button>
          <button type="submit" class="adm-btn-primary">${existing ? 'Lưu thay đổi' : 'Thêm tình huống'}</button>
        </div>
      </form>`;
    openModal(existing ? `Sửa tình huống #${existing.id}` : 'Thêm tình huống mới', html, 'max-w-2xl');
    $('#adm-q-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {
        topic_slug: $('#qf-topic').value, school_level: $('#qf-level').value, difficulty: $('#qf-diff').value,
        question_text: $('#qf-text').value.trim(), option_a: $('#qf-a').value.trim(), option_b: $('#qf-b').value.trim(),
        option_c: $('#qf-c').value.trim(), option_d: $('#qf-d').value.trim(),
        correct_index: Number($('#qf-correct').value), explanation: $('#qf-explain').value.trim(), hint: $('#qf-hint').value.trim()
      };
      const r = existing
        ? await api(`/api/questions/${existing.id}`, { method: 'PUT', body: JSON.stringify(body) })
        : await api('/api/questions', { method: 'POST', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi lưu câu hỏi.', 'error');
      closeModal(); toast(existing ? 'Đã cập nhật tình huống!' : 'Đã thêm tình huống mới!');
      await loadAllData(); renderSection();
    });
  }

  function openEditTopicModal(slug) {
    const t = state.topics.find(x => x.slug === slug) || topicMeta(slug);
    openModal(`Sửa Chủ đề: ${t.land_name || t.land}`, `
      <form id="adm-topic-form" class="space-y-3 text-xs">
        <div><label class="font-bold block mb-1">Tên vùng đất *</label><input id="tf-land" class="adm-input" value="${esc(t.land_name || t.land)}" required /></div>
        <div><label class="font-bold block mb-1">Tên chủ đề *</label><input id="tf-title" class="adm-input" value="${esc(t.title || t.label)}" required /></div>
        <div><label class="font-bold block mb-1">Mô tả</label><textarea id="tf-desc" rows="3" class="adm-input">${esc(t.description || '')}</textarea></div>
        <div class="flex justify-end gap-2"><button type="submit" class="adm-btn-primary">Lưu chủ đề</button></div>
      </form>`, 'max-w-lg');
    $('#adm-topic-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await api(`/api/topics/${slug}`, { method: 'PUT', body: JSON.stringify({ land_name: $('#tf-land').value.trim(), title: $('#tf-title').value.trim(), description: $('#tf-desc').value.trim() }) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi lưu chủ đề.', 'error');
      closeModal(); toast('Đã cập nhật chủ đề!'); await loadAllData(); renderSection();
    });
  }

  function openImportQuestionsModal() {
    state.importPreview = [];
    openModal('Nhập tình huống từ Excel / CSV', `
      <div class="space-y-3 text-xs">
        <div class="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-indigo-900">Các cột: <code>Câu hỏi | A | B | C | D | Đáp án (A/B/C/D) | Giải thích | Gợi ý</code></div>
        <div class="grid gap-2 sm:grid-cols-3">
          <select id="imp-t" class="adm-input">${TOPICS.map(t => `<option value="${t.slug}">${t.icon} ${esc(t.label)}</option>`).join('')}</select>
          <select id="imp-l" class="adm-input"><option value="tieuhoc">Tiểu học</option><option value="thcs" selected>THCS</option><option value="thpt">THPT</option></select>
          <select id="imp-d" class="adm-input"><option value="Biết">Biết</option><option value="Hiểu">Hiểu</option><option value="Vận dụng">Vận dụng</option></select>
        </div>
        <input id="imp-file" type="file" accept=".xlsx,.xls,.csv" class="adm-input" />
        <div id="imp-status" class="font-bold text-slate-600"></div>
        <div id="imp-actions" class="hidden flex justify-end"><button type="button" id="imp-commit" class="adm-btn-primary">✅ Nhập vào MySQL</button></div>
      </div>`, 'max-w-xl');
    $('#imp-file')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f || !window.XLSX) return;
      const wb = window.XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
      const parsed = [];
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i] || [];
        const text = String(r[0] || '').trim(), a = String(r[1] || '').trim(), b = String(r[2] || '').trim(), c = String(r[3] || '').trim(), d = String(r[4] || '').trim();
        const ans = String(r[5] || 'A').trim().toUpperCase();
        if (text.length >= 5 && a && b && c) {
          parsed.push({ question_text: text, option_a: a, option_b: b, option_c: c, option_d: d, correct_index: Math.max(0, ['A', 'B', 'C', 'D'].indexOf(ans[0] || 'A')), explanation: String(r[6] || 'Đáp án đúng theo quy tắc an toàn số.').trim(), hint: String(r[7] || '').trim() });
        }
      }
      state.importPreview = parsed;
      $('#imp-status').textContent = parsed.length ? `✅ Đã đọc ${parsed.length} câu hợp lệ.` : '⚠️ Không đọc được câu nào.';
      $('#imp-actions').classList.toggle('hidden', !parsed.length);
    });
    $('#imp-commit')?.addEventListener('click', async () => {
      let ok = 0;
      for (const item of state.importPreview) {
        const r = await api('/api/questions', { method: 'POST', body: JSON.stringify({ ...item, topic_slug: $('#imp-t').value, school_level: $('#imp-l').value, difficulty: $('#imp-d').value }) });
        if (r.ok) ok++;
      }
      closeModal(); toast(`Đã nhập ${ok}/${state.importPreview.length} câu hỏi!`); await loadAllData(); renderSection();
    });
  }

  function openMaterialModal(existing = null) {
    const m = existing || {
      title: '', type: 'giaon', school_level: 'ALL', topic_slug: 'ALL',
      url: '', description: '', visible_to_students: true
    };
    const isEdit = Boolean(existing && existing.id);
    openModal(isEdit ? `Chỉnh sửa Học liệu #${existing.id}` : 'Thêm Học liệu Số mới', `
      <form id="adm-mat-form" class="space-y-3 text-xs">
        <div><label class="font-bold block mb-1">Tiêu đề học liệu *</label><input id="mf-title" class="adm-input" value="${esc(m.title)}" required /></div>
        <div class="grid gap-2 sm:grid-cols-3">
          <div>
            <label class="font-bold block mb-1">Loại học liệu</label>
            <select id="mf-type" class="adm-input">${Object.entries(MAT_TYPES).map(([k, v]) => `<option value="${k}" ${m.type === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
          </div>
          <div>
            <label class="font-bold block mb-1">Cấp học áp dụng</label>
            <select id="mf-lvl" class="adm-input">
              <option value="ALL" ${!['tieuhoc','thcs','thpt'].includes(m.school_level) ? 'selected' : ''}>Tài liệu liên cấp (Cả 3 cấp)</option>
              <option value="tieuhoc" ${m.school_level === 'tieuhoc' ? 'selected' : ''}>Tiểu học (Lớp 1–5)</option>
              <option value="thcs" ${m.school_level === 'thcs' ? 'selected' : ''}>THCS (Lớp 6–9)</option>
              <option value="thpt" ${m.school_level === 'thpt' ? 'selected' : ''}>THPT (Lớp 10–12)</option>
            </select>
          </div>
          <div>
            <label class="font-bold block mb-1">Chủ đề</label>
            <select id="mf-topic" class="adm-input">
              <option value="ALL" ${!m.topic_slug || m.topic_slug === 'ALL' ? 'selected' : ''}>Cả 5 chủ đề</option>
              ${TOPICS.map(t => `<option value="${t.slug}" ${m.topic_slug === t.slug ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div><label class="font-bold block mb-1">Đường dẫn (URL / Google Drive / YouTube / PDF) *</label><input id="mf-url" class="adm-input" value="${esc(m.url)}" placeholder="https://... hoặc docs/..." required /></div>
        <div><label class="font-bold block mb-1">Mô tả ngắn</label><textarea id="mf-desc" rows="2" class="adm-input">${esc(m.description || '')}</textarea></div>
        <label class="inline-flex items-center gap-2 font-bold"><input id="mf-vis" type="checkbox" ${m.visible_to_students !== false ? 'checked' : ''} /> Hiển thị cho Học sinh ở Thư viện học liệu số</label>
        <div class="flex justify-end gap-2 pt-1">
          <button type="button" onclick="document.getElementById('adm-modal-close').click()" class="adm-btn-soft">Hủy</button>
          <button type="submit" class="adm-btn-primary">${isEdit ? 'Lưu thay đổi' : 'Thêm học liệu'}</button>
        </div>
      </form>`, 'max-w-xl');
    $('#adm-mat-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        title: $('#mf-title').value.trim(),
        type: $('#mf-type').value,
        school_level: $('#mf-lvl').value,
        topic_slug: $('#mf-topic').value,
        url: $('#mf-url').value.trim(),
        description: $('#mf-desc').value.trim(),
        visible_to_students: $('#mf-vis').checked
      };
      const r = isEdit
        ? await api(`/api/materials/${existing.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await api('/api/materials', { method: 'POST', body: JSON.stringify(payload) });
      if (!r.ok) return toast(r.data?.error || (isEdit ? 'Lỗi cập nhật học liệu.' : 'Lỗi thêm học liệu.'), 'error');
      closeModal();
      toast(isEdit ? 'Đã cập nhật học liệu thành công!' : 'Đã thêm học liệu mới!');
      await loadAllData();
      renderSection();
    });
  }

  function openUserModal(existing = null) {
    const u = existing || { username: '', full_name: '', role: 'teacher', provider: 'local', status: 'active', school_name: '' };
    openModal(existing ? `Chỉnh sửa: @${existing.username}` : 'Tạo tài khoản Giáo viên / Admin', `
      <form id="adm-user-form" class="space-y-3 text-xs">
        <div class="grid gap-3 sm:grid-cols-2">
          <div><label class="font-bold block mb-1">Tên đăng nhập / Email Google *</label><input id="uf-user" class="adm-input" value="${esc(u.username)}" ${existing ? 'disabled' : 'required'} /></div>
          <div><label class="font-bold block mb-1">Họ tên hiển thị *</label><input id="uf-name" class="adm-input" value="${esc(u.full_name)}" required /></div>
          <div><label class="font-bold block mb-1">Vai trò</label>
            <select id="uf-role" class="adm-input"><option value="teacher" ${u.role === 'teacher' ? 'selected' : ''}>Giáo viên</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option></select>
          </div>
          <div><label class="font-bold block mb-1">Loại tài khoản</label>
            <select id="uf-prov" class="adm-input"><option value="local" ${u.provider === 'local' ? 'selected' : ''}>Tài khoản thường</option><option value="google" ${u.provider === 'google' ? 'selected' : ''}>Tài khoản Google</option></select>
          </div>
          <div><label class="font-bold block mb-1">Trạng thái</label>
            <select id="uf-st" class="adm-input"><option value="active" ${u.status === 'active' ? 'selected' : ''}>Hoạt động</option><option value="pending" ${u.status === 'pending' ? 'selected' : ''}>Chờ duyệt</option><option value="locked" ${u.status === 'locked' ? 'selected' : ''}>Khóa</option></select>
          </div>
          <div><label class="font-bold block mb-1">Đơn vị / Trường</label><input id="uf-school" class="adm-input" value="${esc(u.school_name || '')}" /></div>
        </div>
        <div><label class="font-bold block mb-1">${existing ? 'Đặt mật khẩu mới (bỏ trống nếu giữ nguyên)' : 'Mật khẩu (tối thiểu 6 ký tự; bỏ trống nếu chọn Google)'}</label><input id="uf-pass" type="password" class="adm-input" /></div>
        <div class="flex justify-end"><button type="submit" class="adm-btn-primary">Lưu tài khoản</button></div>
      </form>`, 'max-w-xl');
    $('#adm-user-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { username: $('#uf-user').value.trim(), full_name: $('#uf-name').value.trim(), role: $('#uf-role').value, provider: $('#uf-prov').value, status: $('#uf-st').value, school_name: $('#uf-school').value.trim(), password: $('#uf-pass').value };
      const r = existing ? await api(`/api/admin/users/${existing.id}`, { method: 'PUT', body: JSON.stringify(body) }) : await api('/api/admin/users', { method: 'POST', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi lưu tài khoản.', 'error');
      closeModal(); toast('Đã lưu tài khoản!'); await loadAllData(); renderSection();
    });
  }

  function openCreateClassModal() {
    openModal('Tạo lớp học & Phòng QR mới', `
      <form id="adm-class-form" class="space-y-3 text-xs">
        <div class="grid gap-3 sm:grid-cols-2">
          <div><label class="font-bold block mb-1">Tên lớp *</label><input id="cf-name" class="adm-input" placeholder="VD: 8A1" required /></div>
          <div><label class="font-bold block mb-1">Cấp học</label><select id="cf-level" class="adm-input"><option value="tieuhoc">Tiểu học</option><option value="thcs" selected>THCS</option><option value="thpt">THPT</option></select></div>
          <div><label class="font-bold block mb-1">Trường</label><input id="cf-school" class="adm-input" value="Trường học Tỉnh Táo Online" /></div>
          <div><label class="font-bold block mb-1">Giáo viên</label><input id="cf-teacher" class="adm-input" value="${esc(state.user.full_name || state.user.username)}" /></div>
          <div><label class="font-bold block mb-1">Sĩ số</label><input id="cf-count" type="number" value="40" class="adm-input" /></div>
          <div><label class="font-bold block mb-1">Số câu</label><input id="cf-qcount" type="number" value="20" class="adm-input" /></div>
        </div>
        <div class="flex justify-end"><button type="submit" class="adm-btn-primary">Tạo lớp &amp; Mã QR</button></div>
      </form>`, 'max-w-lg');
    $('#adm-class-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await api('/api/classes', { method: 'POST', body: JSON.stringify({ class_name: $('#cf-name').value.trim(), school_level: $('#cf-level').value, school_name: $('#cf-school').value.trim(), teacher_alias: $('#cf-teacher').value.trim(), student_count: Number($('#cf-count').value) || 40, question_count: Number($('#cf-qcount').value) || 20 }) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi tạo lớp.', 'error');
      closeModal(); toast(`Đã tạo lớp ${r.data.class_name} (${r.data.invite_code})`); await loadAllData(); renderSection();
    });
  }

  function openQrModal(cls) {
    const joinUrl = `${window.location.origin}/?room=${encodeURIComponent(cls.invite_code)}`;
    openModal(`Mã QR Phòng học — Lớp ${cls.class_name}`, `
      <div class="text-center space-y-4">
        <div class="rounded-3xl adm-gradient p-6 text-white space-y-3">
          <div class="font-mono text-4xl font-black tracking-widest">${esc(cls.invite_code)}</div>
          <div class="inline-block rounded-2xl bg-white p-3"><canvas id="adm-qr-canvas" width="220" height="220"></canvas></div>
          <div class="text-xs font-bold">Lớp ${esc(cls.class_name)} · ${esc(cls.school_name)}</div>
        </div>
        <div class="flex gap-2">
          <input class="adm-input font-mono text-xs" value="${esc(joinUrl)}" readonly />
          <button type="button" id="adm-copy-qr" class="adm-btn-primary shrink-0">📋 Sao chép</button>
        </div>
      </div>`, 'max-w-md');
    drawQrToCanvas($('#adm-qr-canvas'), joinUrl, 220);
    $('#adm-copy-qr')?.addEventListener('click', () => { navigator.clipboard?.writeText(joinUrl); toast('Đã sao chép đường dẫn phòng!'); });
  }

  function openCodesModal(cls) {
    const codes = Array.isArray(cls.student_codes) ? [...cls.student_codes] : [];
    const render = () => {
      const box = $('#adm-codes-grid');
      if (box) box.innerHTML = codes.length ? codes.map((c, i) => `<div class="rounded-xl border border-slate-200 px-3 py-1.5 flex justify-between text-xs"><strong class="font-mono text-indigo-700">${esc(c)}</strong><span class="text-slate-400">#${i + 1}</span></div>`).join('') : '<div class="col-span-3 py-6 text-center text-xs text-slate-400">Chưa có mã ẩn danh.</div>';
    };
    openModal(`Mã học sinh ẩn danh — Lớp ${cls.class_name}`, `
      <div class="space-y-3 text-xs">
        <div class="flex gap-2">
          <input id="adm-gen-count" type="number" min="1" max="100" value="${cls.student_count || 35}" class="adm-input !w-24" />
          <button type="button" id="adm-btn-gen-codes" class="adm-btn-primary">🎲 Sinh mã &amp; Lưu MySQL</button>
          <button type="button" onclick="window.print()" class="adm-btn-soft">🖨️ In</button>
        </div>
        <div id="adm-codes-grid" class="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto"></div>
      </div>`, 'max-w-xl');
    render();
    $('#adm-btn-gen-codes')?.addEventListener('click', async () => {
      const n = Math.min(100, Math.max(1, Number($('#adm-gen-count').value) || 30));
      const nouns = ['Cáo', 'Mèo', 'Thỏ', 'Rồng', 'Sóc', 'Cú', 'Hạc', 'Sói', 'Ong', 'Koi'];
      const cleanCls = String(cls.class_name || 'LP').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      codes.length = 0;
      for (let i = 1; i <= n; i++) codes.push(`${nouns[(i - 1) % nouns.length]}${cleanCls}_${String(i).padStart(2, '0')}`);
      const r = await api(`/api/classes/${cls.id}/codes`, { method: 'PUT', body: JSON.stringify({ student_codes: codes }) });
      if (r.ok) { cls.student_codes = [...codes]; render(); toast(`Đã lưu ${codes.length} mã ẩn danh!`); }
    });
  }

  async function openStudentDetail(studentId) {
    const r = await api(`/api/teacher/students/${studentId}/detail`);
    if (!r.ok) return toast(r.data?.error || 'Lỗi tải chi tiết.', 'error');
    const { student, progress, answers } = r.data;
    openModal(`Hồ sơ học tập ẩn danh: ${student.nickname}`, `
      <div class="space-y-4 text-xs">
        <div class="rounded-2xl bg-indigo-50 p-4 flex justify-between items-center text-slate-900">
          <div><div class="text-base font-black">${esc(student.nickname)}</div><div>Lớp ${esc(student.class_name)} · ${esc(LEVEL_MAP[student.school_level] || student.school_level)}</div></div>
          <div class="text-right"><div class="text-lg font-black text-blue-700">${student.xp || 0} XP</div><div>${student.coins || 0} Xu</div></div>
        </div>
        <div class="grid gap-2 sm:grid-cols-5">
          ${TOPICS.map(t => {
            const p = (progress || []).find(x => x.topic_slug === t.slug);
            return `<div class="rounded-xl border border-slate-200 p-2.5 text-center"><div>${t.icon}</div><div class="font-extrabold">${t.short}</div><div class="font-black text-blue-600">${p ? p.best_score : 0}đ</div><div class="text-[10px] text-slate-500">${p ? `${p.correct_count}/${p.total_questions}` : 'Chưa làm'}</div></div>`;
          }).join('')}
        </div>
        <div class="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
          ${(answers || []).length ? answers.map(a => `<div class="p-2 flex justify-between gap-2"><span><strong class="${a.is_correct ? 'text-emerald-600' : 'text-rose-600'}">${a.is_correct ? '✓' : '✕'}</strong> ${esc(a.question_text || '#' + a.question_id)}</span><span class="text-[10px] text-slate-400 shrink-0">${new Date(a.created_at).toLocaleString('vi-VN')}</span></div>`).join('') : '<div class="p-4 text-center text-slate-400">Chưa có lịch sử trả lời.</div>'}
        </div>
      </div>`, 'max-w-2xl');
  }

  // ---------- RENDER & BIND ----------
  function renderSection() {
    const root = $('#adm-content');
    if (!root) return;
    if (state.section === 'questions') root.innerHTML = renderQuestionsSection();
    else if (state.section === 'handbook') root.innerHTML = renderHandbookSection();
    else if (state.section === 'community') root.innerHTML = renderCommunitySection();
    else if (state.section === 'library') root.innerHTML = renderLibrarySection();
    else if (state.section === 'users') root.innerHTML = renderUsersSection();
    else if (state.section === 'classes') root.innerHTML = renderClassesAndProfileSection();
    else if (state.section === 'stats') root.innerHTML = renderStatsSection();
    else if (state.section === 'feedback') root.innerHTML = renderFeedbackAndAuditSection();
    bindSectionEvents();
  }

  function bindSectionEvents() {
    // Questions & Topics
    $$('[data-umode]').forEach(btn => btn.addEventListener('click', async () => {
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify({ unlock_mode: btn.dataset.umode }) });
      if (r.ok) { state.unlockMode = btn.dataset.umode; toast('Đã lưu chế độ mở bản đồ!'); renderSection(); }
    }));
    $$('[data-tc-toggle]').forEach(btn => btn.addEventListener('click', async () => {
      const slug = btn.dataset.tcToggle, cur = state.topicControls[slug] || { locked: false, deadline: '' };
      const r = await api(`/api/topic-controls/${slug}`, { method: 'PUT', body: JSON.stringify({ locked: !cur.locked, deadline: cur.deadline || '' }) });
      if (r.ok) { state.topicControls[slug] = { locked: r.data.locked, deadline: r.data.deadline }; toast(r.data.locked ? 'Đã khóa chủ đề.' : 'Đã mở chủ đề.'); renderSection(); }
    }));
    $$('[data-tc-date]').forEach(inp => inp.addEventListener('change', async () => {
      const slug = inp.dataset.tcDate, cur = state.topicControls[slug] || { locked: false, deadline: '' };
      const r = await api(`/api/topic-controls/${slug}`, { method: 'PUT', body: JSON.stringify({ locked: Boolean(cur.locked), deadline: inp.value }) });
      if (r.ok) { state.topicControls[slug] = { locked: r.data.locked, deadline: r.data.deadline }; toast('Đã lưu hạn hoàn thành!'); }
    }));
    $$('[data-edit-topic]').forEach(btn => btn.addEventListener('click', () => openEditTopicModal(btn.dataset.editTopic)));
    $('#btn-add-q')?.addEventListener('click', () => openQuestionModal(null));
    $('#btn-import-q')?.addEventListener('click', openImportQuestionsModal);
    $('#btn-export-q')?.addEventListener('click', exportQuestionsCsv);
    function bindQuestionListEvents() {
      $$('[data-q-edit]').forEach(btn => btn.addEventListener('click', () => { const q = state.questions.find(x => String(x.id) === btn.dataset.qEdit); if (q) openQuestionModal(q); }));
      $$('[data-q-del]').forEach(btn => btn.addEventListener('click', async () => {
        if (!(await admConfirm('Xóa tình huống?', `Bạn có chắc muốn xóa vĩnh viễn tình huống #${btn.dataset.qDel}?`))) return;
        const r = await api(`/api/questions/${btn.dataset.qDel}`, { method: 'DELETE' });
        if (r.ok) { toast('Đã xóa tình huống!'); await loadAllData(); renderSection(); }
      }));
    }
    $('#q-search')?.addEventListener('input', (e) => {
      state.qSearch = e.target.value;
      const list = getFilteredQuestions();
      const wrap = $('#q-list-wrap');
      if (wrap) wrap.innerHTML = renderQuestionListHtml(list);
      const cntEl = $('#q-export-count');
      if (cntEl) cntEl.textContent = String(list.length);
      bindQuestionListEvents();
    });
    $('#q-topic')?.addEventListener('change', (e) => { state.qTopic = e.target.value; renderSection(); });
    $('#q-level')?.addEventListener('change', (e) => { state.qLevel = e.target.value; renderSection(); });
    $('#q-diff')?.addEventListener('change', (e) => { state.qDiff = e.target.value; renderSection(); });
    bindQuestionListEvents();

    // Handbook & Footer & Materials
    $('#hb-config-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { handbook_url: $('#hb-url').value.trim(), handbook_note: $('#hb-note').value.trim(), lesson_plan_url: $('#hb-lesson').value.trim() };
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Chỉ Admin được lưu cấu hình này.', 'error');
      Object.assign(state.settings, body); toast('Đã lưu cập nhật Cẩm nang & Giáo án!');
    });
    $('#footer-config-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { site_author: $('#fc-author').value.trim(), site_email: $('#fc-email').value.trim(), site_phone: $('#fc-phone').value.trim(), site_hotline: $('#fc-hotline').value.trim(), site_org: $('#fc-org').value.trim() };
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Chỉ Admin được lưu thông tin chân trang.', 'error');
      Object.assign(state.settings, body); toast('Đã cập nhật thông tin chân trang đồng bộ sang Trang Học sinh!');
    });
    $('#btn-new-mat')?.addEventListener('click', () => openMaterialModal(null));
    $$('[data-adm-mat-lvl]').forEach(btn => btn.addEventListener('click', () => { state.matLvl = btn.dataset.admMatLvl; renderSection(); }));
    $$('[data-adm-mat-type]').forEach(btn => btn.addEventListener('click', () => { state.matType = btn.dataset.admMatType; renderSection(); }));
    $$('[data-edit-mat]').forEach(btn => btn.addEventListener('click', () => {
      const mat = state.materials.find(x => String(x.id) === btn.dataset.editMat);
      if (mat) openMaterialModal(mat);
    }));
    $$('[data-del-mat]').forEach(btn => btn.addEventListener('click', async () => {
      if (!(await admConfirm('Xóa học liệu?', 'Học liệu này sẽ bị gỡ khỏi Thư viện học liệu số.'))) return;
      const r = await api(`/api/materials/${btn.dataset.delMat}`, { method: 'DELETE' });
      if (r.ok) { toast('Đã xóa học liệu.'); await loadAllData(); renderSection(); }
    }));

    // Community moderation
    $('#kw-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = $('#kw-input').value.trim();
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify({ banned_keywords: val }) });
      if (!r.ok) return toast(r.data?.error || 'Chỉ Admin được sửa bộ lọc từ khóa.', 'error');
      state.settings.banned_keywords = val; toast('Đã lưu bộ lọc từ khóa cấm!'); renderSection();
    });
    $('#com-source')?.addEventListener('change', (e) => { state.comSource = e.target.value; renderSection(); });
    $('#com-status')?.addEventListener('change', (e) => { state.comStatus = e.target.value; renderSection(); });
    $$('[data-post-act]').forEach(btn => btn.addEventListener('click', async () => {
      const r = await api(`/api/admin/community/posts/${btn.dataset.postAct}`, { method: 'PATCH', body: JSON.stringify({ status: btn.dataset.postSt }) });
      if (r.ok) { toast(btn.dataset.postSt === 'approved' ? 'Đã duyệt hiển thị bài đăng!' : 'Đã ẩn bài đăng.'); await loadAllData(); renderSection(); }
    }));
    $$('[data-post-del]').forEach(btn => btn.addEventListener('click', async () => {
      if (!(await admConfirm('Xóa vĩnh viễn bài đăng?', 'Bài đăng cộng đồng này sẽ không thể khôi phục sau khi xóa.'))) return;
      const r = await api(`/api/admin/community/posts/${btn.dataset.postDel}`, { method: 'DELETE' });
      if (r.ok) { toast('Đã xóa bài đăng.'); await loadAllData(); renderSection(); }
    }));

    // Library & 5-tier Certificates
    $('#btn-save-media')?.addEventListener('click', async () => {
      const media = getMediaLibrary();
      $$('[data-media-reg]').forEach(inp => { const i = Number(inp.dataset.mediaReg); if (media.regions[i]) media.regions[i].image = inp.value.trim(); });
      $$('[data-media-av]').forEach(inp => { const i = Number(inp.dataset.mediaAv); if (media.avatars[i]) media.avatars[i].image = inp.value.trim(); });
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify({ media_library_json: media }) });
      if (!r.ok) return toast(r.data?.error || 'Chỉ Admin được lưu thư viện.', 'error');
      state.settings.media_library_json = JSON.stringify(media); toast('Đã lưu Thư viện ảnh 5 vùng & Avatar 3D!'); renderSection();
    });
    $$('[data-cert-pick]').forEach(card => card.addEventListener('click', (e) => {
      if (e.target.tagName === 'INPUT') return;
      state.certPreviewIdx = Number(card.dataset.certPick); renderSection();
    }));
    $('#btn-save-certs')?.addEventListener('click', async () => {
      const certs = getCertTemplates();
      certs.forEach((c, i) => {
        c.minPct = Number($(`[data-cert-min="${i}"]`)?.value ?? c.minPct);
        c.title = $(`[data-cert-title="${i}"]`)?.value.trim() || c.title;
        c.note = $(`[data-cert-note="${i}"]`)?.value.trim() || c.note;
      });
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify({ certificate_templates_json: certs }) });
      if (!r.ok) return toast(r.data?.error || 'Chỉ Admin được lưu mẫu Giấy khen.', 'error');
      state.settings.certificate_templates_json = JSON.stringify(certs); toast('Đã lưu 5 mẫu Giấy khen (Xuất sắc → Kém)!'); renderSection();
    });

    // Users
    $('#btn-new-user')?.addEventListener('click', () => openUserModal(null));
    $$('[data-u-edit]').forEach(btn => btn.addEventListener('click', () => { const u = state.users.find(x => String(x.id) === btn.dataset.uEdit); if (u) openUserModal(u); }));
    $$('[data-u-st]').forEach(btn => btn.addEventListener('click', async () => {
      const r = await api(`/api/admin/users/${btn.dataset.uSt}/status`, { method: 'PATCH', body: JSON.stringify({ status: btn.dataset.uVal }) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi cập nhật trạng thái.', 'error');
      toast(btn.dataset.uVal === 'active' ? 'Đã duyệt / mở khóa tài khoản!' : 'Đã khóa tài khoản.');
      await loadAllData(); renderSection();
    }));
    $$('[data-u-del]').forEach(btn => btn.addEventListener('click', async () => {
      if (!(await admConfirm('Xóa tài khoản giáo viên?', `Bạn có chắc muốn xóa tài khoản @${btn.dataset.uName} khỏi hệ thống?`))) return;
      const r = await api(`/api/admin/users/${btn.dataset.uDel}`, { method: 'DELETE' });
      if (r.ok) { toast('Đã xóa tài khoản.'); await loadAllData(); renderSection(); }
    }));

    // Classes & Profile & Google OAuth
    $('#btn-new-class')?.addEventListener('click', openCreateClassModal);
    $$('[data-cls-qr]').forEach(btn => btn.addEventListener('click', () => { const c = state.classes.find(x => String(x.id) === btn.dataset.clsQr); if (c) openQrModal(c); }));
    $$('[data-cls-codes]').forEach(btn => btn.addEventListener('click', () => { const c = state.classes.find(x => String(x.id) === btn.dataset.clsCodes); if (c) openCodesModal(c); }));
    $$('[data-cls-toggle]').forEach(btn => btn.addEventListener('click', async () => {
      const r = await api(`/api/classes/${btn.dataset.clsToggle}/toggle`, { method: 'PATCH' });
      if (r.ok) { toast(r.data.is_open ? 'Đã mở phòng lớp.' : 'Đã đóng phòng lớp.'); await loadAllData(); renderSection(); }
    }));
    $$('[data-cls-del]').forEach(btn => btn.addEventListener('click', async () => {
      if (!(await admConfirm('Xóa lớp học & phòng QR?', 'Phòng học QR và danh sách mã học sinh của lớp này sẽ bị xóa.'))) return;
      const r = await api(`/api/classes/${btn.dataset.clsDel}`, { method: 'DELETE' });
      if (r.ok) { toast('Đã xóa lớp học.'); await loadAllData(); renderSection(); }
    }));
    $('#adm-chpass-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('#cp-new').value !== $('#cp-confirm').value) return toast('Mật khẩu xác nhận không khớp.', 'error');
      const r = await api('/api/teacher/change-password', { method: 'PUT', body: JSON.stringify({ current_password: $('#cp-old').value, new_password: $('#cp-new').value }) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi đổi mật khẩu.', 'error');
      toast('Đã đổi mật khẩu thành công!'); $('#adm-chpass-form').reset();
    });
    $('#google-cfg-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { google_client_id: $('#gc-cid').value.trim(), teacher_email_whitelist: $('#gc-wl').value.trim() };
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi lưu cấu hình Google.', 'error');
      Object.assign(state.settings, body); toast('Đã lưu cấu hình GOOGLE_CLIENT_ID!');
    });
    $('#gemini-cfg-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const keyVal = $('#gm-key').value.trim();
      const body = { gemini_model: $('#gm-model').value };
      if (keyVal) body.gemini_api_key = keyVal;
      const r = await api('/api/settings', { method: 'PUT', body: JSON.stringify(body) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi lưu cấu hình Gemini AI.', 'error');
      toast('Đã lưu cấu hình AI Gemini! Táo Bot 3D đã sẵn sàng.');
      await loadAllData(); renderSection();
    });
    $('#btn-test-gemini')?.addEventListener('click', async () => {
      const btn = $('#btn-test-gemini');
      const out = $('#gm-test-out');
      if (btn) btn.disabled = true;
      out.className = 'rounded-xl bg-blue-50 border border-blue-200 text-blue-800 px-3 py-2 text-[11.5px] font-bold';
      out.textContent = 'Đang kiểm tra kết nối tới Google Gemini AI...';
      out.classList.remove('hidden');
      try {
        const r = await api('/api/admin/test-gemini', {
          method: 'POST',
          body: JSON.stringify({ gemini_api_key: $('#gm-key').value.trim(), gemini_model: $('#gm-model').value })
        });
        if (r.ok && r.data?.ok) {
          out.className = 'rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 text-[11.5px] font-bold';
          out.textContent = `Kết nối thành công (${r.data.model}): "${r.data.reply}"`;
        } else {
          out.className = 'rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 text-[11.5px] font-bold';
          out.textContent = `${r.data?.error || 'Kết nối thất bại. Kiểm tra lại GEMINI_API_KEY.'}`;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    // Backup & Restore JSON 1-click
    $('#btn-backup-json')?.addEventListener('click', async () => {
      const r = await api('/api/admin/backup');
      if (!r.ok || !r.data) return toast(r.data?.error || 'Không thể tải bản sao lưu (chỉ Admin được phép).', 'error');
      const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `tinhtaoonline-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast(`Đã tải xuống bản sao lưu JSON (${(r.data.questions || []).length} câu hỏi & cấu hình hệ thống)!`);
    });
    $('#btn-restore-json')?.addEventListener('click', async () => {
      const fileInp = $('#restore-json-file');
      const f = fileInp?.files?.[0];
      if (!f) return toast('Vui lòng chọn tệp sao lưu (.json) trước khi khôi phục.', 'error');
      let parsed = null;
      try {
        parsed = JSON.parse(await f.text());
      } catch (_) {
        return toast('Tệp không đúng định dạng JSON hợp lệ.', 'error');
      }
      if (!parsed || parsed.meta?.app !== 'tinhtaoonline') {
        return toast('Tệp JSON này không phải bản sao lưu của hệ thống Tỉnh Táo Online.', 'error');
      }
      const mode = $('#restore-json-mode')?.value || 'merge';
      const modeMsg = mode === 'replace'
        ? `CẢNH BÁO: Ghi đè toàn bộ ngân hàng câu hỏi bằng ${(parsed.questions || []).length} câu hỏi và cấu hình từ bản sao lưu này?`
        : `Khôi phục cấu hình hệ thống và bổ sung các câu hỏi mới từ bản sao lưu (${(parsed.questions || []).length} câu hỏi)?`;
      if (!(await admConfirm('Xác nhận Khôi phục Dữ liệu?', modeMsg, 'Tiến hành khôi phục'))) return;
      const r = await api('/api/admin/restore', { method: 'POST', body: JSON.stringify({ snapshot: parsed, mode }) });
      if (!r.ok) return toast(r.data?.error || 'Khôi phục dữ liệu thất bại.', 'error');
      toast(`Khôi phục thành công! +${r.data.restored_settings} cấu hình, +${r.data.restored_questions} câu hỏi, +${r.data.restored_materials || 0} tài liệu (bỏ qua ${r.data.skipped_questions} câu trùng).`);
      if (fileInp) fileInp.value = '';
      await loadAllData();
      renderSection();
    });

    // Stats & Results + Chart.js + Early Warning + School Report
    if (state.section === 'stats') renderStatsCharts();
    $('#btn-school-report')?.addEventListener('click', openComprehensiveReportModal);
    $$('[data-ew-handbook]').forEach(btn => btn.addEventListener('click', () => switchSection('handbook')));
    $$('[data-ew-topic]').forEach(btn => btn.addEventListener('click', () => {
      state.qTopic = btn.dataset.ewTopic || 'ALL';
      switchSection('questions');
    }));
    function bindStudentTableEvents() {
      $$('[data-stu-detail]').forEach(btn => btn.addEventListener('click', () => openStudentDetail(Number(btn.dataset.stuDetail))));
      $$('[data-stu-del]').forEach(btn => btn.addEventListener('click', async () => {
        if (!(await admConfirm('Xóa dữ liệu học sinh?', `Xóa toàn bộ điểm số và lịch sử làm bài của "${btn.dataset.stuName}"?`))) return;
        const r = await api(`/api/admin/students/${btn.dataset.stuDel}`, { method: 'DELETE' });
        if (r.ok) { toast('Đã xóa học sinh.'); await loadAllData(); renderSection(); }
      }));
    }
    $('#stat-level')?.addEventListener('change', async (e) => { state.statLevel = e.target.value; await refreshAnalyticsOnly(); renderSection(); });
    $('#stat-class')?.addEventListener('change', async (e) => { state.statClass = e.target.value; await refreshAnalyticsOnly(); renderSection(); });
    $('#res-search')?.addEventListener('input', (e) => {
      state.resSearch = e.target.value;
      const rows = getFilteredStudents();
      const tbody = $('#res-tbody');
      if (tbody) tbody.innerHTML = renderStudentRowsHtml(rows);
      const cntEl = $('#res-count-lbl');
      if (cntEl) cntEl.textContent = String(rows.length);
      bindStudentTableEvents();
    });
    $('#btn-res-csv')?.addEventListener('click', exportResultsCsv);
    bindStudentTableEvents();

    // Feedback & Audit Log
    $('#fb-type')?.addEventListener('change', (e) => { state.fbType = e.target.value; renderSection(); });
    $('#fb-status')?.addEventListener('change', (e) => { state.fbStatus = e.target.value; renderSection(); });
    $$('[data-fb-save]').forEach(btn => btn.addEventListener('click', async () => {
      const id = btn.dataset.fbSave;
      const status = $(`[data-fb-st="${id}"]`)?.value || 'in_progress';
      const admin_note = $(`[data-fb-note="${id}"]`)?.value.trim() || '';
      const r = await api(`/api/admin/feedback/${id}`, { method: 'PATCH', body: JSON.stringify({ status, admin_note }) });
      if (r.ok) { toast('Đã cập nhật xử lý phản hồi!'); await loadAllData(); renderSection(); }
    }));
    $$('[data-fb-del]').forEach(btn => btn.addEventListener('click', async () => {
      if (!(await admConfirm('Xóa phản hồi / báo cáo?', 'Bạn có chắc muốn xóa mục phản hồi này khỏi danh sách?'))) return;
      const r = await api(`/api/admin/feedback/${btn.dataset.fbDel}`, { method: 'DELETE' });
      if (r.ok) { toast('Đã xóa phản hồi.'); await loadAllData(); renderSection(); }
    }));
    $('#audit-search')?.addEventListener('input', (e) => {
      state.auditSearch = e.target.value;
      const aq = state.auditSearch.trim().toLowerCase();
      const logs = state.auditLogs.filter(l => !aq || `${l.user} ${l.action} ${l.detail}`.toLowerCase().includes(aq));
      const wrap = $('#audit-list-wrap');
      if (wrap) wrap.innerHTML = renderAuditLogsHtml(logs);
      const cntEl = $('#audit-count-lbl');
      if (cntEl) cntEl.textContent = String(logs.length);
    });
    $$('[data-bot-req-save]').forEach(btn => btn.addEventListener('click', async () => {
      const id = btn.dataset.botReqSave;
      const status = $(`[data-bot-req-st="${id}"]`)?.value || 'contacted';
      const r = await api(`/api/chatbot/requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      if (!r.ok) return toast(r.data?.error || 'Lỗi cập nhật trạng thái tư vấn.', 'error');
      toast('Đã cập nhật trạng thái yêu cầu tư vấn!');
      await loadAllData();
      renderSection();
    }));
    $('#btn-bot-req-csv')?.addEventListener('click', async () => {
      try {
        const resp = await fetch('/api/chatbot/requests/export.csv', {
          headers: { Authorization: `Bearer ${getToken()}` }
        });
        if (!resp.ok) return toast('Không thể tải tệp CSV tư vấn.', 'error');
        const blob = await resp.blob();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `yeu-cau-tu-van-tao-bot-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        toast('Đã tải xuống danh sách yêu cầu tư vấn (.csv)!');
      } catch (_) {
        toast('Lỗi tải xuống CSV tư vấn.', 'error');
      }
    });
  }

  // ---------- CHART.JS RENDERING + EXPORT PNG ----------
  let barChartInst = null;
  let donutChartInst = null;

  function downloadCanvasPng(canvas, filename) {
    if (!canvas) return;
    const tmp = document.createElement('canvas');
    tmp.width = canvas.width;
    tmp.height = canvas.height;
    const ctx = tmp.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tmp.width, tmp.height);
    ctx.drawImage(canvas, 0, 0);
    const a = document.createElement('a');
    a.href = tmp.toDataURL('image/png');
    a.download = filename;
    a.click();
    toast(`Đã tải ảnh biểu đồ ${filename}!`);
  }

  function renderStatsCharts() {
    if (typeof window.Chart !== 'function') return;
    if (barChartInst) { try { barChartInst.destroy(); } catch (_) {} barChartInst = null; }
    if (donutChartInst) { try { donutChartInst.destroy(); } catch (_) {} donutChartInst = null; }

    const dark = document.body.classList.contains('adm-dark');
    const textColor = dark ? '#cbd5e1' : '#334155';
    const gridColor = dark ? 'rgba(148,163,184,0.16)' : 'rgba(148,163,184,0.22)';
    const an = state.analytics || {};
    const ta = an.topic_accuracy || {};
    const rd = an.rating_distribution || { 'Xuất sắc': 0, 'Giỏi': 0, 'Khá': 0, 'Trung bình': 0, 'Kém': 0 };

    const barCanvas = $('#adm-chart-topics');
    if (barCanvas) {
      const labels = TOPICS.map(t => `${t.short} · ${t.label.split(' ')[0]}`);
      const okData = TOPICS.map(t => Number(ta[t.slug]?.accuracy_pct || 0));
      const errData = TOPICS.map(t => {
        const tot = Number(ta[t.slug]?.total || 0);
        return tot > 0 ? Math.max(0, 100 - Number(ta[t.slug]?.accuracy_pct || 0)) : 0;
      });
      barChartInst = new window.Chart(barCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: 'Tỷ lệ Đúng (%)', data: okData, backgroundColor: '#10b981', borderRadius: 8 },
            { label: 'Tỷ lệ Sai (%)', data: errData, backgroundColor: '#f43f5e', borderRadius: 8 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, max: 100, ticks: { color: textColor }, grid: { color: gridColor } },
            x: { ticks: { color: textColor }, grid: { display: false } }
          },
          plugins: { legend: { labels: { color: textColor, font: { weight: '700' } } } }
        }
      });
      $('#btn-dl-chart-bar')?.addEventListener('click', () => downloadCanvasPng(barCanvas, 'bieu-do-ty-le-dung-sai-5-chu-de.png'));
    }

    const donutCanvas = $('#adm-chart-ratings');
    if (donutCanvas) {
      const tierLabels = ['Xuất sắc', 'Giỏi', 'Khá', 'Trung bình', 'Kém'];
      const tierData = tierLabels.map(k => Number(rd[k] || 0));
      donutChartInst = new window.Chart(donutCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: tierLabels,
          datasets: [{
            data: tierData,
            backgroundColor: ['#f59e0b', '#10b981', '#3b82f6', '#f97316', '#f43f5e'],
            borderWidth: 2,
            borderColor: dark ? '#111c33' : '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '60%',
          plugins: { legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, font: { size: 11, weight: '700' } } } }
        }
      });
      $('#btn-dl-chart-donut')?.addEventListener('click', () => downloadCanvasPng(donutCanvas, 'bieu-do-5-muc-xep-loai.png'));
    }
  }

  // ---------- INIT ----------
  document.addEventListener('DOMContentLoaded', async () => {
    try { applyTheme(localStorage.getItem(THEME_KEY) === '1'); } catch (_) {}
    $('#adm-theme-toggle')?.addEventListener('click', () => {
      applyTheme(!document.body.classList.contains('adm-dark'));
      if (state.section === 'stats') renderStatsCharts();
    });

    document.addEventListener('click', (e) => {
      const nd = $('#adm-notif-dropdown');
      const nb = $('#adm-notif-btn');
      if (nd && !nd.contains(e.target) && !nb?.contains(e.target)) nd.classList.add('hidden');
    });

    // Notification bell toggle
    $('#adm-notif-btn')?.addEventListener('click', () => $('#adm-notif-dropdown')?.classList.toggle('hidden'));

    // Sidebar collapse rail (desktop) + mobile drawer
    const SB_COLLAPSE_KEY = 'dca_admin_sb_collapsed';
    const collapseBtn = $('#adm-collapse-toggle');
    const applyAdminSbCollapsed = (collapsed) => {
      document.body.classList.toggle('adm-sb-collapsed', !!collapsed);
      if (collapseBtn) {
        collapseBtn.setAttribute('aria-expanded', String(!collapsed));
        collapseBtn.setAttribute('aria-label', collapsed ? 'Mở rộng thanh danh mục' : 'Thu gọn thanh danh mục');
      }
      try { localStorage.setItem(SB_COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (_) {}
      setTimeout(() => window.dispatchEvent(new Event('resize')), 320);
    };
    try { applyAdminSbCollapsed(localStorage.getItem(SB_COLLAPSE_KEY) === '1'); } catch (_) {}
    collapseBtn?.addEventListener('click', () => {
      applyAdminSbCollapsed(!document.body.classList.contains('adm-sb-collapsed'));
    });

    $('#adm-open-sidebar')?.addEventListener('click', () => { $('#adm-sidebar')?.classList.add('open'); $('#adm-backdrop')?.classList.remove('hidden'); });
    const closeSb = () => { $('#adm-sidebar')?.classList.remove('open'); $('#adm-backdrop')?.classList.add('hidden'); };
    $('#adm-close-sidebar')?.addEventListener('click', closeSb);
    $('#adm-backdrop')?.addEventListener('click', closeSb);
    $$('#adm-nav .adm-nav-btn').forEach(btn => btn.addEventListener('click', () => switchSection(btn.dataset.sec)));

    $('#adm-refresh-btn')?.addEventListener('click', async () => { await loadAllData(); renderSection(); toast('Đã làm mới dữ liệu từ MySQL!'); });
    $('#adm-logout-btn')?.addEventListener('click', () => { clearSession(); showLoginScreen(''); toast('Đã đăng xuất.'); });

    // Login
    $('#adm-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('#adm-login-error'); errEl.classList.add('hidden');
      const btn = $('#adm-login-btn'); btn.disabled = true; btn.textContent = 'Đang xác thực...';
      try {
        const r = await api('/api/teacher/login', { method: 'POST', body: JSON.stringify({ username: $('#adm-login-user').value.trim(), password: $('#adm-login-pass').value }) });
        if (!r.ok || !r.data?.token) { errEl.textContent = r.data?.error || 'Sai tên đăng nhập hoặc mật khẩu.'; errEl.classList.remove('hidden'); return; }
        setSession(r.data.token, r.data.teacher);
        await enterApp(r.data.teacher);
        toast(`Chào mừng @${r.data.teacher.username}!`);
      } catch (_) {
        errEl.textContent = 'Không kết nối được máy chủ. Kiểm tra Node.js và XAMPP MySQL.'; errEl.classList.remove('hidden');
      } finally { btn.disabled = false; btn.textContent = 'Đăng nhập vào Trang Quản trị →'; }
    });

    if (getToken()) {
      const me = await api('/api/teacher/me');
      if (me.ok && me.data?.teacher) { await enterApp(me.data.teacher); return; }
      clearSession();
    }
    showLoginScreen('');
  });
})();
