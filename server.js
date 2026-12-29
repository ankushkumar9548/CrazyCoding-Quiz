/**
 * ====================================================================
 *  CrazyCoding Quiz — Live JSON Database & Web Server
 *  Created for: Mr. Ankush (Assistant Professor, CSE)
 *  Pure Node.js (Zero external dependencies needed!)
 * ====================================================================
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');

let Client, LocalAuth, MessageMedia, QRCode;
try {
  ({ Client, LocalAuth, MessageMedia } = require('whatsapp-web.js'));
  QRCode = require('qrcode');
} catch (e) {
  console.warn('[WA BRIDGE] Optional whatsapp-web.js/qrcode not loaded:', e.message);
}

let buildOfficialReportCardPngBuffer = null;
try {
  ({ buildOfficialReportCardPngBuffer } = require('./report_card_image.js'));
} catch (e) {
  console.warn('[REPORT CARD IMG] report_card_image.js not loaded:', e.message);
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'students_database.json');
const REMINDER_CONFIG_FILE = path.join(__dirname, 'reminders_config.json');
const REMINDER_LOG_FILE = path.join(__dirname, 'reminders_log.json');
const DELETED_RECORDS_FILE = path.join(__dirname, 'deleted_records.json');

function isSyntheticFallbackId(id) {
  const n = Number(id);
  return !Number.isFinite(n) || n <= 0 || (n >= 1700000000000 && n < 1700000100000);
}
function normDelTime(t) {
  const s = String(t || '').trim().toLowerCase();
  if (!s || s === '\u2014' || s === '-') return '';
  const m = s.match(/^(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (m) {
    const a = Number(m[1]);
    const b = String(Number(m[2])).padStart(2, '0');
    if (m[3] !== undefined && Number(m[3]) !== 0) return `${a}:${b}:${String(Number(m[3])).padStart(2, '0')}`;
    return `${a}:${b}`;
  }
  const ms = s.match(/^(\d+)m\s*(\d+)s$/);
  if (ms) return `${Number(ms[1])}:${String(Number(ms[2])).padStart(2, '0')}`;
  return s.replace(/\s+/g, '');
}
function normDelSubj(s) {
  return String(s || '').toLowerCase().replace(/[\u2013\u2014\u2022\-]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function makeDeleteSig(rec) {
  if (!rec || typeof rec !== 'object') return '';
  const q = String(rec.quid || '').trim().toLowerCase();
  const n = String(rec.name || '').trim().toLowerCase();
  const sj = normDelSubj(rec.subject || rec.subjectFull || '');
  const sc = Number(rec.score !== undefined ? rec.score : rec.correct) || 0;
  const tot = Number(rec.total) || 0;
  const tm = normDelTime(rec.timeTaken || '');
  return `${q}|${n}|${sj}|${sc}|${tot}|${tm}`;
}
function loadDeletedStore() {
  try {
    if (fs.existsSync(DELETED_RECORDS_FILE)) {
      const p = JSON.parse(fs.readFileSync(DELETED_RECORDS_FILE, 'utf8') || '{}');
      return {
        ids: Array.isArray(p.ids) ? p.ids.map(String) : [],
        sigs: Array.isArray(p.sigs) ? p.sigs.map(String) : []
      };
    }
  } catch (e) {}
  return { ids: [], sigs: [] };
}
function saveDeletedStore(store) {
  const clean = {
    ids: Array.from(new Set((store.ids || []).map(String))),
    sigs: Array.from(new Set((store.sigs || []).filter(Boolean).map(String)))
  };
  fs.writeFileSync(DELETED_RECORDS_FILE, JSON.stringify(clean, null, 2), 'utf8');
  return clean;
}
function isDeletedOnServer(rec, delStore) {
  if (!rec || !delStore) return false;
  const idStr = rec.id !== undefined && rec.id !== null ? String(rec.id) : '';
  if (idStr && !isSyntheticFallbackId(idStr) && delStore.ids.includes(idStr)) return true;
  const sig = makeDeleteSig(rec);
  if (sig && delStore.sigs.includes(sig)) return true;
  return false;
}
const WA_AUTH_DIR = path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'CrazyCodingQuiz_WA_Auth');
const WA_LINKED_FLAG = path.join(WA_AUTH_DIR, '.wa_linked');
const waSendingKeys = new Set();

function getWaDedupKeys(digits, quid) {
  const keys = [];
  if (digits) keys.push(`phone:${digits}`);
  const normQuid = String(quid || '').trim().toLowerCase();
  if (normQuid && normQuid !== 'n/a' && normQuid !== 'unknown' && normQuid !== 'result') {
    keys.push(`quid:${normQuid}`);
  }
  return keys;
}

const GOOGLE_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwth1hNMrJs12-t9cqvTcgnV9WtiJie2TGSdebFOcwHsuQFpZ5gKba3KnEcTQ-523I/exec';

function findBrowserExecutable() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome'
  ];
  return candidates.find(p => fs.existsSync(p)) || undefined;
}

let waClient = null;
const waState = {
  available: !!(Client && LocalAuth && MessageMedia && QRCode),
  status: 'disconnected',
  qrDataUrl: null,
  phoneName: '',
  phoneNumber: '',
  lastError: ''
};

function ensureWhatsAppClient() {
  if (!waState.available) {
    waState.status = 'error';
    waState.lastError = 'whatsapp-web.js / qrcode package missing';
    return null;
  }
  if (waClient) return waClient;

  waState.status = 'initializing';
  waState.lastError = '';
  const execPath = findBrowserExecutable();
  console.log('[WA BRIDGE] Launching browser:', execPath || 'default');
  waClient = new Client({
    authStrategy: new LocalAuth({ dataPath: WA_AUTH_DIR }),
    authTimeoutMs: 90000,
    qrMaxRetries: 5,
    puppeteer: {
      executablePath: execPath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-blink-features=AutomationControlled'
      ]
    }
  });

  waClient.on('loading_screen', (pct, msg) => {
    console.log(`[WA BRIDGE] Loading WhatsApp Web: ${pct}% ${msg || ''}`);
  });

  waClient.on('qr', async (qr) => {
    try {
      waState.qrDataUrl = await QRCode.toDataURL(qr, { width: 260, margin: 2 });
      waState.status = 'qr';
      waState.lastError = '';
      console.log('[WA BRIDGE] QR ready — scan inside Admin Dashboard.');
    } catch (err) {
      waState.lastError = err.message;
    }
  });

  waClient.on('authenticated', () => {
    waState.qrDataUrl = null;
    waState.status = 'initializing';
    try {
      fs.mkdirSync(WA_AUTH_DIR, { recursive: true });
      fs.writeFileSync(WA_LINKED_FLAG, '1', 'utf8');
    } catch (e) {}
    console.log('[WA BRIDGE] WhatsApp authenticated, loading chats...');
  });

  waClient.on('ready', () => {
    waState.qrDataUrl = null;
    waState.status = 'ready';
    waState.lastError = '';
    try {
      fs.mkdirSync(WA_AUTH_DIR, { recursive: true });
      fs.writeFileSync(WA_LINKED_FLAG, '1', 'utf8');
    } catch (e) {}
    const info = waClient && waClient.info ? waClient.info : {};
    waState.phoneName = info.pushname || 'Professor WhatsApp';
    waState.phoneNumber = info.wid && info.wid.user ? info.wid.user : '';
    console.log(`[WA BRIDGE] Ready! Connected as ${waState.phoneName} (${waState.phoneNumber})`);
  });

  waClient.on('auth_failure', (msg) => {
    waState.status = 'error';
    waState.lastError = 'Auth failed: ' + (msg || 'Please reconnect');
    waState.qrDataUrl = null;
    try { fs.rmSync(WA_LINKED_FLAG, { force: true }); } catch (e) {}
    waClient = null;
  });

  waClient.on('disconnected', (reason) => {
    console.warn('[WA BRIDGE] Disconnected:', reason);
    waState.status = 'disconnected';
    waState.qrDataUrl = null;
    waState.phoneName = '';
    waState.phoneNumber = '';
    try { fs.rmSync(WA_LINKED_FLAG, { force: true }); } catch (e) {}
    const dead = waClient;
    waClient = null;
    if (dead && typeof dead.destroy === 'function') {
      dead.destroy().catch(() => {});
    }
  });

  waClient.initialize().catch(err => {
    console.error('[WA BRIDGE] Init error:', err);
    waState.status = 'error';
    waState.lastError = err.message || String(err);
    const dead = waClient;
    waClient = null;
    if (dead && typeof dead.destroy === 'function') {
      dead.destroy().catch(() => {});
    }
  });

  return waClient;
}

if (fs.existsSync(WA_LINKED_FLAG) && waState.available) {
  setTimeout(() => ensureWhatsAppClient(), 1200);
}

process.on('unhandledRejection', (err) => {
  const msg = err && err.message ? err.message : String(err || 'Async error');
  console.warn('[SERVER GUARD] Unhandled rejection:', msg);
  if (/wait|timeout|auth|target closed|session closed|puppeteer/i.test(msg)) {
    waState.status = 'error';
    waState.lastError = 'WhatsApp Web connect timeout — dubara Connect WhatsApp click karein.';
    waState.qrDataUrl = null;
    waClient = null;
  }
});

process.on('uncaughtException', (err) => {
  const msg = err && err.message ? err.message : String(err || 'Server exception');
  console.warn('[SERVER GUARD] Uncaught exception:', msg);
  if (/wait|timeout|auth|target closed|session closed|puppeteer/i.test(msg)) {
    waState.status = 'error';
    waState.lastError = 'WhatsApp Web connect timeout — dubara Connect WhatsApp click karein.';
    waState.qrDataUrl = null;
    waClient = null;
  }
});

function fetchJsonWithRedirects(targetUrl, maxHops = 5) {
  return new Promise(resolve => {
    const visit = (urlStr, hopsLeft) => {
      if (!urlStr || hopsLeft < 0) return resolve([]);
      try {
        const parsed = new URL(urlStr);
        const mod = parsed.protocol === 'http:' ? http : https;
        const req = mod.get(urlStr, { timeout: 8000 }, res => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            return visit(res.headers.location, hopsLeft - 1);
          }
          let raw = '';
          res.on('data', c => { raw += c; });
          res.on('end', () => {
            try {
              const trimmed = raw.trim();
              if (!trimmed || (trimmed[0] !== '[' && trimmed[0] !== '{')) return resolve([]);
              const json = JSON.parse(trimmed);
              resolve(Array.isArray(json) ? json : []);
            } catch (e) { resolve([]); }
          });
        });
        req.on('error', () => resolve([]));
        req.on('timeout', () => { req.destroy(); resolve([]); });
      } catch (e) { resolve([]); }
    };
    visit(targetUrl, maxHops);
  });
}

function pdfCleanAscii(str) {
  return String(str || '')
    .replace(/[\u2013\u2014\u2022]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pdfEscape(str) {
  return pdfCleanAscii(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function normalizeServerRecord(row, idx = 0) {
  if (!row || typeof row !== 'object') return null;
  const rawPct = String(row.percent !== undefined ? row.percent : (row.pct !== undefined ? row.pct : '0')).replace('%', '').trim();
  const score = Number(row.score !== undefined ? row.score : row.correct) || 0;
  const total = Number(row.total) || 50;
  let pct = parseFloat(rawPct);
  if (Number.isNaN(pct)) pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const subjStr = String(row.subject || row.subjectFull || '').trim();
  const codeMatch = subjStr.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
  const subjectCode = String(row.subjectCode || (codeMatch ? codeMatch[1].toUpperCase() : '')).trim();
  return Object.assign({}, row, {
    id: row.id || (Date.parse(row.timestamp) || (1700000000000 + idx)),
    quid: String(row.quid !== undefined && row.quid !== null ? row.quid : 'N/A').trim(),
    name: String(row.name || 'Student').trim(),
    section: String(row.section || 'I').trim(),
    phone: String(row.phone || '').trim(),
    semester: row.semester ? Number(row.semester) : (row.semester || ''),
    subjectCode,
    subjectTitle: String(row.subjectTitle || '').trim(),
    unitLabel: String(row.unitLabel || '').trim(),
    subject: subjStr,
    subjectFull: String(row.subjectFull || subjStr).trim(),
    score,
    total,
    percent: Math.round(pct),
    status: String(row.status || (Math.round(pct) >= 40 ? 'PASSED' : 'FAILED')).trim(),
    timeTaken: String(row.timeTaken || '-').trim(),
    tabSwitches: Number(row.tabSwitches) || 0
  });
}

function buildOfficialResultPdfBuffer(primary, quizzes) {
  const list = Array.isArray(quizzes) && quizzes.length ? quizzes : [primary];
  const score = primary.score ?? 0;
  const total = primary.total || 50;
  const pct = Math.max(0, Math.min(100, Number(primary.percent ?? 0) || 0));
  const isPass = primary.status === 'PASSED';

  // Compact A5 portrait (148 x 210 mm = 420 x 595 pt)
  const W = 420;
  const H = 595;
  const M = 18; // page margin
  const CW = W - M * 2; // 384pt content width

  const ops = [];
  // Overall status: PASSED only when ALL 5 units are passed (>= 40%), otherwise PENDING
  const overallPassedSet = new Set();
  list.forEach(qRow => {
    const qPass = qRow.status === 'PASSED' || Number(qRow.percent) >= 40;
    if (!qPass) return;
    const raw = `${qRow.unitLabel || ''} | ${qRow.subject || ''} | ${qRow.subjectFull || ''}`;
    if (/all\s*units|i\s*[-]\s*v/i.test(raw)) {
      ['I', 'II', 'III', 'IV', 'V'].forEach(u => overallPassedSet.add(u));
    } else {
      if (/\bIII\b/i.test(raw)) overallPassedSet.add('III');
      if (/\bIV\b/i.test(raw)) overallPassedSet.add('IV');
      if (/\bII\b/i.test(raw)) overallPassedSet.add('II');
      if (/\bV\b/i.test(raw)) overallPassedSet.add('V');
      if (/\bI\b/i.test(raw)) overallPassedSet.add('I');
    }
  });
  const isAllUnitsPassed = isPass && overallPassedSet.size === 5;
  const accentRgb = isAllUnitsPassed ? [0.06, 0.72, 0.51] : (isPass ? [0.85, 0.47, 0.02] : [0.90, 0.25, 0.28]);
  const accentDark = isAllUnitsPassed ? [0.02, 0.47, 0.34] : (isPass ? [0.70, 0.32, 0.04] : [0.73, 0.11, 0.11]);
  const accentBg = isAllUnitsPassed ? [0.93, 0.99, 0.96] : (isPass ? [1.00, 0.97, 0.92] : [1.00, 0.95, 0.95]);
  const headerBadgeText = isAllUnitsPassed ? 'PASSED' : 'PENDING';

  const fillRect = (x, y, w, h, rgb) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} rg ${x} ${y} ${w} ${h} re f`);
  };
  const strokeRect = (x, y, w, h, rgb, lw = 0.7) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} RG ${lw} w ${x} ${y} ${w} ${h} re S`);
  };
  const drawText = (font, size, x, y, text, rgb = [0.06, 0.09, 0.16]) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} rg`);
    ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscape(text)}) Tj ET`);
  };
  const drawLine = (x1, y1, x2, y2, rgb, lw = 0.5) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} RG ${lw} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Subtle card frame
  fillRect(0, 0, W, H, [1, 1, 1]);
  strokeRect(12, 12, W - 24, H - 24, [0.82, 0.86, 0.91], 0.9);

  // Header Banner (Navy + Pass/Fail accent stripe)
  fillRect(M, 508, CW, 69, [0.06, 0.10, 0.21]);
  fillRect(M, 504, CW, 4, accentRgb);
  drawText('F2', 8, M + 12, 560, 'CRAZYCODING  |  B.TECH CSE QUIZ PORTAL', [0.56, 0.78, 0.99]);
  drawText('F2', 16, M + 12, 538, 'RESULT REPORT CARD', [1, 1, 1]);
  drawText('F1', 8, M + 12, 519, 'Evaluator: Mr. Ankush  (Asst. Prof., CSE)', [0.82, 0.87, 0.94]);

  // Status Pill Badge inside header (top-right)
  fillRect(W - M - 84, 535, 72, 24, accentRgb);
  drawText('F2', 9.5, W - M - (headerBadgeText === 'PASSED' ? 68 : 71), 543, headerBadgeText, [1, 1, 1]);
  drawText('F1', 7.2, W - M - 82, 524, `${overallPassedSet.size}/5 Units Passed`, [0.82, 0.87, 0.94]);
  drawText('F1', 7.0, W - M - 82, 514, pdfCleanAscii(String(primary.timestamp || '')).slice(0, 18), [0.72, 0.78, 0.88]);

  // Compact 2-Column Student Profile Card
  fillRect(M, 434, CW, 60, [0.97, 0.98, 0.99]);
  strokeRect(M, 434, CW, 60, [0.84, 0.88, 0.93], 0.7);
  drawLine(M + 205, 442, M + 205, 486, [0.88, 0.91, 0.95], 0.6);

  drawText('F2', 6.8, M + 10, 482, 'STUDENT NAME', [0.42, 0.48, 0.57]);
  drawText('F2', 10.5, M + 10, 469, pdfCleanAscii(primary.name || 'Student').slice(0, 28));
  drawText('F2', 6.8, M + 10, 454, 'SECTION', [0.42, 0.48, 0.57]);
  drawText('F1', 9, M + 10, 442, `Section ${primary.section || 'I'}`);

  drawText('F2', 6.8, M + 216, 482, 'QUIZ ID (QUID)', [0.42, 0.48, 0.57]);
  drawText('F2', 10.5, M + 216, 469, pdfCleanAscii(primary.quid || 'N/A').slice(0, 20), [0.12, 0.25, 0.55]);
  drawText('F2', 6.8, M + 216, 454, 'WHATSAPP', [0.42, 0.48, 0.57]);
  drawText('F1', 9, M + 216, 442, pdfCleanAscii(primary.phone || 'N/A').slice(0, 18));

  // Hero Score Card with Progress Bar
  fillRect(M, 358, CW, 66, accentBg);
  strokeRect(M, 358, CW, 66, accentRgb, 0.9);
  drawText('F2', 7, M + 12, 411, 'LATEST ATTEMPT SUMMARY', accentDark);
  drawText('F2', 9.2, M + 12, 396, pdfCleanAscii(primary.subjectFull || primary.subject || 'Quiz').slice(0, 44));
  drawText('F1', 8, M + 12, 381, `Time: ${primary.timeTaken || '-'}   |   Tab Switches: ${primary.tabSwitches || 0}`, [0.33, 0.40, 0.48]);

  // Big Score + % on right
  drawText('F2', 19, W - M - 108, 393, `${score}/${total}`, accentDark);
  drawText('F2', 10, W - M - 44, 397, `${pct}%`, accentDark);

  // Visual progress bar inside score card
  const barX = M + 12;
  const barY = 366;
  const barW = CW - 24;
  const barFill = Math.max(2, Math.round((barW * pct) / 100));
  fillRect(barX, barY, barW, 6, [0.85, 0.89, 0.93]);
  fillRect(barX, barY, barFill, 6, accentRgb);

  // Compact Attempt History Table
  let y = 338;
  drawText('F2', 8.5, M, y, `ATTEMPT HISTORY (${list.length} Quiz${list.length === 1 ? '' : 'zes'})`, [0.12, 0.16, 0.25]);
  y -= 15;
  fillRect(M, y - 4, CW, 17, [0.10, 0.14, 0.25]);
  drawText('F2', 7.5, M + 6, y + 2, '#', [1, 1, 1]);
  drawText('F2', 7.5, M + 22, y + 2, 'SUBJECT / UNIT', [1, 1, 1]);
  drawText('F2', 7.5, M + 230, y + 2, 'SCORE', [1, 1, 1]);
  drawText('F2', 7.5, M + 278, y + 2, '%', [1, 1, 1]);
  drawText('F2', 7.5, M + 312, y + 2, 'STATUS', [1, 1, 1]);
  y -= 18;

  let sumScore = 0;
  let sumMax = 0;
  const maxRows = 10;
  list.slice(0, maxRows).forEach((qRow, idx) => {
    const qScore = Number(qRow.score) || 0;
    const qTot = Number(qRow.total) || 50;
    const qPct = qRow.percent ?? 0;
    const qPass = qRow.status === 'PASSED';
    sumScore += qScore;
    sumMax += qTot;
    if (idx % 2 === 1) fillRect(M, y - 4, CW, 15, [0.97, 0.98, 0.99]);
    drawText('F1', 7.5, M + 6, y + 1, String(idx + 1));
    drawText('F1', 7.4, M + 22, y + 1, pdfCleanAscii(qRow.subject || 'Quiz').slice(0, 38));
    drawText('F2', 7.5, M + 230, y + 1, `${qScore}/${qTot}`);
    drawText('F1', 7.5, M + 276, y + 1, `${qPct}%`);
    drawText('F2', 7.2, M + 312, y + 1, qPass ? 'PASSED' : 'FAILED', qPass ? [0.02, 0.47, 0.34] : [0.73, 0.11, 0.11]);
    drawLine(M, y - 4, M + CW, y - 4, [0.90, 0.92, 0.96], 0.4);
    y -= 16;
  });

  if (list.length > 0 && y > 76) {
    const overallPct = sumMax > 0 ? Math.round((sumScore / sumMax) * 100) : 0;
    fillRect(M, y - 5, CW, 18, [0.92, 0.95, 1.00]);
    drawText('F2', 8, M + 22, y + 1, `TOTAL (${list.length} Attempt${list.length === 1 ? '' : 's'})`);
    drawText('F2', 8, M + 230, y + 1, `${sumScore}/${sumMax}`);
    drawText('F2', 8, M + 276, y + 1, `${overallPct}%`);
    y -= 24;
  }

  // Pending Units compact strip
  const subjUnitMap = new Map();
  list.forEach(qRow => {
    const raw = `${qRow.unitLabel || ''} | ${qRow.subject || ''} | ${qRow.subjectFull || ''}`;
    const cm = String(qRow.subjectCode || '').trim() || ((raw.match(/\b([A-Z]{2,4}\d{4,6})\b/i) || [])[1] || '').toUpperCase();
    if (!cm) return;
    if (!subjUnitMap.has(cm)) subjUnitMap.set(cm, new Set());
    const set = subjUnitMap.get(cm);
    if (/all\s*units|i\s*[-]\s*v/i.test(raw)) {
      ['I', 'II', 'III', 'IV', 'V'].forEach(u => set.add(u));
    } else {
      if (/\bIII\b/i.test(raw)) set.add('III');
      if (/\bIV\b/i.test(raw)) set.add('IV');
      if (/\bII\b/i.test(raw)) set.add('II');
      if (/\bV\b/i.test(raw)) set.add('V');
      if (/\bI\b/i.test(raw)) set.add('I');
    }
  });
  if (subjUnitMap.size > 0 && y > 76) {
    drawText('F2', 7.8, M, y, 'UNIT STATUS:', [0.70, 0.32, 0.04]);
    y -= 12;
    const allUnits = ['I', 'II', 'III', 'IV', 'V'];
    [...subjUnitMap.entries()].slice(0, 3).forEach(([code, doneSet]) => {
      if (y <= 64) return;
      const done = allUnits.filter(u => doneSet.has(u));
      const pend = allUnits.filter(u => !doneSet.has(u));
      const line = `${code}  Done: [${done.length ? done.join(', ') : '-'}]   |   ${pend.length ? 'Pending: ' + pend.join(', ') : 'All 5 Units Done!'}`;
      drawText('F1', 7.3, M + 4, y, line.slice(0, 74), pend.length ? [0.55, 0.25, 0.05] : [0.02, 0.47, 0.34]);
      y -= 11;
    });
  }

  // Minimal Clean Footer
  drawLine(M, 56, W - M, 56, [0.80, 0.84, 0.90], 0.7);
  drawText('F1', 7.5, M + 2, 37, 'Verified Digital Copy - CrazyCoding Quiz Portal', [0.42, 0.48, 0.57]);
  drawText('F1', 7, M + 2, 26, 'Generated automatically for student reference.', [0.55, 0.60, 0.68]);
  drawLine(W - M - 118, 40, W - M - 2, 40, [0.22, 0.28, 0.36], 0.8);
  drawText('F2', 8.5, W - M - 88, 44, 'Mr. Ankush');
  drawText('F1', 7, W - M - 114, 28, 'Asst. Prof., Dept. of CSE', [0.42, 0.48, 0.57]);

  const streamContent = ops.join('\n') + '\n';
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n`,
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach(o => { offsets.push(pdf.length); pdf += o; });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

// Ensure JSON database file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

/* ════════════════════════════════════════════════════════════
   AUTOMATED STUDENT REMINDER ENGINE (Daily / Weekly — WA + SMS)
════════════════════════════════════════════════════════════ */
const vm = require('vm');
let _catalogCache = null;
function loadSubjectsCatalogServer() {
  if (_catalogCache) return _catalogCache;
  try {
    const catFile = path.join(__dirname, 'subjects_catalog.js');
    if (fs.existsSync(catFile)) {
      const ctx = { window: {}, globalThis: {} };
      vm.createContext(ctx);
      vm.runInContext(fs.readFileSync(catFile, 'utf8'), ctx);
      const list = Array.isArray(ctx.window.QU_SUBJECTS) ? ctx.window.QU_SUBJECTS : [];
      const byCode = new Map();
      const bySem = new Map();
      list.forEach(s => {
        if (!s || !s.code) return;
        const code = String(s.code).trim().toUpperCase();
        byCode.set(code, s);
        const sem = Number(s.semester) || 1;
        if (!bySem.has(sem)) bySem.set(sem, []);
        bySem.get(sem).push(s);
      });
      _catalogCache = { list, byCode, bySem };
      return _catalogCache;
    }
  } catch (e) {
    console.warn('[CATALOG LOAD WARN]', e.message);
  }
  _catalogCache = { list: [], byCode: new Map(), bySem: new Map() };
  return _catalogCache;
}

