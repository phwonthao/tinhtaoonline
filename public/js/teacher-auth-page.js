'use strict';

(() => {
  const ROLE_KEY = 'dca_active_role';
  const TEACHER_TOKEN_KEY = 'dca_teacher_token';
  const TEACHER_USER_KEY = 'dca_teacher_username';
  const SESSION_CONFIRMED_KEY = 'dca_role_confirmed_session';

  const errEl = document.getElementById('gv-alert-err');
  const okEl = document.getElementById('gv-alert-ok');
  const tabLogin = document.getElementById('gv-tab-login');
  const tabReg = document.getElementById('gv-tab-register');
  const loginForm = document.getElementById('gv-login-form');
  const regForm = document.getElementById('gv-register-form');
  const headingEl = document.getElementById('gv-form-heading');
  const subEl = document.getElementById('gv-form-sub');

  // Trạng thái đăng ký bằng Google (2 bước)
  let pendingGoogleCred = '';
  let pendingGoogleEmail = '';

  const EYE_OPEN_SVG = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_SVG = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';

  function bindPasswordToggle(inputId, btnId) {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    if (!input || !btn) return;
    btn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.innerHTML = showing ? EYE_OPEN_SVG : EYE_OFF_SVG;
      btn.setAttribute('aria-pressed', String(!showing));
    });
  }
  bindPasswordToggle('gv-pass', 'gv-pass-toggle');
  bindPasswordToggle('gv-reg-pass', 'gv-reg-pass-toggle');

  function clearAlerts() {
    if (errEl) errEl.classList.add('hidden');
    if (okEl) okEl.classList.add('hidden');
  }
  function showErr(msg) {
    clearAlerts();
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    }
  }
  function showOk(msg) {
    clearAlerts();
    if (okEl) {
      okEl.textContent = msg;
      okEl.classList.remove('hidden');
    }
  }

  // Theme toggle sync with main site
  const themeBtn = document.getElementById('gv-theme-toggle');
  const applyDark = (dark) => {
    document.body.classList.toggle('app-dark', dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeBtn) themeBtn.setAttribute('aria-checked', String(!!dark));
    document.querySelectorAll('.dark-title').forEach((el) => {
      el.style.color = dark ? '#f8fafc' : '#0f172a';
    });
    try { localStorage.setItem('dca_site_theme_dark', dark ? '1' : '0'); } catch (_) {}
  };
  try { applyDark(localStorage.getItem('dca_site_theme_dark') === '1'); } catch (_) {}
  themeBtn?.addEventListener('click', () => applyDark(!document.body.classList.contains('app-dark')));

  // Already logged in as teacher -> redirect if token valid
  (async () => {
    try {
      const existingToken = sessionStorage.getItem(TEACHER_TOKEN_KEY);
      if (existingToken) {
        const r = await fetch('/api/teacher/me', { headers: { Authorization: `Bearer ${existingToken}` } });
        if (r.ok) {
          const data = await r.json().catch(() => ({}));
          if (data.teacher?.full_name) {
            sessionStorage.setItem(TEACHER_USER_KEY, data.teacher.full_name);
          }
          if (data.teacher?.school_name) {
            sessionStorage.setItem('dca_teacher_school', data.teacher.school_name);
          }
          sessionStorage.setItem(ROLE_KEY, 'teacher');
          window.location.href = '/?portal=teacher';
        }
      }
    } catch (_) {}
  })();

  function resetGoogleRegistrationState() {
    pendingGoogleCred = '';
    pendingGoogleEmail = '';
    document.getElementById('gv-reg-google-box')?.classList.remove('hidden');
    document.getElementById('gv-reg-google-verified')?.classList.add('hidden');
    document.getElementById('gv-reg-divider')?.classList.remove('hidden');
    const slot = document.getElementById('gv-reg-google-slot');
    if (slot) slot.innerHTML = '';

    const regUser = document.getElementById('gv-reg-user');
    const regPass = document.getElementById('gv-reg-pass');
    const passLabel = document.getElementById('gv-reg-pass-label');
    const passHint = document.getElementById('gv-reg-pass-hint');
    if (regUser) {
      regUser.readOnly = false;
      regUser.value = '';
      delete regUser.dataset.userTyped;
    }
    if (regPass) {
      regPass.required = true;
      regPass.minLength = 6;
      regPass.placeholder = 'Tạo mật khẩu bảo mật cho tài khoản';
      regPass.value = '';
      delete regPass.dataset.userTyped;
    }
    if (passLabel) passLabel.innerHTML = 'Mật khẩu đăng nhập <span class="text-rose-500">*</span>';
    if (passHint) passHint.textContent = 'Tối thiểu 6 ký tự';
  }

  function applyGoogleVerifiedStep(credential, preview) {
    pendingGoogleCred = credential;
    pendingGoogleEmail = preview.email || '';

    document.getElementById('gv-reg-google-box')?.classList.add('hidden');
    document.getElementById('gv-reg-divider')?.classList.add('hidden');
    const box = document.getElementById('gv-reg-google-verified');
    if (box) box.classList.remove('hidden');

    const pic = document.getElementById('gv-reg-g-pic');
    if (pic) {
      if (preview.picture) {
        pic.src = preview.picture;
        pic.classList.remove('hidden');
      } else {
        pic.classList.add('hidden');
      }
    }
    const emailEl = document.getElementById('gv-reg-g-email');
    if (emailEl) emailEl.textContent = preview.email || '';

    const regName = document.getElementById('gv-reg-name');
    const regSchool = document.getElementById('gv-reg-school');
    const regUser = document.getElementById('gv-reg-user');
    const regPass = document.getElementById('gv-reg-pass');
    const passLabel = document.getElementById('gv-reg-pass-label');
    const passHint = document.getElementById('gv-reg-pass-hint');

    if (regName && preview.suggested_name) {
      regName.value = preview.suggested_name;
      regName.focus();
      regName.select();
    }
    if (regSchool && preview.school_name) {
      regSchool.value = preview.school_name;
    }
    if (regUser) {
      regUser.value = preview.email || '';
      regUser.readOnly = true;
      regUser.dataset.userTyped = '1';
    }
    if (regPass) {
      regPass.required = false;
      regPass.removeAttribute('minlength');
      regPass.placeholder = 'Không bắt buộc nếu đăng nhập bằng Google';
      regPass.value = '';
    }
    if (passLabel) passLabel.textContent = 'Mật khẩu dự phòng (tùy chọn)';
    if (passHint) passHint.textContent = 'Để trống nếu chỉ dùng Google';
  }

  document.getElementById('gv-reg-g-clear')?.addEventListener('click', () => {
    clearAlerts();
    resetGoogleRegistrationState();
  });

  function setActiveTab(mode) {
    clearAlerts();
    const isLogin = mode === 'login';
    loginForm?.classList.toggle('hidden', !isLogin);
    regForm?.classList.toggle('hidden', isLogin);
    if (tabLogin && tabReg) {
      tabLogin.classList.toggle('is-active', isLogin);
      tabLogin.setAttribute('aria-selected', String(isLogin));
      tabReg.classList.toggle('is-active', !isLogin);
      tabReg.setAttribute('aria-selected', String(!isLogin));
    }
    if (headingEl) {
      headingEl.textContent = isLogin ? 'Chào mừng thầy/cô trở lại' : 'Đăng ký tài khoản Giáo viên';
    }
    if (subEl) {
      subEl.textContent = isLogin
        ? 'Đăng nhập bằng tài khoản Giáo viên đã được duyệt để quản lý lớp học.'
        : 'Chọn tài khoản Google hoặc nhập thông tin để gửi hồ sơ chờ Admin duyệt.';
    }
    if (!isLogin && !pendingGoogleCred) {
      const regUser = document.getElementById('gv-reg-user');
      const regPass = document.getElementById('gv-reg-pass');
      if (regUser && !regUser.dataset.userTyped) regUser.value = '';
      if (regPass && !regPass.dataset.userTyped) regPass.value = '';
    }
  }

  ['gv-reg-user', 'gv-reg-pass'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => { el.dataset.userTyped = '1'; });
    }
  });

  tabLogin?.addEventListener('click', () => setActiveTab('login'));
  tabReg?.addEventListener('click', () => setActiveTab('register'));
  document.getElementById('gv-switch-to-reg')?.addEventListener('click', () => setActiveTab('register'));
  document.getElementById('gv-switch-to-login')?.addEventListener('click', () => setActiveTab('login'));

  function finishTeacherSignIn(token, teacherObj, fallbackName) {
    const displayName = teacherObj?.full_name || teacherObj?.username || fallbackName || 'Giáo viên';
    const email = teacherObj?.email || '';
    const school = teacherObj?.school_name || '';
    try {
      sessionStorage.setItem(TEACHER_TOKEN_KEY, token);
      sessionStorage.setItem(TEACHER_USER_KEY, displayName);
      sessionStorage.setItem(ROLE_KEY, 'teacher');
      sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
      sessionStorage.removeItem('dca_teacher_demo');
      if (email) sessionStorage.setItem('dca_teacher_email', email);
      if (school) sessionStorage.setItem('dca_teacher_school', school);
    } catch (_) {}
    window.location.href = '/?portal=teacher';
  }

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();
    const username = (document.getElementById('gv-user')?.value || '').trim();
    const password = document.getElementById('gv-pass')?.value || '';
    if (!username || !password) return showErr('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');

    const btn = document.getElementById('gv-login-btn');
    if (btn) btn.disabled = true;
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
      finishTeacherSignIn(data.token, data.teacher, username);
    } catch (_) {
      showErr('Không kết nối được máy chủ xác thực. Vui lòng kiểm tra kết nối mạng và thử lại.');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  regForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();
    const full_name = (document.getElementById('gv-reg-name')?.value || '').trim();
    const school_name = (document.getElementById('gv-reg-school')?.value || '').trim();
    const username = (document.getElementById('gv-reg-user')?.value || '').trim();
    const password = document.getElementById('gv-reg-pass')?.value || '';

    if (!full_name || !school_name) {
      return showErr('Vui lòng điền đầy đủ Họ và tên giáo viên và Trường / Đơn vị công tác.');
    }

    const btn = document.getElementById('gv-reg-btn');
    if (btn) btn.disabled = true;
    try {
      if (pendingGoogleCred) {
        if (password && password.length < 6) {
          return showErr('Nếu đặt mật khẩu dự phòng, mật khẩu phải có tối thiểu 6 ký tự.');
        }
        const resp = await fetch('/api/teacher/register-google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: pendingGoogleCred, full_name, school_name, password })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          return showErr(data.error || 'Không gửi được hồ sơ đăng ký bằng Google.');
        }
        showOk(data.message || `Đã gửi hồ sơ đăng ký cho ${full_name} (${pendingGoogleEmail})! Vui lòng chờ Quản trị viên phê duyệt.`);
        regForm.reset();
        resetGoogleRegistrationState();
        return;
      }

      if (!username || password.length < 6) {
        return showErr('Vui lòng điền đầy đủ Tên đăng nhập / Email và Mật khẩu (tối thiểu 6 ký tự).');
      }
      const resp = await fetch('/api/teacher/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name, school_name, username, password })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return showErr(data.error || 'Không gửi được hồ sơ đăng ký.');
      }
      showOk(data.message || 'Đã gửi hồ sơ đăng ký Giáo viên! Vui lòng chờ Quản trị viên phê duyệt.');
      regForm.reset();
    } catch (_) {
      showErr('Không kết nối được máy chủ để gửi yêu cầu đăng ký.');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  async function launchGoogleAccountPicker(slotId, onCredential, btnText) {
    clearAlerts();
    try {
      const cfgResp = await fetch('/api/config/google');
      const cfg = await cfgResp.json().catch(() => ({}));
      if (!cfgResp.ok || !cfg.enabled || !cfg.clientId) {
        return showErr('Hệ thống chưa cấu hình GOOGLE_CLIENT_ID trong trang Quản trị (/admin). Vui lòng đăng ký hoặc đăng nhập bằng tài khoản thường.');
      }
      if (!window.google?.accounts?.id) {
        return showErr('Thư viện Google Sign-In chưa tải xong. Vui lòng đợi vài giây rồi thử lại.');
      }
      window.google.accounts.id.initialize({
        client_id: String(cfg.clientId).trim(),
        auto_select: false,
        callback: onCredential
      });
      const slot = document.getElementById(slotId);
      if (slot) {
        slot.innerHTML = '';
        window.google.accounts.id.renderButton(slot, {
          theme: 'outline',
          size: 'large',
          width: 340,
          text: btnText || 'continue_with',
          shape: 'pill'
        });
      }
      window.google.accounts.id.prompt();
    } catch (_) {
      showErr('Không kết nối được máy chủ để kiểm tra cấu hình Google OAuth.');
    }
  }

  // Đăng nhập bằng Google (Tab 1)
  document.getElementById('gv-google-btn')?.addEventListener('click', () => {
    launchGoogleAccountPicker('gv-google-slot', async (response) => {
      try {
        const resp = await fetch('/api/teacher/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.token) {
          return showErr(data.error || 'Email Google này chưa được Quản trị viên phê duyệt.');
        }
        finishTeacherSignIn(data.token, data.teacher, 'Giáo viên');
      } catch (_) {
        showErr('Không kết nối được máy chủ xác thực Google.');
      }
    }, 'signin_with');
  });

  // Đăng ký bằng Google — Bước 1 chọn tài khoản Google, Bước 2 nhập tên GV & trường (Tab 2)
  document.getElementById('gv-reg-google-btn')?.addEventListener('click', () => {
    launchGoogleAccountPicker('gv-reg-google-slot', async (response) => {
      try {
        const resp = await fetch('/api/teacher/google/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          return showErr(data.error || 'Không xác thực được tài khoản Google vừa chọn.');
        }
        if (data.exists && data.status === 'active' && data.is_active === 1) {
          showErr(`Email ${data.email} đã được kích hoạt từ trước. Thầy/cô hãy chuyển sang tab "Đăng nhập" và chọn đăng nhập bằng Google nhé!`);
          return;
        }
        if (data.exists && data.status === 'locked') {
          showErr(`Tài khoản ${data.email} đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.`);
          return;
        }
        applyGoogleVerifiedStep(response.credential, data);
        if (data.exists && data.status === 'pending') {
          showOk(`Email ${data.email} đã có hồ sơ chờ duyệt. Thầy/cô có thể cập nhật lại Họ tên hiển thị & Trường công tác rồi bấm gửi.`);
        }
      } catch (_) {
        showErr('Không kết nối được máy chủ để kiểm tra tài khoản Google.');
      }
    }, 'signup_with');
  });
})();
