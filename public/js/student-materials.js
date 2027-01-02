// ==================== THƯ VIỆN HỌC LIỆU SỐ (TRANG HỌC SINH) ====================
// Tái sử dụng dữ liệu đồng bộ trực tiếp từ MySQL (/api/materials) + kho Giáo viên (localStorage & IndexedDB)
(function () {
  const LESSON_PLANS_KEY = 'dca_teacher_lesson_plans_v1';
  const LP_IDB_NAME = 'dca_teacher_files_db';
  const LP_IDB_STORE = 'files';

  // Bộ biểu tượng Lucide SVG đồng bộ (stroke-width 1.9, chuẩn chuyên nghiệp)
  const LUCIDE = {
    library: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>',
    bookOpen: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    gradCap: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
    award: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    layers: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
    fileText: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
    presentation: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>',
    clipboardList: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>',
    messageSquare: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/></svg>',
    scale: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
    playCircle: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>',
    bookMarked: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><polyline points="10 2 10 10 13 7 16 10 16 2"/></svg>',
    search: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    x: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    eye: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>',
    externalLink: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    download: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    bookmark: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    check: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    rotateCcw: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    headphones: '<svg class="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
    fileSm: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
    presentationSm: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/></svg>',
    videoSm: '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>'
  };

  // Chuẩn hóa loại học liệu theo ngôn ngữ sư phạm
  const LP_TYPES = {
    giaon: {
      label: 'Giáo án',
      full: 'Giáo án',
      icon: LUCIDE.fileText,
      iconTone: 'bg-blue-50 text-blue-800 border-blue-100',
      tagTone: 'bg-blue-50/80 text-blue-800 border-blue-200/80'
    },
    slide: {
      label: 'Bài giảng trình chiếu',
      full: 'Bài giảng trình chiếu',
      icon: LUCIDE.presentation,
      iconTone: 'bg-indigo-50 text-indigo-800 border-indigo-100',
      tagTone: 'bg-indigo-50/80 text-indigo-800 border-indigo-200/80'
    },
    phieu: {
      label: 'Phiếu học tập',
      full: 'Phiếu học tập',
      icon: LUCIDE.clipboardList,
      iconTone: 'bg-sky-50 text-sky-800 border-sky-100',
      tagTone: 'bg-sky-50/80 text-sky-800 border-sky-200/80'
    },
    thaoluan: {
      label: 'Tài liệu thảo luận',
      full: 'Tài liệu thảo luận',
      icon: LUCIDE.messageSquare,
      iconTone: 'bg-violet-50 text-violet-800 border-violet-100',
      tagTone: 'bg-violet-50/80 text-violet-800 border-violet-200/80'
    },
    rubric: {
      label: 'Rubric đánh giá',
      full: 'Rubric đánh giá',
      icon: LUCIDE.scale,
      iconTone: 'bg-purple-50 text-purple-800 border-purple-100',
      tagTone: 'bg-purple-50/80 text-purple-800 border-purple-200/80'
    },
    video: {
      label: 'Video bài giảng',
      full: 'Video bài giảng',
      icon: LUCIDE.playCircle,
      iconTone: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      tagTone: 'bg-indigo-50/80 text-indigo-800 border-indigo-200/80'
    },
    khac: {
      label: 'Tài liệu tham khảo',
      full: 'Tài liệu tham khảo',
      icon: LUCIDE.bookMarked,
      iconTone: 'bg-slate-100 text-slate-700 border-slate-200/80',
      tagTone: 'bg-slate-100 text-slate-700 border-slate-200'
    }
  };

  // Phân loại 3 cấp học chính + 1 phạm vi Tài liệu liên cấp (tách biệt rõ ràng về nhận diện)
  const LEVEL_SECTIONS = [
    {
      key: 'tieuhoc',
      title: 'Tiểu học',
      subtitle: 'Lớp 1–5',
      groupHeading: 'Tiểu học (Lớp 1–5)',
      badgeLabel: 'Tiểu học',
      scopeHint: 'Cấp học',
      icon: LUCIDE.bookOpen,
      isCrossLevel: false
    },
    {
      key: 'thcs',
      title: 'Trung học cơ sở',
      subtitle: 'Lớp 6–9',
      groupHeading: 'Trung học cơ sở (Lớp 6–9)',
      badgeLabel: 'Trung học cơ sở',
      scopeHint: 'Cấp học',
      icon: LUCIDE.gradCap,
      isCrossLevel: false
    },
    {
      key: 'thpt',
      title: 'Trung học phổ thông',
      subtitle: 'Lớp 10–12',
      groupHeading: 'Trung học phổ thông (Lớp 10–12)',
      badgeLabel: 'Trung học phổ thông',
      scopeHint: 'Cấp học',
      icon: LUCIDE.award,
      isCrossLevel: false
    },
    {
      key: 'all',
      title: 'Tài liệu liên cấp',
      subtitle: 'Áp dụng cho cả ba cấp học',
      groupHeading: 'Học liệu áp dụng cho cả ba cấp học',
      badgeLabel: 'Tài liệu liên cấp',
      scopeHint: 'Phạm vi toàn cấp',
      icon: LUCIDE.layers,
      isCrossLevel: true
    }
  ];

  // Giữ nguyên 5 chủ đề trong hệ thống
  const TOPICS = [
    { slug: 'password', label: 'Chủ đề 1: Mật khẩu và bảo mật tài khoản', short: 'Mật khẩu & bảo mật' },
    { slug: 'scam', label: 'Chủ đề 2: Phòng chống lừa đảo trực tuyến', short: 'Chống lừa đảo trực tuyến' },
    { slug: 'privacy', label: 'Chủ đề 3: Bảo vệ dữ liệu và quyền riêng tư', short: 'Bảo vệ quyền riêng tư' },
    { slug: 'netiquette', label: 'Chủ đề 4: Văn hóa ứng xử trên mạng', short: 'Ứng xử văn minh trên mạng' },
    { slug: 'copyright', label: 'Chủ đề 5: Bản quyền số và nguồn thông tin', short: 'Bản quyền & nguồn tin' }
  ];

  let smSearch = '';
  let smFilterType = 'ALL';
  let smFilterLevel = 'ALL';
  let smFilterTopic = 'ALL';

  function normLevelKey(lv) {
    const v = String(lv || 'all').toLowerCase();
    if (v === 'tieuhoc' || v === 'thcs' || v === 'thpt') return v;
    return 'all';
  }

  function normDocType(dt) {
    const v = String(dt || 'khac').toLowerCase();
    return LP_TYPES[v] ? v : 'khac';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatFileSize(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '';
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

  function detectFormatLabel(item) {
    const src = String(item.fileName || item.url || '').split('?')[0].split('#')[0];
    const ext = src.includes('.') ? src.split('.').pop().toLowerCase() : '';
    if (item.sourceType === 'video' || item.sourceType === 'video-link' || ['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext)) {
      return 'VIDEO';
    }
    if (/(youtube\.com|youtu\.be|vimeo\.com)/i.test(String(item.url || ''))) return 'VIDEO';
    if (ext === 'pdf') return 'PDF';
    if (ext === 'doc' || ext === 'docx') return 'DOCX';
    if (ext === 'ppt' || ext === 'pptx') return 'PPTX';
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'XLSX';
    if (ext === 'md') return 'Tài liệu MD';
    if (ext === 'txt') return 'TXT';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) return 'Hình ảnh';
    if (item.sourceType === 'link') return 'Trực tuyến';
    return (ext || 'Tệp số').toUpperCase().slice(0, 6);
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

  function renderSimpleMarkdown(mdText) {
    const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let inList = false;
    let tableRows = [];

    const flushList = () => {
      if (inList) { out.push('</ul>'); inList = false; }
    };
    const flushTable = () => {
      if (!tableRows.length) return;
      const cleanCells = (r) => r.replace(/^\||\|$/g, '').split('|').map(c => inlineFmt(c.trim()));
      const head = cleanCells(tableRows[0]);
      const bodyRows = tableRows.slice(1).filter(r => !/^\|?\s*[-:]+\s*(\|\s*[-:]+\s*)+\|?$/.test(r.trim()));
      out.push(`<table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${bodyRows.map(r => `<tr>${cleanCells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      tableRows = [];
    };
    const inlineFmt = (str) => esc(str)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1 py-0.5 text-xs font-mono text-indigo-900">$1</code>');

    for (const raw of lines) {
      const line = raw.trim();
      if (line.startsWith('|') && line.includes('|')) {
        flushList();
        tableRows.push(line);
        continue;
      }
      flushTable();
      if (!line) { flushList(); continue; }
      if (/^#{1}\s+/.test(line)) { flushList(); out.push(`<h1>${inlineFmt(line.replace(/^#\s+/, ''))}</h1>`); continue; }
      if (/^#{2}\s+/.test(line)) { flushList(); out.push(`<h2>${inlineFmt(line.replace(/^##\s+/, ''))}</h2>`); continue; }
      if (/^#{3,}\s+/.test(line)) { flushList(); out.push(`<h3>${inlineFmt(line.replace(/^#{3,}\s+/, ''))}</h3>`); continue; }
      if (/^[-*+]\s+/.test(line)) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push(`<li>${inlineFmt(line.replace(/^[-*+]\s+/, ''))}</li>`);
        continue;
      }
      if (/^---+$/.test(line)) { flushList(); out.push('<hr class="my-4 border-slate-200"/>'); continue; }
      flushList();
      out.push(`<p>${inlineFmt(line)}</p>`);
    }
    flushList();
    flushTable();
    return `<div class="sml-md-body">${out.join('')}</div>`;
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

  async function downloadLocalMaterial(id, triggerBtn) {
    const item = getMaterials().find(x => x.id === id);
    if (!item) return;
    const rec = await idbGetFile(id);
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
    if (triggerBtn) {
      const orig = triggerBtn.innerHTML;
      triggerBtn.classList.add('is-done');
      triggerBtn.innerHTML = `${LUCIDE.check}<span>Đã tải xuống</span>`;
      setTimeout(() => {
        if (triggerBtn.isConnected) {
          triggerBtn.classList.remove('is-done');
          triggerBtn.innerHTML = orig;
        }
      }, 2200);
    }
  }

  async function previewMaterial(id) {
    const item = getMaterials().find(x => x.id === id);
    if (!item) return;

    let url = '';
    let bodyHtml = '';
    let sheetData = null;

    if (item.sourceType === 'link' || item.sourceType === 'video-link') {
      const cleanPath = String(item.url || '').split('?')[0];
      if (/\.md$/i.test(cleanPath) && (cleanPath.startsWith('/') || cleanPath.startsWith('docs/'))) {
        try {
          const resp = await fetch(item.url);
          if (resp.ok) {
            bodyHtml = renderSimpleMarkdown(await resp.text());
          }
        } catch (_) {}
      }
      if (!bodyHtml) {
        const emb = resolveEmbedMedia(item.url);
        if (emb.kind === 'video') {
          bodyHtml = `<div class="bg-slate-950 rounded-2xl p-2 flex justify-center"><video controls autoplay playsinline class="w-full max-h-[70vh] rounded-xl bg-black"><source src="${esc(emb.url)}"></video></div>`;
        } else if (emb.kind === 'iframe') {
          bodyHtml = `<div class="space-y-2.5">
            <iframe src="${esc(emb.url)}" class="w-full h-[70vh] rounded-xl border border-slate-200 bg-white" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
            <div class="text-center text-xs text-slate-500">Nếu trình duyệt chặn nhúng trực tiếp, hãy chọn nút <strong>Truy cập tài liệu</strong> ở góc trên bên phải.</div>
          </div>`;
        }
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
        bodyHtml = `<div class="flex justify-center bg-white rounded-xl border border-slate-200 p-3 max-h-[72vh] overflow-auto"><img src="${url}" alt="${esc(item.title)}" class="max-h-[68vh] rounded-lg object-contain" /></div>`;
      } else if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext)) {
        bodyHtml = `<div class="bg-slate-950 rounded-xl p-2 flex justify-center"><video controls autoplay playsinline class="w-full max-h-[70vh] rounded-lg bg-black"><source src="${url}" type="${esc(mime || 'video/mp4')}"></video></div>`;
      } else if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a'].includes(ext)) {
        bodyHtml = `<div class="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3"><div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-800">${LUCIDE.headphones}</div><div class="text-sm font-bold text-slate-900">${esc(item.fileName)}</div><audio controls autoplay src="${url}" class="mx-auto w-full max-w-md"></audio></div>`;
      } else if (mime === 'application/pdf' || ext === 'pdf') {
        bodyHtml = `<iframe src="${url}" class="w-full h-[72vh] rounded-xl border border-slate-200 bg-white"></iframe>`;
      } else if (ext === 'docx' && window.mammoth && typeof window.mammoth.convertToHtml === 'function') {
        try {
          const ab = await blob.arrayBuffer();
          const res = await window.mammoth.convertToHtml({ arrayBuffer: ab });
          bodyHtml = `<div class="tp-docx-preview">${(res && res.value) || '<p class="text-slate-500">Tệp Word chưa có nội dung.</p>'}</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-rose-700">Không thể hiển thị trước tệp DOCX. Vui lòng chọn Truy cập tài liệu để tải về máy.</div>`;
        }
      } else if (['xlsx', 'xls', 'csv'].includes(ext) && window.XLSX) {
        try {
          const ab = await blob.arrayBuffer();
          const wb = window.XLSX.read(ab, { type: 'array' });
          sheetData = wb.SheetNames.map(name => ({ name, html: window.XLSX.utils.sheet_to_html(wb.Sheets[name], { editable: false }) }));
          const tabs = sheetData.length > 1
            ? `<div class="flex flex-wrap gap-1.5 mb-3">${sheetData.map((s, idx) => `<button type="button" data-sm-xlsx-tab="${idx}" class="rounded-lg px-3 py-1.5 text-xs font-bold transition ${idx === 0 ? 'bg-blue-900 text-white' : 'bg-white border border-slate-200 text-slate-700'}">${esc(s.name)}</button>`).join('')}</div>`
            : '';
          bodyHtml = `${tabs}<div id="sm-xlsx-box" class="tp-xlsx-preview overflow-auto max-h-[68vh] rounded-xl border border-slate-200 bg-white">${sheetData[0]?.html || ''}</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-rose-700">Không thể đọc bảng tính này trực tiếp.</div>`;
        }
      } else if (ext === 'pptx') {
        try {
          const slides = await extractPptxSlides(await blob.arrayBuffer());
          bodyHtml = slides.length
            ? `<div class="space-y-4 max-w-3xl mx-auto">${slides.map(sl => `<div class="rounded-xl border border-slate-200 bg-white p-5 space-y-2"><div class="inline-flex rounded-md bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">Trang trình chiếu ${sl.num}</div><div class="space-y-1.5 text-sm text-slate-800">${sl.texts.map((t, i) => `<p class="${i === 0 ? 'text-base font-bold text-slate-900' : ''}">${esc(t)}</p>`).join('')}</div></div>`).join('')}</div>`
            : `<div class="p-8 text-center text-xs text-slate-500">Vui lòng tải tệp về để xem đầy đủ bài giảng trình chiếu.</div>`;
        } catch (_) {
          bodyHtml = `<div class="p-8 text-center text-xs text-slate-500">Vui lòng tải tệp về để xem bài giảng trình chiếu.</div>`;
        }
      } else if (ext === 'md') {
        bodyHtml = renderSimpleMarkdown((await blob.text()).slice(0, 80000));
      } else if (mime.startsWith('text/') || ['txt', 'json', 'html'].includes(ext)) {
        bodyHtml = `<pre class="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-white p-4 text-xs whitespace-pre-wrap font-mono text-slate-800">${esc((await blob.text()).slice(0, 80000))}</pre>`;
      } else {
        bodyHtml = `<div class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3"><div class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">${LUCIDE.fileText}</div><div class="text-sm font-bold text-slate-900">${esc(item.fileName)}</div><p class="text-xs text-slate-500">Định dạng này cần tải xuống để mở trên thiết bị.</p></div>`;
      }
    }

    const existing = document.getElementById('sm-preview-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'sm-preview-modal';
    modal.className = 'fixed inset-0 z-[198] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs';
    const safeMatHref = (u) => {
      const s = String(u || '').trim();
      if (!s || /^(javascript|data|vbscript|file):/i.test(s)) return '#';
      return /^(https?:\/\/|blob:|\/?(docs|assets)\/)/i.test(s) ? s : '#';
    };
    const actionBtn = (item.sourceType === 'link' || item.sourceType === 'video-link')
      ? `<a href="${esc(safeMatHref(item.url))}" target="_blank" rel="noopener noreferrer" class="sml-modal-cta">${LUCIDE.externalLink}<span>Truy cập tài liệu</span></a>`
      : `<a href="${esc(safeMatHref(url))}" download="${esc(item.fileName || item.title)}" class="sml-modal-cta">${LUCIDE.download}<span>Truy cập tài liệu</span></a>`;

    modal.innerHTML = `<div class="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200">
      <div class="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-white">
        <div class="min-w-0">
          <div class="text-sm font-bold truncate text-slate-900">${esc(item.title)}</div>
          <div class="text-[11px] text-slate-500 mt-0.5">${esc(detectFormatLabel(item))}${item.uploadedAt ? ` · Cập nhật ${esc(item.uploadedAt)}` : ''}</div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          ${actionBtn}
          <button type="button" id="sm-prev-close" aria-label="Đóng cửa sổ xem nội dung" class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition">${LUCIDE.x}</button>
        </div>
      </div>
      <div class="p-4 sm:p-5 overflow-auto flex-1 bg-slate-50">${bodyHtml}</div>
    </div>`;
    document.body.appendChild(modal);

    if (sheetData && sheetData.length > 1) {
      const box = modal.querySelector('#sm-xlsx-box');
      modal.querySelectorAll('[data-sm-xlsx-tab]').forEach(tb => {
        tb.addEventListener('click', () => {
          const i = Number(tb.dataset.smXlsxTab);
          if (box && sheetData[i]) box.innerHTML = sheetData[i].html;
          modal.querySelectorAll('[data-sm-xlsx-tab]').forEach((b, idx) => {
            b.className = `rounded-lg px-3 py-1.5 text-xs font-bold transition ${idx === i ? 'bg-blue-900 text-white' : 'bg-white border border-slate-200 text-slate-700'}`;
          });
        });
      });
    }

    const close = () => { modal.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); };
    modal.querySelector('#sm-prev-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  }

  function renderMaterialCard(item) {
    const docKey = normDocType(item.docType);
    const tm = LP_TYPES[docKey];
    const fmtLabel = detectFormatLabel(item);
    const lvKey = normLevelKey(item.schoolLevel);
    const lvSec = LEVEL_SECTIONS.find(s => s.key === lvKey) || LEVEL_SECTIONS[3];
    const topicObj = TOPICS.find(t => t.slug === item.topicSlug);
    const topicText = topicObj ? topicObj.short : 'Áp dụng chung 5 chủ đề';
    const isLink = item.sourceType === 'link' || item.sourceType === 'video-link';
    const sizeText = !isLink && item.size ? formatFileSize(item.size) : '';
    const descText = item.note && String(item.note).trim()
      ? String(item.note).trim()
      : `${tm.label} thuộc chuyên đề ${topicText}, áp dụng cho ${lvSec.badgeLabel.toLowerCase()}.`;

    return `
      <article class="sml-card">
        <div class="flex items-start justify-between gap-3">
          <div class="sml-card-icon ${tm.iconTone}">${tm.icon}</div>
          <span class="sml-card-format">${esc(fmtLabel)}${sizeText ? ` · ${esc(sizeText)}` : ''}</span>
        </div>

        <h3 class="sml-card-title mt-3.5" title="${esc(item.title)}">${esc(item.title)}</h3>

        <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span class="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">${esc(lvSec.badgeLabel)}</span>
          <span class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tm.tagTone}">${esc(tm.label)}</span>
        </div>

        <div class="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
          <span class="text-indigo-700">${LUCIDE.bookmark}</span>
          <span class="truncate">${esc(topicText)}</span>
        </div>

        <p class="sml-card-desc mt-2">${esc(descText)}</p>

        <div class="sml-card-actions">
          <button type="button" data-sm-preview="${esc(item.id)}" class="sml-btn-secondary">
            ${LUCIDE.eye}<span>Xem nội dung</span>
          </button>
          ${isLink
            ? `<a href="${esc((() => { const s = String(item.url || '').trim(); return (!s || /^(javascript|data|vbscript|file):/i.test(s) || !/^(https?:\/\/|\/?(docs|assets)\/)/i.test(s)) ? '#' : s; })())}" target="_blank" rel="noopener noreferrer" class="sml-btn-primary">${LUCIDE.externalLink}<span>Truy cập tài liệu</span></a>`
            : `<button type="button" data-sm-download="${esc(item.id)}" class="sml-btn-primary">${LUCIDE.download}<span>Truy cập tài liệu</span></button>`
          }
        </div>
      </article>`;
  }

  function getFilteredMaterials(all) {
    return all.filter(item => {
      if (smFilterType !== 'ALL' && normDocType(item.docType) !== smFilterType) return false;
      const lvKey = normLevelKey(item.schoolLevel);
      if (smFilterLevel !== 'ALL' && lvKey !== smFilterLevel) return false;
      const itemTopic = String(item.topicSlug || 'all').toLowerCase();
      if (smFilterTopic !== 'ALL' && itemTopic !== 'all' && itemTopic !== smFilterTopic) return false;
      if (smSearch.trim()) {
        const q = smSearch.trim().toLowerCase();
        const tm = LP_TYPES[normDocType(item.docType)];
        const lv = LEVEL_SECTIONS.find(s => s.key === lvKey);
        const hay = `${item.title || ''} ${item.note || ''} ${item.fileName || ''} ${item.url || ''} ${tm.label} ${lv ? lv.title : ''} ${detectFormatLabel(item)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildResultsHtml(all, filtered) {
    if (!filtered.length) {
      return `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">${LUCIDE.library}</div>
          <div class="text-sm font-bold text-slate-900">
            ${all.length ? 'Không tìm thấy học liệu phù hợp với bộ lọc hiện tại' : 'Thư viện hiện chưa có học liệu nào được đăng tải'}
          </div>
          <p class="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            ${all.length ? 'Thử thay đổi từ khóa tìm kiếm, chọn lại cấp học hoặc đặt lại bộ lọc để xem toàn bộ học liệu.' : 'Các học liệu do giáo viên và quản trị viên cập nhật sẽ tự động hiển thị tại đây theo từng cấp học.'}
          </p>
          ${all.length ? `<button type="button" data-sm-reset-all class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition">${LUCIDE.rotateCcw}<span>Xem toàn bộ học liệu</span></button>` : ''}
        </div>`;
    }

    if (smFilterLevel === 'ALL') {
      return `<div class="space-y-7">${LEVEL_SECTIONS.map(sec => {
        const items = filtered.filter(it => normLevelKey(it.schoolLevel) === sec.key);
        if (!items.length) return '';
        return `
          <section class="space-y-4">
            <div class="sml-group-head">
              <div class="flex items-center gap-2.5">
                <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg ${sec.isCrossLevel ? 'bg-indigo-50 text-indigo-700' : 'bg-blue-50 text-blue-900'}">${sec.icon}</span>
                <h3 class="text-base font-bold text-slate-900">${esc(sec.groupHeading)}</h3>
              </div>
              <span class="text-xs font-semibold text-slate-500">${items.length} học liệu</span>
            </div>
            <div class="sml-card-grid">${items.map(renderMaterialCard).join('')}</div>
          </section>`;
      }).filter(Boolean).join('')}</div>`;
    }

    const activeSec = LEVEL_SECTIONS.find(s => s.key === smFilterLevel);
    return `
      <section class="space-y-4">
        <div class="sml-group-head">
          <div class="flex items-center gap-2.5">
            ${activeSec ? `<span class="inline-flex h-7 w-7 items-center justify-center rounded-lg ${activeSec.isCrossLevel ? 'bg-indigo-50 text-indigo-700' : 'bg-blue-50 text-blue-900'}">${activeSec.icon}</span>` : ''}
            <h3 class="text-base font-bold text-slate-900">${esc(activeSec ? activeSec.groupHeading : 'Toàn bộ học liệu')}</h3>
          </div>
          <span class="text-xs font-semibold text-slate-500">${filtered.length} học liệu</span>
        </div>
        <div class="sml-card-grid">${filtered.map(renderMaterialCard).join('')}</div>
      </section>`;
  }

  function bindCardActions(container) {
    container.querySelectorAll('[data-sm-preview]').forEach(btn => {
      btn.addEventListener('click', () => previewMaterial(btn.dataset.smPreview));
    });
    container.querySelectorAll('[data-sm-download]').forEach(btn => {
      btn.addEventListener('click', () => downloadLocalMaterial(btn.dataset.smDownload, btn));
    });
    container.querySelectorAll('[data-sm-reset-all]').forEach(btn => {
      btn.addEventListener('click', () => {
        smSearch = '';
        smFilterType = 'ALL';
        smFilterLevel = 'ALL';
        smFilterTopic = 'ALL';
        renderStudentMaterialsPage();
      });
    });
  }

  function renderStudentMaterialsPage(options) {
    const root = document.getElementById('student-materials-root');
    if (!root) return;
    const preserveSearchFocus = !!(options && options.preserveSearchFocus);
    const activeSearchEl = preserveSearchFocus ? root.querySelector('#sm-search') : null;
    const selStart = activeSearchEl ? activeSearchEl.selectionStart : null;
    const selEnd = activeSearchEl ? activeSearchEl.selectionEnd : null;

    const all = getMaterials();
    const countByLevel = { tieuhoc: 0, thcs: 0, thpt: 0, all: 0 };
    all.forEach(item => { countByLevel[normLevelKey(item.schoolLevel)]++; });

    const filtered = getFilteredMaterials(all);

    const videoCount = all.filter(i => {
      const ext = String(i.fileName || i.url || '').split('?')[0].split('.').pop().toLowerCase();
      return i.sourceType === 'video' || i.sourceType === 'video-link' || normDocType(i.docType) === 'video' || ['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext);
    }).length;
    const lectureCount = all.filter(i => {
      const dt = normDocType(i.docType);
      return dt === 'giaon' || dt === 'slide';
    }).length;

    const hasActiveFilter = !!(smSearch.trim() || smFilterType !== 'ALL' || smFilterLevel !== 'ALL' || smFilterTopic !== 'ALL');

    root.innerHTML = `
      <div class="sml-shell space-y-6">
        <!-- KHU VỰC 1: TIÊU ĐỀ TRANG -->
        <header class="sml-header flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div class="min-w-0">
            <div class="sml-eyebrow">
              ${LUCIDE.library}
              <span>Tỉnh Táo Online · Kho học liệu chuẩn hóa</span>
            </div>
            <h2 class="sml-title">THƯ VIỆN HỌC LIỆU SỐ</h2>
            <p class="sml-subtitle">
              Hệ thống học liệu giáo dục Công dân số và An toàn trên không gian mạng, được phân loại khoa học theo cấp học, chủ đề và loại tài liệu phục vụ giảng dạy và tự học.
            </p>
          </div>
          <div class="sml-stats shrink-0" aria-label="Thống kê thư viện học liệu">
            <div class="sml-stat-box">
              <span class="sml-stat-label">${LUCIDE.fileSm}<span>Tài liệu</span></span>
              <span class="sml-stat-value">${all.length}</span>
            </div>
            <div class="sml-stat-box">
              <span class="sml-stat-label">${LUCIDE.presentationSm}<span>Bài giảng</span></span>
              <span class="sml-stat-value">${lectureCount}</span>
            </div>
            <div class="sml-stat-box">
              <span class="sml-stat-label">${LUCIDE.videoSm}<span>Video</span></span>
              <span class="sml-stat-value">${videoCount}</span>
            </div>
          </div>
        </header>

        <!-- KHU VỰC 2: PHÂN LOẠI CẤP HỌC -->
        <section aria-label="Phân loại học liệu theo cấp học" class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-500">Phân loại theo cấp học và phạm vi áp dụng</div>
            <button type="button" data-sm-lvl-tab="ALL" class="sml-all-pill ${smFilterLevel === 'ALL' ? 'is-active' : ''}">
              <span>Toàn bộ học liệu</span>
              <span class="opacity-80">(${all.length})</span>
            </button>
          </div>

          <div class="sml-level-grid">
            ${LEVEL_SECTIONS.map(sec => {
              const isActive = smFilterLevel === sec.key;
              return `
                <button type="button" data-sm-lvl-tab="${sec.key}" aria-pressed="${isActive ? 'true' : 'false'}" class="sml-level-card ${sec.isCrossLevel ? 'is-cross-level' : ''} ${isActive ? 'is-active' : ''}">
                  <div class="flex items-start justify-between gap-2 w-full">
                    <span class="sml-level-icon">${sec.icon}</span>
                    <div class="flex items-center gap-1.5">
                      ${sec.isCrossLevel ? '<span class="rounded-md bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">Liên cấp</span>' : ''}
                      <span class="sml-level-count">${countByLevel[sec.key]}</span>
                    </div>
                  </div>
                  <div class="space-y-0.5">
                    <div class="flex items-center gap-1.5">
                      <span class="text-sm font-bold text-slate-900">${esc(sec.title)}</span>
                      ${isActive ? `<span class="text-blue-900">${LUCIDE.check}</span>` : ''}
                    </div>
                    <div class="text-xs font-medium text-slate-500">${esc(sec.subtitle)}</div>
                  </div>
                </button>`;
            }).join('')}
          </div>
        </section>

        <!-- KHU VỰC 3: TÌM KIẾM VÀ LỌC HỌC LIỆU -->
        <section aria-label="Tìm kiếm và lọc học liệu" class="sml-toolbar space-y-4">
          <div class="flex flex-col md:flex-row md:items-center gap-3">
            <div class="sml-search-wrap">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">${LUCIDE.search}</span>
              <input id="sm-search" type="text" value="${esc(smSearch)}" placeholder="Tìm kiếm theo tên học liệu, mô tả hoặc định dạng..." class="sml-search-input" autocomplete="off" />
              <button type="button" id="sm-search-clear" aria-label="Xóa từ khóa tìm kiếm" class="${smSearch ? '' : 'hidden '}absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition">${LUCIDE.x}</button>
            </div>

            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <select id="sm-filter-topic" aria-label="Lọc theo chủ đề" class="sml-select w-full sm:w-auto min-w-[240px]">
                <option value="ALL">Tất cả 5 chủ đề</option>
                ${TOPICS.map(t => `<option value="${t.slug}" ${smFilterTopic === t.slug ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
              </select>

              <button type="button" id="sm-reset-filters" class="${hasActiveFilter ? '' : 'hidden '}inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 text-xs font-bold text-slate-700 transition">
                ${LUCIDE.rotateCcw}<span>Đặt lại</span>
              </button>
            </div>
          </div>

          <div class="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo loại học liệu">
              <span class="text-xs font-bold text-slate-500 mr-1">Loại học liệu:</span>
              <button type="button" data-sm-type-chip="ALL" class="sml-type-chip ${smFilterType === 'ALL' ? 'is-active' : ''}">Tất cả</button>
              ${Object.entries(LP_TYPES).map(([k, v]) => `
                <button type="button" data-sm-type-chip="${k}" class="sml-type-chip ${smFilterType === k ? 'is-active' : ''}">${esc(v.label)}</button>
              `).join('')}
            </div>

            <div id="sm-result-count" class="text-xs font-semibold text-slate-500">
              Hiển thị <strong class="text-slate-800">${filtered.length}</strong> / ${all.length} học liệu
            </div>
          </div>
        </section>

        <!-- KHU VỰC 4: DANH SÁCH HỌC LIỆU -->
        <div id="sm-results-region">
          ${buildResultsHtml(all, filtered)}
        </div>
      </div>`;

    const searchInput = root.querySelector('#sm-search');
    if (searchInput) {
      if (preserveSearchFocus) {
        searchInput.focus();
        if (selStart != null && selEnd != null) {
          try { searchInput.setSelectionRange(selStart, selEnd); } catch (_) {}
        }
      }
      searchInput.addEventListener('input', (e) => {
        smSearch = e.target.value;
        const resultsRegion = root.querySelector('#sm-results-region');
        const countEl = root.querySelector('#sm-result-count');
        const latestAll = getMaterials();
        const latestFiltered = getFilteredMaterials(latestAll);
        if (resultsRegion) {
          resultsRegion.innerHTML = buildResultsHtml(latestAll, latestFiltered);
          bindCardActions(resultsRegion);
        }
        if (countEl) {
          countEl.innerHTML = `Hiển thị <strong class="text-slate-800">${latestFiltered.length}</strong> / ${latestAll.length} học liệu`;
        }
        // Cập nhật nút X xóa nhanh & nút Đặt lại tại chỗ, tuyệt đối không tái tạo ô input
        const clearBtn = root.querySelector('#sm-search-clear');
        const resetBtn = root.querySelector('#sm-reset-filters');
        if (clearBtn) clearBtn.classList.toggle('hidden', !smSearch);
        if (resetBtn) {
          const anyFilter = !!(smSearch.trim() || smFilterType !== 'ALL' || smFilterLevel !== 'ALL' || smFilterTopic !== 'ALL');
          resetBtn.classList.toggle('hidden', !anyFilter);
        }
      });
    }

    root.querySelector('#sm-search-clear')?.addEventListener('click', () => {
      smSearch = '';
      renderStudentMaterialsPage({ preserveSearchFocus: true });
    });

    root.querySelector('#sm-reset-filters')?.addEventListener('click', () => {
      smSearch = '';
      smFilterType = 'ALL';
      smFilterLevel = 'ALL';
      smFilterTopic = 'ALL';
      renderStudentMaterialsPage();
    });

    root.querySelector('#sm-filter-topic')?.addEventListener('change', (e) => {
      smFilterTopic = e.target.value;
      renderStudentMaterialsPage();
    });

    root.querySelectorAll('[data-sm-lvl-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.smLvlTab;
        smFilterLevel = (key !== 'ALL' && smFilterLevel === key) ? 'ALL' : key;
        renderStudentMaterialsPage();
      });
    });

    root.querySelectorAll('[data-sm-type-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        smFilterType = btn.dataset.smTypeChip;
        renderStudentMaterialsPage();
      });
    });

    const resultsRegion = root.querySelector('#sm-results-region');
    if (resultsRegion) bindCardActions(resultsRegion);
  }

  window.renderStudentMaterialsPage = renderStudentMaterialsPage;
})();
