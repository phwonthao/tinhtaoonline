// server/routes/chatbot.js — Hybrid AI + MySQL Catalog + Protected Admin Requests + Anti-Spam
const express = require('express');
let db = null;
try { db = require('../database'); } catch (_) {}

const CHAT_WINDOW_MS = 60 * 1000;
const CHAT_MAX_REQ = 10;
const LEAD_WINDOW_MS = 5 * 60 * 1000;
const LEAD_MAX_REQ = 5;
const chatHits = new Map();
const leadHits = new Map();

function checkRateLimit(store, ip, windowMs, maxReq) {
  const now = Date.now();
  const list = (store.get(ip) || []).filter(ts => now - ts < windowMs);
  if (list.length >= maxReq) {
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000));
    store.set(ip, list);
    return { limited: true, retryAfterSec };
  }
  list.push(now);
  store.set(ip, list);
  return { limited: false, remaining: maxReq - list.length };
}

let tableReady = false;
async function ensureRequestsTable() {
  if (tableReady || !db) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS chatbot_support_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        phone VARCHAR(24) NOT NULL,
        content TEXT NOT NULL,
        consent TINYINT(1) NOT NULL DEFAULT 1,
        status ENUM('new', 'contacted', 'resolved') NOT NULL DEFAULT 'new',
        role VARCHAR(24) DEFAULT 'teacher',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    tableReady = true;
  } catch (_) {}
}

async function fetchCatalogSummary() {
  if (!db) return '';
  try {
    const [topics] = await db.query('SELECT id, slug, land_name, title FROM topics ORDER BY order_index ASC LIMIT 10');
    const [qCounts] = await db.query('SELECT school_level, COUNT(*) AS total FROM questions GROUP BY school_level');
    const tList = (topics || []).map(t => `${t.land_name || t.title} (${t.slug})`).join('; ');
    const levelLabelMap = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
    const qList = (qCounts || []).map(r => `${levelLabelMap[r.school_level] || r.school_level}: ${r.total} câu`).join(', ');
    return `Danh mục học liệu trong CSDL MySQL: 5 Vùng [${tList || 'Pháo Đài Mật Khẩu, Chợ Tin Giả, Kho Lưu Trữ Cá Nhân, Quảng Trường Giao Tiếp, Thư Viện Sáng Tạo'}]; Ngân hàng câu hỏi [${qList || '60 câu hỏi 3 cấp học'}]; 5 vòng game bản đồ tương tác; Cẩm nang 62 trang.`;
  } catch (_) {
    return '';
  }
}

const URGENT_RE = /(tống tiền|đe dọa|bắt nạt|xâm hại|lộ ảnh|ảnh nhạy cảm|quấy rối|gặp người lạ|cầu cứu|tự hại|bị lừa|mất tiền|111)/i;
const PII_RE = /(\b0\d{9,10}\b|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}|mật khẩu (của em|của mình|là)\s*[:=])/i;

function buildSystemPrompt(role, level, catalogSummary) {
  const levelLabel = level === 'primary' ? 'Tiểu học (dễ hiểu, ngắn gọn, thân thiện)'
    : level === 'high' ? 'THPT (sâu sắc, thực tế, tôn trọng)'
    : 'THCS (rõ ràng, gần gũi, thực hành tốt)';

  const base = role === 'teacher'
    ? 'Bạn là Táo Bot 3D — trợ lý giáo dục Công dân số của Tỉnh Táo Online dành cho GIÁO VIÊN. Trả lời bằng tiếng Việt ngắn gọn, rõ ý. Hỗ trợ gợi ý câu hỏi thảo luận, tạo phòng QR, xem kết quả, xử lý sự cố học sinh.'
    : `Bạn là Táo Bot 3D — robot trợ lý an toàn số của Tỉnh Táo Online dành cho HỌC SINH cấp ${levelLabel}. Trả lời bằng tiếng Việt ngắn gọn (tối đa 5-6 câu), ấm áp. Phân tích dấu hiệu lừa đảo, mật khẩu, quyền riêng tư, ứng xử mạng, bản quyền số và 5 nút an toàn. Không hỏi thông tin cá nhân thật. Khi có dấu hiệu nguy hiểm/bắt nạt/xâm hại, trấn an và nhắc gọi Tổng đài 111.`;

  return catalogSummary ? `${base}\n${catalogSummary}` : base;
}

let cachedWorkingModel = { keyPrefix: '', model: '', expiresAt: 0 };

