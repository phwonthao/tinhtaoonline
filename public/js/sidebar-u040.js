// ==================== LUCIAN UX/UI #040 SIDEBAR RAIL ENHANCEMENT ====================
(function () {
  if (window.__u040SidebarInit) return;
  window.__u040SidebarInit = true;

  function init() {
    var sidebar = document.getElementById('app-sidebar');
    if (!sidebar) return;

    // Mark nav heading for smooth collapse hide
    var heading = sidebar.querySelector('.uppercase.tracking-\\[0\\.14em\\]');
    if (heading) heading.classList.add('u040-nav-heading');

    // Add Lucian #040 chevron toggle button (default: expanded)
    if (!sidebar.querySelector('.u040-tog')) {
      var tog = document.createElement('button');
      tog.type = 'button';
      tog.className = 'u040-tog';
      tog.setAttribute('aria-expanded', 'true');
      tog.setAttribute('aria-label', 'Thu gọn thanh điều hướng');
      tog.title = 'Thu gọn / Mở rộng menu';
      tog.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>';
      sidebar.appendChild(tog);
      tog.addEventListener('click', function () {
        var collapsed = document.body.classList.toggle('u040-collapsed');
        tog.setAttribute('aria-expanded', String(!collapsed));
        tog.setAttribute('aria-label', collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng');
        window.dispatchEvent(new Event('resize'));
        setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 260);
      });
    }

    function wireNavList(containerId) {
      var box = document.getElementById(containerId);
      if (!box) return;
      var btns = Array.prototype.slice.call(box.querySelectorAll('button'));
      btns.forEach(function (b, idx) {
        b.style.setProperty('--i', String(idx));
        var label = (b.querySelector('span:not(.sb-icon)') || {}).textContent || '';
        if (label && !b.title) b.title = label.trim();
        b.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
          if (d) {
            e.preventDefault();
            btns[(idx + d + btns.length) % btns.length].focus();
          }
        });
      });

      var hl = box.querySelector('.u040-hl');
      if (!hl) {
        hl = document.createElement('div');
        hl.className = 'u040-hl';
        hl.setAttribute('aria-hidden', 'true');
        box.insertBefore(hl, box.firstChild);
      }

      function placeActive() {
        var active = box.querySelector('button.bg-white') || btns[0];
        if (!active) return;
        hl.style.setProperty('--y', active.offsetTop + 'px');
        hl.style.height = active.offsetHeight + 'px';
      }

      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          requestAnimationFrame(placeActive);
          setTimeout(placeActive, 60);
        });
      });

      var mo = new MutationObserver(function () { requestAnimationFrame(placeActive); });
      mo.observe(box, { attributes: true, subtree: true, attributeFilter: ['class'] });
      window.addEventListener('resize', placeActive);
      setTimeout(placeActive, 80);
    }

    wireNavList('student-nav-links');
    wireNavList('teacher-nav-links');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
