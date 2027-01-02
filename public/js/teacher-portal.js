/* ==========================================================================
   Tỉnh Táo Online — Trung tâm Giáo viên
   7 yêu cầu trọng tâm:
   1. Đăng nhập tài khoản riêng (học sinh không được truy cập)
   2. Quản lý lớp & sinh mã học sinh ẩn danh (in phát, cấp lại, xóa)
   3. Tổng quan lớp & các tình huống sai nhiều nhất
   4. Kết quả từng học sinh (lọc, sắp xếp, xem chi tiết lựa chọn)
   5. Tổ chức hoạt động (mở/khóa chủ đề, đặt hạn, xem/thêm/sửa tình huống)
   6. Tài liệu dạy học (giáo án, phiếu HT, thảo luận, tiêu chí đánh giá)
   7. Xuất kết quả CSV chuẩn UTF-8 cho Excel
   ========================================================================== */
(() => {
  'use strict';

  const CLASSES_KEY = 'dca_classes_v1';
  const AUDIT_KEY = 'dca_admin_audit_log_v1';
  const EXAMS_KEY = 'dca_teacher_exams_v1';
  const ASSIGNMENTS_KEY = 'dca_teacher_assignments_v1';
  const ANSWER_LOG_KEY = 'dca_answer_log_v1';
  const LESSON_PLANS_KEY = 'dca_teacher_lesson_plans_v1';
  const TOPIC_CONTROLS_KEY = 'dca_topic_controls_v1';
  const CUSTOM_SITS_KEY = 'dca_teacher_custom_situations_v1';
  const LP_IDB_NAME = 'dca_teacher_files_db';
  const LP_IDB_STORE = 'files';
  const LP_MAX_BYTES = 15 * 1024 * 1024; // 15 MB tài liệu
  const LP_VIDEO_MAX_BYTES = 60 * 1024 * 1024; // 60 MB video

  const TOPICS = [
    { slug: 'password', short: 'V1', label: 'Mật khẩu & Xác thực', icon: '🔐' },
    { slug: 'scam', short: 'V2', label: 'Chống lừa đảo', icon: '🕵️' },
    { slug: 'privacy', short: 'V3', label: 'Dữ liệu cá nhân', icon: '🛡️' },
    { slug: 'netiquette', short: 'V4', label: 'Ứng xử trên mạng', icon: '💬' },
    { slug: 'copyright', short: 'V5', label: 'Bản quyền số', icon: '©️' }
  ];

  const LEVELS = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };

  const LP_TYPES = {
    giaon: { label: 'Kế hoạch bài dạy (Giáo án)', short: 'Giáo án', icon: '', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    slide: { label: 'Slide bài giảng', short: 'Slide', icon: '', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    phieu: { label: 'Phiếu học tập', short: 'Phiếu HT', icon: '', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    thaoluan: { label: 'Câu hỏi thảo luận', short: 'Thảo luận', icon: '', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
    rubric: { label: 'Tiêu chí đánh giá (Rubric)', short: 'Rubric', icon: '', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
    video: { label: 'Video bài giảng', short: 'Video', icon: '', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    khac: { label: 'Cẩm nang / Tài liệu khác', short: 'Cẩm nang / Khác', icon: '', badge: 'bg-slate-100 text-slate-700 border-slate-200' }
  };

  const NAV_ITEMS = [
    ['overview', '📊', 'Tổng quan lớp'],
    ['classes', '🏫', 'Quản lý lớp'],
    ['results', '🧑‍🎓', 'Kết quả HS'],
    ['activities', '🎯', 'Tổ chức hoạt động'],
    ['lessonplans', '📚', 'Tài liệu dạy học'],
    ['account', '🔐', 'Tài khoản']
  ];

  // ---------- UI STATE ----------
  let activeSection = 'overview';
  let selectedClassFilter = 'ALL'; // shared across overview & results
  let resSearch = '';
  let resSort = 'score_desc'; // score_desc | score_asc | progress_desc | code_asc | recent_desc
  let actLevelFilter = 'thcs';
  let actTopicFilter = 'ALL';
  let lpSearch = '';
  let lpFilterType = 'ALL';
  let lpFilterLevel = 'ALL';
  let lpFilterTopic = 'ALL';
  let lpConfirmDeleteId = null;
  let clsConfirmDeleteIdx = null;
  let clsExpandCodesIdx = null;
  let syncStatus = 'offline';
  let syncDoneForToken = '';

  // ---------- AUTH & API ----------
  function getTeacherToken() {
    try { return sessionStorage.getItem('dca_teacher_token') || ''; } catch (_) { return ''; }
  }
  function hasLiveToken() {
    return Boolean(getTeacherToken());
  }
  function isTeacherAuthorized() {
    try {
      const role = sessionStorage.getItem('dca_active_role');
      const token = sessionStorage.getItem('dca_teacher_token');
      return role === 'teacher' && Boolean(token);
    } catch (_) {
      return false;
    }
  }

  async function apiFetch(path, opts = {}) {
    const token = getTeacherToken();
    const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    if (token) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch(path, Object.assign({}, opts, { headers }));
    let data = null;
    try { data = await resp.json(); } catch (_) {}
    return { ok: resp.ok, status: resp.status, data };
  }

  let teacherLiveResults = [];

  async function syncFromBackend(force) {
    const token = getTeacherToken();
    if (!token) { syncStatus = 'offline'; return; }
    if (!force && syncDoneForToken === token && syncStatus === 'live') return;
    syncStatus = 'syncing';
    try {
      const [clsR, resR, audR, examR, assignR] = await Promise.allSettled([
        apiFetch('/api/classes'),
        apiFetch('/api/teacher/results'),
        apiFetch('/api/teacher/audit-logs'),
        apiFetch('/api/teacher/exams'),
        apiFetch('/api/teacher/assignments')
      ]);
      let anyOk = false;
      if (clsR.status === 'fulfilled' && clsR.value.ok && Array.isArray(clsR.value.data)) {
        const local = getClasses();
        const merged = clsR.value.data.map(sc => {
          const hit = local.find(lc => String(lc.class_name || '').toLowerCase() === String(sc.class_name || '').toLowerCase());
          const codes = (Array.isArray(sc.student_codes) && sc.student_codes.length) ? sc.student_codes : (hit && Array.isArray(hit.student_codes) ? hit.student_codes : []);
          const customQs = (Array.isArray(sc.custom_questions) && sc.custom_questions.length) ? sc.custom_questions : (hit && Array.isArray(hit.custom_questions) ? hit.custom_questions : []);
          return Object.assign({}, sc, { student_codes: codes, custom_questions: customQs });
        });
        writeJson(CLASSES_KEY, merged);
        anyOk = true;
      }
      if (resR.status === 'fulfilled' && resR.value.ok && Array.isArray(resR.value.data)) {
        teacherLiveResults = resR.value.data;
        if (window.state) window.state.teacherResults = resR.value.data;
        anyOk = true;
      }
      if (audR.status === 'fulfilled' && audR.value.ok && Array.isArray(audR.value.data)) {
        writeJson(AUDIT_KEY, audR.value.data);
        anyOk = true;
      }
      if (examR && examR.status === 'fulfilled' && examR.value.ok && Array.isArray(examR.value.data)) {
        writeJson(EXAMS_KEY, examR.value.data);
        anyOk = true;
      }
      if (assignR && assignR.status === 'fulfilled' && assignR.value.ok && Array.isArray(assignR.value.data)) {
        writeJson(ASSIGNMENTS_KEY, assignR.value.data);
        anyOk = true;
      }
      syncStatus = anyOk ? 'live' : 'offline';
      if (anyOk) syncDoneForToken = token;
    } catch (_) {
      syncStatus = 'offline';
    }
    rawRenderPortal();
  }

  // ---------- BASIC HELPERS ----------
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function toast(msg, type) {
    if (typeof window.tpShowToast === 'function') { window.tpShowToast(msg, type); return; }
    if (typeof window.showToast === 'function') { window.showToast(msg, type); return; }
    const el = document.createElement('div');
    el.className = `fixed bottom-5 right-5 z-[260] rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg ${type === 'error' ? 'bg-rose-600' : 'bg-indigo-700'}`;
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
  function normSlug(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/đ/g, 'd').replace(/Đ/g, 'd')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'guest';
  }
  function logAudit(action, detail) {
    const logs = readJson(AUDIT_KEY, []);
    const user = sessionStorage.getItem('dca_teacher_username') || 'Giáo viên';
    logs.unshift({ time: new Date().toLocaleString('vi-VN'), user, action, detail: String(detail || '') });
    writeJson(AUDIT_KEY, logs.slice(0, 80));
    if (hasLiveToken()) {
      apiFetch('/api/teacher/audit-logs', { method: 'POST', body: JSON.stringify({ action, detail: String(detail || '') }) }).catch(() => {});
    }
  }
  function getTopicMeta(slug) {
    return TOPICS.find(t => t.slug === slug) || { slug, short: '', label: slug, icon: '📌' };
  }
  function getClasses() {
    const list = readJson(CLASSES_KEY, []);
    return Array.isArray(list) ? list : [];
  }
  function getRealResults() {
    const srv = teacherLiveResults.length
      ? teacherLiveResults
      : (Array.isArray(window.state?.teacherResults) ? window.state.teacherResults : []);
    const off = readJson('dca_offline_results_v1', []);
    // Hợp nhất thêm kết quả từ các phòng QR (dca_room_results_v1) để không bao giờ bị trống
    const roomRows = [];
    try {
      const roomMap = readJson('dca_room_results_v1', {});
      const clsList = getClasses();
      if (roomMap && typeof roomMap === 'object') {
        Object.entries(roomMap).forEach(([inviteCode, entries]) => {
          if (!Array.isArray(entries)) return;
          const cls = clsList.find(c => String(c.invite_code || '').toUpperCase() === String(inviteCode).toUpperCase());
          const clsName = cls ? cls.class_name : inviteCode;
          const lvl = cls ? (cls.school_level || 'thcs') : 'thcs';
          entries.forEach(e => {
            if (!e || !e.nickname) return;
            const scores = {};
            const arcadeDetails = {};
            Object.entries(e.topicStats || {}).forEach(([slug, st]) => {
              const totalQ = Math.max(1, Number(st?.t) || 1);
              const correctQ = Math.min(totalQ, Math.max(0, Number(st?.c) || 0));
              const sc = Math.round((correctQ / totalQ) * 65);
              scores[slug] = sc;
              arcadeDetails[slug] = { bestScore: sc, correct: correctQ, total: totalQ, completed: true, updatedAt: e.finishedAt || '' };
            });
            roomRows.push({
              nickname: e.nickname,
              school_level: lvl,
              class_name: clsName,
              avatar: e.avatar || 'stu-01',
              xp: e.xp || 0,
              scores,
              arcade_details: arcadeDetails,
              updated_at: e.finishedAt || ''
            });
          });
        });
      }
    } catch (_) {}

    const rowScoreWeight = (r) => {
      const scObj = r && r.scores && typeof r.scores === 'object' ? r.scores : {};
      const sumSc = Object.values(scObj).reduce((s, v) => s + (Number(v) || 0), 0);
      const comp = Number(r?.completed_topics_count || 0) * 10;
      return sumSc + comp + (Number(r?.xp) || 0) * 0.01;
    };

    const map = new Map();
    [...srv, ...off, ...roomRows].forEach(r => {
      if (!r || !r.nickname) return;
      const key = `${normSlug(r.class_name || 'noclass')}__${normSlug(r.nickname)}`;
      const existing = map.get(key);
      if (!existing || rowScoreWeight(r) > rowScoreWeight(existing)) {
        map.set(key, r);
      }
    });
    return [...map.values()];
  }
  function getAnswerLog() {
    const list = readJson(ANSWER_LOG_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  // ---------- CLASS & STUDENT CODE GENERATORS ----------
  function makeClassInviteCode(className) {
    const prefix = normSlug(className).replace(/_/g, '').toUpperCase().slice(0, 4) || 'LOP';
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}-${rand}`;
  }
  function makeStudentCode(className, num, usedSet) {
    const prefix = normSlug(className).replace(/_/g, '').toUpperCase().slice(0, 5) || 'HS';
    let code = `${prefix}-${String(num).padStart(2, '0')}`;
    if (usedSet && usedSet.has(code)) {
      code = `${prefix}-${String(num).padStart(2, '0')}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
    }
    return code;
  }
  function generateStudentCodesList(className, count) {
    const n = Math.min(60, Math.max(1, Number(count) || 30));
    const list = [];
    for (let i = 1; i <= n; i++) {
      list.push(makeStudentCode(className, i, null));
    }
    return list;
  }

  // ---------- TOPIC CONTROLS & CUSTOM SITUATIONS ----------
  function getTopicControls() {
    const c = readJson(TOPIC_CONTROLS_KEY, {});
    return c && typeof c === 'object' ? c : {};
  }
  function saveTopicControls(obj) {
    writeJson(TOPIC_CONTROLS_KEY, obj);
  }
  function getCustomSituations() {
    const raw = readJson(CUSTOM_SITS_KEY, { edits: {}, added: [] });
    return {
      edits: raw && typeof raw.edits === 'object' && raw.edits ? raw.edits : {},
      added: Array.isArray(raw && raw.added) ? raw.added : []
    };
  }
  function saveCustomSituations(obj) {
    writeJson(CUSTOM_SITS_KEY, obj);
  }
  function getUnifiedQuestionPool() {
    if (window.state && Array.isArray(window.state.questions) && window.state.questions.length) {
      return window.state.questions;
    }
    return Array.isArray(window.FALLBACK_QUESTIONS) ? window.FALLBACK_QUESTIONS : [];
  }
  function mapQuestionToSituation(q, idx) {
    const diff = String(q.difficulty || 'Biết');
    const pts = diff === 'Vận dụng' ? 25 : diff === 'Hiểu' ? 15 : 10;
    const rawText = String(q.question_text || q.prompt || '').trim();
    const shortTitle = rawText.length > 72 ? rawText.slice(0, 72) + '…' : rawText;
    return {
      id: `q-${q.id ?? idx + 1}`,
      region: q.topic_slug || 'password',
      level: q.school_level || 'thcs',
      difficulty: diff,
      points: pts,
      title: `[${diff}] ${shortTitle}`,
      prompt: rawText,
      options: [q.option_a || '', q.option_b || '', q.option_c || '', q.option_d || ''].filter(Boolean),
      answerIndex: Number(q.correct_index ?? 0),
      explanation: q.explanation || '',
      hint: q.hint || ''
    };
  }
  function getAllSituationsFor(level, topicSlug) {
    const ov = getCustomSituations();
    const topicsToRead = topicSlug && topicSlug !== 'ALL' ? [topicSlug] : TOPICS.map(t => t.slug);
    const pool = getUnifiedQuestionPool();
    const out = [];
    topicsToRead.forEach(slug => {
      const base = pool
        .filter(q => q && q.topic_slug === slug && (!level || !q.school_level || q.school_level === level))
        .map((q, idx) => mapQuestionToSituation(q, idx));
      base.forEach(sit => {
        const edited = ov.edits[sit.id];
        out.push(Object.assign({}, sit, edited || {}, { region: slug, level, _isEdited: Boolean(edited), _isCustom: false }));
      });
      ov.added.forEach(a => {
        if (a && a.region === slug && (!a.level || a.level === level)) {
          out.push(Object.assign({}, a, { _isCustom: true, _isEdited: false }));
        }
      });
    });
    return out;
  }
  function buildSituationTitleMap() {
    const map = {};
    const pool = getUnifiedQuestionPool();
    const byTopic = {};
    pool.forEach((q, idx) => {
      if (!q) return;
      const slug = q.topic_slug || 'password';
      byTopic[slug] = (byTopic[slug] || 0) + 1;
      const sit = mapQuestionToSituation(q, idx);
      map[sit.id] = `${getTopicMeta(slug).short}·C${byTopic[slug]}: ${sit.title}`;
      if (q.id != null) map[String(q.id)] = map[sit.id];
    });
    const ov = getCustomSituations();
    Object.entries(ov.edits).forEach(([id, ed]) => {
      if (ed && ed.title) map[id] = ed.title;
    });
    ov.added.forEach(a => { if (a && a.id) map[a.id] = a.title || a.id; });
    return map;
  }

  // ---------- STUDENT DATA AGGREGATION (REAL DATA ONLY) ----------
  function collectStudentRows() {
    const results = getRealResults();
    const sitTitleMap = buildSituationTitleMap();
    const wrongAgg = {};
    const rows = [];

    // Also pull direct arcade localStorage entries if any
    const localArcadeByKey = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith('dca_arcade_results_')) continue;
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const sKey = k.replace('dca_arcade_results_', '');
        localArcadeByKey[sKey] = parsed && typeof parsed === 'object' ? parsed : {};
      }
    } catch (_) {}

    results.forEach(r => {
      const cSlug = normSlug(r.class_name || 'noclass');
      const nSlug = normSlug(r.nickname || 'guest');
      const sKey = `${cSlug}__${nSlug}`;
      const arc = Object.assign({}, localArcadeByKey[sKey] || {}, r.arcade_details || {});
      const scores = {};
      let completedCount = 0;
      let totalScore = 0;
      let hints = 0;
      let retries = 0;
      let playTime = 0;
      let lastTs = 0;
      const wrongDetail = {};

      TOPICS.forEach(t => {
        const rec = arc[t.slug];
        const sc = Number(rec?.bestScore ?? r.scores?.[t.slug] ?? 0);
        scores[t.slug] = sc;
        totalScore += sc;
        if (rec?.completed || sc >= 40) completedCount += 1;
        hints += Number(rec?.hintsUsed || 0);
        retries += Number(rec?.retries || 0);
        playTime += Number(rec?.playTime || 0);
        const ts = rec?.updatedAt ? new Date(rec.updatedAt).getTime() : 0;
        if (ts > lastTs) lastTs = ts;
        if (rec?.wrongBySituation && typeof rec.wrongBySituation === 'object') {
          Object.entries(rec.wrongBySituation).forEach(([sitId, cnt]) => {
            const c = Number(cnt) || 0;
            if (c > 0) {
              wrongDetail[sitId] = (wrongDetail[sitId] || 0) + c;
              wrongAgg[sitId] = (wrongAgg[sitId] || 0) + c;
            }
          });
        }
      });

      const rTime = r.updated_at || r.last_played ? new Date(r.updated_at || r.last_played).getTime() : 0;
      if (rTime > lastTs) lastTs = rTime;
      if (!totalScore && Number(r.arcade_total)) totalScore = Number(r.arcade_total);

      rows.push({
        key: sKey,
        nickname: r.nickname,
        avatar: r.avatar || '🦊',
        className: r.class_name || 'Chưa phân lớp',
        schoolLevel: r.school_level || '',
        scores,
        totalScore,
        completedCount,
        hints,
        retries,
        playTime,
        lastTs,
        lastPlayedLabel: lastTs ? new Date(lastTs).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—',
        wrongDetail,
        arcDetails: arc,
        xp: Number(r.xp || 0),
        accuracyPct: Math.round(Number(r.accuracy_pct ?? r.accuracy ?? 0))
      });
    });

    const topWrong = Object.entries(wrongAgg)
      .map(([id, count]) => ({ id, label: sitTitleMap[id] || id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return { rows, topWrong, sitTitleMap };
  }

  function filterRowsByClass(rows, clsName) {
    if (!clsName || clsName === 'ALL') return rows;
    const t = String(clsName).toLowerCase();
    return rows.filter(r => String(r.className || '').toLowerCase() === t);
  }

  // ---------- CSV EXPORT (UTF-8 BOM for Excel) ----------
  function exportResultsCsv(rows, classFilterLabel) {
    const headers = [
      'Mã học sinh / Biệt danh', 'Lớp', 'Cấp học', 'Tiến độ (chủ đề)',
      'V1 Mật khẩu (/65)', 'V2 Lừa đảo (/65)', 'V3 Dữ liệu (/65)', 'V4 Ứng xử (/65)', 'V5 Bản quyền (/65)',
      'Tổng điểm (/325)', 'Gợi ý (lần)', 'Thử lại (lần)', 'Thời gian chơi (s)', 'Lần chơi gần nhất'
    ];
    const dataRows = rows.map(r => [
      r.nickname, r.className, LEVELS[r.schoolLevel] || r.schoolLevel || '', `${r.completedCount}/5`,
      r.scores.password || 0, r.scores.scam || 0, r.scores.privacy || 0, r.scores.netiquette || 0, r.scores.copyright || 0,
      r.totalScore, r.hints, r.retries, r.playTime, r.lastPlayedLabel
    ]);
    const csv = '\uFEFF' + [headers, ...dataRows]
      .map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    const suffix = classFilterLabel && classFilterLabel !== 'ALL' ? `_${normSlug(classFilterLabel)}` : '_tat_ca_lop';
    a.href = URL.createObjectURL(blob);
    a.download = `ket_qua_tinh_tao_online${suffix}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    logAudit('Xuất CSV kết quả', `${dataRows.length} học sinh`);
    toast(`Đã xuất file CSV (${dataRows.length} học sinh) — mở trực tiếp bằng Excel!`);
  }

  // ---------- LESSON PLANS STORAGE (IndexedDB + localStorage metadata) ----------
  function getLessonPlans() {
    const list = readJson(LESSON_PLANS_KEY, []);
    return Array.isArray(list) ? list : [];
  }
  function saveLessonPlans(list) { writeJson(LESSON_PLANS_KEY, list); }

  function openLpDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('IndexedDB không khả dụng')); return; }
      const req = indexedDB.open(LP_IDB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(LP_IDB_STORE)) db.createObjectStore(LP_IDB_STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Không mở được kho lưu trữ'));
    });
  }
  async function idbPutFile(id, file) {
    const db = await openLpDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(LP_IDB_STORE, 'readwrite');
      tx.objectStore(LP_IDB_STORE).put({ id, blob: file, name: file.name, type: file.type, size: file.size });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Lỗi lưu tệp'));
    });
  }
  async function idbGetFile(id) {
    const db = await openLpDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(LP_IDB_STORE, 'readonly');
      const req = tx.objectStore(LP_IDB_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('Lỗi đọc tệp'));
    });
  }
  async function idbDeleteFile(id) {
    try {
      const db = await openLpDb();
      return await new Promise(resolve => {
        const tx = db.transaction(LP_IDB_STORE, 'readwrite');
        tx.objectStore(LP_IDB_STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (_) { return false; }
  }
  function formatFileSize(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '—';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }
  function getFileExtBadge(fileName, sourceType) {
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
    // Direct video URL
    if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(u)) {
      return { kind: 'video', url: u };
    }
    // YouTube watch / short / embed / youtu.be
    let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (m) return { kind: 'iframe', label: 'YouTube', url: `https://www.youtube.com/embed/${m[1]}?rel=0` };
    // Vimeo
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { kind: 'iframe', label: 'Vimeo', url: `https://player.vimeo.com/video/${m[1]}` };
    // Google Drive file
    m = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (m) return { kind: 'iframe', label: 'Google Drive', url: `https://drive.google.com/file/d/${m[1]}/preview` };
    // Google Docs / Sheets / Slides
    m = u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
    if (m) return { kind: 'iframe', label: 'Google Workspace', url: `https://docs.google.com/${m[1]}/d/${m[2]}/preview` };
    // Canva
    if (/canva\.com\/design\//i.test(u)) {
      const embedUrl = u.includes('?embed') ? u : (u.split('?')[0].replace(/\/(edit|view)$/, '/view') + '?embed');
      return { kind: 'iframe', label: 'Canva', url: embedUrl };
    }
    return { kind: 'iframe', label: 'Trang web', url: u };
  }

  async function extractPptxSlides(arrayBuffer) {
    // Lightweight ZIP + slide XML reader using native DecompressionStream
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
        if (compMethod === 0) {
          xml = decoder.decode(chunk);
        } else if (compMethod === 8 && typeof DecompressionStream !== 'undefined') {
          try {
            const ds = new DecompressionStream('deflate-raw');
            const stream = new Blob([chunk]).stream().pipeThrough(ds);
            xml = await new Response(stream).text();
          } catch (_) {}
        }
        if (xml) {
          const texts = [...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map(m => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()).filter(Boolean);
          slides.push({ num, texts });
        }
      }
      offset = dataEnd;
      if (compSize === 0) break;
    }
    return slides.sort((a, b) => a.num - b.num);
  }

  // =========================================================================
  // RENDER: 1. TỔNG QUAN LỚP
  // =========================================================================

  function tpAsset(fileName) {
    if (window.__TP_ASSETS__ && window.__TP_ASSETS__[fileName]) return window.__TP_ASSETS__[fileName];
    return `assets/${fileName}`;
  }
  const TOPIC_3D_ART = {
    password: 'topic-password-3d.jpg',
    scam: 'topic-scam-3d.jpg',
    privacy: 'topic-privacy-3d.jpg',
    netiquette: 'topic-netiquette-3d.jpg',
    copyright: 'topic-copyright-3d.jpg'
  };
  function renderTeacherAvatar3D(sizePx) {
    let av = 'tc-01';
    try { av = localStorage.getItem('dca_teacher_avatar') || 'tc-01'; } catch (_) {}
    if (typeof window.renderAvatarHtml === 'function') {
      return window.renderAvatarHtml(av, sizePx);
    }
    return `<span style="font-size:${Math.round(sizePx * 0.55)}px">👩‍🏫</span>`;
  }
  function renderStudentAvatar3D(av, sizePx) {
    if (typeof window.renderAvatarHtml === 'function') {
      return window.renderAvatarHtml(av || 'stu-01', sizePx);
    }
    return `<span>${esc(av || '🧑‍🎓')}</span>`;
  }

  function renderOverview(data) {
    const classes = getClasses();
    const scopedRows = filterRowsByClass(data.rows, selectedClassFilter);
    const participated = scopedRows.length;
    const completedAll = scopedRows.filter(r => r.completedCount >= 5).length;
    const completionPct = participated ? Math.round((completedAll / participated) * 100) : null;
    const avgTotal = participated ? Math.round(scopedRows.reduce((s, r) => s + r.totalScore, 0) / participated) : null;
    const lessonCount = getLessonPlans().length;

    const wrongAgg = {};
    scopedRows.forEach(r => {
      Object.entries(r.wrongDetail || {}).forEach(([sitId, cnt]) => {
        wrongAgg[sitId] = (wrongAgg[sitId] || 0) + (Number(cnt) || 0);
      });
    });
    const topWrong = Object.entries(wrongAgg)
      .map(([id, count]) => ({ id, label: data.sitTitleMap[id] || id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const kpiCard = (imgFile, badgeIcon, label, val, sub, cardBg, accentBar, valCls, goSec) => `
      <div ${goSec ? `data-tp-sec="${goSec}" role="button" tabindex="0"` : ''} class="tp-kpi-card ${cardBg} p-4 sm:p-5 ${goSec ? 'cursor-pointer' : ''} flex flex-col justify-between gap-3.5">
        <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accentBar}"></div>
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1.5 min-w-0">
            <span class="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[10.5px] font-extrabold text-slate-600 shadow-2xs">${badgeIcon} ${label}</span>
            <div class="text-3xl sm:text-[34px] font-black tracking-tight ${valCls} tabular-nums leading-none pt-1">${val}</div>
          </div>
          <img src="${tpAsset(imgFile)}" alt="${esc(label)}" class="tp-kpi-thumb shrink-0" />
        </div>
        <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500 border-t border-slate-900/5 pt-2.5">
          <span class="truncate">${sub}</span>
          ${goSec ? '<span class="shrink-0 text-[#1769E8] font-black">→</span>' : ''}
        </div>
      </div>`;

    const topicPalette = [
      { bar: 'from-[#123A83] to-[#1769E8]', text: 'text-[#123A83]', tag: 'Mật khẩu & Xác thực' },
      { bar: 'from-[#1769E8] to-[#8055DB]', text: 'text-[#1769E8]', tag: 'Chống lừa đảo' },
      { bar: 'from-[#8055DB] to-[#A855F7]', text: 'text-[#8055DB]', tag: 'Dữ liệu cá nhân' },
      { bar: 'from-[#18B98B] to-[#0EA5E9]', text: 'text-[#0F766E]', tag: 'Ứng xử trên mạng' },
      { bar: 'from-[#FFB83F] to-[#F97316]', text: 'text-[#B45309]', tag: 'Bản quyền số' },
    ];

    const topicRows = TOPICS.map((t, ti) => {
      const avg = participated ? Math.round(scopedRows.reduce((s, r) => s + (r.scores[t.slug] || 0), 0) / participated) : null;
      const pct = avg === null ? 0 : Math.min(100, Math.round((avg / 65) * 100));
      const isLow = avg !== null && avg < 35;
      const pal = topicPalette[ti % topicPalette.length];
      const barCls = isLow ? 'from-rose-500 to-red-600' : pal.bar;
      const art = TOPIC_3D_ART[t.slug] || 'topic-password-3d.jpg';
      return `<div class="tp-topic-row p-3 flex items-center gap-3">
        <img src="${tpAsset(art)}" alt="${esc(t.label)}" class="h-11 w-11 shrink-0 rounded-xl object-cover shadow-xs ring-1 ring-slate-200" />
        <div class="min-w-0 flex-1 space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-extrabold text-slate-900 truncate">${t.icon} ${pal.tag} <span class="hidden sm:inline text-[10px] font-semibold text-slate-400">· ${esc(t.label)}</span></span>
            <span class="shrink-0 font-black tabular-nums ${avg === null ? 'text-slate-400 font-semibold' : isLow ? 'text-rose-600' : pal.text}">${avg === null ? '— / 65đ' : `${avg}/65đ (${pct}%)`}</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/75">
            <div class="h-full rounded-full bg-gradient-to-r ${barCls} transition-all duration-500" style="width:${pct}%"></div>
          </div>
        </div>
      </div>`;
    }).join('');

    return `<div class="space-y-6">
      <!-- 1. GRAND 3D TEACHER WELCOME BANNER -->
      <div class="tp-welcome-hero p-6 sm:p-8 lg:p-9">
        <img src="${tpAsset('tp-welcome-banner-3d.jpg')}" alt="Giáo viên 3D chào mừng đến với Cổng Giáo viên Tỉnh Táo Online" class="tp-hero-art" />
        <div class="tp-hero-scrim"></div>
        <div class="relative z-10 max-w-xl space-y-3.5 text-white">
          <div class="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-blue-50">
            ✨ CỔNG GIÁO VIÊN · TỈNH TÁO ONLINE
          </div>
          <h2 class="text-2xl sm:text-3xl font-black tracking-[-0.01em] leading-[1.3] sm:leading-[1.3] text-white" style="line-height: 1.3;">Chào mừng thầy/cô quay trở lại!</h2>
          <p class="text-xs sm:text-sm font-medium leading-relaxed text-blue-50/95">
            Cùng Tỉnh Táo Online lan tỏa kiến thức số vì một thế hệ học sinh thông minh, an toàn!
          </p>
          <div class="flex flex-wrap items-center gap-2.5 pt-1">
            <div class="inline-flex items-center gap-2 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 px-4 py-2">
              <span class="text-lg">🏫</span>
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-blue-100">Lớp đang quản lý</div>
                <div class="text-sm font-black text-white leading-tight">${classes.length} lớp học · ${data.rows.length} học sinh</div>
              </div>
            </div>
            <button type="button" data-tp-sec="classes" class="rounded-2xl bg-[#FFB83F] hover:bg-[#f5aa28] px-4 py-2.5 text-xs font-black text-[#123A83] shadow-lg shadow-amber-500/25 transition active:scale-95">
              + Tạo lớp & Phát mã HS
            </button>
          </div>
        </div>
      </div>

      <!-- Unified Class Scope Bar -->
      <div class="tp-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div class="flex items-center gap-2.5 text-xs">
          <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-base">🎯</span>
          <span class="font-semibold text-slate-500">Phạm vi thống kê: <strong class="text-[#123A83]">${selectedClassFilter === 'ALL' ? 'Tất cả các lớp' : `Lớp ${esc(selectedClassFilter)}`}</strong></span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select id="tp-ov-class-filter" class="rounded-xl border border-blue-200 bg-[#F5F7FF] px-3.5 py-2 text-xs font-extrabold text-[#123A83] outline-none transition focus:border-[#1769E8] focus:bg-white">
            <option value="ALL" ${selectedClassFilter === 'ALL' ? 'selected' : ''}>Tất cả các lớp (${data.rows.length} HS)</option>
            ${classes.map(c => `<option value="${esc(c.class_name)}" ${selectedClassFilter === c.class_name ? 'selected' : ''}>Lớp ${esc(c.class_name)}</option>`).join('')}
          </select>
          <button type="button" data-tp-sec="classes" class="rounded-xl bg-gradient-to-r from-[#123A83] to-[#1769E8] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95">+ Quản lý lớp</button>
        </div>
      </div>

      <!-- 2. FOUR 3D KPI STAT CARDS -->
      <div class="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        ${kpiCard('tp-kpi-students-3d.jpg', '🧑‍🎓', 'Học sinh tham gia', participated, selectedClassFilter === 'ALL' ? `Trên ${classes.length} lớp đang quản lý` : `Lớp ${selectedClassFilter}`, 'bg-gradient-to-br from-white via-white to-[#EFF6FF]', 'from-[#123A83] to-[#1769E8]', 'text-[#123A83]', 'results')}
        ${kpiCard('tp-kpi-trophy-3d.jpg', '🏆', 'Hoàn thành (5/5)', completionPct === null ? '—' : `${completionPct}%`, `${completedAll}/${participated} em xong 5 chủ đề`, 'bg-gradient-to-br from-white via-white to-[#ECFDF5]', 'from-[#18B98B] to-teal-500', 'text-[#0F766E]', 'results')}
        ${kpiCard('stat-xp-3d.jpg', '⭐', 'Điểm trung bình', avgTotal === null ? '—' : `${avgTotal}`, 'Thang 325 điểm / 5 chủ đề', 'bg-gradient-to-br from-white via-white to-[#FFFBEB]', 'from-[#FFB83F] to-orange-500', 'text-[#B45309]', 'results')}
        ${kpiCard('tp-kpi-books-3d.jpg', '📚', 'Tài liệu dạy học', lessonCount, 'Giáo án · Phiếu HT · Rubric', 'bg-gradient-to-br from-white via-white to-[#F5F3FF]', 'from-[#8055DB] to-indigo-600', 'text-[#6D28D9]', 'lessonplans')}
      </div>

      <!-- 3. 2-COLUMN ANALYTICS GRID -->
      <div class="grid gap-5 lg:grid-cols-12 items-start">
        <div class="lg:col-span-7 tp-panel overflow-hidden p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div class="flex items-center gap-3.5">
              <img src="${tpAsset('tp-target-radar-3d.jpg')}" alt="Minh họa 3D kính lúp mục tiêu và robot an toàn mạng" class="tp-float-soft h-16 w-16 shrink-0 rounded-2xl object-cover shadow-md ring-2 ring-blue-100" />
              <div>
                <div class="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700">🎯 TRỌNG TÂM CẦN CHỮA BÀI</div>
                <h3 class="mt-1 text-base font-black text-[#123A83]">Tình huống bị sai nhiều nhất</h3>
                <p class="text-[11px] font-medium text-slate-500">Phân tích trực tiếp từ lượt trả lời thực tế của học sinh trên lớp.</p>
              </div>
            </div>
            <button type="button" data-tp-sec="activities" class="rounded-xl border border-blue-200 bg-[#F5F7FF] hover:bg-blue-100 px-3.5 py-2 text-xs font-extrabold text-[#1769E8] transition">Xem đáp án →</button>
          </div>

          ${topWrong.length ? `
            <div class="grid gap-2.5 sm:grid-cols-2">
              ${topWrong.map((w, i) => `
                <div class="flex items-center justify-between gap-2 rounded-2xl border border-rose-100 bg-rose-50/40 px-3.5 py-2.5 text-xs transition hover:border-rose-300 hover:bg-white">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-[11px] font-black text-white shadow-2xs">${i + 1}</span>
                    <span class="truncate font-bold text-slate-800">${esc(w.label)}</span>
                  </div>
                  <span class="shrink-0 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white tabular-nums">${w.count} sai</span>
                </div>`).join('')}
            </div>
          ` : `
            <div class="rounded-2xl border border-dashed border-blue-200 bg-gradient-to-br from-[#F5F7FF] via-white to-indigo-50/40 px-5 py-7 text-center space-y-3.5">
              <img src="${tpAsset('tp-target-radar-3d.jpg')}" alt="Chưa có dữ liệu trả lời sai" class="mx-auto h-24 w-24 rounded-3xl object-cover shadow-md ring-4 ring-white" />
              <div class="space-y-1">
                <div class="text-sm font-black text-[#123A83]">Chưa có lượt trả lời sai nào được ghi nhận</div>
                <p class="mx-auto max-w-md text-xs text-slate-500">Khi học sinh bắt đầu chơi theo mã lớp, hệ thống sẽ tự động xếp hạng các tình huống hay sai nhất để thầy/cô kịp thời chữa bài.</p>
              </div>
              <div class="flex flex-wrap justify-center gap-2.5 pt-1">
                <button type="button" data-tp-sec="classes" class="rounded-2xl bg-gradient-to-r from-[#123A83] to-[#1769E8] px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:opacity-95">🏫 Tạo lớp & phát mã HS</button>
                <button type="button" data-tp-sec="activities" class="rounded-2xl border border-blue-200 bg-white px-4 py-2.5 text-xs font-extrabold text-[#123A83] transition hover:bg-blue-50">📋 Xem trước 60 tình huống</button>
              </div>
            </div>
          `}
        </div>

        <div class="lg:col-span-5 tp-panel p-5 sm:p-6 space-y-4">
          <div class="flex items-center gap-3 pb-3 border-b border-slate-100">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1769E8] to-[#8055DB] text-xl text-white shadow-md">📈</span>
            <div>
              <h3 class="text-base font-black text-[#123A83]">Điểm trung bình từng chủ đề</h3>
              <p class="text-[11px] font-medium text-slate-500">5 chủ đề Công dân số · Thang 65đ (dưới 35đ cảnh báo ôn tập).</p>
            </div>
          </div>
          <div class="space-y-2.5">${topicRows}</div>
        </div>
      </div>

      <!-- 4. CHATBOT TÁO BOT 3D CONSULTATION REQUESTS MANAGER -->
      <div id="tp-chatbot-requests-slot"></div>
    </div>`;
  }

  function renderClasses(data) {
    const classes = getClasses();
    return `<div class="space-y-6">
      <form id="tp-create-class-form" class="tp-panel p-5 sm:p-6 space-y-4 bg-gradient-to-br from-white via-white to-[#F5F7FF]">
        <div class="flex flex-wrap items-center gap-3.5">
          <img src="${tpAsset('tp-classroom-3d.jpg')}" alt="Minh họa lớp học 3D" class="h-14 w-24 rounded-2xl object-cover shadow-sm ring-2 ring-blue-100 shrink-0" />
          <div>
            <h3 class="text-base font-black text-[#123A83]">➕ Tạo lớp mới & sinh mã học sinh ẩn danh</h3>
            <p class="text-xs text-slate-500">Hệ thống chỉ lưu <strong>mã học sinh ẩn danh</strong>. Giáo viên giữ bảng đối chiếu mã với tên thật ở ngoài hệ thống.</p>
          </div>
        </div>
        <div class="grid gap-3 sm:grid-cols-12 items-end">
          <div class="sm:col-span-4 space-y-1">
            <label class="block text-[11px] font-extrabold text-slate-600">Tên lớp <span class="text-rose-500">*</span></label>
            <input id="tp-new-cls-name" required type="text" placeholder="VD: 8A1, 5B, 10A2..." class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold outline-none focus:border-[#1769E8]" />
          </div>
          <div class="sm:col-span-3 space-y-1">
            <label class="block text-[11px] font-extrabold text-slate-600">Cấp học</label>
            <select id="tp-new-cls-level" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold outline-none focus:border-[#1769E8]">
              <option value="tieuhoc">Tiểu học</option>
              <option value="thcs" selected>THCS</option>
              <option value="thpt">THPT</option>
            </select>
          </div>
          <div class="sm:col-span-2 space-y-1">
            <label class="block text-[11px] font-extrabold text-slate-600">Số mã HS</label>
            <input id="tp-new-cls-count" type="number" min="1" max="60" value="30" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold outline-none focus:border-[#1769E8]" />
          </div>
          <div class="sm:col-span-3">
            <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-[#123A83] to-[#1769E8] hover:opacity-95 px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition">Tạo lớp & Sinh mã</button>
          </div>
        </div>
      </form>

      ${classes.length ? `
        <div class="grid gap-5 md:grid-cols-2">
          ${classes.map((c, idx) => {
            const stuCodes = Array.isArray(c.student_codes) ? c.student_codes : [];
            const stuResults = filterRowsByClass(data.rows, c.class_name);
            const isExpanded = clsExpandCodesIdx === idx;
            const isDelConfirm = clsConfirmDeleteIdx === idx;
            return `<div class="tp-class-card flex flex-col">
              <div class="relative h-32 w-full overflow-hidden bg-[#123A83]">
                <img src="${tpAsset('tp-classroom-3d.jpg')}" alt="Lớp ${esc(c.class_name)}" class="h-full w-full object-cover opacity-90" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#123A83]/90 via-[#123A83]/35 to-transparent"></div>
                <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span class="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-black text-[#123A83] shadow-xs">${esc(LEVELS[c.school_level] || c.school_level || 'THCS')}</span>
                  <span class="rounded-full bg-[#FFB83F] px-2.5 py-0.5 text-[10px] font-black text-[#123A83] font-mono shadow-xs">Mã lớp: ${esc(c.invite_code)}</span>
                </div>
                <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div class="text-xl font-black tracking-tight">Lớp ${esc(c.class_name)}</div>
                  <div class="text-[11px] font-bold text-blue-100">${stuCodes.length} mã HS · ${stuResults.length} đã chơi</div>
                </div>
              </div>

              <div class="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span class="rounded-full px-2.5 py-0.5 font-extrabold ${(Array.isArray(c.custom_questions) && c.custom_questions.length) ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">
                    ${(Array.isArray(c.custom_questions) && c.custom_questions.length) ? `Bộ câu hỏi riêng của lớp: ${c.custom_questions.length} câu` : 'Đang dùng bộ câu hỏi chuẩn theo cấp học'}
                  </span>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" data-tp-class-qr="${idx}" class="rounded-xl bg-gradient-to-r from-[#123A83] to-[#1769E8] hover:opacity-95 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition">Mã QR vào lớp</button>
                  <button type="button" data-tp-class-qs="${idx}" class="rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 text-[11px] font-extrabold text-indigo-800 transition">Đẩy câu hỏi (CSV/Excel/Word)</button>
                  <button type="button" data-tp-toggle-codes="${idx}" class="rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-[11px] font-extrabold text-[#1769E8] transition">${isExpanded ? 'Ẩn mã HS' : `Xem mã HS (${stuCodes.length})`}</button>
                  <button type="button" data-tp-print-codes="${idx}" class="rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 transition">In danh sách mã</button>
                  <button type="button" data-tp-regen-cls="${idx}" class="rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-[11px] font-bold text-amber-800 transition">Cấp lại mã</button>
                  ${isDelConfirm
                    ? `<button type="button" data-tp-del-cls-ok="${idx}" class="rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-[11px] font-extrabold text-white">Xác nhận xóa</button>
                       <button type="button" data-tp-del-cls-cancel="1" class="rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600">Hủy</button>`
                    : `<button type="button" data-tp-del-cls="${idx}" class="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition">Xóa lớp</button>`
                  }
                </div>

                ${isExpanded ? `
                  <div class="border-t border-slate-100 pt-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="text-[11px] font-bold text-slate-600">Danh sách mã học sinh ẩn danh</span>
                      <button type="button" data-tp-add-code="${idx}" class="rounded-lg bg-[#F5F7FF] border border-blue-200 hover:bg-blue-100 px-2.5 py-1 text-[11px] font-extrabold text-[#1769E8]">+ Thêm 1 mã</button>
                    </div>
                    <div class="grid gap-1.5 grid-cols-2 sm:grid-cols-3">
                      ${stuCodes.map((code, ci) => `
                        <div class="flex items-center justify-between gap-1 rounded-xl border border-slate-200 bg-[#F5F7FF] px-2.5 py-1.5">
                          <span class="font-mono text-xs font-black text-[#123A83]">${esc(code)}</span>
                          <div class="flex items-center gap-0.5 shrink-0">
                            <button type="button" title="Cấp lại mã này" data-tp-regen-code="${idx}:${ci}" class="rounded px-1 text-[10px] text-amber-700 hover:bg-amber-100">↻</button>
                            <button type="button" title="Xóa mã này" data-tp-del-code="${idx}:${ci}" class="rounded px-1 text-[10px] text-rose-600 hover:bg-rose-100">✕</button>
                          </div>
                        </div>`).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      ` : `
        <div class="tp-panel border-dashed border-2 border-blue-200 bg-[#F5F7FF] p-8 text-center space-y-3">
          <img src="${tpAsset('tp-classroom-3d.jpg')}" alt="Chưa có lớp học" class="mx-auto h-32 w-56 rounded-2xl object-cover shadow-md ring-4 ring-white" />
          <div class="text-base font-black text-[#123A83]">Chưa có lớp học nào được tạo</div>
          <div class="text-xs text-slate-500">Nhập tên lớp ở khung phía trên để sinh mã lớp và danh sách mã học sinh in phát ngay!</div>
        </div>
      `}
    </div>`;
  }

  function openClassQrModal(cls) {
    document.getElementById('tp-class-qr-modal')?.remove();
    const origin = (window.location.origin && window.location.origin.startsWith('http')) ? window.location.origin : 'https://tinhtaoonline.onrender.com';
    const qCount = Array.isArray(cls.custom_questions) && cls.custom_questions.length ? cls.custom_questions.length : (Number(cls.question_count) || 20);
    const joinUrl = `${origin}/?room=${encodeURIComponent(cls.invite_code)}&lvl=${encodeURIComponent(cls.school_level || 'thcs')}&q=${encodeURIComponent(qCount)}`;

    const modal = document.createElement('div');
    modal.id = 'tp-class-qr-modal';
    modal.className = 'fixed inset-0 z-[196] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <div class="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden text-center">
        <div class="bg-gradient-to-r from-[#123A83] via-[#1769E8] to-[#4f46e5] px-6 py-4 text-white flex items-center justify-between">
          <div class="text-left">
            <div class="text-[11px] font-bold uppercase tracking-wider text-blue-100">Quét mã QR vào lớp làm bài</div>
            <h3 class="text-lg font-black">Lớp ${esc(cls.class_name)} (${esc(LEVELS[cls.school_level] || 'THCS')})</h3>
          </div>
          <button type="button" id="tp-qr-close" class="rounded-full bg-white/20 hover:bg-white/30 px-2.5 py-1 text-xs font-extrabold">✕</button>
        </div>
        <div class="p-6 space-y-4">
          <div class="space-y-1">
            <div class="text-xs font-bold text-slate-500">MÃ VÀO LỚP</div>
            <div class="font-mono text-3xl font-black tracking-widest text-[#123A83]">${esc(cls.invite_code)}</div>
            <div class="text-[11px] font-semibold text-emerald-700">
              ${Array.isArray(cls.custom_questions) && cls.custom_questions.length
                ? `Học sinh quét QR sẽ trả lời ngay bộ ${qCount} câu hỏi giáo viên đã đẩy lên!`
                : `Học sinh quét QR sẽ chọn mã lớp và trả lời đủ ${qCount} câu hỏi (5 chủ đề).`}
            </div>
          </div>
          <!-- Lucian UX/UI #478 Animated QR Card -->
          <div id="tp-qr-u478-host" class="py-1"></div>
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" id="tp-qr-print" class="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-extrabold text-slate-700">In / Chiếu mã QR</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);

    const qrHost = modal.querySelector('#tp-qr-u478-host');
    const rendered = (qrHost && typeof window.renderLucian478Qr === 'function')
      ? window.renderLucian478Qr(qrHost, joinUrl, { copyText: 'Sao chép link vào lớp', copiedText: 'Đã sao chép' })
      : null;

    const close = () => modal.remove();
    modal.querySelector('#tp-qr-close')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#tp-qr-print')?.addEventListener('click', () => {
      const svgEl = qrHost?.querySelector('.u478-q svg');
      const svgStr = (rendered && rendered.svgMarkup) || (svgEl ? new XMLSerializer().serializeToString(svgEl) : '');
      const w = window.open('', '_blank', 'width=680,height=740');
      if (!w) return toast('Trình duyệt chặn cửa sổ in.', 'error');
      w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Mã QR Lớp ${esc(cls.class_name)}</title><style>body{font-family:Segoe UI,Arial,sans-serif;text-align:center;padding:36px;color:#0f172a}h1{font-size:28px;margin-bottom:6px}.code{font-family:monospace;font-size:44px;font-weight:900;letter-spacing:6px;color:#1d4ed8;margin:14px 0}.qrbox{border:8px solid #e0e7ff;border-radius:20px;margin:12px auto;width:320px;height:320px;padding:12px;box-sizing:border-box}.qrbox svg{width:100%;height:100%}.qrbox .m{fill:#16151B}.qrbox .f{fill:none;stroke:#16151B}.qrbox .e{fill:#6A57F2}</style></head><body><h1>QUÉT MÃ QR VÀO LỚP ${esc(cls.class_name)}</h1><div>Mã vào phòng:</div><div class="code">${esc(cls.invite_code)}</div><div class="qrbox">${svgStr}</div><p style="font-size:14px;color:#475569">${esc(joinUrl)}</p><script>window.onload=()=>window.print()</script></body></html>`);
      w.document.close();
    });
  }

  function parseQuestionsFromTextWord(rawText) {
    const blocks = String(rawText || '').replace(/\r/g, '').split(/(?=^(?:Câu|Cau)\s*\d+\s*[:.)])/gim).filter(b => b.trim());
    const out = [];
    blocks.forEach(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 3) return;
      const qLine = lines[0].replace(/^(?:Câu|Cau)\s*\d+\s*[:.)]\s*/i, '').trim();
      let a = '', b = '', c = '', d = '', ans = 'A', exp = '';
      lines.slice(1).forEach(line => {
        if (/^A\s*[:.)]/i.test(line)) a = line.replace(/^A\s*[:.)]\s*/i, '').trim();
        else if (/^B\s*[:.)]/i.test(line)) b = line.replace(/^B\s*[:.)]\s*/i, '').trim();
        else if (/^C\s*[:.)]/i.test(line)) c = line.replace(/^C\s*[:.)]\s*/i, '').trim();
        else if (/^D\s*[:.)]/i.test(line)) d = line.replace(/^D\s*[:.)]\s*/i, '').trim();
        else if (/^(?:Đáp án|Dap an|ĐA|Answer)\s*[:.)]/i.test(line)) {
          const m = line.match(/[ABCD]/i);
          if (m) ans = m[0].toUpperCase();
        } else if (/^(?:Giải thích|Giai thich)\s*[:.)]/i.test(line)) {
          exp = line.replace(/^(?:Giải thích|Giai thich)\s*[:.)]\s*/i, '').trim();
        }
      });
      if (qLine.length >= 3 && a && b) {
        out.push({
          question_text: qLine,
          option_a: a,
          option_b: b,
          option_c: c,
          option_d: d,
          correct_index: Math.max(0, ['A', 'B', 'C', 'D'].indexOf(ans)),
          explanation: exp || 'Đáp án đúng theo bộ câu hỏi giáo viên cung cấp.',
          topic_slug: 'password',
          difficulty: 'Hiểu'
        });
      }
    });
    return out;
  }

  function openClassQuestionsModal(cls, clsIdx) {
    document.getElementById('tp-class-qs-modal')?.remove();
    let parsedList = Array.isArray(cls.custom_questions) ? cls.custom_questions.slice() : [];

    const modal = document.createElement('div');
    modal.id = 'tp-class-qs-modal';
    modal.className = 'fixed inset-0 z-[196] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <div class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div class="bg-gradient-to-r from-[#123A83] to-[#1769E8] px-6 py-4 text-white flex items-center justify-between">
          <div>
            <div class="text-[11px] font-bold uppercase text-blue-100">Bộ câu hỏi riêng cho lớp · CSV / Excel / Word</div>
            <h3 class="text-lg font-black">Lớp ${esc(cls.class_name)} (Mã phòng: ${esc(cls.invite_code)})</h3>
          </div>
          <button type="button" id="tp-cqs-close" class="rounded-full bg-white/20 hover:bg-white/30 px-2.5 py-1 text-xs font-extrabold">✕</button>
        </div>
        <div class="p-5 overflow-y-auto space-y-4 text-xs">
          <div class="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-extrabold text-indigo-950">Đẩy file câu hỏi (.CSV, .XLSX, .XLS hoặc .DOCX)</div>
              <button type="button" id="tp-cqs-sample" class="rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3 py-1 text-[11px] font-extrabold text-indigo-700">Tải file mẫu CSV</button>
            </div>
            <p class="text-[11px] text-slate-600 leading-relaxed">
              • <strong>Excel / CSV:</strong> 7 cột <code>Câu hỏi | A | B | C | D | Đáp án (A/B/C/D) | Giải thích</code>.<br/>
              • <strong>Word (.docx):</strong> viết theo mẫu <code>Câu 1: ...</code> xuống dòng <code>A. ...</code> <code>B. ...</code> <code>C. ...</code> <code>D. ...</code> <code>Đáp án: A</code> <code>Giải thích: ...</code>.
            </p>
            <input id="tp-cqs-file" type="file" accept=".csv,.xlsx,.xls,.docx" class="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white" />
            <div id="tp-cqs-status" class="font-bold text-emerald-700"></div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div id="tp-cqs-count" class="font-black text-slate-800">Danh sách câu hỏi hiện có của lớp (${parsedList.length} câu)</div>
              <button type="button" id="tp-cqs-clear" class="rounded-lg bg-rose-50 hover:bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700">Xóa bộ đề riêng (dùng đề chuẩn)</button>
            </div>
            <div id="tp-cqs-list" class="max-h-60 overflow-y-auto space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3"></div>
          </div>

          <div class="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button type="button" id="tp-cqs-cancel" class="rounded-xl bg-slate-100 px-4 py-2 font-bold text-slate-700">Đóng</button>
            <button type="button" id="tp-cqs-save" class="rounded-xl bg-[#1769E8] hover:bg-blue-700 px-5 py-2 font-extrabold text-white shadow-sm">Lưu bộ câu hỏi cho lớp</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);

    const renderList = () => {
      const cntEl = modal.querySelector('#tp-cqs-count');
      const box = modal.querySelector('#tp-cqs-list');
      if (cntEl) cntEl.textContent = `Danh sách câu hỏi sẽ áp dụng khi học sinh quét QR vào lớp (${parsedList.length} câu)`;
      if (!box) return;
      if (!parsedList.length) {
        box.innerHTML = '<div class="py-6 text-center text-slate-400">Chưa có bộ câu hỏi riêng. Hãy tải file CSV / Excel / Word ở khung trên!</div>';
        return;
      }
      box.innerHTML = parsedList.map((q, i) => `
        <div class="rounded-xl border border-slate-200 bg-white p-3 space-y-1">
          <div class="font-extrabold text-slate-900">Câu ${i + 1}: ${esc(q.question_text)}</div>
          <div class="grid gap-1 sm:grid-cols-2 text-[11px] text-slate-600">
            <div class="${q.correct_index === 0 ? 'font-extrabold text-emerald-700' : ''}">A. ${esc(q.option_a)}</div>
            <div class="${q.correct_index === 1 ? 'font-extrabold text-emerald-700' : ''}">B. ${esc(q.option_b)}</div>
            ${q.option_c ? `<div class="${q.correct_index === 2 ? 'font-extrabold text-emerald-700' : ''}">C. ${esc(q.option_c)}</div>` : ''}
            ${q.option_d ? `<div class="${q.correct_index === 3 ? 'font-extrabold text-emerald-700' : ''}">D. ${esc(q.option_d)}</div>` : ''}
          </div>
        </div>`).join('');
    };
    renderList();

    const close = () => modal.remove();
    modal.querySelector('#tp-cqs-close')?.addEventListener('click', close);
    modal.querySelector('#tp-cqs-cancel')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    modal.querySelector('#tp-cqs-sample')?.addEventListener('click', () => {
      const csv = '\uFEFFCâu hỏi,A,B,C,D,Đáp án,Giải thích\n"Mật khẩu nào mạnh nhất?",123456,ngaysinh,AnToan@2026!,matkhau,C,"Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt."\n"Gặp tin nhắn báo trúng thưởng yêu cầu gửi mã OTP thì làm gì?",Gửi mã ngay,Không gửi và báo người lớn,Bấm link lạ thử xem,Chuyển tiếp cho bạn,B,"Tuyệt đối không chia sẻ mã OTP cho bất kỳ ai."';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `mau_cau_hoi_lop_${cls.class_name}.csv`;
      a.click();
    });

    modal.querySelector('#tp-cqs-file')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const st = modal.querySelector('#tp-cqs-status');
      const ext = f.name.split('.').pop().toLowerCase();
      let imported = [];
      try {
        if (ext === 'docx' && window.mammoth) {
          const res = await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
          imported = parseQuestionsFromTextWord(res.value || '');
        } else if (['xlsx', 'xls', 'csv'].includes(ext) && window.XLSX) {
          const wb = window.XLSX.read(await f.arrayBuffer(), { type: 'array' });
          const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i] || [];
            const qText = String(r[0] || '').trim();
            const a = String(r[1] || '').trim();
            const b = String(r[2] || '').trim();
            const c = String(r[3] || '').trim();
            const d = String(r[4] || '').trim();
            const ans = String(r[5] || 'A').trim().toUpperCase();
            if (qText.length >= 3 && a && b) {
              imported.push({
                question_text: qText,
                option_a: a,
                option_b: b,
                option_c: c,
                option_d: d,
                correct_index: Math.max(0, ['A', 'B', 'C', 'D'].indexOf(ans[0] || 'A')),
                explanation: String(r[6] || 'Đáp án đúng theo bộ câu hỏi giáo viên cung cấp.').trim(),
                topic_slug: 'password',
                difficulty: 'Hiểu'
              });
            }
          }
        }
      } catch (err) {
        if (st) st.textContent = 'Không đọc được tệp. Kiểm tra lại định dạng CSV / Excel / Word.';
        return;
      }
      if (!imported.length) {
        if (st) st.textContent = 'Không tìm thấy câu hỏi hợp lệ trong tệp. Bạn có thể tải File mẫu CSV để đối chiếu.';
        return;
      }
      parsedList = imported;
      if (st) st.textContent = `Đã đọc thành công ${imported.length} câu hỏi từ tệp ${f.name}! Nhấn "Lưu bộ câu hỏi cho lớp" bên dưới.`;
      renderList();
    });

    modal.querySelector('#tp-cqs-clear')?.addEventListener('click', () => {
      parsedList = [];
      renderList();
    });

    modal.querySelector('#tp-cqs-save')?.addEventListener('click', async () => {
      const list = getClasses();
      if (list[clsIdx]) {
        list[clsIdx].custom_questions = parsedList;
        list[clsIdx].question_count = parsedList.length || 10;
        writeJson(CLASSES_KEY, list);
      }
      if (hasLiveToken() && cls.id && !String(cls.id).startsWith('cls_')) {
        const resp = await apiFetch(`/api/classes/${cls.id}/questions`, {
          method: 'PUT',
          body: JSON.stringify({ questions: parsedList })
        });
        if (!resp.ok) {
          toast(resp.data?.error || 'Đã lưu cục bộ (chưa đồng bộ được máy chủ).', 'error');
        }
      }
      logAudit('Đẩy bộ câu hỏi cho lớp', `Lớp ${cls.class_name}: ${parsedList.length} câu`);
      close();
      renderPortal();
      toast(parsedList.length ? `Đã lưu ${parsedList.length} câu hỏi riêng cho Lớp ${cls.class_name}! Học sinh quét QR vào lớp sẽ trả lời ngay bộ câu hỏi này.` : `Đã chuyển Lớp ${cls.class_name} về bộ câu hỏi chuẩn.`);
    });
  }

  function printStudentCodes(cls) {
    const codes = Array.isArray(cls.student_codes) ? cls.student_codes : [];
    const win = window.open('', '_blank', 'width=860,height=700');
    if (!win) { toast('Trình duyệt đã chặn cửa sổ in. Hãy cho phép popup.', 'error'); return; }
    const cards = codes.map((code, i) => `
      <div style="border:1.5px dashed #64748b;border-radius:10px;padding:10px 12px;text-align:center;page-break-inside:avoid;">
        <div style="font-size:10px;color:#475569;font-weight:700;">TỈNH TÁO ONLINE · LỚP ${esc(cls.class_name)}</div>
        <div style="font-size:11px;color:#64748b;margin-top:2px;">STT ${i + 1} · Mã lớp: <strong>${esc(cls.invite_code)}</strong></div>
        <div style="font-family:monospace;font-size:18px;font-weight:900;color:#1e293b;margin:6px 0;">${esc(code)}</div>
        <div style="font-size:10px;color:#64748b;">Tên thật (GV ghi riêng): ...................</div>
      </div>`).join('');
    win.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Mã học sinh - Lớp ${esc(cls.class_name)}</title>
      <style>body{font-family:Segoe UI,Arial,sans-serif;padding:24px;color:#0f172a}h1{font-size:18px;margin:0 0 6px}p{font-size:12px;color:#475569;margin:0 0 16px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media print{button{display:none}}</style>
      </head><body>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div><h1>Danh sách mã học sinh — Lớp ${esc(cls.class_name)} (${esc(LEVELS[cls.school_level] || '')})</h1>
        <p>Mã lớp: <strong>${esc(cls.invite_code)}</strong> · Tổng: ${codes.length} mã · Lưu ý: Giáo viên giữ bảng đối chiếu mã với tên thật ở ngoài hệ thống.</p></div>
        <button onclick="window.print()" style="padding:8px 16px;border-radius:8px;border:0;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer;">In ngay</button>
      </div>
      <div class="grid">${cards}</div></body></html>`);
    win.document.close();
  }

  // =========================================================================
  // RENDER: 3. KẾT QUẢ TỪNG HỌC SINH
  // =========================================================================
  function renderResults(data) {
    const classes = getClasses();
    let rows = filterRowsByClass(data.rows, selectedClassFilter);
    if (resSearch.trim()) {
      const q = resSearch.trim().toLowerCase();
      rows = rows.filter(r => r.nickname.toLowerCase().includes(q) || r.className.toLowerCase().includes(q));
    }
    rows = rows.slice().sort((a, b) => {
      if (resSort === 'score_asc') return a.totalScore - b.totalScore;
      if (resSort === 'progress_desc') return b.completedCount - a.completedCount || b.totalScore - a.totalScore;
      if (resSort === 'code_asc') return a.nickname.localeCompare(b.nickname, 'vi');
      if (resSort === 'recent_desc') return b.lastTs - a.lastTs;
      return b.totalScore - a.totalScore;
    });

    const totalStu = rows.length;
    const done5 = rows.filter(r => r.completedCount >= 5).length;
    const inProg = rows.filter(r => r.completedCount > 0 && r.completedCount < 5).length;
    const avgAll = totalStu ? Math.round(rows.reduce((s, r) => s + r.totalScore, 0) / totalStu) : 0;

    return `<div class="space-y-5">
      <div class="tp-panel p-5 grid gap-4 lg:grid-cols-12 items-center bg-gradient-to-r from-white via-[#F5F7FF] to-white">
        <div class="lg:col-span-5 flex items-center gap-3.5">
          <img src="${tpAsset('tp-kpi-trophy-3d.jpg')}" alt="Biểu đồ tiến độ học sinh" class="h-16 w-16 rounded-2xl object-cover shadow-md shrink-0" />
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wide text-[#1769E8]">Biểu đồ tiến độ lớp</div>
            <div class="text-lg font-black text-[#123A83]">${totalStu} học sinh · TB ${avgAll}/325đ</div>
            <div class="text-xs text-slate-500">Hoàn thành 5/5: <strong class="text-[#18B98B]">${done5}</strong> · Đang thực hiện: <strong class="text-[#FFB83F]">${inProg}</strong></div>
          </div>
        </div>
        <div class="lg:col-span-7 grid grid-cols-5 gap-2">
          ${TOPICS.map(t => {
            const avgT = totalStu ? Math.round(rows.reduce((s, r) => s + (r.scores[t.slug] || 0), 0) / totalStu) : 0;
            const pctT = Math.min(100, Math.round((avgT / 65) * 100));
            return `<div class="rounded-xl bg-white border border-slate-200/80 p-2.5 text-center space-y-1.5">
              <div class="text-[10px] font-extrabold text-slate-500 truncate" title="${esc(t.label)}">${t.short}</div>
              <div class="mx-auto h-14 w-3.5 rounded-full bg-slate-100 flex items-end overflow-hidden">
                <div class="w-full rounded-full bg-gradient-to-t from-[#123A83] to-[#1769E8]" style="height:${Math.max(8, pctT)}%"></div>
              </div>
              <div class="text-[11px] font-black text-[#123A83] tabular-nums">${avgT}đ</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="tp-panel p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div class="grid gap-2.5 sm:grid-cols-3 flex-1 min-w-[260px]">
          <input id="tp-res-search" type="text" value="${esc(resSearch)}" placeholder="🔍 Tìm mã học sinh / biệt danh..." class="rounded-xl border border-slate-200 bg-[#F5F7FF] px-3.5 py-2 text-xs font-medium outline-none focus:border-[#1769E8] focus:bg-white" />
          <select id="tp-res-class" class="rounded-xl border border-slate-200 bg-[#F5F7FF] px-3 py-2 text-xs font-bold text-[#123A83] outline-none focus:border-[#1769E8]">
            <option value="ALL" ${selectedClassFilter === 'ALL' ? 'selected' : ''}>Tất cả các lớp</option>
            ${classes.map(c => `<option value="${esc(c.class_name)}" ${selectedClassFilter === c.class_name ? 'selected' : ''}>Lớp ${esc(c.class_name)}</option>`).join('')}
          </select>
          <select id="tp-res-sort" class="rounded-xl border border-slate-200 bg-[#F5F7FF] px-3 py-2 text-xs font-bold text-[#123A83] outline-none focus:border-[#1769E8]">
            <option value="score_desc" ${resSort === 'score_desc' ? 'selected' : ''}>Sắp xếp: Điểm cao → thấp</option>
            <option value="score_asc" ${resSort === 'score_asc' ? 'selected' : ''}>Sắp xếp: Điểm thấp → cao</option>
            <option value="progress_desc" ${resSort === 'progress_desc' ? 'selected' : ''}>Sắp xếp: Tiến độ cao nhất</option>
            <option value="recent_desc" ${resSort === 'recent_desc' ? 'selected' : ''}>Sắp xếp: Chơi gần nhất</option>
            <option value="code_asc" ${resSort === 'code_asc' ? 'selected' : ''}>Sắp xếp: Mã HS (A→Z)</option>
          </select>
        </div>
        <button type="button" id="tp-export-csv-res" class="rounded-xl bg-[#18B98B] hover:bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition shrink-0">📥 Xuất CSV (Excel)</button>
      </div>

      <div class="tp-panel overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#F5F7FF] text-[11px] font-extrabold text-[#123A83] border-b border-slate-200">
              <tr>
                <th class="px-4 py-3.5">Học sinh (Ẩn danh)</th>
                <th class="px-3 py-3.5">Lớp</th>
                <th class="px-3 py-3.5 text-center">Tiến độ</th>
                ${TOPICS.map(t => `<th class="px-2.5 py-3.5 text-center" title="${t.label}">${t.short}</th>`).join('')}
                <th class="px-3 py-3.5 text-center">Tổng (/325)</th>
                <th class="px-4 py-3.5 text-right">Lần chơi gần nhất</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length ? rows.map(r => `
                <tr data-tp-stu-row="${esc(r.key)}" class="cursor-pointer hover:bg-blue-50/50 transition">
                  <td class="px-4 py-3 font-extrabold text-slate-900 whitespace-nowrap">
                    <div class="flex items-center gap-2.5">
                      ${renderStudentAvatar3D(r.avatar, 30)}
                      <span>${esc(r.nickname)}</span>
                    </div>
                  </td>
                  <td class="px-3 py-3 font-bold text-slate-600 whitespace-nowrap">${esc(r.className)}</td>
                  <td class="px-3 py-3 text-center whitespace-nowrap">
                    <span class="rounded-full px-2.5 py-0.5 text-[10px] font-black tabular-nums ${r.completedCount >= 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-[#1769E8]'}">${r.completedCount}/5</span>
                  </td>
                  ${TOPICS.map(t => {
                    const sc = r.scores[t.slug] || 0;
                    return `<td class="px-2.5 py-3 text-center tabular-nums font-bold ${sc >= 50 ? 'text-[#18B98B]' : sc > 0 && sc < 35 ? 'text-rose-600' : 'text-slate-600'}">${sc || '—'}</td>`;
                  }).join('')}
                  <td class="px-3 py-3 text-center font-black text-[#123A83] tabular-nums">${r.totalScore}</td>
                  <td class="px-4 py-3 text-right text-[11px] text-slate-500 whitespace-nowrap">${esc(r.lastPlayedLabel)}</td>
                </tr>`).join('')
                : `<tr><td colspan="10" class="px-4 py-10 text-center text-slate-400">Chưa có kết quả học sinh nào khớp bộ lọc.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  function openStudentDetailModal(row, sitTitleMap) {
    let modal = document.getElementById('tp-stu-modal');
    if (modal) modal.remove();
    const logs = getAnswerLog().filter(a => String(a.nickname || '').toLowerCase() === String(row.nickname || '').toLowerCase());
    const wrongEntries = Object.entries(row.wrongDetail || {}).sort((a, b) => b[1] - a[1]);

    modal = document.createElement('div');
    modal.id = 'tp-stu-modal';
    modal.className = 'fixed inset-0 z-[195] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl p-6 space-y-4">
        <div class="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div class="text-[11px] font-bold uppercase text-indigo-600">Chi tiết học sinh</div>
            <h3 class="text-lg font-black text-slate-900">${esc(row.avatar)} ${esc(row.nickname)} <span class="text-sm font-semibold text-slate-500">· Lớp ${esc(row.className)}</span></h3>
            <div class="text-[11px] text-slate-500 mt-0.5">Tiến độ: <strong>${row.completedCount}/5</strong> · Tổng điểm: <strong>${row.totalScore}/325</strong> · Thử lại: <strong>${row.retries}</strong> · Gợi ý: <strong>${row.hints}</strong> · Thời gian: <strong>${row.playTime}s</strong></div>
          </div>
          <button type="button" id="tp-stu-close" class="rounded-full bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold">✕</button>
        </div>

        <!-- 5 topics breakdown -->
        <div class="grid gap-2 sm:grid-cols-5">
          ${TOPICS.map(t => {
            const rec = row.arcDetails[t.slug] || {};
            const sc = row.scores[t.slug] || 0;
            return `<div class="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center space-y-0.5">
              <div class="text-[10px] font-bold text-slate-500">${t.short} · ${t.icon}</div>
              <div class="text-base font-black text-slate-900 tabular-nums">${sc}<span class="text-[10px] font-medium text-slate-400">/65</span></div>
              <div class="text-[10px] font-bold ${rec.completed ? 'text-emerald-700' : 'text-slate-400'}">${rec.completed ? 'Hoàn thành' : 'Chưa xong'}</div>
            </div>`;
          }).join('')}
        </div>

        <!-- Wrong situations detail -->
        <div class="space-y-2">
          <h4 class="text-xs font-black uppercase text-rose-700">Các tình huống đã trả lời sai & số lần thử lại</h4>
          ${wrongEntries.length ? `
            <div class="space-y-1.5">
              ${wrongEntries.map(([sitId, cnt]) => `
                <div class="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/50 px-3 py-2 text-xs">
                  <span class="font-semibold text-slate-800">${esc(sitTitleMap[sitId] || sitId)}</span>
                  <span class="shrink-0 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black text-white">Sai ${cnt} lần</span>
                </div>`).join('')}
            </div>
          ` : `<div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">Không ghi nhận tình huống trả lời sai nào ở 5 vùng bắn máy bay.</div>`}
        </div>

        ${logs.length ? `
          <div class="space-y-2">
            <h4 class="text-xs font-black uppercase text-slate-600">Lịch sử lựa chọn gần đây (${logs.length} lượt)</h4>
            <div class="max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs">
              ${logs.slice(0, 20).map(a => `<div class="flex items-center justify-between gap-2 px-3 py-2">
                <span class="truncate text-slate-700">Câu ${esc(a.question_id)} · Chọn <strong>${esc(a.selected_answer ?? a.chosen ?? '—')}</strong></span>
                <span class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${a.is_correct ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${a.is_correct ? 'Đúng' : 'Sai'}</span>
              </div>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('#tp-stu-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  }

  // =========================================================================
  // RENDER: 4. TỔ CHỨC HOẠT ĐỘNG (Mở/khóa, đặt hạn, xem/thêm/sửa tình huống)
  // =========================================================================
  function renderActivities() {
    const controls = getTopicControls();
    const isSeq = Boolean(window.getMapUnlockMode && window.getMapUnlockMode() === 'sequential');
    const sits = getAllSituationsFor(actLevelFilter, actTopicFilter);

    return `<div class="space-y-6">
      <div class="tp-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <img src="${tpAsset('tp-target-radar-3d.jpg')}" alt="Tổ chức hoạt động" class="h-12 w-12 rounded-2xl object-cover shadow-xs" />
            <div>
              <h3 class="text-base font-black text-[#123A83]">🎯 Điều phối 5 vùng hoạt động & đặt hạn hoàn thành</h3>
              <p class="text-xs text-slate-500">Mở tự do hoặc mở tuần tự từng chủ đề; chủ đề bị khóa sẽ tạm ẩn lối vào của học sinh.</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-1 rounded-xl bg-[#F5F7FF] border border-blue-100 p-1" id="tp-unlock-mode-toggle">
            <button type="button" data-umode="free" class="tp-umode-btn rounded-lg px-3.5 py-1.5 text-[11px] font-extrabold transition ${!isSeq ? 'bg-[#18B98B] text-white shadow-xs' : 'text-slate-600'}">🔓 Mở tự do</button>
            <button type="button" data-umode="sequential" class="tp-umode-btn rounded-lg px-3.5 py-1.5 text-[11px] font-extrabold transition ${isSeq ? 'bg-[#1769E8] text-white shadow-xs' : 'text-slate-600'}">🔐 Tuần tự</button>
          </div>
        </div>

        <div class="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          ${TOPICS.map(t => {
            const cfg = controls[t.slug] || {};
            const locked = Boolean(cfg.locked);
            const art = TOPIC_3D_ART[t.slug] || 'topic-password-3d.jpg';
            return `<div class="tp-class-card p-4 flex flex-col justify-between gap-3">
              <div class="flex items-center gap-3">
                <img src="${tpAsset(art)}" alt="${esc(t.label)}" class="h-14 w-14 rounded-2xl object-cover shadow-xs ring-1 ring-slate-200 shrink-0" />
                <div class="min-w-0">
                  <div class="text-xs font-black text-[#123A83] truncate">${t.short} · ${t.label}</div>
                  <span class="mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${locked ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">
                    ${locked ? '🔒 Đang khóa' : '🟢 Đang mở cho HS'}
                  </span>
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <label class="text-[11px] font-bold text-slate-500">Hạn:
                  <input type="date" data-tp-deadline="${t.slug}" value="${esc(cfg.deadline || '')}" class="ml-1 rounded-lg border border-slate-200 bg-[#F5F7FF] px-2 py-1 text-[11px] font-bold text-slate-700 outline-none focus:border-[#1769E8]" />
                </label>
                <button type="button" data-tp-lock-topic="${t.slug}" class="rounded-xl px-3 py-1.5 text-[11px] font-extrabold transition ${locked ? 'bg-[#18B98B] hover:bg-emerald-600 text-white' : 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700'}">
                  ${locked ? '🔓 Mở lại' : '🔒 Khóa'}
                </button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="tp-panel p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-black text-[#123A83]">📋 Ngân hàng tình huống giảng dạy (${sits.length} tình huống)</h3>
            <p class="text-xs text-slate-500">Hiển thị kèm đáp án đúng và giải thích sư phạm. Giáo viên có thể sửa hoặc thêm tình huống mới.</p>
          </div>
          <button type="button" id="tp-add-sit-btn" class="rounded-xl bg-gradient-to-r from-[#123A83] to-[#1769E8] hover:opacity-95 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition">+ Thêm tình huống</button>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <select id="tp-act-level" class="rounded-xl border border-slate-200 bg-[#F5F7FF] px-3.5 py-2 text-xs font-bold text-[#123A83] outline-none">
            ${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${actLevelFilter === k ? 'selected' : ''}>Cấp học: ${v}</option>`).join('')}
          </select>
          <select id="tp-act-topic" class="rounded-xl border border-slate-200 bg-[#F5F7FF] px-3.5 py-2 text-xs font-bold text-[#123A83] outline-none">
            <option value="ALL" ${actTopicFilter === 'ALL' ? 'selected' : ''}>Tất cả 5 chủ đề</option>
            ${TOPICS.map(t => `<option value="${t.slug}" ${actTopicFilter === t.slug ? 'selected' : ''}>${t.short} · ${t.label}</option>`).join('')}
          </select>
        </div>

        <div class="space-y-3">
          ${sits.map((sit, i) => {
            const tm = getTopicMeta(sit.region);
            const opts = Array.isArray(sit.options) ? sit.options : [];
            const ansIdx = Number(sit.answerIndex ?? 0);
            return `<div class="rounded-2xl border border-slate-200 bg-[#F8FAFF] p-4 space-y-2.5 transition hover:border-blue-200 hover:bg-white">
              <div class="flex items-start justify-between gap-2">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                    <span class="rounded-full bg-blue-100 text-[#123A83] px-2.5 py-0.5">${tm.short} · ${tm.label}</span>
                    ${sit.points ? `<span class="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5">+${sit.points}đ</span>` : ''}
                    ${sit._isCustom ? `<span class="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5">GV thêm</span>` : sit._isEdited ? `<span class="rounded-full bg-purple-100 text-purple-800 px-2.5 py-0.5">GV đã sửa</span>` : ''}
                  </div>
                  <div class="text-xs font-black text-slate-900">${i + 1}. ${esc(sit.title || '')}</div>
                  <p class="text-xs text-slate-600">${esc(sit.prompt || '')}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" data-tp-edit-sit="${esc(sit.id)}" class="rounded-lg bg-white border border-blue-200 hover:bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-[#1769E8]">Sửa</button>
                  ${sit._isCustom ? `<button type="button" data-tp-del-sit="${esc(sit.id)}" class="rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 px-2 py-1 text-[11px] font-bold text-rose-700">Xóa</button>` : ''}
                </div>
              </div>
              <div class="grid gap-1.5 sm:grid-cols-2">
                ${opts.map((opt, oi) => `
                  <div class="rounded-xl border px-3 py-1.5 text-[11px] ${oi === ansIdx ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-900' : 'border-slate-200 bg-white text-slate-600'}">
                    <strong>${String.fromCharCode(65 + oi)}.</strong> ${esc(opt)} ${oi === ansIdx ? ' ✓' : ''}
                  </div>`).join('')}
              </div>
              ${sit.explanation ? `<div class="rounded-xl bg-white border border-blue-100 px-3 py-2 text-[11px] text-slate-600"><strong class="text-[#123A83]">Giải thích:</strong> ${esc(sit.explanation)}</div>` : ''}
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  }

  function openSituationModal(existingSit) {
    let modal = document.getElementById('tp-sit-modal');
    if (modal) modal.remove();
    const isEdit = Boolean(existingSit);
    const isPrimary = (existingSit?.level || actLevelFilter) === 'tieuhoc';
    const opts = Array.isArray(existingSit?.options) ? existingSit.options : ['', '', '', ''];

    modal = document.createElement('div');
    modal.id = 'tp-sit-modal';
    modal.className = 'fixed inset-0 z-[195] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <form id="tp-sit-form" class="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl p-6 space-y-3.5">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 class="text-base font-black text-slate-900">${isEdit ? '✏️ Sửa tình huống' : '➕ Thêm tình huống mới'}</h3>
          <button type="button" id="tp-sit-close" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">✕</button>
        </div>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <select id="ts-level" ${isEdit ? 'disabled' : ''} class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
            ${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${(existingSit?.level || actLevelFilter) === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
          <select id="ts-region" ${isEdit ? 'disabled' : ''} class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
            ${TOPICS.map(t => `<option value="${t.slug}" ${(existingSit?.region || (actTopicFilter === 'ALL' ? 'password' : actTopicFilter)) === t.slug ? 'selected' : ''}>${t.short} · ${t.label}</option>`).join('')}
          </select>
        </div>
        <input id="ts-title" required value="${esc(existingSit?.title || '')}" placeholder="Tiêu đề ngắn tình huống..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500" />
        <textarea id="ts-prompt" required rows="2" placeholder="Nội dung câu hỏi tình huống..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500">${esc(existingSit?.prompt || '')}</textarea>
        <div class="grid gap-2 sm:grid-cols-2">
          <input id="ts-opt-0" required value="${esc(opts[0] || '')}" placeholder="Đáp án A" class="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          <input id="ts-opt-1" required value="${esc(opts[1] || '')}" placeholder="Đáp án B" class="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          <input id="ts-opt-2" required value="${esc(opts[2] || '')}" placeholder="Đáp án C" class="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          <input id="ts-opt-3" ${isPrimary ? '' : 'required'} value="${esc(opts[3] || '')}" placeholder="${isPrimary ? 'Đáp án D (Tiểu học bỏ trống)' : 'Đáp án D'}" class="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
        <div class="grid gap-2 sm:grid-cols-2">
          <select id="ts-ans" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
            ${[0, 1, 2, 3].map(i => `<option value="${i}" ${Number(existingSit?.answerIndex || 0) === i ? 'selected' : ''}>Đáp án đúng: ${String.fromCharCode(65 + i)}</option>`).join('')}
          </select>
          <input id="ts-points" type="number" min="5" max="30" value="${Number(existingSit?.points || 15)}" placeholder="Điểm" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold" />
        </div>
        <textarea id="ts-exp" rows="2" placeholder="Lời giải thích sư phạm sau khi học sinh trả lời..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500">${esc(existingSit?.explanation || '')}</textarea>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" id="tp-sit-cancel" class="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">Hủy</button>
          <button type="submit" class="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-extrabold text-white">Lưu tình huống</button>
        </div>
      </form>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('#tp-sit-close').addEventListener('click', close);
    modal.querySelector('#tp-sit-cancel').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    modal.querySelector('#tp-sit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const lv = isEdit ? existingSit.level : modal.querySelector('#ts-level').value;
      const rg = isEdit ? existingSit.region : modal.querySelector('#ts-region').value;
      const newOpts = [0, 1, 2, 3].map(i => modal.querySelector(`#ts-opt-${i}`).value.trim()).filter(Boolean);
      const ans = Math.min(newOpts.length - 1, Math.max(0, Number(modal.querySelector('#ts-ans').value) || 0));
      const payload = {
        id: isEdit ? existingSit.id : `gv_${Date.now()}`,
        region: rg,
        level: lv,
        title: modal.querySelector('#ts-title').value.trim(),
        prompt: modal.querySelector('#ts-prompt').value.trim(),
        options: newOpts,
        answerIndex: ans,
        points: Number(modal.querySelector('#ts-points').value) || 15,
        explanation: modal.querySelector('#ts-exp').value.trim()
      };
      const ov = getCustomSituations();
      if (isEdit) {
        if (existingSit._isCustom) {
          const idx = ov.added.findIndex(x => x.id === existingSit.id);
          if (idx >= 0) ov.added[idx] = payload;
        } else {
          ov.edits[existingSit.id] = payload;
        }
      } else {
        ov.added.push(payload);
      }
      saveCustomSituations(ov);
      logAudit(isEdit ? 'Sửa tình huống' : 'Thêm tình huống', payload.title);
      close();
      renderPortal();
      toast(isEdit ? 'Đã cập nhật tình huống!' : 'Đã thêm tình huống mới!');
    });
  }

  // =========================================================================
  // RENDER: 5. TÀI LIỆU DẠY HỌC
  // =========================================================================
  function renderLessonPlans() {
    const all = getLessonPlans();
    const filtered = all.filter(item => {
      if (lpFilterType !== 'ALL' && item.docType !== lpFilterType) return false;
      if (lpFilterLevel !== 'ALL' && item.schoolLevel !== lpFilterLevel && item.schoolLevel !== 'all') return false;
      if (lpFilterTopic !== 'ALL' && item.topicSlug !== lpFilterTopic && item.topicSlug !== 'all') return false;
      if (lpSearch.trim()) {
        const hay = `${item.title} ${item.fileName || ''} ${item.note || ''}`.toLowerCase();
        if (!hay.includes(lpSearch.trim().toLowerCase())) return false;
      }
      return true;
    });

    const totalSize = all.reduce((acc, it) => acc + (Number(it.size) || 0), 0);
    const stat = (icon, label, val, cls) => `
      <div class="tp-panel p-3.5 flex items-center gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cls} text-base">${icon}</span>
        <div class="min-w-0">
          <div class="text-[11px] font-bold text-slate-500 truncate">${label}</div>
          <div class="text-lg font-black text-[#123A83] tabular-nums leading-tight">${val}</div>
        </div>
      </div>`;

    return `<div class="space-y-5">
      <div class="tp-panel p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-white via-[#F5F7FF] to-[#F5F3FF]">
        <div class="flex items-center gap-3.5 max-w-xl">
          <img src="${tpAsset('tp-kpi-books-3d.jpg')}" alt="Thư viện tài liệu dạy học 3D" class="h-16 w-16 rounded-2xl object-cover shadow-md shrink-0" />
          <div>
            <h3 class="text-base font-black text-[#123A83]">📚 Thư Viện Tài Liệu Dạy Học</h3>
            <p class="text-xs text-slate-500">Lưu trữ <strong>Kế hoạch bài dạy</strong>, <strong>Phiếu học tập</strong>, <strong>Câu hỏi thảo luận</strong> và <strong>Tiêu chí đánh giá</strong> (PDF, DOCX, PPTX, XLSX, ảnh hoặc liên kết Drive).</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="lp-add-link-btn" class="rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-3.5 py-2 text-xs font-extrabold text-[#123A83] transition">🔗 Thêm đường link</button>
          <button type="button" id="lp-add-video-btn" class="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-extrabold text-rose-700 transition">🎬 Thêm video trực tiếp</button>
          <button type="button" id="lp-upload-btn" class="rounded-xl bg-gradient-to-r from-[#123A83] to-[#1769E8] hover:opacity-95 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition">📤 Tải tài liệu lên</button>
        </div>
      </div>

      <div class="grid gap-3 grid-cols-2 lg:grid-cols-5">
        ${stat('📘', 'Kế hoạch bài dạy', all.filter(i => i.docType === 'giaon').length, 'bg-blue-50 text-[#1769E8]')}
        ${stat('📝', 'Phiếu học tập', all.filter(i => i.docType === 'phieu').length, 'bg-emerald-50 text-[#18B98B]')}
        ${stat('💬', 'Câu hỏi thảo luận', all.filter(i => i.docType === 'thaoluan').length, 'bg-amber-50 text-amber-600')}
        ${stat('✅', 'Tiêu chí đánh giá', all.filter(i => i.docType === 'rubric').length, 'bg-purple-50 text-[#8055DB]')}
        ${stat('💾', 'Dung lượng', totalSize ? formatFileSize(totalSize) : '0 KB', 'bg-slate-100 text-slate-700')}
      </div>

      <div id="lp-dropzone" class="ux u432">
        <div class="u432-dz" tabindex="0" role="button" aria-label="Tải lên tài liệu dạy học">
          <div class="u432-idle">
            <span class="u432-ar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V5M7 9.5 12 4.5l5 5"/><path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15"/></svg></span>
            <b>Kéo thả tài liệu dạy học vào đây</b><b aria-hidden="true">Thả tay để tải lên ngay</b>
            <small>hoặc <button type="button" class="u432-br" tabindex="-1">chọn tệp từ máy tính</button> · PDF, DOCX, PPTX, XLSX, ảnh (15 MB) · Video MP4/WebM (60 MB)</small>
          </div>
          <div class="u432-up" aria-hidden="true">
            <div class="u432-st">
              <svg class="u432-ring" viewBox="0 0 100 100"><circle class="tk" cx="50" cy="50" r="46"/><circle class="pg" cx="50" cy="50" r="46"/></svg>
              <svg class="u432-doc" viewBox="0 0 50 62"><path class="pp" d="M6 1h26l15 15v39a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6z"/><path class="fd" d="M32 1v10a5 5 0 0 0 5 5h10z"/><rect class="ln" x="9" y="22" width="24" height="3" rx="1.5"/><rect class="ln" x="9" y="29" width="30" height="3" rx="1.5"/><rect class="tg" x="-4" y="40" width="28" height="14" rx="3.5"/><text x="10" y="50" text-anchor="middle">PDF</text></svg>
              <span class="u432-ok"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
            </div>
            <p class="u432-nm"></p>
          </div>
          <input id="lp-quick-file-input" class="u432-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp,.mp4,.webm,.mov,.m4v" tabindex="-1" aria-hidden="true" />
        </div>
        <p class="u432-live" role="status"></p>
      </div>

      <div class="grid gap-2 grid-cols-2 sm:grid-cols-5">
        ${[
          { k: 'ALL', lbl: 'Tất cả kho', cnt: all.length },
          { k: 'tieuhoc', lbl: 'Tiểu học (1–5)', cnt: all.filter(i => i.schoolLevel === 'tieuhoc').length },
          { k: 'thcs', lbl: 'THCS (6–9)', cnt: all.filter(i => i.schoolLevel === 'thcs').length },
          { k: 'thpt', lbl: 'THPT (10–12)', cnt: all.filter(i => i.schoolLevel === 'thpt').length },
          { k: 'all', lbl: 'Dùng chung 3 cấp', cnt: all.filter(i => !['tieuhoc', 'thcs', 'thpt'].includes(i.schoolLevel)).length }
        ].map(tb => `
          <button type="button" data-lp-lvl-tab="${tb.k}" class="rounded-2xl border-2 px-3 py-2.5 text-left text-xs font-extrabold transition ${lpFilterLevel === tb.k ? 'border-[#1769E8] bg-[#1769E8] text-white shadow-sm' : 'border-slate-200 bg-white text-[#123A83] hover:border-blue-300'}">
            <div>${tb.lbl}</div>
            <div class="text-[11px] opacity-80 mt-0.5">${tb.cnt} tài liệu</div>
          </button>`).join('')}
      </div>

      <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <input id="lp-search" type="text" value="${esc(lpSearch)}" placeholder="Tìm tên tài liệu, ghi chú..." class="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium outline-none focus:border-[#1769E8]" />
        <select id="lp-filter-type" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#123A83] outline-none">
          <option value="ALL">Tất cả loại tài liệu</option>
          ${Object.entries(LP_TYPES).map(([k, v]) => `<option value="${k}" ${lpFilterType === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <select id="lp-filter-level" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#123A83] outline-none">
          <option value="ALL">Tất cả cấp học</option>
          ${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${lpFilterLevel === k ? 'selected' : ''}>${v}</option>`).join('')}
          <option value="all" ${lpFilterLevel === 'all' ? 'selected' : ''}>Dùng chung 3 cấp</option>
        </select>
        <select id="lp-filter-topic" class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#123A83] outline-none">
          <option value="ALL">Tất cả 5 chủ đề</option>
          ${TOPICS.map(t => `<option value="${t.slug}" ${lpFilterTopic === t.slug ? 'selected' : ''}>${t.short} · ${t.label}</option>`).join('')}
        </select>
      </div>

      ${filtered.length ? `
        <div class="grid gap-4 md:grid-cols-2">
          ${filtered.map(item => {
            const tm = LP_TYPES[item.docType] || LP_TYPES.khac;
            const ext = getFileExtBadge(item.fileName, item.sourceType);
            const isConfirm = lpConfirmDeleteId === item.id;
            const lvlText = item.schoolLevel === 'all' ? 'Tất cả cấp' : (LEVELS[item.schoolLevel] || 'Chung');
            const topicText = item.topicSlug === 'all' ? 'Chung 5 chủ đề' : getTopicMeta(item.topicSlug).label;
            const coverArt = item.topicSlug && TOPIC_3D_ART[item.topicSlug] ? TOPIC_3D_ART[item.topicSlug] : 'tp-kpi-books-3d.jpg';
            return `<div class="tp-class-card p-4 flex flex-col justify-between gap-3">
              <div class="flex items-start gap-3.5">
                <div class="relative h-16 w-16 shrink-0 rounded-2xl overflow-hidden shadow-xs ring-1 ring-slate-200">
                  <img src="${tpAsset(coverArt)}" alt="${esc(item.title)}" class="h-full w-full object-cover" />
                  <span class="absolute bottom-1 right-1 rounded-md border px-1.5 py-0.5 text-[9px] font-black shadow-2xs ${ext.cls}">${ext.label}</span>
                </div>
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="text-sm font-black text-[#123A83] line-clamp-2">${esc(item.title)}</div>
                  <div class="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                    <span class="rounded-full border px-2 py-0.5 ${tm.badge}">${tm.icon} ${tm.short}</span>
                    <span class="rounded-full bg-[#F5F7FF] px-2 py-0.5 text-slate-600">${esc(lvlText)}</span>
                    <span class="rounded-full bg-[#F5F7FF] px-2 py-0.5 text-slate-600">${esc(topicText)}</span>
                  </div>
                  ${item.note ? `<p class="text-[11px] text-slate-500 line-clamp-2">${esc(item.note)}</p>` : ''}
                  <div class="text-[10px] text-slate-400 truncate">${(item.sourceType === 'link' || item.sourceType === 'video-link') ? `${item.sourceType === 'video-link' ? '🎬' : '🔗'} ${esc(item.url || '')}` : `${esc(item.fileName || '')} · ${formatFileSize(item.size)}`} · ${esc(item.uploadedAt || '')}</div>
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-end gap-1.5 pt-2.5 border-t border-slate-100">
                ${(item.sourceType === 'link' || item.sourceType === 'video-link')
                  ? `<button type="button" data-lp-preview="${esc(item.id)}" class="rounded-xl bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-[11px] font-extrabold text-[#1769E8]">${item.sourceType === 'video-link' ? '▶ Xem video' : '👁 Xem nhanh'}</button>
                     <a href="${esc((() => { const s = String(item.url || '').trim(); return (!s || /^(javascript|data|vbscript|file):/i.test(s) || !/^(https?:\/\/|\/?(docs|assets)\/)/i.test(s)) ? '#' : s; })())}" target="_blank" rel="noopener noreferrer" class="rounded-xl bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 text-[11px] font-extrabold text-cyan-700">↗ Mở tab mới</a>`
                  : `<button type="button" data-lp-preview="${esc(item.id)}" class="rounded-xl bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-[11px] font-extrabold text-[#1769E8]">${item.sourceType === 'video' || /\.(mp4|webm|mov|m4v|ogg)$/i.test(item.fileName || '') ? '▶ Xem video' : '👁 Xem nhanh'}</button>
                     <button type="button" data-lp-download="${esc(item.id)}" class="rounded-xl bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700">⬇ Tải về</button>`
                }
                <button type="button" data-lp-edit="${esc(item.id)}" class="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-[11px] font-bold text-slate-700">Sửa</button>
                ${isConfirm
                  ? `<button type="button" data-lp-del-confirm="${esc(item.id)}" class="rounded-xl bg-rose-600 px-3 py-1.5 text-[11px] font-extrabold text-white">Xác nhận xóa</button>
                     <button type="button" data-lp-del-cancel="1" class="rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600">Hủy</button>`
                  : `<button type="button" data-lp-del="${esc(item.id)}" class="rounded-xl bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-[11px] font-bold text-rose-700">Xóa</button>`
                }
              </div>
            </div>`;
          }).join('')}
        </div>
      ` : `<div class="tp-panel border-dashed border-2 border-blue-200 bg-[#F5F7FF] p-8 text-center space-y-2.5">
        <img src="${tpAsset('tp-kpi-books-3d.jpg')}" alt="Chưa có tài liệu" class="mx-auto h-20 w-20 rounded-2xl object-cover shadow-sm" />
        <div class="text-sm font-black text-[#123A83]">Chưa có tài liệu nào khớp bộ lọc</div>
        <div class="text-xs text-slate-500">Kéo thả tệp lên khung phía trên hoặc nhấn <strong>Thêm liên kết ngoài</strong> để lưu giáo án.</div>
      </div>`}
    </div>`;
  }

  function openLessonPlanModal(opts = {}) {
    let modal = document.getElementById('tp-lp-modal');
    if (modal) modal.remove();
    const mode = opts.mode || 'upload'; // 'upload' | 'link' | 'video' | 'edit'
    const existing = opts.item || null;
    const preFile = opts.file || null;
    const isPreVideo = preFile && (String(preFile.type || '').startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(preFile.name || ''));
    const defaultTitle = existing ? existing.title : (preFile ? preFile.name.replace(/\.[^.]+$/, '') : '');
    const defaultDocType = existing?.docType || (mode === 'video' || isPreVideo ? 'video' : 'giaon');

    modal = document.createElement('div');
    modal.id = 'tp-lp-modal';
    modal.className = 'fixed inset-0 z-[195] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs';
    modal.innerHTML = `
      <form id="tp-lp-form" class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 class="text-base font-black text-slate-900">${
            mode === 'edit' ? '✏️ Cập nhật tài liệu'
            : mode === 'link' ? '🔗 Thêm đường link tài liệu'
            : mode === 'video' ? '🎬 Thêm video trực tiếp vào trang web'
            : '📤 Tải tài liệu dạy học'
          }</h3>
          <button type="button" id="tp-lp-close" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">✕</button>
        </div>

        ${mode === 'upload' ? `
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">Tệp từ máy tính (Word, PDF, Excel, PowerPoint, ảnh, video)</label>
            <input id="lp-m-file" type="file" ${preFile ? '' : 'required'} accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp,.mp4,.webm,.mov,.m4v" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white" />
            ${preFile ? `<div class="text-[11px] font-semibold text-emerald-700">Đã chọn: ${esc(preFile.name)} (${formatFileSize(preFile.size)})</div>` : ''}
          </div>` : ''}

        ${mode === 'video' ? `
          <div class="rounded-2xl bg-slate-50 p-1 grid grid-cols-2 gap-1 text-xs font-extrabold">
            <button type="button" id="lp-vid-tab-url" class="rounded-xl bg-white text-rose-700 shadow-xs py-2 transition">🔗 Dán link Video</button>
            <button type="button" id="lp-vid-tab-file" class="rounded-xl text-slate-500 py-2 transition">📁 Tải tệp Video từ máy</button>
          </div>
          <div id="lp-vid-url-box" class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">Đường link Video (YouTube, Google Drive, Vimeo hoặc .mp4)</label>
            <input id="lp-m-vid-url" type="url" placeholder="https://www.youtube.com/watch?v=... hoặc https://drive.google.com/file/d/..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-rose-500" />
            <p class="text-[11px] text-slate-400">Hỗ trợ phát video trực tiếp ngay trên trang web không cần rời trang.</p>
          </div>
          <div id="lp-vid-file-box" class="hidden space-y-1">
            <label class="block text-xs font-bold text-slate-700">Chọn tệp Video từ máy tính (MP4, WebM, MOV · tối đa 60 MB)</label>
            <input id="lp-m-vid-file" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-rose-600 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white" />
          </div>` : ''}

        ${mode === 'link' || (mode === 'edit' && (existing?.sourceType === 'link' || existing?.sourceType === 'video-link')) ? `
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">Đường dẫn URL (Google Drive, Docs, Slides, Canva, YouTube, trang web...)</label>
            <input id="lp-m-url" type="url" required value="${esc(existing?.url || '')}" placeholder="https://drive.google.com/..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500" />
          </div>` : ''}

        <input id="lp-m-title" type="text" value="${esc(defaultTitle)}" placeholder="${mode === 'video' ? 'Tiêu đề video bài giảng...' : 'Tiêu đề tài liệu...'}" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500" />
        <div class="grid gap-2.5 sm:grid-cols-3">
          <select id="lp-m-type" class="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-bold">
            ${Object.entries(LP_TYPES).map(([k, v]) => `<option value="${k}" ${defaultDocType === k ? 'selected' : ''}>${v.icon} ${v.short}</option>`).join('')}
          </select>
          <select id="lp-m-level" class="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-bold">
            <option value="all" ${(existing?.schoolLevel || 'all') === 'all' ? 'selected' : ''}>Tất cả cấp</option>
            ${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${existing?.schoolLevel === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
          <select id="lp-m-topic" class="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-bold">
            <option value="all" ${(existing?.topicSlug || 'all') === 'all' ? 'selected' : ''}>Chung 5 chủ đề</option>
            ${TOPICS.map(t => `<option value="${t.slug}" ${existing?.topicSlug === t.slug ? 'selected' : ''}>${t.short} · ${t.label}</option>`).join('')}
          </select>
        </div>
        <textarea id="lp-m-note" rows="2" placeholder="Ghi chú dạy học (tùy chọn)..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500">${esc(existing?.note || '')}</textarea>
        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" id="tp-lp-cancel" class="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">Hủy</button>
          <button type="submit" id="tp-lp-save" class="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-extrabold text-white">${mode === 'video' ? 'Lưu & đăng video' : 'Lưu tài liệu'}</button>
        </div>
      </form>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('#tp-lp-close').addEventListener('click', close);
    modal.querySelector('#tp-lp-cancel').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    const fileInput = modal.querySelector('#lp-m-file');
    const titleInput = modal.querySelector('#lp-m-title');
    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (f && !titleInput.value.trim()) titleInput.value = f.name.replace(/\.[^.]+$/, '');
      });
    }

    let videoSourceMode = 'url';
    if (mode === 'video') {
      const tabUrl = modal.querySelector('#lp-vid-tab-url');
      const tabFile = modal.querySelector('#lp-vid-tab-file');
      const boxUrl = modal.querySelector('#lp-vid-url-box');
      const boxFile = modal.querySelector('#lp-vid-file-box');
      const vidFileIn = modal.querySelector('#lp-m-vid-file');
      const setTab = (which) => {
        videoSourceMode = which;
        if (which === 'url') {
          tabUrl.className = 'rounded-xl bg-white text-rose-700 shadow-xs py-2 transition';
          tabFile.className = 'rounded-xl text-slate-500 py-2 transition';
          boxUrl.classList.remove('hidden');
          boxFile.classList.add('hidden');
        } else {
          tabFile.className = 'rounded-xl bg-white text-rose-700 shadow-xs py-2 transition';
          tabUrl.className = 'rounded-xl text-slate-500 py-2 transition';
          boxFile.classList.remove('hidden');
          boxUrl.classList.add('hidden');
        }
      };
      tabUrl?.addEventListener('click', () => setTab('url'));
      tabFile?.addEventListener('click', () => setTab('file'));
      vidFileIn?.addEventListener('change', () => {
        const f = vidFileIn.files && vidFileIn.files[0];
        if (f && !titleInput.value.trim()) titleInput.value = f.name.replace(/\.[^.]+$/, '');
      });
    }

    modal.querySelector('#tp-lp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const docType = modal.querySelector('#lp-m-type').value;
      const schoolLevel = modal.querySelector('#lp-m-level').value;
      const topicSlug = modal.querySelector('#lp-m-topic').value;
      const note = modal.querySelector('#lp-m-note').value.trim();
      const list = getLessonPlans();

      if (mode === 'edit' && existing) {
        const idx = list.findIndex(x => x.id === existing.id);
        if (idx >= 0) {
          list[idx].title = titleInput.value.trim() || list[idx].title;
          list[idx].docType = docType;
          list[idx].schoolLevel = schoolLevel;
          list[idx].topicSlug = topicSlug;
          list[idx].note = note;
          const urlEl = modal.querySelector('#lp-m-url');
          if (urlEl) list[idx].url = urlEl.value.trim();
          saveLessonPlans(list);
          logAudit('Sửa tài liệu', list[idx].title);
        }
        close(); renderPortal(); toast('Đã cập nhật tài liệu!'); return;
      }

      if (mode === 'link') {
        const url = modal.querySelector('#lp-m-url').value.trim();
        if (!url) return;
        const title = titleInput.value.trim() || url;
        list.unshift({ id: `lp_${Date.now()}`, sourceType: 'link', url, title, docType, schoolLevel, topicSlug, note, size: 0, uploadedAt: new Date().toLocaleDateString('vi-VN') });
        saveLessonPlans(list);
        if (hasLiveToken()) {
          apiFetch('/api/materials', { method: 'POST', body: JSON.stringify({ title, type: docType, school_level: schoolLevel === 'all' ? 'ALL' : schoolLevel, topic_slug: topicSlug === 'all' ? 'ALL' : topicSlug, url, description: note, visible_to_students: true }) }).catch(() => {});
        }
        logAudit('Thêm đường link tài liệu', title);
        close(); renderPortal(); toast('Đã thêm đường link tài liệu!'); return;
      }

      if (mode === 'video') {
        if (videoSourceMode === 'url') {
          const url = (modal.querySelector('#lp-m-vid-url')?.value || '').trim();
          if (!url) { toast('Vui lòng dán đường link video (YouTube, Google Drive hoặc MP4).', 'error'); return; }
          const title = titleInput.value.trim() || 'Video bài giảng';
          list.unshift({ id: `lp_${Date.now()}`, sourceType: 'video-link', url, title, docType: docType || 'video', schoolLevel, topicSlug, note, size: 0, uploadedAt: new Date().toLocaleDateString('vi-VN') });
          saveLessonPlans(list);
          if (hasLiveToken()) {
            apiFetch('/api/materials', { method: 'POST', body: JSON.stringify({ title, type: 'video', school_level: schoolLevel === 'all' ? 'ALL' : schoolLevel, topic_slug: topicSlug === 'all' ? 'ALL' : topicSlug, url, description: note, visible_to_students: true }) }).catch(() => {});
          }
          logAudit('Thêm video trực tuyến', title);
          close(); renderPortal(); toast('Đã thêm video trực tiếp vào trang web!'); return;
        }
        const vidFile = modal.querySelector('#lp-m-vid-file')?.files?.[0];
        if (!vidFile) { toast('Vui lòng chọn tệp video từ máy tính.', 'error'); return; }
        if (vidFile.size > LP_VIDEO_MAX_BYTES) { toast(`Video vượt 60 MB (${formatFileSize(vidFile.size)}). Hãy dán link YouTube / Google Drive.`, 'error'); return; }
        const id = `lp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        try {
          await idbPutFile(id, vidFile);
        } catch (_) {
          toast('Không thể lưu video vào trình duyệt.', 'error'); return;
        }
        const title = titleInput.value.trim() || vidFile.name.replace(/\.[^.]+$/, '');
        list.unshift({ id, sourceType: 'video', fileName: vidFile.name, mimeType: vidFile.type || 'video/mp4', size: vidFile.size, title, docType: docType || 'video', schoolLevel, topicSlug, note, uploadedAt: new Date().toLocaleDateString('vi-VN') });
        saveLessonPlans(list);
        logAudit('Tải video bài giảng', title);
        close(); renderPortal(); toast('Đã thêm video trực tiếp thành công!'); return;
      }

      const file = (fileInput && fileInput.files && fileInput.files[0]) || preFile;
      if (!file) { toast('Vui lòng chọn tệp tài liệu.', 'error'); return; }
      const isVid = String(file.type || '').startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name || '');
      const limit = isVid ? LP_VIDEO_MAX_BYTES : LP_MAX_BYTES;
      if (file.size > limit) {
        toast(`Tệp vượt ${isVid ? '60 MB' : '15 MB'} (${formatFileSize(file.size)}). Hãy dùng đường link Drive / YouTube.`, 'error');
        return;
      }
      const id = `lp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await idbPutFile(id, file);
      } catch (_) {
        toast('Không thể lưu tệp vào trình duyệt.', 'error'); return;
      }
      const title = titleInput.value.trim() || file.name.replace(/\.[^.]+$/, '');
      list.unshift({ id, sourceType: isVid ? 'video' : 'file', fileName: file.name, mimeType: file.type || 'application/octet-stream', size: file.size, title, docType: isVid ? 'video' : docType, schoolLevel, topicSlug, note, uploadedAt: new Date().toLocaleDateString('vi-VN') });
      saveLessonPlans(list);
      logAudit(isVid ? 'Tải video bài giảng' : 'Tải lên tài liệu', title);
      close(); renderPortal(); toast(isVid ? 'Đã tải video lên thành công!' : 'Đã tải tài liệu lên thành công!');
    });
  }

  async function previewLessonPlan(id) {
    const item = getLessonPlans().find(x => x.id === id);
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
      } else {
        bodyHtml = `<div class="p-8 text-center text-xs text-slate-500">Đường dẫn không hợp lệ.</div>`;
      }
    } else {
      const rec = await idbGetFile(id).catch(() => null);
      if (!rec || !rec.blob) { toast('Không tìm thấy tệp trong trình duyệt.', 'error'); return; }
      const blob = rec.blob;
      url = URL.createObjectURL(blob);
      const mime = String(rec.type || item.mimeType || '').toLowerCase();
      const ext = String(item.fileName || '').split('.').pop().toLowerCase();

      if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
        bodyHtml = `<div class="flex justify-center bg-slate-50 rounded-2xl p-3 max-h-[72vh] overflow-auto"><img src="${url}" alt="${esc(item.title)}" class="max-h-[68vh] rounded-xl object-contain" /></div>`;
      } else if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'm4v', 'ogg'].includes(ext)) {
        bodyHtml = `<div class="bg-slate-950 rounded-2xl p-2 flex justify-center"><video controls autoplay playsinline class="w-full max-h-[70vh] rounded-xl bg-black"><source src="${url}" type="${esc(mime || 'video/mp4')}"></video></div>`;
      } else if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a'].includes(ext)) {
        bodyHtml = `<div class="rounded-2xl bg-slate-50 p-8 text-center space-y-3"><div class="text-4xl">🎧</div><div class="text-sm font-black text-slate-800">${esc(item.fileName)}</div><audio controls autoplay src="${url}" class="mx-auto w-full max-w-md"></audio></div>`;
      } else if (mime === 'application/pdf' || ext === 'pdf') {
        bodyHtml = `<iframe src="${url}" class="w-full h-[72vh] rounded-2xl border border-slate-200 bg-white"></iframe>`;
      } else if (ext === 'docx' && window.mammoth && typeof window.mammoth.convertToHtml === 'function') {
        try {
          const ab = await blob.arrayBuffer();
          const res = await window.mammoth.convertToHtml({ arrayBuffer: ab });
          const html = (res && res.value) ? res.value : '<p class="text-slate-500">Tệp Word không có nội dung văn bản.</p>';
          bodyHtml = `<div class="tp-docx-preview">${html}</div>`;
        } catch (err) {
          bodyHtml = `<div class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs text-rose-700">Không đọc được nội dung DOCX (${esc(err.message || 'lỗi định dạng')}). Bạn có thể bấm <strong>Tải về</strong> để mở bằng Word.</div>`;
        }
      } else if (['xlsx', 'xls', 'csv'].includes(ext) && window.XLSX) {
        try {
          const ab = await blob.arrayBuffer();
          const wb = window.XLSX.read(ab, { type: 'array' });
          sheetData = wb.SheetNames.map(name => ({
            name,
            html: window.XLSX.utils.sheet_to_html(wb.Sheets[name], { editable: false })
          }));
          const tabs = sheetData.length > 1
            ? `<div class="flex flex-wrap gap-1.5 mb-3">${sheetData.map((s, idx) => `<button type="button" data-xlsx-tab="${idx}" class="rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${idx === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${esc(s.name)}</button>`).join('')}</div>`
            : '';
          bodyHtml = `${tabs}<div id="tp-xlsx-sheet-box" class="tp-xlsx-preview overflow-auto max-h-[68vh] rounded-2xl border border-slate-200">${sheetData[0]?.html || '<p class="p-4 text-xs text-slate-500">Bảng tính trống.</p>'}</div>`;
        } catch (err) {
          bodyHtml = `<div class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-xs text-rose-700">Không đọc được bảng tính (${esc(err.message || 'lỗi định dạng')}).</div>`;
        }
      } else if (ext === 'pptx') {
        try {
          const ab = await blob.arrayBuffer();
          const slides = await extractPptxSlides(ab);
          if (slides.length) {
            bodyHtml = `<div class="space-y-4 max-w-3xl mx-auto">${slides.map(sl => `
              <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
                <div class="inline-flex items-center rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[11px] font-black text-orange-700">Slide ${sl.num}</div>
                <div class="space-y-1.5 text-sm text-slate-800 leading-relaxed">${sl.texts.length ? sl.texts.map((t, i) => `<p class="${i === 0 ? 'text-base font-black text-[#123A83]' : ''}">${esc(t)}</p>`).join('') : '<p class="text-xs italic text-slate-400">(Slide chỉ có hình ảnh hoặc trống)</p>'}</div>
              </div>`).join('')}</div>`;
          } else {
            bodyHtml = `<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2"><div class="text-3xl">📽️</div><div class="text-sm font-black">${esc(item.fileName)}</div><p class="text-xs text-slate-500">Không trích xuất được chữ từ tệp trình chiếu này. Bạn có thể bấm <strong>Tải về</strong> để mở bằng PowerPoint.</p></div>`;
          }
        } catch (_) {
          bodyHtml = `<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">Không thể xem nhanh tệp PPTX này. Bấm <strong>Tải về</strong> để mở.</div>`;
        }
      } else if (mime.startsWith('text/') || ['txt', 'md', 'json', 'html'].includes(ext)) {
        const txt = await blob.text();
        bodyHtml = `<pre class="max-h-[70vh] overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs whitespace-pre-wrap font-mono">${esc(txt.slice(0, 80000))}</pre>`;
      } else {
        bodyHtml = `<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3"><div class="text-4xl">📄</div><div class="text-sm font-black">${esc(item.fileName)}</div><p class="text-xs text-slate-500">Định dạng này chưa hỗ trợ xem trực tiếp trên trình duyệt. Bấm Tải về để mở trên máy.</p><a href="${url}" download="${esc(item.fileName)}" class="inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white">⬇ Tải tệp xuống</a></div>`;
      }
    }

    const modal = document.createElement('div');
    modal.id = 'tp-lp-preview';
    modal.className = 'fixed inset-0 z-[198] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs';
    const safeTpHref = (u) => {
      const s = String(u || '').trim();
      if (!s || /^(javascript|data|vbscript|file):/i.test(s)) return '#';
      return /^(https?:\/\/|blob:|\/?(docs|assets)\/)/i.test(s) ? s : '#';
    };
    const actionBtn = (item.sourceType === 'link' || item.sourceType === 'video-link')
      ? `<a href="${esc(safeTpHref(item.url))}" target="_blank" rel="noopener noreferrer" class="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white">↗ Mở tab mới</a>`
      : `<a href="${esc(safeTpHref(url))}" download="${esc(item.fileName || item.title)}" class="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white">⬇ Tải về</a>`;

    modal.innerHTML = `<div class="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100">
        <div class="text-sm font-black truncate text-[#123A83]">${esc(item.title)}</div>
        <div class="flex items-center gap-2 shrink-0">${actionBtn}<button type="button" id="tp-lp-prev-close" class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">✕</button></div>
      </div>
      <div class="p-4 overflow-auto flex-1 bg-slate-50/70">${bodyHtml}</div>
    </div>`;
    document.body.appendChild(modal);

    if (sheetData && sheetData.length > 1) {
      const box = modal.querySelector('#tp-xlsx-sheet-box');
      modal.querySelectorAll('[data-xlsx-tab]').forEach(tb => {
        tb.addEventListener('click', () => {
          const i = Number(tb.dataset.xlsxTab);
          if (box && sheetData[i]) box.innerHTML = sheetData[i].html;
          modal.querySelectorAll('[data-xlsx-tab]').forEach((b, idx) => {
            b.className = `rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${idx === i ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`;
          });
        });
      });
    }

    const close = () => { modal.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); };
    modal.querySelector('#tp-lp-prev-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  }

  async function downloadLessonPlan(id) {
    const item = getLessonPlans().find(x => x.id === id);
    if (!item) return;
    const rec = await idbGetFile(id).catch(() => null);
    if (!rec || !rec.blob) { toast('Không tìm thấy tệp trong trình duyệt.', 'error'); return; }
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.fileName || item.title || 'tai_lieu';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // =========================================================================
  // RENDER: 6. TÀI KHOẢN GIÁO VIÊN
  // =========================================================================
  function renderAccount() {
    const user = sessionStorage.getItem('dca_teacher_username') || 'Giáo viên';
    const email = sessionStorage.getItem('dca_teacher_email') || '';
    const school = sessionStorage.getItem('dca_teacher_school') || '';
    const provider = sessionStorage.getItem('dca_teacher_provider') || '';
    const isGoogle = provider === 'google' || Boolean(email);
    const isDemo = sessionStorage.getItem('dca_teacher_demo') === '1';
    const savedClientId = (() => { try { return localStorage.getItem('dca_google_client_id') || ''; } catch (_) { return ''; } })();
    const logs = readJson(AUDIT_KEY, []);
    return `<div class="space-y-5">
      <div class="tp-panel overflow-hidden">
        <div class="bg-gradient-to-r from-[#123A83] via-[#1769E8] to-[#8055DB] p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="rounded-full p-1 bg-white/20 ring-2 ring-white/40 shadow-lg">
              ${renderTeacherAvatar3D(72)}
            </div>
            <div class="space-y-1">
              <div class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-50">🛡️ TÀI KHOẢN GIÁO VIÊN</div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xl sm:text-2xl font-black text-white">${esc(user)}</span>
                ${isGoogle ? '<span class="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-black text-indigo-800 shadow-xs">G Google</span>' : ''}
              </div>
              ${email ? `<div class="text-xs font-bold text-blue-50">✉️ ${esc(email)}${school ? ` · 🏫 ${esc(school)}` : ''}</div>` : ''}
              <div class="text-xs text-blue-100">${isGoogle ? (hasLiveToken() ? 'Đã đăng ký & xác thực bằng tài khoản Google qua máy chủ.' : 'Đã đăng ký tài khoản Giáo viên bằng Google (lưu cục bộ trên trình duyệt).') : (isDemo ? 'Chế độ Demo / Offline (trên máy chủ thật xác thực JWT riêng).' : 'Đã xác thực JWT riêng qua máy chủ backend.')}</div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="if(typeof openRoleGate==='function') openRoleGate('teacher');" class="rounded-xl bg-white/18 hover:bg-white/28 border border-white/25 px-4 py-2.5 text-xs font-extrabold text-white transition">🎨 Đổi Avatar 3D</button>
            <button type="button" id="tp-logout-btn" class="rounded-xl bg-rose-500 hover:bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition">🚪 Đăng xuất</button>
          </div>
        </div>
        <div class="p-5 grid gap-3 sm:grid-cols-3 bg-[#F8FAFF]">
          <div class="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Vai trò & Phân quyền</div>
            <div class="mt-1 text-sm font-black text-[#123A83]">Quản trị lớp & Học liệu</div>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Bảo mật & Quyền riêng tư</div>
            <div class="mt-1 text-sm font-black text-[#18B98B]">Không lưu dữ liệu thật HS</div>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Trạng thái kết nối</div>
            <div class="mt-1 text-sm font-black text-[#1769E8]">${syncStatus === 'live' ? 'Đã đồng bộ MySQL' : 'Lưu cục bộ (Offline)'}</div>
          </div>
        </div>
      </div>

      <div class="tp-panel p-5 sm:p-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-sm font-black text-[#123A83]">🔑 Cấu hình Google OAuth (Google Cloud Client ID)</h4>
            <p class="text-[11px] text-slate-500 mt-0.5">Tùy chọn: nhập Google Client ID từ Google Cloud Console để bật đăng nhập Google OAuth thật ngay trên trình duyệt hoặc thêm <code>GOOGLE_CLIENT_ID</code> vào file <code>.env</code>.</p>
          </div>
          <span class="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${savedClientId ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}">${savedClientId ? '✅ Đã cấu hình Client ID' : 'Chế độ Google nội bộ'}</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <input id="tp-google-cid-input" type="text" value="${esc(savedClientId)}" placeholder="Dán Client ID (VD: 1234567890-abc.apps.googleusercontent.com)" class="flex-1 min-w-[240px] rounded-xl border border-slate-200 bg-[#F5F7FF] px-3.5 py-2 text-xs font-medium outline-none focus:border-[#1769E8] focus:bg-white" />
          <button type="button" id="tp-save-google-cid" class="rounded-xl bg-[#1769E8] hover:bg-blue-700 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition">💾 Lưu Client ID</button>
          ${savedClientId ? '<button type="button" id="tp-clear-google-cid" class="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-2 text-xs font-bold text-rose-700 transition">Xóa</button>' : ''}
        </div>
      </div>

      <div class="tp-panel p-5 sm:p-6 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h4 class="text-sm font-black text-[#123A83]">📜 Nhật ký hoạt động quản trị</h4>
          <span class="rounded-full bg-[#F5F7FF] border border-blue-100 px-2.5 py-0.5 text-[10px] font-extrabold text-[#1769E8]">${logs.length} bản ghi</span>
        </div>
        ${logs.length ? `<div class="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">${logs.map(l => `<div class="py-2.5 flex flex-wrap items-center justify-between gap-2"><div><strong class="text-[#1769E8]">${esc(l.action)}</strong> — <span class="text-slate-600">${esc(l.detail)}</span></div><span class="text-[10px] font-mono text-slate-400">${esc(l.time)}</span></div>`).join('')}</div>`
          : `<div class="rounded-xl bg-[#F5F7FF] p-4 text-center text-xs text-slate-400">Chưa có hoạt động quản trị nào được ghi nhận.</div>`}
      </div>
    </div>`;
  }

  // =========================================================================
  // MAIN PORTAL SHELL
  // =========================================================================
  let tpLiveStream = null;
  function ensureTeacherLiveStream() {
    if (tpLiveStream || !hasLiveToken() || typeof EventSource === 'undefined') return;
    try {
      tpLiveStream = new EventSource('/api/leaderboard/stream');
      tpLiveStream.addEventListener('leaderboard', () => {
        if (!isTeacherActive() || !hasLiveToken()) return;
        const tab = document.getElementById('tab-teacher');
        if (tab && !tab.classList.contains('hidden')) {
          syncFromBackend(true);
        }
      });
    } catch (_) {}
  }

  function rawRenderPortal() {
    const tab = document.getElementById('tab-teacher');
    if (!tab) return;
    ensureTeacherLiveStream();
    let shell = document.getElementById('teacher-portal-shell');
    if (!shell) {
      shell = document.createElement('div');
      shell.id = 'teacher-portal-shell';
      shell.className = 'space-y-4';
      tab.prepend(shell);
    }

    // Strict guard: students cannot access the teacher portal
    if (!isTeacherAuthorized()) {
      shell.innerHTML = `<div class="mx-auto max-w-md rounded-3xl border border-pink-200/80 bg-gradient-to-br from-white via-pink-50/40 to-purple-50/60 p-8 text-center shadow-lg space-y-4">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 text-3xl text-white shadow-md">🔐</div>
        <h2 class="text-xl font-black text-slate-900">Khu vực chỉ dành cho Giáo viên</h2>
        <p class="text-xs leading-relaxed text-slate-600">Học sinh không được phép truy cập trang này. Vui lòng đăng nhập bằng tài khoản Giáo viên để tiếp tục.</p>
        <div class="flex flex-wrap justify-center gap-2.5 pt-1">
          <button type="button" id="tp-back-home" class="rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition">← Về trang học sinh</button>
          <button type="button" id="tp-go-login" class="rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 px-6 py-2.5 text-xs font-extrabold text-white shadow-md transition">Đăng nhập Giáo viên</button>
        </div>
      </div>`;
      shell.querySelector('#tp-go-login')?.addEventListener('click', () => {
        if (typeof window.openRoleGate === 'function') window.openRoleGate();
      });
      shell.querySelector('#tp-back-home')?.addEventListener('click', () => {
        if (typeof window.switchTab === 'function') window.switchTab('home');
      });
      return;
    }

    const data = collectStudentRows();
    const contentHtml =
      activeSection === 'overview' ? renderOverview(data) :
      activeSection === 'classes' ? renderClasses(data) :
      activeSection === 'results' ? renderResults(data) :
      activeSection === 'activities' ? renderActivities() :
      activeSection === 'lessonplans' ? renderLessonPlans() :
      renderAccount();

    const activeMeta = NAV_ITEMS.find(it => it[0] === activeSection) || NAV_ITEMS[0];

    const teacherName = sessionStorage.getItem('dca_teacher_username') || 'Giáo viên';
    let newConsultCnt = 0;
    try {
      const reqs = JSON.parse(localStorage.getItem('tb_support_requests_v1') || '[]');
      newConsultCnt = Array.isArray(reqs) ? reqs.filter(r => r.status === 'new').length : 0;
    } catch (_) {}

    shell.innerHTML = `
      <div class="rounded-[24px] border border-blue-200/70 bg-white shadow-lg shadow-blue-950/5 overflow-hidden">
        <div class="border-b border-blue-100 bg-gradient-to-r from-[#F5F7FF] via-white to-[#EEF2FF] px-5 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#123A83] via-[#1769E8] to-[#8055DB] text-2xl text-white shadow-md">${activeMeta[1]}</div>
            <div class="min-w-0">
              <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-[#1769E8]">Cổng Giáo viên · Tỉnh Táo Online</div>
              <h2 class="text-xl sm:text-2xl font-black text-[#123A83] truncate leading-tight">${activeMeta[2]}</h2>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-tp-sec="overview" title="Yêu cầu tư vấn mới từ Táo Bot 3D" class="relative inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white hover:bg-blue-50 px-3 py-1.5 text-[11px] font-extrabold text-[#123A83] shadow-2xs transition">
              <span>🔔</span>
              <span class="hidden sm:inline">Thông báo</span>
              ${newConsultCnt > 0 ? `<span class="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-black text-white">${newConsultCnt}</span>` : ''}
            </button>
            <span class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold shadow-2xs ${syncStatus === 'live' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-800'}">
              ${syncStatus === 'live' ? '<span class="h-2 w-2 rounded-full bg-emerald-500"></span> MySQL Live' : '<span class="h-2 w-2 rounded-full bg-amber-400"></span> Demo / Offline'}
            </span>
            ${hasLiveToken() ? '<button type="button" id="tp-sync-now-btn" class="rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 shadow-2xs transition">🔄 Làm mới</button>' : ''}
            <button type="button" id="tp-export-csv-top" class="rounded-full bg-[#18B98B] hover:bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition">📥 Xuất CSV</button>
            <button type="button" data-tp-sec="account" title="Tài khoản giáo viên" class="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white hover:bg-blue-50 pl-1.5 pr-3 py-1 shadow-2xs transition">
              ${renderTeacherAvatar3D(26)}
              <span class="text-[11px] font-extrabold text-[#123A83] max-w-[96px] truncate">${esc(teacherName)}</span>
            </button>
          </div>
        </div>
        <div class="w-full bg-[#F5F7FF] p-4 sm:p-6 min-w-0">${contentHtml}</div>
      </div>`;

    bindEvents(shell, data);
    if (typeof window.mountTaoBotAdminPanel === 'function') {
      window.mountTaoBotAdminPanel();
    }
  }

  function bindEvents(shell, data) {
    shell.querySelectorAll('[data-tp-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSection = btn.dataset.tpSec;
        renderPortal();
        scrollPortalTop();
        if ((activeSection === 'results' || activeSection === 'overview' || activeSection === 'classes') && hasLiveToken()) {
          syncFromBackend(true);
        }
      });
    });
    shell.querySelector('#tp-sync-now-btn')?.addEventListener('click', () => syncFromBackend(true));
    shell.querySelector('#tp-export-csv-top')?.addEventListener('click', () => exportResultsCsv(filterRowsByClass(data.rows, selectedClassFilter), selectedClassFilter));
    shell.querySelector('#tp-export-csv-res')?.addEventListener('click', () => exportResultsCsv(filterRowsByClass(data.rows, selectedClassFilter), selectedClassFilter));

    // Overview
    shell.querySelector('#tp-ov-class-filter')?.addEventListener('change', (e) => { selectedClassFilter = e.target.value; renderPortal(); });

    // Classes
    shell.querySelector('#tp-create-class-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = shell.querySelector('#tp-new-cls-name').value.trim();
      const lvl = shell.querySelector('#tp-new-cls-level').value;
      const count = Math.min(60, Math.max(1, Number(shell.querySelector('#tp-new-cls-count').value) || 30));
      if (!name) return;
      const codes = generateStudentCodesList(name, count);
      const newCls = {
        id: `cls_${Date.now()}`,
        class_name: name.toUpperCase(),
        school_level: lvl,
        student_count: count,
        question_count: 20,
        invite_code: makeClassInviteCode(name),
        student_codes: codes,
        custom_questions: [],
        is_open: true,
        created_at: new Date().toLocaleDateString('vi-VN')
      };
      if (hasLiveToken()) {
        try {
          const resp = await apiFetch('/api/classes', {
            method: 'POST',
            body: JSON.stringify({ class_name: name, school_level: lvl, student_count: count, question_count: 20 })
          });
          if (resp.ok && resp.data && resp.data.id) {
            newCls.id = resp.data.id;
            if (resp.data.invite_code) newCls.invite_code = resp.data.invite_code;
            apiFetch(`/api/classes/${newCls.id}/codes`, { method: 'PUT', body: JSON.stringify({ student_codes: codes }) }).catch(() => {});
          }
        } catch (_) {}
      }
      const list = getClasses();
      list.unshift(newCls);
      writeJson(CLASSES_KEY, list);
      clsExpandCodesIdx = 0;
      logAudit('Tạo lớp học', `Lớp ${newCls.class_name} (${count} mã HS · QR ${newCls.invite_code})`);
      toast(`Đã tạo lớp ${newCls.class_name} (Mã QR: ${newCls.invite_code})!`);
      renderPortal();
    });
    shell.querySelectorAll('[data-tp-class-qr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cls = getClasses()[Number(btn.dataset.tpClassQr)];
        if (cls) openClassQrModal(cls);
      });
    });
    shell.querySelectorAll('[data-tp-class-qs]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tpClassQs);
        const cls = getClasses()[idx];
        if (cls) openClassQuestionsModal(cls, idx);
      });
    });
    shell.querySelectorAll('[data-tp-toggle-codes]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tpToggleCodes);
        clsExpandCodesIdx = clsExpandCodesIdx === idx ? null : idx;
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-print-codes]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cls = getClasses()[Number(btn.dataset.tpPrintCodes)];
        if (cls) printStudentCodes(cls);
      });
    });
    shell.querySelectorAll('[data-tp-regen-cls]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = getClasses();
        const idx = Number(btn.dataset.tpRegenCls);
        if (!list[idx]) return;
        list[idx].invite_code = makeClassInviteCode(list[idx].class_name);
        writeJson(CLASSES_KEY, list);
        logAudit('Cấp lại mã lớp', `Lớp ${list[idx].class_name}: ${list[idx].invite_code}`);
        toast(`Đã cấp lại mã lớp: ${list[idx].invite_code}`);
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-add-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = getClasses();
        const idx = Number(btn.dataset.tpAddCode);
        if (!list[idx]) return;
        const codes = Array.isArray(list[idx].student_codes) ? list[idx].student_codes : [];
        const newCode = makeStudentCode(list[idx].class_name, codes.length + 1, new Set(codes));
        codes.push(newCode);
        list[idx].student_codes = codes;
        list[idx].student_count = codes.length;
        writeJson(CLASSES_KEY, list);
        logAudit('Thêm mã học sinh', `${list[idx].class_name}: ${newCode}`);
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-regen-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [ci, si] = btn.dataset.tpRegenCode.split(':').map(Number);
        const list = getClasses();
        if (!list[ci] || !Array.isArray(list[ci].student_codes)) return;
        const old = list[ci].student_codes[si];
        const fresh = `${normSlug(list[ci].class_name).replace(/_/g, '').toUpperCase().slice(0, 5) || 'HS'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        list[ci].student_codes[si] = fresh;
        writeJson(CLASSES_KEY, list);
        logAudit('Cấp lại mã HS', `${old} → ${fresh}`);
        toast(`Đã cấp lại mã: ${old} → ${fresh}`);
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-del-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [ci, si] = btn.dataset.tpDelCode.split(':').map(Number);
        const list = getClasses();
        if (!list[ci] || !Array.isArray(list[ci].student_codes)) return;
        const removed = list[ci].student_codes.splice(si, 1)[0];
        list[ci].student_count = list[ci].student_codes.length;
        writeJson(CLASSES_KEY, list);
        logAudit('Xóa mã HS', removed || '');
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-del-cls]').forEach(btn => {
      btn.addEventListener('click', () => { clsConfirmDeleteIdx = Number(btn.dataset.tpDelCls); renderPortal(); });
    });
    shell.querySelectorAll('[data-tp-del-cls-cancel]').forEach(btn => {
      btn.addEventListener('click', () => { clsConfirmDeleteIdx = null; renderPortal(); });
    });
    shell.querySelectorAll('[data-tp-del-cls-ok]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tpDelClsOk);
        const list = getClasses();
        const removed = list.splice(idx, 1)[0];
        writeJson(CLASSES_KEY, list);
        // Remove offline student results for this class
        if (removed) {
          const off = readJson('dca_offline_results_v1', []);
          const cLower = String(removed.class_name || '').toLowerCase();
          writeJson('dca_offline_results_v1', off.filter(r => String(r.class_name || '').toLowerCase() !== cLower));
          if (selectedClassFilter.toLowerCase() === cLower) selectedClassFilter = 'ALL';
          if (hasLiveToken() && removed.id && !String(removed.id).startsWith('cls_')) {
            apiFetch(`/api/classes/${removed.id}`, { method: 'DELETE' }).catch(() => {});
          }
          logAudit('Xóa lớp & dữ liệu', removed.class_name);
        }
        clsConfirmDeleteIdx = null;
        clsExpandCodesIdx = null;
        toast('Đã xóa lớp học và dữ liệu liên quan.');
        renderPortal();
      });
    });

    // Results
    shell.querySelector('#tp-res-search')?.addEventListener('input', (e) => {
      resSearch = e.target.value;
      const pos = e.target.selectionStart || resSearch.length;
      renderPortal();
      const inp = document.getElementById('tp-res-search');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
    });
    shell.querySelector('#tp-res-class')?.addEventListener('change', (e) => { selectedClassFilter = e.target.value; renderPortal(); });
    shell.querySelector('#tp-res-sort')?.addEventListener('change', (e) => { resSort = e.target.value; renderPortal(); });
    shell.querySelectorAll('[data-tp-stu-row]').forEach(tr => {
      tr.addEventListener('click', () => {
        const row = data.rows.find(x => x.key === tr.dataset.tpStuRow);
        if (row) openStudentDetailModal(row, data.sitTitleMap);
      });
    });

    // Activities
    shell.querySelectorAll('.tp-umode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof window.setMapUnlockMode === 'function') window.setMapUnlockMode(btn.dataset.umode);
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-lock-topic]').forEach(btn => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.tpLockTopic;
        const cfg = getTopicControls();
        cfg[slug] = Object.assign({}, cfg[slug] || {}, { locked: !(cfg[slug] && cfg[slug].locked) });
        saveTopicControls(cfg);
        logAudit(cfg[slug].locked ? 'Khóa chủ đề' : 'Mở chủ đề', getTopicMeta(slug).label);
        toast(cfg[slug].locked ? `Đã khóa chủ đề ${getTopicMeta(slug).label}.` : `Đã mở chủ đề ${getTopicMeta(slug).label}.`);
        renderPortal();
      });
    });
    shell.querySelectorAll('[data-tp-deadline]').forEach(inp => {
      inp.addEventListener('change', () => {
        const slug = inp.dataset.tpDeadline;
        const cfg = getTopicControls();
        cfg[slug] = Object.assign({}, cfg[slug] || {}, { deadline: inp.value });
        saveTopicControls(cfg);
        logAudit('Đặt hạn hoàn thành', `${getTopicMeta(slug).label}: ${inp.value || 'Bỏ hạn'}`);
        toast('Đã lưu hạn hoàn thành.');
      });
    });
    shell.querySelector('#tp-act-level')?.addEventListener('change', (e) => { actLevelFilter = e.target.value; renderPortal(); });
    shell.querySelector('#tp-act-topic')?.addEventListener('change', (e) => { actTopicFilter = e.target.value; renderPortal(); });
    shell.querySelector('#tp-add-sit-btn')?.addEventListener('click', () => openSituationModal(null));
    shell.querySelectorAll('[data-tp-edit-sit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sit = getAllSituationsFor(actLevelFilter, actTopicFilter).find(s => s.id === btn.dataset.tpEditSit);
        if (sit) openSituationModal(sit);
      });
    });
    shell.querySelectorAll('[data-tp-del-sit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ov = getCustomSituations();
        ov.added = ov.added.filter(a => a.id !== btn.dataset.tpDelSit);
        saveCustomSituations(ov);
        toast('Đã xóa tình huống tùy chỉnh.');
        renderPortal();
      });
    });

    // Lesson Plans
    shell.querySelector('#lp-upload-btn')?.addEventListener('click', () => openLessonPlanModal({ mode: 'upload' }));
    shell.querySelector('#lp-add-link-btn')?.addEventListener('click', () => openLessonPlanModal({ mode: 'link' }));
    shell.querySelector('#lp-add-video-btn')?.addEventListener('click', () => openLessonPlanModal({ mode: 'video' }));
    shell.querySelector('#lp-search')?.addEventListener('input', (e) => {
      lpSearch = e.target.value;
      const pos = e.target.selectionStart || lpSearch.length;
      renderPortal();
      const inp = document.getElementById('lp-search');
      if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
    });
    shell.querySelector('#lp-filter-type')?.addEventListener('change', (e) => { lpFilterType = e.target.value; renderPortal(); });
    shell.querySelector('#lp-filter-level')?.addEventListener('change', (e) => { lpFilterLevel = e.target.value; renderPortal(); });
    shell.querySelector('#lp-filter-topic')?.addEventListener('change', (e) => { lpFilterTopic = e.target.value; renderPortal(); });
    shell.querySelectorAll('[data-lp-lvl-tab]').forEach(btn => {
      btn.addEventListener('click', () => { lpFilterLevel = btn.dataset.lpLvlTab; renderPortal(); });
    });

    const dropzone = shell.querySelector('#lp-dropzone');
    const quickInput = shell.querySelector('#lp-quick-file-input');
    if (dropzone && quickInput) {
      if (typeof window.initU432Dropzone === 'function') {
        window.initU432Dropzone(dropzone, {
          maxBytes: 60 * 1024 * 1024,
          onValidFile: (f) => openLessonPlanModal({ mode: 'upload', file: f })
        });
      } else {
        dropzone.addEventListener('click', () => quickInput.click());
        quickInput.addEventListener('change', () => {
          const f = quickInput.files && quickInput.files[0];
          if (f) openLessonPlanModal({ mode: 'upload', file: f });
          quickInput.value = '';
        });
      }
    }
    shell.querySelectorAll('[data-lp-preview]').forEach(btn => btn.addEventListener('click', () => previewLessonPlan(btn.dataset.lpPreview)));
    shell.querySelectorAll('[data-lp-download]').forEach(btn => btn.addEventListener('click', () => downloadLessonPlan(btn.dataset.lpDownload)));
    shell.querySelectorAll('[data-lp-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = getLessonPlans().find(x => x.id === btn.dataset.lpEdit);
        if (item) openLessonPlanModal({ mode: 'edit', item });
      });
    });
    shell.querySelectorAll('[data-lp-del]').forEach(btn => btn.addEventListener('click', () => { lpConfirmDeleteId = btn.dataset.lpDel; renderPortal(); }));
    shell.querySelectorAll('[data-lp-del-cancel]').forEach(btn => btn.addEventListener('click', () => { lpConfirmDeleteId = null; renderPortal(); }));
    shell.querySelectorAll('[data-lp-del-confirm]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.lpDelConfirm;
        const list = getLessonPlans();
        const item = list.find(x => x.id === id);
        saveLessonPlans(list.filter(x => x.id !== id));
        if (item && (item.sourceType === 'file' || item.sourceType === 'video')) await idbDeleteFile(id);
        lpConfirmDeleteId = null;
        logAudit('Xóa tài liệu', item?.title || id);
        toast('Đã xóa tài liệu dạy học.');
        renderPortal();
      });
    });

    // Account logout
    shell.querySelector('#tp-save-google-cid')?.addEventListener('click', () => {
      const val = (shell.querySelector('#tp-google-cid-input')?.value || '').trim();
      if (!val || !val.includes('.apps.googleusercontent.com')) {
        toast('Client ID không hợp lệ (cần có đuôi .apps.googleusercontent.com).', 'error');
        return;
      }
      try { localStorage.setItem('dca_google_client_id', val); } catch (_) {}
      logAudit('Cấu hình Google OAuth', 'Đã lưu GOOGLE_CLIENT_ID cho đăng nhập Google');
      toast('✅ Đã lưu Google Client ID! Lần đăng nhập Google tiếp theo sẽ dùng Google OAuth thật.');
      renderPortal();
    });
    shell.querySelector('#tp-clear-google-cid')?.addEventListener('click', () => {
      try { localStorage.removeItem('dca_google_client_id'); } catch (_) {}
      toast('Đã xóa Google Client ID đã lưu.');
      renderPortal();
    });
    shell.querySelector('#tp-logout-btn')?.addEventListener('click', () => {
      logAudit('Đăng xuất', 'Kết thúc phiên giáo viên');
      try {
        sessionStorage.removeItem('dca_active_role');
        sessionStorage.removeItem('dca_teacher_token');
        sessionStorage.removeItem('dca_teacher_username');
        sessionStorage.removeItem('dca_teacher_demo');
        sessionStorage.removeItem('dca_teacher_email');
        sessionStorage.removeItem('dca_teacher_school');
        sessionStorage.removeItem('dca_teacher_provider');
      } catch (_) {}
      if (typeof window.openRoleGate === 'function') window.openRoleGate();
      toast('Đã đăng xuất tài khoản Giáo viên.');
    });
  }

  function syncTopTeacherNav() {
    document.querySelectorAll('.tp-top-btn').forEach(btn => {
      const id = btn.dataset.tpTopSec;
      const isAct = id === activeSection;
      btn.className = isAct
        ? 'tp-top-btn shrink-0 rounded-full px-4 py-1.5 text-xs font-extrabold transition whitespace-nowrap bg-white text-purple-800 shadow-sm'
        : 'tp-top-btn shrink-0 rounded-full px-4 py-1.5 text-xs font-bold text-white/95 transition hover:bg-white/20 whitespace-nowrap';
    });
  }

  function bindTopTeacherNav() {
    document.querySelectorAll('.tp-top-btn').forEach(btn => {
      if (btn.dataset.tpTopBound) return;
      btn.dataset.tpTopBound = '1';
      btn.addEventListener('click', () => {
        activeSection = btn.dataset.tpTopSec || 'overview';
        if (typeof window.switchTab === 'function') window.switchTab('teacher');
        else renderPortal();
        syncTopTeacherNav();
        scrollPortalTop();
      });
    });
  }

  function renderPortal() {
    bindTopTeacherNav();
    syncTopTeacherNav();
    if (hasLiveToken() && syncDoneForToken !== getTeacherToken() && syncStatus !== 'syncing') {
      syncFromBackend(false);
    }
    return rawRenderPortal();
  }

  function scrollPortalTop() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (_) { window.scrollTo(0, 0); }
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }

  window.openTeacherSection = function (secId) {
    activeSection = secId || 'overview';
    if (typeof window.switchTab === 'function') window.switchTab('teacher');
    else renderPortal();
    syncTopTeacherNav();
    scrollPortalTop();
  };
  window.renderTeacherPortal = renderPortal;

  document.addEventListener('DOMContentLoaded', () => {
    bindTopTeacherNav();
    const tab = document.getElementById('tab-teacher');
    if (tab) {
      [...tab.children].forEach(ch => {
        if (ch.id !== 'teacher-portal-shell') ch.classList.add('hidden');
      });
    }
    renderPortal();
  });
})();