const PUBLIC_PORTAL_URL = 'https://ankushkumar9548.github.io/CrazyCoding-Quiz/';

const DEFAULT_FULL_REMINDER_TEMPLATE =
  '*CRAZYCODING - B.TECH CSE QUIZ REPORT*\n' +
  'Dear Student (*{name}*), (QUID: {quid} | Sec {section})\n\n' +
  '*Semester {semester} - Pending Subjects Full Details:*\n' +
  '{semesterDetails}\n\n' +
  '*Summary:* {clearedCount}/{totalSubjects} Subjects Clear | *{pendingCount} Pending*\n' +
  'Please complete your pending MCQ practice quizzes at the earliest!\n' +
  'Portal: {portalUrl}\n' +
  '- Prof. Ankush (Asst. Prof., Dept. of CSE)';

const DEFAULT_REMINDER_CONFIG = {
  enabled: false,
  frequency: 'weekly', // 'daily' | 'weekly'
  channel: 'whatsapp', // 'whatsapp' | 'sms' | 'both'
  smsProvider: 'fast2sms', // 'fast2sms' | 'twilio'
  fast2smsApiKey: '',
  twilioAccountSid: '',
  twilioAuthToken: '',
  twilioFrom: '',
  messageTemplate: DEFAULT_FULL_REMINDER_TEMPLATE,
  lastRunAt: null
};

function loadReminderConfig() {
  try {
    if (fs.existsSync(REMINDER_CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(REMINDER_CONFIG_FILE, 'utf8') || '{}');
      return Object.assign({}, DEFAULT_REMINDER_CONFIG, parsed);
    }
  } catch (e) {}
  return Object.assign({}, DEFAULT_REMINDER_CONFIG);
}

