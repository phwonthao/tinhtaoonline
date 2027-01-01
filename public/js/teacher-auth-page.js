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
      tabLogin.className = isLogin
        ? 'rounded-lg bg-white py-2 text-xs sm:text-sm font-bold text-slate-900 shadow-2xs transition'
        : 'rounded-lg py-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition';
      tabReg.className = !isLogin
        ? 'rounded-lg bg-white py-2 text-xs sm:text-sm font-bold text-slate-900 shadow-2xs transition'
        : 'rounded-lg py-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition';
    }
  }
  tabLogin?.addEventListener('click', () => setActiveTab('login'));
  tabReg?.addEventListener('click', () => setActiveTab('register'));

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