async function discoverGeminiModels(apiKey) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json().catch(() => ({}));
    const list = Array.isArray(data?.models) ? data.models : [];
    const usable = list
      .filter(m =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        typeof m.name === 'string' &&
        /^models\/gemini-/i.test(m.name) &&
        !/(embedding|imagen|veo|tts|audio|live|vision|aqa|robotics|computer-use|image|thinking-exp-01)/i.test(m.name)
      )
      .map(m => m.name.replace(/^models\//, ''));

    // Ưu tiên các model flash / flash-lite ổn định & mới nhất
    const score = (name) => {
      let s = 0;
      if (/flash-lite/i.test(name)) s += 30;
      else if (/flash/i.test(name)) s += 25;
      else if (/pro/i.test(name)) s += 10;
      if (/latest/i.test(name)) s += 12;
      if (/2\.5/i.test(name)) s += 20;
      else if (/3(\.0)?/i.test(name)) s += 18;
      else if (/2\.0/i.test(name)) s += 8;
      if (/preview|exp/i.test(name)) s -= 4;
      return s;
    };
    return usable.sort((a, b) => score(b) - score(a));
  } catch (_) {
    return [];
  }
}

function createChatbotRouter(requireTeacher) {
  const router = express.Router();
  const guardTeacher = typeof requireTeacher === 'function'
    ? requireTeacher
    : (_req, res) => res.status(401).json({ ok: false, error: 'Yêu cầu đăng nhập quản trị.' });

  // POST /api/chatbot — Chat with anti-spam + MySQL catalog lookup + Gemini AI / Offline fallback
  router.post('/', async (req, res) => {
    try {
      const ip = req.ip || req.socket?.remoteAddress || 'unknown';
      const rl = checkRateLimit(chatHits, ip, CHAT_WINDOW_MS, CHAT_MAX_REQ);
      if (rl.limited) {
        return res.status(429).json({
          ok: false,
          rateLimited: true,
          retryAfterSec: rl.retryAfterSec,
          error: `Bạn gửi tin nhắn quá nhanh. Vui lòng đợi ${rl.retryAfterSec} giây rồi thử lại nhé!`
        });
      }

      const rawMsg = String(req.body?.message || '').trim();
      if (!rawMsg) return res.status(400).json({ ok: false, error: 'Vui lòng nhập câu hỏi.' });

      const message = rawMsg.slice(0, 1000);
      const role = req.body?.role === 'teacher' ? 'teacher' : 'student';
      const level = ['primary', 'secondary', 'high'].includes(req.body?.level) ? req.body.level : 'secondary';
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

      const urgent111 = URGENT_RE.test(message);
      const piiWarning = PII_RE.test(message);
      const catalogSummary = await fetchCatalogSummary();

      let apiKey = (process.env.GEMINI_API_KEY || '').trim();
      let model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite').trim();
      if (db) {
        try {
          const [cfgRows] = await db.query(
            "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('gemini_api_key', 'gemini_model')"
          );
          (cfgRows || []).forEach(r => {
            if (r.setting_key === 'gemini_api_key' && r.setting_value && r.setting_value.trim()) apiKey = r.setting_value.trim();
            if (r.setting_key === 'gemini_model' && r.setting_value && r.setting_value.trim()) model = r.setting_value.trim();
          });
        } catch (_) {}
      }
      if (!model || /^gemini-3\.5/i.test(model)) {
        model = 'gemini-2.5-flash';
      }

      if (!apiKey) {
        return res.json({ ok: false, fallback: true, mode: 'offline', reason: 'no_api_key', urgent111, piiWarning, catalogSummary });
      }

      // Chuẩn hóa lịch sử hội thoại đúng quy tắc Gemini API:
      // 1) Bắt đầu bằng 'user' (loại bỏ câu chào 'model' ở đầu)
      // 2) Không lặp trùng tin nhắn hiện tại ở cuối history
      // 3) Các lượt 'user' và 'model' phải xen kẽ nghiêm ngặt
      const rawTurns = [];
      for (const h of history) {
        if (!h || !h.text) continue;
        const txt = String(h.text).trim().slice(0, 600);
        if (!txt) continue;
        rawTurns.push({ role: h.sender === 'bot' ? 'model' : 'user', text: txt });
      }
      if (rawTurns.length && rawTurns[rawTurns.length - 1].role === 'user' && rawTurns[rawTurns.length - 1].text === message) {
        rawTurns.pop();
      }
      rawTurns.push({ role: 'user', text: message });

      while (rawTurns.length > 1 && rawTurns[0].role !== 'user') {
        rawTurns.shift();
      }

      const contents = [];
      for (const turn of rawTurns) {
        const last = contents[contents.length - 1];
        if (last && last.role === turn.role) {
          last.parts[0].text += `\n${turn.text}`;
        } else {
          contents.push({ role: turn.role, parts: [{ text: turn.text }] });
        }
      }

      const callModel = async (mName) => {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 14000);
        try {
          const apiRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: buildSystemPrompt(role, level, catalogSummary) }] },
              contents,
              generationConfig: { temperature: 0.45, maxOutputTokens: 640 }
            })
          });
          clearTimeout(timer);
          return apiRes;
        } catch (fetchErr) {
          clearTimeout(timer);
          throw fetchErr;
        }
      };

      const keyPrefix = apiKey.slice(0, 10);
      const cached = (cachedWorkingModel.keyPrefix === keyPrefix && cachedWorkingModel.expiresAt > Date.now())
        ? cachedWorkingModel.model
        : '';

      const initialCandidates = [...new Set([
        cached,
        model,
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-flash-latest'
      ].filter(Boolean))];

      const tried = [];
      let lastErrReason = 'api_error';
      let stopAll = false;

      const tryList = async (modelsToTry) => {
        for (const mName of modelsToTry) {
          if (stopAll) break;
          try {
            const apiRes = await callModel(mName);
            if (!apiRes.ok) {
              const errBody = await apiRes.json().catch(() => ({}));
              const errMsg = errBody?.error?.message || `HTTP ${apiRes.status}`;
              console.warn(`[Chatbot Gemini] Model ${mName} failed (${apiRes.status}):`, errMsg);
              tried.push(`${mName}:${apiRes.status}`);
              lastErrReason = `http_${apiRes.status}`;
              if (apiRes.status === 403 || /api key not valid|invalid api key/i.test(errMsg)) {
                stopAll = true;
                break;
              }
              continue;
            }
            const data = await apiRes.json();
            const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
            if (reply) {
              cachedWorkingModel = { keyPrefix, model: mName, expiresAt: Date.now() + 30 * 60 * 1000 };
              if (db && mName !== model) {
                db.query(
                  "INSERT INTO site_settings (setting_key, setting_value) VALUES ('gemini_model', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
                  [mName]
                ).catch(() => {});
              }
              return { ok: true, mode: 'ai', model: mName, reply, urgent111, piiWarning };
            }
            tried.push(`${mName}:empty`);
          } catch (callErr) {
            const reason = callErr?.name === 'AbortError' ? 'timeout' : 'network_error';
            console.warn(`[Chatbot Gemini] Model ${mName} error:`, reason);
            tried.push(`${mName}:${reason}`);
            lastErrReason = reason;
          }
        }
        return null;
      };

      let aiOutput = await tryList(initialCandidates);
      if (!aiOutput && !stopAll) {
        // Tự động khám phá danh sách model thực tế đang bật trên API Key này
        const discovered = await discoverGeminiModels(apiKey);
        const remaining = discovered.filter(m => !initialCandidates.includes(m)).slice(0, 4);
        if (remaining.length > 0) {
          aiOutput = await tryList(remaining);
        }
      }

      if (aiOutput) return res.json(aiOutput);

      return res.json({ ok: false, fallback: true, mode: 'offline', reason: lastErrReason, tried: tried.slice(0, 8), urgent111, piiWarning });
    } catch (_) {
      return res.json({ ok: false, fallback: true, mode: 'offline' });
    }
  });

  // POST /api/chatbot/requests — Chỉ dành cho phụ huynh/giáo viên gửi liên hệ (không thu thập SĐT học sinh)
  router.post('/requests', async (req, res) => {
    try {
      const ip = req.ip || req.socket?.remoteAddress || 'unknown';
      const rl = checkRateLimit(leadHits, ip, LEAD_WINDOW_MS, LEAD_MAX_REQ);
      if (rl.limited) {
        return res.status(429).json({ ok: false, error: `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${rl.retryAfterSec} giây.` });
      }

      const role = req.body?.role === 'teacher' ? 'teacher' : 'student';
      if (role === 'student') {
        return res.status(403).json({
          ok: false,
          error: 'Hệ thống không thu thập họ tên thật hay số điện thoại của học sinh. Nếu cần hỗ trợ khẩn cấp, em hãy gọi Tổng đài 111 hoặc báo thầy cô, bố mẹ nhé!'
        });
      }

      const fullName = String(req.body?.fullName || '').trim().slice(0, 120);
      const phone = String(req.body?.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
      const content = String(req.body?.content || '').trim().slice(0, 1500);
      const consent = Boolean(req.body?.consent);

      if (!fullName || !phone || phone.length < 9 || !content || !consent) {
        return res.status(400).json({ ok: false, error: 'Vui lòng nhập đầy đủ họ tên, số điện thoại hợp lệ, nội dung và tích xác nhận đồng ý.' });
      }

      await ensureRequestsTable();
      if (!db) {
        return res.status(201).json({ ok: true, stored: 'local_only' });
      }
      const [result] = await db.query(
        'INSERT INTO chatbot_support_requests (full_name, phone, content, consent, status, role) VALUES (?, ?, ?, ?, ?, ?)',
        [fullName, phone, content, 1, 'new', role]
      );
      return res.status(201).json({
        ok: true,
        request: {
          id: result.insertId,
          fullName,
          phone,
          content,
          consent: true,
          status: 'new',
          role,
          createdAt: new Date().toISOString()
        }
      });
    } catch (_) {
      return res.status(500).json({ ok: false, error: 'Không thể lưu yêu cầu tư vấn.' });
    }
  });

  // GET /api/chatbot/requests — Đã bảo vệ bằng JWT giáo viên/admin
  router.get('/requests', guardTeacher, async (req, res) => {
    try {
      await ensureRequestsTable();
      if (!db) return res.json({ ok: true, requests: [] });

      const q = String(req.query?.q || '').trim();
      const status = String(req.query?.status || '').trim();
      const where = [];
      const params = [];

      if (['new', 'contacted', 'resolved'].includes(status)) {
        where.push('status = ?');
        params.push(status);
      }
      if (q) {
        where.push('(full_name LIKE ? OR phone LIKE ? OR content LIKE ?)');
        const like = `%${q}%`;
        params.push(like, like, like);
      }

      const sql = `SELECT id, full_name, phone, content, consent, status, role, created_at FROM chatbot_support_requests ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 300`;
      const [rows] = await db.query(sql, params);
      return res.json({
        ok: true,
        requests: (rows || []).map(r => ({
          id: r.id,
          fullName: r.full_name,
          phone: r.phone,
          content: r.content,
          consent: Boolean(r.consent),
          status: r.status,
          role: r.role,
          createdAt: r.created_at
        }))
      });
    } catch (_) {
      return res.json({ ok: true, requests: [] });
    }
  });

  // PATCH /api/chatbot/requests/:id — Đã bảo vệ bằng JWT giáo viên/admin
  router.patch('/requests/:id', guardTeacher, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const status = String(req.body?.status || '').trim();
      if (!id || !['new', 'contacted', 'resolved'].includes(status)) {
        return res.status(400).json({ ok: false, error: 'Trạng thái không hợp lệ.' });
      }
      await ensureRequestsTable();
      if (db) {
        await db.query('UPDATE chatbot_support_requests SET status = ? WHERE id = ?', [status, id]);
      }
      return res.json({ ok: true, id, status });
    } catch (_) {
      return res.status(500).json({ ok: false, error: 'Không thể cập nhật trạng thái.' });
    }
  });

  // GET /api/chatbot/requests/export.csv — Đã bảo vệ bằng JWT giáo viên/admin
  router.get('/requests/export.csv', guardTeacher, async (req, res) => {
    try {
      await ensureRequestsTable();
      const statusLabel = { new: 'Mới', contacted: 'Đã liên hệ', resolved: 'Đã xử lý' };
      let rows = [];
      if (db) {
        const [r] = await db.query('SELECT id, full_name, phone, content, consent, status, created_at FROM chatbot_support_requests ORDER BY created_at DESC LIMIT 1000');
        rows = r || [];
      }
      const csvEsc = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
      const lines = [['STT', 'Họ tên', 'Số điện thoại', 'Nội dung tư vấn', 'Trạng thái', 'Đồng ý liên hệ', 'Thời gian gửi'].map(csvEsc).join(',')];
      rows.forEach((r, i) => {
        lines.push([
          i + 1,
          r.full_name,
          `'${r.phone}`,
          r.content,
          statusLabel[r.status] || r.status,
          r.consent ? 'Đã đồng ý' : 'Chưa',
          new Date(r.created_at).toLocaleString('vi-VN')
        ].map(csvEsc).join(','));
      });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="yeu-cau-tu-van-tao-bot.csv"');
      return res.send('\uFEFF' + lines.join('\r\n'));
    } catch (_) {
      return res.status(500).send('Export failed');
    }
  });

  return router;
}

module.exports = createChatbotRouter;