function saveReminderConfig(cfg) {
  const merged = Object.assign({}, DEFAULT_REMINDER_CONFIG, cfg);
  fs.writeFileSync(REMINDER_CONFIG_FILE, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function loadReminderLog() {
  try {
    if (fs.existsSync(REMINDER_LOG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(REMINDER_LOG_FILE, 'utf8') || '{}');
      return {
        byPhone: (parsed && parsed.byPhone && typeof parsed.byPhone === 'object') ? parsed.byPhone : {},
        history: Array.isArray(parsed && parsed.history) ? parsed.history : []
      };
    }
  } catch (e) {}
  return { byPhone: {}, history: [] };
}

function saveReminderLog(logData) {
  const trimmed = {
    byPhone: logData.byPhone || {},
    history: (logData.history || []).slice(0, 100)
  };
  fs.writeFileSync(REMINDER_LOG_FILE, JSON.stringify(trimmed, null, 2), 'utf8');
}

function normalizeIndiaPhoneDigits(rawPhone) {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
  else if (digits.length === 10) digits = '91' + digits;
  return digits.length >= 10 ? digits : '';
}

function extractPassedUnitSet(row) {
  const s = new Set();
  if (!row) return s;
  const passed = String(row.status || '').toUpperCase() === 'PASSED' || Number(row.percent) >= 40;
  if (!passed) return s;
  const hay = [row.unitLabel || '', row.subject || '', row.subjectFull || ''].join(' | ');
  if (/all\s*units|i\s*[-–—]\s*v/i.test(hay)) {
    ['I', 'II', 'III', 'IV', 'V'].forEach(u => s.add(u));
  } else {
    if (/\bIII\b|\bUnit\s*3\b/i.test(hay)) s.add('III');
    if (/\bIV\b|\bUnit\s*4\b/i.test(hay)) s.add('IV');
    if (/\bII\b|\bUnit\s*2\b/i.test(hay)) s.add('II');
    if (/\bV\b|\bUnit\s*5\b/i.test(hay)) s.add('V');
    if (/\bI\b|\bUnit\s*1\b/i.test(hay)) s.add('I');
  }
  return s;
}

function buildSemesterPendingReport(bySubjCode, preferredSem = 1) {
  const cat = loadSubjectsCatalogServer();
  const sem = Number(preferredSem) || 1;
  const semSubjects = (cat.bySem.get(sem) || []).slice();
  const allUnits = ['I', 'II', 'III', 'IV', 'V'];
  const lines = [];
  let clearedCount = 0;
  let pendingCount = 0;

  semSubjects.forEach((subj, idx) => {
    const code = String(subj.code || '').toUpperCase();
    const rec = bySubjCode && bySubjCode.get ? bySubjCode.get(code) : null;
    if (!rec || (rec.attemptedUnits.size === 0 && rec.passedUnits.size === 0)) {
      pendingCount++;
      lines.push(`${idx + 1}. *${code}* - ${subj.title}\n   Status: PENDING (Not Started - Units I to V)`);
      return;
    }
    const done = allUnits.filter(u => rec.passedUnits.has(u));
    const pend = allUnits.filter(u => !rec.passedUnits.has(u));
    const bestInfo = rec.bestTotal ? `Best: ${rec.bestScore}/${rec.bestTotal} (${rec.bestPct}%)` : '';
    if (pend.length === 0) {
      clearedCount++;
      lines.push(`${idx + 1}. *${code}* - ${subj.title}\n   Status: *ALL 5 UNITS PASSED* ${bestInfo ? `(${bestInfo})` : ''}`);
    } else {
      pendingCount++;
      const doneStr = done.length ? done.join(', ') : 'None';
      lines.push(`${idx + 1}. *${code}* - ${subj.title}\n   Status: PENDING | Passed: [${doneStr}] | Left: ${pend.join(', ')}${bestInfo ? ` | ${bestInfo}` : ''}`);
    }
  });

  if (!lines.length) {
    lines.push('1. *CS31105* - Front-End Web Development\n   Status: PENDING (Units I to V)');
    pendingCount = 1;
  }

  return {
    semester: sem,
    totalSubjects: semSubjects.length || lines.length,
    clearedCount,
    pendingCount,
    semesterDetails: lines.join('\n')
  };
}

function getUniqueStudentsForReminders() {
  const cat = loadSubjectsCatalogServer();
  const map = new Map();
  const upsert = (raw, idx, tsFallback = 0) => {
    const rec = normalizeServerRecord(raw, idx);
    if (!rec) return;
    const digits = normalizeIndiaPhoneDigits(rec.phone);
    if (!digits) return;
    const existing = map.get(digits);
    const recId = Number(rec.id) || tsFallback;
    const passedSet = existing && existing._passedSet ? existing._passedSet : new Set();
    const bySubjCode = existing && existing._bySubjCode ? existing._bySubjCode : new Map();

    // Extract units (attempted + passed) per subject code
    const rawSubjStr = `${rec.unitLabel || ''} | ${rec.subject || ''} | ${rec.subjectFull || ''}`;
    const cm = String(rec.subjectCode || '').trim().toUpperCase() || ((rawSubjStr.match(/\b([A-Z]{2,4}\d{4,6})\b/i) || [])[1] || '').toUpperCase();
    const pUnits = extractPassedUnitSet(rec);
    pUnits.forEach(u => passedSet.add(u));

    if (cm) {
      if (!bySubjCode.has(cm)) {
        bySubjCode.set(cm, { passedUnits: new Set(), attemptedUnits: new Set(), bestScore: 0, bestTotal: 0, bestPct: -1 });
      }
      const sEntry = bySubjCode.get(cm);
      pUnits.forEach(u => sEntry.passedUnits.add(u));
      if (/all\s*units|i\s*[-–—]\s*v/i.test(rawSubjStr)) {
        ['I', 'II', 'III', 'IV', 'V'].forEach(u => sEntry.attemptedUnits.add(u));
      } else {
        if (/\bIII\b|\bUnit\s*3\b/i.test(rawSubjStr)) sEntry.attemptedUnits.add('III');
        if (/\bIV\b|\bUnit\s*4\b/i.test(rawSubjStr)) sEntry.attemptedUnits.add('IV');
        if (/\bII\b|\bUnit\s*2\b/i.test(rawSubjStr)) sEntry.attemptedUnits.add('II');
        if (/\bV\b|\bUnit\s*5\b/i.test(rawSubjStr)) sEntry.attemptedUnits.add('V');
        if (/\bI\b|\bUnit\s*1\b/i.test(rawSubjStr)) sEntry.attemptedUnits.add('I');
      }
      if (Number(rec.percent) >= sEntry.bestPct) {
        sEntry.bestPct = Number(rec.percent) || 0;
        sEntry.bestScore = Number(rec.score) || 0;
        sEntry.bestTotal = Number(rec.total) || 0;
      }
    }

    const catSubj = cm ? cat.byCode.get(cm) : null;
    const detectedSem = Number(rec.semester) || (catSubj ? Number(catSubj.semester) : 1) || 1;

    if (!existing || recId > (Number(existing.id) || 0)) {
      map.set(digits, Object.assign({}, rec, {
        id: recId,
        phoneDigits: digits,
        semester: detectedSem,
        _passedSet: passedSet,
        _bySubjCode: bySubjCode
      }));
    } else {
      existing._passedSet = passedSet;
      existing._bySubjCode = bySubjCode;
      if (!existing.semester && detectedSem) existing.semester = detectedSem;
    }
  };

  const delStore = loadDeletedStore();
  // 1. Local server submissions (students_database.json)
  try {
    const localRows = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
    (Array.isArray(localRows) ? localRows : []).filter(r => !isDeletedOnServer(r, delStore)).forEach((r, i) => upsert(r, i, 2000 + i));
  } catch (e) {}

  // 2. Google Sheet snapshot (google_sheet_snapshot.json — real students across all sections)
  try {
    const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
    if (fs.existsSync(snapPath)) {
      const snapRows = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]');
      (Array.isArray(snapRows) ? snapRows : []).filter(r => !isDeletedOnServer(r, delStore)).forEach((r, i) => upsert(r, i, 1000 + i));
    }
  } catch (e) {}

  // 3. Section roster saved phone numbers (section_roster.json — captures logins even before submit)
  try {
    const rosterPath = path.join(__dirname, 'section_roster.json');
    if (fs.existsSync(rosterPath)) {
      const roster = JSON.parse(fs.readFileSync(rosterPath, 'utf8') || '{}');
      Object.keys(roster).forEach(sec => {
        const list = Array.isArray(roster[sec]) ? roster[sec] : [];
        list.forEach((st, i) => {
          const digits = normalizeIndiaPhoneDigits(st.phone);
          if (!digits || map.has(digits)) return;
          map.set(digits, {
            id: 1 + i,
            quid: st.qid || 'N/A',
            name: st.name || 'Student',
            section: sec,
            semester: 1,
            phone: st.phone,
            phoneDigits: digits,
            subject: 'CS31105 - Front-End Web Development',
            score: 0,
            total: 100,
            percent: 0,
            _passedSet: new Set(),
            _bySubjCode: new Map()
          });
        });
      });
    }
  } catch (e) {}

  const allUnits = ['I', 'II', 'III', 'IV', 'V'];
  return Array.from(map.values()).map(st => {
    const pSet = st._passedSet || new Set();
    const pendingUnits = allUnits.filter(u => !pSet.has(u));
    const semReport = buildSemesterPendingReport(st._bySubjCode, st.semester || 1);
    const isAllPassed = semReport.pendingCount === 0;
    const out = Object.assign({}, st, {
      passedUnits: allUnits.filter(u => pSet.has(u)),
      pendingUnits,
      semester: semReport.semester,
      totalSubjects: semReport.totalSubjects,
      clearedCount: semReport.clearedCount,
      pendingCount: semReport.pendingCount,
      semesterDetails: semReport.semesterDetails,
      isAllPassed,
      overallStatus: isAllPassed ? 'PASSED' : 'PENDING'
    });
    delete out._passedSet;
    delete out._bySubjCode;
    return out;
  });
}

function formatReminderMessage(template, student, portalUrl) {
  const pendText = Array.isArray(student.pendingUnits) && student.pendingUnits.length
    ? student.pendingUnits.map(u => `Unit ${u}`).join(', ')
    : 'All 5 Units Clear';
  const semFallback = student.semesterDetails || buildSemesterPendingReport(new Map(), student.semester || 1).semesterDetails;
  return String(template || DEFAULT_REMINDER_CONFIG.messageTemplate)
    .replace(/\{name\}/gi, student.name || 'Student')
    .replace(/\{quid\}/gi, student.quid || 'N/A')
    .replace(/\{section\}/gi, student.section || 'I')
    .replace(/\{semester\}/gi, String(student.semester || 1))
    .replace(/\{subject\}/gi, student.subject || 'Quiz')
    .replace(/\{score\}/gi, String(student.score ?? 0))
    .replace(/\{total\}/gi, String(student.total ?? 50))
    .replace(/\{percent\}/gi, String(student.percent ?? 0))
    .replace(/\{pendingUnits\}/gi, pendText)
    .replace(/\{semesterDetails\}/gi, semFallback)
    .replace(/\{clearedCount\}/gi, String(student.clearedCount ?? 0))
    .replace(/\{pendingCount\}/gi, String(student.pendingCount ?? (student.totalSubjects || 6)))
    .replace(/\{totalSubjects\}/gi, String(student.totalSubjects || 6))
    .replace(/\{portalUrl\}/gi, portalUrl);
}

function httpPostJson(urlStr, headers, bodyObj) {
  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(urlStr);
      const payload = JSON.stringify(bodyObj);
      const req = https.request({
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: 'POST',
        timeout: 10000,
        headers: Object.assign({
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }, headers || {})
      }, res => {
        let raw = '';
        res.on('data', c => { raw += c; });
        res.on('end', () => resolve({ statusCode: res.statusCode, body: raw }));
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
      req.write(payload);
      req.end();
    } catch (err) { reject(err); }
  });
}

function httpPostForm(urlStr, authHeader, formParams) {
  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(urlStr);
      const payload = new URLSearchParams(formParams).toString();
      const req = https.request({
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: 'POST',
        timeout: 10000,
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(payload)
        }
      }, res => {
        let raw = '';
        res.on('data', c => { raw += c; });
        res.on('end', () => resolve({ statusCode: res.statusCode, body: raw }));
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
      req.write(payload);
      req.end();
    } catch (err) { reject(err); }
  });
}

