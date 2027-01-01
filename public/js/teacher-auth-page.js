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

  // Already logged in as teacher -> offer instant redirect if token valid
  (async () => {
    try {
      const existingToken = sessionStorage.getItem(TEACHER_TOKEN_KEY);
      if (existingToken) {
        const r = await fetch('/api/teacher/me', { headers: { Authorization: `Bearer ${existingToken}` } });
        if (r.ok) {
          sessionStorage.setItem(ROLE_KEY, 'teacher');
          window.location.href = '/?portal=teacher';
        }
      }
    } catch (_) {}
  })();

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
        ? 'Đăng nhập bằng tài khoản Giáo viên đã được cấp để quản lý lớp học.'
        : 'Tạo hồ sơ mới để truy cập công cụ tạo phòng QR, bảng điểm và kho giáo án.';
    }
    // Clear any unwanted browser autofill on Register tab
    if (!isLogin) {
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

  function finishTeacherSignIn(token, displayName, email) {
    try {
      sessionStorage.setItem(TEACHER_TOKEN_KEY, token);
      sessionStorage.setItem(TEACHER_USER_KEY, displayName || 'Giáo viên');
      sessionStorage.setItem(ROLE_KEY, 'teacher');
      sessionStorage.setItem(SESSION_CONFIRMED_KEY, '1');
      sessionStorage.removeItem('dca_teacher_demo');
      if (email) sessionStorage.setItem('dca_teacher_email', email);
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
      finishTeacherSignIn(data.token, data.teacher?.full_name || data.teacher?.username || username, '');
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
    if (!full_name || !school_name || !username || password.length < 6) {
      return showErr('Vui lòng điền đầy đủ Họ tên, Trường công tác, Tên đăng nhập và Mật khẩu (tối thiểu 6 ký tự).');
    }

    const btn = document.getElementById('gv-reg-btn');
    if (btn) btn.disabled = true;
    try {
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

  document.getElementById('gv-google-btn')?.addEventListener('click', async () => {
    clearAlerts();
    try {
      const cfgResp = await fetch('/api/config/google');
      const cfg = await cfgResp.json().catch(() => ({}));
      if (!cfgResp.ok || !cfg.enabled || !cfg.clientId) {
        return showErr('Hệ thống chưa cấu hình GOOGLE_CLIENT_ID trong trang Quản trị (/admin). Vui lòng đăng nhập bằng tài khoản được cấp.');
      }
      if (!window.google?.accounts?.id) {
        return showErr('Thư viện Google Sign-In chưa tải xong. Vui lòng đợi vài giây rồi thử lại.');
      }
      window.google.accounts.id.initialize({
        client_id: String(cfg.clientId).trim(),
        callback: async (response) => {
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
            finishTeacherSignIn(data.token, data.teacher?.full_name || data.teacher?.username || 'Giáo viên', data.teacher?.email || '');
          } catch (_) {
            showErr('Không kết nối được máy chủ xác thực Google.');
          }
        }
      });
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const slot = document.getElementById('gv-google-slot');
          if (slot) {
            slot.innerHTML = '';
            window.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: 320, text: 'continue_with', shape: 'pill' });
          }
        }
      });
    } catch (_) {
      showErr('Không kết nối được máy chủ để kiểm tra cấu hình Google OAuth.');
    }
  });
})();
