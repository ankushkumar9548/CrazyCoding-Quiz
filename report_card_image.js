const fs = require('fs');
const puppeteer = require('puppeteer-core');

const SYSTEM_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function escapeHtml(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function calcGrade(pct) {
  const p = Number(pct) || 0;
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B+';
  if (p >= 60) return 'B';
  if (p >= 50) return 'C';
  if (p >= 40) return 'D';
  return 'F';
}

function parseSubjectParts(rawSubj) {
  const s = String(rawSubj || 'CS31105 — Front-End Web Development').trim();
  const cm = s.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
  const code = cm ? cm[1].toUpperCase() : 'QUIZ';
  let name = s;
  if (cm) {
    name = s.replace(new RegExp('^' + cm[1] + '\\s*[—\\-–•]*\\s*', 'i'), '').trim();
  }
  name = name.replace(/\s*•\s*/g, ' — ').trim() || s;
  return { code, name };
}

function inferSemester(rawSubj, explicitSem) {
  if (explicitSem && Number(explicitSem) > 0) return `Semester ${Number(explicitSem)}`;
  const cm = String(rawSubj || '').match(/\b[A-Z]{2,4}(\d{2})\d+\b/i);
  if (cm) {
    const code = cm[0].toUpperCase();
    const semDigit = Number(code.replace(/^[A-Z]+/, '')[1]);
    if (semDigit >= 1 && semDigit <= 8) return `Semester ${semDigit}`;
  }
  return 'Semester 1';
}

function buildReportCardHtml(primary = {}, quizzes = [], opts = {}) {
  const list = Array.isArray(quizzes) && quizzes.length > 0 ? quizzes : [primary];
  const displayList = list.slice(0, 7);

  const studentName = String(primary.name || 'Student').trim();
  const quid = String(primary.quid || 'N/A').trim();
  const section = String(primary.section || 'I').trim().toUpperCase();
  const semLabel = inferSemester(primary.subject || (displayList[0] && displayList[0].subject), primary.semester);
  const academicYear = opts.academicYear || '2026 - 2027';
  const mode = opts.mode || 'result'; // 'top10' | 'guidance' | 'result'
  const rank = opts.rank ? Number(opts.rank) : 0;

  let totalObt = 0;
  let totalMax = 0;
  displayList.forEach(q => {
    totalObt += Number(q.score !== undefined ? q.score : q.correct) || 0;
    totalMax += Number(q.total) || 0;
  });
  // Compute full total across all quizzes if more than 7
  if (list.length > displayList.length) {
    totalObt = list.reduce((a, q) => a + (Number(q.score !== undefined ? q.score : q.correct) || 0), 0);
    totalMax = list.reduce((a, q) => a + (Number(q.total) || 0), 0);
  }
  const overallPct = totalMax > 0 ? (totalObt / totalMax) * 100 : (Number(primary.percent) || 0);
  const pctStr = overallPct.toFixed(overallPct % 1 === 0 ? 0 : 2) + '%';
  const grade = calcGrade(overallPct);
  const isPass = overallPct >= 40;

  let resultText = isPass ? 'Pass' : 'Needs Practice';
  let resultClass = isPass ? 'res-pass' : 'res-fail';
  let resultIcon = isPass ? '✓' : '!';
  if (mode === 'result' && String(primary.overallStatus || '').toUpperCase() === 'PENDING') {
    resultText = 'Pending';
    resultClass = 'res-pending';
    resultIcon = '◷';
  }

  let ribbonSub = '';
  if (mode === 'top10' && rank > 0) {
    const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : '🏆'));
    ribbonSub = `<div class="ribbon-pill gold-pill">${medal} TOP 10 ACHIEVER • RANK #${rank}</div>`;
  } else if (mode === 'guidance') {
    ribbonSub = `<div class="ribbon-pill sky-pill">📈 PROGRESS &amp; PRACTICE REPORT</div>`;
  } else if (opts.subjectLabel && opts.subjectLabel !== 'All Subjects (Overall)') {
    ribbonSub = `<div class="ribbon-pill blue-pill">📚 ${escapeHtml(opts.subjectLabel)}</div>`;
  }

  let remarksText = opts.remarks || '';
  if (!remarksText) {
    if (mode === 'top10') {
      remarksText = 'Excellent Performance! Keep Learning and Continue to Shine in Your Future! 🌟';
    } else if (mode === 'guidance') {
      remarksText = 'Keep Practicing Daily! Review Explanations & Examples — You Can Easily Score 75%+! 💪';
    } else if (overallPct >= 85) {
      remarksText = 'Outstanding Performance! Keep Learning and Continue to Shine in Your Future! 😊';
    } else if (overallPct >= 60) {
      remarksText = 'Good Job! Consistent Practice Will Take You to the Top 10! Keep Going! 🚀';
    } else if (isPass) {
      remarksText = 'You Passed! Practice More MCQs Regularly to Boost Your Score Above 75%! 👍';
    } else {
      remarksText = 'Don’t Give Up! Practice Daily & Re-Attempt Without Tab Switching to Pass! 💪';
    }
  }

  const rowsHtml = displayList.map((q, idx) => {
    const sc = Number(q.score !== undefined ? q.score : q.correct) || 0;
    const tot = Number(q.total) || 100;
    const pct = Number(q.percent !== undefined ? q.percent : (tot > 0 ? Math.round((sc / tot) * 100) : 0));
    const gr = calcGrade(pct);
    const { code, name } = parseSubjectParts(q.subject || q.subjectFull || '');
    const grColor = pct >= 80 ? '#0a2a66' : (pct >= 40 ? '#0369a1' : '#b91c1c');
    return `
      <tr>
        <td class="c-sno">${idx + 1}</td>
        <td class="c-code">${escapeHtml(code)}</td>
        <td class="c-name">${escapeHtml(name)}</td>
        <td class="c-num">${sc}</td>
        <td class="c-num">${tot}</td>
        <td class="c-num c-bold">${Math.round(pct)}%</td>
        <td class="c-grade" style="color:${grColor};">${gr}</td>
      </tr>
    `;
  }).join('');

  const extraNote = list.length > displayList.length
    ? `<div class="extra-note">+ ${list.length - displayList.length} more quiz attempt(s) included in Performance Summary</div>`
    : '';

  const gradeColor = overallPct >= 80 ? '#dc2626' : (overallPct >= 40 ? '#0284c7' : '#b91c1c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    font-family: 'Segoe UI', 'Calibri', Arial, sans-serif;
    background: #eef6ff;
  }
  .sheet {
    position: relative;
    width: 1200px;
    background:
      radial-gradient(circle at 12% 10%, rgba(56,189,248,0.22), transparent 34%),
      radial-gradient(circle at 88% 12%, rgba(37,99,235,0.20), transparent 36%),
      linear-gradient(180deg, #f8fbff 0%, #ffffff 48%, #f0f7ff 100%);
    border: 6px solid #0a2a66;
    display: flex;
    flex-direction: column;
  }
  .circuit-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.45;
  }
  .top-ribbon-bar {
    position: relative;
    height: 138px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 36px 0 36px;
    z-index: 2;
  }
  .brand-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .brand-logo-wrap {
    width: 112px;
    height: 112px;
    display: flex;
    align-items: center;
    justify-content: center;
    filter: drop-shadow(0 6px 14px rgba(15, 23, 42, 0.16));
  }
  .brand-text {
    display: flex;
    flex-direction: column;
  }
  .brand-name {
    font-size: 56px;
    font-weight: 900;
    letter-spacing: -1.5px;
    line-height: 0.96;
  }
  .brand-name .crazy { color: #0a2a66; }
  .brand-name .coding {
    background: linear-gradient(90deg, #f97316, #eab308);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .brand-tagline {
    font-size: 20px;
    font-weight: 800;
    font-style: italic;
    color: #0a2a66;
    margin-top: 4px;
    text-align: center;
    letter-spacing: 0.2px;
  }
  .brand-divider {
    width: 3px;
    height: 82px;
    background: #0a2a66;
    opacity: 0.75;
    border-radius: 2px;
    margin: 0 8px;
  }
  .lpg-pill {
    background: linear-gradient(135deg, #0b2e6f, #0e4a9e);
    color: #fff;
    padding: 12px 26px;
    border-radius: 16px;
    border: 2.5px solid #38bdf8;
    text-align: center;
    box-shadow: 0 8px 20px rgba(10, 42, 102, 0.25);
  }
  .lpg-main {
    font-size: 21px;
    font-weight: 900;
    color: #fde047;
    letter-spacing: 0.4px;
  }
  .lpg-sub {
    font-size: 16px;
    font-style: italic;
    color: #e0f2fe;
    margin-top: 2px;
  }
  .mascot-box {
    width: 150px;
    height: 136px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .title-banner-wrap {
    position: relative;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: -10px;
    margin-bottom: 12px;
  }
  .title-banner-line {
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .side-stripe {
    flex: 1;
    height: 14px;
    background: linear-gradient(90deg, #0284c7, #facc15);
  }
  .side-stripe.right {
    background: linear-gradient(90deg, #facc15, #0284c7);
  }
  .report-title {
    background: linear-gradient(180deg, #0d347d 0%, #071f4f 100%);
    color: #fff;
    padding: 8px 46px;
    border: 4px solid #facc15;
    border-radius: 16px;
    font-size: 36px;
    font-weight: 900;
    letter-spacing: 2px;
    display: flex;
    align-items: center;
    gap: 18px;
    box-shadow: 0 8px 20px rgba(7, 31, 79, 0.30);
    text-transform: uppercase;
  }
  .report-title .rc-gold { color: #fde047; }
  .report-title .star { color: #facc15; font-size: 26px; }
  .ribbon-pill {
    margin-top: 6px;
    padding: 5px 20px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 900;
    letter-spacing: 0.6px;
    border: 2px solid #fff;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.22);
    z-index: 4;
  }
  .gold-pill { background: linear-gradient(90deg, #f59e0b, #b45309); color: #fff; }
  .sky-pill  { background: linear-gradient(90deg, #0284c7, #0369a1); color: #fff; }
  .blue-pill { background: linear-gradient(90deg, #1d4ed8, #0f172a); color: #fff; }

  .content {
    position: relative;
    z-index: 2;
    padding: 0 28px;
    display: flex;
    flex-direction: column;
    gap: 13px;
    flex: 1;
  }
  .info-row {
    display: flex;
    gap: 18px;
    align-items: center;
  }
  .info-card {
    flex: 1;
    background: rgba(255, 255, 255, 0.94);
    border: 2.5px solid #2563eb;
    border-radius: 16px;
    padding: 12px 22px;
    display: grid;
    grid-template-columns: 1.15fr 2px 1fr;
    gap: 18px;
    align-items: center;
    box-shadow: 0 5px 14px rgba(37, 99, 235, 0.08);
  }
  .info-div {
    width: 2px;
    height: 76px;
    background: #1e3a8a;
    opacity: 0.45;
  }
  .info-col {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .info-item {
    display: grid;
    grid-template-columns: 148px 14px 1fr;
    font-size: 16px;
    align-items: baseline;
  }
  .info-lbl { font-weight: 800; color: #0a2a66; }
  .info-sep { font-weight: 800; color: #0a2a66; }
  .info-val {
    font-weight: 700;
    color: #0f172a;
    border-bottom: 1.5px solid #93c5fd;
    padding-bottom: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dream-quote {
    width: 190px;
    text-align: center;
    font-size: 27px;
    font-weight: 900;
    font-style: italic;
    color: #0a2a66;
    line-height: 1.15;
    transform: rotate(-7deg);
    text-shadow: 0 2px 0 rgba(255,255,255,0.9);
  }

  .main-grid {
    display: grid;
    grid-template-columns: 1fr 278px;
    gap: 16px;
    align-items: stretch;
  }
  .table-wrap {
    background: #fff;
    border: 2.5px solid #0284c7;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 6px 16px rgba(2, 132, 199, 0.09);
    display: flex;
    flex-direction: column;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 15px;
  }
  thead th {
    background: linear-gradient(180deg, #0d347d, #0a2a66);
    color: #fff;
    font-weight: 800;
    padding: 10px 8px;
    border-right: 1px solid rgba(255,255,255,0.22);
    font-size: 14px;
    text-align: center;
  }
  thead th:last-child { border-right: none; }
  tbody tr:nth-child(even) { background: #f0f7ff; }
  tbody td {
    padding: 8px 8px;
    border-top: 1px solid #bfdbfe;
    border-right: 1px solid #bfdbfe;
    color: #0f172a;
    vertical-align: middle;
  }
  tbody td:last-child { border-right: none; }
  .c-sno { width: 68px; text-align: center; font-weight: 700; color: #0a2a66; white-space: nowrap; }
  .c-code { width: 98px; text-align: center; font-weight: 800; color: #1e3a8a; white-space: nowrap; }
  .c-name { text-align: left; font-weight: 600; }
  .c-num { width: 72px; text-align: center; font-weight: 600; white-space: nowrap; }
  .c-bold { font-weight: 800; color: #0a2a66; }
  .c-grade { width: 66px; text-align: center; font-weight: 900; font-size: 16px; white-space: nowrap; }
  .extra-note {
    font-size: 12px;
    font-weight: 700;
    color: #0369a1;
    background: #e0f2fe;
    text-align: center;
    padding: 4px 8px;
    margin-top: auto;
  }

  .summary-card {
    background: #fff;
    border: 2.5px solid #0284c7;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 6px 16px rgba(2, 132, 199, 0.12);
    display: flex;
    flex-direction: column;
  }
  .summary-head {
    background: linear-gradient(135deg, #0d347d, #0a2a66);
    color: #fff;
    padding: 10px 14px;
    font-size: 18px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .sum-row {
    display: grid;
    grid-template-columns: 112px 12px 1fr;
    align-items: center;
    padding: 11px 14px;
    border-bottom: 1.5px solid #dbeafe;
    font-size: 16px;
    font-weight: 800;
    color: #0a2a66;
  }
  .sum-row:last-child { border-bottom: none; }
  .sum-row.pct-row {
    background: linear-gradient(90deg, #fef08a, #fde047);
  }
  .sum-val { text-align: center; color: #0f172a; font-size: 18px; font-weight: 900; }
  .sum-val.pct-val { font-size: 23px; color: #0a2a66; }
  .sum-val.grade-val { font-size: 28px; color: ${gradeColor}; line-height: 1; }
  .res-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 18px;
    font-weight: 900;
  }
  .res-badge .dot {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 900;
  }
  .res-pass { color: #15803d; }
  .res-pass .dot { background: #16a34a; }
  .res-pending { color: #b45309; }
  .res-pending .dot { background: #f59e0b; }
  .res-fail { color: #b91c1c; }
  .res-fail .dot { background: #dc2626; }

  .bottom-row {
    display: grid;
    grid-template-columns: 1.55fr 0.72fr 0.72fr;
    gap: 16px;
    margin-top: 12px;
    padding-top: 12px;
    padding-bottom: 18px;
  }
  .footer {
    position: relative;
    z-index: 3;
    height: 58px;
    background: #072257;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .b-card {
    position: relative;
    background: rgba(240, 249, 255, 0.92);
    border: 2.5px solid #38bdf8;
    border-radius: 14px;
    padding: 20px 18px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    min-height: 92px;
  }
  .b-pill {
    position: absolute;
    top: -14px;
    left: 16px;
    background: #0a2a66;
    color: #fff;
    padding: 4px 16px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 3px 8px rgba(10, 42, 102, 0.25);
  }
  .b-pill.center { left: 50%; transform: translateX(-50%); white-space: nowrap; }
  .remarks-txt {
    font-size: 18px;
    font-weight: 800;
    font-style: italic;
    color: #0a2a66;
    line-height: 1.32;
  }
  .sig-line {
    width: 82%;
    border-bottom: 2px solid #0a2a66;
    margin: 2px 0 4px;
    height: 30px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .sig-label {
    font-size: 13px;
    font-weight: 800;
    color: #0f172a;
  }
  .sig-sub {
    font-size: 11px;
    font-weight: 600;
    color: #475569;
  }

  .footer_unused_marker { display: none; }
  .foot-left {
    display: flex;
    align-items: center;
    gap: 20px;
    padding-left: 28px;
    color: #fff;
    font-size: 17px;
    font-weight: 800;
  }
  .foot-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .foot-sep { color: rgba(255,255,255,0.45); font-weight: 400; }
  .foot-ico {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 900;
    color: #fff;
  }
  .ico-ig { background: linear-gradient(135deg, #f58529, #dd2a7b, #8134af); }
  .ico-yt { background: #ef4444; }
  .ico-wa { background: #22c55e; border-radius: 50%; }
  .foot-right {
    position: relative;
    height: 100%;
    padding: 0 38px 0 58px;
    background: linear-gradient(90deg, #facc15, #fde047);
    clip-path: polygon(28px 0, 100% 0, 100% 100%, 0 100%);
    display: flex;
    align-items: center;
    gap: 14px;
    color: #072257;
    font-size: 21px;
    font-weight: 900;
    font-style: italic;
  }
  .foot-right .code-end {
    background: #072257;
    color: #facc15;
    padding: 3px 9px;
    border-radius: 8px;
    font-style: normal;
    font-size: 16px;
  }
</style>
</head>
<body>
<div class="sheet">
  <svg class="circuit-bg" viewBox="0 0 1200 820" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#38bdf8" stroke-width="2" fill="none">
      <path d="M0 160 H110 L145 125 H220" /><circle cx="220" cy="125" r="4" fill="#38bdf8"/>
      <path d="M0 240 H70 L95 215 H155" /><circle cx="155" cy="215" r="4" fill="#38bdf8"/>
      <path d="M1200 175 H1080 L1045 140 H980" /><circle cx="980" cy="140" r="4" fill="#38bdf8"/>
      <path d="M1200 280 H1110 L1080 250 H1020" /><circle cx="1020" cy="250" r="4" fill="#38bdf8"/>
      <path d="M0 610 H90 L130 570 H190" /><circle cx="190" cy="570" r="4" fill="#38bdf8"/>
      <path d="M1200 620 H1090 L1055 585 H990" /><circle cx="990" cy="585" r="4" fill="#38bdf8"/>
    </g>
  </svg>

  <div class="top-ribbon-bar">
    <div class="brand-left">
      <div class="brand-logo-wrap">
        <svg viewBox="0 0 120 120" width="108" height="108" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#facc15"/>
              <stop offset="35%" stop-color="#f97316"/>
              <stop offset="68%" stop-color="#ec4899"/>
              <stop offset="100%" stop-color="#2563eb"/>
            </linearGradient>
          </defs>
          <path d="M88 33 A38 38 0 1 0 88 87" fill="none" stroke="url(#cg)" stroke-width="19" stroke-linecap="round"/>
          <circle cx="60" cy="60" r="24" fill="#fff"/>
          <text x="60" y="67" text-anchor="middle" font-family="Consolas,monospace" font-size="22" font-weight="900" fill="#0a2a66">&lt;/&gt;</text>
        </svg>
      </div>
      <div class="brand-text">
        <div class="brand-name"><span class="crazy">Crazy</span><span class="coding">Coding</span></div>
        <div class="brand-tagline">Skills Seekhiye, Future Banaiye</div>
      </div>
      <div class="brand-divider"></div>
      <div class="lpg-pill">
        <div class="lpg-main">Learn • Practice • Grow</div>
        <div class="lpg-sub">with CrazyCoding</div>
      </div>
    </div>

    <div class="mascot-box">
      <svg viewBox="0 0 140 130" width="136" height="126" xmlns="http://www.w3.org/2000/svg">
        <circle cx="72" cy="68" r="54" fill="#dbeafe" stroke="#38bdf8" stroke-width="3"/>
        <!-- Body -->
        <path d="M40 112 C40 88, 104 88, 104 112" fill="#0a2a66"/>
        <circle cx="72" cy="58" r="27" fill="#fde2c4" stroke="#0a2a66" stroke-width="3"/>
        <!-- Hair -->
        <path d="M45 55 C44 26, 98 22, 100 54 C93 38, 72 34, 58 42 C53 45, 49 48, 45 55 Z" fill="#1e293b"/>
        <!-- Eyes & smile -->
        <circle cx="62" cy="58" r="4" fill="#0f172a"/>
        <circle cx="82" cy="58" r="4" fill="#0f172a"/>
        <circle cx="63.5" cy="56.5" r="1.4" fill="#fff"/>
        <circle cx="83.5" cy="56.5" r="1.4" fill="#fff"/>
        <path d="M62 70 Q72 79 82 70" fill="none" stroke="#b91c1c" stroke-width="3" stroke-linecap="round"/>
        <!-- Laptop -->
        <rect x="40" y="90" width="64" height="32" rx="6" fill="#334155" stroke="#0a2a66" stroke-width="2.5"/>
        <circle cx="72" cy="106" r="6" fill="#facc15"/>
        <text x="72" y="109" text-anchor="middle" font-size="8" font-weight="900" fill="#0a2a66">&lt;/&gt;</text>
        <!-- Thumbs up badge -->
        <circle cx="112" cy="84" r="14" fill="#facc15" stroke="#0a2a66" stroke-width="2.5"/>
        <text x="112" y="90" text-anchor="middle" font-size="16">👍</text>
      </svg>
    </div>
  </div>

  <div class="title-banner-wrap">
    <div class="title-banner-line">
      <div class="side-stripe"></div>
      <div class="report-title">
        <span class="star">★</span>
        <span>REPORT <span class="rc-gold">CARD</span></span>
        <span class="star">★</span>
      </div>
      <div class="side-stripe right"></div>
    </div>
    ${ribbonSub}
  </div>

  <div class="content">
    <div class="info-row">
      <div class="info-card">
        <div class="info-col">
          <div class="info-item"><span class="info-lbl">Student Name</span><span class="info-sep">:</span><span class="info-val">${escapeHtml(studentName)}</span></div>
          <div class="info-item"><span class="info-lbl">Enrollment / QID</span><span class="info-sep">:</span><span class="info-val">${escapeHtml(quid)}</span></div>
          <div class="info-item"><span class="info-lbl">Program / Sec</span><span class="info-sep">:</span><span class="info-val">B.Tech CSE • Section ${escapeHtml(section)}</span></div>
        </div>
        <div class="info-div"></div>
        <div class="info-col">
          <div class="info-item"><span class="info-lbl">Semester</span><span class="info-sep">:</span><span class="info-val">${escapeHtml(semLabel)}</span></div>
          <div class="info-item"><span class="info-lbl">Academic Year</span><span class="info-sep">:</span><span class="info-val">${escapeHtml(academicYear)}</span></div>
          <div class="info-item"><span class="info-lbl">Portal</span><span class="info-sep">:</span><span class="info-val">CrazyCoding Quiz Portal</span></div>
        </div>
      </div>
      <div class="dream-quote">Dream Big...<br/>Code Bigger...</div>
    </div>

    <div class="main-grid">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="white-space:nowrap;">S. No.</th>
              <th>Code</th>
              <th style="text-align:left;">Subject / Unit Name</th>
              <th>Marks</th>
              <th>Total</th>
              <th style="white-space:nowrap;">Score %</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        ${extraNote}
      </div>

      <div class="summary-card">
        <div class="summary-head">🏆 Performance Summary</div>
        <div class="sum-row"><span>Total Marks</span><span>:</span><span class="sum-val">${totalObt} / ${totalMax}</span></div>
        <div class="sum-row pct-row"><span>Percentage</span><span>:</span><span class="sum-val pct-val">${pctStr}</span></div>
        <div class="sum-row"><span>Grade</span><span>:</span><span class="sum-val grade-val">${grade}</span></div>
        <div class="sum-row">
          <span>Result</span><span>:</span>
          <span class="sum-val">
            <span class="res-badge ${resultClass}"><span class="dot">${resultIcon}</span> ${resultText}</span>
          </span>
        </div>
      </div>
    </div>

    <div class="bottom-row">
      <div class="b-card">
        <div class="b-pill">📝 Remarks :</div>
        <div class="remarks-txt">${escapeHtml(remarksText)}</div>
      </div>
      <div class="b-card">
        <div class="b-pill center">👤 Teacher’s Sign</div>
        <div class="sig-line">
          <svg viewBox="0 0 180 42" width="132" height="30" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 30 C22 6, 36 8, 34 29 C38 22, 46 18, 52 28 C58 18, 66 22, 70 28 C78 14, 88 12, 92 27 C100 18, 110 26, 122 24 C134 22, 148 25, 168 20" fill="none" stroke="#0a2a66" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="sig-label">Prof. Ankush</div>
        <div class="sig-sub">Asst. Prof., Dept. of CSE</div>
      </div>
      <div class="b-card">
        <div class="b-pill center">★ Verified By</div>
        <div class="sig-line">
          <span style="font-size:12px; font-weight:900; color:#0284c7; letter-spacing:1.4px; border:1.8px solid #0284c7; padding:1px 8px; border-radius:4px; margin-bottom:3px;">DIGITALLY VERIFIED</span>
        </div>
        <div class="sig-label">CrazyCoding Portal</div>
        <div class="sig-sub">Authorized Signatory</div>
      </div>
    </div>
  </div>

  <div class="footer">
    <div class="foot-left">
      <div class="foot-item"><span class="foot-ico ico-ig">IG</span> Crazy_coding01</div>
      <span class="foot-sep">|</span>
      <div class="foot-item"><span class="foot-ico ico-yt">▶</span> crazycoding1</div>
      <span class="foot-sep">|</span>
      <div class="foot-item"><span class="foot-ico ico-wa">✆</span> 9568326772</div>
    </div>
    <div class="foot-right">
      <span>Be a Better Coder... Be a CrazyCoder !</span>
      <span class="code-end">&lt;/&gt;</span>
    </div>
  </div>
</div>
</body>
</html>`;
}

async function renderHtmlToPngBuffer(html, sharedBrowser = null) {
  let ownBrowser = null;
  let page = null;
  try {
    let browser = sharedBrowser;
    if (!browser || typeof browser.newPage !== 'function') {
      ownBrowser = await puppeteer.launch({
        executablePath: fs.existsSync(SYSTEM_CHROME) ? SYSTEM_CHROME : undefined,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });
      browser = ownBrowser;
    }
    page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 900, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: 'load', timeout: 15000 });
    const clip = await page.evaluate(() => {
      const el = document.querySelector('.sheet');
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: Math.ceil(r.height) };
    });
    const pngBuf = await page.screenshot({ type: 'png', clip });
    return Buffer.from(pngBuf);
  } finally {
    if (page) { try { await page.close(); } catch (e) {} }
    if (ownBrowser) { try { await ownBrowser.close(); } catch (e) {} }
  }
}

async function buildOfficialReportCardPngBuffer(primary, quizzes, opts = {}, sharedBrowser = null) {
  const html = buildReportCardHtml(primary, quizzes, opts);
  return await renderHtmlToPngBuffer(html, sharedBrowser);
}

module.exports = {
  buildReportCardHtml,
  buildOfficialReportCardPngBuffer
};
