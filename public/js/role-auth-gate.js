/* ==========================================================================
   Tỉnh Táo Online — Cơ chế đăng nhập ban đầu theo vai trò (Học sinh / Giáo viên)
   Tương thích cả khi chạy server Node.js/MySQL lẫn chế độ offline/Canvas.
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
  let selectedTeacherAvatar = loadTeacherAvatar();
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
  let selectedStudentMode = '';

  const RG_ICO = {
    compass: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    school: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/></svg>',
    shield: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    shuffle: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    check: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    key: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    user: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
  };

  async function findRoomByCode(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return null;
    try {
      const resp = await fetch('/api/classes');
      if (resp.ok) {
        const list = await resp.json();
        if (Array.isArray(list)) {
          const hit = list.find(c => String(c.invite_code || '').trim().toUpperCase() === clean);
          if (hit) return hit;
        }
      }
    } catch (_) {}
    try {
      const localList = JSON.parse(localStorage.getItem('dca_classes_v1') || '[]');
      if (Array.isArray(localList)) {
        const hit = localList.find(c => String(c.invite_code || '').trim().toUpperCase() === clean);
        if (hit) return hit;
      }
    } catch (_) {}
    return null;
  }

  const LEVEL_NAMES = {
    tieuhoc: 'Tiểu học (Lớp 1–5)',
    thcs: 'THCS (Lớp 6–9)',
    thpt: 'THPT (Lớp 10–12)'
  };

  function detectLevelFromClass(rawClass) {
    const s = String(rawClass || '').trim().toUpperCase();
    if (!s) return '';
    // Reject obvious invalid leading/standalone grade numbers outside 1-12 (e.g., 0A, 13A1, 99, "Lớp 20")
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
      noteEl.className = 'mb-3 hidden rounded-xl border px-3.5 py-2 text-xs font-bold';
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
          label.classList.remove('opacity-50', 'pointer-events-none', 'cursor-not-allowed', 'grayscale');
          label.classList.add('cursor-pointer');
          card.classList.remove('opacity-60');
          const badge = document.createElement('div');
          badge.className = 'level-lock-badge mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800';
          badge.textContent = className ? `✅ Mở theo lớp ${className}` : '✅ Đang mở';
          card.appendChild(badge);
        } else {
          label.classList.add('opacity-50', 'pointer-events-none', 'cursor-not-allowed', 'grayscale');
          label.classList.remove('cursor-pointer');
          const badge = document.createElement('div');
          badge.className = 'level-lock-badge mt-2 inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-600';
          badge.textContent = '🔒 Đã khóa';
          card.appendChild(badge);
        }
      } else {
        radio.disabled = false;
        label.classList.remove('opacity-50', 'pointer-events-none', 'cursor-not-allowed', 'grayscale');
        label.classList.add('cursor-pointer');
      }
    });

    if (noteEl) {
      if (lockedLevel) {
        noteEl.className = 'mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 flex items-center gap-2';
        noteEl.innerHTML = `<span>🔒</span><span>Theo lớp <strong>${esc(className || '')}</strong>, hệ thống tự động mở cấp <strong>${esc(LEVEL_NAMES[lockedLevel] || lockedLevel)}</strong> và khóa 2 cấp còn lại. Muốn đổi lớp, bấm vào tên tài khoản ở góc trên.</span>`;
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

  let selectedRole = 'student';
  let showAllStudentAvatars = false;
  let showAllTeacherAvatars = false;
  let selectedAvatar = 'stu-01';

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
    el.className = `fixed bottom-5 right-5 z-[250] rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg ${type === 'error' ? 'bg-rose-600' : 'bg-indigo-700'}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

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
      const n = Math.floor(10 + Math.random() * 990); // 10..999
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
    if (hdrAv) hdrAv.innerHTML = renderAvatarHtml(student.avatar || 'stu-01', 26);
    if (hdrNick) hdrNick.textContent = student.nickname || '';
    if (hdrXp) hdrXp.textContent = `${student.xp || 0} XP`;
    if (hdrPlayer) {
      hdrPlayer.classList.remove('hidden');
      hdrPlayer.classList.add('flex');
    }
    const cls = (student.class_name || '').toUpperCase();
    const detected = detectLevelFromClass(cls);
    const lockLv = detected || '';
    if (detected) {
      student.school_level = detected;
      if (window.state) window.state.schoolLevel = detected;
    }
    applySchoolLevelLock(lockLv, cls);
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

  function applyRoleUI(role) {
    const oldSw = document.getElementById('btn-switch-role');
    if (oldSw) oldSw.remove();

    const loginBtn = document.getElementById('nav-login-btn');
    if (!loginBtn) return;

    if (!loginBtn.dataset.rgBound) {
      loginBtn.dataset.rgBound = '1';
      loginBtn.addEventListener('click', () => openRoleGate());
    }

    const stuNav = document.getElementById('student-nav-links');
    const tcNav = document.getElementById('teacher-nav-links');
    const pillNav = document.getElementById('main-pill-nav');
    const stuBadge = document.getElementById('student-mode-badge');
    const tcBadge = document.getElementById('teacher-mode-badge');
    const brandSub = document.getElementById('brand-subtitle');
    const playCta = document.getElementById('nav-play-cta');
    const soundBtn = document.getElementById('sound-toggle');
    const headerPlayer = document.getElementById('header-player');
    const headerInner = document.getElementById('header-inner');
    document.body.dataset.activeRole = role || 'student';

    if (stuNav && tcNav) {
      if (role === 'teacher') {
        stuNav.classList.add('hidden');
        stuNav.classList.remove('flex');
        tcNav.classList.remove('hidden');
        tcNav.classList.add('flex');
        if (pillNav) {
          pillNav.classList.remove('rounded-full', 'py-2');
          pillNav.classList.add('rounded-3xl', 'py-2.5');
          pillNav.style.background = 'linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #4338ca 100%)';
        }
        if (stuBadge) stuBadge.classList.add('hidden');
        if (tcBadge) tcBadge.classList.remove('hidden');
        if (brandSub) brandSub.textContent = 'Không gian quản trị giáo viên · Lớp học · Thống kê · Giáo án';
        if (playCta) playCta.classList.add('hidden');
        if (soundBtn) soundBtn.classList.add('hidden');
        if (headerPlayer) {
          headerPlayer.classList.add('hidden');
          headerPlayer.classList.remove('flex');
        }
        if (headerInner) {
          headerInner.classList.remove('max-w-5xl', 'max-w-6xl');
          headerInner.classList.add('max-w-none');
        }
      } else {
        stuNav.classList.remove('hidden');
        stuNav.classList.add('flex');
        tcNav.classList.add('hidden');
        tcNav.classList.remove('flex');
        if (pillNav) {
          pillNav.classList.add('rounded-full', 'py-2');
          pillNav.classList.remove('rounded-3xl', 'py-2.5');
          pillNav.style.background = '';
        }
        if (stuBadge) {
          stuBadge.classList.remove('hidden');
          const curStu = window.state?.student || loadSavedStudent();
          if (curStu && curStu.study_mode === 'classroom' && curStu.room_code) {
            stuBadge.innerHTML = `${RG_ICO.school}<span>LỚP ${esc(curStu.class_name || '')} · MÃ ${esc(curStu.room_code)}</span>`;
            stuBadge.className = 'inline-flex items-center gap-1.5 rounded-full bg-sky-400/20 border border-sky-300/40 px-3 py-1 text-[10px] font-extrabold tracking-wide text-sky-100';
          } else {
            stuBadge.innerHTML = `${RG_ICO.user}<span>CỔNG HỌC SINH · TỰ DO</span>`;
            stuBadge.className = 'inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/35 px-3 py-1 text-[10px] font-extrabold tracking-wide text-emerald-100';
          }
        }
        if (tcBadge) tcBadge.classList.add('hidden');
        if (brandSub) brandSub.textContent = 'Học mà chơi · Kết nối an toàn · Không tổn thương';
        if (playCta) playCta.classList.remove('hidden');
        if (soundBtn) soundBtn.classList.remove('hidden');
        if (headerPlayer && (window.state?.student?.nickname || loadSavedStudent()?.nickname)) {
          headerPlayer.classList.remove('hidden');
          headerPlayer.classList.add('flex');
        }
        if (headerInner) {
          headerInner.classList.remove('max-w-5xl', 'max-w-6xl');
          headerInner.classList.add('max-w-none');
        }
      }
    }

    if (role === 'teacher') {
      loginBtn.innerHTML = `<span class="inline-flex items-center gap-2">${renderAvatarHtml(loadTeacherAvatar(), 22)}<span>Đổi vai trò / Thoát GV</span></span>`;
      loginBtn.className = 'rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-indigo-800 shadow transition hover:bg-indigo-50 whitespace-nowrap';
    } else if (role === 'student') {
      loginBtn.innerHTML = '<span class="inline-flex items-center gap-1.5"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.1-5.2L20 9.4M20 4.5v4.9h-4.9"/></svg><span>Đổi vai trò</span></span>';
      loginBtn.className = 'rounded-full bg-white/20 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-white/30 whitespace-nowrap';
    } else {
      loginBtn.textContent = 'Đăng nhập';
      loginBtn.className = 'rounded-full bg-white/20 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-white/30 whitespace-nowrap';
    }
    if (role !== 'teacher') {
      const teacherPanel = document.getElementById('tab-teacher');
      if (teacherPanel && !teacherPanel.classList.contains('hidden')) {
        teacherPanel.classList.add('hidden');
        if (typeof window.switchTab === 'function') {
          window.switchTab('home');
        } else {
          document.getElementById('tab-home')?.classList.remove('hidden');
        }
      }
    }
    if (typeof window.applyClassroomRoleFilter === 'function') {
      window.applyClassroomRoleFilter();
    }
  }

  function getActiveRole() {
    try {
      return sessionStorage.getItem(ROLE_KEY) || localStorage.getItem(ROLE_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  let pendingPlayAction = null;
  let roleGateNotice = '';

  function hasConfirmedRoleForPlay() {
    let confirmed = false;
    try { confirmed = sessionStorage.getItem(SESSION_CONFIRMED_KEY) === '1'; } catch (_) {}
    if (!confirmed) return false;
    const role = getActiveRole();
    if (role === 'teacher') {
      try {
        return !!(sessionStorage.getItem(TEACHER_TOKEN_KEY) || sessionStorage.getItem(TEACHER_DEMO_KEY));
      } catch (_) {
        return false;
      }
    }
    const stu = window.state?.student || loadSavedStudent();
    if (!stu || !stu.nickname || !stu.class_name) return false;
    const cls = String(stu.class_name).trim().toUpperCase();
    if (!cls || cls === 'TUDO') return false;
    return !!detectLevelFromClass(cls);
  }

  function requireRoleBeforePlay(onConfirmed, reasonText) {
    if (hasConfirmedRoleForPlay()) {
      if (typeof onConfirmed === 'function') onConfirmed();
      return true;
    }
    pendingPlayAction = (typeof onConfirmed === 'function') ? onConfirmed : null;
    roleGateNotice = reasonText || 'Học sinh bắt buộc chọn vai trò và nhập biệt danh, lớp học trước khi vào làm bài!';
    toast('🔒 ' + roleGateNotice);
    openRoleGate('student');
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

  function renderRoleGateContent(modal) {
    const isStu = selectedRole === 'student';
    const savedStu = window.state?.student || loadSavedStudent() || null;
    const isLegacyGuest = !savedStu?.class_name || String(savedStu.class_name).trim().toUpperCase() === 'TUDO';
    const defNick = isLegacyGuest ? '' : (savedStu?.nickname || '');
    const defCls = isLegacyGuest ? '' : (savedStu?.class_name || '');
    const defRoomCode = isLegacyGuest ? '' : (savedStu?.room_code || '');
    const defStuCode = isLegacyGuest ? '' : (savedStu?.student_code || '');
    if (!selectedStudentMode) {
      selectedStudentMode = (savedStu?.study_mode === 'classroom' && defRoomCode) ? 'classroom' : 'free';
    }
    const isClassMode = selectedStudentMode === 'classroom';
    if (savedStu?.avatar && AVATARS.includes(savedStu.avatar)) {
      selectedAvatar = savedStu.avatar;
    }

    modal.innerHTML = `
      <div class="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-pink-100">
        <!-- Header -->
        <div class="relative overflow-hidden bg-gradient-to-r from-[#14213d] via-[#1d4ed8] to-[#0f766e] px-6 py-6 text-white">
          <div class="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl"></div>
          <div class="relative flex items-center gap-3">
            <img src="assets/logo-tinh-tao-online.png" alt="Tỉnh Táo Online" class="h-14 w-auto max-w-[115px] shrink-0 object-contain drop-shadow-md" />
            <div>
              <h2 class="text-xl sm:text-2xl font-black tracking-tight">Chào mừng đến Tỉnh Táo Online</h2>
              <p class="text-xs sm:text-sm text-white/90">Chọn vai trò của bạn để bắt đầu trải nghiệm an toàn trên không gian mạng.</p>
            </div>
            <button type="button" id="rg-close-btn" title="Đóng để tiếp tục lướt xem" aria-label="Đóng" class="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg font-bold text-white hover:bg-white/25 transition">✕</button>
          </div>
        </div>

        <div class="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          ${roleGateNotice ? `
            <div class="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-bold text-amber-900">
              <span class="text-base leading-none">🔒</span>
              <span>${esc(roleGateNotice)}</span>
            </div>
          ` : ''}
          <!-- Role selector cards -->
          <div class="grid grid-cols-2 gap-3">
            <button type="button" data-rg-role="student" class="rounded-2xl border-2 p-4 text-left transition ${isStu ? 'border-[#1d4ed8] bg-blue-50/80 shadow-sm' : 'border-slate-200 bg-white hover:border-pink-300'}">
              <div class="flex items-center justify-between">
                <span class="text-3xl">🧑‍🎓</span>
                ${isStu ? '<span class="rounded-full bg-[#1d4ed8] px-2.5 py-0.5 text-[11px] font-extrabold text-white">Đang chọn</span>' : ''}
              </div>
              <div class="mt-2 text-sm sm:text-base font-black text-slate-900">Học sinh</div>
              <div class="text-[11px] text-slate-500 mt-0.5">Chơi học, làm nhiệm vụ 5 chủ đề, sáng tạo — ẩn danh.</div>
            </button>

            <button type="button" data-rg-role="teacher" class="rounded-2xl border-2 p-4 text-left transition ${!isStu ? 'border-indigo-600 bg-indigo-50/80 shadow-xs' : 'border-slate-200 bg-white hover:border-indigo-300'}">
              <div class="flex items-center justify-between">
                <span class="text-3xl">👩‍🏫</span>
                ${!isStu ? '<span class="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold text-white">Đang chọn</span>' : ''}
              </div>
              <div class="mt-2 text-sm sm:text-base font-black text-slate-900">Giáo viên</div>
              <div class="text-[11px] text-slate-500 mt-0.5">Tạo phòng QR, xem kết quả, quản lý câu hỏi & giấy khen.</div>
            </button>
          </div>

          ${isStu ? `
            <!-- Student quick profile form -->
            <form id="rg-student-form" class="space-y-4">
              <!-- Chọn chế độ học tập: Học sinh tự do vs Học sinh của lớp -->
              <div>
                <div class="mb-1.5 block text-xs font-extrabold uppercase text-slate-700">Chế độ tham gia học tập</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button type="button" data-rg-stu-mode="free" class="rounded-xl border-2 px-3.5 py-2.5 text-left transition ${!isClassMode ? 'border-[#1e3a8a] bg-blue-50/70 shadow-2xs' : 'border-slate-200 bg-white hover:border-blue-300'}">
                    <div class="flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 text-xs font-extrabold ${!isClassMode ? 'text-[#1e3a8a]' : 'text-slate-800'}">${RG_ICO.compass}<span>Học sinh tự do</span></span>
                      ${!isClassMode ? `<span class="text-[#1e3a8a]">${RG_ICO.check}</span>` : ''}
                    </div>
                    <div class="mt-0.5 text-[11px] text-slate-500">Tự học 5 chủ đề &amp; luyện tập ẩn danh, không cần mã lớp.</div>
                  </button>

                  <button type="button" data-rg-stu-mode="classroom" class="rounded-xl border-2 px-3.5 py-2.5 text-left transition ${isClassMode ? 'border-[#1e3a8a] bg-blue-50/70 shadow-2xs' : 'border-slate-200 bg-white hover:border-blue-300'}">
                    <div class="flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 text-xs font-extrabold ${isClassMode ? 'text-[#1e3a8a]' : 'text-slate-800'}">${RG_ICO.school}<span>Học sinh của lớp</span></span>
                      ${isClassMode ? `<span class="text-[#1e3a8a]">${RG_ICO.check}</span>` : ''}
                    </div>
                    <div class="mt-0.5 text-[11px] text-slate-500">Nhập Mã phòng / Mã HS do giáo viên cấp để vào lớp.</div>
                  </button>
                </div>
              </div>

              <!-- Ô nhập mã phòng lớp khi chọn chế độ Học sinh của lớp -->
              <div id="rg-class-mode-box" class="${isClassMode ? '' : 'hidden '}rounded-2xl border border-blue-200 bg-blue-50/55 p-3.5 space-y-3">
                <div class="flex items-center gap-2 text-xs font-extrabold text-[#1e3a8a]">
                  ${RG_ICO.key}
                  <span>Thông tin phòng lớp do giáo viên cung cấp</span>
                </div>
                <div class="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label for="rg-stu-room-code" class="mb-1 block text-[11px] font-extrabold uppercase text-slate-700">Mã phòng lớp <span class="text-rose-600">*</span></label>
                    <input id="rg-stu-room-code" type="text" maxlength="16" value="${esc(defRoomCode)}" placeholder="VD: 8A1-492" class="h-10 w-full rounded-xl border border-blue-200 bg-white px-3 text-sm font-bold uppercase tracking-wider outline-none focus:border-blue-600" />
                  </div>
                  <div>
                    <label for="rg-stu-code" class="mb-1 block text-[11px] font-extrabold uppercase text-slate-700">Mã HS ẩn danh (nếu có)</label>
                    <input id="rg-stu-code" type="text" maxlength="16" value="${esc(defStuCode)}" placeholder="VD: HS01" class="h-10 w-full rounded-xl border border-blue-200 bg-white px-3 text-sm font-semibold uppercase outline-none focus:border-blue-600" />
                  </div>
                </div>
                <p class="text-[11px] text-slate-600 leading-relaxed">Sau khi xác nhận, hệ thống tự động đưa em vào đúng phòng lớp để làm bộ câu hỏi thầy/cô giao và ghi nhận kết quả cho giáo viên.</p>
              </div>

              <div class="grid gap-3.5 sm:grid-cols-12 items-end">
                <div class="sm:col-span-7">
                  <label for="rg-stu-nick" class="mb-1.5 block text-xs font-extrabold uppercase text-pink-900">Biệt danh ẩn danh</label>
                  <div class="flex gap-2">
                    <input id="rg-stu-nick" type="text" maxlength="20" value="${esc(defNick)}" placeholder="VD: CaoBacSo..." class="h-11 w-full rounded-xl border border-pink-200 bg-white px-3.5 text-sm font-medium outline-none focus:border-pink-500" />
                    <button type="button" id="rg-stu-random" title="Tạo biệt danh ngẫu nhiên" class="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl border border-pink-200 bg-pink-50 text-pink-700 hover:bg-pink-100 active:scale-95 transition">${RG_ICO.shuffle}</button>
                  </div>
                </div>
                <div class="sm:col-span-5">
                  <label for="rg-stu-class" class="mb-1.5 block text-xs font-extrabold uppercase text-pink-900">Lớp${isClassMode ? ' (tự điền theo mã phòng)' : ''}</label>
                  <input id="rg-stu-class" type="text" maxlength="12" value="${esc(defCls)}" placeholder="VD: 3A, 8A1, 11C" class="h-11 w-full rounded-xl border border-pink-200 bg-white px-3.5 text-sm font-medium uppercase outline-none focus:border-pink-500" />
                </div>
                <div id="rg-class-level-hint" role="status" aria-live="polite" class="sm:col-span-12 hidden rounded-xl border px-3 py-2 text-xs font-bold"></div>
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between gap-2">
                  <label class="block text-xs font-extrabold uppercase text-blue-900">Chọn ảnh nhân vật học sinh (${STUDENT_AVATARS.length} mẫu 3D)</label>
                  <button type="button" id="rg-stu-avatar-toggle" class="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white hover:bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-700 transition">
                    <span>${showAllStudentAvatars ? 'Thu gọn' : `Xem thêm (${STUDENT_AVATARS.length})`}</span>
                    <svg class="h-3.5 w-3.5 transition-transform ${showAllStudentAvatars ? 'rotate-180' : ''}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7.5 5 5 5-5"/></svg>
                  </button>
                </div>
                <div class="grid grid-cols-8 gap-1.5 sm:gap-2 ${showAllStudentAvatars ? 'max-h-56 overflow-y-auto' : ''} rounded-2xl border border-blue-100 bg-blue-50/40 p-2" id="rg-avatar-picker">
                  ${(() => {
                    const list = showAllStudentAvatars
                      ? STUDENT_AVATARS
                      : (STUDENT_AVATARS.slice(0, 8).includes(selectedAvatar)
                          ? STUDENT_AVATARS.slice(0, 8)
                          : [...STUDENT_AVATARS.slice(0, 7), selectedAvatar]);
                    return list.map(av => `
                      <button type="button" data-rg-avatar="${av}" class="h-11 sm:h-12 w-full flex items-center justify-center rounded-xl border-2 transition ${selectedAvatar === av ? 'border-blue-600 bg-blue-100 scale-[1.05] shadow-sm ring-2 ring-blue-300' : 'border-transparent bg-white hover:border-blue-300'}">${renderAvatarHtml(av, 36)}</button>
                    `).join('');
                  })()}
                </div>
              </div>

              <div id="rg-stu-err" role="alert" aria-live="assertive" class="hidden rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700"></div>

              <button type="submit" id="rg-stu-submit" class="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#14213d] via-[#1d4ed8] to-[#0f766e] py-3.5 text-sm font-extrabold text-white shadow-lg hover:opacity-95 active:scale-[0.99] transition">
                ${isClassMode ? `${RG_ICO.school}<span>Xác Nhận &amp; Vào Phòng Lớp Học</span>` : `${RG_ICO.check}<span>${defNick ? 'Lưu & Tiếp Tục Tự Học' : 'Xác Nhận & Vào Tự Học Ngay'}</span>`}
              </button>

              <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-semibold text-slate-700 flex items-center gap-2">
                <span class="text-[#1e3a8a]">${RG_ICO.shield}</span>
                <span>Tài khoản sẽ được <strong>tự động ghi nhớ</strong> trên trình duyệt này — hệ thống không yêu cầu tên thật, SĐT, email hay địa chỉ.</span>
              </div>
            </form>
          ` : `
            <!-- Teacher form -->
            <form id="rg-teacher-form" class="space-y-3.5">
              <div>
                <div class="mb-1.5 flex items-center justify-between gap-2">
                  <label class="block text-xs font-extrabold uppercase text-indigo-900">Chọn ảnh đại diện giáo viên (${TEACHER_AVATARS.length} mẫu 3D)</label>
                  <button type="button" id="rg-tc-avatar-toggle" class="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-white hover:bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 transition">
                    <span>${showAllTeacherAvatars ? 'Thu gọn' : `Xem thêm (${TEACHER_AVATARS.length})`}</span>
                    <svg class="h-3.5 w-3.5 transition-transform ${showAllTeacherAvatars ? 'rotate-180' : ''}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7.5 5 5 5-5"/></svg>
                  </button>
                </div>
                <div class="grid grid-cols-8 gap-1.5 sm:gap-2 ${showAllTeacherAvatars ? 'max-h-56 overflow-y-auto' : ''} rounded-2xl border border-indigo-100 bg-indigo-50/40 p-2" id="rg-tc-avatar-picker">
                  ${(() => {
                    const list = showAllTeacherAvatars
                      ? TEACHER_AVATARS
                      : (TEACHER_AVATARS.slice(0, 8).includes(selectedTeacherAvatar)
                          ? TEACHER_AVATARS.slice(0, 8)
                          : [...TEACHER_AVATARS.slice(0, 7), selectedTeacherAvatar]);
                    return list.map(av => `
                      <button type="button" data-rg-tc-avatar="${av}" class="h-11 sm:h-12 w-full flex items-center justify-center rounded-xl border-2 transition ${selectedTeacherAvatar === av ? 'border-indigo-600 bg-indigo-100 scale-[1.05] shadow-sm ring-2 ring-indigo-300' : 'border-transparent bg-white hover:border-indigo-300'}">${renderAvatarHtml(av, 36)}</button>
                    `).join('');
                  })()}
                </div>
              </div>
              <div>
                <label class="mb-1 block text-xs font-extrabold text-slate-700">Tên đăng nhập giáo viên</label>
                <input id="rg-tc-user" type="text" autocomplete="username" placeholder="Nhập tên đăng nhập giáo viên" class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-extrabold text-slate-700">Mật khẩu</label>
                <input id="rg-tc-pass" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu" class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold outline-none focus:border-indigo-500" />
              </div>

              <div id="rg-tc-err" class="hidden rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700"></div>

              <button type="submit" class="w-full rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-600 py-3 text-sm font-extrabold text-white shadow-lg hover:opacity-95 active:scale-[0.99] transition">
                🔐 Đăng nhập Giáo viên
              </button>

              <div class="relative flex items-center py-0.5">
                <div class="flex-grow border-t border-slate-200"></div>
                <span class="mx-3 shrink-0 text-[11px] font-bold text-slate-400">hoặc</span>
                <div class="flex-grow border-t border-slate-200"></div>
              </div>

              <div id="rg-google-btn-wrap" class="flex flex-col items-center gap-2">
                <button type="button" id="rg-tc-google" class="w-full flex items-center justify-center gap-2.5 rounded-2xl border-2 border-slate-200 bg-white py-2.5 text-sm font-extrabold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-indigo-300 active:scale-[0.99] transition">
                  <svg class="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z"/>
                    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/>
                  </svg>
                  <span>Đăng ký / Đăng nhập bằng Google</span>
                </button>
                <div id="rg-google-gsi-slot" class="w-full flex justify-center"></div>
              </div>

              <div id="rg-google-panel" class="hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 p-3.5 space-y-3 text-left">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs border border-slate-200 text-xs font-black text-indigo-700">G</span>
                    <div>
                      <div class="text-xs font-black text-indigo-950">Đăng ký / Đăng nhập Giáo viên bằng Google</div>
                      <div class="text-[10.5px] text-slate-500">Dùng tài khoản Gmail hoặc email trường học để vào ngay Cổng Giáo viên</div>
                    </div>
                  </div>
                  <button type="button" id="rg-google-panel-close" class="rounded-full bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600">✕</button>
                </div>

                <div id="rg-google-saved-list" class="space-y-1.5 hidden"></div>

                <div class="space-y-2">
                  <div>
                    <label class="mb-0.5 block text-[11px] font-extrabold text-slate-700">Email Google giáo viên <span class="text-rose-500">*</span></label>
                    <input id="rg-g-email" type="email" autocomplete="email" placeholder="VD: co.minhanh@gmail.com hoặc gv@truong.edu.vn" class="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500" />
                  </div>
                  <div class="grid gap-2 sm:grid-cols-2">
                    <div>
                      <label class="mb-0.5 block text-[11px] font-extrabold text-slate-700">Họ tên hiển thị <span class="text-rose-500">*</span></label>
                      <input id="rg-g-name" type="text" placeholder="VD: Cô Nguyễn Minh Anh" class="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500" />
                    </div>
                    <div>
                      <label class="mb-0.5 block text-[11px] font-extrabold text-slate-700">Trường / Đơn vị</label>
                      <input id="rg-g-school" type="text" placeholder="VD: THCS Nguyễn Du" class="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500" />
                    </div>
                  </div>
                  <button type="button" id="rg-g-submit" class="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 py-2.5 text-xs font-extrabold text-white shadow-md transition">
                    ✅ Tiếp tục & Đăng ký bằng Google
                  </button>
                </div>

                <details class="rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-[11px]">
                  <summary class="cursor-pointer font-extrabold text-slate-600 hover:text-indigo-700">⚙️ Dùng Google Cloud OAuth thật (nhập Client ID)</summary>
                  <div class="mt-2 space-y-2">
                    <p class="text-[10.5px] leading-relaxed text-slate-500">Nếu bạn đã tạo OAuth Client ID trên <strong>Google Cloud Console</strong>, dán vào đây để bật nút xác thực Google trực tiếp (hoặc thêm <code>GOOGLE_CLIENT_ID=...</code> vào file <code>.env</code> khi chạy server Node.js).</p>
                    <div class="flex gap-1.5">
                      <input id="rg-g-cid-input" type="text" placeholder="123456-xyz.apps.googleusercontent.com" class="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-mono outline-none focus:border-indigo-500" />
                      <button type="button" id="rg-g-cid-save" class="shrink-0 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-[11px] font-extrabold text-white">Lưu</button>
                    </div>
                  </div>
                </details>
              </div>

              <button type="button" id="rg-tc-demo" class="w-full rounded-2xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 transition">
                👁️ Xem thử giao diện Giáo viên (Chế độ Offline / Demo)
              </button>
            </form>
          `}
        </div>
      </div>
    `;

    // Bind close button so users can dismiss and browse freely
    const closeBtn = modal.querySelector('#rg-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => closeRoleGate());

    // Bind role switch
    modal.querySelectorAll('[data-rg-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.rgRole;
        if (chosen === selectedRole) return;
        selectedRole = chosen;
        renderRoleGateContent(modal);
      });
    });

    if (isStu) {
      const nickInput = modal.querySelector('#rg-stu-nick');
      const clsInput = modal.querySelector('#rg-stu-class');
      const roomCodeInput = modal.querySelector('#rg-stu-room-code');
      const stuCodeInput = modal.querySelector('#rg-stu-code');
      const errEl = modal.querySelector('#rg-stu-err');
      const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };

      const preserveAndRerender = () => {
        const curNick = nickInput?.value || '';
        const curCls = clsInput?.value || '';
        const curRoom = roomCodeInput?.value || '';
        const curStuCode = stuCodeInput?.value || '';
        renderRoleGateContent(modal);
        const n2 = modal.querySelector('#rg-stu-nick');
        const c2 = modal.querySelector('#rg-stu-class');
        const r2 = modal.querySelector('#rg-stu-room-code');
        const s2 = modal.querySelector('#rg-stu-code');
        if (n2) n2.value = curNick;
        if (c2) { c2.value = curCls; c2.dispatchEvent(new Event('input')); }
        if (r2) r2.value = curRoom;
        if (s2) s2.value = curStuCode;
      };

      modal.querySelectorAll('[data-rg-stu-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.rgStuMode === 'classroom' ? 'classroom' : 'free';
          if (selectedStudentMode === nextMode) return;
          selectedStudentMode = nextMode;
          preserveAndRerender();
          if (nextMode === 'classroom') {
            modal.querySelector('#rg-stu-room-code')?.focus();
          }
        });
      });

      const hintEl = modal.querySelector('#rg-class-level-hint');
      const updateClassHint = () => {
        const clsVal = String(clsInput.value || '').trim().toUpperCase();
        const lv = detectLevelFromClass(clsVal);
        if (!hintEl) return;
        if (!clsVal) {
          hintEl.classList.add('hidden');
          clsInput.classList.remove('border-rose-500', 'border-emerald-500');
          clsInput.classList.add('border-pink-200');
        } else if (lv) {
          clsInput.classList.remove('border-rose-500', 'border-pink-200');
          clsInput.classList.add('border-emerald-500');
          hintEl.className = 'sm:col-span-12 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800';
          hintEl.textContent = `Lớp ${clsVal} hợp lệ → Tự động mở cấp ${LEVEL_NAMES[lv]} (2 cấp còn lại sẽ bị khóa).`;
          hintEl.classList.remove('hidden');
        } else {
          clsInput.classList.remove('border-emerald-500', 'border-pink-200');
          clsInput.classList.add('border-rose-500');
          hintEl.className = 'sm:col-span-12 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700';
          hintEl.textContent = 'Lớp không hợp lệ! Chỉ chấp nhận Tiểu học (lớp 1–5), THCS (lớp 6–9) hoặc THPT (lớp 10–12).';
          hintEl.classList.remove('hidden');
        }
      };
      clsInput.addEventListener('input', updateClassHint);
      updateClassHint();

      modal.querySelector('#rg-stu-random').addEventListener('click', () => {
        nickInput.value = randomNickname();
        errEl.classList.add('hidden');
      });

      modal.querySelector('#rg-stu-avatar-toggle')?.addEventListener('click', () => {
        showAllStudentAvatars = !showAllStudentAvatars;
        preserveAndRerender();
      });

      modal.querySelectorAll('[data-rg-avatar]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedAvatar = btn.dataset.rgAvatar;
          modal.querySelectorAll('[data-rg-avatar]').forEach(b => {
            const on = b.dataset.rgAvatar === selectedAvatar;
            b.className = `h-11 sm:h-12 w-full flex items-center justify-center rounded-xl border-2 transition ${on ? 'border-blue-600 bg-blue-100 scale-[1.05] shadow-sm ring-2 ring-blue-300' : 'border-transparent bg-white hover:border-blue-300'}`;
          });
        });
      });

      modal.querySelector('#rg-student-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        errEl.classList.add('hidden');

        const isClassroomEntry = selectedStudentMode === 'classroom';
        const rawRoomCode = String(roomCodeInput?.value || '').trim().toUpperCase();
        const stuCode = String(stuCodeInput?.value || '').trim().toUpperCase().slice(0, 16);
        let matchedRoom = null;

        if (isClassroomEntry) {
          if (!rawRoomCode) {
            roomCodeInput?.focus();
            return showErr('Vui lòng nhập Mã phòng lớp do giáo viên cung cấp (hoặc chuyển sang "Học sinh tự do").');
          }
          matchedRoom = await findRoomByCode(rawRoomCode);
          if (!matchedRoom) {
            roomCodeInput?.focus();
            return showErr(`Không tìm thấy phòng lớp có mã "${rawRoomCode}". Em hãy kiểm tra lại mã từ thầy/cô hoặc chọn "Học sinh tự do".`);
          }
          if (matchedRoom.is_open === false) {
            return showErr(`Phòng lớp "${rawRoomCode}" hiện đang tạm đóng bởi giáo viên.`);
          }
        }

        const nickCheck = validateStudentNick(nickInput.value);
        if (nickCheck.error) return showErr(nickCheck.error);
        const nickname = nickCheck.value;

        let class_name = String(clsInput.value || '').trim().toUpperCase();
        if (!class_name && matchedRoom && matchedRoom.class_name) {
          class_name = String(matchedRoom.class_name).trim().toUpperCase();
          if (clsInput) clsInput.value = class_name;
        }
        if (!class_name) {
          clsInput.focus();
          return showErr('Vui lòng nhập lớp (VD: 3A, 8A1, 11C).');
        }
        const detectedLv = detectLevelFromClass(class_name) || (matchedRoom?.school_level || '');
        if (!detectedLv) {
          clsInput.focus();
          return showErr(`Lớp "${class_name}" không hợp lệ! Chỉ chấp nhận lớp 1–5 (Tiểu học), 6–9 (THCS) hoặc 10–12 (THPT).`);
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
          } catch (_) {
            // Fallback offline nếu server chưa bật
          }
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

        student.study_mode = isClassroomEntry ? 'classroom' : 'free';
        student.room_code = isClassroomEntry && matchedRoom ? String(matchedRoom.invite_code || rawRoomCode).toUpperCase() : '';
        student.student_code = isClassroomEntry ? stuCode : '';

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

        if (isClassroomEntry && matchedRoom) {
          if (typeof window.switchTab === 'function') {
            window.switchTab('classroom');
          }
          toast(`Đã vào phòng Lớp ${matchedRoom.class_name} (Mã ${matchedRoom.invite_code}) với chế độ Học sinh của lớp!`);
          if (typeof window.joinClassroomByCode === 'function') {
            setTimeout(() => { window.joinClassroomByCode(matchedRoom.invite_code); }, 100);
          }
        } else {
          if (typeof window.switchTab === 'function') {
            window.switchTab('home');
          }
          toast(`Chào mừng ${nickname} (Lớp ${class_name}${LEVEL_NAMES[school_level] ? ' · ' + LEVEL_NAMES[school_level] : ''}) — Chế độ Học sinh tự do!`);
          if (typeof nextAction === 'function') {
            setTimeout(() => { try { nextAction(); } catch (err) { console.error(err); } }, 120);
          }
        }
      });
    } else {
      modal.querySelector('#rg-teacher-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = modal.querySelector('#rg-tc-err');
        const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
        errEl.classList.add('hidden');

        const username = modal.querySelector('#rg-tc-user').value.trim();
        const password = modal.querySelector('#rg-tc-pass').value;
        if (!username || !password) return showErr('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');

        try {
          const resp = await fetch('/api/teacher/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.token) {
            return showErr(data.error || 'Sai tên đăng nhập hoặc mật khẩu.');
          }
          sessionStorage.setItem(TEACHER_TOKEN_KEY, data.token);
          sessionStorage.setItem(TEACHER_USER_KEY, data.teacher?.username || username);
          sessionStorage.setItem(ROLE_KEY, 'teacher');
          sessionStorage.removeItem(TEACHER_DEMO_KEY);
          try { sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1'); localStorage.setItem(TEACHER_AVATAR_KEY, selectedTeacherAvatar); } catch (_) {}
          applyRoleUI('teacher');
          closeRoleGate();
          if (typeof window.switchTab === 'function') window.switchTab('teacher');
          toast(`Đăng nhập thành công với tài khoản giáo viên ${username}!`);
        } catch (_) {
          showErr('Không kết nối được máy chủ backend (/api/teacher/login). Nếu đang xem bản Demo offline, hãy bấm nút “Xem thử giao diện Giáo viên”.');
        }
      });

      const GOOGLE_TEACHERS_KEY = 'dca_google_teachers_v1';
      const GOOGLE_CID_KEY = 'dca_google_client_id';
      const readGoogleTeachers = () => {
        try {
          const arr = JSON.parse(localStorage.getItem(GOOGLE_TEACHERS_KEY) || '[]');
          return Array.isArray(arr) ? arr : [];
        } catch (_) { return []; }
      };
      const saveGoogleTeacher = (acc) => {
        const list = readGoogleTeachers().filter(x => String(x.email || '').toLowerCase() !== String(acc.email || '').toLowerCase());
        list.unshift(acc);
        try { localStorage.setItem(GOOGLE_TEACHERS_KEY, JSON.stringify(list.slice(0, 8))); } catch (_) {}
      };
      const decodeGoogleJwtPayload = (jwt) => {
        try {
          const part = String(jwt || '').split('.')[1] || '';
          const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
          const bin = atob(b64);
          const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
          return JSON.parse(new TextDecoder().decode(bytes));
        } catch (_) { return null; }
      };
      const completeTeacherGoogleLogin = ({ email, name, school, token, isNew }) => {
        const displayName = (name || email.split('@')[0] || 'Giáo viên').trim();
        try {
          if (token) {
            sessionStorage.setItem(TEACHER_TOKEN_KEY, token);
            sessionStorage.removeItem(TEACHER_DEMO_KEY);
          } else {
            sessionStorage.setItem(TEACHER_DEMO_KEY, '1');
          }
          sessionStorage.setItem(TEACHER_USER_KEY, displayName);
          sessionStorage.setItem('dca_teacher_email', email || '');
          sessionStorage.setItem('dca_teacher_school', school || '');
          sessionStorage.setItem('dca_teacher_provider', 'google');
          sessionStorage.setItem(ROLE_KEY, 'teacher');
          localStorage.setItem(ROLE_KEY, 'teacher');
          sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
          localStorage.setItem(TEACHER_AVATAR_KEY, selectedTeacherAvatar);
        } catch (_) {}
        if (email) {
          saveGoogleTeacher({ email, name: displayName, school: school || '', avatar: selectedTeacherAvatar, updatedAt: Date.now() });
        }
        applyRoleUI('teacher');
        closeRoleGate();
        if (typeof window.switchTab === 'function') window.switchTab('teacher');
        toast(isNew
          ? `🎉 Đã đăng ký & đăng nhập Giáo viên bằng Google (${email})!`
          : `👋 Chào mừng quay lại, ${displayName} (${email})!`);
      };

      const renderSavedGoogleAccounts = () => {
        const box = modal.querySelector('#rg-google-saved-list');
        if (!box) return;
        const list = readGoogleTeachers();
        if (!list.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
        box.classList.remove('hidden');
        box.innerHTML = `<div class="text-[10.5px] font-extrabold uppercase tracking-wide text-indigo-700">Chọn tài khoản Google đã đăng ký</div>` +
          list.map((acc, idx) => `
            <button type="button" data-rg-g-pick="${idx}" class="w-full flex items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50 px-3 py-2 text-left transition">
              <div class="min-w-0">
                <div class="text-xs font-black text-slate-900 truncate">${esc(acc.name || acc.email)}</div>
                <div class="text-[11px] font-semibold text-slate-500 truncate">${esc(acc.email)}${acc.school ? ` · ${esc(acc.school)}` : ''}</div>
              </div>
              <span class="shrink-0 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">Đăng nhập →</span>
            </button>
          `).join('');
        box.querySelectorAll('[data-rg-g-pick]').forEach(btn => {
          btn.addEventListener('click', () => {
            const acc = list[Number(btn.dataset.rgGPick)];
            if (!acc) return;
            if (acc.avatar) selectedTeacherAvatar = acc.avatar;
            completeTeacherGoogleLogin({ email: acc.email, name: acc.name, school: acc.school, token: '', isNew: false });
          });
        });
      };

      const openInlineGooglePanel = () => {
        const panel = modal.querySelector('#rg-google-panel');
        if (!panel) return;
        panel.classList.remove('hidden');
        const cidInput = modal.querySelector('#rg-g-cid-input');
        try { if (cidInput) cidInput.value = localStorage.getItem(GOOGLE_CID_KEY) || ''; } catch (_) {}
        renderSavedGoogleAccounts();
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        modal.querySelector('#rg-g-email')?.focus();
      };

      const startLiveGoogleOAuth = (clientId, errEl, showErr) => {
        if (!window.google?.accounts?.id) {
          openInlineGooglePanel();
          return;
        }
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              const resp = await fetch('/api/teacher/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credential: response.credential })
              });
              const data = await resp.json().catch(() => ({}));
              if (resp.ok && data.token) {
                completeTeacherGoogleLogin({
                  email: data.teacher?.email || '',
                  name: data.teacher?.name || data.teacher?.username || 'Giáo viên',
                  school: '',
                  token: data.token,
                  isNew: Boolean(data.isNew)
                });
                return;
              }
            } catch (_) {
              // Standalone / offline fallback: decode verified Google ID token payload
            }
            const payload = decodeGoogleJwtPayload(response.credential);
            if (payload && payload.email) {
              const existed = readGoogleTeachers().some(x => String(x.email || '').toLowerCase() === String(payload.email).toLowerCase());
              completeTeacherGoogleLogin({
                email: payload.email,
                name: payload.name || payload.email.split('@')[0],
                school: '',
                token: '',
                isNew: !existed
              });
            } else {
              showErr('Không thể đọc thông tin tài khoản Google. Vui lòng thử lại hoặc đăng ký bằng email Google bên dưới.');
              openInlineGooglePanel();
            }
          }
        });
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            const slot = modal.querySelector('#rg-google-gsi-slot');
            if (slot) {
              slot.innerHTML = '';
              window.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: 320, text: 'continue_with', shape: 'pill' });
            }
          }
        });
      };

      modal.querySelector('#rg-google-panel-close')?.addEventListener('click', () => {
        modal.querySelector('#rg-google-panel')?.classList.add('hidden');
      });

      modal.querySelector('#rg-g-submit')?.addEventListener('click', () => {
        const errEl = modal.querySelector('#rg-tc-err');
        const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
        errEl.classList.add('hidden');
        const email = (modal.querySelector('#rg-g-email')?.value || '').trim().toLowerCase();
        const name = (modal.querySelector('#rg-g-name')?.value || '').trim();
        const school = (modal.querySelector('#rg-g-school')?.value || '').trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          modal.querySelector('#rg-g-email')?.focus();
          return showErr('⚠️ Vui lòng nhập địa chỉ Email Google hợp lệ (VD: giaovien@gmail.com).');
        }
        if (!name || name.length < 2) {
          modal.querySelector('#rg-g-name')?.focus();
          return showErr('⚠️ Vui lòng nhập họ tên hiển thị của giáo viên.');
        }
        const existed = readGoogleTeachers().some(x => String(x.email || '').toLowerCase() === email);
        completeTeacherGoogleLogin({ email, name, school, token: '', isNew: !existed });
      });

      modal.querySelector('#rg-g-cid-save')?.addEventListener('click', () => {
        const errEl = modal.querySelector('#rg-tc-err');
        const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
        errEl.classList.add('hidden');
        const cid = (modal.querySelector('#rg-g-cid-input')?.value || '').trim();
        if (!cid || !cid.includes('.apps.googleusercontent.com')) {
          return showErr('⚠️ Client ID cần có định dạng *.apps.googleusercontent.com (lấy từ Google Cloud Console).');
        }
        try { localStorage.setItem(GOOGLE_CID_KEY, cid); } catch (_) {}
        toast('✅ Đã lưu Google Client ID! Đang khởi chạy Google OAuth...');
        startLiveGoogleOAuth(cid, errEl, showErr);
      });

      modal.querySelector('#rg-tc-google')?.addEventListener('click', async () => {
        const errEl = modal.querySelector('#rg-tc-err');
        const showErr = (m) => { errEl.textContent = m; errEl.classList.remove('hidden'); };
        errEl.classList.add('hidden');
        let clientId = '';
        try { clientId = (localStorage.getItem(GOOGLE_CID_KEY) || '').trim(); } catch (_) {}
        if (!clientId) {
          try {
            if (window.DCA_STANDALONE_PREVIEW || location.protocol === 'file:' || location.href.startsWith('about:')) throw new Error('offline');
            const cfgResp = await fetch('/api/config/google');
            const cfg = await cfgResp.json().catch(() => ({}));
            if (cfgResp.ok && cfg.enabled && cfg.clientId) {
              clientId = String(cfg.clientId).trim();
            }
          } catch (_) {
            // Standalone / offline mode: fall through to inline Google registration panel
          }
        }
        if (clientId && window.google?.accounts?.id) {
          startLiveGoogleOAuth(clientId, errEl, showErr);
        } else {
          openInlineGooglePanel();
        }
      });

      modal.querySelector('#rg-tc-avatar-toggle')?.addEventListener('click', () => {
        const curUser = modal.querySelector('#rg-tc-user')?.value || '';
        const curPass = modal.querySelector('#rg-tc-pass')?.value || '';
        showAllTeacherAvatars = !showAllTeacherAvatars;
        renderRoleGateContent(modal);
        const u2 = modal.querySelector('#rg-tc-user');
        const p2 = modal.querySelector('#rg-tc-pass');
        if (u2) u2.value = curUser;
        if (p2) p2.value = curPass;
      });

      modal.querySelectorAll('[data-rg-tc-avatar]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedTeacherAvatar = btn.dataset.rgTcAvatar;
          try { localStorage.setItem(TEACHER_AVATAR_KEY, selectedTeacherAvatar); } catch (_) {}
          modal.querySelectorAll('[data-rg-tc-avatar]').forEach(b => {
            const on = b.dataset.rgTcAvatar === selectedTeacherAvatar;
            b.className = `h-11 sm:h-12 w-full flex items-center justify-center rounded-xl border-2 transition ${on ? 'border-indigo-600 bg-indigo-100 scale-[1.05] shadow-sm ring-2 ring-indigo-300' : 'border-transparent bg-white hover:border-indigo-300'}`;
          });
        });
      });

      modal.querySelector('#rg-tc-demo').addEventListener('click', () => {
        try {
          sessionStorage.setItem(ROLE_KEY, 'teacher');
          sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
          sessionStorage.setItem(TEACHER_DEMO_KEY, '1');
          sessionStorage.setItem(TEACHER_USER_KEY, 'Giáo viên (Demo)');
          localStorage.setItem(TEACHER_AVATAR_KEY, selectedTeacherAvatar);
        } catch (_) {}
        applyRoleUI('teacher');
        closeRoleGate();
        if (typeof window.switchTab === 'function') window.switchTab('teacher');
        toast('Đã vào chế độ xem thử Giáo viên (Offline/Demo).');
      });
    }
  }

  function openRoleGate(preferredRole) {
    closeRoleGate(true);
    if (preferredRole === 'teacher' || preferredRole === 'student') {
      selectedRole = preferredRole;
    }
    showAllStudentAvatars = false;
    showAllTeacherAvatars = false;
    const modal = document.createElement('div');
    modal.id = 'role-gate-modal';
    modal.className = 'fixed inset-0 z-[180] flex items-start sm:items-center justify-center overflow-y-auto bg-slate-950/78 p-3 sm:p-4 backdrop-blur-md';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeRoleGate();
    });
    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    renderRoleGateContent(modal);
  }
  window.openRoleGate = openRoleGate;
  window.restoreStudentFromStorage = restoreStudentFromStorage;
  window.hasConfirmedRoleForPlay = hasConfirmedRoleForPlay;
  window.requireRoleBeforePlay = requireRoleBeforePlay;

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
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
    const savedStudent = restoreStudentFromStorage();

    if (activeRole === 'teacher' && (sessionStorage.getItem(TEACHER_TOKEN_KEY) || sessionStorage.getItem(TEACHER_DEMO_KEY))) {
      applyRoleUI('teacher');
      return;
    }
    if (savedStudent) {
      applyRoleUI('student');
      const lv = detectLevelFromClass(savedStudent.class_name || '');
      if (lv) applySchoolLevelLock(lv, (savedStudent.class_name || '').toUpperCase());
      return;
    }

    // Không hiện liền khung xác nhận vai trò khi mới vào trang — cho phép người dùng tự do lướt xem trước
    applyRoleUI('student');
  });
})();
