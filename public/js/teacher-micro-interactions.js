/* ==========================================================================
   TỈNH TÁO ONLINE — TEACHER PORTAL MICRO-INTERACTIONS ENGINE
   Pure Vanilla JS · Zero external libraries · 100% non-invasive
   Preserves all existing logic, handlers, routing, and real data.
   ========================================================================== */
(function () {
  'use strict';

  const REDUCED_MOTION = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isTeacherMode() {
    return document.body && document.body.classList.contains('role-teacher');
  }

  /* ------------------------------------------------------------------------
     1. TOP-RIGHT TOAST NOTIFICATIONS (Success check / Error warning)
     Only called by real actions via teacher-portal.js toast()
     ------------------------------------------------------------------------ */
  function ensureToastStack() {
    let stack = document.getElementById('tp-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'tp-toast-stack';
      stack.className = 'tp-toast-stack';
      stack.setAttribute('aria-live', 'polite');
      stack.setAttribute('aria-atomic', 'false');
      document.body.appendChild(stack);
    }
    return stack;
  }

  window.tpShowToast = function (message, type) {
    if (!message) return;
    if (typeof window.showToast === 'function') {
      const arg = (type === 'error' || type === true) ? 'error' : ((type === 'warning' || type === 'warn') ? 'warning' : false);
      window.showToast(String(message), arg);
      return;
    }
    const isError = type === 'error' || type === true;
    const isWarn = type === 'warning' || type === 'warn';
    const variant = isError ? 'error' : isWarn ? 'warning' : 'success';
    const duration = isError ? 4400 : 3200;

    const stack = ensureToastStack();
    // Keep at most 4 stacked toasts
    while (stack.children.length >= 4) {
      stack.firstElementChild?.remove();
    }

    const iconSvg =
      variant === 'success'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" class="tp-toast-svg"><path d="M20 6L9 17l-5-5"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="tp-toast-svg"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';

    const toastEl = document.createElement('div');
    toastEl.className = `tp-toast tp-toast-${variant}`;
    toastEl.setAttribute('role', isError ? 'alert' : 'status');

    const iconWrap = document.createElement('span');
    iconWrap.className = 'tp-toast-icon';
    iconWrap.innerHTML = iconSvg;

    const body = document.createElement('div');
    body.className = 'tp-toast-msg';
    body.textContent = String(message);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tp-toast-close';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.textContent = '✕';

    const progress = document.createElement('div');
    progress.className = 'tp-toast-bar';
    progress.style.animationDuration = `${duration}ms`;

    toastEl.appendChild(iconWrap);
    toastEl.appendChild(body);
    toastEl.appendChild(closeBtn);
    toastEl.appendChild(progress);
    stack.appendChild(toastEl);

    let closed = false;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      toastEl.classList.add('tp-toast-exit');
      setTimeout(() => toastEl.remove(), 240);
    };

    closeBtn.addEventListener('click', dismiss);
    const timer = setTimeout(dismiss, duration);
    toastEl.addEventListener('pointerenter', () => {
      progress.style.animationPlayState = 'paused';
      clearTimeout(timer);
    }, { once: true });
    toastEl.addEventListener('pointerleave', () => {
      progress.style.animationPlayState = 'running';
      setTimeout(dismiss, 1400);
    }, { once: true });
  };

  /* ------------------------------------------------------------------------
     2. BUTTON RIPPLE EFFECT (Non-blocking pointerdown)
     ------------------------------------------------------------------------ */
  document.addEventListener('pointerdown', (e) => {
    if (!isTeacherMode() || REDUCED_MOTION()) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const btn = e.target.closest(
      '#teacher-portal-shell button:not(:disabled), #teacher-nav-links button:not(:disabled), #app-topbar button:not(:disabled), [id^="tp-"][id$="-modal"] button:not(:disabled)'
    );
    if (!btn || btn.classList.contains('tp-toast-close')) return;

    const rect = btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const size = Math.max(rect.width, rect.height) * 1.45;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'tp-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    btn.classList.add('tp-ripple-host');
    btn.appendChild(ripple);

    const cleanup = () => ripple.remove();
    ripple.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, 560);
  }, { passive: true });

  /* ------------------------------------------------------------------------
     3. FORM INPUT FOCUS LABELS, VALIDATION SHAKE & SUBMIT MICRO-FEEDBACK
     ------------------------------------------------------------------------ */
  document.addEventListener('focusin', (e) => {
    if (!isTeacherMode()) return;
    const field = e.target.closest('input, select, textarea');
    if (!field) return;
    const group = field.closest('div, label');
    if (group) group.classList.add('tp-field-focused');
  }, true);

  document.addEventListener('focusout', (e) => {
    const field = e.target.closest('input, select, textarea');
    if (!field) return;
    const group = field.closest('div, label');
    if (group) group.classList.remove('tp-field-focused');
  }, true);

  document.addEventListener('invalid', (e) => {
    if (!isTeacherMode()) return;
    const field = e.target;
    if (!field || !field.classList) return;
    field.classList.remove('tp-input-error');
    void field.offsetWidth;
    field.classList.add('tp-input-error');
  }, true);

  document.addEventListener('input', (e) => {
    const field = e.target;
    if (field && field.classList && field.classList.contains('tp-input-error')) {
      field.classList.remove('tp-input-error');
    }
  }, true);

  document.addEventListener('submit', (e) => {
    if (!isTeacherMode()) return;
    const form = e.target;
    if (!form || !form.matches) return;
    if (!form.closest('#teacher-portal-shell') && !form.closest('[id^="tp-"][id$="-modal"]')) return;

    const submitBtn = form.querySelector('button[type="submit"]:not(:disabled)');
    if (!submitBtn) return;

    // Only show micro loading/success if browser validity passes
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) return;

    submitBtn.classList.add('tp-btn-loading');
    setTimeout(() => {
      if (!document.body.contains(submitBtn)) return;
      submitBtn.classList.remove('tp-btn-loading');
      submitBtn.classList.add('tp-btn-success');
      setTimeout(() => {
        if (document.body.contains(submitBtn)) {
          submitBtn.classList.remove('tp-btn-success');
        }
      }, 900);
    }, 260);
  }, { passive: true });

  /* ------------------------------------------------------------------------
     4. FLOATING TOOLTIP ON ICON HOVER (Non-blocking)
     ------------------------------------------------------------------------ */
  let tooltipEl = null;
  let activeTipHost = null;

  function ensureTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'tp-tooltip-portal';
      tooltipEl.className = 'tp-tooltip-portal';
      tooltipEl.setAttribute('role', 'tooltip');
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function showTooltip(host) {
    if (!isTeacherMode() || !host) return;
    const text = host.getAttribute('data-tp-tooltip') || host.getAttribute('title');
    if (!text || !text.trim()) return;

    // Prevent double native browser tooltip while hovered
    if (host.hasAttribute('title') && !host.hasAttribute('data-tp-tooltip')) {
      host.setAttribute('data-tp-tooltip', text);
      host.removeAttribute('title');
    }

    activeTipHost = host;
    const tip = ensureTooltip();
    tip.textContent = text;
    tip.classList.add('is-visible');

    const rect = host.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    let top = rect.top - tipRect.height - 9;
    let left = rect.left + rect.width / 2 - tipRect.width / 2;

    if (top < 8) top = rect.bottom + 9;
    if (left < 8) left = 8;
    if (left + tipRect.width > window.innerWidth - 8) {
      left = window.innerWidth - tipRect.width - 8;
    }

    tip.style.top = `${Math.round(top)}px`;
    tip.style.left = `${Math.round(left)}px`;
  }

  function hideTooltip() {
    activeTipHost = null;
    if (tooltipEl) tooltipEl.classList.remove('is-visible');
  }

  document.addEventListener('pointerenter', (e) => {
    if (!isTeacherMode()) return;
    const host = e.target.closest(
      '#teacher-portal-shell [title], #teacher-portal-shell [data-tp-tooltip], #app-topbar [title], #app-topbar [data-tp-tooltip]'
    );
    if (host) showTooltip(host);
  }, true);

  document.addEventListener('pointerleave', (e) => {
    if (!activeTipHost) return;
    if (e.target === activeTipHost || e.target.contains?.(activeTipHost)) {
      hideTooltip();
    }
  }, true);

  document.addEventListener('scroll', hideTooltip, { passive: true, capture: true });
  document.addEventListener('pointerdown', hideTooltip, { passive: true });

  /* ------------------------------------------------------------------------
     5. COUNTER ANIMATION & PROGRESS BAR ANIMATION ON REAL DATA
     ------------------------------------------------------------------------ */
  function animateCounter(el) {
    if (!el || el.dataset.tpCounted === '1' || REDUCED_MOTION()) return;
    const raw = (el.textContent || '').trim();
    const match = raw.match(/^([^0-9-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
    if (!match) return;

    const prefix = match[1] || '';
    const numStr = match[2];
    const suffix = match[3] || '';
    const usesComma = numStr.includes(',') && !numStr.includes('.');
    const target = parseFloat(numStr.replace(',', '.'));
    if (!Number.isFinite(target) || target === 0) {
      el.dataset.tpCounted = '1';
      return;
    }

    const decimals = numStr.includes('.') || numStr.includes(',')
      ? (numStr.split(/[.,]/)[1] || '').length
      : 0;

    el.dataset.tpCounted = '1';
    const duration = 520;
    const start = performance.now();

    function step(now) {
      if (!document.body.contains(el)) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      let formatted = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
      if (usesComma) formatted = formatted.replace('.', ',');
      el.textContent = `${prefix}${formatted}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = raw; // Restore exact original formatting verbatim
      }
    }
    requestAnimationFrame(step);
  }

  function animateProgressBars(root) {
    if (!root || REDUCED_MOTION()) return;
    const bars = root.querySelectorAll(
      '.tp-topic-row [style*="width:"], .tp-panel [class*="rounded-full"][style*="width:"]'
    );
    bars.forEach((bar) => {
      if (bar.dataset.tpBarDone === '1') return;
      const targetWidth = bar.style.width;
      if (!targetWidth || targetWidth === '0%' || targetWidth === '0px') return;
      bar.dataset.tpBarDone = '1';
      bar.classList.add('tp-progress-fill');
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (document.body.contains(bar)) {
            bar.style.width = targetWidth;
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. PAGE FADE TRANSITION, MODAL ENHANCEMENT & SECTION TRACKING
     ------------------------------------------------------------------------ */
  let lastActiveTeacherSection = '';

  function getCurrentTeacherSection() {
    const activeBtn = document.querySelector('#teacher-nav-links .tp-top-btn.bg-white');
    return activeBtn ? activeBtn.getAttribute('data-tp-top-sec') || '' : '';
  }

  function enhanceShellContent(isSectionChange) {
    const shell = document.getElementById('teacher-portal-shell');
    if (!shell || !isTeacherMode()) return;

    if (isSectionChange && !REDUCED_MOTION()) {
      shell.classList.remove('tp-page-enter');
      void shell.offsetWidth;
      shell.classList.add('tp-page-enter');
    }

    // Animate real KPI counters on section enter
    if (isSectionChange) {
      shell.querySelectorAll('.tp-kpi-card .text-2xl, .tp-kpi-card .text-3xl, .tp-welcome-hero .text-2xl').forEach(animateCounter);
      animateProgressBars(shell);
    }

    // Smoothly enhance interactive cards that already have onclick or data-action
    shell.querySelectorAll('[data-tp-nav], [data-cls-view], [data-stu-detail]').forEach((el) => {
      el.classList.add('tp-clickable');
    });

    // Non-invasive Smooth UI Animation tagging (zero layout or event handler changes)
    shell.querySelectorAll('img').forEach((img) => {
      const src = (img.getAttribute('src') || '').toLowerCase();
      if (img.classList.contains('tp-kpi-thumb') || img.classList.contains('tp-hero-art')) return;
      if ((src.includes('3d') || src.includes('mascot') || src.includes('robot')) && !img.closest('.tp-topic-row')) {
        img.classList.add('tp-anim-float');
      } else {
        img.classList.add('tp-anim-zoom');
      }
    });

    // Tag decorative/settings/status icon spans for gentle hover-only rotation (8-15deg)
    const ROTATE_ICONS = ['⚙', '🎯', '🔔', '✨', '🔧', '🛠', '📊', '🏫', '▾', '▸'];
    shell.querySelectorAll('span').forEach((sp) => {
      if (sp.children.length > 0) return;
      const txt = (sp.textContent || '').trim();
      if (txt.length > 0 && txt.length <= 4 && ROTATE_ICONS.some((ic) => txt.includes(ic))) {
        sp.classList.add('tp-anim-rotate');
      }
    });

    // Subtle pulse on top status badges (sparingly — hero status pill & alert dot only)
    shell.querySelectorAll('.tp-welcome-hero .rounded-full, [data-tp-pulse]').forEach((badge) => {
      badge.classList.add('tp-anim-pulse');
    });
  }

  // Track sidebar clicks to mark genuine section changes
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('#teacher-nav-links .tp-top-btn, [data-tp-nav]');
    if (!navBtn) return;
    const nextSec = navBtn.getAttribute('data-tp-top-sec') || navBtn.getAttribute('data-tp-nav') || '';
    if (nextSec && nextSec !== lastActiveTeacherSection) {
      lastActiveTeacherSection = nextSec;
      requestAnimationFrame(() => enhanceShellContent(true));
    }
  }, { passive: true });

  // Observe #teacher-portal-shell renders and dynamically mounted Teacher modals
  function startObservers() {
    const shell = document.getElementById('teacher-portal-shell');
    if (shell) {
      let rafId = 0;
      const shellObserver = new MutationObserver(() => {
        if (!isTeacherMode()) return;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const cur = getCurrentTeacherSection();
          const changed = cur && cur !== lastActiveTeacherSection;
          if (changed) lastActiveTeacherSection = cur;
          enhanceShellContent(changed);
          animateProgressBars(shell);
        });
      });
      shellObserver.observe(shell, { childList: true });
    }

    // Observe body for Teacher Portal modals (fade-in + scale + backdrop blur)
    const bodyObserver = new MutationObserver((mutations) => {
      if (!isTeacherMode()) return;
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.id && /^tp-.*modal/i.test(node.id)) {
            node.classList.add('tp-modal-backdrop');
            const dialog = node.firstElementChild;
            if (dialog) dialog.classList.add('tp-modal-dialog');
          }
        });
      }
    });
    bodyObserver.observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObservers);
  } else {
    startObservers();
  }

  /* ========================================================================
     10. ANIMATED FILE DROPZONE (Lucian UX/UI #432 · MIT License)
     ======================================================================== */
  window.initU432Dropzone = function initU432Dropzone(root, opts) {
    if (!root || root.dataset.u432Bound === '1') return;
    root.dataset.u432Bound = '1';
    const options = opts || {};
    const maxBytes = Number(options.maxBytes || (10 * 1024 * 1024));
    const maxMbLabel = Math.round(maxBytes / (1024 * 1024));
    const q = (s) => root.querySelector(s);
    const dz = q('.u432-dz');
    const ring = q('.u432-ring .pg');
    const nm = q('.u432-nm');
    const tag = q('.u432-doc .tg');
    const tagT = q('.u432-doc text');
    const file = q('.u432-file');
    const live = q('.u432-live');
    if (!dz || !ring || !nm || !tag || !tagT || !file) return;

    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COL = {
      pdf: '#E5484D', png: '#8E4EC6', jpg: '#0090FF', jpeg: '#0090FF', webp: '#8E4EC6',
      doc: '#2B63D9', docx: '#2B63D9', ppt: '#EA580C', pptx: '#EA580C',
      xls: '#16A34A', xlsx: '#16A34A', csv: '#15803D', txt: '#475569', md: '#475569', zip: '#C27A12'
    };
    let busy = false, raf = 0;
    const later = (fn, ms) => setTimeout(() => { if (root.isConnected) fn(); }, ms);
    const fmtSize = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
    const escTxt = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function runAnimation(f, triggerCallback) {
      if (busy || !f) return;
      busy = true;
      const ext = (/\.([a-z0-9]+)$/i.exec(f.name) || [, 'file'])[1].toLowerCase();
      tag.style.setProperty('--c', COL[ext] || '#1769E8');
      tagT.textContent = ext.slice(0, 4).toUpperCase();
      root.classList.remove('is-done', 'is-out', 'is-err', 'is-drag');
      root.classList.add('is-up');
      ring.style.strokeDashoffset = 289;
      const tooBig = f.size > maxBytes;
      nm.innerHTML = escTxt(f.name) + ' <small>· 0%</small>';
      const t0 = performance.now() + (rm ? 0 : 280);
      const dur = rm ? 220 : 950;
      cancelAnimationFrame(raf);
      (function step(now) {
        if (!root.isConnected) return;
        const k = Math.max(0, Math.min(1, (now - t0) / dur));
        let e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        if (tooBig) e = Math.min(e, 0.18);
        ring.style.strokeDashoffset = (289 * (1 - e)).toFixed(1);
        const sm = nm.querySelector('small');
        if (sm) sm.textContent = '· ' + Math.round(e * 100) + '%';
        if (k < 1) { raf = requestAnimationFrame(step); return; }
        if (tooBig) {
          root.classList.add('is-err');
          if (sm) sm.textContent = '· Vượt quá ' + maxMbLabel + ' MB';
          if (live) live.textContent = 'Tệp vượt quá giới hạn ' + maxMbLabel + ' MB';
        } else {
          root.classList.add('is-done');
          if (sm) sm.textContent = '· ' + fmtSize(f.size);
          if (live) live.textContent = f.name + ' đã sẵn sàng';
          if (triggerCallback && typeof options.onValidFile === 'function') {
            later(() => options.onValidFile(f), rm ? 120 : 420);
          }
        }
        later(() => {
          root.classList.add('is-out');
          later(() => {
            root.classList.remove('is-up', 'is-done', 'is-out', 'is-err');
            busy = false;
          }, 320);
        }, rm ? 700 : 1250);
      })(performance.now());
    }

    dz.addEventListener('click', (e) => { if (!busy && e.target !== file) file.click(); });
    dz.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !busy) { e.preventDefault(); file.click(); }
    });
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (options.clearInputAfterChange !== false) file.value = '';
      runAnimation(f, true);
    });

    let depth = 0;
    dz.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; if (!busy) root.classList.add('is-drag'); });
    dz.addEventListener('dragover', (e) => { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; });
    dz.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) root.classList.remove('is-drag'); });
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      depth = 0;
      root.classList.remove('is-drag');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      if (options.forwardDropToInput && typeof DataTransfer !== 'undefined') {
        try {
          const dt = new DataTransfer();
          dt.items.add(f);
          file.files = dt.files;
          file.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        } catch (_) {}
      }
      runAnimation(f, true);
    });
  };

  function bindStaticU432Dropzones() {
    const impRoot = document.getElementById('imp-q-dropzone');
    if (impRoot && typeof window.initU432Dropzone === 'function') {
      window.initU432Dropzone(impRoot, {
        maxBytes: 10 * 1024 * 1024,
        clearInputAfterChange: false,
        forwardDropToInput: true
      });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindStaticU432Dropzones);
  } else {
    bindStaticU432Dropzones();
  }

})();
