/* ==========================================================================
   Tỉnh Táo Online — Chức năng "Sáng tạo câu chuyện từ thông điệp" (3 bước)
   Tham chiếu thiết kế: 4 ảnh giao diện mẫu (Vẽ tranh, Viết câu chuyện,
   Tâm sự của em, Ảnh tác phẩm).
   ========================================================================== */
(() => {
  'use strict';

  const DRAFT_KEY = 'dca_studio_draft_v1';
  const CREATIONS_KEY = 'dh_social_creations';
  const MAX_STORY_CHARS = 5000;
  const MAX_AUDIO_SECS = 300; // 05:00
  const MAX_PHOTOS = 3;

  const MESSAGES = [
    { id: 'm1', text: 'Tổn thương trên mạng vẫn là tổn thương thật', src: 'Cẩm nang tr. 12–13' },
    { id: 'm2', text: 'Không phải ai trên mạng cũng giống những gì họ nói', src: 'Cẩm nang tr. 15' },
    { id: 'm3', text: 'Sự quan tâm không nên đi kèm với bí mật và ép buộc', src: 'Cẩm nang tr. 17' },
    { id: 'm4', text: '“Chỉ đùa thôi” không xóa được tổn thương', src: 'Cẩm nang tr. 23' },
    { id: 'm5', text: 'Riêng tư không phải là thứ để chia sẻ', src: 'Cẩm nang tr. 25' },
    { id: 'm6', text: 'Một lượt chia sẻ có thể khiến tổn thương đi xa hơn', src: 'Cẩm nang tr. 27' },
    { id: 'm7', text: 'Việc đầu tiên của giúp đỡ là lắng nghe', src: 'Cẩm nang tr. 58' },
    { id: 'm8', text: 'Trước khi bấm “đăng”, cho mình 5 giây', src: 'Cẩm nang tr. 65' },
    { id: 'm9', text: 'Kết nối để không ai phải một mình', src: 'Cẩm nang tr. 56' },
    { id: 'm10', text: 'Khi gặp khó khăn, hãy tìm đến người lớn đáng tin cậy', src: 'Cẩm nang tr. 70' }
  ];

  const PALETTE = [
    '#111827', '#ef4444', '#f97316', '#f59e0b', '#10b981',
    '#06b6d4', '#3b82f6', '#4f46e5', '#8b5cf6', '#ec4899',
    '#92400e', '#ffffff'
  ];

  const STICKERS = ['🛡️', '💖', '🌟', '🌈', '🤝', '🎨', '🔒', '📢', '🌸', '🦋', '🕊️', '💬'];

  const state = {
    step: 2, // 1: Thông điệp, 2: Sáng tạo, 3: Gửi
    message: MESSAGES[0].text,
    activeMethod: 'draw', // 'draw' | 'write' | 'audio' | 'photo'
    drawingDataUrl: '',
    drawingReflection: '',
    storyTitle: '',
    storyHtml: '',
    audioDataUrl: '',
    audioName: '',
    audioDuration: 0,
    audioConsent: true,
    photos: [], // [{ name, dataUrl }]
    senderAlias: '',
    senderClass: '',
    submitConsent: false,
    submittedSuccess: false
  };

  // Runtime recording & drawing state (not serialized)
  let mediaRecorder = null;
  let audioChunks = [];
  let audioStream = null;
  let recTimer = null;
  let recSeconds = 0;
  let recState = 'idle'; // 'idle' | 'recording' | 'paused' | 'done'

  let drawHistory = [];
  let drawRedoStack = [];
  let drawTool = 'brush'; // 'brush' | 'marker' | 'pencil' | 'eraser' | 'line' | 'rect' | 'circle' | 'fill' | 'text'
  let drawColor = '#4f46e5';
  let drawSize = 5;
  let drawZoom = 1;
  let isDrawing = false;
  let startX = 0;
  let startY = 0;
  let snapshotImg = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(secs) {
    const s = Math.max(0, Math.floor(Number(secs) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function toast(msg, type) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
      return;
    }
    const el = document.createElement('div');
    el.className = `fixed bottom-5 right-5 z-[200] rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg ${type === 'error' ? 'bg-rose-600' : 'bg-indigo-700'}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function hasPersonalData(text) {
    const s = String(text || '');
    if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(s)) return 'email';
    const digits = s.replace(/[\s.\-()]/g, '');
    if (/(?:\+?84|0)(?:3|5|7|8|9)\d{8}\b/.test(digits)) return 'số điện thoại';
    if (/\b\d{9,12}\b/.test(digits)) return 'dãy số giống CCCD/SĐT';
    return null;
  }

  function stripHtml(html) {
    const div = document.createElement('div');
    div.innerHTML = html || '';
    return (div.textContent || div.innerText || '').trim();
  }

  function countWords(text) {
    const t = String(text || '').trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function isMethodDone(m) {
    if (m === 'draw') return Boolean(state.drawingDataUrl);
    if (m === 'write') return stripHtml(state.storyHtml).length > 0 || state.storyTitle.trim().length > 0;
    if (m === 'audio') return Boolean(state.audioDataUrl);
    if (m === 'photo') return Array.isArray(state.photos) && state.photos.length > 0;
    return false;
  }

  function completedMethods() {
    return ['draw', 'write', 'audio', 'photo'].filter(isMethodDone);
  }

  function saveDraft() {
    try {
      const payload = {
        step: state.step,
        message: state.message,
        activeMethod: state.activeMethod,
        drawingDataUrl: state.drawingDataUrl,
        storyTitle: state.storyTitle,
        storyHtml: state.storyHtml,
        audioName: state.audioName,
        audioDuration: state.audioDuration,
        audioConsent: state.audioConsent,
        photos: state.photos.slice(0, MAX_PHOTOS),
        senderAlias: state.senderAlias,
        senderClass: state.senderClass
      };
      // Only persist audioDataUrl if reasonably small (< 1.5MB) to avoid quota errors
      if (state.audioDataUrl && state.audioDataUrl.length < 1_500_000) {
        payload.audioDataUrl = state.audioDataUrl;
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      const status = document.getElementById('cs-save-status');
      if (status) status.textContent = '✓ Đã lưu nháp trên máy';
    } catch (_) {
      const status = document.getElementById('cs-save-status');
      if (status) status.textContent = '⚠️ Bộ nhớ tạm đầy (giảm bớt ảnh)';
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === 'object') {
        if (d.message) state.message = d.message;
        if (['draw', 'write', 'audio', 'photo'].includes(d.activeMethod)) state.activeMethod = d.activeMethod;
        if (typeof d.drawingDataUrl === 'string') state.drawingDataUrl = d.drawingDataUrl;
        if (typeof d.storyTitle === 'string') state.storyTitle = d.storyTitle;
        if (typeof d.storyHtml === 'string') state.storyHtml = d.storyHtml;
        if (typeof d.audioDataUrl === 'string') {
          state.audioDataUrl = d.audioDataUrl;
          recState = 'done';
        }
        if (typeof d.audioName === 'string') state.audioName = d.audioName;
        if (Number(d.audioDuration)) {
          state.audioDuration = Number(d.audioDuration);
          recSeconds = Math.floor(state.audioDuration);
        }
        if (typeof d.audioConsent === 'boolean') state.audioConsent = d.audioConsent;
        if (Array.isArray(d.photos)) state.photos = d.photos.slice(0, MAX_PHOTOS);
        if (typeof d.senderAlias === 'string') state.senderAlias = d.senderAlias;
        if (typeof d.senderClass === 'string') state.senderClass = d.senderClass;
      }
    } catch (_) {}
    // Default sender alias/class from logged-in student
    const stu = window.state?.student;
    if (!state.senderAlias && stu?.nickname) state.senderAlias = stu.nickname;
    if (!state.senderClass && stu?.class_name) state.senderClass = stu.class_name;
  }

  function compressImageFile(file, maxWidth = 1000, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) {
        reject(new Error('Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- RENDERING ----------
  function renderStepper() {
    const s = state.step;
    const circle = (num, label, active, done) => {
      const cls = done
        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
        : active
          ? 'bg-indigo-700 text-white ring-4 ring-indigo-200 shadow-md'
          : 'bg-white text-slate-400 border-2 border-slate-200';
      const txtCls = active ? 'text-indigo-800 font-extrabold' : done ? 'text-slate-700 font-bold' : 'text-slate-400 font-bold';
      return `<button type="button" data-cs-goto="${num}" class="flex flex-col items-center gap-1.5 cursor-pointer">
        <span class="flex h-10 w-10 items-center justify-center rounded-full text-sm font-black transition ${cls}">${done ? '✓' : num}</span>
        <span class="text-xs ${txtCls}">${label}</span>
      </button>`;
    };
    return `<div class="flex items-center justify-center gap-2 sm:gap-4 py-2">
      ${circle(1, 'Thông điệp', s === 1, s > 1)}
      <div class="h-1 w-14 sm:w-28 rounded-full ${s >= 2 ? 'bg-emerald-500' : 'bg-slate-200'}"></div>
      ${circle(2, 'Sáng tạo', s === 2, s > 2)}
      <div class="h-1 w-14 sm:w-28 rounded-full ${s >= 3 ? 'bg-indigo-600' : 'bg-slate-200'}"></div>
      ${circle(3, 'Gửi', s === 3, state.submittedSuccess)}
    </div>`;
  }

  function renderStep1() {
    return `<div class="rounded-3xl bg-white p-5 sm:p-7 shadow-sm border border-indigo-100 space-y-5">
      <div class="flex items-center gap-2.5">
        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 text-xs font-black text-white">1</span>
        <div>
          <h3 class="text-base sm:text-lg font-black text-indigo-950">Chọn thông điệp của em</h3>
          <p class="text-xs text-slate-500">Chọn một thông điệp từ Cẩm nang “Kết nối không tổn thương” hoặc tự viết thông điệp riêng.</p>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        ${MESSAGES.map(m => {
          const active = state.message === m.text;
          return `<button type="button" data-cs-msg="${esc(m.text)}" class="rounded-2xl border-2 p-4 text-left transition ${active ? 'border-indigo-600 bg-indigo-50/70 shadow-xs' : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30'}">
            <div class="flex items-start justify-between gap-2">
              <div class="text-sm font-extrabold text-slate-900 leading-snug">“${esc(m.text)}”</div>
              ${active ? '<span class="shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">✓</span>' : ''}
            </div>
            <div class="mt-1.5 text-[11px] font-semibold text-indigo-700">📖 ${esc(m.src)}</div>
          </button>`;
        }).join('')}
      </div>

      <div class="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 p-4 space-y-2">
        <label class="block text-xs font-extrabold text-indigo-900">Hoặc tự viết thông điệp của riêng em:</label>
        <div class="flex flex-col sm:flex-row gap-2">
          <input id="cs-custom-msg" type="text" maxlength="140" placeholder="Ví dụ: Em luôn lên tiếng khi thấy bạn bị bắt nạt..." class="flex-1 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-indigo-600" />
          <button type="button" id="cs-apply-custom-msg" class="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-800 transition">Dùng thông điệp này</button>
        </div>
      </div>
    </div>`;
  }

  function renderMethodCard(id, icon, title, desc) {
    const active = state.activeMethod === id;
    const done = isMethodDone(id);
    return `<button type="button" data-cs-method="${id}" class="relative rounded-2xl border-2 p-4 text-left transition ${active ? 'border-indigo-600 bg-indigo-50/80 shadow-xs' : 'border-slate-200 bg-white hover:border-indigo-300'}">
      ${done ? '<span class="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white shadow-xs" title="Đã có nội dung">✓</span>' : ''}
      <div class="text-2xl leading-none mb-2">${icon}</div>
      <div class="text-sm font-extrabold text-slate-900">${title}</div>
      <div class="text-xs text-slate-500 mt-0.5">${desc}</div>
    </button>`;
  }

  function renderDrawPanel() {
    return `<div class="flex flex-col md:flex-row items-center md:items-start gap-6 pt-2">
      <div id="cs-open-draw-card" class="group w-full md:w-72 shrink-0 cursor-pointer overflow-hidden rounded-3xl border-[6px] border-indigo-700 bg-white shadow-md transition hover:shadow-xl">
        <div class="flex items-center gap-1.5 border-b border-dashed border-indigo-200 bg-indigo-50/50 px-3.5 py-2.5">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500"></span>
          <span class="text-[11px] font-extrabold text-indigo-800 leading-tight line-clamp-2">“${esc(state.message)}”</span>
        </div>
        <div class="relative flex aspect-[4/5] items-center justify-center bg-slate-50/60 p-3">
          ${state.drawingDataUrl
            ? `<img src="${state.drawingDataUrl}" alt="Bản vẽ của em" class="max-h-full max-w-full rounded-xl object-contain shadow-xs" />`
            : `<div class="text-center space-y-2">
                <div class="text-4xl transition group-hover:scale-110">🖌️</div>
                <div class="text-xs font-bold text-slate-500">Chạm để bắt đầu vẽ</div>
              </div>`
          }
        </div>
      </div>

      <div class="flex-1 space-y-4 py-2">
        <h4 class="text-lg font-black text-indigo-900">Bảng vẽ chuyên nghiệp</h4>
        <ul class="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
          <li>Bút chì, bút dạ, bút lông với nhiều kích thước nét vẽ và tẩy xóa linh hoạt.</li>
          <li>Vẽ đường thẳng, hình vuông, hình tròn, đổ màu, chèn chữ, nhãn dán và ảnh.</li>
          <li>Bảng màu đầy đủ kèm chọn màu tự do.</li>
          <li>Phóng to / thu nhỏ, hoàn tác / làm lại và lưu tác phẩm thành ảnh PNG.</li>
        </ul>
        <div class="flex flex-wrap gap-2.5 pt-1">
          <button type="button" id="cs-btn-open-draw" class="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-rose-200 hover:bg-rose-700 active:scale-[0.98] transition">
            🎨 ${state.drawingDataUrl ? 'Chỉnh sửa bản vẽ' : 'Mở bảng vẽ'}
          </button>
          ${state.drawingDataUrl ? `<button type="button" id="cs-btn-dl-draw" class="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-5 py-3 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 transition">💾 Lưu ảnh PNG</button>
          <button type="button" id="cs-btn-del-draw" class="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition">🗑️ Xóa tranh</button>` : ''}
        </div>
        <div class="mt-3 rounded-2xl border border-indigo-100 bg-indigo-50/45 p-3.5 space-y-1.5">
          <label for="cs-draw-reflection" class="block text-xs font-extrabold text-indigo-950">Cảm nghĩ của em khi vẽ bức tranh này</label>
          <textarea id="cs-draw-reflection" rows="3" maxlength="800" placeholder="Chia sẻ ý nghĩa bức tranh hoặc điều em muốn nhắn gửi tới các bạn khi vẽ tác phẩm này (không ghi SĐT/tên thật)..." class="w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-indigo-600">${esc(state.drawingReflection)}</textarea>
        </div>
      </div>
    </div>`;
  }

  function renderWritePanel() {
    const plain = stripHtml(state.storyHtml);
    const words = countWords(plain);
    const chars = plain.length;
    return `<div class="rounded-3xl bg-indigo-800 p-2 sm:p-3 shadow-lg">
      <div class="rounded-2xl bg-white overflow-hidden">
        <div class="flex items-center gap-2 px-5 pt-4 pb-2">
          <span class="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
          <span class="text-xs font-extrabold text-indigo-800">“${esc(state.message)}”</span>
        </div>

        <input id="cs-story-title" type="text" maxlength="120" value="${esc(state.storyTitle)}" placeholder="Tên câu chuyện của em..." class="w-full px-5 py-2 text-xl sm:text-2xl font-black text-slate-800 placeholder-slate-400 outline-none" />

        <!-- Toolbar -->
        <div class="flex flex-wrap items-center gap-1 border-y border-slate-200 bg-slate-50/90 px-3 sm:px-4 py-2 text-xs">
          <button type="button" data-ed-cmd="bold" title="In đậm" class="cs-ed-btn rounded-lg px-2.5 py-1.5 font-black text-slate-800 hover:bg-white">B</button>
          <button type="button" data-ed-cmd="italic" title="In nghiêng" class="cs-ed-btn rounded-lg px-2.5 py-1.5 italic font-bold text-slate-800 hover:bg-white">I</button>
          <button type="button" data-ed-cmd="underline" title="Gạch chân" class="cs-ed-btn rounded-lg px-2.5 py-1.5 underline font-bold text-slate-800 hover:bg-white">U</button>
          <span class="mx-1 h-4 w-px bg-slate-300"></span>
          <button type="button" data-ed-cmd="justifyLeft" title="Căn trái" class="cs-ed-btn rounded-lg px-2 py-1.5 font-bold text-slate-700 hover:bg-white">≡</button>
          <button type="button" data-ed-cmd="justifyCenter" title="Căn giữa" class="cs-ed-btn rounded-lg px-2 py-1.5 font-bold text-slate-700 hover:bg-white">≣</button>
          <button type="button" data-ed-cmd="justifyRight" title="Căn phải" class="cs-ed-btn rounded-lg px-2 py-1.5 font-bold text-slate-700 hover:bg-white">⫠</button>
          <span class="mx-1 h-4 w-px bg-slate-300"></span>
          <button type="button" data-ed-cmd="insertUnorderedList" title="Gạch đầu dòng" class="cs-ed-btn rounded-lg px-2.5 py-1.5 font-bold text-slate-700 hover:bg-white">•≡</button>
          <button type="button" data-ed-cmd="insertOrderedList" title="Danh sách số" class="cs-ed-btn rounded-lg px-2.5 py-1.5 font-bold text-slate-700 hover:bg-white">1.</button>
          <span class="mx-1 h-4 w-px bg-slate-300"></span>
          <label title="Màu chữ" class="inline-flex items-center gap-1 rounded-lg px-2 py-1 cursor-pointer hover:bg-white font-bold text-slate-700">
            <span class="underline decoration-rose-500 decoration-2">A</span>
            <input id="cs-ed-color" type="color" value="#1e293b" class="h-4 w-4 cursor-pointer border-0 bg-transparent p-0" />
          </label>
          <button type="button" id="cs-ed-img-btn" class="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-extrabold text-indigo-800 hover:bg-indigo-100">🖼️ Ảnh</button>
          <input id="cs-ed-img-input" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
          <span class="mx-1 h-4 w-px bg-slate-300"></span>
          <button type="button" data-ed-cmd="undo" title="Hoàn tác" class="cs-ed-btn rounded-lg px-2 py-1.5 font-bold text-slate-700 hover:bg-white">↶</button>
          <button type="button" data-ed-cmd="redo" title="Làm lại" class="cs-ed-btn rounded-lg px-2 py-1.5 font-bold text-slate-700 hover:bg-white">↷</button>
        </div>

        <!-- Lined Paper Editor -->
        <div class="relative min-h-[270px] bg-white" style="background-image: repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, #dbeafe 31px, #dbeafe 32px); background-position: 0 12px;">
          <div class="pointer-events-none absolute bottom-0 left-10 top-0 w-px bg-rose-300"></div>
          <div id="cs-story-editor" contenteditable="true" data-placeholder="Kể một câu chuyện, bài thơ, lá thư... về thông điệp em đã chọn. Đừng ghi số điện thoại, địa chỉ hay thông tin riêng tư của ai nhé!" class="min-h-[270px] max-h-[520px] overflow-y-auto pl-14 pr-5 py-3 text-[15px] leading-[32px] text-slate-800 outline-none">${state.storyHtml}</div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-[11px] font-bold">
          <span id="cs-save-status" class="text-emerald-700">✓ Đã lưu nháp trên máy</span>
          <span id="cs-story-counter" class="${chars > MAX_STORY_CHARS ? 'text-rose-600' : 'text-slate-500'}">${words} từ · ${chars}/${MAX_STORY_CHARS} ký tự</span>
        </div>
      </div>
    </div>`;
  }

  function renderAudioPanel() {
    const isRec = recState === 'recording';
    const isPaused = recState === 'paused';
    const isDone = recState === 'done' && state.audioDataUrl;
    const pillState = isRec ? 'rec' : (isPaused ? 'paused' : (isDone ? 'done' : 'idle'));
    const pillW = (isRec || isPaused) ? '286px' : (isDone ? '304px' : '68px');
    const pillH = isDone ? '54px' : '68px';
    const doneWords = (`Đã ghi âm (${formatTime(state.audioDuration || recSeconds)})`).split(' ')
      .map((w, i) => `<span style="--u457-i:${i}">${esc(w)}</span>`).join(' ');
    const barsHtml = new Array(18).fill('<i></i>').join('');
    const statusLabel = isRec
      ? 'Đang thu âm trực tiếp từ micro... Bấm ô vuông để kết thúc'
      : isPaused
        ? 'Đã tạm dừng ghi âm · Bấm Tiếp tục hoặc ô vuông để lưu'
        : isDone
          ? 'Đã lưu bản ghi âm! Em có thể nghe lại hoặc bấm biểu tượng micro để ghi lại.'
          : 'Bấm biểu tượng micro để bắt đầu ghi âm trực tiếp';

    return `<div class="space-y-4">
      <div class="rounded-2xl border border-orange-200 bg-orange-50/80 px-4 py-3 text-xs leading-relaxed text-orange-950">
        💬 Đây là góc để em <strong>nói ra điều em đang nghĩ</strong> – một câu chuyện, một nỗi lo, hoặc điều em muốn nhắn gửi. Thầy cô và Ban Tổ chức sẽ lắng nghe. <strong>Nếu em đang gặp chuyện không an toàn, hãy gọi ngay 111 (miễn phí, 24/7)</strong> hoặc nói với người lớn em tin tưởng.
      </div>

      <div class="rounded-2xl bg-indigo-50/60 border border-indigo-100 p-6 sm:p-8 text-center space-y-4">
        <div id="cs-rec-timer" class="font-mono text-xl font-black text-indigo-900">${formatTime(recSeconds)} / 05:00</div>

        <!-- Lucian UX/UI Prompt #457 Morphing Voice Recorder Pill -->
        <div class="ux u457" id="cs-u457-root">
          <div class="u457-p" id="cs-u457-pill" data-s="${pillState}" style="--u457-w:${pillW};--u457-h:${pillH}">
            <div class="u457-rec" aria-hidden="true">
              <i class="u457-dot"></i>
              <span class="u457-tm" id="cs-u457-tm">${formatTime(recSeconds)}</span>
              <span class="u457-wv ${isPaused ? 'is-flat' : ''}" id="cs-u457-wv">${barsHtml}</span>
            </div>
            <p class="u457-tx" aria-hidden="true">${isDone ? `<span class="u457-tw">${doneWords}</span>` : ''}</p>
            <button type="button" id="cs-rec-main" class="u457-b" title="${isRec || isPaused ? 'Kết thúc ghi âm' : (isDone ? 'Ghi âm lại' : 'Bắt đầu ghi âm trực tiếp')}" aria-label="${isRec || isPaused ? 'Dừng ghi âm' : 'Ghi âm trực tiếp'}">
              <svg class="u457-mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>
              <i class="u457-sq" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        ${(isRec || isPaused) ? `
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" id="cs-rec-pause" class="rounded-full border-2 border-indigo-300 bg-white px-4 py-1.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-50">
              ${isPaused ? '▶ Tiếp tục ghi' : '⏸ Tạm dừng'}
            </button>
            <button type="button" id="cs-rec-reset" class="rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-50">✕ Hủy bản ghi</button>
          </div>
        ` : ''}

        ${isDone ? `
          <div class="mx-auto max-w-md space-y-3 pt-1">
            <audio controls src="${state.audioDataUrl}" class="w-full"></audio>
            <div class="flex flex-wrap items-center justify-center gap-2">
              <span class="text-xs font-bold text-emerald-700">✓ ${esc(state.audioName || 'Bản ghi âm tâm sự')} (${formatTime(state.audioDuration || recSeconds)})</span>
              <button type="button" id="cs-rec-reset" class="rounded-full border border-rose-200 bg-white px-3.5 py-1 text-xs font-extrabold text-rose-700 hover:bg-rose-50">🔄 Ghi âm lại</button>
            </div>
          </div>
        ` : ''}

        <div class="text-xs font-bold text-slate-600">${statusLabel}</div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
        <span>hoặc</span>
        <label class="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 font-extrabold text-slate-700 hover:bg-slate-50 shadow-2xs">
          📁 Tải file ghi âm có sẵn
          <input id="cs-audio-upload" type="file" accept="audio/*" class="hidden" />
        </label>
      </div>

      <label class="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer px-1">
        <input id="cs-audio-consent" type="checkbox" ${state.audioConsent ? 'checked' : ''} class="mt-0.5 h-4 w-4 accent-indigo-600" />
        <span>Em đồng ý để chương trình <strong>đăng ghi âm này</strong> cùng tác phẩm. (Nếu không tick, chỉ giáo viên / Ban Tổ chức được nghe.)</span>
      </label>

      <div class="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-600">
        <strong>Gợi ý:</strong> Em có thể kể một lần em hoặc bạn em gặp chuyện trên mạng · điều em muốn nói với bố mẹ, thầy cô · lời khuyên cho các bạn nhỏ hơn.
      </div>
    </div>`;
  }

  function renderPhotoPanel() {
    const canAdd = state.photos.length < MAX_PHOTOS;
    return `<div class="space-y-4">
      ${canAdd ? `
        <label id="cs-photo-dropzone" class="block cursor-pointer rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 px-6 py-8 text-center hover:border-indigo-400 hover:bg-indigo-50/70 transition">
          <div class="text-sm font-extrabold text-indigo-800">📷 Chụp hoặc chọn ảnh tranh vẽ, bài viết tay, sản phẩm...</div>
          <div class="mt-1 text-xs text-slate-500">Hỗ trợ JPG, PNG, WEBP · Tối đa ${MAX_PHOTOS} ảnh (${state.photos.length}/${MAX_PHOTOS}) · ảnh tự thu nhỏ trước khi gửi</div>
          <input id="cs-photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple class="hidden" />
        </label>
      ` : `<div class="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 text-center">✓ Đã chọn đủ tối đa ${MAX_PHOTOS}/${MAX_PHOTOS} ảnh. Xóa hoặc thay đổi ảnh bên dưới nếu muốn chọn ảnh khác.</div>`}

      ${state.photos.length ? `
        <div class="grid gap-3 sm:grid-cols-3">
          ${state.photos.map((ph, i) => `
            <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div class="aspect-video bg-slate-100 overflow-hidden">
                <img src="${ph.dataUrl}" alt="${esc(ph.name || `Ảnh ${i + 1}`)}" class="h-full w-full object-cover" />
              </div>
              <div class="flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                <span class="truncate font-bold text-slate-700">${esc(ph.name || `Ảnh ${i + 1}`)}</span>
                <div class="flex items-center gap-1 shrink-0">
                  <label class="cursor-pointer rounded-lg bg-indigo-50 px-2 py-1 font-bold text-indigo-700 hover:bg-indigo-100">
                    Đổi
                    <input type="file" accept="image/jpeg,image/png,image/webp" data-cs-photo-replace="${i}" class="hidden" />
                  </label>
                  <button type="button" data-cs-photo-del="${i}" class="rounded-lg bg-rose-50 px-2 py-1 font-bold text-rose-700 hover:bg-rose-100">Xóa</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>`;
  }

  function renderStep2() {
    const panel = state.activeMethod === 'draw'
      ? renderDrawPanel()
      : state.activeMethod === 'write'
        ? renderWritePanel()
        : state.activeMethod === 'audio'
          ? renderAudioPanel()
          : renderPhotoPanel();

    return `<div class="rounded-3xl bg-white p-5 sm:p-7 shadow-sm border border-indigo-100 space-y-5">
      <!-- Selected message bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 px-4 py-2.5">
        <div class="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-indigo-900">
          <span>💬</span>
          <span>“${esc(state.message)}”</span>
        </div>
        <button type="button" id="cs-change-msg" class="rounded-full border border-indigo-300 bg-white px-4 py-1 text-xs font-extrabold text-indigo-800 hover:bg-indigo-50 transition">Đổi</button>
      </div>

      <!-- Heading -->
      <div>
        <div class="flex items-center gap-2.5">
          <span class="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 text-xs font-black text-white">2</span>
          <h3 class="text-base sm:text-lg font-black text-indigo-950">Sáng tạo theo cách của em</h3>
        </div>
        <p class="mt-1 text-xs text-slate-500">Chọn một hoặc nhiều cách – mỗi cách làm xong sẽ có dấu ✓.</p>
      </div>

      <!-- 4 Method Cards -->
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        ${renderMethodCard('draw', '🎨', 'Vẽ tranh', 'Hãy vẽ suy nghĩ của em')}
        ${renderMethodCard('write', '✍️', 'Viết câu chuyện', 'Chữ đẹp, chèn ảnh')}
        ${renderMethodCard('audio', '🎙️', 'Tâm sự của em', 'Ghi âm hoặc tải lên')}
        ${renderMethodCard('photo', '📷', 'Ảnh tác phẩm', 'Tranh vẽ tay, bài viết tay')}
      </div>

      <!-- Active Method Workspace -->
      <div class="pt-1">${panel}</div>
    </div>`;
  }

  function renderWorkSummaryHtml() {
    const done = completedMethods();
    if (!done.length) {
      return '<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs font-bold text-slate-500">Chưa có nội dung sáng tạo nào.</div>';
    }
    const parts = [];
    if (state.drawingDataUrl) {
      parts.push(`<div class="space-y-2">
        <div class="text-xs font-extrabold text-indigo-800">🎨 Tranh vẽ của em</div>
        <img src="${state.drawingDataUrl}" alt="Tranh vẽ của em" class="max-h-72 rounded-2xl border border-slate-200 bg-white p-1" />
      </div>`);
    }
    if (stripHtml(state.storyHtml) || state.storyTitle.trim()) {
      parts.push(`<div class="space-y-2">
        <div class="text-xs font-extrabold text-indigo-800">✍️ Câu chuyện của em</div>
        <div class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-1.5">
          ${state.storyTitle ? `<div class="text-base font-black text-slate-900">${esc(state.storyTitle)}</div>` : ''}
          <div class="text-sm leading-relaxed text-slate-700">${state.storyHtml}</div>
        </div>
      </div>`);
    }
    if (state.audioDataUrl) {
      parts.push(`<div class="space-y-2">
        <div class="text-xs font-extrabold text-indigo-800">🎙️ Tâm sự ghi âm (${formatTime(state.audioDuration || recSeconds)})</div>
        <audio controls src="${state.audioDataUrl}" class="w-full max-w-md"></audio>
        <div class="text-[11px] text-slate-500">${state.audioConsent ? '✓ Đồng ý đăng công khai cùng tác phẩm.' : '🔒 Chỉ giáo viên / Ban Tổ chức được nghe.'}</div>
      </div>`);
    }
    if (state.photos.length) {
      parts.push(`<div class="space-y-2">
        <div class="text-xs font-extrabold text-indigo-800">📷 Ảnh tác phẩm (${state.photos.length})</div>
        <div class="grid gap-3 sm:grid-cols-3">
          ${state.photos.map((ph, i) => `<img src="${ph.dataUrl}" alt="${esc(ph.name || `Ảnh ${i + 1}`)}" class="h-36 w-full rounded-xl border border-slate-200 object-cover" />`).join('')}
        </div>
      </div>`);
    }
    return parts.join('<hr class="border-slate-100 my-3" />');
  }

  function renderStep3() {
    if (state.submittedSuccess) {
      return `<div class="rounded-3xl bg-white p-8 sm:p-10 shadow-sm border border-emerald-200 text-center space-y-4">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">🎉</div>
        <h3 class="text-2xl font-black text-emerald-800">Gửi tác phẩm thành công!</h3>
        <p class="mx-auto max-w-md text-sm text-slate-600">Cảm ơn em đã chia sẻ câu chuyện ý nghĩa về thông điệp <strong>“${esc(state.message)}”</strong>. Tác phẩm ẩn danh của em đã được lưu vào mục <strong>Sáng tạo của bạn</strong>.</p>
        <div class="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" id="cs-go-feed" class="rounded-full bg-indigo-700 px-6 py-2.5 text-xs font-extrabold text-white shadow hover:bg-indigo-800">Xem trên Mạng xã hội →</button>
          <button type="button" id="cs-new-story" class="rounded-full border border-slate-300 bg-white px-6 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50">✨ Sáng tạo thêm tác phẩm mới</button>
        </div>
      </div>`;
    }

    const doneLabels = { draw: '🎨 Vẽ tranh', write: '✍️ Viết câu chuyện', audio: '🎙️ Tâm sự', photo: '📷 Ảnh tác phẩm' };
    return `<div class="rounded-3xl bg-white p-5 sm:p-7 shadow-sm border border-indigo-100 space-y-5">
      <div class="flex items-center gap-2.5">
        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-700 text-xs font-black text-white">3</span>
        <div>
          <h3 class="text-base sm:text-lg font-black text-indigo-950">Tổng kết & Gửi tác phẩm</h3>
          <p class="text-xs text-slate-500">Kiểm tra lại nội dung và xác nhận ẩn danh trước khi gửi về chương trình.</p>
        </div>
      </div>

      <div class="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2">
        <div class="text-xs font-bold text-indigo-700 uppercase">Thông điệp đã chọn</div>
        <div class="text-base font-black text-indigo-950">“${esc(state.message)}”</div>
        <div class="flex flex-wrap gap-1.5 pt-1">
          ${completedMethods().map(m => `<span class="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-800">✓ ${doneLabels[m]}</span>`).join('')}
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 p-4 space-y-3">
        ${renderWorkSummaryHtml()}
      </div>

      <div class="rounded-2xl border border-indigo-100 bg-indigo-50/45 p-4 space-y-1.5">
        <label for="cs-step3-reflection" class="block text-xs font-extrabold text-indigo-950">Cảm nghĩ / Lời nhắn khi sáng tạo tác phẩm</label>
        <textarea id="cs-step3-reflection" rows="3" maxlength="800" placeholder="Viết vài dòng cảm nghĩ của em về bức tranh hoặc câu chuyện vừa sáng tạo..." class="w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-indigo-600">${esc(state.drawingReflection)}</textarea>
      </div>

      <div class="grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <label class="mb-1 block text-xs font-bold text-slate-700">Biệt danh người gửi (không dùng tên thật)</label>
          <input id="cs-sender-alias" type="text" maxlength="24" value="${esc(state.senderAlias)}" placeholder="Ví dụ: Bạn nhỏ ẩn danh, SaoSáng24..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-600" />
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-slate-700">Lớp / Nhóm (tùy chọn)</label>
          <input id="cs-sender-class" type="text" maxlength="24" value="${esc(state.senderClass)}" placeholder="Ví dụ: Khối 5, Lớp 8A..." class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-indigo-600" />
        </div>
      </div>

      <label class="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input id="cs-submit-consent" type="checkbox" ${state.submitConsent ? 'checked' : ''} class="mt-0.5 h-4 w-4 accent-indigo-600" />
        <span>Em xác nhận tác phẩm không chứa số điện thoại, địa chỉ, tên thật hoặc thông tin riêng tư của ai và đồng ý gửi tham gia chương trình.</span>
      </label>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="cs-back-edit" class="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50">← Quay lại chỉnh sửa</button>
          <button type="button" id="cs-nav-preview" class="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 transition">Xem trước</button>
        </div>
        <button type="button" id="cs-submit-btn" class="rounded-full bg-rose-600 px-8 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-200 hover:bg-rose-700 active:scale-[0.98] transition">Gửi tác phẩm</button>
      </div>
    </div>`;
  }

  function renderStudio() {
    const root = document.getElementById('creative-studio-root');
    if (!root) return;

    const mainStep = state.step === 1
      ? renderStep1()
      : state.step === 2
        ? renderStep2()
        : renderStep3();

    root.innerHTML = `
      <!-- Hero Banner matching reference -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-blue-900 to-indigo-800 px-6 py-7 sm:px-8 sm:py-8 text-white shadow-xl">
        <div class="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-pink-500/20 blur-2xl"></div>
        <div class="relative space-y-2 max-w-3xl">
          <div class="text-xs font-bold text-indigo-200">( Dành cho các bạn nhỏ, học sinh, thầy cô và gia đình )</div>
          <h2 class="text-2xl sm:text-4xl font-black tracking-tight">Sáng tạo câu chuyện từ thông điệp</h2>
          <p class="text-xs sm:text-sm text-white/90 leading-relaxed">
            Mỗi bài học trong Cẩm nang có một trang trống dành riêng cho em. Chọn một thông điệp, rồi <strong>vẽ tranh, viết câu chuyện, ghi âm tâm sự</strong> hoặc <strong>chụp lại tác phẩm</strong> và gửi về chương trình nhé!
          </p>
        </div>
      </div>

      <!-- Progress Stepper -->
      <div class="py-1">${renderStepper()}</div>

      <!-- Active Step -->
      ${mainStep}

      <!-- Bottom Navigation Bar (chỉ hiện ở bước 1 & 2 để tránh trùng nút Gửi ở bước 3) -->
      ${!state.submittedSuccess && state.step < 3 ? `
        <div class="cs-sticky-bar sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-slate-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md">
          <div class="flex items-center gap-2">
            <button type="button" id="cs-nav-back" ${state.step === 1 ? 'disabled' : ''} class="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">← Trở lại</button>
            <button type="button" id="cs-nav-preview" class="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 transition">Xem trước</button>
          </div>
          <button type="button" id="cs-nav-next" class="rounded-full bg-rose-600 px-8 py-2.5 text-sm font-extrabold text-white shadow-md shadow-rose-200 hover:bg-rose-700 active:scale-[0.98] transition">Tiếp →</button>
        </div>
      ` : ''}
    `;

    bindEvents();
  }

  // ---------- DRAWING MODAL ----------
  function openDrawModal() {
    let modal = document.getElementById('cs-draw-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'cs-draw-modal';
    modal.className = 'fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/75 p-2 sm:p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <div class="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <!-- Top bar -->
        <div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-900 px-4 py-3 text-white">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-lg">🎨</span>
            <span class="truncate text-xs sm:text-sm font-extrabold">Bảng vẽ sáng tạo — “${esc(state.message)}”</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="dm-undo" class="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold hover:bg-white/25">↶ Hoàn tác</button>
            <button type="button" id="dm-redo" class="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold hover:bg-white/25">↷ Làm lại</button>
            <button type="button" id="dm-clear" class="rounded-lg bg-rose-500/80 px-2.5 py-1.5 text-xs font-bold hover:bg-rose-500">🗑️ Xóa hết</button>
            <button type="button" id="dm-save-png" class="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold hover:bg-white/25">💾 PNG</button>
            <button type="button" id="dm-apply" class="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-600">✓ Dùng tranh này</button>
            <button type="button" id="dm-close" class="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-black hover:bg-white/25">✕</button>
          </div>
        </div>

        <!-- Tools bar -->
        <div class="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          ${[
            ['pencil', '✏️ Chì'],
            ['brush', '🖌️ Lông'],
            ['marker', '🖍️ Dạ'],
            ['eraser', '🧽 Tẩy'],
            ['fill', '🪣 Tô màu'],
            ['line', '╱ Thẳng'],
            ['rect', '▭ Vuông'],
            ['circle', '◯ Tròn'],
            ['text', 'T Chữ']
          ].map(([k, lbl]) => `<button type="button" data-dm-tool="${k}" class="dm-tool-btn rounded-lg border px-2.5 py-1.5 font-bold transition ${drawTool === k ? 'border-indigo-600 bg-indigo-100 text-indigo-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}">${lbl}</button>`).join('')}

          <span class="h-5 w-px bg-slate-300"></span>
          <label class="inline-flex items-center gap-1.5 font-bold text-slate-700">
            Cỡ nét
            <input id="dm-size" type="range" min="1" max="32" value="${drawSize}" class="w-20 accent-indigo-600" />
            <span id="dm-size-lbl" class="w-5 text-center">${drawSize}</span>
          </label>
          <span class="h-5 w-px bg-slate-300"></span>
          <label class="cursor-pointer rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-bold text-indigo-800 hover:bg-indigo-100">
            🖼️ Chèn ảnh
            <input id="dm-img-input" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
          </label>
          <button type="button" id="dm-zoom-out" class="rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold hover:bg-slate-100">−</button>
          <span id="dm-zoom-lbl" class="font-mono text-[11px] font-bold w-10 text-center">${Math.round(drawZoom * 100)}%</span>
          <button type="button" id="dm-zoom-in" class="rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold hover:bg-slate-100">+</button>
          <input id="dm-inline-text" type="text" placeholder="Chữ để chèn (chọn T rồi chạm tranh)" class="hidden sm:block rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium w-48 outline-none focus:border-indigo-500" />
        </div>

        <!-- Palette + Stickers -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2">
          <div class="flex flex-wrap items-center gap-1.5">
            ${PALETTE.map(col => `<button type="button" data-dm-color="${col}" class="h-6 w-6 rounded-full border-2 transition ${drawColor === col ? 'border-indigo-700 scale-110' : 'border-slate-300'}" style="background:${col}"></button>`).join('')}
            <input id="dm-custom-color" type="color" value="${drawColor}" title="Chọn màu tự do" class="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0" />
          </div>
          <div class="flex flex-wrap items-center gap-1">
            ${STICKERS.map(st => `<button type="button" data-dm-sticker="${st}" class="rounded-lg px-1.5 py-0.5 text-lg hover:bg-indigo-50" title="Chèn nhãn dán">${st}</button>`).join('')}
          </div>
        </div>

        <!-- Canvas stage -->
        <div class="flex-1 overflow-auto bg-slate-200/80 flex items-center justify-center p-4">
          <canvas id="dm-canvas" width="960" height="600" class="rounded-xl bg-white shadow-lg cursor-crosshair touch-none" style="transform:scale(${drawZoom}); transform-origin:center;"></canvas>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = modal.querySelector('#dm-canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawHistory = [];
    drawRedoStack = [];
    const pushHistory = () => {
      drawHistory.push(canvas.toDataURL('image/png'));
      if (drawHistory.length > 30) drawHistory.shift();
      drawRedoStack = [];
    };

    if (state.drawingDataUrl) {
      const im = new Image();
      im.onload = () => {
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
        pushHistory();
      };
      im.src = state.drawingDataUrl;
    } else {
      pushHistory();
    }

    const restoreUrl = (url) => {
      const im = new Image();
      im.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
      };
      im.src = url;
    };

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((cx - r.left) / r.width) * canvas.width,
        y: ((cy - r.top) / r.height) * canvas.height
      };
    };

    const startStroke = (e) => {
      e.preventDefault();
      const { x, y } = getPos(e);
      if (drawTool === 'fill') {
        ctx.fillStyle = drawColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        pushHistory();
        return;
      }
      if (drawTool === 'text') {
        const txtInp = modal.querySelector('#dm-inline-text');
        const txt = (txtInp?.value || '').trim();
        if (!txt) {
          toast('Hãy gõ chữ vào ô “Chữ để chèn” trên thanh công cụ trước khi chạm vào tranh!', 'error');
          if (txtInp) { txtInp.classList.remove('hidden'); txtInp.focus(); }
          return;
        }
        ctx.fillStyle = drawColor;
        ctx.font = `bold ${Math.max(18, drawSize * 4)}px sans-serif`;
        ctx.fillText(txt, x, y);
        if (txtInp) txtInp.value = '';
        pushHistory();
        return;
      }
      isDrawing = true;
      startX = x;
      startY = y;
      snapshotImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (drawTool === 'eraser') {
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 1;
        ctx.lineWidth = drawSize * 2.5;
      } else if (drawTool === 'marker') {
        ctx.strokeStyle = drawColor;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = drawSize * 2.2;
      } else if (drawTool === 'pencil') {
        ctx.strokeStyle = drawColor;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = Math.max(1, drawSize * 0.6);
      } else {
        ctx.strokeStyle = drawColor;
        ctx.globalAlpha = 1;
        ctx.lineWidth = drawSize;
      }
    };

    const moveStroke = (e) => {
      if (!isDrawing) return;
      e.preventDefault();
      const { x, y } = getPos(e);
      if (['line', 'rect', 'circle'].includes(drawTool)) {
        ctx.putImageData(snapshotImg, 0, 0);
        ctx.beginPath();
        ctx.strokeStyle = drawColor;
        ctx.globalAlpha = 1;
        ctx.lineWidth = drawSize;
        if (drawTool === 'line') {
          ctx.moveTo(startX, startY);
          ctx.lineTo(x, y);
        } else if (drawTool === 'rect') {
          ctx.rect(startX, startY, x - startX, y - startY);
        } else {
          const rad = Math.hypot(x - startX, y - startY);
          ctx.arc(startX, startY, rad, 0, Math.PI * 2);
        }
        ctx.stroke();
      } else {
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    };

    const endStroke = () => {
      if (!isDrawing) return;
      isDrawing = false;
      ctx.globalAlpha = 1;
      pushHistory();
    };

    canvas.addEventListener('mousedown', startStroke);
    canvas.addEventListener('mousemove', moveStroke);
    window.addEventListener('mouseup', endStroke);
    canvas.addEventListener('touchstart', startStroke, { passive: false });
    canvas.addEventListener('touchmove', moveStroke, { passive: false });
    window.addEventListener('touchend', endStroke);

    modal.querySelectorAll('[data-dm-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        drawTool = btn.dataset.dmTool;
        modal.querySelectorAll('.dm-tool-btn').forEach(b => {
          b.className = b === btn
            ? 'dm-tool-btn rounded-lg border px-2.5 py-1.5 font-bold transition border-indigo-600 bg-indigo-100 text-indigo-900'
            : 'dm-tool-btn rounded-lg border px-2.5 py-1.5 font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
        });
      });
    });

    modal.querySelectorAll('[data-dm-color]').forEach(btn => {
      btn.addEventListener('click', () => {
        drawColor = btn.dataset.dmColor;
        modal.querySelector('#dm-custom-color').value = drawColor;
        modal.querySelectorAll('[data-dm-color]').forEach(b => {
          b.classList.toggle('border-indigo-700', b === btn);
          b.classList.toggle('scale-110', b === btn);
          b.classList.toggle('border-slate-300', b !== btn);
        });
      });
    });
    modal.querySelector('#dm-custom-color').addEventListener('input', (e) => { drawColor = e.target.value; });
    modal.querySelector('#dm-size').addEventListener('input', (e) => {
      drawSize = Number(e.target.value) || 5;
      modal.querySelector('#dm-size-lbl').textContent = drawSize;
    });
    modal.querySelectorAll('[data-dm-sticker]').forEach(btn => {
      btn.addEventListener('click', () => {
        ctx.font = '64px sans-serif';
        ctx.fillText(btn.dataset.dmSticker, canvas.width / 2 - 30 + (Math.random() * 80 - 40), canvas.height / 2 + (Math.random() * 80 - 40));
        pushHistory();
      });
    });
    modal.querySelector('#dm-img-input').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const url = await compressImageFile(f, 700, 0.85);
        const im = new Image();
        im.onload = () => {
          const r = Math.min((canvas.width * 0.6) / im.width, (canvas.height * 0.6) / im.height, 1);
          const w = im.width * r;
          const h = im.height * r;
          ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
          pushHistory();
        };
        im.src = url;
      } catch (err) {
        toast(err.message || 'Không thể chèn ảnh.', 'error');
      }
      e.target.value = '';
    });
    modal.querySelector('#dm-zoom-in').addEventListener('click', () => {
      drawZoom = Math.min(2, +(drawZoom + 0.15).toFixed(2));
      canvas.style.transform = `scale(${drawZoom})`;
      modal.querySelector('#dm-zoom-lbl').textContent = `${Math.round(drawZoom * 100)}%`;
    });
    modal.querySelector('#dm-zoom-out').addEventListener('click', () => {
      drawZoom = Math.max(0.5, +(drawZoom - 0.15).toFixed(2));
      canvas.style.transform = `scale(${drawZoom})`;
      modal.querySelector('#dm-zoom-lbl').textContent = `${Math.round(drawZoom * 100)}%`;
    });
    modal.querySelector('#dm-undo').addEventListener('click', () => {
      if (drawHistory.length <= 1) return;
      drawRedoStack.push(drawHistory.pop());
      restoreUrl(drawHistory[drawHistory.length - 1]);
    });
    modal.querySelector('#dm-redo').addEventListener('click', () => {
      if (!drawRedoStack.length) return;
      const u = drawRedoStack.pop();
      drawHistory.push(u);
      restoreUrl(u);
    });
    modal.querySelector('#dm-clear').addEventListener('click', () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      pushHistory();
      toast('Đã xóa sạch bảng vẽ (bấm Hoàn tác nếu muốn lấy lại).');
    });
    modal.querySelector('#dm-save-png').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'tranh_digital_hero.png';
      a.click();
      toast('Đã tải bản vẽ về máy (PNG)!');
    });
    const closeDm = () => {
      window.removeEventListener('mouseup', endStroke);
      window.removeEventListener('touchend', endStroke);
      modal.remove();
    };
    modal.querySelector('#dm-close').addEventListener('click', closeDm);
    modal.querySelector('#dm-apply').addEventListener('click', () => {
      state.drawingDataUrl = canvas.toDataURL('image/jpeg', 0.86);
      saveDraft();
      closeDm();
      renderStudio();
      toast('Đã lưu bản vẽ vào tác phẩm!');
    });
  }

  // ---------- PREVIEW MODAL ----------
  function openPreviewModal() {
    let modal = document.getElementById('cs-preview-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'cs-preview-modal';
    modal.className = 'fixed inset-0 z-[125] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <div class="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div class="flex items-center justify-between bg-indigo-900 px-5 py-4 text-white">
          <div class="font-extrabold text-sm">👁 Xem trước tác phẩm của em</div>
          <button type="button" id="pm-close" class="rounded-full bg-white/20 px-2.5 py-1 text-xs font-black hover:bg-white/30">✕</button>
        </div>
        <div class="p-5 sm:p-6 space-y-4">
          <div class="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm font-black text-indigo-950">💬 “${esc(state.message)}”</div>
          ${renderWorkSummaryHtml()}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#pm-close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
  }

  // ---------- AUDIO RECORDING ----------
  function stopStream() {
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (audioStream) {
      audioStream.getTracks().forEach(t => t.stop());
      audioStream = null;
    }
  }

  let _u457Raf = 0;
  let _u457AudioCtx = null;
  let _u457Analyser = null;

  function stopU457Wave() {
    if (_u457Raf) { cancelAnimationFrame(_u457Raf); _u457Raf = 0; }
    if (_u457AudioCtx) { try { _u457AudioCtx.close(); } catch (_) {} _u457AudioCtx = null; }
    _u457Analyser = null;
  }

  function startU457Wave(stream) {
    stopU457Wave();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && stream) {
        _u457AudioCtx = new AC();
        const src = _u457AudioCtx.createMediaStreamSource(stream);
        _u457Analyser = _u457AudioCtx.createAnalyser();
        _u457Analyser.fftSize = 64;
        src.connect(_u457Analyser);
      }
    } catch (_) { _u457Analyser = null; }

    const t0 = performance.now();
    const bins = _u457Analyser ? new Uint8Array(_u457Analyser.frequencyBinCount) : null;
    const lv = new Array(18).fill(0.12);

    function tick(now) {
      if (recState !== 'recording') { _u457Raf = 0; return; }
      const wv = document.getElementById('cs-u457-wv');
      if (wv && wv.children.length === 18) {
        if (_u457Analyser && bins) {
          _u457Analyser.getByteFrequencyData(bins);
          for (let i = 0; i < 18; i++) {
            const raw = (bins[i % bins.length] || 0) / 255;
            const target = Math.max(0.12, Math.min(1, 0.14 + raw * 1.15));
            lv[i] += (target - lv[i]) * 0.35;
            wv.children[i].style.transform = `scaleY(${lv[i].toFixed(3)})`;
          }
        } else {
          const t = (now - t0) / 1000;
          const env = 0.22 + 0.78 * Math.pow(Math.abs(Math.sin(t * 2.4) * Math.sin(t * 3.9 + 1.2)), 0.55);
          for (let i = 0; i < 18; i++) {
            const mid = 1 - Math.abs(i - 8.5) / 9 * 0.5;
            const n = 0.5 + 0.5 * Math.sin(t * (6.5 + (i % 5) * 1.7) + i * 2.3);
            const target = 0.12 + 0.88 * env * mid * (0.3 + 0.7 * n);
            lv[i] += (target - lv[i]) * 0.3;
            wv.children[i].style.transform = `scaleY(${lv[i].toFixed(3)})`;
          }
        }
      }
      _u457Raf = requestAnimationFrame(tick);
    }
    _u457Raf = requestAnimationFrame(tick);
  }

  async function toggleRecord() {
    if (recState === 'recording' || recState === 'paused') {
      stopU457Wave();
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      return;
    }
    if (recState === 'done') {
      state.audioDataUrl = '';
      state.audioName = '';
      state.audioDuration = 0;
      recSeconds = 0;
      recState = 'idle';
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast('Trình duyệt này không hỗ trợ ghi âm trực tiếp. Hãy bấm "Tải file ghi âm có sẵn".', 'error');
      return;
    }
    try {
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      let recOpts = {};
      if (typeof MediaRecorder.isTypeSupported === 'function') {
        const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
        const chosen = preferred.find(t => MediaRecorder.isTypeSupported(t));
        if (chosen) recOpts = { mimeType: chosen };
      }
      mediaRecorder = new MediaRecorder(audioStream, recOpts);
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        stopU457Wave();
        const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          state.audioDataUrl = reader.result;
          state.audioName = 'Bản ghi âm tâm sự';
          state.audioDuration = Math.max(1, recSeconds);
          recState = 'done';
          stopStream();
          saveDraft();
          renderStudio();
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.start(250);
      recState = 'recording';
      recSeconds = 0;
      clearInterval(recTimer);
      recTimer = setInterval(() => {
        if (recState !== 'recording') return;
        recSeconds += 1;
        const tEl = document.getElementById('cs-rec-timer');
        if (tEl) tEl.textContent = `${formatTime(recSeconds)} / 05:00`;
        const tmEl = document.getElementById('cs-u457-tm');
        if (tmEl) tmEl.textContent = formatTime(recSeconds);
        if (recSeconds >= MAX_AUDIO_SECS) {
          toast('Đã đạt giới hạn 5 phút ghi âm.');
          if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
        }
      }, 1000);
      renderStudio();
      startU457Wave(audioStream);
    } catch (err) {
      stopU457Wave();
      stopStream();
      toast('Chưa được cấp quyền micro. Em hãy bấm Cho phép (Allow) micro trên trình duyệt hoặc dùng "Tải file ghi âm có sẵn" nhé.', 'error');
    }
  }

  // ---------- SUBMIT ----------
  function submitWork() {
    if (!completedMethods().length) {
      toast('Em hãy hoàn thành ít nhất 1 cách sáng tạo trước khi gửi nhé!', 'error');
      state.step = 2;
      renderStudio();
      return;
    }
    const alias = (document.getElementById('cs-sender-alias')?.value || state.senderAlias || 'Bạn nhỏ ẩn danh').trim();
    const cls = (document.getElementById('cs-sender-class')?.value || state.senderClass || '').trim();
    state.senderAlias = alias;
    state.senderClass = cls;

    const reflection = (document.getElementById('cs-step3-reflection')?.value ?? document.getElementById('cs-draw-reflection')?.value ?? state.drawingReflection ?? '').trim();
    state.drawingReflection = reflection;
    const pii = hasPersonalData(alias) || hasPersonalData(state.storyTitle) || hasPersonalData(stripHtml(state.storyHtml)) || hasPersonalData(reflection);
    if (pii) {
      toast(`Nội dung đang chứa ${pii}. Vui lòng xóa thông tin cá nhân trước khi gửi để bảo vệ em nhé!`, 'error');
      return;
    }
    const consent = Boolean(document.getElementById('cs-submit-consent')?.checked);
    if (!consent) {
      toast('Em hãy tick xác nhận đồng ý gửi tác phẩm trước khi bấm Gửi nhé!', 'error');
      return;
    }

    // Save into existing creations feed (dca_creations_v1) so Mạng xã hội displays it immediately!
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const plainBody = stripHtml(state.storyHtml);
    const bodyParts = [];
    if (reflection) bodyParts.push(`Cảm nghĩ khi sáng tạo: ${reflection}`);
    if (plainBody) bodyParts.push(plainBody);
    const bodyText = bodyParts.length
      ? `“${state.message}”\n\n${bodyParts.join('\n\n')}`
      : `Tác phẩm sáng tạo từ thông điệp: “${state.message}”`;
    const newPost = {
      id: `cre_${Date.now()}`,
      cat: 'netiquette',
      format: completedMethods().length > 1 ? 'Đa phương tiện' : (
        state.drawingDataUrl ? 'Tranh vẽ' : plainBody ? 'Câu chuyện' : state.audioDataUrl ? 'Tâm sự ghi âm' : 'Ảnh tác phẩm'
      ),
      title: state.storyTitle.trim() || `Thông điệp: ${state.message}`,
      body: bodyText,
      author: `${alias}${cls ? ` · ${cls}` : ''}`,
      date: dateStr,
      imageDataUrl: state.drawingDataUrl || (state.photos[0]?.dataUrl || ''),
      audioDataUrl: (state.audioDataUrl && state.audioConsent && state.audioDataUrl.length < 1_500_000) ? state.audioDataUrl : '',
      posterPreset: 'none',
      likes: 0,
      liked: false,
      shares: 0,
      views: 0,
      comments: []
    };
    try {
      const list = JSON.parse(localStorage.getItem(CREATIONS_KEY) || '[]');
      list.unshift(newPost);
      localStorage.setItem(CREATIONS_KEY, JSON.stringify(list));
    } catch (_) {}
    if (typeof window.renderArticlesPage === 'function') {
      try { window.renderArticlesPage(); } catch (_) {}
    }

    // Đồng bộ gửi tác phẩm lên MySQL để Admin kiểm duyệt trong mục Kiểm duyệt Cộng đồng
    try {
      fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'studio',
          author_alias: alias,
          class_name: cls,
          topic_slug: 'netiquette',
          title: newPost.title,
          content: newPost.body
        })
      }).catch(() => {});
    } catch (_) {}

    state.submittedSuccess = true;
    localStorage.removeItem(DRAFT_KEY);
    renderStudio();
    toast('🎉 Đã gửi tác phẩm thành công!');
  }

  // ---------- EVENT BINDING ----------
  function bindEvents() {
    const root = document.getElementById('creative-studio-root');
    if (!root) return;

    root.querySelectorAll('[data-cs-goto]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.csGoto);
        if (target === 3 && !completedMethods().length) {
          toast('Em hãy hoàn thành ít nhất 1 cách sáng tạo trước khi sang bước Gửi nhé!', 'error');
          return;
        }
        state.step = target;
        state.submittedSuccess = false;
        renderStudio();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    root.querySelectorAll('[data-cs-msg]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.message = btn.dataset.csMsg;
        state.step = 2;
        saveDraft();
        renderStudio();
      });
    });

    const customApply = root.querySelector('#cs-apply-custom-msg');
    if (customApply) {
      customApply.addEventListener('click', () => {
        const val = (root.querySelector('#cs-custom-msg')?.value || '').trim();
        if (val.length < 6) {
          toast('Thông điệp nên dài ít nhất 6 ký tự nhé!', 'error');
          return;
        }
        state.message = val;
        state.step = 2;
        saveDraft();
        renderStudio();
      });
    }

    const changeMsg = root.querySelector('#cs-change-msg');
    if (changeMsg) changeMsg.addEventListener('click', () => { state.step = 1; renderStudio(); });

    root.querySelectorAll('[data-cs-method]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeMethod = btn.dataset.csMethod;
        saveDraft();
        renderStudio();
      });
    });

    // Draw events
    const openDraw = root.querySelector('#cs-btn-open-draw');
    const openDrawCard = root.querySelector('#cs-open-draw-card');
    if (openDraw) openDraw.addEventListener('click', openDrawModal);
    if (openDrawCard) openDrawCard.addEventListener('click', openDrawModal);
    const dlDraw = root.querySelector('#cs-btn-dl-draw');
    if (dlDraw) dlDraw.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = state.drawingDataUrl;
      a.download = 'tranh_digital_hero.png';
      a.click();
    });
    const delDraw = root.querySelector('#cs-btn-del-draw');
    if (delDraw) delDraw.addEventListener('click', () => {
      state.drawingDataUrl = '';
      saveDraft();
      renderStudio();
      toast('Đã xóa bản vẽ.');
    });
    const drawRefl = root.querySelector('#cs-draw-reflection');
    if (drawRefl) drawRefl.addEventListener('input', () => { state.drawingReflection = drawRefl.value; saveDraft(); });
    const step3Refl = root.querySelector('#cs-step3-reflection');
    if (step3Refl) step3Refl.addEventListener('input', () => { state.drawingReflection = step3Refl.value; saveDraft(); });

    // Write events
    const titleInp = root.querySelector('#cs-story-title');
    const ed = root.querySelector('#cs-story-editor');
    const updateWriteStats = () => {
      if (!ed) return;
      const plain = stripHtml(ed.innerHTML);
      const c = root.querySelector('#cs-story-counter');
      if (c) {
        c.textContent = `${countWords(plain)} từ · ${plain.length}/${MAX_STORY_CHARS} ký tự`;
        c.className = plain.length > MAX_STORY_CHARS ? 'text-rose-600' : 'text-slate-500';
      }
      state.storyHtml = ed.innerHTML;
      saveDraft();
    };
    if (titleInp) titleInp.addEventListener('input', () => { state.storyTitle = titleInp.value; saveDraft(); });
    if (ed) {
      ed.addEventListener('input', () => {
        const plain = stripHtml(ed.innerHTML);
        if (plain.length > MAX_STORY_CHARS) {
          toast(`Câu chuyện tối đa ${MAX_STORY_CHARS} ký tự.`, 'error');
        }
        updateWriteStats();
      });
    }
    root.querySelectorAll('[data-ed-cmd]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (ed) ed.focus();
        document.execCommand(btn.dataset.edCmd, false, null);
        updateWriteStats();
      });
    });
    const edColor = root.querySelector('#cs-ed-color');
    if (edColor) edColor.addEventListener('input', () => {
      if (ed) ed.focus();
      document.execCommand('foreColor', false, edColor.value);
      updateWriteStats();
    });
    const edImgBtn = root.querySelector('#cs-ed-img-btn');
    const edImgInp = root.querySelector('#cs-ed-img-input');
    if (edImgBtn && edImgInp) {
      edImgBtn.addEventListener('click', () => edImgInp.click());
      edImgInp.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f || !ed) return;
        try {
          const url = await compressImageFile(f, 700, 0.8);
          ed.focus();
          document.execCommand('insertHTML', false, `<img src="${url}" alt="Ảnh minh họa" style="max-width:100%;border-radius:12px;margin:8px 0;" />`);
          updateWriteStats();
        } catch (err) {
          toast(err.message || 'Không thể chèn ảnh.', 'error');
        }
        e.target.value = '';
      });
    }

    // Audio events
    const recMain = root.querySelector('#cs-rec-main');
    if (recMain) recMain.addEventListener('click', toggleRecord);
    const recPause = root.querySelector('#cs-rec-pause');
    if (recPause) recPause.addEventListener('click', () => {
      if (!mediaRecorder) return;
      if (recState === 'recording') {
        mediaRecorder.pause();
        recState = 'paused';
      } else if (recState === 'paused') {
        mediaRecorder.resume();
        recState = 'recording';
        renderStudio();
        startU457Wave(audioStream);
        return;
      }
      renderStudio();
    });
    const recReset = root.querySelector('#cs-rec-reset');
    if (recReset) recReset.addEventListener('click', () => {
      stopStream();
      state.audioDataUrl = '';
      state.audioName = '';
      state.audioDuration = 0;
      recSeconds = 0;
      recState = 'idle';
      saveDraft();
      renderStudio();
    });
    const audioUpload = root.querySelector('#cs-audio-upload');
    if (audioUpload) audioUpload.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (!f.type.startsWith('audio/')) {
        toast('Vui lòng chọn tệp âm thanh hợp lệ (MP3, WAV, M4A, WEBM...).', 'error');
        return;
      }
      if (f.size > 8 * 1024 * 1024) {
        toast('Tệp âm thanh quá lớn (tối đa 8MB).', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        state.audioDataUrl = reader.result;
        state.audioName = f.name;
        state.audioDuration = 0;
        recState = 'done';
        saveDraft();
        renderStudio();
        toast('Đã tải tệp ghi âm lên!');
      };
      reader.readAsDataURL(f);
      e.target.value = '';
    });
    const audioConsent = root.querySelector('#cs-audio-consent');
    if (audioConsent) audioConsent.addEventListener('change', () => { state.audioConsent = audioConsent.checked; saveDraft(); });

    // Photo events
    const photoInp = root.querySelector('#cs-photo-input');
    if (photoInp) photoInp.addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      for (const f of files) {
        if (state.photos.length >= MAX_PHOTOS) {
          toast(`Chỉ được chọn tối đa ${MAX_PHOTOS} ảnh.`, 'error');
          break;
        }
        try {
          const url = await compressImageFile(f, 960, 0.8);
          state.photos.push({ name: f.name, dataUrl: url });
        } catch (err) {
          toast(err.message || 'Ảnh không hợp lệ.', 'error');
        }
      }
      saveDraft();
      renderStudio();
      e.target.value = '';
    });
    root.querySelectorAll('[data-cs-photo-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.photos.splice(Number(btn.dataset.csPhotoDel), 1);
        saveDraft();
        renderStudio();
      });
    });
    root.querySelectorAll('[data-cs-photo-replace]').forEach(inp => {
      inp.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const url = await compressImageFile(f, 960, 0.8);
          state.photos[Number(inp.dataset.csPhotoReplace)] = { name: f.name, dataUrl: url };
          saveDraft();
          renderStudio();
        } catch (err) {
          toast(err.message || 'Không thể thay ảnh.', 'error');
        }
      });
    });

    // Bottom navigation
    const backBtn = root.querySelector('#cs-nav-back');
    if (backBtn) backBtn.addEventListener('click', () => {
      if (state.step > 1) { state.step -= 1; renderStudio(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    const previewBtn = root.querySelector('#cs-nav-preview');
    if (previewBtn) previewBtn.addEventListener('click', openPreviewModal);
    const nextBtn = root.querySelector('#cs-nav-next');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      if (state.step === 1) {
        state.step = 2;
      } else if (state.step === 2) {
        if (!completedMethods().length) {
          toast('Em hãy hoàn thành ít nhất 1 phương thức sáng tạo (Vẽ, Viết, Ghi âm hoặc Ảnh) trước khi tiếp tục nhé!', 'error');
          return;
        }
        state.step = 3;
      }
      renderStudio();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Step 3 events
    const sAlias = root.querySelector('#cs-sender-alias');
    if (sAlias) sAlias.addEventListener('input', () => { state.senderAlias = sAlias.value; saveDraft(); });
    const sCls = root.querySelector('#cs-sender-class');
    if (sCls) sCls.addEventListener('input', () => { state.senderClass = sCls.value; saveDraft(); });
    const sConsent = root.querySelector('#cs-submit-consent');
    if (sConsent) sConsent.addEventListener('change', () => { state.submitConsent = sConsent.checked; });
    const backEdit = root.querySelector('#cs-back-edit');
    if (backEdit) backEdit.addEventListener('click', () => { state.step = 2; renderStudio(); });
    const subBtn = root.querySelector('#cs-submit-btn');
    if (subBtn) subBtn.addEventListener('click', submitWork);
    const subBottom = root.querySelector('#cs-nav-submit-bottom');
    if (subBottom) subBottom.addEventListener('click', submitWork);
    const goFeed = root.querySelector('#cs-go-feed');
    if (goFeed) goFeed.addEventListener('click', () => {
      if (typeof window.switchTab === 'function') window.switchTab('articles');
      setTimeout(() => {
        const sub = document.querySelector('.social-subtab-btn[data-social-tab="creations"]');
        if (sub) sub.click();
      }, 40);
    });
    const newStory = root.querySelector('#cs-new-story');
    if (newStory) newStory.addEventListener('click', () => {
      state.step = 1;
      state.drawingDataUrl = '';
      state.storyTitle = '';
      state.storyHtml = '';
      state.audioDataUrl = '';
      state.audioName = '';
      state.audioDuration = 0;
      state.photos = [];
      state.submitConsent = false;
      state.submittedSuccess = false;
      recSeconds = 0;
      recState = 'idle';
      renderStudio();
    });
  }

  window.renderCreativeStudio = function () {
    renderStudio();
  };

  document.addEventListener('DOMContentLoaded', () => {
    loadDraft();
    renderStudio();
  });
})();