async function sendReminderSms(digits, message, cfg) {
  const provider = cfg.smsProvider || 'fast2sms';
  if (provider === 'twilio') {
    const sid = cfg.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID || '';
    const token = cfg.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN || '';
    const from = cfg.twilioFrom || process.env.TWILIO_FROM || '';
    if (!sid || !token || !from) {
      throw new Error('Twilio credentials (Account SID / Auth Token / From) missing.');
    }
    const auth = 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64');
    const resp = await httpPostForm(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      auth,
      { To: `+${digits}`, From: from, Body: message }
    );
    if (resp.statusCode < 200 || resp.statusCode >= 300) {
      throw new Error(`Twilio HTTP ${resp.statusCode}: ${resp.body.slice(0, 160)}`);
    }
    return 'twilio';
  }

  // Default: Fast2SMS (India)
  const apiKey = cfg.fast2smsApiKey || process.env.FAST2SMS_API_KEY || '';
  if (!apiKey) {
    throw new Error('Fast2SMS API key missing. Add it in Reminder Settings or FAST2SMS_API_KEY env.');
  }
  const tenDigit = digits.length > 10 ? digits.slice(-10) : digits;
  const resp = await httpPostJson(
    'https://www.fast2sms.com/dev/bulkV2',
    { authorization: apiKey },
    { route: 'q', message, language: 'english', flash: 0, numbers: tenDigit }
  );
  if (resp.statusCode < 200 || resp.statusCode >= 300) {
    throw new Error(`Fast2SMS HTTP ${resp.statusCode}: ${resp.body.slice(0, 160)}`);
  }
  return 'fast2sms';
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label || 'Operation'} timeout (${Math.round(ms / 1000)}s)`)), ms);
    Promise.resolve(promise).then(
      val => { clearTimeout(timer); resolve(val); },
      err => { clearTimeout(timer); reject(err); }
    );
  });
}

async function resolveWaChatCandidates(digits) {
  const cleanDigits = normalizeIndiaPhoneDigits(digits) || String(digits || '').replace(/\D/g, '');
  const candidates = [];
  const add = id => { if (id && !candidates.includes(id)) candidates.push(id); };

  const numObj = await withTimeout(waClient.getNumberId(cleanDigits), 10000, 'WA lookup').catch(() => null);
  const baseChatId = numObj && numObj._serialized ? numObj._serialized : `${cleanDigits}@c.us`;
  const lidInfo = await withTimeout(waClient.getContactLidAndPhone([baseChatId]), 8000, 'WA LID lookup').catch(() => []);
  if (Array.isArray(lidInfo) && lidInfo[0]) {
    if (lidInfo[0].lid) add(lidInfo[0].lid);
    if (lidInfo[0].pn) add(lidInfo[0].pn);
  }
  add(baseChatId);
  add(`${cleanDigits}@c.us`);
  return { candidates, exists: numObj !== null };
}

async function sendWaMessageWithLidFallback(digits, content, options = {}) {
  const { candidates, exists } = await resolveWaChatCandidates(digits);
  if (!exists && candidates.length <= 1) {
    throw new Error(`Number +${digits} WhatsApp par registered nahi mila.`);
  }
  const sendOpts = Object.assign({ sendSeen: false }, options || {});
  let lastErr = null;
  for (const chatId of candidates) {
    try {
      await withTimeout(waClient.sendMessage(chatId, content, sendOpts), 18000, 'WA sendMessage');
      return chatId;
    } catch (err) {
      lastErr = err;
      const msg = String((err && err.message) || err);
      if (/timeout/i.test(msg)) {
        throw err;
      }
      if (!/no lid|lid|invalid wid|chat not found|markedunread/i.test(msg)) {
        throw err;
      }
    }
  }
  const rawErr = String((lastErr && lastErr.message) || lastErr || '');
  if (/no lid/i.test(rawErr)) {
    throw new Error(`Number +${digits} ka WhatsApp LID nahi mila (pehle phone mein contact save karein ya number check karein).`);
  }
  throw lastErr || new Error(`Number +${digits} ko WhatsApp message nahi bheja ja saka.`);
}

async function sendReminderWhatsApp(digits, message) {
  if (!waState.available || waState.status !== 'ready' || !waClient) {
    throw new Error('WhatsApp bridge not connected (scan QR first).');
  }
  await sendWaMessageWithLidFallback(digits, message);
  return 'whatsapp';
}

let reminderRunInProgress = false;
let reminderRunStartedAt = 0;
let reminderCancelRequested = false;
let reminderProgress = { running: false, total: 0, done: 0, sent: 0, failed: 0, currentName: '' };
let tabLockSendInProgress = false;
let mainExamSendInProgress = false;
let topTenSendInProgress = false;
let lowScoreSendInProgress = false;
const tabLockAlertCooldown = new Map();

function extractSubjCodeFromRow(r) {
  const explicit = String((r && r.subjectCode) || '').trim().toUpperCase();
  if (/^[A-Z]{2,4}\d{4,6}$/.test(explicit)) return explicit;
  const raw = String((r && (r.subject || r.subjectFull)) || '').trim();
  const m = raw.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
  return m ? m[1].toUpperCase() : '';
}

function getAvailableReportSubjects() {
  const delStore = loadDeletedStore();
  const rows = [];
  try {
    const loc = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
    if (Array.isArray(loc)) rows.push(...loc.filter(r => !isDeletedOnServer(r, delStore)));
  } catch (e) {}
  try {
    const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]');
      if (Array.isArray(snap)) rows.push(...snap.filter(r => !isDeletedOnServer(r, delStore)));
    }
  } catch (e) {}

  const byCode = new Map();
  rows.forEach(r => {
    const qKey = String((r && r.quid) || '').trim().toLowerCase();
    if (!qKey || qKey === 'n/a' || qKey === 'quid-101' || qKey === '121' || qKey.startsWith('test')) return;
    const code = extractSubjCodeFromRow(r);
    if (!code) return;
    if (!byCode.has(code)) {
      const raw = String(r.subject || r.subjectFull || '').trim();
      const titlePart = raw.replace(new RegExp('^' + code + '\\s*[—\\-–•]*\\s*', 'i'), '').split('•')[0].trim();
      byCode.set(code, { code, title: titlePart || code, students: new Set(), count: 0 });
    }
    const entry = byCode.get(code);
    entry.students.add(qKey);
    entry.count++;
  });

  return Array.from(byCode.values())
    .map(e => ({
      code: e.code,
      title: e.title,
      label: e.title && e.title !== e.code ? `${e.code} — ${e.title}` : e.code,
      uniqueStudents: e.students.size,
      count: e.count
    }))
    .sort((a, b) => (b.uniqueStudents - a.uniqueStudents) || a.code.localeCompare(b.code));
}

function getSubjectDisplayLabel(subjectCode) {
  const code = String(subjectCode || 'ALL').trim().toUpperCase();
  if (!code || code === 'ALL') return 'All Subjects (Overall)';
  const found = getAvailableReportSubjects().find(s => s.code === code);
  return found ? found.label : code;
}

function buildStudentPerfList(subjectCode = 'ALL') {
  const filterCode = String(subjectCode || 'ALL').trim().toUpperCase();
  const isAllSubj = !filterCode || filterCode === 'ALL';
  const delStore = loadDeletedStore();
  const rows = [];
  try {
    const loc = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
    if (Array.isArray(loc)) rows.push(...loc.filter(r => !isDeletedOnServer(r, delStore)).map((r, i) => normalizeServerRecord(r, i)).filter(Boolean));
  } catch (e) {}
  try {
    const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]');
      if (Array.isArray(snap)) rows.push(...snap.filter(r => !isDeletedOnServer(r, delStore)).map((r, i) => normalizeServerRecord(r, 1000 + i)).filter(Boolean));
    }
  } catch (e) {}

  const scopedRows = isAllSubj ? rows : rows.filter(r => extractSubjCodeFromRow(r) === filterCode);

  const rosterPhoneByQid = new Map();
  try {
    if (fs.existsSync(ROSTER_FILE)) {
      const roster = JSON.parse(fs.readFileSync(ROSTER_FILE, 'utf8') || '{}');
      Object.keys(roster).forEach(sec => {
        (Array.isArray(roster[sec]) ? roster[sec] : []).forEach(st => {
          const d = normalizeIndiaPhoneDigits(st && st.phone);
          const q = String((st && st.qid) || '').trim().toLowerCase();
          if (q && d && !rosterPhoneByQid.has(q)) rosterPhoneByQid.set(q, d);
        });
      });
    }
  } catch (e) {}

  const byQuid = new Map();
  scopedRows.forEach(r => {
    const qRaw = String(r.quid || '').trim();
    const qKey = qRaw.toLowerCase();
    if (!qKey || qKey === 'n/a' || qKey === 'quid-101' || qKey === '121' || qKey.startsWith('test')) return;
    if (!byQuid.has(qKey)) byQuid.set(qKey, []);
    byQuid.get(qKey).push(r);
  });

  return Array.from(byQuid.values()).map(list => {
    const best = list.slice().sort((a, b) =>
      (Number(b.percent) - Number(a.percent)) ||
      (Number(b.total) - Number(a.total)) ||
      ((Number(a.tabSwitches) || 0) - (Number(b.tabSwitches) || 0))
    )[0];
    const worst = list.slice().sort((a, b) =>
      (Number(a.percent) - Number(b.percent)) ||
      (Number(b.total) - Number(a.total))
    )[0];
    const avgPercent = Math.round(list.reduce((sum, x) => sum + (Number(x.percent) || 0), 0) / list.length);
    const passedCount = list.filter(x => Number(x.percent) >= 40).length;
    const minTabSwitches = Math.min(...list.map(x => Number(x.tabSwitches) || 0));
    const foundPhone = list.map(x => normalizeIndiaPhoneDigits(x.phone)).find(Boolean) || rosterPhoneByQid.get(String(best.quid || '').trim().toLowerCase()) || '';
    const primaryRec = Object.assign({}, best, { phone: foundPhone || best.phone || '' });
    const worstRec = Object.assign({}, worst, { phone: foundPhone || worst.phone || '' });
    return {
      quid: String(best.quid || 'N/A').trim(),
      name: String(best.name || 'Student').trim(),
      section: String(best.section || 'I').trim().toUpperCase(),
      phoneDigits: foundPhone,
      bestScore: Number(best.score) || 0,
      bestTotal: Number(best.total) || 100,
      bestPercent: Math.round(Number(best.percent) || 0),
      worstScore: Number(worst.score) || 0,
      worstTotal: Number(worst.total) || 100,
      worstPercent: Math.round(Number(worst.percent) || 0),
      avgPercent,
      passedCount,
      attemptsCount: list.length,
      minTabSwitches,
      primaryRecord: primaryRec,
      worstRecord: worstRec,
      allRecords: list
    };
  });
}

function getLowScoreStudents(scope = 'failed', subjectCode = 'ALL') {
  const all = buildStudentPerfList(subjectCode)
    .sort((a, b) => (a.avgPercent - b.avgPercent) || (a.bestPercent - b.bestPercent) || (a.passedCount - b.passedCount) || a.name.localeCompare(b.name));
  const filtered = scope === 'bottom10'
    ? all.filter(s => s.avgPercent < 60).slice(0, 10)
    : all.filter(s => s.avgPercent < 40);
  return filtered.map((s, idx) => Object.assign({ pos: idx + 1 }, s));
}

function formatLowScoreGuidanceMessage(st, portalUrl, subjectLabel = '') {
  const subjLine = subjectLabel ? `📚 *Subject:* ${subjectLabel}` : '';
  return [
    `Dear Student (*${st.name}*),`,
    ``,
    `📊 *Quiz Performance Report & Practice Guidance*`,
    subjLine,
    `🆔 *QID:* ${st.quid}  |  🏫 *Section:* ${st.section}`,
    ``,
    `Aapka ab tak ka quiz performance *expected level se kaafi kam* raha hai:`,
    `• Lowest Score: *${st.worstScore}/${st.worstTotal} (${st.worstPercent}%)*`,
    `• Average Score: *${st.avgPercent}%*  |  Passed Quizzes: *${st.passedCount}/${st.attemptsCount}*`,
    ``,
    `📄 Aapka *CrazyCoding Progress Report Card*${subjectLabel ? ` (${subjectLabel})` : ''} upar image mein hai.`,
    ``,
    `💪 *Chinta bilkul mat karein — regular practice se aap easily improve kar sakte hain!*`,
    `Kripya ye 3 steps follow karein:`,
    `1️⃣ Roz 1 Unit ke MCQs practice karein aur har galat answer ki *explanation + example* padhein`,
    `2️⃣ Bina Tab/App switch kiye cleanly exam re-attempt karein`,
    `3️⃣ Target rakhein: pehle *40%+ PASS*, phir *75%+ score*!`,
    ``,
    `Agar kisi topic mein doubt ho to aap class ya lab mein seedha pooch sakte hain.`,
    ``,
    `🔗 *Practice Portal Link:* ${portalUrl}`,
    `All the best!`,
    `— *Prof. Ankush* (Asst. Prof., Dept. of CSE)`
  ].filter((l, i, arr) => !(l === '' && arr[i - 1] === '') && (l !== subjLine || subjectLabel)).join('\n');
}

async function sendLowScoreGuidanceCards(options = {}) {
  const scope = options.scope === 'bottom10' ? 'bottom10' : 'failed';
  const subjectCode = String(options.subjectCode || 'ALL').trim().toUpperCase() || 'ALL';
  const subjectLabel = getSubjectDisplayLabel(subjectCode);
  const subjSlug = subjectCode !== 'ALL' ? `_${subjectCode}` : '';
  const isManualBulk = !options.dryRun && !options.testPhone;
  if (isManualBulk && lowScoreSendInProgress) {
    return { status: 'busy', message: 'Low-score guidance job already running.' };
  }
  if (isManualBulk) lowScoreSendInProgress = true;
  try {
    const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;
    const logData = loadReminderLog();
    const list = getLowScoreStudents(scope, subjectCode);
    const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';

    let targets = [];
    if (testPhoneDigits) {
      const sample = list[0] || {
        pos: 1,
        quid: 'TEST-LOW',
        name: 'Sample Student',
        section: 'I',
        phoneDigits: testPhoneDigits,
        worstScore: 15,
        worstTotal: 100,
        worstPercent: 15,
        avgPercent: 15,
        passedCount: 0,
        attemptsCount: 1,
        worstRecord: normalizeServerRecord({ quid: 'TEST-LOW', name: 'Sample Student', section: 'I', phone: testPhoneDigits, score: 15, total: 100, percent: 15, status: 'FAILED', timeTaken: '08:10', tabSwitches: 0, subject: 'CS31105 — Front-End Web Development • All Units (I–V)' }, 0),
        allRecords: []
      };
      targets = [Object.assign({}, sample, { phoneDigits: testPhoneDigits })];
    } else {
      targets = list;
    }

    if (options.dryRun) {
      return {
        status: 'dry_run',
        scope,
        targeted: targets.length,
        students: targets.map(s => ({
          pos: s.pos,
          quid: s.quid,
          name: s.name,
          section: s.section,
          phoneDigits: s.phoneDigits,
          worstScore: s.worstScore,
          worstTotal: s.worstTotal,
          worstPercent: s.worstPercent,
          avgPercent: s.avgPercent,
          passedCount: s.passedCount,
          attemptsCount: s.attemptsCount
        })),
        sampleMessage: targets[0] ? formatLowScoreGuidanceMessage(targets[0], portalUrl, subjectLabel) : ''
      };
    }

    if (!waState.available || waState.status !== 'ready' || !waClient) {
      return { status: 'error', message: 'WhatsApp bridge not connected (scan QR first).', targeted: targets.length, sent: 0, failed: targets.length };
    }

    let sent = 0;
    let failed = 0;
    const details = [];

    for (const st of targets) {
      if (!st.phoneDigits) {
        failed++;
        details.push({ pos: st.pos, name: st.name, phone: '', status: 'failed', error: 'No phone number saved' });
        continue;
      }
      try {
        const msg = formatLowScoreGuidanceMessage(st, portalUrl, subjectLabel);
        const recList = Array.isArray(st.allRecords) && st.allRecords.length ? st.allRecords : [st.worstRecord];
        const safeName = String(st.name || 'Student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
        const safeQuid = String(st.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_') || 'Result';
        const fileName = `CrazyCoding_Progress${subjSlug}_${safeName}_${safeQuid}.png`;
        if (!buildOfficialReportCardPngBuffer) throw new Error('Report Card image renderer unavailable.');
        const sharedBrowser = (waClient && waClient.pupBrowser) ? waClient.pupBrowser : null;
        const imgBuf = await buildOfficialReportCardPngBuffer(st.worstRecord, recList, { mode: 'guidance', subjectLabel }, sharedBrowser);
        const media = new MessageMedia('image/png', imgBuf.toString('base64'), fileName);

        await sendWaMessageWithLidFallback(st.phoneDigits, media, { caption: msg });

        sent++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: st.name,
          phone: st.phoneDigits,
          via: 'whatsapp [guidance]',
          status: 'sent'
        });
        details.push({ pos: st.pos, name: st.name, phone: st.phoneDigits, status: 'sent', fileName });
        console.log(`[LOW SCORE SENT] ${st.name} (+${st.phoneDigits}, avg=${st.avgPercent}%) -> ${fileName}`);
      } catch (err) {
        failed++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: st.name,
          phone: st.phoneDigits,
          via: 'whatsapp [guidance]',
          status: 'failed',
          error: err.message
        });
        details.push({ pos: st.pos, name: st.name, phone: st.phoneDigits, status: 'failed', error: err.message });
        console.warn(`[LOW SCORE FAIL] ${st.name} (+${st.phoneDigits}): ${err.message}`);
      }
      if (targets.length > 1) {
        await new Promise(r => setTimeout(r, 700));
      }
    }

    saveReminderLog(logData);
    return { status: 'ok', scope, targeted: targets.length, sent, failed, details };
  } finally {
    if (isManualBulk) lowScoreSendInProgress = false;
  }
}

function getTopTenStudents(subjectCode = 'ALL') {
  return buildStudentPerfList(subjectCode)
    .filter(s => s.bestPercent > 0)
    .sort((a, b) =>
      (b.bestPercent - a.bestPercent) ||
      (b.avgPercent - a.avgPercent) ||
      (b.passedCount - a.passedCount) ||
      (a.minTabSwitches - b.minTabSwitches) ||
      a.name.localeCompare(b.name)
    )
    .slice(0, 10)
    .map((s, idx) => Object.assign({ rank: idx + 1 }, s));
}

function formatTopTenWishesMessage(st, portalUrl, subjectLabel = '') {
  const medal = st.rank === 1 ? '🥇' : (st.rank === 2 ? '🥈' : (st.rank === 3 ? '🥉' : '🏅'));
  const subjLine = subjectLabel ? `📚 *Subject:* ${subjectLabel}` : '';
  return [
    `${medal} *CONGRATULATIONS — TOP 10 ACHIEVER!*`,
    ``,
    `Dear Student (*${st.name}*),`,
    ``,
    `Aapko dil se bahut-bahut badhai! 🎉 Aapne *CrazyCoding Quiz Portal* par${subjectLabel ? ` *${subjectLabel}* mein` : ''} *Rank #${st.rank} (Top 10)* haasil karke shandaar performance di hai.`,
    ``,
    subjLine,
    `🆔 *QID:* ${st.quid}  |  🏫 *Section:* ${st.section}`,
    `🏆 *Rank:* #${st.rank} of Top 10`,
    `📊 *Best Score:* ${st.bestScore}/${st.bestTotal} (${st.bestPercent}%)`,
    `📈 *Average Score:* ${st.avgPercent}%  |  ✅ *Passed Quizzes:* ${st.passedCount}/${st.attemptsCount}`,
    ``,
    `🖼️ Aapka official *CrazyCoding Report Card*${subjectLabel ? ` (${subjectLabel})` : ''} upar image mein attached hai.`,
    ``,
    `✨ *Best Wishes:*`,
    `Aise hi lagan aur mehnat se aage badhte rahein! Aapka aane wala exam aur future career dono bright & successful ho — dher saari shubhkamnayein! 🌟`,
    ``,
    `🔗 *Portal:* ${portalUrl}`,
    `— *Prof. Ankush* (Asst. Prof., Dept. of CSE)`
  ].filter((l, i, arr) => !(l === '' && arr[i - 1] === '') && (l !== subjLine || subjectLabel)).join('\n');
}

