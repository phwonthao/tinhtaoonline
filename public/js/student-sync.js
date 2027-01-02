/* ==========================================================================
   Tỉnh Táo Online — Đồng bộ Trang Người Dùng (/) với Backend MySQL & /admin
   - Đồng bộ Cấu hình chân trang (GET /api/settings)
   - Đồng bộ Khóa/Mở chủ đề & Chế độ mở tuần tự (GET /api/topic-controls)
   - Đồng bộ Thống kê thực tế (GET /api/stats/summary)
   - Đồng bộ Tài liệu học tập (GET /api/materials)
   - Đồng bộ kết quả hoàn thành Bản đồ 5 Vùng lên MySQL (POST /api/progress)
   - Điều hướng Quản trị/Giáo viên sang trang độc lập /admin
   ========================================================================== */
(() => {
  'use strict';

  const TOPIC_ORDER = ['password', 'scam', 'privacy', 'netiquette', 'copyright'];
  const TOPIC_LABELS = {
    password: 'Vùng 1: Pháo Đài Mật Khẩu',
    scam: 'Vùng 2: Chợ Tin Giả',
    privacy: 'Vùng 3: Kho Lưu Trữ Cá Nhân',
    netiquette: 'Vùng 4: Quảng Trường Giao Tiếp',
    copyright: 'Vùng 5: Thư Viện Sáng Tạo'
  };

  window.__TOPIC_CONTROLS__ = {};
  window.__UNLOCK_MODE__ = 'free';
  window.__SERVER_MATERIALS__ = [];

  function notify(msg, isErr) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, isErr);
      return;
    }
    alert(msg);
  }

  async function syncSiteSettings() {
    try {
      const resp = await fetch('/api/settings');
      if (!resp.ok) return;
      const s = await resp.json();
      if (!s || typeof s !== 'object') return;
      if (s.unlock_mode) window.__UNLOCK_MODE__ = s.unlock_mode;
      if (s.site_title) document.title = s.site_title;

      const authorEl = document.getElementById('footer-author');
      const emailEl = document.getElementById('footer-email');
      const phoneEl = document.getElementById('footer-phone');
      const contactEl = document.getElementById('footer-contact');

      if (authorEl && s.site_author) authorEl.textContent = s.site_author;
      if (emailEl && s.site_email) emailEl.textContent = s.site_email;
      if (phoneEl && s.site_phone) phoneEl.textContent = s.site_phone;
      if (contactEl && (s.site_org || s.site_hotline)) {
        const orgSafe = String(s.site_org || 'Nền tảng Giáo dục Công dân số').replace(/</g, '&lt;');
        const hotSafe = String(s.site_hotline || 'Tổng đài 111').replace(/</g, '&lt;');
        contactEl.innerHTML = `${orgSafe} · <a href="tel:111" class="text-[#1769E8] hover:underline">${hotSafe}</a>`;
      }
      if (s.certificate_templates_json) {
        try {
          const certs = typeof s.certificate_templates_json === 'string' ? JSON.parse(s.certificate_templates_json) : s.certificate_templates_json;
          if (Array.isArray(certs) && certs.length) {
            window.__CERT_TEMPLATES__ = certs.map(c => ({
              ...c,
              title: String(c.title || '').replace(/CHỨNG NHẬN THAM GIA/gi, 'GIẤY KHEN KHUYẾN KHÍCH')
            }));
          }
        } catch (_) {}
      }
      if (s.media_library_json) {
        try {
          const media = typeof s.media_library_json === 'string' ? JSON.parse(s.media_library_json) : s.media_library_json;
          const cards = document.querySelectorAll('#world-map-regions-section .topic-3d-card img');
          if (media && Array.isArray(media.regions) && cards.length) {
            media.regions.forEach((r, idx) => {
              if (cards[idx] && r.image) cards[idx].src = r.image;
            });
          }
        } catch (_) {}
      }
    } catch (_) {}
  }

  function decorateWorldMapCards() {
    const cards = document.querySelectorAll('#world-map-regions-section .topic-3d-card');
    if (!cards.length) return;
    cards.forEach((card, idx) => {
      const slug = TOPIC_ORDER[idx];
      if (!slug) return;
      const cfg = window.__TOPIC_CONTROLS__[slug] || { locked: false, deadline: '' };
      const oldBadge = card.querySelector('.sync-ctrl-badge');
      if (oldBadge) oldBadge.remove();

      const badge = document.createElement('div');
      badge.className = 'sync-ctrl-badge absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold shadow';
      if (cfg.locked) {
        badge.classList.add('bg-rose-600', 'text-white');
        badge.innerHTML = '<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>GV đang khóa</span>';
        card.classList.add('opacity-75', 'grayscale-[30%]');
      } else if (cfg.deadline) {
        badge.classList.add('bg-amber-500', 'text-white');
        badge.innerHTML = `<svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>Hạn: ${escHtml(cfg.deadline)}</span>`;
        card.classList.remove('opacity-75', 'grayscale-[30%]');
      } else {
        card.classList.remove('opacity-75', 'grayscale-[30%]');
        return;
      }
      const art = card.querySelector('.topic-art-wrap');
      if (art) art.appendChild(badge);
    });
  }

  async function syncTopicControls() {
    try {
      const resp = await fetch('/api/topic-controls');
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && data.controls) {
        window.__TOPIC_CONTROLS__ = data.controls;
        if (data.unlock_mode) window.__UNLOCK_MODE__ = data.unlock_mode;
        decorateWorldMapCards();
      }
    } catch (_) {}
  }

  async function syncPublicStats() {
    try {
      const resp = await fetch('/api/stats/summary');
      if (!resp.ok) return;
      const d = await resp.json();
      const usersEl = document.getElementById('stat-real-users');
      const clsEl = document.getElementById('stat-real-classes');
      const xpEl = document.getElementById('stat-real-xp');
      const srcEl = document.getElementById('real-stats-source');
      if (usersEl) usersEl.textContent = String(d.total_students ?? 0);
      if (clsEl) clsEl.textContent = String(d.total_classes ?? 0);
      if (xpEl) xpEl.textContent = String(d.total_xp ?? 0);
      if (srcEl) srcEl.textContent = 'Đồng bộ trực tiếp từ máy chủ';
    } catch (_) {}
  }

  async function syncMaterialsFromServer() {
    try {
      const resp = await fetch('/api/materials');
      if (!resp.ok) return;
      const list = await resp.json();
      if (!Array.isArray(list)) return;
      window.__SERVER_MATERIALS__ = list.map(m => ({
        id: `srv_${m.id}`,
        title: m.title,
        docType: m.type || 'khac',
        schoolLevel: (m.school_level || 'ALL').toLowerCase(),
        topicSlug: (m.topic_slug || 'ALL').toLowerCase(),
        sourceType: m.type === 'video' ? 'video-link' : 'link',
        url: m.url && m.url.startsWith('http') ? m.url : (m.url ? '/' + m.url.replace(/^\/+/, '') : '#'),
        note: m.description || '',
        uploadedAt: m.created_at ? new Date(m.created_at).toLocaleDateString('vi-VN') : '',
        fromServer: true
      }));
      if (typeof window.renderStudentMaterialsPage === 'function') {
        const panel = document.getElementById('tab-materials');
        if (panel && !panel.classList.contains('hidden')) {
          window.renderStudentMaterialsPage();
        }
      }
    } catch (_) {}
  }

  function isRegionCompletedLocally(slug) {
    try {
      if (window.state && window.state.progressMap && window.state.progressMap[slug]?.completed) return true;
    } catch (_) {}
    return false;
  }

  function guardRegionAccess(slug) {
    const cfg = window.__TOPIC_CONTROLS__[slug];
    if (cfg && cfg.locked) {
      notify(`${TOPIC_LABELS[slug] || slug} hiện đang được giáo viên tạm khóa. Em hãy chọn vùng khác đang mở nhé!`, true);
      return false;
    }
    if (window.__UNLOCK_MODE__ === 'sequential') {
      const idx = TOPIC_ORDER.indexOf(slug);
      if (idx > 0) {
        const prevSlug = TOPIC_ORDER[idx - 1];
        if (!isRegionCompletedLocally(prevSlug)) {
          notify(`Giáo viên đang bật chế độ Mở tuần tự: Em cần hoàn thành ${TOPIC_LABELS[prevSlug]} trước khi mở ${TOPIC_LABELS[slug]} nhé!`, true);
          return false;
        }
      }
    }
    return true;
  }

  function installStartLandGuard() {
    if (typeof window.launchMapRegionIframe === 'function' && !window.__LAUNCH_GUARDED__) {
      window.__LAUNCH_GUARDED__ = true;
      const orig = window.launchMapRegionIframe;
      window.launchMapRegionIframe = function (slug, overrideLevel) {
        if (!guardRegionAccess(slug)) return;
        return orig.call(this, slug, overrideLevel);
      };
    }
  }

  // Đồng bộ kết quả hoàn thành Bản đồ 5 vùng lên MySQL (/api/progress)
  window.addEventListener('message', async (ev) => {
    if (ev && ev.origin && ev.origin !== window.location.origin && location.protocol !== 'file:') return;
    const data = ev && ev.data;
    if (!data || data.type !== 'MAP_GAME_COMPLETE') return;
    const regionMap = { 1: 'password', 2: 'scam', 3: 'privacy', 4: 'netiquette', 5: 'copyright' };
    const topicSlug = data.topicSlug || regionMap[Number(data.regionId)] || '';
    if (!topicSlug) return;

    const studentToken = (() => {
      try { return sessionStorage.getItem('dca_student_token') || localStorage.getItem('dca_student_token') || ''; } catch (_) { return ''; }
    })();

    const score = Math.max(0, Number(data.score || 0));
    const totalQ = Math.max(1, Number(data.totalQuestions || 4));
    const correctCount = Math.min(totalQ, Math.max(0, Number(data.correctCount ?? Math.round((score / 40) * totalQ))));
    try {
      let resp = null;
      if (studentToken) {
        resp = await fetch('/api/progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${studentToken}`
          },
          body: JSON.stringify({
            topic_slug: topicSlug,
            score,
            correct_count: correctCount,
            total_questions: totalQ,
            completed: Boolean(data.passed),
            hints_used: Number(data.hintsUsed || 0),
            retries: Number(data.retries || 0),
            play_time: Number(data.playTime || 0)
          })
        });
      }
      // Fallback đồng bộ qua /api/classroom/submit cho học sinh tự do chưa có JWT phiên
      if (!resp || !resp.ok) {
        let stu = window.state && window.state.student;
        if (!stu || !stu.nickname) {
          try { stu = JSON.parse(localStorage.getItem('dca_student_v1') || 'null'); } catch (_) {}
        }
        const nick = String(stu?.nickname || 'CongDanSo').trim();
        const cls = String(stu?.class_name || 'TUDO').trim().toUpperCase();
        const lvl = String(stu?.school_level || (window.state && window.state.schoolLevel) || 'thcs');
        const av = String(stu?.avatar || 'stu-01');
        let stuTok = '';
        try { stuTok = sessionStorage.getItem('dca_student_token') || localStorage.getItem('dca_student_token') || ''; } catch (_) {}
        if (!stuTok) {
          try {
            const lr = await fetch('/api/students/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname: nick, school_level: lvl, class_name: cls, avatar: av })
            });
            const ld = await lr.json().catch(() => null);
            if (lr.ok && ld?.token) {
              stuTok = ld.token;
              try { sessionStorage.setItem('dca_student_token', stuTok); } catch (_) {}
            }
          } catch (_) {}
        }
        const subHeaders = { 'Content-Type': 'application/json' };
        if (stuTok) subHeaders.Authorization = `Bearer ${stuTok}`;
        resp = await fetch('/api/classroom/submit', {
          method: 'POST',
          headers: subHeaders,
          body: JSON.stringify({
            nickname: nick,
            school_level: lvl,
            class_name: cls,
            avatar: av,
            topics: [{
              topic_slug: topicSlug,
              score,
              correct_count: correctCount,
              total_questions: totalQ
            }],
            play_time: Number(data.playTime || 60)
          })
        });
      }
      if (resp.ok) {
        const res = await resp.json();
        if (window.state && window.state.progressMap) {
          window.state.progressMap[topicSlug] = {
            topic_slug: topicSlug,
            best_score: score,
            correct_count: correctCount,
            total_questions: totalQ,
            completed: data.passed ? 1 : 0
          };
        }
        if (window.state && window.state.student && typeof res.xp === 'number') {
          window.state.student.xp = res.xp;
          const hXp = document.getElementById('header-xp');
          if (hXp) hXp.textContent = `${res.xp} XP`;
          const tXp = document.getElementById('topbar-stu-xp');
          if (tXp) tXp.textContent = `${res.xp} XP`;
          const mXp = document.getElementById('map-xp');
          if (mXp) mXp.textContent = `${res.xp} XP`;
        }
        syncPublicStats();
      }
    } catch (_) {}
  });

  document.addEventListener('DOMContentLoaded', () => {
    installStartLandGuard();
    syncSiteSettings();
    syncTopicControls();
    syncPublicStats();
    syncMaterialsFromServer();
    mountCommunityTwoWayHub();

    // Điều hướng nút thẻ "Cổng Giáo viên" trên Trang chủ sang trang đăng nhập riêng /giaovien
    const teacherCard = document.querySelector('.quick-card[data-quick="teacher"]');
    if (teacherCard) {
      const clone = teacherCard.cloneNode(true);
      teacherCard.replaceWith(clone);
      clone.addEventListener('click', () => {
        window.location.href = '/giaovien';
      });
    }

    // Thẻ "Tổ chức Dạy học" mở tab Tài liệu học tập (nơi có sẵn Giáo án 45 phút)
    const guideCard = document.querySelector('.quick-card[data-quick="guide"]');
    if (guideCard) {
      const clone = guideCard.cloneNode(true);
      guideCard.replaceWith(clone);
      clone.addEventListener('click', () => {
        if (typeof window.switchTab === 'function') window.switchTab('materials');
      });
    }

    // Nút Góp ý / Báo cáo vi phạm ẩn danh (gửi lên /api/feedback, không thu thập PII)
    const fbBtn = document.getElementById('btn-open-anon-feedback');
    if (fbBtn) {
      fbBtn.addEventListener('click', () => {
        const old = document.getElementById('anon-feedback-modal');
        if (old) old.remove();
        const nick = (window.state && window.state.student && window.state.student.nickname) ? window.state.student.nickname : 'Ẩn danh';
        const modal = document.createElement('div');
        modal.id = 'anon-feedback-modal';
        modal.className = 'fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs';
        modal.innerHTML = `
          <div class="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="inline-flex items-center gap-2 text-base font-black text-slate-900">
                <svg class="h-4 w-4 text-blue-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span>Góp ý / Báo cáo vi phạm (Ẩn danh)</span>
              </h3>
              <button type="button" id="af-close" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">✕</button>
            </div>
            <p class="text-xs text-slate-500">Không cần nhập tên thật hay số điện thoại. Góp ý của em sẽ gửi thẳng tới Quản trị viên.</p>
            <form id="af-form" class="space-y-3 text-xs">
              <div>
                <label class="font-bold block mb-1">Loại phản hồi</label>
                <select id="af-type" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold">
                  <option value="feedback">Góp ý cải thiện trò chơi</option>
                  <option value="violation">Báo cáo nội dung không phù hợp</option>
                  <option value="bug">Báo lỗi kỹ thuật</option>
                </select>
              </div>
              <div>
                <label class="font-bold block mb-1">Chủ đề / Mục liên quan</label>
                <input id="af-target" type="text" placeholder="VD: Vùng 2 Chợ Tin Giả, bài đăng cộng đồng..." class="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <div>
                <label class="font-bold block mb-1">Nội dung chi tiết *</label>
                <textarea id="af-content" rows="3" required placeholder="Nhập nội dung góp ý hoặc báo cáo..." class="w-full rounded-xl border border-slate-200 px-3 py-2"></textarea>
              </div>
              <button type="submit" class="brand-gradient w-full rounded-xl py-2.5 text-xs font-extrabold text-white shadow">Gửi phản hồi ẩn danh</button>
            </form>
          </div>`;
        document.body.appendChild(modal);
        modal.querySelector('#af-close').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
        modal.querySelector('#af-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const resp = await fetch('/api/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: modal.querySelector('#af-type').value,
                sender_alias: nick,
                target_ref: modal.querySelector('#af-target').value.trim(),
                content: modal.querySelector('#af-content').value.trim()
              })
            });
            const d = await resp.json().catch(() => ({}));
            if (resp.ok) {
              modal.remove();
              notify(d.message || 'Đã gửi phản hồi thành công!');
            } else {
              notify(d.error || 'Không gửi được phản hồi.', true);
            }
          } catch (_) {
            notify('Không kết nối được máy chủ để gửi phản hồi.', true);
          }
        });
      });
    }
  });

  // =========================================================================
  // ĐỒNG BỘ MẠNG XÃ HỘI GIẢ LẬP 2 CHIỀU VỚI KIỂM DUYỆT ADMIN (/admin)
  // =========================================================================
  function escHtml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function mountCommunityTwoWayHub() {
    const tab = document.getElementById('tab-articles');
    const grid = document.getElementById('articles-grid');
    if (!tab || !grid || document.getElementById('community-live-hub')) return;

    const hub = document.createElement('div');
    hub.id = 'community-live-hub';
    hub.className = 'w-full space-y-4';
    hub.innerHTML = `
      <div class="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50/70 to-white p-4 sm:p-5 shadow-xs space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-sm font-extrabold text-slate-900">Đăng bài Tuyên truyền An toàn mạng (Ẩn danh)</div>
            <div class="text-xs text-slate-600 mt-0.5">Bài viết đi qua Bộ lọc từ khóa cấm và hiển thị công khai sau khi Admin duyệt trên <code>/admin</code>.</div>
          </div>
          <button type="button" id="comm-toggle-form" class="ui-btn-primary ui-btn-sm">+ Viết bài mới</button>
        </div>
        <form id="comm-post-form" class="hidden space-y-2.5 pt-3 border-t border-blue-100 text-xs">
          <div class="grid gap-2.5 sm:grid-cols-2">
            <select id="comm-topic" class="h-10 rounded-xl border border-slate-200 bg-white px-3 font-bold text-slate-700">
              <option value="scam">Phòng chống Lừa đảo</option>
              <option value="password">Mật khẩu &amp; Bảo mật</option>
              <option value="privacy">Bảo vệ Dữ liệu cá nhân</option>
              <option value="netiquette" selected>Ứng xử Văn minh</option>
              <option value="copyright">Bản quyền Số &amp; AI</option>
            </select>
            <input id="comm-title" type="text" maxlength="160" required placeholder="Tiêu đề thông điệp tuyên truyền..." class="h-10 rounded-xl border border-slate-200 bg-white px-3 font-semibold" />
          </div>
          <textarea id="comm-content" rows="3" maxlength="1200" required placeholder="Chia sẻ mẹo an toàn mạng hoặc bài học của em (không ghi SĐT/tên thật)..." class="w-full rounded-xl border border-slate-200 bg-white p-3 font-medium"></textarea>
          <div id="comm-msg" class="hidden rounded-xl px-3 py-2 text-[11px] font-bold"></div>
          <div class="flex justify-end gap-2">
            <button type="button" id="comm-cancel" class="ui-btn-secondary ui-btn-xs">Hủy</button>
            <button type="submit" class="ui-btn-primary ui-btn-xs">Gửi bài chờ duyệt</button>
          </div>
        </form>
      </div>

      <div id="comm-approved-wrap" class="space-y-3"></div>
    `;

    grid.parentNode.insertBefore(hub, grid);

    const form = hub.querySelector('#comm-post-form');
    const msgEl = hub.querySelector('#comm-msg');
    hub.querySelector('#comm-toggle-form')?.addEventListener('click', () => form.classList.toggle('hidden'));
    hub.querySelector('#comm-cancel')?.addEventListener('click', () => form.classList.add('hidden'));
    document.querySelectorAll('[data-quick-comm-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sel = hub.querySelector('#comm-topic');
        if (sel) sel.value = btn.getAttribute('data-quick-comm-topic') || 'netiquette';
        form.classList.remove('hidden');
        hub.querySelector('#comm-title')?.focus();
        hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const loadApprovedPosts = async () => {
      const wrap = document.getElementById('comm-approved-wrap');
      if (!wrap) return;
      try {
        const resp = await fetch('/api/community/posts');
        if (!resp.ok) return;
        const posts = await resp.json();
        if (!Array.isArray(posts) || !posts.length) {
          wrap.innerHTML = '';
          return;
        }
        const topicFilter = document.getElementById('art-topic-filter')?.value || 'ALL';
        const q = (document.getElementById('social-search')?.value || '').trim().toLowerCase();
        const filtered = posts.filter(p => {
          if (topicFilter !== 'ALL' && p.topic_slug !== topicFilter) return false;
          if (q && !`${p.title} ${p.content} ${p.author_alias}`.toLowerCase().includes(q)) return false;
          return true;
        });
        if (!filtered.length) { wrap.innerHTML = ''; return; }
        wrap.innerHTML = `
          <div class="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-emerald-700 px-1">
            <span>Bài viết cộng đồng đã được kiểm duyệt (${filtered.length})</span>
            <button type="button" id="comm-refresh-btn" class="text-blue-600 hover:underline normal-case font-bold">Cập nhật</button>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
          ${filtered.map(p => {
            const sr = window.__SOCIAL_REACTIONS__;
            const cKey = `comm:${p.id}`;
            const st = sr ? sr.getStat(cKey) : { likes: 0, myReaction: '', reactions: {} };
            return `
            <article class="rounded-2xl border border-emerald-200/80 border-t-[3px] border-t-emerald-500 bg-white p-4 shadow-xs flex flex-col justify-between gap-2.5">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-extrabold text-emerald-700">✓ Đã duyệt</span>
                    <span class="rounded-full ${p.source === 'studio' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-700'} px-2.5 py-0.5 font-bold">${p.source === 'studio' ? 'Góc Sáng tạo' : 'Mạng xã hội'}</span>
                  </div>
                  <span class="text-[10.5px] font-semibold text-slate-400">${p.created_at ? new Date(p.created_at).toLocaleDateString('vi-VN') : ''}</span>
                </div>
                <h4 class="text-sm font-black text-slate-900 leading-snug">${escHtml(p.title)}</h4>
                <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line">${escHtml(p.content)}</p>
              </div>
              <div class="space-y-2 pt-2 border-t border-slate-100">
                <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                  <span>Tác giả ẩn danh: <span class="text-slate-800">${escHtml(p.author_alias)}${p.class_name ? ` · Lớp ${escHtml(p.class_name)}` : ''}</span></span>
                  ${sr ? sr.renderSummary(st.reactions, st.likes) : ''}
                </div>
                ${sr ? `<div class="pt-1 border-t border-slate-100 text-xs font-bold">${sr.renderPicker('community', cKey, st.myReaction)}</div>` : ''}
              </div>
            </article>`;
          }).join('')}
          </div>
        `;
        if (!wrap.dataset.reactBound) {
          wrap.dataset.reactBound = '1';
          wrap.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action="react"], button[data-action="like"]');
            if (!btn || !window.__SOCIAL_REACTIONS__) return;
            const key = btn.dataset.key;
            const rid = btn.dataset.action === 'react' ? (btn.dataset.reaction || 'like') : '__toggle__';
            const res = window.__SOCIAL_REACTIONS__.apply('community', key, rid);
            if (res && res.myReaction && typeof window.__SOCIAL_REACTIONS__.burst === 'function') {
              window.__SOCIAL_REACTIONS__.burst(btn, res.myReaction);
            }
            loadApprovedPosts();
          });
        }
        document.getElementById('comm-refresh-btn')?.addEventListener('click', loadApprovedPosts);
      } catch (_) {}
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = hub.querySelector('#comm-title').value.trim();
      const content = hub.querySelector('#comm-content').value.trim();
      const topic_slug = hub.querySelector('#comm-topic').value;
      const piiRe = /(\b0\d{9,10}\b|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,})/;
      if (piiRe.test(`${title} ${content}`)) {
        msgEl.className = 'rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 text-[11px] font-bold';
        msgEl.textContent = 'Vui lòng không nhập số điện thoại hoặc email cá nhân trong bài đăng nhé!';
        msgEl.classList.remove('hidden');
        return;
      }
      const nick = (window.state && window.state.student && window.state.student.nickname) ? window.state.student.nickname : 'Công dân số ẩn danh';
      const cls = (window.state && window.state.student && window.state.student.class_name) ? window.state.student.class_name : '';
      try {
        const resp = await fetch('/api/community/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'social', author_alias: nick, class_name: cls, topic_slug, title, content })
        });
        const d = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          msgEl.className = 'rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 text-[11px] font-bold';
          msgEl.textContent = d.error || 'Không gửi được bài viết.';
          msgEl.classList.remove('hidden');
          return;
        }
        msgEl.className = d.flagged_keywords
          ? 'rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 text-[11px] font-bold'
          : 'rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 text-[11px] font-bold';
        msgEl.textContent = d.message || 'Đã gửi bài viết chờ Admin duyệt!';
        msgEl.classList.remove('hidden');
        hub.querySelector('#comm-title').value = '';
        hub.querySelector('#comm-content').value = '';
        notify(d.message || 'Đã gửi bài viết chờ kiểm duyệt!');
      } catch (_) {
        notify('Không kết nối được máy chủ.', true);
      }
    });

    document.getElementById('art-topic-filter')?.addEventListener('change', loadApprovedPosts);
    document.getElementById('social-search')?.addEventListener('input', loadApprovedPosts);
    loadApprovedPosts();
  }

  // ==================== LUCIAN UX/UI #429 SOCIAL COMMAND SEARCH ====================
  function initSocialU429Search() {
    const root = document.getElementById('social-u429');
    if (!root || root.dataset.u429Bound) return;
    root.dataset.u429Bound = '1';

    const input = root.querySelector('.u429-in');
    const clearBtn = document.getElementById('social-search-clear');
    const kbd = root.querySelector('.u429-kb');
    const pill = root.querySelector('.u429-pill');
    const lb = root.querySelector('.u429-lb');
    const live = root.querySelector('.u429-live');
    if (!input || !pill || !lb) return;

    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
    const uid = 'u429soc' + Math.random().toString(36).slice(2, 6);
    lb.id = uid + 'lb';
    input.setAttribute('aria-controls', lb.id);
    if (kbd) kbd.textContent = mac ? '⌘K' : 'Ctrl K';

    const ICONS = {
      video: '<polygon points="6 4 20 12 6 20 6 4"/>',
      doc: '<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
      post: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      topic: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/>'
    };

    const TOPIC_SHORTCUTS = [
      { kind: 'topic', title: 'Phòng chống Lừa đảo & OTP', meta: 'Chuyên mục', topicVal: 'scam', keys: 'lua dao otp link gia mao phishing' },
      { kind: 'topic', title: 'Bảo mật Tài khoản & Mật khẩu', meta: 'Chuyên mục', topicVal: 'password', keys: 'mat khau 2fa bao mat tai khoan' },
      { kind: 'topic', title: 'Bảo vệ Dữ liệu & Quyền riêng tư', meta: 'Chuyên mục', topicVal: 'privacy', keys: 'du lieu ca nhan rieng tu pii' },
      { kind: 'topic', title: 'Ứng xử Văn minh & Chống bắt nạt', meta: 'Chuyên mục', topicVal: 'netiquette', keys: 'ung xu van minh bat nat mang tam ly' },
      { kind: 'topic', title: 'Bản quyền Số & Dùng AI minh bạch', meta: 'Chuyên mục', topicVal: 'copyright', keys: 'ban quyen ai creative commons nguon' }
    ];

    let livePool = [];
    let list = [];
    let act = -1;

    function normVi(str) {
      return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    }

    function syncClearBtn() {
      if (!clearBtn) return;
      const hasVal = input.value.trim().length > 0;
      clearBtn.classList.toggle('hidden', !hasVal);
      if (kbd) kbd.classList.toggle('hidden', hasVal);
    }

    function collectLiveItems() {
      const seen = new Set();
      const out = [];
      const add = (item) => {
        const cleanTitle = String(item.title || '').trim();
        if (!cleanTitle || seen.has(cleanTitle.toLowerCase())) return;
        seen.add(cleanTitle.toLowerCase());
        out.push({ ...item, title: cleanTitle });
      };
      document.querySelectorAll('#comm-approved-wrap article h4').forEach(h => add({ kind: 'post', title: h.textContent, meta: 'Cộng đồng' }));
      document.querySelectorAll('#articles-grid article h3, #articles-grid article h4').forEach(h => {
        const card = h.closest('article');
        const badgeText = (card?.querySelector('span')?.textContent || '').toUpperCase();
        const kind = badgeText.includes('VIDEO') ? 'video' : 'doc';
        const meta = badgeText.includes('VIDEO') ? 'Video' : (badgeText.includes('TÀI LIỆU') ? 'Tài liệu' : 'Bài viết');
        add({ kind, title: h.textContent, meta });
      });
      TOPIC_SHORTCUTS.forEach(add);
      livePool = out;
    }

    function hl(s, t) {
      const i = s.toLowerCase().indexOf(t);
      if (i < 0) return escHtml(s);
      return escHtml(s.slice(0, i)) + '<mark>' + escHtml(s.slice(i, i + t.length)) + '</mark>' + escHtml(s.slice(i + t.length));
    }

    function setOpen(v) {
      root.classList.toggle('is-open', v);
      input.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (!v) input.removeAttribute('aria-activedescendant');
    }

    function paint(jump) {
      Array.prototype.forEach.call(lb.querySelectorAll('.u429-o'), (o, i) => {
        o.setAttribute('aria-selected', i === act ? 'true' : 'false');
      });
      if (jump) { pill.style.transition = 'none'; void pill.offsetWidth; }
      pill.style.setProperty('--py', (Math.max(0, act) * 40) + 'px');
      pill.style.setProperty('--po', act >= 0 ? 1 : 0);
      if (jump) { void pill.offsetWidth; pill.style.transition = ''; }
      if (act >= 0) input.setAttribute('aria-activedescendant', uid + act);
      else input.removeAttribute('aria-activedescendant');
    }

    function renderList() {
      syncClearBtn();
      collectLiveItems();
      const rawT = input.value.trim();
      const t = rawT.toLowerCase();
      const tNorm = normVi(rawT);
      if (!t) {
        list = livePool.slice(0, 6);
      } else {
        list = livePool
          .filter(d => {
            const hay = `${d.title} ${d.meta} ${d.keys || ''}`;
            return hay.toLowerCase().includes(t) || normVi(hay).includes(tNorm);
          })
          .sort((a, b) => (a.title.toLowerCase().indexOf(t) === 0 ? 0 : 1) - (b.title.toLowerCase().indexOf(t) === 0 ? 0 : 1))
          .slice(0, 6);
      }
      lb.innerHTML = list.length ? list.map((d, i) => {
        const ic = `<span class="u429-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[d.kind] || ICONS.doc}</svg></span>`;
        return `<div class="u429-o" role="option" id="${uid + i}" aria-selected="false" style="--i:${i}">${ic}<span class="u429-t">${t ? hl(d.title, t) : escHtml(d.title)}</span><span class="u429-m">${escHtml(d.meta)}</span><span class="u429-en" aria-hidden="true">↵</span></div>`;
      }).join('') : '<div class="u429-no">Không tìm thấy nội dung phù hợp — thử gõ từ khóa ngắn hơn</div>';

      const was = root.classList.contains('is-open');
      setOpen(true);
      if (!was) {
        Array.prototype.forEach.call(lb.children, o => {
          o.style.animation = 'none'; void o.offsetWidth; o.style.animation = '';
        });
      }
      act = list.length ? 0 : -1;
      paint(true);
      if (live) live.textContent = list.length ? `${list.length} gợi ý` : 'Không có kết quả';
    }

    function choose(i) {
      const d = list[i];
      if (!d) return;
      const filterSel = document.getElementById('art-topic-filter');
      setOpen(false);
      if (d.topicVal && filterSel) {
        filterSel.value = d.topicVal;
        input.value = '';
        syncClearBtn();
        filterSel.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        if (filterSel && filterSel.value !== 'ALL') {
          filterSel.value = 'ALL';
          filterSel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        input.value = d.title;
        syncClearBtn();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        setOpen(false);
      }
    }

    clearBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.value = '';
      syncClearBtn();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      setOpen(false);
      input.focus();
    });

    input.addEventListener('input', () => renderList());
    input.addEventListener('focus', () => renderList());
    syncClearBtn();
    input.addEventListener('keydown', (e) => {
      const open = root.classList.contains('is-open');
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && list.length) {
        e.preventDefault();
        if (!open) { renderList(); return; }
        act = (act + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        paint(false);
      } else if (e.key === 'Enter' && open && act >= 0) {
        e.preventDefault();
        choose(act);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      const tab = document.getElementById('tab-articles');
      if (!tab || tab.classList.contains('hidden')) return;
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        input.focus({ preventScroll: true });
        input.select();
        renderList();
      }
    });
    root.querySelector('.u429-dd')?.addEventListener('mousedown', (e) => e.preventDefault());
    lb.addEventListener('pointermove', (e) => {
      const o = e.target.closest('.u429-o');
      if (!o) return;
      const i = Array.prototype.indexOf.call(lb.children, o);
      if (i !== act) { act = i; paint(false); }
    });
    lb.addEventListener('click', (e) => {
      const o = e.target.closest('.u429-o');
      if (o) choose(Array.prototype.indexOf.call(lb.children, o));
    });
    root.addEventListener('focusout', (e) => {
      if (!e.relatedTarget || !root.contains(e.relatedTarget)) setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initSocialU429Search, 300));
  } else {
    setTimeout(initSocialU429Search, 300);
  }
})();
