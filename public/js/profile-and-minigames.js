// Hồ sơ XP/Xu, Cửa hàng Trang bị & Trình chọn 2 Minigame (đã xóa toàn bộ dữ liệu vùng bản đồ)
(function () {
  const COSMETICS = [
    { id: 'crown', icon: '👑', name: 'Vương miện Số', cost: 30, desc: 'Biểu tượng thủ lĩnh bảo vệ thế giới mạng' },
    { id: 'cape', icon: '🦸', name: 'Áo choàng Bảo mật', cost: 45, desc: 'Tăng phong thái anh hùng Tỉnh Táo Online' },
    { id: 'glasses', icon: '🕶️', name: 'Kính Thám tử', cost: 40, desc: 'Nhìn thấu mọi đường link và tin nhắn giả' },
    { id: 'shield', icon: '🛡️', name: 'Khiên Ánh Sáng', cost: 60, desc: 'Bảo vệ dữ liệu cá nhân trước mọi cuộc tấn công' },
    { id: 'sparkle', icon: '✨', name: 'Hào quang Cầu vồng', cost: 80, desc: 'Trang bị huyền thoại cho Đại sứ Công dân số' }
  ];

  const MINIGAME_META = {
    chatvoinguoila: {
      title: 'Chat Với Người Lạ – Trò Chơi Học Tập Tương Tác',
      sub: '36 tình huống chat & cuộc gọi giả lập giúp rèn phản xạ nhận diện rủi ro an toàn mạng.',
      url: 'minigames/chat_voi_nguoi_la.html?v=20270102c',
      bg: '#F5F7FC'
    },
    trieuphu: {
      title: 'Ai Là Triệu Phú – Công Dân Số',
      sub: '20 câu hỏi trắc nghiệm + 4 quyền trợ giúp kinh điển và MC đọc tiếng Việt.',
      url: 'minigames/ai_la_trieu_phu_cong_dan_so.html?v=20270102c',
      bg: '#0a0f2c'
    },
    cotyphu: {
      title: 'Cờ Tỷ Phú Công Dân Số',
      sub: 'Chế độ Minigame tương tác 1 người + 3 Bot hoặc chơi nhóm 2–4 người.',
      url: 'minigames/co_ty_phu_cong_dan_so.html?v=20270102c',
      bg: '#06133a'
    }
  };

  function getLevelInfo(xp) {
    const thresholds = [
      { lv: 1, min: 0, max: 100, title: 'Tân Binh Kỹ Thuật Số' },
      { lv: 2, min: 100, max: 250, title: 'Chiến Binh An Toàn Mạng' },
      { lv: 3, min: 250, max: 450, title: 'Thám Tử Không Gian Mạng' },
      { lv: 4, min: 450, max: 700, title: 'Vệ Binh Dữ Liệu' },
      { lv: 5, min: 700, max: 1000, title: 'Hiệp Sĩ Tử Tế' },
      { lv: 6, min: 1000, max: 1500, title: 'Huyền Thoại Tỉnh Táo Online' }
    ];
    let cur = thresholds[0];
    for (const t of thresholds) {
      if (xp >= t.min) cur = t;
    }
    const pct = Math.min(100, Math.max(6, Math.round(((xp - cur.min) / Math.max(1, cur.max - cur.min)) * 100)));
    return { ...cur, pct };
  }

  function saveOfflineProfile() {
    if (!state.student || state.useServer) return;
    const key = `${(state.student.nickname || 'anhhungso').toLowerCase()}__${state.student.school_level}__${state.student.class_name}`;
    let store = {};
    try { store = JSON.parse(localStorage.getItem('dca_rpg_profiles_v1') || '{}'); } catch (e) {}
    store[key] = { student: state.student, progressMap: state.progressMap || {}, rpgMissions: {} };
    try { localStorage.setItem('dca_rpg_profiles_v1', JSON.stringify(store)); } catch (e) {}
  }

  function renderProfileEnhancements() {
    if (!state.student) return;
    const xp = Number(state.student.xp || 0);
    const coins = Number(state.student.coins || 0);
    const lv = getLevelInfo(xp);

    const elLv = document.getElementById('map-rpg-level');
    if (elLv) elLv.textContent = `Lv.${lv.lv}`;
    const elCoins = document.getElementById('map-coins');
    if (elCoins) elCoins.textContent = `${coins} 🪙`;
    const elTitle = document.getElementById('map-level-title');
    if (elTitle) elTitle.textContent = lv.title;
    const elNext = document.getElementById('map-xp-next');
    if (elNext) elNext.textContent = `${xp} / ${lv.max} XP`;
    const elBar = document.getElementById('map-xp-bar');
    if (elBar) elBar.style.width = `${lv.pct}%`;
  }

  function renderShop() {
    const grid = document.getElementById('rpg-shop-grid');
    if (!grid || !state.student) return;
    const owned = Array.isArray(state.student.cosmetics) ? state.student.cosmetics : [];
    const coins = Number(state.student.coins || 0);
    grid.innerHTML = COSMETICS.map(item => {
      const has = owned.includes(item.id);
      const canBuy = coins >= item.cost;
      return `
        <div class="rounded-2xl border ${has ? 'border-emerald-300 bg-emerald-50/70' : 'border-amber-200 bg-white'} p-4 flex flex-col justify-between gap-3">
          <div class="flex items-start gap-3">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-2xl">${item.icon}</span>
            <div>
              <div class="text-sm font-extrabold text-slate-900">${item.name}</div>
              <p class="mt-0.5 text-xs text-slate-500">${item.desc}</p>
            </div>
          </div>
          <button type="button" data-buy-cosmetic="${item.id}" ${has || !canBuy ? 'disabled' : ''} class="w-full rounded-xl py-2 text-xs font-extrabold transition ${has ? 'bg-emerald-100 text-emerald-700 cursor-default' : canBuy ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}">
            ${has ? '✓ Đã sở hữu' : `Mua (${item.cost} 🪙)`}
          </button>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-buy-cosmetic]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.buyCosmetic;
        const item = COSMETICS.find(c => c.id === id);
        if (!item || !state.student) return;
        const ownedList = Array.isArray(state.student.cosmetics) ? state.student.cosmetics : [];
        if (ownedList.includes(id) || Number(state.student.coins || 0) < item.cost) return;
        if (state.useServer && state.student.id && typeof apiFetch === 'function') {
          try {
            const res = await apiFetch('/api/rpg/cosmetic', {
              method: 'POST',
              body: JSON.stringify({ cosmetic_id: id, action: 'buy' })
            });
            state.student.coins = Number(res.coins ?? (Number(state.student.coins || 0) - item.cost));
            state.student.cosmetics = Array.isArray(res.cosmetics) && res.cosmetics.includes(id)
              ? res.cosmetics
              : [...ownedList, id];
            if (res.equipped_cosmetic) state.student.equipped_cosmetic = res.equipped_cosmetic;
          } catch (_) {
            state.student.coins = Number(state.student.coins || 0) - item.cost;
            state.student.cosmetics = [...ownedList, id];
          }
        } else {
          state.student.coins = Number(state.student.coins || 0) - item.cost;
          state.student.cosmetics = [...ownedList, id];
          saveOfflineProfile();
        }
        renderProfileEnhancements();
        renderShop();
        if (typeof showToast === 'function') showToast(`Đã mở khóa ${item.icon} ${item.name}!`);
      });
    });
  }

  window.renderRpgMapEnhancements = renderProfileEnhancements;

  window.closeMinigamePlayer = function () {
    const frame = document.getElementById('minigame-frame');
    if (frame) {
      frame.removeAttribute('srcdoc');
      frame.removeAttribute('src');
    }
    document.getElementById('minigame-player-card')?.classList.add('hidden');
    document.getElementById('minigame-hub')?.classList.remove('hidden');
  };

  window.openMinigameHub = function () {
    window.closeMinigamePlayer();
    if (typeof switchTab === 'function') switchTab('minigame');
  };

  window.launchMinigame = function (gameKey) {
    const meta = MINIGAME_META[gameKey];
    if (!meta) return;
    if (typeof window.hasConfirmedRoleForPlay === 'function' && !window.hasConfirmedRoleForPlay()) {
      window.requireRoleBeforePlay(
        () => window.launchMinigame(gameKey),
        'Học sinh bắt buộc chọn vai trò và nhập lớp trước khi tham gia Minigame!'
      );
      return;
    }
    if (typeof switchTab === 'function') switchTab('minigame');
    const titleEl = document.getElementById('minigame-active-title');
    const subEl = document.getElementById('minigame-active-sub');
    const frame = document.getElementById('minigame-frame');
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.sub;
    document.getElementById('minigame-hub')?.classList.add('hidden');
    document.getElementById('minigame-player-card')?.classList.remove('hidden');
    const frameWrap = document.getElementById('minigame-frame-wrap');
    if (frameWrap && meta.bg) frameWrap.style.backgroundColor = meta.bg;
    if (frame) {
      frame.removeAttribute('srcdoc');
      frame.src = meta.url;
    }
  };

  document.querySelectorAll('[data-launch-mg]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.launchMg;
      if (key) window.launchMinigame(key);
    });
  });
  document.getElementById('btn-minigame-back-world')?.addEventListener('click', () => {
    window.closeMinigamePlayer();
    if (typeof switchTab === 'function') switchTab('world');
    setTimeout(() => {
      document.getElementById('world-minigame-zone')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  });
  document.getElementById('btn-hub-goto-world')?.addEventListener('click', () => {
    window.closeMinigamePlayer();
    if (typeof switchTab === 'function') switchTab('world');
  });
  document.getElementById('btn-switch-minigame')?.addEventListener('click', () => window.closeMinigamePlayer());
  function exitMinigameFullscreen() {
    const wrap = document.getElementById('minigame-frame-wrap');
    if (wrap) wrap.classList.remove('mg-pseudo-fs');
    document.body.classList.remove('overflow-hidden');
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }
  document.getElementById('btn-minigame-fullscreen')?.addEventListener('click', () => {
    const wrap = document.getElementById('minigame-frame-wrap');
    if (!wrap) return;
    if (document.fullscreenElement || wrap.classList.contains('mg-pseudo-fs')) {
      exitMinigameFullscreen();
      return;
    }
    if (typeof wrap.requestFullscreen === 'function') {
      wrap.requestFullscreen().catch(() => {
        wrap.classList.add('mg-pseudo-fs');
        document.body.classList.add('overflow-hidden');
      });
    } else {
      wrap.classList.add('mg-pseudo-fs');
      document.body.classList.add('overflow-hidden');
    }
  });
  document.getElementById('btn-minigame-exit-fs')?.addEventListener('click', exitMinigameFullscreen);
  document.getElementById('btn-open-shop')?.addEventListener('click', () => {
    const panel = document.getElementById('rpg-shop-panel');
    if (!panel) return;
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) renderShop();
  });
  document.getElementById('btn-close-shop')?.addEventListener('click', () => {
    document.getElementById('rpg-shop-panel')?.classList.add('hidden');
  });

  window.addEventListener('message', async (ev) => {
    if (ev.origin !== window.location.origin && ev.origin !== 'null') return;
    const d = ev.data;
    if (!d || typeof d !== 'object' || d.type !== 'dh_minigame_complete') return;
    if (typeof ensureGuestStudent === 'function') ensureGuestStudent();
    if (!state.student) return;
    const xpGain = Math.min(200, Math.max(0, Math.round(Number(d.xp) || 30)));
    const coinGain = Math.round(xpGain / 2);
    if (state.useServer && state.student.id && typeof apiFetch === 'function') {
      try {
        const res = await apiFetch('/api/minigame/complete', {
          method: 'POST',
          body: JSON.stringify({ game_slug: d.game || 'minigame', xp_gain: xpGain })
        });
        state.student.xp = res.xp;
        state.student.coins = res.coins;
        state.student.badges = res.badges || state.student.badges;
      } catch (_) {
        state.student.xp = Number(state.student.xp || 0) + xpGain;
        state.student.coins = Number(state.student.coins || 0) + coinGain;
      }
    } else {
      state.student.xp = Number(state.student.xp || 0) + xpGain;
      state.student.coins = Number(state.student.coins || 0) + coinGain;
      saveOfflineProfile();
    }
    const hdrXp = document.getElementById('header-xp');
    if (hdrXp) hdrXp.textContent = `${state.student.xp} XP`;
    const mapXp = document.getElementById('map-xp');
    if (mapXp) mapXp.textContent = `${state.student.xp} XP`;
    renderProfileEnhancements();
    if (typeof showToast === 'function') showToast(`Hoàn thành Minigame (+${xpGain} XP, +${coinGain} 🪙)!`);
  });
})();