async function sendTopTenReportCards(options = {}) {
  const subjectCode = String(options.subjectCode || 'ALL').trim().toUpperCase() || 'ALL';
  const subjectLabel = getSubjectDisplayLabel(subjectCode);
  const subjSlug = subjectCode !== 'ALL' ? `_${subjectCode}` : '';
  const isManualBulk = !options.dryRun && !options.testPhone;
  if (isManualBulk && topTenSendInProgress) {
    return { status: 'busy', message: 'Top 10 report card job already running.' };
  }
  if (isManualBulk) topTenSendInProgress = true;
  try {
    const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;
    const logData = loadReminderLog();
    const topTen = getTopTenStudents(subjectCode);
    const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';

    let targets = [];
    if (testPhoneDigits) {
      const sample = topTen[0] || {
        rank: 1,
        quid: 'TEST-TOP10',
        name: 'Sample Topper',
        section: 'I',
        phoneDigits: testPhoneDigits,
        bestScore: 98,
        bestTotal: 100,
        bestPercent: 98,
        avgPercent: 97,
        passedCount: 5,
        attemptsCount: 5,
        minTabSwitches: 0,
        primaryRecord: normalizeServerRecord({ quid: 'TEST-TOP10', name: 'Sample Topper', section: 'I', phone: testPhoneDigits, score: 98, total: 100, percent: 98, status: 'PASSED', timeTaken: '15:20', tabSwitches: 0, subject: 'CS31105 — Front-End Web Development • All Units (I–V)' }, 0),
        allRecords: []
      };
      targets = [Object.assign({}, sample, { phoneDigits: testPhoneDigits })];
    } else {
      targets = topTen;
    }

    if (options.dryRun) {
      return {
        status: 'dry_run',
        targeted: targets.length,
        students: targets.map(s => ({
          rank: s.rank,
          quid: s.quid,
          name: s.name,
          section: s.section,
          phoneDigits: s.phoneDigits,
          bestScore: s.bestScore,
          bestTotal: s.bestTotal,
          bestPercent: s.bestPercent,
          avgPercent: s.avgPercent,
          passedCount: s.passedCount,
          attemptsCount: s.attemptsCount
        })),
        sampleMessage: targets[0] ? formatTopTenWishesMessage(targets[0], portalUrl, subjectLabel) : ''
      };
    }

    if (!waState.available || waState.status !== 'ready' || !waClient) {
      return { status: 'error', message: 'WhatsApp bridge not connected (scan QR first).', targeted: targets.length, sent: 0, failed: targets.length };
    }

    let sent = 0;
    let failed = 0;
    const details = [];

    for (const st of targets) {
      if (!st.phoneDigits) {
        failed++;
        details.push({ rank: st.rank, name: st.name, phone: '', status: 'failed', error: 'No phone number saved' });
        continue;
      }
      try {
        const msg = formatTopTenWishesMessage(st, portalUrl, subjectLabel);
        const recList = Array.isArray(st.allRecords) && st.allRecords.length ? st.allRecords : [st.primaryRecord];
        const safeName = String(st.name || 'Student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
        const safeQuid = String(st.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_') || 'Result';
        const fileName = `CrazyCoding_Top10${subjSlug}_Rank${st.rank}_${safeName}_${safeQuid}.png`;
        if (!buildOfficialReportCardPngBuffer) throw new Error('Report Card image renderer unavailable.');
        const sharedBrowser = (waClient && waClient.pupBrowser) ? waClient.pupBrowser : null;
        const imgBuf = await buildOfficialReportCardPngBuffer(st.primaryRecord, recList, { mode: 'top10', rank: st.rank, subjectLabel }, sharedBrowser);
        const media = new MessageMedia('image/png', imgBuf.toString('base64'), fileName);

        await sendWaMessageWithLidFallback(st.phoneDigits, media, { caption: msg });

        sent++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: `#${st.rank} ${st.name}`,
          phone: st.phoneDigits,
          via: 'whatsapp [top-10]',
          status: 'sent'
        });
        details.push({ rank: st.rank, name: st.name, phone: st.phoneDigits, status: 'sent', fileName });
        console.log(`[TOP 10 SENT] #${st.rank} ${st.name} (+${st.phoneDigits}) -> ${fileName}`);
      } catch (err) {
        failed++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: `#${st.rank} ${st.name}`,
          phone: st.phoneDigits,
          via: 'whatsapp [top-10]',
          status: 'failed',
          error: err.message
        });
        details.push({ rank: st.rank, name: st.name, phone: st.phoneDigits, status: 'failed', error: err.message });
        console.warn(`[TOP 10 FAIL] #${st.rank} ${st.name} (+${st.phoneDigits}): ${err.message}`);
      }
      if (targets.length > 1) {
        await new Promise(r => setTimeout(r, 700));
      }
    }

    saveReminderLog(logData);
    return { status: 'ok', targeted: targets.length, sent, failed, details };
  } finally {
    if (isManualBulk) topTenSendInProgress = false;
  }
}

function canonicalSubjUnitKey(rawSubj) {
  const s = String(rawSubj || '').trim();
  const codeMatch = s.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
  const code = codeMatch ? codeMatch[1].toLowerCase() : '';
  const unitMatch = s.match(/\bunit\s*(v|iv|iii|ii|i|[1-5])\b/i);
  let unit = '';
  if (unitMatch) {
    const u = unitMatch[1].toLowerCase();
    const mapNum = { '1': 'i', '2': 'ii', '3': 'iii', '4': 'iv', '5': 'v' };
    unit = 'unit_' + (mapNum[u] || u);
  } else if (/all\s*units|main\s*cbt|cbt\s*100/i.test(s)) {
    unit = 'all_units';
  }
  if (code && unit) return `${code}|${unit}`;
  return normDelSubj(s);
}

function getTabSwitchLockedStudents(minTabs = 3, includeCleanlyPassed = false) {
  const delStore = loadDeletedStore();
  const rows = [];
  try {
    const loc = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
    if (Array.isArray(loc)) rows.push(...loc.filter(r => !isDeletedOnServer(r, delStore)));
  } catch (e) {}
  try {
    const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]');
      if (Array.isArray(snap)) rows.push(...snap.filter(r => !isDeletedOnServer(r, delStore)));
    }
  } catch (e) {}

  // Build QID -> phone fallback map from section_roster.json
  const rosterPhoneByQid = new Map();
  try {
    if (fs.existsSync(ROSTER_FILE)) {
      const roster = JSON.parse(fs.readFileSync(ROSTER_FILE, 'utf8') || '{}');
      Object.keys(roster).forEach(sec => {
        (Array.isArray(roster[sec]) ? roster[sec] : []).forEach(st => {
          const d = normalizeIndiaPhoneDigits(st && st.phone);
          const q = String((st && st.qid) || '').trim().toLowerCase();
          if (q && d && !rosterPhoneByQid.has(q)) rosterPhoneByQid.set(q, d);
        });
      });
    }
  } catch (e) {}

  const resolveDigits = r => {
    const direct = normalizeIndiaPhoneDigits(r && r.phone);
    if (direct) return direct;
    const q = String((r && r.quid) || '').trim().toLowerCase();
    return (q && rosterPhoneByQid.get(q)) || '';
  };

  // Track subjects/units where student already PASSED cleanly (tabSwitches < 3)
  const cleanPassedKeys = new Set();
  if (!includeCleanlyPassed) {
    rows.forEach(r => {
      const digits = resolveDigits(r);
      if (!digits) return;
      const subjKey = canonicalSubjUnitKey(r.subject || r.subjectFull || '');
      const pct = Number(r.percent !== undefined ? r.percent : (r.total ? (Number(r.score) / Number(r.total)) * 100 : 0));
      const tabs = Number(r.tabSwitches) || 0;
      if (pct >= 40 && tabs < 3 && subjKey) {
        cleanPassedKeys.add(`${digits}|${subjKey}`);
      }
    });
  }

  const byPhone = new Map();
  rows.forEach(r => {
    if (!r) return;
    const tabs = Number(r.tabSwitches) || 0;
    const isHit = tabs >= minTabs || r.autoLockedByTabSwitch === true;
    if (!isHit) return;
    const digits = resolveDigits(r);
    if (!digits) return;
    const subjLabel = String(r.subject || r.subjectFull || 'Quiz Exam').trim();
    const subjKey = canonicalSubjUnitKey(subjLabel);
    if (!includeCleanlyPassed && subjKey && cleanPassedKeys.has(`${digits}|${subjKey}`)) return;

    if (!byPhone.has(digits)) {
      byPhone.set(digits, {
        quid: String(r.quid || 'N/A').trim(),
        name: String(r.name || 'Student').trim(),
        section: String(r.section || 'I').trim().toUpperCase(),
        phone: String(r.phone || '').trim(),
        phoneDigits: digits,
        lockedSubjects: [],
        lockedCount: 0,
        maxTabSwitches: tabs
      });
    }
    const entry = byPhone.get(digits);
    entry.lockedCount++;
    if (tabs > entry.maxTabSwitches) entry.maxTabSwitches = tabs;
    if (subjLabel && !entry.lockedSubjects.includes(subjLabel)) {
      entry.lockedSubjects.push(subjLabel);
    }
  });

  return Array.from(byPhone.values()).sort((a, b) => (b.maxTabSwitches - a.maxTabSwitches) || a.section.localeCompare(b.section) || a.name.localeCompare(b.name));
}

function formatTabLockReexamMessage(student, portalUrl, scope = 'locked') {
  const name = student.name || 'Student';
  const quid = student.quid || 'N/A';
  const sec = student.section || '-';
  const maxTabs = Number(student.maxTabSwitches) || 1;
  const subjList = Array.isArray(student.lockedSubjects) && student.lockedSubjects.length > 0
    ? student.lockedSubjects.map((s, i) => `${i + 1}. ${s}`).join('\n')
    : '1. CS31105 — Front-End Web Development';
  const isLockedMsg = scope !== 'any' || maxTabs >= 3;
  const heading = isLockedMsg
    ? '⚠️ *Exam Auto-Locked / Tab-Switch Alert*'
    : '⚠️ *Tab-Switch Warning — Re-Attempt Notice*';
  const intro = maxTabs >= 3
    ? `Aapke neeche diye gaye exam mein *${maxTabs} baar Tab/App switch* hone ki wajah se exam auto-lock (auto-submit) ho gaya tha:`
    : `Aapke neeche diye gaye exam attempt mein *${maxTabs} Tab/App switch* detect hue hain:`;
  return [
    `Dear Student (*${name}*),`,
    ``,
    heading,
    `🆔 QID: ${quid}  |  🏫 Section: ${sec}  |  🔁 Tab Switches: ${maxTabs}`,
    ``,
    intro,
    subjList,
    ``,
    `✅ *Kripya ye exam bina Tab/App switch kiye cleanly dobara (Re-Attempt) dein.*`,
    `Dhyan rakhein:`,
    `• Quiz shuru karne ke baad Tab / App switch bilkul na karein`,
    `• Fullscreen mode se bahar na jayein`,
    `• 0 Tab Switch ke saath kam se kam 40% score laakar complete karein`,
    ``,
    `🔗 *Re-Exam Portal Link:*`,
    portalUrl,
    ``,
    `Best of luck!`,
    `— *Prof. Ankush* (Asst. Prof., CSE)`
  ].join('\n');
}

function getMainExam40AttemptKeys() {
  const donePhones = new Set();
  const doneQuids = new Set();
  const isMain40Row = row => {
    if (!row || typeof row !== 'object') return false;
    const subjHay = [row.subject || '', row.subjectFull || '', row.unitLabel || '', row.subjectCode || ''].join(' ');
    const isFrontEnd = /cs31105|front[\s-]*end/i.test(subjHay);
    const isMain40 = /main\s*exam|40\s*marks/i.test(subjHay) || Number(row.total) === 40;
    return isFrontEnd && isMain40;
  };
  const delStore = loadDeletedStore();
  const inspectList = arr => {
    (Array.isArray(arr) ? arr : []).forEach(raw => {
      if (!raw || isDeletedOnServer(raw, delStore) || !isMain40Row(raw)) return;
      const ph = normalizeIndiaPhoneDigits(raw.phone || '');
      if (ph) donePhones.add(ph);
      const qid = String(raw.quid || '').trim().toLowerCase();
      if (qid && qid !== 'n/a') doneQuids.add(qid);
    });
  };
  try {
    if (fs.existsSync(DATA_FILE)) inspectList(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]'));
  } catch (e) {}
  try {
    const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
    if (fs.existsSync(snapPath)) inspectList(JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]'));
  } catch (e) {}
  return { donePhones, doneQuids };
}

function getMainExam40StudentStats() {
  const students = getUniqueStudentsForReminders().filter(s => s && s.phoneDigits);
  const { donePhones, doneQuids } = getMainExam40AttemptKeys();
  const done = [];
  const pending = [];
  students.forEach(st => {
    const qid = String(st.quid || '').trim().toLowerCase();
    const attempted = donePhones.has(st.phoneDigits) || (qid && qid !== 'n/a' && doneQuids.has(qid));
    if (attempted) done.push(st);
    else pending.push(st);
  });
  return { all: students, pending, done };
}

function formatMainExam40ReminderMessage(student, portalUrl) {
  const name = (student && student.name) ? student.name : 'Student';
  const sec = (student && student.section) ? ` (Sec ${student.section})` : '';
  return [
    `🔥 *MAIN EXAM REMINDER — Front-End Web Development (40 Marks)*`,
    ``,
    `Namaste *${name}*${sec},`,
    ``,
    `Aapka *CS31105 — Front-End Web Development* ka *MAIN EXAM* ab live hai. Kripya samay par attempt karein:`,
    ``,
    `📋 *Exam Details:*`,
    `• Total Marks: *40 Marks* (40 Official MCQs, 1 mark each)`,
    `• Syllabus: *All Units (I–V)*`,
    `• Time Limit: *40 Minutes*`,
    `• Passing Marks: *40% (16/40)*`,
    ``,
    `🔒 *Important Rules:*`,
    `• Exam ke dauran answers hidden rahenge (Result faculty dwara announce hoga).`,
    `• Tab switch / app switch allowed nahi hai (3 warnings = Auto-Submit).`,
    `• Sahi Name, QUID, Section aur 10-digit Mobile No. daal kar *CS31105 → MAIN EXAM — 40 Marks* select karein.`,
    ``,
    `🌐 *Portal Link:* ${portalUrl}`,
    ``,
    `Best of luck!`,
    `— *Prof. Ankush* (Asst. Prof., CSE)`
  ].join('\n');
}

