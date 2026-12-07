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

const PORT = Number(process.env.PORT) || 3000;
const DATA_FILE = path.join(__dirname, 'students_database.json');
const REMINDER_CONFIG_FILE = path.join(__dirname, 'reminders_config.json');
const REMINDER_LOG_FILE = path.join(__dirname, 'reminders_log.json');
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
        '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
      ]
    }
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
    waClient = null;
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
  const pct = primary.percent ?? 0;
  const isPass = primary.status === 'PASSED';

  const ops = [];
  const drawText = (font, size, x, y, text, rgb = [0.06, 0.09, 0.16]) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} rg`);
    ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscape(text)}) Tj ET`);
  };

  ops.push('0.78 0.82 0.88 RG 1.2 w 24 24 547 794 re S');
  ops.push('0.90 0.92 0.96 RG 0.6 w 28 28 539 786 re S');
  ops.push('0.06 0.09 0.22 rg 34 720 527 86 re f');
  ops.push('0.06 0.72 0.51 rg 34 716 527 4 re f');
  drawText('F2', 11, 50, 782, 'CRAZYCODING QUIZ PRACTICE - B.TECH CSE', [0.58, 0.77, 0.99]);
  drawText('F2', 17, 50, 758, 'OFFICIAL STUDENT RESULT REPORT CARD', [1, 1, 1]);
  drawText('F1', 10, 50, 736, 'Evaluated by: Mr. Ankush (Asst. Prof., Dept. of CSE | Founder CrazyCoding)', [0.85, 0.89, 0.95]);

  ops.push('0.96 0.97 0.99 rg 34 612 527 92 re f');
  ops.push('0.80 0.84 0.92 RG 0.8 w 34 612 527 92 re S');
  drawText('F2', 12, 48, 684, 'STUDENT DETAILS & LATEST QUIZ');
  drawText('F1', 10.5, 48, 664, `Student Name : ${primary.name || 'Student'}`);
  drawText('F1', 10.5, 340, 664, `Quiz ID (QUID): ${primary.quid || 'N/A'}`);
  drawText('F1', 10.5, 48, 646, `Section      : Section ${primary.section || 'I'}`);
  drawText('F1', 10.5, 340, 646, `WhatsApp     : ${primary.phone || 'N/A'}`);
  drawText('F1', 10.5, 48, 626, `Submitted On : ${primary.timestamp || '-'}`);

  ops.push('0.93 0.95 1.00 rg 34 510 527 90 re f');
  ops.push('0.50 0.55 0.92 RG 1 w 34 510 527 90 re S');
  drawText('F2', 11, 48, 580, String(`Subject: ${primary.subjectFull || primary.subject || 'Quiz'}`).slice(0, 78));
  drawText('F2', 15, 48, 540, `SCORE: ${score} / ${total}  (${pct}%)`, isPass ? [0.02, 0.47, 0.34] : [0.73, 0.11, 0.11]);
  drawText('F2', 13, 340, 540, `STATUS: ${isPass ? '[PASSED]' : '[FAILED]'}`, isPass ? [0.02, 0.47, 0.34] : [0.73, 0.11, 0.11]);
  drawText('F1', 10, 48, 520, `Time Taken: ${primary.timeTaken || '-'}   |   Tab Switches: ${primary.tabSwitches || 0}`);

  let y = 478;
  drawText('F2', 11.5, 34, y, `ALL ATTEMPTED QUIZZES RECORD (${list.length} Attempt${list.length === 1 ? '' : 's'})`);
  y -= 18;
  ops.push(`0.12 0.16 0.25 rg 34 ${y - 4} 527 20 re f`);
  drawText('F2', 9, 42, y + 2, '#', [1, 1, 1]);
  drawText('F2', 9, 64, y + 2, 'SUBJECT / UNIT', [1, 1, 1]);
  drawText('F2', 9, 315, y + 2, 'SCORE', [1, 1, 1]);
  drawText('F2', 9, 380, y + 2, 'PERCENT', [1, 1, 1]);
  drawText('F2', 9, 438, y + 2, 'STATUS', [1, 1, 1]);
  drawText('F2', 9, 502, y + 2, 'TIME', [1, 1, 1]);
  y -= 22;

  let sumScore = 0;
  let sumMax = 0;
  list.slice(0, 12).forEach((qRow, idx) => {
    const qScore = Number(qRow.score) || 0;
    const qTot = Number(qRow.total) || 50;
    const qPct = qRow.percent ?? 0;
    const qPass = qRow.status === 'PASSED';
    sumScore += qScore;
    sumMax += qTot;
    if (idx % 2 === 1) ops.push(`0.97 0.98 0.99 rg 34 ${y - 4} 527 18 re f`);
    drawText('F1', 9, 42, y, String(idx + 1));
    drawText('F1', 9, 64, y, pdfCleanAscii(qRow.subject || 'Quiz').slice(0, 42));
    drawText('F2', 9, 315, y, `${qScore} / ${qTot}`);
    drawText('F1', 9, 384, y, `${qPct}%`);
    drawText('F2', 9, 438, y, qPass ? 'PASSED' : 'FAILED', qPass ? [0.02, 0.47, 0.34] : [0.73, 0.11, 0.11]);
    drawText('F1', 9, 502, y, String(qRow.timeTaken || '-').slice(0, 10));
    ops.push(`0.88 0.91 0.95 RG 0.5 w 34 ${y - 5} m 561 ${y - 5} l S`);
    y -= 20;
  });

  if (list.length > 0 && y > 95) {
    const overallPct = sumMax > 0 ? Math.round((sumScore / sumMax) * 100) : 0;
    ops.push(`0.93 0.95 1.00 rg 34 ${y - 6} 527 22 re f`);
    drawText('F2', 9.5, 64, y, `AGGREGATE TOTAL (${list.length} Quizzes):`);
    drawText('F2', 9.5, 315, y, `${sumScore} / ${sumMax}`);
    drawText('F2', 9.5, 384, y, `${overallPct}%`);
    y -= 28;
  }

  // Pending Units summary per Subject Code
  const subjUnitMap = new Map();
  list.forEach(qRow => {
    const raw = `${qRow.unitLabel || ''} | ${qRow.subject || ''} | ${qRow.subjectFull || ''}`;
    const cm = String(qRow.subjectCode || '').trim() || ((raw.match(/\b([A-Z]{2,4}\d{4,6})\b/i) || [])[1] || '').toUpperCase();
    if (!cm) return;
    if (!subjUnitMap.has(cm)) subjUnitMap.set(cm, new Set());
    const set = subjUnitMap.get(cm);
    if (/all\s*units|i\s*[-]\s*v/i.test(raw)) {
      ['Unit I', 'Unit II', 'Unit III', 'Unit IV', 'Unit V'].forEach(u => set.add(u));
    } else {
      if (/\bIII\b/i.test(raw)) set.add('Unit III');
      if (/\bIV\b/i.test(raw)) set.add('Unit IV');
      if (/\bII\b/i.test(raw)) set.add('Unit II');
      if (/\bV\b/i.test(raw)) set.add('Unit V');
      if (/\bI\b/i.test(raw)) set.add('Unit I');
    }
  });
  if (subjUnitMap.size > 0 && y > 110) {
    drawText('F2', 10, 34, y, 'PENDING UNITS STATUS (TO COMPLETE):', [0.70, 0.32, 0.04]);
    y -= 14;
    const allUnits = ['Unit I', 'Unit II', 'Unit III', 'Unit IV', 'Unit V'];
    [...subjUnitMap.entries()].slice(0, 4).forEach(([code, doneSet]) => {
      if (y <= 92) return;
      const done = allUnits.filter(u => doneSet.has(u));
      const pend = allUnits.filter(u => !doneSet.has(u));
      const line = `${code}: Done [${done.length ? done.join(', ') : 'None'}] | ${pend.length ? 'Pending: ' + pend.join(', ') : 'All 5 Units Completed [100%]'}`;
      drawText('F1', 8.8, 42, y, line.slice(0, 86), pend.length ? [0.55, 0.25, 0.05] : [0.02, 0.47, 0.34]);
      y -= 13;
    });
  }

  ops.push('0.70 0.75 0.82 RG 0.8 w 34 86 m 561 86 l S');
  drawText('F1', 9, 44, 62, 'Verified Digital Result Report - CrazyCoding CSE Quiz Portal');
  ops.push('0.20 0.25 0.33 RG 1 w 395 66 m 548 66 l S');
  drawText('F2', 10, 428, 72, 'Mr. Ankush');
  drawText('F1', 8.5, 396, 54, 'Asst. Prof., CSE & Founder CrazyCoding');

  const streamContent = ops.join('\n') + '\n';
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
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
const DEFAULT_REMINDER_CONFIG = {
  enabled: false,
  frequency: 'weekly', // 'daily' | 'weekly'
  channel: 'whatsapp', // 'whatsapp' | 'sms' | 'both'
  smsProvider: 'fast2sms', // 'fast2sms' | 'twilio'
  fast2smsApiKey: '',
  twilioAccountSid: '',
  twilioAuthToken: '',
  twilioFrom: '',
  messageTemplate: 'Namaste {name}! CrazyCoding Quiz Reminder: Apni taiyari strong rakhne ke liye aaj ek naya Unit MCQ test zaroor practice karein. Last score: {score}/{total} ({percent}%). Portal: {portalUrl} — Prof. Ankush (CSE)',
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

function getUniqueStudentsForReminders() {
  let rows = [];
  try {
    rows = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
  } catch (e) { rows = []; }
  const map = new Map();
  rows.forEach((raw, idx) => {
    const rec = normalizeServerRecord(raw, idx);
    if (!rec) return;
    const digits = normalizeIndiaPhoneDigits(rec.phone);
    if (!digits) return;
    const existing = map.get(digits);
    if (!existing || (Number(rec.id) || 0) > (Number(existing.id) || 0)) {
      map.set(digits, Object.assign({}, rec, { phoneDigits: digits }));
    }
  });
  return Array.from(map.values());
}

function formatReminderMessage(template, student, portalUrl) {
  return String(template || DEFAULT_REMINDER_CONFIG.messageTemplate)
    .replace(/\{name\}/gi, student.name || 'Student')
    .replace(/\{quid\}/gi, student.quid || 'N/A')
    .replace(/\{subject\}/gi, student.subject || 'Quiz')
    .replace(/\{score\}/gi, String(student.score ?? 0))
    .replace(/\{total\}/gi, String(student.total ?? 50))
    .replace(/\{percent\}/gi, String(student.percent ?? 0))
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

async function sendReminderWhatsApp(digits, message) {
  if (!waState.available || waState.status !== 'ready' || !waClient) {
    throw new Error('WhatsApp bridge not connected (scan QR first).');
  }
  const numObj = await waClient.getNumberId(digits).catch(() => null);
  const chatId = numObj && numObj._serialized ? numObj._serialized : `${digits}@c.us`;
  await waClient.sendMessage(chatId, message);
  return 'whatsapp';
}

let reminderRunInProgress = false;

async function runStudentReminders(options = {}) {
  if (reminderRunInProgress) {
    return { status: 'busy', message: 'Reminder job already running.' };
  }
  reminderRunInProgress = true;
  try {
    const cfg = loadReminderConfig();
    const logData = loadReminderLog();
    const intervalMs = cfg.frequency === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const portalUrl = `http://${getLocalIP()}:${PORT}`;

    const testPhoneDigits = options.testPhone ? normalizeIndiaPhoneDigits(options.testPhone) : '';
    let targets = [];
    if (testPhoneDigits) {
      const matched = getUniqueStudentsForReminders().find(s => s.phoneDigits === testPhoneDigits);
      targets = [matched || {
        name: 'Test Student',
        quid: 'TEST-01',
        subject: 'Practice Quiz',
        score: 42,
        total: 50,
        percent: 84,
        phoneDigits: testPhoneDigits
      }];
    } else {
      targets = getUniqueStudentsForReminders().filter(s => {
        if (options.force) return true;
        const prev = logData.byPhone[s.phoneDigits];
        if (!prev || !prev.lastSentAt) return true;
        return (now - Number(prev.lastSentAt)) >= intervalMs;
      });
    }

    let sent = 0;
    let failed = 0;
    const details = [];

    for (const student of targets) {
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
      }

      if (targets.length > 1) {
        await new Promise(r => setTimeout(r, 1200));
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
      details: details.slice(0, 20)
    };
  } finally {
    reminderRunInProgress = false;
  }
}

function getReminderStatusSnapshot() {
  const cfg = loadReminderConfig();
  const logData = loadReminderLog();
  const students = getUniqueStudentsForReminders();
  const intervalMs = cfg.frequency === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const dueCount = students.filter(s => {
    const prev = logData.byPhone[s.phoneDigits];
    return !prev || !prev.lastSentAt || (now - Number(prev.lastSentAt)) >= intervalMs;
  }).length;

  return {
    config: {
      enabled: !!cfg.enabled,
      frequency: cfg.frequency,
      channel: cfg.channel,
      smsProvider: cfg.smsProvider,
      messageTemplate: cfg.messageTemplate,
      lastRunAt: cfg.lastRunAt,
      hasFast2smsKey: Boolean(cfg.fast2smsApiKey || process.env.FAST2SMS_API_KEY),
      hasTwilioCreds: Boolean((cfg.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID) && (cfg.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN) && (cfg.twilioFrom || process.env.TWILIO_FROM)),
      twilioFrom: cfg.twilioFrom || ''
    },
    totalUniqueStudents: students.length,
    dueCount,
    waReady: waState.status === 'ready',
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

        currentData.unshift(newRecord);

        // Write permanently to students_database.json with clean formatting
        fs.writeFileSync(DATA_FILE, JSON.stringify(currentData, null, 2), 'utf8');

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

  // API 2: GET /api/submissions — Fetch all saved JSON submissions
  if (req.method === 'GET' && req.url === '/api/submissions') {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf8') || '[]';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: err.message }));
    }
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

          const pdfBuf = buildOfficialResultPdfBuffer(primary, allRecords);
          const safeName = String(primary.name || 'Student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
          const safeQuid = String(primary.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_') || 'Result';
          const fileName = `CrazyCoding_Result_${safeName}_${safeQuid}.pdf`;

          const numObj = await waClient.getNumberId(digits).catch(() => null);
          if (numObj === null) {
            // Verify whether getNumberId returned null specifically because not on WhatsApp vs error
            const fallbackChatId = `${digits}@c.us`;
            const isReg = await waClient.isRegisteredUser(fallbackChatId).catch(() => true);
            if (isReg === false) {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ status: 'error', message: `Number +${digits} WhatsApp par registered nahi mila.` }));
              return;
            }
          }
          const chatId = numObj && numObj._serialized ? numObj._serialized : `${digits}@c.us`;
          const media = new MessageMedia('application/pdf', pdfBuf.toString('base64'), fileName);
          await waClient.sendMessage(chatId, media, { sendMediaAsDocument: true });

          console.log(`[WA PDF SENT] Sent ${fileName} to +${digits}`);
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
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(getReminderStatusSnapshot()));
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
          lastRunAt: current.lastRunAt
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
