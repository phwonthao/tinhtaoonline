/* ==========================================================================
   Tỉnh Táo Online — Quản lý phiên Học sinh (Cổng Học sinh) & Điều hướng Cổng Giáo viên (/giaovien)
   - Tách hoàn toàn luồng đăng nhập Giáo viên sang trang riêng /giaovien
   - Trang chính (/) tập trung 1 vai trò Học sinh ẩn danh duy nhất
   - Thanh đầu trang hiển thị trạng thái đã đăng nhập (Avatar + chấm xanh + tên) gọn gàng
   ========================================================================== */
(() => {
  'use strict';

  const ROLE_KEY = 'dca_active_role'; // 'student' | 'teacher'
  const TEACHER_TOKEN_KEY = 'dca_teacher_token';
  const TEACHER_USER_KEY = 'dca_teacher_username';
  const TEACHER_DEMO_KEY = 'dca_teacher_demo';
  const STUDENT_KEY = 'dca_student_v1';
  const PROFILES_KEY = 'dca_rpg_profiles_v1';

  const STUDENT_AVATARS = Array.from({ length: 40 }, (_, i) => `stu-${String(i + 1).padStart(2, '0')}`);
  const TEACHER_AVATARS = Array.from({ length: 40 }, (_, i) => `tc-${String(i + 1).padStart(2, '0')}`);
  const AVATARS = STUDENT_AVATARS;
  const TEACHER_AVATAR_KEY = 'dca_teacher_avatar_v1';
  const SESSION_CONFIRMED_KEY = 'dca_role_confirmed_session';
  const USED_NICKS_KEY = 'dca_used_nicks_v1';

  const NICK_NOUN = [
    'Cáo', 'Mèo', 'Rồng', 'Thỏ', 'Sóc', 'Cú', 'Hổ', 'Gấu', 'Ong', 'Hạc',
    'Sói', 'Nai', 'Én', 'Rùa', 'Koi', 'Nhím', 'Sếu', 'Vẹt', 'Báo', 'Lân',
    'Sao', 'Mây', 'Gió', 'Sóng', 'Lửa', 'Băng', 'Nấm', 'Đốm', 'Chip', 'Bot'
  ];
  const NICK_ADJ = [
    'Số', 'Xanh', 'Vàng', 'Đỏ', 'Tím', 'Bạc', 'Lam', 'Nâu', 'Sáng', 'Nhanh',
    'Khỏe', 'Vui', 'Giỏi', 'Đẹp', 'Nhỏ', 'Êm', 'Tinh', 'Bay', 'Bền', 'Chuẩn',
    'Vững', 'Ấm', 'Mát', 'Sắc', 'Đỉnh', 'Hồng', 'Cam', 'Ngọc', 'Cool', 'Pro'
  ];
  let lastRandomNick = '';

  const LEVEL_NAMES = {
    tieuhoc: 'Tiểu học (Lớp 1–5)',
    thcs: 'THCS (Lớp 6–9)',
    thpt: 'THPT (Lớp 10–12)'
  };

  const RG_ICO = {
    shuffle: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    user: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    grad: '<svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    backpack: '<svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    logout: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
  };

  function isSessionConfirmed() {
    try { return sessionStorage.getItem(SESSION_CONFIRMED_KEY) === '1'; } catch (_) { return false; }
  }

  function renderAvatarHtml(av, sizePx = 32) {
    const s = String(av || 'stu-01');
    const m = s.match(/^(stu|tc)-(\d{2})$/);
    if (m) {
      const idx = Math.max(0, Math.min(39, Number(m[2]) - 1));
      const col = idx % 8;
      const row = Math.floor(idx / 8);
      const xPct = (col * 100 / 7).toFixed(4);
      const yPct = (row * 100 / 4).toFixed(4);
      const cls = m[1] === 'tc' ? 'av-tc' : 'av-stu';
      return `<span class="av-sprite ${cls}" style="width:${sizePx}px;height:${sizePx}px;background-position:${xPct}% ${yPct}%;"></span>`;
    }
    return `<span style="font-size:${Math.round(sizePx * 0.72)}px;line-height:1;">${s}</span>`;
  }
  window.renderAvatarHtml = renderAvatarHtml;

  function loadTeacherAvatar() {
    try {
      const saved = localStorage.getItem(TEACHER_AVATAR_KEY);
      if (saved && TEACHER_AVATARS.includes(saved)) return saved;
    } catch (_) {}
    return 'tc-01';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg, type) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
      return;
    }
    const el = document.createElement('div');
    el.className = `fixed bottom-5 right-5 z-[250] rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg ${type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function detectLevelFromClass(rawClass) {
    const s = String(rawClass || '').trim().toUpperCase();
    if (!s) return '';
    const numMatch = s.match(/\d+/);
    if (!numMatch) return '';
    const g = parseInt(numMatch[0], 10);
    if (isNaN(g) || g < 1 || g > 12) return '';
    if (g <= 5) return 'tieuhoc';
    if (g <= 9) return 'thcs';
    return 'thpt';
  }

  function applySchoolLevelLock(lockedLevel, className) {
    const radios = document.querySelectorAll('input[name="school_level"]');
    if (!radios.length) return;

    const noteId = 'level-lock-note';
    let noteEl = document.getElementById(noteId);
    const grid = radios[0].closest('.grid');
    if (!noteEl && grid && grid.parentElement) {
      noteEl = document.createElement('div');
      noteEl.id = noteId;
      noteEl.className = 'mb-3 hidden rounded-xl border px-3.5 py-2 text-xs font-semibold';
      grid.parentElement.insertBefore(noteEl, grid);
    }

    radios.forEach(radio => {
      const label = radio.closest('label');
      const card = label?.querySelector('div');
      if (!label || !card) return;
      const oldBadge = card.querySelector('.level-lock-badge');
      if (oldBadge) oldBadge.remove();

      if (lockedLevel) {
        const isMatch = radio.value === lockedLevel;
        radio.disabled = !isMatch;
        radio.checked = isMatch;
        if (isMatch) {
          label.classList.remove('opacity-65', 'opacity-50', 'pointer-events-none', 'cursor-not-allowed', 'grayscale');
          label.classList.add('cursor-pointer');
          card.classList.remove('opacity-60');
          const badge = document.createElement('div');
          badge.className = 'level-lock-badge mt-2 inline-flex items-center rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800';
          badge.textContent = className ? `Đang mở · Lớp ${className}` : 'Đang mở';
          card.appendChild(badge);
        } else {
          label.classList.remove('grayscale', 'opacity-50');
          label.classList.add('opacity-65', 'pointer-events-none', 'cursor-not-allowed');
          label.classList.remove('cursor-pointer');
          const badge = document.createElement('div');
          badge.className = 'level-lock-badge mt-2 inline-flex items-center rounded-md bg-white/85 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500';
          badge.textContent = 'Đã khóa theo lớp';
          card.appendChild(badge);
        }
      } else {
        radio.disabled = false;
        label.classList.remove('opacity-65', 'opacity-50', 'pointer-events-none', 'cursor-not-allowed', 'grayscale');
        label.classList.add('cursor-pointer');
      }
    });

    if (noteEl) {
      if (lockedLevel) {
        noteEl.className = 'mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700';
        noteEl.innerHTML = `Theo lớp <strong>${esc(className || '')}</strong>, hệ thống tự mở cấp <strong>${esc(LEVEL_NAMES[lockedLevel] || lockedLevel)}</strong>. Muốn đổi lớp, nhấn vào biểu tượng tài khoản ở góc trên.`;
        noteEl.classList.remove('hidden');
      } else {
        noteEl.classList.add('hidden');
      }
    }

    if (lockedLevel && typeof window.applyLevelTheme === 'function') {
      window.applyLevelTheme(lockedLevel);
    }
  }

  window.detectLevelFromClass = detectLevelFromClass;
  window.applySchoolLevelLock = applySchoolLevelLock;

  let showAllStudentAvatars = false;
  let selectedAvatar = 'stu-01';
  let pendingPlayAction = null;
  let roleGateNotice = '';

  function getUsedNickSet() {
    const used = new Set();
    try {
      const store = JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}');
      Object.values(store).forEach(entry => {
        if (entry?.student?.nickname) used.add(String(entry.student.nickname).toLowerCase());
      });
    } catch (_) {}
    try {
      const saved = JSON.parse(localStorage.getItem(STUDENT_KEY) || 'null');
      if (saved?.nickname) used.add(String(saved.nickname).toLowerCase());
    } catch (_) {}
    try {
      const hist = JSON.parse(localStorage.getItem(USED_NICKS_KEY) || '[]');
      if (Array.isArray(hist)) hist.forEach(n => used.add(String(n).toLowerCase()));
    } catch (_) {}
    if (lastRandomNick) used.add(lastRandomNick.toLowerCase());
    return used;
  }

  function rememberGeneratedNick(nick) {
    lastRandomNick = nick;
    try {
      const hist = JSON.parse(localStorage.getItem(USED_NICKS_KEY) || '[]');
      const arr = Array.isArray(hist) ? hist : [];
      arr.push(nick);
      localStorage.setItem(USED_NICKS_KEY, JSON.stringify(arr.slice(-500)));
    } catch (_) {}
  }

  function randomNickname() {
    const used = getUsedNickSet();
    for (let attempt = 0; attempt < 60; attempt++) {
      const a = NICK_NOUN[Math.floor(Math.random() * NICK_NOUN.length)];
      const b = NICK_ADJ[Math.floor(Math.random() * NICK_ADJ.length)];
      const n = Math.floor(10 + Math.random() * 990);
      const candidate = `${a}${b}${n}`;
      if (candidate.length <= 14 && !used.has(candidate.toLowerCase())) {
        rememberGeneratedNick(candidate);
        return candidate;
      }
    }
    const fallback = `${NICK_NOUN[Math.floor(Math.random() * NICK_NOUN.length)]}${Date.now().toString().slice(-4)}`;
    rememberGeneratedNick(fallback);
    return fallback;
  }

  function loadSavedStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.nickname ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function persistStudent(student) {
    if (!student || !student.nickname) return;
    try {
      localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
      localStorage.setItem(ROLE_KEY, 'student');
      sessionStorage.setItem(ROLE_KEY, 'student');
    } catch (_) {}
  }

  function syncStudentToApp(student, progressMap, rpgMissions) {
    if (!student) return;
    if (window.state) {
      window.state.student = student;
      window.state.avatar = student.avatar || AVATARS[0];
      if (progressMap) window.state.progressMap = progressMap;
      if (rpgMissions) window.state.rpgMissions = rpgMissions;
    }
    const nickInp = document.getElementById('input-nickname');
    const clsInp = document.getElementById('input-class');
    if (nickInp) nickInp.value = student.nickname || '';
    if (clsInp) clsInp.value = (student.class_name || '').toUpperCase();

    const hdrAv = document.getElementById('header-avatar');
    const hdrNick = document.getElementById('header-nick');
    const hdrXp = document.getElementById('header-xp');
    const hdrPlayer = document.getElementById('header-player');
    if (hdrAv) hdrAv.innerHTML = renderAvatarHtml(student.avatar || 'stu-01', 24);
    if (hdrNick) hdrNick.textContent = student.nickname || '';
    if (hdrXp) hdrXp.textContent = `${student.xp || 0} XP`;
    if (hdrPlayer) {
      hdrPlayer.classList.add('hidden');
      hdrPlayer.classList.remove('flex');
    }

    const cls = (student.class_name || '').toUpperCase();
    const detected = detectLevelFromClass(cls);
    if (detected) {
      student.school_level = detected;
      if (window.state) window.state.schoolLevel = detected;
    }
    applySchoolLevelLock(detected || '', cls);
  }

  function restoreStudentFromStorage() {
    const saved = loadSavedStudent();
    if (!saved) return null;
    const lvl = saved.school_level || (window.state?.schoolLevel) || 'thcs';
    const cls = (saved.class_name || '').toUpperCase();
    const key = `${saved.nickname.toLowerCase()}__${lvl}__${cls}`;
    let progressMap = {};
    let rpgMissions = {};
    let student = saved;
    try {
      const store = JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}');
      if (store[key]) {
        student = { ...store[key].student, ...saved, avatar: saved.avatar || store[key].student?.avatar || AVATARS[0] };
        progressMap = store[key].progressMap || {};
        rpgMissions = store[key].rpgMissions || {};
      }
    } catch (_) {}
    selectedAvatar = AVATARS.includes(student.avatar) ? student.avatar : AVATARS[0];
    syncStudentToApp(student, progressMap, rpgMissions);
    return student;
  }

  function validateStudentNick(raw) {
    const nick = String(raw || '').trim().replace(/\s+/g, ' ');
    if (nick.length < 2 || nick.length > 20) return { error: 'Biệt danh phải từ 2 đến 20 ký tự.' };
    if (/[<>"'&`]/.test(nick)) return { error: 'Biệt danh không được chứa ký tự đặc biệt < > " \' & `.' };
    if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(nick)) return { error: 'Không được dùng email làm biệt danh.' };
    const digits = nick.replace(/[\s.\-()]/g, '');
    if (/\d{9,12}/.test(digits)) return { error: 'Không được dùng số điện thoại hoặc CCCD làm biệt danh.' };
    return { value: nick };
  }

  function logoutTeacherToLoginPage() {
    try {
      sessionStorage.removeItem(TEACHER_TOKEN_KEY);
      sessionStorage.removeItem(TEACHER_USER_KEY);
      sessionStorage.removeItem(TEACHER_DEMO_KEY);
      sessionStorage.removeItem(ROLE_KEY);
    } catch (_) {}
    window.location.href = '/giaovien';
  }

  function renderAccountButton(role) {
    const loginBtn = document.getElementById('nav-login-btn');
    if (!loginBtn) return;

    if (!loginBtn.dataset.rgBound) {
      loginBtn.dataset.rgBound = '1';
      loginBtn.addEventListener('click', () => {
        if (document.body.dataset.activeRole === 'teacher') {
          logoutTeacherToLoginPage();
        } else if (isSessionConfirmed() && window.state?.student?.nickname) {
          openRoleGate('student-profile');
        } else {
          openRoleGate('choose');
        }
      });
    }

    if (role === 'teacher') {
      const tcName = (() => {
        try { return sessionStorage.getItem(TEACHER_USER_KEY) || 'Giáo viên'; } catch (_) { return 'Giáo viên'; }
      })();
      loginBtn.setAttribute('title', `Đang đăng nhập Giáo viên (${tcName}) — Nhấn để đăng xuất`);
      loginBtn.innerHTML = `
        <span class="relative inline-flex shrink-0">
          ${renderAvatarHtml(loadTeacherAvatar(), 24)}
          <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" title="Đã đăng nhập"></span>
        </span>
        <span class="hidden sm:inline max-w-[130px] truncate">${esc(tcName)}</span>
        <span class="inline-flex items-center gap-1 text-slate-500 border-l border-slate-200 pl-2 ml-0.5">${RG_ICO.logout}<span class="hidden md:inline">Thoát</span></span>
      `;
      loginBtn.className = 'ui-account-pill is-logged-in';
      return;
    }

    // Chỉ hiển thị trạng thái đã đăng nhập học sinh khi phiên hiện tại ĐÃ chọn vai trò & xác nhận
    const curStu = isSessionConfirmed() ? window.state?.student : null;
    if (curStu && curStu.nickname && curStu.class_name && String(curStu.class_name).toUpperCase() !== 'TUDO') {
      const xpVal = Number(curStu.xp || 0);
      loginBtn.setAttribute('title', `Đã đăng nhập: ${curStu.nickname} (Lớp ${curStu.class_name}) — Nhấn để chỉnh sửa hoặc đăng xuất`);
      loginBtn.innerHTML = `
        <span class="relative inline-flex shrink-0">
          ${renderAvatarHtml(curStu.avatar || 'stu-01', 24)}
          <span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" title="Đã đăng nhập"></span>
        </span>
        <span class="hidden sm:inline max-w-[100px] truncate">${esc(curStu.nickname)}</span>
        <span class="hidden md:inline-flex items-center rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-bold text-blue-700" id="topbar-stu-xp">${xpVal} XP</span>
      `;
      loginBtn.className = 'ui-account-pill is-logged-in';
    } else {
      loginBtn.setAttribute('title', 'Chọn vai trò Học sinh hoặc Giáo viên để đăng nhập');
      loginBtn.innerHTML = `${RG_ICO.user}<span>Đăng nhập</span>`;
      loginBtn.className = 'ui-btn-primary ui-btn-sm';
    }
  }

  function applyRoleUI(role) {
    const oldSw = document.getElementById('btn-switch-role');
    if (oldSw) oldSw.remove();

    const stuNav = document.getElementById('student-nav-links');
    const tcNav = document.getElementById('teacher-nav-links');
    const stuBadge = document.getElementById('student-mode-badge');
    const tcBadge = document.getElementById('teacher-mode-badge');
    const brandSub = document.getElementById('brand-subtitle');
    const playCta = document.getElementById('nav-play-cta');
    const soundBtn = document.getElementById('sound-toggle');
    const headerPlayer = document.getElementById('header-player');
    const topbarSub = document.getElementById('topbar-brand-sub');
    document.body.dataset.activeRole = role || 'student';

    if (headerPlayer) {
      headerPlayer.classList.add('hidden');
      headerPlayer.classList.remove('flex');
    }

    if (stuNav && tcNav) {
      if (role === 'teacher') {
        stuNav.classList.add('hidden');
        stuNav.classList.remove('flex');
        tcNav.classList.remove('hidden');
        tcNav.classList.add('flex');
        if (stuBadge) stuBadge.classList.add('hidden');
        if (tcBadge) {
          tcBadge.classList.remove('hidden');
          tcBadge.textContent = 'CỔNG GIÁO VIÊN';
        }
        if (brandSub) brandSub.textContent = 'Không gian quản lý giáo viên';
        if (topbarSub) topbarSub.textContent = 'Cổng Giáo viên';
        if (playCta) playCta.classList.add('hidden');
        if (soundBtn) soundBtn.classList.add('hidden');
      } else {
        stuNav.classList.remove('hidden');
        stuNav.classList.add('flex');
        tcNav.classList.add('hidden');
        tcNav.classList.remove('flex');
        if (stuBadge) {
          stuBadge.classList.remove('hidden');
          const curStu = isSessionConfirmed() ? window.state?.student : null;
          stuBadge.textContent = (curStu && curStu.class_name && String(curStu.class_name).toUpperCase() !== 'TUDO')
            ? `CỔNG HỌC SINH · LỚP ${curStu.class_name}`
            : 'NGƯỜI VÃNG LAI (KHÁCH)';
        }
        if (tcBadge) tcBadge.classList.add('hidden');
        if (brandSub) brandSub.textContent = 'Giáo dục Công dân số';
        if (topbarSub) topbarSub.textContent = 'Giáo dục Công dân số';
        if (playCta) playCta.classList.remove('hidden');
        if (soundBtn) soundBtn.classList.remove('hidden');
      }
    }

    renderAccountButton(role);

    if (role !== 'teacher') {
      const teacherPanel = document.getElementById('tab-teacher');
      if (teacherPanel && !teacherPanel.classList.contains('hidden')) {
        teacherPanel.classList.add('hidden');
        if (typeof window.switchTab === 'function') window.switchTab('home');
        else document.getElementById('tab-home')?.classList.remove('hidden');
      }
    }
    if (typeof window.applyClassroomRoleFilter === 'function') {
      window.applyClassroomRoleFilter();
    }
  }

  function getActiveRole() {
    try {
      return sessionStorage.getItem(ROLE_KEY) || 'guest';
    } catch (_) {
      return 'guest';
    }
  }

  function hasConfirmedRoleForPlay() {
    if (!isSessionConfirmed()) return false;
    const role = getActiveRole();
    if (role === 'teacher') {
      try { return !!sessionStorage.getItem(TEACHER_TOKEN_KEY); } catch (_) { return false; }
    }
    const stu = window.state?.student;
    if (!stu || !stu.nickname || !stu.class_name) return false;
    const cls = String(stu.class_name).trim().toUpperCase();
    if (!cls || cls === 'TUDO') return false;
    if (!detectLevelFromClass(cls)) return false;
    return true;
  }

  function requireRoleBeforePlay(onConfirmed, reasonText) {
    if (hasConfirmedRoleForPlay()) {
      if (typeof onConfirmed === 'function') onConfirmed();
      return true;
    }
    pendingPlayAction = (typeof onConfirmed === 'function') ? onConfirmed : null;
    roleGateNotice = reasonText || 'Vui lòng chọn vai trò trước khi bắt đầu làm bài.';
    toast(roleGateNotice);
    openRoleGate('choose');
    return false;
  }

  function closeRoleGate(keepPending) {
    const m = document.getElementById('role-gate-modal');
    if (m) m.remove();
    document.body.style.overflow = '';
    if (!keepPending) {
      pendingPlayAction = null;
      roleGateNotice = '';
    }
  }

  let currentGateStep = 'choose'; // 'choose' | 'student'

  function renderRoleGateContent(modal) {
    const isLoggedStudent = isSessionConfirmed() && Boolean(window.state?.student?.nickname);
    const savedStu = isLoggedStudent ? window.state.student : loadSavedStudent();
    const isLegacyGuest = !savedStu?.class_name || String(savedStu.class_name).trim().toUpperCase() === 'TUDO';
    const defNick = isLoggedStudent && !isLegacyGuest ? (savedStu?.nickname || '') : '';
    const defCls = isLoggedStudent && !isLegacyGuest ? (savedStu?.class_name || '') : '';
    if (savedStu?.avatar && AVATARS.includes(savedStu.avatar)) {
      selectedAvatar = savedStu.avatar;
    }

    if (currentGateStep === 'choose' && !isLoggedStudent) {
      const hasPrevLocal = !isLegacyGuest && Boolean(savedStu?.nickname && savedStu?.class_name);
      modal.innerHTML = `
        <div class="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200">
          <div class="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0f172a] via-[#1d4ed8] to-[#4f46e5] px-6 py-5 text-white">
            <div class="flex items-center gap-3 min-w-0">
              <img src="assets/logo-tinh-tao-online.png" alt="Tỉnh Táo Online" class="h-10 w-auto shrink-0 object-contain" />
              <div class="min-w-0">
                <h2 class="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">Chọn Vai Trò Tham Gia</h2>
                <p class="text-[11.5px] text-blue-100 truncate">Bạn đang duyệt web ở chế độ khách — hãy chọn vai trò phù hợp.</p>
              </div>
            </div>
            <button type="button" id="rg-close-btn" aria-label="Đóng" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-sm font-bold text-white hover:bg-white/25 transition">✕</button>
          </div>

          <div class="p-6 space-y-4">
            ${roleGateNotice ? `
              <div class="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                ${esc(roleGateNotice)}
              </div>
            ` : ''}

            <div class="grid gap-3.5 sm:grid-cols-2">
              <button type="button" id="rg-pick-student" class="group rounded-2xl border-2 border-blue-200 bg-gradient-to-b from-blue-50/70 to-white p-5 text-left transition hover:border-blue-600 hover:shadow-lg">
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md group-hover:scale-105 transition">
                  ${RG_ICO.backpack}
                </div>
                <div class="mt-3.5 text-base font-extrabold text-slate-900">Tôi là Học sinh</div>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">
                  Nhập biệt danh ẩn danh &amp; lớp để chơi 60 tình huống, quét mã QR vào lớp và nhận Giấy khen.
                </p>
                <div class="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-blue-700">
                  Tiếp tục với vai trò Học sinh →
                </div>
              </button>

              <a href="/giaovien" class="group rounded-2xl border-2 border-indigo-200 bg-gradient-to-b from-indigo-50/70 to-white p-5 text-left transition hover:border-indigo-600 hover:shadow-lg block">
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md group-hover:scale-105 transition">
                  ${RG_ICO.grad}
                </div>
                <div class="mt-3.5 text-base font-extrabold text-slate-900">Tôi là Giáo viên</div>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">
                  Đăng nhập hoặc đăng ký (bằng tài khoản / Google) để mở phòng lớp QR, xem điểm và tải giáo án.
                </p>
                <div class="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700">
                  Đến Cổng Giáo viên (/giaovien) →
                </div>
              </a>
            </div>

            ${hasPrevLocal ? `
              <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  ${renderAvatarHtml(savedStu.avatar || 'stu-01', 30)}
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-slate-800 truncate">Hồ sơ gần nhất: ${esc(savedStu.nickname)} (Lớp ${esc(savedStu.class_name)})</div>
                    <div class="text-[11px] text-slate-500">Nhấn để tiếp tục nhanh trên thiết bị này</div>
                  </div>
                </div>
                <button type="button" id="rg-quick-resume" class="ui-btn-primary ui-btn-xs">Tiếp tục ngay</button>
              </div>
            ` : ''}

            <p class="text-center text-[11px] text-slate-500">
              Hệ thống bảo vệ quyền riêng tư tuyệt đối — học sinh chơi ẩn danh, tài khoản giáo viên được xác minh qua /admin.
            </p>
          </div>
        </div>
      `;

      modal.querySelector('#rg-close-btn')?.addEventListener('click', () => closeRoleGate());
      modal.querySelector('#rg-pick-student')?.addEventListener('click', () => {
        currentGateStep = 'student';
        renderRoleGateContent(modal);
      });
      modal.querySelector('#rg-quick-resume')?.addEventListener('click', () => {
        const restored = restoreStudentFromStorage();
        if (restored) {
          try {
            sessionStorage.setItem(ROLE_KEY, 'student');
            sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
          } catch (_) {}
          applyRoleUI('student');
          const nextAction = pendingPlayAction;
          pendingPlayAction = null;
          roleGateNotice = '';
          closeRoleGate(true);
          toast(`Chào mừng ${restored.nickname} (Lớp ${restored.class_name}) quay lại!`);
          if (typeof nextAction === 'function') {
            setTimeout(() => { try { nextAction(); } catch (err) { console.error(err); } }, 120);
          }
        }
      });
      return;
    }

    modal.innerHTML = `
      <div class="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200">
        <!-- Clean EdTech header -->
        <div class="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0f172a] via-[#1d4ed8] to-[#4f46e5] px-5 py-4 text-white">
          <div class="flex items-center gap-3 min-w-0">
            <img src="assets/logo-tinh-tao-online.png" alt="Tỉnh Táo Online" class="h-9 w-auto shrink-0 object-contain" />
            <div class="min-w-0">
              <h2 class="text-base sm:text-lg font-extrabold tracking-tight text-white truncate">Hồ Sơ Học Sinh Ẩn Danh</h2>
              <p class="text-[11.5px] text-blue-100 truncate">Chỉ lưu biệt danh, lớp và điểm số học tập.</p>
            </div>
          </div>
          <button type="button" id="rg-close-btn" aria-label="Đóng" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-sm font-bold text-white hover:bg-white/25 transition">✕</button>
        </div>

        <div class="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          ${!isLoggedStudent ? `
            <button type="button" id="rg-back-choose" class="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
              ← Quay lại chọn vai trò
            </button>
          ` : ''}
          ${roleGateNotice ? `
            <div class="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              ${esc(roleGateNotice)}
            </div>
          ` : ''}

          <form id="rg-student-form" class="space-y-4">
            <div class="grid gap-3 sm:grid-cols-12 items-end">
              <div class="sm:col-span-7">
                <label for="rg-stu-nick" class="mb-1.5 block text-xs font-bold text-slate-700">Biệt danh ẩn danh</label>
                <div class="flex gap-2">
                  <input id="rg-stu-nick" type="text" maxlength="20" value="${esc(defNick)}" placeholder="VD: CaoBacSo..." class="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium outline-none focus:border-blue-600" />
                  <button type="button" id="rg-stu-random" title="Tạo biệt danh ngẫu nhiên" class="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 active:scale-95 transition">${RG_ICO.shuffle}</button>
                </div>
              </div>
              <div class="sm:col-span-5">
                <label for="rg-stu-class" class="mb-1.5 block text-xs font-bold text-slate-700">Lớp</label>
                <input id="rg-stu-class" type="text" maxlength="12" value="${esc(defCls)}" placeholder="VD: 3A, 8A1, 11C" class="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium uppercase outline-none focus:border-blue-600" />
              </div>
              <div id="rg-class-level-hint" role="status" aria-live="polite" class="sm:col-span-12 hidden rounded-xl border px-3 py-2 text-xs font-semibold"></div>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between gap-2">
                <label class="block text-xs font-bold text-slate-700">Chọn nhân vật (${STUDENT_AVATARS.length} mẫu)</label>
                <button type="button" id="rg-stu-avatar-toggle" class="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition">
                  ${showAllStudentAvatars ? 'Thu gọn' : `Xem thêm (${STUDENT_AVATARS.length})`}
                </button>
              </div>
              <div class="grid grid-cols-8 gap-1.5 ${showAllStudentAvatars ? 'max-h-52 overflow-y-auto' : ''} rounded-xl border border-slate-200 bg-slate-50 p-2" id="rg-avatar-picker">
                ${(() => {
                  const list = showAllStudentAvatars
                    ? STUDENT_AVATARS
                    : (STUDENT_AVATARS.slice(0, 8).includes(selectedAvatar)
                        ? STUDENT_AVATARS.slice(0, 8)
                        : [...STUDENT_AVATARS.slice(0, 7), selectedAvatar]);
                  return list.map(av => `
                    <button type="button" data-rg-avatar="${av}" class="h-10 sm:h-11 w-full flex items-center justify-center rounded-lg border-2 transition ${selectedAvatar === av ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-300' : 'border-transparent bg-white hover:border-slate-300'}">${renderAvatarHtml(av, 34)}</button>
                  `).join('');
                })()}
              </div>
            </div>

            <div id="rg-stu-err" role="alert" aria-live="assertive" class="hidden rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700"></div>

            <div class="flex flex-wrap gap-2">
              <button type="submit" id="rg-stu-submit" class="ui-btn-primary flex-1">
                ${isLoggedStudent ? 'Lưu thay đổi' : 'Xác nhận & Bắt đầu học'}
              </button>
              ${isLoggedStudent ? '<button type="button" id="rg-stu-logout" class="ui-btn-secondary">Đăng xuất</button>' : ''}
            </div>

            <p class="text-[11px] text-slate-500 leading-relaxed">
              Không thu thập tên thật, số điện thoại, email hay địa chỉ. Sau khi vào trang, em có thể tự học 5 chủ đề hoặc mở mục <strong>Lớp học</strong> để quét mã QR vào lớp của thầy/cô.
            </p>
          </form>

          <div class="border-t border-slate-200 pt-3 flex items-center justify-between gap-2 text-xs">
            <span class="text-slate-500">Bạn là Giáo viên?</span>
            <a href="/giaovien" class="font-bold text-blue-700 hover:underline">Đăng nhập tại Cổng Giáo viên →</a>
          </div>
        </div>
      </div>
    `;

    modal.querySelector('#rg-close-btn')?.addEventListener('click', () => closeRoleGate());
    modal.querySelector('#rg-back-choose')?.addEventListener('click', () => {
      currentGateStep = 'choose';
      renderRoleGateContent(modal);
    });

    const nickInput = modal.querySelector('#rg-stu-nick');
    const clsInput = modal.querySelector('#rg-stu-class');
    const errEl = modal.querySelector('#rg-stu-err');
    const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };

    const hintEl = modal.querySelector('#rg-class-level-hint');
    const updateClassHint = () => {
      const clsVal = String(clsInput.value || '').trim().toUpperCase();
      const lv = detectLevelFromClass(clsVal);
      if (!hintEl) return;
      if (!clsVal) {
        hintEl.classList.add('hidden');
        clsInput.classList.remove('border-rose-500', 'border-emerald-500');
        clsInput.classList.add('border-slate-300');
      } else if (lv) {
        clsInput.classList.remove('border-rose-500', 'border-slate-300');
        clsInput.classList.add('border-emerald-500');
        hintEl.className = 'sm:col-span-12 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800';
        hintEl.textContent = `Lớp ${clsVal} hợp lệ — Tự động mở cấp ${LEVEL_NAMES[lv]}.`;
        hintEl.classList.remove('hidden');
      } else {
        clsInput.classList.remove('border-emerald-500', 'border-slate-300');
        clsInput.classList.add('border-rose-500');
        hintEl.className = 'sm:col-span-12 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700';
        hintEl.textContent = 'Lớp không hợp lệ. Chỉ chấp nhận lớp 1–5 (Tiểu học), 6–9 (THCS) hoặc 10–12 (THPT).';
        hintEl.classList.remove('hidden');
      }
    };
    clsInput.addEventListener('input', updateClassHint);
    updateClassHint();

    modal.querySelector('#rg-stu-random')?.addEventListener('click', () => {
      nickInput.value = randomNickname();
      errEl.classList.add('hidden');
    });

    modal.querySelector('#rg-stu-avatar-toggle')?.addEventListener('click', () => {
      const curNick = nickInput?.value || '';
      const curCls = clsInput?.value || '';
      showAllStudentAvatars = !showAllStudentAvatars;
      renderRoleGateContent(modal);
      const n2 = modal.querySelector('#rg-stu-nick');
      const c2 = modal.querySelector('#rg-stu-class');
      if (n2) n2.value = curNick;
      if (c2) { c2.value = curCls; c2.dispatchEvent(new Event('input')); }
    });

    modal.querySelectorAll('[data-rg-avatar]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedAvatar = btn.dataset.rgAvatar;
        modal.querySelectorAll('[data-rg-avatar]').forEach(b => {
          const on = b.dataset.rgAvatar === selectedAvatar;
          b.className = `h-10 sm:h-11 w-full flex items-center justify-center rounded-lg border-2 transition ${on ? 'border-[#1e3a8a] bg-blue-50 ring-1 ring-blue-300' : 'border-transparent bg-white hover:border-slate-300'}`;
        });
      });
    });

    modal.querySelector('#rg-stu-logout')?.addEventListener('click', () => {
      try {
        localStorage.removeItem(STUDENT_KEY);
        sessionStorage.removeItem(SESSION_CONFIRMED_KEY);
        sessionStorage.removeItem(ROLE_KEY);
        sessionStorage.removeItem('dca_student_token');
        localStorage.removeItem('dca_student_token');
      } catch (_) {}
      if (window.state) window.state.student = null;
      applySchoolLevelLock('', '');
      applyRoleUI('guest');
      closeRoleGate();
      toast('Đã đăng xuất về chế độ Người vãng lai (Khách).');
    });

    modal.querySelector('#rg-student-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.classList.add('hidden');

      const nickCheck = validateStudentNick(nickInput.value);
      if (nickCheck.error) return showErr(nickCheck.error);
      const nickname = nickCheck.value;

      const class_name = String(clsInput.value || '').trim().toUpperCase();
      if (!class_name) {
        clsInput.focus();
        return showErr('Vui lòng nhập lớp (VD: 3A, 8A1, 11C).');
      }
      const detectedLv = detectLevelFromClass(class_name);
      if (!detectedLv) {
        clsInput.focus();
        return showErr(`Lớp "${class_name}" không hợp lệ. Chỉ chấp nhận lớp 1–5, 6–9 hoặc 10–12.`);
      }
      const school_level = detectedLv;
      const avatar = selectedAvatar || AVATARS[0];

      let student = null;
      let progressMap = {};
      let rpgMissions = {};

      if (window.state?.useServer && typeof window.apiFetch === 'function') {
        try {
          const res = await window.apiFetch('/api/students/login', {
            method: 'POST',
            body: JSON.stringify({ nickname, school_level, class_name, avatar })
          });
          if (res.token && typeof window.setStudentToken === 'function') {
            window.setStudentToken(res.token);
          }
          student = res.student;
          (res.progress || []).forEach(p => { progressMap[p.topic_slug] = p; });
          (res.rpg_missions || []).forEach(m => {
            if (!rpgMissions[m.region_slug]) rpgMissions[m.region_slug] = {};
            if (m.completed) rpgMissions[m.region_slug][m.mission_num] = m.score;
          });
        } catch (_) {}
      }

      if (!student) {
        const key = `${nickname.toLowerCase()}__${school_level}__${class_name}`;
        let store = {};
        try { store = JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}'); } catch (_) {}
        if (store[key]) {
          student = { ...store[key].student, nickname, class_name, school_level, avatar };
          progressMap = store[key].progressMap || {};
          rpgMissions = store[key].rpgMissions || {};
        } else {
          student = {
            nickname,
            school_level,
            class_name,
            avatar,
            xp: 0,
            coins: 0,
            cosmetics: [],
            equipped_cosmetic: '',
            achievements: [],
            badges: ['Tân binh số']
          };
        }
        store[key] = { student, progressMap, rpgMissions };
        try { localStorage.setItem(PROFILES_KEY, JSON.stringify(store)); } catch (_) {}
      }

      try {
        sessionStorage.removeItem(TEACHER_TOKEN_KEY);
        sessionStorage.removeItem(TEACHER_DEMO_KEY);
      } catch (_) {}

      persistStudent(student);
      syncStudentToApp(student, progressMap, rpgMissions);
      if (typeof window.syncOfflineProfileToTeacher === 'function') {
        window.syncOfflineProfileToTeacher();
      }
      try { sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1'); } catch (_) {}
      applyRoleUI('student');

      const nextAction = pendingPlayAction;
      pendingPlayAction = null;
      roleGateNotice = '';
      closeRoleGate(true);

      toast(`Đã lưu hồ sơ ${nickname} (Lớp ${class_name}).`);
      if (typeof nextAction === 'function') {
        setTimeout(() => { try { nextAction(); } catch (err) { console.error(err); } }, 120);
      }
    });
  }

  function openRoleGate(preferredRole) {
    if (preferredRole === 'teacher') {
      window.location.href = '/giaovien';
      return;
    }
    closeRoleGate(true);
    showAllStudentAvatars = false;
    currentGateStep = (preferredRole === 'student' || preferredRole === 'student-profile') ? 'student' : 'choose';
    const modal = document.createElement('div');
    modal.id = 'role-gate-modal';
    modal.className = 'fixed inset-0 z-[180] flex items-start sm:items-center justify-center overflow-y-auto bg-slate-950/70 p-3 sm:p-4 backdrop-blur-sm';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeRoleGate();
    });
    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    renderRoleGateContent(modal);
  }

  function deleteMyStudentData() {
    const oldModal = document.getElementById('delete-my-data-modal');
    if (oldModal) oldModal.remove();

    const curStu = window.state?.student || loadSavedStudent();
    const stuLabel = curStu?.nickname
      ? `${esc(curStu.nickname)}${curStu.class_name ? ` (Lớp ${esc(curStu.class_name)})` : ''}`
      : 'dữ liệu học tập trên thiết bị này';

    const wrap = document.createElement('div');
    wrap.id = 'delete-my-data-modal';
    wrap.className = 'fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs';
    wrap.innerHTML = `
      <div class="relative w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 text-center space-y-4">
        <button type="button" data-dmd-close aria-label="Đóng" class="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition">✕</button>
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 border border-rose-200 text-rose-600">
          <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </div>
        <div>
          <h3 class="text-lg font-extrabold text-slate-900">Xóa dữ liệu của tôi?</h3>
          <p class="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Hệ thống sẽ xóa toàn bộ biệt danh, điểm XP, tiến độ làm bài và phiên đăng nhập của <strong>${stuLabel}</strong> trên máy chủ (nếu đang đăng nhập) và trên trình duyệt này.
          </p>
        </div>
        <div class="flex items-center justify-center gap-2.5 pt-1">
          <button type="button" data-dmd-close class="ui-btn-secondary flex-1">Hủy bỏ</button>
          <button type="button" id="dmd-confirm-btn" class="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md transition">Xóa ngay</button>
        </div>
      </div>
    `;

    const close = () => {
      document.removeEventListener('keydown', onKey);
      wrap.remove();
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    wrap.querySelectorAll('[data-dmd-close]').forEach(b => b.addEventListener('click', close));

    wrap.querySelector('#dmd-confirm-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Đang xóa...';
      try {
        const stuToken = (() => {
          try { return sessionStorage.getItem('dca_student_token') || localStorage.getItem('dca_student_token') || ''; } catch (_) { return ''; }
        })();
        if (stuToken) {
          await fetch('/api/students/me', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${stuToken}` }
          }).catch(() => {});
        }
      } catch (_) {}

      const localKeys = [
        STUDENT_KEY, PROFILES_KEY, ROLE_KEY, USED_NICKS_KEY,
        'dca_student_token', 'dca_creations_v1', 'dca_creative_draft_v1',
        'dca_home_campaign_v1', 'dca_room_results_v1', 'cong_dan_so_v1'
      ];
      localKeys.forEach(k => {
        try { localStorage.removeItem(k); } catch (_) {}
        try { sessionStorage.removeItem(k); } catch (_) {}
      });
      try { sessionStorage.removeItem(SESSION_CONFIRMED_KEY); } catch (_) {}

      if (window.state) {
        window.state.student = null;
        window.state.progressMap = {};
        window.state.rpgMissions = {};
      }
      const nickInp = document.getElementById('input-nickname');
      const clsInp = document.getElementById('input-class');
      if (nickInp) nickInp.value = '';
      if (clsInp) clsInp.value = '';

      applySchoolLevelLock('', '');
      applyRoleUI('guest');
      if (typeof window.switchTab === 'function') window.switchTab('home');
      close();
      toast('Đã xóa sạch toàn bộ dữ liệu học tập của bạn và đưa về chế độ Khách!');
    });

    document.body.appendChild(wrap);
  }

  window.deleteMyStudentData = deleteMyStudentData;
  window.openRoleGate = openRoleGate;
  window.restoreStudentFromStorage = restoreStudentFromStorage;
  window.hasConfirmedRoleForPlay = hasConfirmedRoleForPlay;
  window.requireRoleBeforePlay = requireRoleBeforePlay;
  window.refreshTopbarAccount = () => renderAccountButton(document.body.dataset.activeRole || 'guest');

  document.addEventListener('DOMContentLoaded', () => {
    try { sessionStorage.removeItem(TEACHER_DEMO_KEY); } catch (_) {}
    const params = new URLSearchParams(window.location.search);

    // Chế độ Cổng Giáo viên khi chuyển từ /giaovien về
    if (params.get('portal') === 'teacher') {
      const token = (() => { try { return sessionStorage.getItem(TEACHER_TOKEN_KEY); } catch (_) { return ''; } })();
      if (!token) {
        window.location.href = '/giaovien';
        return;
      }
      try {
        sessionStorage.setItem(ROLE_KEY, 'teacher');
        sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
      } catch (_) {}
      applyRoleUI('teacher');
      if (typeof window.switchTab === 'function') {
        setTimeout(() => window.switchTab('teacher'), 60);
      }
      return;
    }

    // Luồng học sinh quét mã QR vào thẳng phòng lớp
    if (params.get('room')) {
      try {
        sessionStorage.setItem(ROLE_KEY, 'student');
        sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
      } catch (_) {}
      restoreStudentFromStorage();
      applyRoleUI('student');
      return;
    }

    const activeRole = getActiveRole();
    if (activeRole === 'teacher' && sessionStorage.getItem(TEACHER_TOKEN_KEY)) {
      applyRoleUI('teacher');
      return;
    }

    // Chỉ khôi phục hồ sơ học sinh nếu TRONG PHIÊN NÀY người dùng đã chọn vai trò & xác nhận.
    // Ngược lại, luôn khởi đầu ở chế độ Người vãng lai (Khách), chưa đăng nhập tài khoản.
    if (isSessionConfirmed() && activeRole === 'student') {
      const savedStudent = restoreStudentFromStorage();
      applyRoleUI('student');
      if (savedStudent) {
        const lv = detectLevelFromClass(savedStudent.class_name || '');
        if (lv) applySchoolLevelLock(lv, (savedStudent.class_name || '').toUpperCase());
      }
    } else {
      if (window.state) window.state.student = null;
      applySchoolLevelLock('', '');
      applyRoleUI('guest');
    }
  });
})();