async function sendMainExam40Reminders(options = {}) {
  const scope = options.scope === 'pending' ? 'pending' : 'all';
  const isManualBulk = !options.dryRun && !options.testPhone;
  if (isManualBulk && mainExamSendInProgress) {
    return { status: 'busy', message: 'Main Exam reminder job already running.' };
  }
  if (isManualBulk) mainExamSendInProgress = true;
  try {
    const cfg = loadReminderConfig();
    const logData = loadReminderLog();
    const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;
    const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';
    const stats = getMainExam40StudentStats();
    const allTargets = scope === 'pending' ? stats.pending : stats.all;

    let targets = [];
    if (testPhoneDigits) {
      const matched = stats.all.find(s => s.phoneDigits === testPhoneDigits);
      targets = [matched || {
        quid: 'TEST-MAIN40',
        name: 'Sample Student',
        section: 'I',
        phoneDigits: testPhoneDigits
      }];
    } else {
      targets = allTargets;
    }

    if (options.dryRun) {
      return {
        status: 'dry_run',
        scope,
        targeted: targets.length,
        totalStudents: stats.all.length,
        pendingStudents: stats.pending.length,
        doneStudents: stats.done.length,
        sampleMessage: formatMainExam40ReminderMessage(targets[0] || { name: 'Student', section: 'I' }, portalUrl)
      };
    }

    let sent = 0;
    let failed = 0;
    const details = [];
    for (const student of targets) {
      const msg = formatMainExam40ReminderMessage(student, portalUrl);
      const sentVia = [];
      const errors = [];
      if (cfg.channel === 'whatsapp' || cfg.channel === 'both') {
        try {
          await sendReminderWhatsApp(student.phoneDigits, msg);
          sentVia.push('whatsapp');
        } catch (e) {
          errors.push('WA: ' + e.message);
        }
      }
      if (cfg.channel === 'sms' || cfg.channel === 'both') {
        try {
          const prov = await sendReminderSms(student.phoneDigits, msg, cfg);
          sentVia.push(prov);
        } catch (e) {
          errors.push('SMS: ' + e.message);
        }
      }
      if (sentVia.length > 0) {
        sent++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: `${student.name} [MAIN-40]`,
          phone: student.phoneDigits,
          via: sentVia.join('+'),
          status: 'sent'
        });
        details.push({ phone: student.phoneDigits, name: student.name, status: 'sent', via: sentVia });
        console.log(`[MAIN40-REM] SENT -> ${student.name} (+${student.phoneDigits}) via ${sentVia.join('+')}`);
      } else {
        failed++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: `${student.name} [MAIN-40]`,
          phone: student.phoneDigits,
          via: cfg.channel,
          status: 'failed',
          error: errors.join(' | ')
        });
        details.push({ phone: student.phoneDigits, name: student.name, status: 'failed', error: errors.join(' | ') });
        console.warn(`[MAIN40-REM] FAIL -> ${student.name} (+${student.phoneDigits}): ${errors.join(' | ')}`);
      }
    }
    logData.history = logData.history.slice(0, 200);
    saveReminderLog(logData);
    return {
      status: 'ok',
      scope,
      targeted: targets.length,
      sent,
      failed,
      details
    };
  } finally {
    if (isManualBulk) mainExamSendInProgress = false;
  }
}

async function sendTabLockReexamAlerts(options = {}) {
  const scope = options.scope === 'any' ? 'any' : 'locked';
  const isManualBulk = !options.dryRun && !options.testPhone && !options.targetStudent;
  if (isManualBulk && tabLockSendInProgress) {
    return { status: 'busy', message: 'Re-exam SMS alert job already running.' };
  }
  if (isManualBulk) tabLockSendInProgress = true;
  try {
  const cfg = loadReminderConfig();
  const logData = loadReminderLog();
  const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;
  const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';
  const allTargets = scope === 'any' ? getTabSwitchLockedStudents(1, true) : getTabSwitchLockedStudents(3, false);

  let targets = [];
  if (options.targetStudent && options.targetStudent.phoneDigits) {
    targets = [options.targetStudent];
  } else if (testPhoneDigits) {
    const matched = allTargets.find(s => s.phoneDigits === testPhoneDigits);
    targets = [matched || {
      quid: 'TEST-TAB',
      name: 'Sample Student',
      section: 'I',
      phoneDigits: testPhoneDigits,
      lockedSubjects: ['CS31105 — Front-End Web Development • Unit II'],
      lockedCount: 1,
      maxTabSwitches: scope === 'any' ? 1 : 3
    }];
  } else {
    targets = allTargets;
  }

  if (options.dryRun) {
    return {
      status: 'dry_run',
      scope,
      targeted: targets.length,
      students: targets.map(s => ({ quid: s.quid, name: s.name, section: s.section, phoneDigits: s.phoneDigits, maxTabSwitches: s.maxTabSwitches, lockedSubjects: s.lockedSubjects, lockedCount: s.lockedCount })),
      sampleMessage: targets[0] ? formatTabLockReexamMessage(targets[0], portalUrl, scope) : ''
    };
  }

  let sent = 0;
  let failed = 0;
  const details = [];

  for (const student of targets) {
    const msg = formatTabLockReexamMessage(student, portalUrl, scope);
    const sentVia = [];
    const errors = [];

    if (cfg.channel === 'whatsapp' || cfg.channel === 'both') {
      try {
        await sendReminderWhatsApp(student.phoneDigits, msg);
        sentVia.push('whatsapp');
      } catch (e) {
        errors.push('WA: ' + e.message);
      }
    }
    if (cfg.channel === 'sms' || cfg.channel === 'both') {
      try {
        const prov = await sendReminderSms(student.phoneDigits, msg, cfg);
        sentVia.push(prov);
      } catch (e) {
        errors.push('SMS: ' + e.message);
      }
    }

    if (sentVia.length > 0) {
      sent++;
      logData.history.unshift({
        at: new Date().toLocaleString('en-IN'),
        name: student.name,
        phone: student.phoneDigits,
        via: sentVia.join('+') + ' [tab-lock]',
        status: 'sent'
      });
      details.push({ phone: student.phoneDigits, name: student.name, status: 'sent', via: sentVia });
    } else {
      failed++;
      logData.history.unshift({
        at: new Date().toLocaleString('en-IN'),
        name: student.name,
        phone: student.phoneDigits,
        via: cfg.channel + ' [tab-lock]',
        status: 'failed',
        error: errors.join(' | ')
      });
      details.push({ phone: student.phoneDigits, name: student.name, status: 'failed', error: errors.join(' | ') });
    }

    if (targets.length > 1) {
      await new Promise(r => setTimeout(r, 1200));
    }
  }

  saveReminderLog(logData);
  return { status: 'ok', targeted: targets.length, sent, failed, details };
  } finally {
    if (isManualBulk) tabLockSendInProgress = false;
  }
}

async function runStudentReminders(options = {}) {
  if (reminderRunInProgress) {
    // Auto-recover if a previous job somehow stalled for more than 8 minutes
    if (reminderRunStartedAt && (Date.now() - reminderRunStartedAt) > 8 * 60 * 1000) {
      console.warn('[REMINDER] Auto-clearing stale reminder lock (>8m).');
      reminderRunInProgress = false;
    } else {
      const p = reminderProgress;
      return {
        status: 'busy',
        message: `Reminder job already running (${p.done}/${p.total} done, sent=${p.sent}, failed=${p.failed}${p.currentName ? ', current: ' + p.currentName : ''}).`,
        progress: p
      };
    }
  }
  reminderRunInProgress = true;
  reminderRunStartedAt = Date.now();
  reminderCancelRequested = false;
  try {
    const cfg = loadReminderConfig();
    const logData = loadReminderLog();
    const intervalMs = cfg.frequency === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;

    const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';
    let targets = [];
    if (testPhoneDigits) {
      const matched = getUniqueStudentsForReminders().find(s => s.phoneDigits === testPhoneDigits);
      targets = [matched || Object.assign({
        name: 'Test Student',
        quid: 'TEST-01',
        section: 'I',
        semester: 1,
        subject: 'CS31105 - Front-End Web Development',
        score: 42,
        total: 50,
        percent: 84,
        phoneDigits: testPhoneDigits
      }, buildSemesterPendingReport(new Map(), 1))];
    } else {
      targets = getUniqueStudentsForReminders().filter(s => {
        // Only keep reminding students until they attend AND pass ALL 5 units!
        if (s.isAllPassed) return false;
        if (options.force) return true;
        const prev = logData.byPhone[s.phoneDigits];
        if (!prev || !prev.lastSentAt) return true;
        return (now - Number(prev.lastSentAt)) >= intervalMs;
      });
    }

    let sent = 0;
    let failed = 0;
    let done = 0;
    const details = [];
    reminderProgress = { running: true, total: targets.length, done: 0, sent: 0, failed: 0, currentName: '' };

    for (const student of targets) {
      if (reminderCancelRequested) {
        console.log(`[REMINDER] Cancelled after ${done}/${targets.length}.`);
        break;
      }
      reminderProgress.currentName = student.name || '';
      const msg = formatReminderMessage(cfg.messageTemplate, student, portalUrl);
      const sentVia = [];
      const errors = [];

      if (cfg.channel === 'whatsapp' || cfg.channel === 'both') {
        try {
          await sendReminderWhatsApp(student.phoneDigits, msg);
          sentVia.push('whatsapp');
        } catch (e) {
          errors.push('WA: ' + e.message);
        }
      }
      if (cfg.channel === 'sms' || cfg.channel === 'both') {
        try {
          const prov = await sendReminderSms(student.phoneDigits, msg, cfg);
          sentVia.push(prov);
        } catch (e) {
          errors.push('SMS: ' + e.message);
        }
      }

      done++;
      if (sentVia.length > 0) {
        sent++;
        if (!testPhoneDigits) {
          logData.byPhone[student.phoneDigits] = {
            lastSentAt: Date.now(),
            lastChannel: sentVia.join('+'),
            name: student.name,
            quid: student.quid
          };
        }
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: student.name,
          phone: student.phoneDigits,
          via: sentVia.join('+'),
          status: 'sent'
        });
        details.push({ phone: student.phoneDigits, name: student.name, status: 'sent', via: sentVia });
        console.log(`[REMINDER] ${done}/${targets.length} SENT -> ${student.name} (+${student.phoneDigits})`);
      } else {
        failed++;
        logData.history.unshift({
          at: new Date().toLocaleString('en-IN'),
          name: student.name,
          phone: student.phoneDigits,
          via: cfg.channel,
          status: 'failed',
          error: errors.join(' | ')
        });
        details.push({ phone: student.phoneDigits, name: student.name, status: 'failed', error: errors.join(' | ') });
        console.warn(`[REMINDER] ${done}/${targets.length} FAIL -> ${student.name} (+${student.phoneDigits}): ${errors.join(' | ')}`);
      }
      reminderProgress = { running: true, total: targets.length, done, sent, failed, currentName: student.name || '' };
      saveReminderLog(logData);

      if (targets.length > 1 && done < targets.length && !reminderCancelRequested) {
        await new Promise(r => setTimeout(r, 600));
      }
    }

    if (!testPhoneDigits && (sent > 0 || targets.length > 0)) {
      cfg.lastRunAt = new Date().toLocaleString('en-IN');
      saveReminderConfig(cfg);
    }
    saveReminderLog(logData);

    return {
      status: 'ok',
      targeted: targets.length,
      sent,
      failed,
      cancelled: reminderCancelRequested,
      details: details.slice(0, 20)
    };
  } finally {
    reminderRunInProgress = false;
    reminderRunStartedAt = 0;
    reminderCancelRequested = false;
    reminderProgress = { running: false, total: 0, done: 0, sent: 0, failed: 0, currentName: '' };
  }
}

function getReminderStatusSnapshot(subjectCode = 'ALL') {
  const selSubj = String(subjectCode || 'ALL').trim().toUpperCase() || 'ALL';
  const cfg = loadReminderConfig();
  const logData = loadReminderLog();
  const students = getUniqueStudentsForReminders();
  const intervalMs = cfg.frequency === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const dueCount = students.filter(s => {
    if (s.isAllPassed) return false;
    const prev = logData.byPhone[s.phoneDigits];
    return !prev || !prev.lastSentAt || (now - Number(prev.lastSentAt)) >= intervalMs;
  }).length;

  const availableSubjects = getAvailableReportSubjects();
  const tabLockedStudents = getTabSwitchLockedStudents(3, false);
  const tabSwitchAnyStudents = getTabSwitchLockedStudents(1, true);
  const topTenStudents = getTopTenStudents(selSubj);
  const lowScoreFailed = getLowScoreStudents('failed', selSubj);
  const lowScoreBottom10 = getLowScoreStudents('bottom10', selSubj);
  const mainExamStats = getMainExam40StudentStats();
  return {
    selectedSubject: selSubj,
    availableSubjects,
    mainExamTotalCount: mainExamStats.all.length,
    mainExamPendingCount: mainExamStats.pending.length,
    mainExamDoneCount: mainExamStats.done.length,
    config: {
      enabled: !!cfg.enabled,
      frequency: cfg.frequency,
      channel: cfg.channel,
      smsProvider: cfg.smsProvider,
      messageTemplate: cfg.messageTemplate,
      lastRunAt: cfg.lastRunAt,
      hasFast2smsKey: Boolean(cfg.fast2smsApiKey || process.env.FAST2SMS_API_KEY),
      hasTwilioCreds: Boolean((cfg.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID) && (cfg.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN) && (cfg.twilioFrom || process.env.TWILIO_FROM)),
      twilioFrom: cfg.twilioFrom || '',
      crPhones: cfg.crPhones || {}
    },
    lowScoreFailedCount: lowScoreFailed.length,
    lowScoreBottom10Count: lowScoreBottom10.length,
    lowScoreBottom10Students: lowScoreBottom10.map(s => ({
      pos: s.pos,
      quid: s.quid,
      name: s.name,
      section: s.section,
      hasPhone: !!s.phoneDigits,
      worstScore: s.worstScore,
      worstTotal: s.worstTotal,
      worstPercent: s.worstPercent,
      avgPercent: s.avgPercent,
      passedCount: s.passedCount,
      attemptsCount: s.attemptsCount
    })),
    topTenStudents: topTenStudents.map(s => ({
      rank: s.rank,
      quid: s.quid,
      name: s.name,
      section: s.section,
      hasPhone: !!s.phoneDigits,
      bestScore: s.bestScore,
      bestTotal: s.bestTotal,
      bestPercent: s.bestPercent,
      avgPercent: s.avgPercent,
      passedCount: s.passedCount,
      attemptsCount: s.attemptsCount
    })),
    tabLockLockedCount: tabLockedStudents.length,
    tabLockLockedStudents: tabLockedStudents.map(s => ({
      quid: s.quid,
      name: s.name,
      section: s.section,
      maxTabSwitches: s.maxTabSwitches,
      lockedCount: s.lockedCount,
      lockedSubjects: s.lockedSubjects
    })),
    tabSwitchAnyCount: tabSwitchAnyStudents.length,
    tabSwitchAnyStudents: tabSwitchAnyStudents.map(s => ({
      quid: s.quid,
      name: s.name,
      section: s.section,
      maxTabSwitches: s.maxTabSwitches,
      lockedCount: s.lockedCount,
      lockedSubjects: s.lockedSubjects
    })),
    totalUniqueStudents: students.length,
    dueCount,
    waReady: waState.status === 'ready',
    reminderProgress,
    recentHistory: (logData.history || []).slice(0, 15)
  };
}

