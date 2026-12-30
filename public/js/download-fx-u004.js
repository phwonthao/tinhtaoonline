// ==================== LUCIAN UX/UI #004 GLOBAL FILE DOWNLOAD FX ====================
// Lucian UX/UI Prompt #004 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#004
(function () {
  if (window.__u004DownloadFxInstalled) return;
  window.__u004DownloadFxInstalled = true;

  var dock = null;
  var root = null;
  var btn = null;
  var pctEl = null;
  var etaEl = null;
  var liveEl = null;
  var badgeEl = null;
  var nameEl = null;
  var sizeEl = null;
  var idleSizeEl = null;

  var raf = 0;
  var timers = [];
  var t0 = 0;
  var currentTask = null;
  var heldBlobUrls = new Set();

  var origAnchorClick = HTMLAnchorElement.prototype.click;
  var origRevokeUrl = (window.URL && typeof URL.revokeObjectURL === 'function')
    ? URL.revokeObjectURL.bind(URL)
    : null;

  if (origRevokeUrl) {
    URL.revokeObjectURL = function (url) {
      if (heldBlobUrls.has(url)) {
        setTimeout(function () {
          heldBlobUrls.delete(url);
          try { origRevokeUrl(url); } catch (e) {}
        }, 5500);
        return;
      }
      return origRevokeUrl(url);
    };
  }

  function formatBytes(bytes) {
    if (!bytes || !isFinite(bytes) || bytes <= 0) return 'Tệp tải về';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function guessExt(filename, href) {
    var src = String(filename || '').trim();
    var m = src.match(/\.([a-z0-9]{2,5})$/i);
    if (m) return m[1].toUpperCase().slice(0, 4);
    if (String(href || '').indexOf('image/png') !== -1) return 'PNG';
    if (String(href || '').indexOf('text/csv') !== -1) return 'CSV';
    if (String(href || '').indexOf('application/pdf') !== -1) return 'PDF';
    return 'FILE';
  }

  function estimateSizeFromHref(href) {
    var h = String(href || '');
    if (h.indexOf('data:') === 0) {
      var comma = h.indexOf(',');
      if (comma > -1) {
        var payload = h.slice(comma + 1);
        var isB64 = h.slice(0, comma).indexOf(';base64') !== -1;
        return formatBytes(isB64 ? Math.round(payload.length * 0.75) : payload.length);
      }
    }
    return '';
  }

  function ensureDock() {
    if (dock && dock.isConnected) return;
    dock = document.createElement('div');
    dock.id = 'u004-download-dock';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'Trạng thái tải tệp');
    dock.innerHTML =
      '<div class="u004-card">' +
        '<button type="button" class="u004-close" aria-label="Đóng thông báo tải tệp">✕</button>' +
        '<div class="ux u004" data-state="idle">' +
          '<p class="u004-file">' +
            '<span class="u004-pdf" data-ext="PDF" aria-hidden="true"></span>' +
            '<span class="u004-filename">tai_lieu.pdf</span>' +
            '<small class="u004-size">Đang tính...</small>' +
          '</p>' +
          '<button class="u004-btn" type="button" aria-label="Tiến trình tải tệp">' +
            '<span class="u004-track" aria-hidden="true"><span class="u004-bar"></span></span>' +
            '<span class="u004-idle" aria-hidden="true">' +
              '<span class="u004-arw"><svg viewBox="0 0 24 24"><g class="u004-a"><path d="M12 4.5v11M7 11l5 5 5-5"/></g><path d="M5 19.5h14"/></svg></span>' +
              '<b>Tải xuống</b><small class="u004-idle-size"></small>' +
            '</span>' +
            '<span class="u004-run" aria-hidden="true"><b class="u004-pct">0%</b><small class="u004-eta">Đang chuẩn bị...</small></span>' +
            '<span class="u004-ok" aria-hidden="true"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.4"/></svg></i><span>Đã lưu vào máy</span></span>' +
          '</button>' +
          '<span class="u004-live" aria-live="polite"></span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dock);
    root = dock.querySelector('.u004');
    btn = dock.querySelector('.u004-btn');
    pctEl = dock.querySelector('.u004-pct');
    etaEl = dock.querySelector('.u004-eta');
    liveEl = dock.querySelector('.u004-live');
    badgeEl = dock.querySelector('.u004-pdf');
    nameEl = dock.querySelector('.u004-filename');
    sizeEl = dock.querySelector('.u004-size');
    idleSizeEl = dock.querySelector('.u004-idle-size');

    dock.querySelector('.u004-close').addEventListener('click', function () {
      cancelCurrent(true);
    });

    btn.addEventListener('click', function () {
      var st = root.dataset.state;
      if (st === 'run') {
        cancelCurrent(false);
        return;
      }
      if (st === 'done' || st === 'fold') {
        hideDock();
        return;
      }
      if (st === 'idle' && currentTask) {
        startAnimation(currentTask);
      }
    });
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function later(fn, ms) {
    timers.push(setTimeout(function () {
      if (root && root.isConnected) fn();
    }, ms));
  }

  function setProgress(v) {
    if (!btn || !pctEl) return;
    btn.style.setProperty('--p', v.toFixed(4));
    pctEl.textContent = Math.round(v * 100) + '%';
  }

  function hideDock() {
    clearTimers();
    if (dock) dock.classList.remove('u004-visible');
    later(function () {
      if (root) root.dataset.state = 'idle';
      setProgress(0);
    }, 320);
  }

  function cancelCurrent(closeNow) {
    clearTimers();
    if (root) root.dataset.state = 'idle';
    setProgress(0);
    if (liveEl) liveEl.textContent = 'Đã hủy tải tệp';
    if (closeNow) {
      hideDock();
    } else {
      later(hideDock, 1100);
    }
  }

  function curve(x) {
    return Math.min(1, x + Math.sin(x * Math.PI * 3) * 0.045 * (1 - x));
  }

  function startAnimation(task) {
    ensureDock();
    clearTimers();
    currentTask = task;
    var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dur = rm ? 450 : 1750;

    var ext = guessExt(task.filename, task.href);
    badgeEl.setAttribute('data-ext', ext);
    nameEl.textContent = task.filename || 'tai_lieu';
    nameEl.title = task.filename || 'tai_lieu';
    var sz = task.sizeText || estimateSizeFromHref(task.href) || 'Tệp tải về';
    sizeEl.textContent = sz;
    idleSizeEl.textContent = sz;

    // If blob URL, try to read exact byte size asynchronously
    if (!task.sizeText && task.href && String(task.href).indexOf('blob:') === 0 && typeof fetch === 'function') {
      fetch(task.href).then(function (r) { return r.blob(); }).then(function (b) {
        if (b && b.size && currentTask === task) {
          var exact = formatBytes(b.size);
          sizeEl.textContent = exact;
          idleSizeEl.textContent = exact;
        }
      }).catch(function () {});
    }

    setProgress(0);
    root.dataset.state = 'idle';
    dock.classList.add('u004-visible');

    later(function () {
      root.dataset.state = 'run';
      liveEl.textContent = 'Đang tải ' + (task.filename || 'tệp');
      etaEl.textContent = 'Đang chuẩn bị...';
    }, rm ? 0 : 90);

    later(function () {
      t0 = performance.now();
      function step(now) {
        if (!root || !root.isConnected || root.dataset.state !== 'run') return;
        var x = Math.min(1, (now - t0) / dur);
        setProgress(curve(x));
        var left = Math.max(0, Math.ceil((1 - x) * dur / 1000 * 1.4));
        etaEl.textContent = left > 0 ? ('Còn ' + left + ' giây') : 'Đang hoàn tất...';
        if (x < 1) {
          raf = requestAnimationFrame(step);
        } else {
          finish(task, rm);
        }
      }
      raf = requestAnimationFrame(step);
    }, rm ? 40 : 280);
  }

  function finish(task, rm) {
    try {
      if (typeof task.onCommit === 'function') task.onCommit();
    } catch (e) {}
    root.dataset.state = 'fold';
    liveEl.textContent = 'Tải tệp hoàn tất';
    if (typeof window.playTone === 'function') {
      try { window.playTone('correct'); } catch (e) {}
    }
    later(function () {
      root.dataset.state = 'done';
    }, rm ? 80 : 540);
    later(hideDock, rm ? 1500 : 2700);
  }

  // Public helper for non-anchor downloads (e.g. PDF print/save)
  window.triggerU004Download = function (filename, sizeText, onCommit) {
    startAnimation({
      filename: filename || 'tai_lieu.pdf',
      sizeText: sizeText || '',
      href: '',
      onCommit: onCommit
    });
  };

  // Intercept programmatic <a download="..."> clicks across the entire app
  HTMLAnchorElement.prototype.click = function () {
    try {
      var hasDl = this.hasAttribute('download') || Boolean(this.download);
      var href = this.getAttribute('href') || this.href || '';
      if (hasDl && href && this.dataset.u004Bypass !== '1') {
        var dlName = this.getAttribute('download') || this.download || 'tai_lieu';
        var cloneHref = href;
        if (cloneHref.indexOf('blob:') === 0) heldBlobUrls.add(cloneHref);
        startAnimation({
          filename: dlName,
          href: cloneHref,
          sizeText: '',
          onCommit: function () {
            var tmp = document.createElement('a');
            tmp.href = cloneHref;
            tmp.download = dlName;
            tmp.dataset.u004Bypass = '1';
            tmp.style.display = 'none';
            document.body.appendChild(tmp);
            origAnchorClick.call(tmp);
            tmp.remove();
          }
        });
        return;
      }
    } catch (e) {}
    return origAnchorClick.apply(this, arguments);
  };
})();
