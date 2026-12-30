// ==================== TÀI LIỆU HỌC TẬP (TRANG HỌC SINH) ====================
// Đồng bộ trực tiếp với kho Tài liệu & Giáo án do Giáo viên đăng tải + Hiệu ứng tải file Lucian UX/UI #004
(function () {
  const LESSON_PLANS_KEY = 'dca_teacher_lesson_plans_v1';
  const LP_IDB_NAME = 'dca_teacher_files_db';
  const LP_IDB_STORE = 'files';

  const LP_TYPES = {
    giaon: { label: 'Kế hoạch bài dạy (Giáo án)', short: 'Giáo án', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    slide: { label: 'Slide bài giảng', short: 'Slide', badge: 'bg-orange-50 text-orange-700 border-orange-200' },
    phieu: { label: 'Phiếu học tập', short: 'Phiếu HT', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    thaoluan: { label: 'Câu hỏi thảo luận', short: 'Thảo luận', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    rubric: { label: 'Tiêu chí đánh giá (Rubric)', short: 'Rubric', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
    video: { label: 'Video bài giảng', short: 'Video', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    khac: { label: 'Cẩm nang / Tài liệu khác', short: 'Cẩm nang / Khác', badge: 'bg-slate-100 text-slate-700 border-slate-200' }
  };

  const LEVEL_SECTIONS = [
    { key: 'tieuhoc', label: 'Tiểu học (Lớp 1–5)', short: 'Tiểu học', accent: 'border-sky-200 bg-sky-50/70 text-sky-900', pill: 'bg-sky-600 text-white' },
    { key: 'thcs', label: 'THCS (Lớp 6–9)', short: 'THCS', accent: 'border-indigo-200 bg-indigo-50/70 text-indigo-900', pill: 'bg-indigo-600 text-white' },
    { key: 'thpt', label: 'THPT (Lớp 10–12)', short: 'THPT', accent: 'border-purple-200 bg-purple-50/70 text-purple-900', pill: 'bg-purple-600 text-white' },
    { key: 'all', label: 'Tài liệu Dùng chung 3 Cấp', short: 'Dùng chung', accent: 'border-emerald-200 bg-emerald-50/70 text-emerald-900', pill: 'bg-emerald-600 text-white' }
  ];

  const SM_ICONS = {
    book: '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    video: '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 15 12 10 15 10 9"/></svg>',
    link: '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    file: '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    eye: '<svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  function normLevelKey(lv) {
    const v = String(lv || 'all').toLowerCase();
    if (v === 'tieuhoc' || v === 'thcs' || v === 'thpt') return v;
    return 'all';
  }

  const LEVELS = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
  const TOPICS = [
    { slug: 'password', short: 'CĐ 1', label: 'Mật khẩu & Bảo mật' },
    { slug: 'scam', short: 'CĐ 2', label: 'Chống lừa đảo' },
    { slug: 'privacy', short: 'CĐ 3', label: 'Quyền riêng tư' },
    { slug: 'netiquette', short: 'CĐ 4', label: 'Ứng xử văn minh' },
    { slug: 'copyright', short: 'CĐ 5', label: 'Bản quyền & Nguồn tin' }
  ];

  let smSearch = '';
  let smFilterType = 'ALL';
  let smFilterLevel = 'ALL';
  let smFilterTopic = 'ALL';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatFileSize(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return 'Tệp tải về';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getMaterials() {
    let localArr = [];
    try {
      const raw = localStorage.getItem(LESSON_PLANS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) localArr = arr;
    } catch (_) {}
    const serverArr = Array.isArray(window.__SERVER_MATERIALS__) ? window.__SERVER_MATERIALS__ : [];
    const seen = new Set(serverArr.map(x => String(x.title || '').toLowerCase()));
    return [...serverArr, ...localArr.filter(x => !seen.has(String(x.title || '').toLowerCase()))];
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('No IDB'));
      const req = indexedDB.open(LP_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(LP_IDB_STORE)) db.createObjectStore(LP_IDB_STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGetFile(id) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(LP_IDB_STORE, 'readonly');
        const req = tx.objectStore(LP_IDB_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) { return null; }
  }

  function getExtBadge(fileName, sourceType) {
    if (sourceType === 'video' || sourceType === 'video-link') return { label: 'VIDEO', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    if (sourceType === 'link') return { label: 'LINK', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' };
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    if (['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext)) return { label: 'VIDEO', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    if (ext === 'pdf') return { label: 'PDF', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    if (ext === 'doc' || ext === 'docx') return { label: 'DOCX', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    if (ext === 'ppt' || ext === 'pptx') return { label: 'PPTX', cls: 'bg-orange-50 text-orange-700 border-orange-200' };
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return { label: 'XLSX', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return { label: 'IMG', cls: 'bg-purple-50 text-purple-700 border-purple-200' };
    if (ext === 'txt' || ext === 'md') return { label: 'TXT', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
    return { label: (ext || 'FILE').toUpperCase().slice(0, 4), cls: 'bg-slate-100 text-slate-700 border-slate-200' };
  }

  function resolveEmbedMedia(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return { kind: 'none', url: '' };
    if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(u)) return { kind: 'video', url: u };
    let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (m) return { kind: 'iframe', url: `https://www.youtube.com/embed/${m[1]}?rel=0` };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { kind: 'iframe', url: `https://player.vimeo.com/video/${m[1]}` };
    m = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (m) return { kind: 'iframe', url: `https://drive.google.com/file/d/${m[1]}/preview` };
    m = u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
    if (m) return { kind: 'iframe', url: `https://docs.google.com/${m[1]}/d/${m[2]}/preview` };
    if (/canva\.com\/design\//i.test(u)) {
      const embedUrl = u.includes('?embed') ? u : (u.split('?')[0].replace(/\/(edit|view)$/, '/view') + '?embed');
      return { kind: 'iframe', url: embedUrl };
    }
    return { kind: 'iframe', url: u };
  }

  async function extractPptxSlides(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    const slides = [];
    let offset = 0;
    const decoder = new TextDecoder('utf-8');
    while (offset + 30 < bytes.length) {
      if (dv.getUint32(offset, true) !== 0x04034b50) break;
      const compMethod = dv.getUint16(offset + 8, true);
      const compSize = dv.getUint32(offset + 18, true);
      const nameLen = dv.getUint16(offset + 26, true);
      const extraLen = dv.getUint16(offset + 28, true);
      const name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
      const dataStart = offset + 30 + nameLen + extraLen;
      const dataEnd = dataStart + compSize;
      if (/^ppt\/slides\/slide\d+\.xml$/i.test(name) && compSize > 0 && dataEnd <= bytes.length) {
        const num = Number((name.match(/slide(\d+)\.xml/i) || [])[1] || 0);
        const chunk = bytes.subarray(dataStart, dataEnd);
        let xml = '';
        if (compMethod === 0) xml = decoder.decode(chunk);
        else if (compMethod === 8 && typeof DecompressionStream !== 'undefined') {
          try {
            const ds = new DecompressionStream('deflate-raw');
            xml = await new Response(new Blob([chunk]).stream().pipeThrough(ds)).text();
          } catch (_) {}
        }
        if (xml) {
          const texts = [...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)]
            .map(m => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim())
            .filter(Boolean);
          slides.push({ num, texts });
        }
      }
      offset = dataEnd;
      if (compSize === 0) break;
    }
    return slides.sort((a, b) => a.num - b.num);
  }

  async function previewMaterial(id) {
    const item = getMaterials().find(x => x.id === id);
    if (!item) return;

    let url = '';
    let bodyHtml = '';
    let sheetData = null;

    if (item.sourceType === 'link' || item.sourceType === 'video-link') {
      const emb = resolveEmbedMedia(item.url);
      if (emb.kind === 'video') {
        bodyHtml = `<div class="bg-slate-950 rounded-2xl p-2 flex justify-center"><video controls autoplay playsinline class="w-full max-h-[70vh] rounded-xl bg-black"><source src="${esc(emb.url)}"></video></div>`;
      } else if (emb.kind === 'iframe') {
        bodyHtml = `<div class="space-y-2.5">
          <iframe src="${esc(emb.url)}" class="w-full h-[70vh] rounded-2xl border border-slate-200 bg-white" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
          <div class="text-center text-[11px] text-slate-500">Nếu trang web chặn nhúng trực tiếp, bấm <strong>Mở tab mới ↗</strong> ở góc trên.</div>
        </div>`;
      }
    } else {
      const rec = await idbGetFile(id);
      if (!rec || !rec.blob) {
        if (typeof window.showToast === 'function') window.showToast('Không tìm thấy tệp trong trình duyệt.', true);
        return;
      }
      const blob = rec.blob;
      url = URL.createObjectURL(blob);
      const mime = String(rec.type || item.mimeType || '').toLowerCase();
      const ext = String(item.fileName || '').split('.').pop().toLowerCase();

      if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
        bodyHtml = `<div class="flex justify-center bg-slate-50 rounded-2xl p-3 max-h-[72vh] overflow-auto"><img src="${url}" alt="${esc(item.title)}" class="max-h-[68vh] rounded-xl object-contain" /></div>`;
      } else if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext)) {
        bodyHtml = `<div class="bg-slate-950 rounded-2xl p-2 flex justify-center"><video controls autoplay playsinline class="w-full max-h-[70vh] rounded-xl bg-black"><source src="${url}" type="${esc(mime || 'video/mp4')}"></video></div>`;
      } else if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a'].includes(ext)) {
        bodyHtml = `<div class="rounded-2xl bg-slate-50 p-8 text-center space-y-3"><div class="text-4xl">🎧</div><div class="text-sm font-black">${esc(item.fileName)}</div><audio controls autoplay src="${url}" class="mx-auto w-full max-w-md"></audio></div>`;
      } else if (mime === 'application/pdf' || ext === 'pdf') {
        bodyHtml = `<iframe src="${url}" class="w-full h-[72vh] rounded-2xl border border-slate-200 bg-white"></iframe>`;
      } else if (ext === 'docx' && window.mammoth && typeof window.mammoth.convertToHtml === 'function') {
        try {
          const ab = await blob.arrayBuffer();
          const res = await window.mammoth.convertToHtml({ arrayBuffer: ab });
          bodyHtml = `<div class="tp-docx-preview">${(res && res.value) || '<p class="text-slate-500">Tệp Word trống.</p>'}</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-rose-700">Không đọc được tệp DOCX. Em hãy bấm Tải về nhé.</div>`;
        }
      } else if (['xlsx', 'xls', 'csv'].includes(ext) && window.XLSX) {
        try {
          const ab = await blob.arrayBuffer();
          const wb = window.XLSX.read(ab, { type: 'array' });
          sheetData = wb.SheetNames.map(name => ({ name, html: window.XLSX.utils.sheet_to_html(wb.Sheets[name], { editable: false }) }));
          const tabs = sheetData.length > 1
            ? `<div class="flex flex-wrap gap-1.5 mb-3">${sheetData.map((s, idx) => `<button type="button" data-sm-xlsx-tab="${idx}" class="rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${idx === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}">${esc(s.name)}</button>`).join('')}</div>`
            : '';
          bodyHtml = `${tabs}<div id="sm-xlsx-box" class="tp-xlsx-preview overflow-auto max-h-[68vh] rounded-2xl border border-slate-200">${sheetData[0]?.html || ''}</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-rose-700">Không đọc được bảng tính.</div>`;
        }
      } else if (ext === 'pptx') {
        try {
          const slides = await extractPptxSlides(await blob.arrayBuffer());
          bodyHtml = slides.length
            ? `<div class="space-y-4 max-w-3xl mx-auto">${slides.map(sl => `<div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"><div class="inline-flex rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-black text-orange-700">Slide ${sl.num}</div><div class="space-y-1.5 text-sm text-slate-800">${sl.texts.map((t, i) => `<p class="${i === 0 ? 'text-base font-black text-indigo-900' : ''}">${esc(t)}</p>`).join('')}</div></div>`).join('')}</div>`
            : `<div class="p-8 text-center text-xs text-slate-500">Bấm Tải về để xem bài trình chiếu PowerPoint đầy đủ.</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-slate-500">Bấm Tải về để mở tệp trình chiếu.</div>`;
        }
      } else if (mime.startsWith('text/') || ['txt', 'md', 'json', 'html'].includes(ext)) {
        bodyHtml = `<pre class="max-h-[70vh] overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs whitespace-pre-wrap font-mono">${esc((await blob.text()).slice(0, 80000))}</pre>`;
      } else {
        bodyHtml = `<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3"><div class="text-4xl">📄</div><div class="text-sm font-black">${esc(item.fileName)}</div><p class="text-xs text-slate-500">Bấm nút Tải về để mở trên máy.</p></div>`;
      }
    }

    const modal = document.createElement('div');
    modal.id = 'sm-preview-modal';
    modal.className = 'fixed inset-0 z-[198] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs';
    const actionBtn = (item.sourceType === 'link' || item.sourceType === 'video-link')
      ? `<a href="${esc(item.url || '#')}" target="_blank" rel="noopener noreferrer" class="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white">↗ Mở tab mới</a>`
      : `<a href="${url}" download="${esc(item.fileName || item.title)}" class="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white">⬇ Tải về</a>`;

    modal.innerHTML = `<div class="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100">
        <div class="text-sm font-black truncate text-indigo-950">${esc(item.title)}</div>
        <div class="flex items-center gap-2 shrink-0">${actionBtn}<button type="button" id="sm-prev-close" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">✕</button></div>
      </div>
      <div class="p-4 overflow-auto flex-1 bg-slate-50/70">${bodyHtml}</div>
    </div>`;
    document.body.appendChild(modal);

    if (sheetData && sheetData.length > 1) {
      const box = modal.querySelector('#sm-xlsx-box');
      modal.querySelectorAll('[data-sm-xlsx-tab]').forEach(tb => {
        tb.addEventListener('click', () => {
          const i = Number(tb.dataset.smXlsxTab);
          if (box && sheetData[i]) box.innerHTML = sheetData[i].html;
          modal.querySelectorAll('[data-sm-xlsx-tab]').forEach((b, idx) => {
            b.className = `rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${idx === i ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`;
          });
        });
      });
    }

    const close = () => { modal.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); };
    modal.querySelector('#sm-prev-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  }

  function initInlineU004Button(widgetRoot, itemId) {
    const btn = widgetRoot.querySelector('.u004-btn');
    const pct = widgetRoot.querySelector('.u004-pct');
    const eta = widgetRoot.querySelector('.u004-eta');
    const live = widgetRoot.querySelector('.u004-live');
    if (!btn) return;
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, timers = [], t0 = 0;
    const DUR = rm ? 480 : 1850;
    const later = (fn, ms) => { timers.push(setTimeout(() => { if (widgetRoot.isConnected) fn(); }, ms)); };
    const clear = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; };
    const set = (v) => { btn.style.setProperty('--p', v.toFixed(4)); pct.textContent = Math.round(v * 100) + '%'; };
    const curve = (x) => Math.min(1, x + Math.sin(x * Math.PI * 3) * 0.045 * (1 - x));
    const reset = () => { clear(); widgetRoot.dataset.state = 'idle'; set(0); if (live) live.textContent = ''; };

    async function commitRealDownload() {
      const item = getMaterials().find(x => x.id === itemId);
      if (!item) return;
      const rec = await idbGetFile(itemId);
      if (!rec || !rec.blob) {
        if (typeof window.showToast === 'function') window.showToast('Không tìm thấy tệp trong trình duyệt.', true);
        return;
      }
      const url = URL.createObjectURL(rec.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.fileName || item.title || 'tai_lieu';
      a.dataset.u004Bypass = '1';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
    }

    function finish() {
      commitRealDownload();
      widgetRoot.dataset.state = 'fold';
      if (live) live.textContent = 'Tải tệp hoàn tất';
      if (typeof window.playTone === 'function') { try { window.playTone('correct'); } catch (_) {} }
      later(() => { widgetRoot.dataset.state = 'done'; }, rm ? 90 : 520);
      later(reset, rm ? 1500 : 2900);
    }

    function step(now) {
      if (!widgetRoot.isConnected || widgetRoot.dataset.state !== 'run') return;
      const x = Math.min(1, (now - t0) / DUR);
      set(curve(x));
      const left = Math.max(0, Math.ceil((1 - x) * DUR / 1000 * 1.5));
      eta.textContent = left > 0 ? `Còn ${left}s` : 'Hoàn tất...';
      if (x < 1) raf = requestAnimationFrame(step);
      else finish();
    }

    btn.addEventListener('click', () => {
      const s = widgetRoot.dataset.state;
      if (s === 'run') {
        clear(); widgetRoot.dataset.state = 'idle'; set(0);
        if (live) live.textContent = 'Đã hủy tải';
        return;
      }
      if (s !== 'idle') { reset(); return; }
      clear(); set(0);
      widgetRoot.dataset.state = 'run';
      if (live) live.textContent = 'Bắt đầu tải tệp';
      later(() => { t0 = performance.now(); raf = requestAnimationFrame(step); }, rm ? 0 : 200);
    });
  }

  function renderMaterialCard(item) {
    const tm = LP_TYPES[item.docType] || LP_TYPES.khac;
    const ext = getExtBadge(item.fileName, item.sourceType);
    const lvKey = normLevelKey(item.schoolLevel);
    const lvSec = LEVEL_SECTIONS.find(s => s.key === lvKey) || LEVEL_SECTIONS[3];
    const topicObj = TOPICS.find(t => t.slug === item.topicSlug);
    const topicText = topicObj ? topicObj.label : 'Chung 5 chủ đề';
    const isLink = item.sourceType === 'link' || item.sourceType === 'video-link';
    const isVideo = item.sourceType === 'video' || item.sourceType === 'video-link' || /\.(mp4|webm|mov|m4v|ogg)$/i.test(item.fileName || '');
    return `
      <div class="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-3.5">
        <div class="flex items-start gap-3.5">
          <div class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border font-black shadow-2xs ${ext.cls}">
            <span>${isVideo ? SM_ICONS.video : (isLink ? SM_ICONS.link : SM_ICONS.file)}</span>
            <span class="mt-1 text-[9px] tracking-wider">${ext.label}</span>
          </div>
          <div class="min-w-0 flex-1 space-y-1.5">
            <div class="text-sm font-black text-slate-900 line-clamp-2">${esc(item.title)}</div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
              <span class="rounded-full px-2 py-0.5 ${lvSec.pill}">${esc(lvSec.short)}</span>
              <span class="rounded-full border px-2 py-0.5 ${tm.badge}">${esc(tm.short)}</span>
              <span class="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">${esc(topicText)}</span>
            </div>
            ${item.note ? `<p class="text-[11px] text-slate-500 line-clamp-2">${esc(item.note)}</p>` : ''}
            <div class="text-[10px] text-slate-400 truncate">
              ${isLink ? esc(item.url || '') : `${esc(item.fileName || '')} · ${formatFileSize(item.size)}`} ${item.uploadedAt ? `· ${esc(item.uploadedAt)}` : ''}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          <button type="button" data-sm-preview="${esc(item.id)}" class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 px-4 py-2 text-xs font-extrabold text-indigo-700 transition">
            ${isVideo ? SM_ICONS.video : SM_ICONS.eye}<span>${isVideo ? 'Xem video' : 'Xem nhanh'}</span>
          </button>
          ${isLink
            ? `<a href="${esc(item.url || '#')}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 rounded-full bg-cyan-50 hover:bg-cyan-100 px-4 py-2 text-xs font-extrabold text-cyan-700 transition">${SM_ICONS.link}<span>Mở tài liệu</span></a>`
            : `<div class="ux u004 u004-inline" data-state="idle" data-sm-u004-id="${esc(item.id)}">
                 <button class="u004-btn" type="button" aria-label="Tải xuống ${esc(item.title)}">
                   <span class="u004-track" aria-hidden="true"><span class="u004-bar"></span></span>
                   <span class="u004-idle" aria-hidden="true">
                     <span class="u004-arw"><svg viewBox="0 0 24 24"><g class="u004-a"><path d="M12 4.5v11M7 11l5 5 5-5"/></g><path d="M5 19.5h14"/></svg></span>
                     <b>Tải xuống</b><small>${formatFileSize(item.size)}</small>
                   </span>
                   <span class="u004-run" aria-hidden="true"><b class="u004-pct">0%</b><small class="u004-eta">Đang tải...</small></span>
                   <span class="u004-ok" aria-hidden="true"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.4"/></svg></i><span>Đã lưu vào máy</span></span>
                 </button>
                 <span class="u004-live" aria-live="polite"></span>
               </div>`
          }
        </div>
      </div>`;
  }

  function renderStudentMaterialsPage() {
    const root = document.getElementById('student-materials-root');
    if (!root) return;
    const all = getMaterials();
    const countByLevel = { tieuhoc: 0, thcs: 0, thpt: 0, all: 0 };
    all.forEach(item => { countByLevel[normLevelKey(item.schoolLevel)]++; });

    const filtered = all.filter(item => {
      if (smFilterType !== 'ALL' && item.docType !== smFilterType) return false;
      const lvKey = normLevelKey(item.schoolLevel);
      if (smFilterLevel !== 'ALL' && lvKey !== smFilterLevel) return false;
      if (smFilterTopic !== 'ALL' && item.topicSlug !== 'all' && item.topicSlug !== smFilterTopic) return false;
      if (smSearch) {
        const q = smSearch.toLowerCase();
        const hay = `${item.title || ''} ${item.note || ''} ${item.fileName || ''} ${item.url || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const videoCount = all.filter(i => i.sourceType === 'video' || i.sourceType === 'video-link' || i.docType === 'video').length;
    const linkCount = all.filter(i => i.sourceType === 'link' || i.sourceType === 'video-link').length;

    const groupedHtml = smFilterLevel === 'ALL'
      ? LEVEL_SECTIONS.map(sec => {
          const items = filtered.filter(it => normLevelKey(it.schoolLevel) === sec.key);
          if (!items.length) return '';
          return `
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 ${sec.accent}">
                <div class="flex items-center gap-2 font-black text-sm">
                  <span class="rounded-full px-2.5 py-0.5 text-[10px] font-black ${sec.pill}">${esc(sec.short)}</span>
                  <span>Khu vực ${esc(sec.label)}</span>
                </div>
                <span class="text-xs font-extrabold opacity-80">${items.length} tài liệu</span>
              </div>
              <div class="grid gap-4 md:grid-cols-2">${items.map(renderMaterialCard).join('')}</div>
            </div>`;
        }).filter(Boolean).join('')
      : `<div class="grid gap-4 md:grid-cols-2">${filtered.map(renderMaterialCard).join('')}</div>`;

    root.innerHTML = `
      <div class="space-y-5">
        <div class="sm-hero-banner rounded-3xl p-5 sm:p-6 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1.5 max-w-2xl">
            <div class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold">
              ${SM_ICONS.book}<span>KHO TÀI LIỆU PHÂN THEO 3 CẤP HỌC &amp; LOẠI TÀI LIỆU</span>
              <span class="rounded-full bg-emerald-400/25 px-2 py-0.5 text-emerald-100">${all.length} tài liệu</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-black tracking-tight text-white">Tài Liệu Học Tập</h2>
            <p class="text-xs sm:text-sm text-indigo-100/95">
              Phân khu riêng cho Tiểu học, THCS, THPT và từng loại học liệu (Giáo án, Slide, Phiếu học tập, Video, Thảo luận, Rubric).
            </p>
          </div>
          <div class="flex flex-wrap gap-2 text-xs font-extrabold">
            <div class="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-xs">${SM_ICONS.file}<span>Tài liệu: ${all.length - videoCount}</span></div>
            <div class="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-xs">${SM_ICONS.video}<span>Video: ${videoCount}</span></div>
            <div class="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-xs">${SM_ICONS.link}<span>Liên kết: ${linkCount}</span></div>
          </div>
        </div>

        <!-- Thanh phân khu 3 Cấp học + Dùng chung -->
        <div class="grid gap-2.5 grid-cols-2 sm:grid-cols-5">
          <button type="button" data-sm-lvl-tab="ALL" class="rounded-2xl border-2 px-3.5 py-3 text-left transition ${smFilterLevel === 'ALL' ? 'border-indigo-600 bg-indigo-600 text-white shadow-md' : 'border-slate-200 bg-white hover:border-indigo-300 text-slate-800'}">
            <div class="text-[11px] font-extrabold opacity-80">Toàn bộ kho</div>
            <div class="text-sm font-black mt-0.5">Tất cả (${all.length})</div>
          </button>
          ${LEVEL_SECTIONS.map(sec => `
            <button type="button" data-sm-lvl-tab="${sec.key}" class="rounded-2xl border-2 px-3.5 py-3 text-left transition ${smFilterLevel === sec.key ? 'border-indigo-600 bg-indigo-600 text-white shadow-md' : 'border-slate-200 bg-white hover:border-indigo-300 text-slate-800'}">
              <div class="text-[11px] font-extrabold opacity-80">${esc(sec.label)}</div>
              <div class="text-sm font-black mt-0.5">${esc(sec.short)} (${countByLevel[sec.key]})</div>
            </button>`).join('')}
        </div>

        <div class="glass-card rounded-3xl p-4 sm:p-5 bg-white/95 border border-indigo-100 shadow-sm space-y-4">
          <!-- Chip lọc nhanh theo Loại tài liệu -->
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-extrabold text-slate-500 mr-1">Loại tài liệu:</span>
            <button type="button" data-sm-type-chip="ALL" class="rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${smFilterType === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}">Tất cả</button>
            ${Object.entries(LP_TYPES).map(([k, v]) => `
              <button type="button" data-sm-type-chip="${k}" class="rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${smFilterType === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'}">${esc(v.short)}</button>
            `).join('')}
          </div>

          <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <input id="sm-search" type="text" value="${esc(smSearch)}" placeholder="Tìm tên tài liệu, ghi chú..." class="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-indigo-500" />
            <select id="sm-filter-type" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-indigo-900 outline-none">
              <option value="ALL">Tất cả loại tài liệu</option>
              ${Object.entries(LP_TYPES).map(([k, v]) => `<option value="${k}" ${smFilterType === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
            </select>
            <select id="sm-filter-topic" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-indigo-900 outline-none">
              <option value="ALL">Tất cả 5 chủ đề</option>
              ${TOPICS.map(t => `<option value="${t.slug}" ${smFilterTopic === t.slug ? 'selected' : ''}>${t.short} · ${t.label}</option>`).join('')}
            </select>
          </div>

          ${filtered.length ? `<div class="space-y-6">${groupedHtml}</div>` : `
            <div class="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-10 text-center space-y-2.5">
              <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">${SM_ICONS.book}</div>
              <div class="text-sm font-black text-indigo-950">${all.length ? 'Chưa có tài liệu nào trong phân khu / bộ lọc này' : 'Chưa có tài liệu học tập nào được giáo viên đăng tải'}</div>
              <p class="text-xs text-slate-500 max-w-md mx-auto">
                ${all.length ? 'Thử chọn cấp học khác hoặc bấm "Tất cả" để xem toàn bộ tài liệu hiện có.' : 'Khi giáo viên đăng tài liệu theo từng cấp học (Tiểu học, THCS, THPT), toàn bộ sẽ tự động hiển thị đúng khu vực tại đây.'}
              </p>
            </div>
          `}
        </div>
      </div>`;

    root.querySelector('#sm-search')?.addEventListener('input', (e) => { smSearch = e.target.value; renderStudentMaterialsPage(); });
    root.querySelector('#sm-filter-type')?.addEventListener('change', (e) => { smFilterType = e.target.value; renderStudentMaterialsPage(); });
    root.querySelector('#sm-filter-topic')?.addEventListener('change', (e) => { smFilterTopic = e.target.value; renderStudentMaterialsPage(); });
    root.querySelectorAll('[data-sm-lvl-tab]').forEach(btn => {
      btn.addEventListener('click', () => { smFilterLevel = btn.dataset.smLvlTab; renderStudentMaterialsPage(); });
    });
    root.querySelectorAll('[data-sm-type-chip]').forEach(btn => {
      btn.addEventListener('click', () => { smFilterType = btn.dataset.smTypeChip; renderStudentMaterialsPage(); });
    });
    root.querySelectorAll('[data-sm-preview]').forEach(btn => {
      btn.addEventListener('click', () => previewMaterial(btn.dataset.smPreview));
    });
    root.querySelectorAll('[data-sm-u004-id]').forEach(el => {
      initInlineU004Button(el, el.dataset.smU004Id);
    });
  }

  window.renderStudentMaterialsPage = renderStudentMaterialsPage;
})();