// Background scheduler: checks every 15 minutes if enabled
setInterval(() => {
  try {
    const cfg = loadReminderConfig();
    if (!cfg.enabled) return;
    if (cfg.channel === 'whatsapp' && waState.status !== 'ready') return;
    runStudentReminders({}).catch(err => console.warn('[REMINDER SCHEDULER]', err.message));
  } catch (e) {}
}, 15 * 60 * 1000);

// Function to automatically commit and push updated JSON database to GitHub
function gitAutoPush(studentName) {
  const safeName = (studentName || 'Student').replace(/["`$]/g, '');
  const cmd = `git add students_database.json && git commit -m "data: Auto-save submission for ${safeName} [skip ci]" && git push origin main`;
  exec(cmd, { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
      if (error.message.includes('nothing to commit')) {
        console.log('[GIT PUSH] Data already synced with GitHub repository.');
      } else {
        console.warn('[GIT PUSH NOTE]', error.message);
      }
    } else {
      console.log(`[GIT PUSH SUCCESS] Student ${safeName} data pushed to GitHub repository!`);
    }
  });
}

// MIME types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon'
};

const server = http.createServer((req, res) => {
  // CORS & Private Network Access headers for cross-origin (GitHub Pages -> localhost) requests
  const reqOrigin = req.headers && req.headers.origin ? req.headers.origin : '*';
  res.setHeader('Access-Control-Allow-Origin', reqOrigin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

const ROSTER_FILE = path.join(__dirname, 'section_roster.json');

function updateRosterPhone(quid, name, section, phone) {
  try {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 10) return false;
    const formatted = digits.length === 10 ? `+91${digits}` : `+${digits}`;
    if (!fs.existsSync(ROSTER_FILE)) return false;
    const roster = JSON.parse(fs.readFileSync(ROSTER_FILE, 'utf8') || '{}');
    const secKey = String(section || '').trim().toUpperCase();
    const qNorm = String(quid || '').trim().toLowerCase();
    const nNorm = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const targetSecs = (secKey && Array.isArray(roster[secKey])) ? [secKey] : Object.keys(roster);
    let changed = false;

    for (const sk of targetSecs) {
      const list = Array.isArray(roster[sk]) ? roster[sk] : [];
      // 1st pass: exact QID match
      let hit = qNorm ? list.find(r => String(r.qid || '').trim().toLowerCase() === qNorm) : null;
      // 2nd pass: normalized name match inside same section (if student typed placeholder QID)
      if (!hit && nNorm && sk === secKey) {
        hit = list.find(r => String(r.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === nNorm);
      }
      if (hit) {
        if (hit.phone !== formatted) {
          hit.phone = formatted;
          changed = true;
        }
        break;
      }
    }
    if (changed) {
      fs.writeFileSync(ROSTER_FILE, JSON.stringify(roster, null, 2), 'utf8');
      console.log(`[ROSTER PHONE SAVED] ${name || quid} (${secKey}) -> ${formatted}`);
    }
    return changed;
  } catch (e) {
    console.warn('[ROSTER PHONE WARN]', e.message);
    return false;
  }
}

  // API 1: POST /api/submit — Save student result directly to students_database.json
  if (req.method === 'POST' && req.url === '/api/submit') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const newRecord = JSON.parse(body);
        let currentData = [];
        try {
          currentData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
        } catch (e) {
          currentData = [];
        }

        // Add server timestamp and ID if not present
        if (!newRecord.id) newRecord.id = Date.now();
        if (!newRecord.timestamp) newRecord.timestamp = new Date().toLocaleString('en-IN');

        // Prevent duplicate rows in students_database.json (double-click / retry / normalized time)
        const normT = t => {
          const s = String(t || '').trim().toLowerCase();
          const m = s.match(/^(\d{1,3}):(\d{1,2})$/);
          return m ? `${Number(m[1])}:${String(Number(m[2])).padStart(2, '0')}` : s;
        };
        const normSubj = s => String(s || '').toLowerCase().replace(/[\u2013\u2014\u2022\-]+/g, ' ').replace(/\s+/g, ' ').trim();
        const isDup = currentData.some(ex =>
          (ex.id && newRecord.id && Number(ex.id) === Number(newRecord.id)) ||
          (
            String(ex.quid || '').trim().toLowerCase() === String(newRecord.quid || '').trim().toLowerCase() &&
            String(ex.name || '').trim().toLowerCase() === String(newRecord.name || '').trim().toLowerCase() &&
            normSubj(ex.subject) === normSubj(newRecord.subject) &&
            Number(ex.score) === Number(newRecord.score) &&
            Number(ex.total) === Number(newRecord.total) &&
            normT(ex.timeTaken) === normT(newRecord.timeTaken)
          )
        );
        if (isDup) {
          console.log(`[SKIP DUP] Duplicate submission ignored: ${newRecord.name} (QUID: ${newRecord.quid}, Score: ${newRecord.score}/${newRecord.total}, Time: ${newRecord.timeTaken})`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'duplicate_ignored', message: 'Duplicate entry skipped.', totalSaved: currentData.length }));
          return;
        }

        currentData.unshift(newRecord);

        // Write permanently to students_database.json with clean formatting
        fs.writeFileSync(DATA_FILE, JSON.stringify(currentData, null, 2), 'utf8');

        // Auto-save student contact number into section_roster.json
        updateRosterPhone(newRecord.quid, newRecord.name, newRecord.section, newRecord.phone);

        // Auto-send re-exam WhatsApp/SMS if exam got auto-locked by tab switching (3+ violations)
        const recTabs = Number(newRecord.tabSwitches) || 0;
        if (recTabs >= 3 || newRecord.autoLockedByTabSwitch === true) {
          const recDigits = normalizeIndiaPhoneDigits(newRecord.phone);
          const subjLabel = String(newRecord.subject || newRecord.subjectFull || 'Quiz Exam').trim();
          const cdKey = `${recDigits}|${normDelSubj(subjLabel)}`;
          const lastAt = tabLockAlertCooldown.get(cdKey) || 0;
          if (recDigits && (Date.now() - lastAt) > 10 * 60 * 1000) {
            tabLockAlertCooldown.set(cdKey, Date.now());
            const autoStudent = {
              quid: String(newRecord.quid || 'N/A').trim(),
              name: String(newRecord.name || 'Student').trim(),
              section: String(newRecord.section || 'I').trim().toUpperCase(),
              phoneDigits: recDigits,
              lockedSubjects: [subjLabel],
              lockedCount: 1,
              maxTabSwitches: recTabs
            };
            setTimeout(() => {
              sendTabLockReexamAlerts({ targetStudent: autoStudent })
                .then(r => console.log(`[TAB-LOCK AUTO SMS] ${autoStudent.name} (${recDigits}): sent=${r.sent} failed=${r.failed}`))
                .catch(e => console.warn('[TAB-LOCK AUTO SMS WARN]', e.message));
            }, 1500);
          }
        }

        console.log(`[SUCCESS] New student quiz saved to JSON: ${newRecord.name} (QUID: ${newRecord.quid}, Score: ${newRecord.score}/${newRecord.total})`);

        // Automatically push update to GitHub repository asynchronously
        gitAutoPush(newRecord.name);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'success', message: 'Saved permanently to JSON file and queued to GitHub!', totalSaved: currentData.length }));
      } catch (err) {
        console.error('[ERROR] Failed to save submission:', err);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 1B: POST /api/roster/phone — Auto-capture student phone number on login / quiz start
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/roster/phone') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const p = JSON.parse(body || '{}');
        const updated = updateRosterPhone(p.quid, p.name, p.section, p.phone);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', updated }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: e.message }));
      }
    });
    return;
  }

  // API 2: GET /api/submissions — Fetch all saved JSON submissions (excluding permanently deleted)
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/submissions') {
    try {
      const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
      const del = loadDeletedStore();
      const filtered = (Array.isArray(raw) ? raw : []).filter(r => !isDeletedOnServer(r, del));
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(filtered));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: err.message }));
    }
    return;
  }

  // API 2B: GET /api/deleted-records — Permanent delete tombstones (keeps deleted rows hidden across sync/refresh)
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/deleted-records') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(loadDeletedStore()));
    return;
  }

  // API 2C: POST /api/delete — Permanently delete one record (or clearAll) from JSON DB, snapshot & tombstone list
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/delete') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const del = loadDeletedStore();
        const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
        let localRows = [];
        let snapRows = [];
        try { localRows = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]'); } catch (e) { localRows = []; }
        try { if (fs.existsSync(snapPath)) snapRows = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]'); } catch (e) { snapRows = []; }

        if (payload.clearAll) {
          const allRecs = [].concat(localRows, snapRows, Array.isArray(payload.records) ? payload.records : []);
          allRecs.forEach(r => {
            if (r && r.id !== undefined && r.id !== null && !isSyntheticFallbackId(r.id)) del.ids.push(String(r.id));
            const s = makeDeleteSig(r);
            if (s) del.sigs.push(s);
          });
          localRows = [];
          snapRows = [];
        } else {
          const targetId = payload.id !== undefined && payload.id !== null ? String(payload.id) : '';
          const localMatch = targetId && !isSyntheticFallbackId(targetId) ? localRows.find(r => String(r.id) === targetId) : null;
          const snapMatch = targetId && !isSyntheticFallbackId(targetId) ? snapRows.find(r => String(r.id) === targetId) : null;
          const targetRec = payload.record || localMatch || snapMatch || null;
          if (targetId && !isSyntheticFallbackId(targetId)) del.ids.push(targetId);
          [targetRec, localMatch, snapMatch].forEach(rec => {
            if (!rec) return;
            const s = makeDeleteSig(rec);
            if (s) del.sigs.push(s);
            if (rec.id !== undefined && rec.id !== null && !isSyntheticFallbackId(rec.id)) del.ids.push(String(rec.id));
          });
          localRows = localRows.filter(r => !isDeletedOnServer(r, del));
          snapRows = snapRows.filter(r => !isDeletedOnServer(r, del));
        }

        const savedDel = saveDeletedStore(del);
        fs.writeFileSync(DATA_FILE, JSON.stringify(localRows, null, 2), 'utf8');
        if (fs.existsSync(snapPath) || snapRows.length > 0) {
          fs.writeFileSync(snapPath, JSON.stringify(snapRows, null, 2), 'utf8');
        }

        console.log(`[PERMANENT DELETE] ${payload.clearAll ? 'CLEARED ALL' : 'Deleted ID ' + (payload.id || '')} | local=${localRows.length} snap=${snapRows.length} tombstones=${savedDel.sigs.length}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'deleted',
          localRemaining: localRows.length,
          snapshotRemaining: snapRows.length,
          deleted: savedDel
        }));
      } catch (err) {
        console.error('[DELETE ERROR]', err);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 3: POST /api/git-push — Manual push of students_database.json to GitHub repository
  if (req.method === 'POST' && req.url === '/api/git-push') {
    const cmd = `git add students_database.json && git commit -m "data: Sync student database to GitHub" && git push origin main`;
    exec(cmd, { cwd: __dirname }, (error, stdout, stderr) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (error) {
        if ((stdout && stdout.includes('nothing to commit')) || (error.message && error.message.includes('nothing to commit'))) {
          res.end(JSON.stringify({
            status: 'success',
            message: '✅ GitHub already up to date with latest student data!',
            details: stdout
          }));
        } else {
          res.end(JSON.stringify({
            status: 'warning',
            message: 'Git push warning: ' + (stderr || error.message),
            details: stdout
          }));
        }
      } else {
        res.end(JSON.stringify({
          status: 'success',
          message: '✅ Student data successfully committed and pushed to GitHub!',
          details: stdout
        }));
      }
    });
    return;
  }

  // API 4: GET /api/server-info — Shareable LAN URL for direct student links
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/server-info') {
    const localIP = getLocalIP();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ localIP, port: PORT, publicBaseUrl: `http://${localIP}:${PORT}` }));
    return;
  }

  // API 4B: GET /api/roster — Section-wise student roster for Pending Tracker
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/roster') {
    const rosterFile = path.join(__dirname, 'section_roster.json');
    fs.readFile(rosterFile, 'utf8', (err, raw) => {
      if (err) {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end('{}');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(raw);
    });
    return;
  }

  // API 5: GET /api/result-pdf?quid=... — Direct inline PDF Report Card URL for WhatsApp links
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/result-pdf') {
    (async () => {
      try {
        const parsedReq = new URL(req.url, `http://localhost:${PORT}`);
        const reqQuid = (parsedReq.searchParams.get('quid') || '').trim().toLowerCase();
        const reqId = (parsedReq.searchParams.get('id') || '').trim();
        const forceDownload = parsedReq.searchParams.get('download') === '1';

        let localRows = [];
        try {
          localRows = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
        } catch (e) { localRows = []; }

        const sheetRows = await fetchJsonWithRedirects(GOOGLE_SHEET_WEBAPP_URL);
        const allMerged = [];
        const seen = new Set();
        [...sheetRows, ...localRows].forEach((raw, idx) => {
          const item = normalizeServerRecord(raw, idx);
          if (!item) return;
          const k = `${String(item.quid).toLowerCase()}|${item.name.toLowerCase()}|${item.subject.toLowerCase()}|${item.score}|${item.timeTaken}`;
          if (!seen.has(k)) {
            seen.add(k);
            allMerged.push(item);
          }
        });
        allMerged.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));

        let matched = [];
        if (reqQuid) {
          matched = allMerged.filter(r => String(r.quid || '').trim().toLowerCase() === reqQuid);
        } else if (reqId) {
          matched = allMerged.filter(r => String(r.id) === reqId);
        }

        if (matched.length === 0) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(`Result PDF not found for QUID: ${reqQuid || reqId || 'unknown'}`);
          return;
        }

        const primary = (reqId && matched.find(r => String(r.id) === reqId)) || matched[0];
        const pdfBuf = buildOfficialResultPdfBuffer(primary, matched);
        const safeQuid = String(primary.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_');
        res.writeHead(200, {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `${forceDownload ? 'attachment' : 'inline'}; filename="CrazyCoding_Result_${safeQuid}.pdf"`,
          'Content-Length': pdfBuf.length,
          'Cache-Control': 'no-store'
        });
        res.end(pdfBuf);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('PDF generation error: ' + err.message);
      }
    })();
    return;
  }

  // API 6: GET /api/whatsapp/status
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/whatsapp/status') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(waState));
    return;
  }

  // API 7: POST /api/whatsapp/connect
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/whatsapp/connect') {
    ensureWhatsAppClient();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(waState));
    return;
  }

  // API 8: POST /api/whatsapp/logout
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/whatsapp/logout') {
    (async () => {
      try {
        if (waClient) {
          await waClient.logout().catch(() => {});
          await waClient.destroy().catch(() => {});
        }
      } catch (e) {}
      waClient = null;
      waState.status = 'disconnected';
      waState.qrDataUrl = null;
      waState.phoneName = '';
      waState.phoneNumber = '';
      waState.lastError = '';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'disconnected' }));
    })();
    return;
  }

  // API 9: POST /api/whatsapp/send-pdf — Generate official PDF & auto-send ONLY PDF to Student WhatsApp
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/whatsapp/send-pdf') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        if (!waState.available) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'WhatsApp bridge packages missing on server.' }));
          return;
        }
        if (waState.status !== 'ready' || !waClient) {
          ensureWhatsAppClient();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'needs_qr', waState }));
          return;
        }

        const payload = JSON.parse(body || '{}');
        const primaryRaw = payload.record || {};
        const primary = normalizeServerRecord(primaryRaw, 0);
        if (!primary) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Invalid student record.' }));
          return;
        }

        let digits = String(primary.phone || '').replace(/\D/g, '');
        if (digits.startsWith('00')) digits = digits.slice(2);
        if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
        else if (digits.length === 10) digits = '91' + digits;
        if (digits.length < 10) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Student ka valid 10-digit WhatsApp number nahi mila.' }));
          return;
        }

        const dedupKeys = getWaDedupKeys(digits, primary.quid);
        if (dedupKeys.some(k => waSendingKeys.has(k))) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            status: 'already_sending',
            to: digits,
            quid: primary.quid || '',
            message: `${primary.name || 'Student'} (+${digits}) ko PDF abhi send ho raha hai.`
          }));
          return;
        }

        dedupKeys.forEach(k => waSendingKeys.add(k));
        try {
          const allRecords = Array.isArray(payload.allRecords) && payload.allRecords.length
            ? payload.allRecords.map((r, i) => normalizeServerRecord(r, i)).filter(Boolean)
            : [primary];

          const safeName = String(primary.name || 'Student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
          const safeQuid = String(primary.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_') || 'Result';
          const fileName = `CrazyCoding_ReportCard_${safeName}_${safeQuid}.png`;

          if (!buildOfficialReportCardPngBuffer) throw new Error('Report Card image renderer unavailable.');
          const sharedBrowser = (waClient && waClient.pupBrowser) ? waClient.pupBrowser : null;
          const imgBuf = await buildOfficialReportCardPngBuffer(primary, allRecords, { mode: 'result' }, sharedBrowser);
          const media = new MessageMedia('image/png', imgBuf.toString('base64'), fileName);
          const caption = `Dear Student (*${primary.name || 'Student'}*),\n🎓 *CrazyCoding Official Report Card*\n🆔 QID: ${primary.quid || 'N/A'} | 🏫 Section: ${primary.section || '-'}\n— *Prof. Ankush* (Asst. Prof., Dept. of CSE)`;
          await sendWaMessageWithLidFallback(digits, media, { caption });

          console.log(`[WA IMAGE SENT] Sent ${fileName} to +${digits}`);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            status: 'sent',
            to: digits,
            quid: primary.quid || '',
            fileName
          }));
        } finally {
          dedupKeys.forEach(k => waSendingKeys.delete(k));
        }
      } catch (err) {
        console.error('[WA SEND ERROR]', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message || 'WhatsApp PDF send failed' }));
      }
    });
    return;
  }

  // API 10: GET /api/reminders/status
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/reminders/status') {
    const qUrl = new URL(req.url, 'http://localhost');
    const subjParam = (qUrl.searchParams.get('subject') || 'ALL').trim().toUpperCase();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(getReminderStatusSnapshot(subjParam)));
    return;
  }

  // API 11: POST /api/reminders/config
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/reminders/config') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const incoming = JSON.parse(body || '{}');
        const current = loadReminderConfig();
        const updated = {
          enabled: typeof incoming.enabled === 'boolean' ? incoming.enabled : current.enabled,
          frequency: (incoming.frequency === 'daily' || incoming.frequency === 'weekly') ? incoming.frequency : current.frequency,
          channel: (incoming.channel === 'whatsapp' || incoming.channel === 'sms' || incoming.channel === 'both') ? incoming.channel : current.channel,
          smsProvider: (incoming.smsProvider === 'fast2sms' || incoming.smsProvider === 'twilio') ? incoming.smsProvider : current.smsProvider,
          fast2smsApiKey: (typeof incoming.fast2smsApiKey === 'string' && incoming.fast2smsApiKey.trim()) ? incoming.fast2smsApiKey.trim() : current.fast2smsApiKey,
          twilioAccountSid: (typeof incoming.twilioAccountSid === 'string' && incoming.twilioAccountSid.trim()) ? incoming.twilioAccountSid.trim() : current.twilioAccountSid,
          twilioAuthToken: (typeof incoming.twilioAuthToken === 'string' && incoming.twilioAuthToken.trim()) ? incoming.twilioAuthToken.trim() : current.twilioAuthToken,
          twilioFrom: (typeof incoming.twilioFrom === 'string' && incoming.twilioFrom.trim()) ? incoming.twilioFrom.trim() : current.twilioFrom,
          messageTemplate: (typeof incoming.messageTemplate === 'string' && incoming.messageTemplate.trim()) ? incoming.messageTemplate.trim() : current.messageTemplate,
          lastRunAt: current.lastRunAt,
          crPhones: current.crPhones || {}
        };
        saveReminderConfig(updated);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'saved', snapshot: getReminderStatusSnapshot() }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 12: POST /api/reminders/run-now
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/reminders/run-now') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const result = await runStudentReminders({
          testPhone: payload.testPhone || '',
          force: !!payload.force
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(Object.assign({}, result, { snapshot: getReminderStatusSnapshot() })));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 12A: POST /api/reminders/cancel — Request stop / clear stale lock on running reminder job
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/reminders/cancel') {
    reminderCancelRequested = true;
    const elapsedMs = reminderRunStartedAt ? (Date.now() - reminderRunStartedAt) : 0;
    if (elapsedMs > 60 * 1000) {
      reminderRunInProgress = false;
      reminderRunStartedAt = 0;
      reminderProgress = { running: false, total: 0, done: 0, sent: 0, failed: 0, currentName: '' };
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'cancelling', elapsedSec: Math.round(elapsedMs / 1000), snapshot: getReminderStatusSnapshot() }));
    return;
  }

  // API 12B: POST /api/tab-lock-alert/send — Send re-exam SMS/WA to students whose exam locked due to tab switching
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/tab-lock-alert/send') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const result = await sendTabLockReexamAlerts({
          testPhone: payload.testPhone || '',
          scope: payload.scope === 'any' ? 'any' : 'locked',
          dryRun: !!payload.dryRun
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(Object.assign({}, result, { snapshot: getReminderStatusSnapshot() })));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 12B-2: POST /api/main-exam-reminder/send — Send Main Exam (40 Marks) reminder to all or pending students
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/main-exam-reminder/send') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const result = await sendMainExam40Reminders({
          testPhone: payload.testPhone || '',
          scope: payload.scope === 'pending' ? 'pending' : 'all',
          dryRun: !!payload.dryRun
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(Object.assign({}, result, { snapshot: getReminderStatusSnapshot() })));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 12C: POST /api/top-ten/send — Send A5 Report Card PDF + Best Wishes to Top 10 students
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/top-ten/send') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const subjCode = (payload.subjectCode || 'ALL').trim().toUpperCase();
        const result = await sendTopTenReportCards({
          testPhone: payload.testPhone || '',
          subjectCode: subjCode,
          dryRun: !!payload.dryRun
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(Object.assign({}, result, { snapshot: getReminderStatusSnapshot(subjCode) })));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 12D: POST /api/low-score/send — Send Progress Report Card PDF + encouraging guidance to weak students
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/low-score/send') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const subjCode = (payload.subjectCode || 'ALL').trim().toUpperCase();
        const result = await sendLowScoreGuidanceCards({
          testPhone: payload.testPhone || '',
          scope: payload.scope === 'bottom10' ? 'bottom10' : 'failed',
          subjectCode: subjCode,
          dryRun: !!payload.dryRun
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(Object.assign({}, result, { snapshot: getReminderStatusSnapshot(subjCode) })));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // API 13: POST /api/cr-report/send — Send section-wise pending students report to CR Admin on WhatsApp (no marks)
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/cr-report/send') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const sec = String(payload.section || '').trim().toUpperCase();
        const crName = String(payload.crName || `CR Admin (Sec ${sec})`).trim();
        const digits = normalizeIndiaPhoneDigits(payload.phone || '');
        if (!sec || !digits) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Valid section aur 10-digit WhatsApp number enter karein.' }));
          return;
        }
        if (!waState.available || waState.status !== 'ready' || !waClient) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'needs_qr', message: 'WhatsApp connected nahi hai (pehle QR scan karein).' }));
          return;
        }

        // Gather all submissions across local DB + Google Sheet snapshot (excluding permanently deleted)
        const delStoreCr = loadDeletedStore();
        const allRows = [];
        try {
          const loc = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
          if (Array.isArray(loc)) allRows.push(...loc.filter(r => !isDeletedOnServer(r, delStoreCr)));
        } catch (e) {}
        try {
          const snapPath = path.join(__dirname, 'google_sheet_snapshot.json');
          if (fs.existsSync(snapPath)) {
            const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8') || '[]');
            if (Array.isArray(snap)) allRows.push(...snap.filter(r => !isDeletedOnServer(r, delStoreCr)));
          }
        } catch (e) {}

        const rosterPath = path.join(__dirname, 'section_roster.json');
        let rosterList = [];
        try {
          if (fs.existsSync(rosterPath)) {
            const rObj = JSON.parse(fs.readFileSync(rosterPath, 'utf8') || '{}');
            if (Array.isArray(rObj[sec])) rosterList = rObj[sec];
          }
        } catch (e) {}

        const normName = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const secSubs = allRows.filter(r => String(r.section || '').trim().toUpperCase() === sec);
        const allSubQids = new Set(allRows.map(r => String(r.quid || '').trim().toLowerCase()).filter(Boolean));
        const secSubNames = new Set(secSubs.map(r => normName(r.name)).filter(Boolean));

        const givenNames = [];
        const pendingNames = [];
        if (rosterList.length > 0) {
          rosterList.forEach(st => {
            const q = String(st.qid || '').trim().toLowerCase();
            const n = normName(st.name);
            const hasSub = (q && allSubQids.has(q)) || (n && secSubNames.has(n));
            if (hasSub) givenNames.push(`${st.name} (${st.qid})`);
            else pendingNames.push(`${st.name} (${st.qid})${st.flagged === 'red' ? ' [FLAG]' : ''}`);
          });
        } else {
          const uniq = new Map();
          secSubs.forEach(r => {
            const k = String(r.quid || r.name || '').trim().toLowerCase();
            if (k && !uniq.has(k)) uniq.set(k, `${r.name || 'Student'} (${r.quid || 'N/A'})`);
          });
          givenNames.push(...uniq.values());
        }

        const portalUrl = process.env.PUBLIC_PORTAL_URL || PUBLIC_PORTAL_URL;
        const messagesToSend = [];
        if (rosterList.length > 0) {
          const pctDone = rosterList.length > 0 ? Math.round((givenNames.length / rosterList.length) * 100) : 0;
          const part1 = [
            `*CRAZYCODING - FULL CR SECTION REPORT (SEC ${sec})*`,
            `Dear *${crName}* (CR Admin - Section ${sec}),`,
            '',
            `*Total Students:* ${rosterList.length}`,
            `*Given (Attempted):* ${givenNames.length} (${pctDone}%)`,
            `*Pending (Not Started):* ${pendingNames.length}`,
            '',
            `*✅ GIVEN STUDENTS LIST (${givenNames.length}):*`
          ];
          if (givenNames.length > 0) {
            givenNames.forEach((nm, i) => part1.push(`${i + 1}. ${nm}`));
          } else {
            part1.push('None yet.');
          }
          part1.push('');
          part1.push(`*🔴 PENDING STUDENTS LIST (${pendingNames.length}):*`);
          const pendLines = pendingNames.length > 0
            ? pendingNames.map((nm, i) => `${i + 1}. ${nm}`)
            : ['All students in Section ' + sec + ' have attempted!'];
          const footerLines = [
            '',
            'Please remind all pending students to complete their CS31105 MCQs & all Sem 1 subjects.',
            `Portal: ${portalUrl}`,
            '- Prof. Ankush (Asst. Prof., Dept. of CSE)'
          ];

          const combinedText = part1.concat(pendLines, footerLines).join('\n');
          if (combinedText.length <= 3600) {
            messagesToSend.push(combinedText);
          } else {
            // Split cleanly into 2 messages so zero names get truncated
            messagesToSend.push(part1.slice(0, part1.length - 1).join('\n'));
            const part2 = [
              `*CRAZYCODING - SEC ${sec} PENDING LIST (${pendingNames.length} Students)*`,
              ''
            ].concat(pendLines, footerLines).join('\n');
            messagesToSend.push(part2);
          }
        } else {
          const lines = [
            `*CRAZYCODING - FULL CR SECTION REPORT (SEC ${sec})*`,
            `Dear *${crName}* (CR Admin - Section ${sec}),`,
            '',
            `*Given (Unique Students):* ${givenNames.length}`,
            `_(Note: Full roster list for Section ${sec} is not uploaded yet.)_`
          ];
          if (givenNames.length > 0) {
            lines.push('');
            lines.push(`*✅ GIVEN STUDENTS LIST (${givenNames.length}):*`);
            givenNames.forEach((nm, i) => lines.push(`${i + 1}. ${nm}`));
          }
          lines.push('');
          lines.push('Please remind all remaining students to complete their CS31105 MCQs & all Sem 1 subjects.');
          lines.push(`Portal: ${portalUrl}`);
          lines.push('- Prof. Ankush (Asst. Prof., Dept. of CSE)');
          messagesToSend.push(lines.join('\n'));
        }

        for (const mText of messagesToSend) {
          await sendWaMessageWithLidFallback(digits, mText);
        }

        // Remember CR phone in reminders_config.json (unless skipSave is true for self-test)
        if (!payload.skipSave) {
          try {
            const cfg = loadReminderConfig();
            cfg.crPhones = Object.assign({}, cfg.crPhones || {});
            cfg.crPhones[sec] = digits;
            saveReminderConfig(cfg);
          } catch (e) {}
        }

        console.log(`[CR REPORT SENT] Sec ${sec} report sent to ${crName} (+${digits})`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'sent',
          section: sec,
          to: digits,
          total: rosterList.length,
          given: givenNames.length,
          pending: pendingNames.length
        }));
      } catch (err) {
        console.error('[CR REPORT ERROR]', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    });
    return;
  }

  // Static File Serving
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  const filePath = path.join(__dirname, reqPath);

  // Prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Access Denied');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

// Find Local Network IP Address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

server.listen(PORT, () => {
  const localIP = getLocalIP();
  console.log('================================================================');
  console.log('  🚀 CrazyCoding Quiz Portal Server Running Successfully!');
  console.log('  👨‍🏫 Evaluator : Mr. Ankush (Assistant Professor, CSE)');
  console.log('  💾 Live JSON  : students_database.json (Permanent Storage)');
  console.log('================================================================');
  console.log(`  🖥️  Aapke PC par link   : http://localhost:${PORT}`);
  console.log(`  📱  Students ke liye link : http://${localIP}:${PORT}`);
  console.log('================================================================');
  console.log('  Student ke submit karte hi data automatically JSON mein save hoga!');
});
