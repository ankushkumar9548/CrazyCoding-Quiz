/**
 * ═══════════════════════════════════════════════════════════
 *  CrazyCoding Quiz Practice — script.js
 *  Subject : Front-End Web Development (HTML, CSS & JS)
 *  Author  : Mr. Ankush (Assistant Professor, CSE)
 *  Format  : 50 random questions per attempt from selected unit
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

/* ════════════════════════════════════════════════════════════
   1 & 2.  SEALED ENCRYPTED QUESTION VAULT CLIENT
════════════════════════════════════════════════════════════ */
const _ccqSecure = (function () {
  const vault = (typeof window !== 'undefined' && window.__CCQ_VAULT && typeof window.__CCQ_VAULT.claimVaultClient === 'function')
    ? window.__CCQ_VAULT.claimVaultClient()
    : null;

  function getUnitCount(code, uKey) {
    return vault ? vault.getUnitCount(code, uKey) : 0;
  }

  function drawUnit(code, uKey) {
    return vault ? vault.drawUnit(code, uKey) : [];
  }

  function prepareActiveQuestions(pool) {
    return pool.map(q => {
      const indices = shuffle([0, 1, 2, 3]);
      const newOptions = indices.map(i => q.options[i]);
      const newCorrect = indices.indexOf(q.correct);
      if (!vault) return { q: q.q, options: newOptions, correct: newCorrect, explanation: q.explanation, example: q.example || '' };
      return {
        q: q.q,
        options: newOptions,
        _ak: vault.sealAnswer({ correct: newCorrect, explanation: q.explanation, example: q.example || '' })
      };
    });
  }

  function revealAfterSubmit(questions) {
    if (typeof state !== 'undefined' && state.isQuizActive) return false;
    if (!vault || !Array.isArray(questions)) return false;
    questions.forEach(q => {
      if (q && q._ak) {
        const res = vault.unsealAnswer(q._ak);
        q.correct = res.correct;
        q.explanation = res.explanation;
      }
    });
    return true;
  }

  function sealSession(sessionObj) {
    if (!vault) return JSON.stringify(sessionObj);
    const cloned = Object.assign({}, sessionObj, {
      questions: (sessionObj.questions || []).map(q => vault.exportQuestionForStorage(q))
    });
    return vault.sealJson(cloned);
  }

  function unsealSession(raw) {
    if (!raw) return null;
    if (vault && typeof raw === 'string' && raw.startsWith('CCQ2::')) {
      const parsed = vault.unsealJson(raw);
      if (parsed && Array.isArray(parsed.questions)) {
        parsed.questions = parsed.questions.map(item => vault.restoreQuestionFromStorage(item));
      }
      return parsed;
    }
    const plain = JSON.parse(raw);
    if (vault && plain && Array.isArray(plain.questions)) {
      plain.questions = plain.questions.map(item => vault.restoreQuestionFromStorage(item));
    }
    return plain;
  }

  function peekAnswer(q) {
    if (!q || typeof isInstantFeedbackMode !== 'function' || !isInstantFeedbackMode()) return null;
    if (vault && q._ak) return vault.unsealAnswer(q._ak);
    if (typeof q.correct === 'number') return { correct: q.correct, explanation: q.explanation || '', example: q.example || '' };
    return null;
  }

  return Object.freeze({
    getUnitCount,
    drawUnit,
    prepareActiveQuestions,
    revealAfterSubmit,
    peekAnswer,
    sealSession,
    unsealSession
  });
})();

/* ════════════════════════════════════════════════════════════
   3.  QUIZ STATE
════════════════════════════════════════════════════════════ */
const state = {
  studentName:          '',
  studentNickname:      '',
  studentAvatar:        '\u{1f60e}',
  studentPhone:         '',
  studentQuid:          '',
  studentSection:       '',
  selectedSemester:     'ALL',
  selectedTrack:        'ALL',
  selectedSubjectCode:  '',
  selectedSubjectTitle: '',
  selectedUnitKey:      '',
  selectedUnits:        [],

  questions:        [],
  currentIndex:     0,
  userAnswers:      [],
  markedForReview:  [],
  visitedQuestions: [],

  totalSeconds:  0,
  secondsLeft:   0,
  timerInterval: null,
  timeTakenSec:  0,

  isQuizActive:   false,
  tabSwitchCount: 0,
  navDirection:   'pop',
  celebratedMilestones: {},
  xp:             0,
  combo:          0,
  questionOpenedAt: 0,
};

/* ════════════════════════════════════════════════════════════
   4.  DOM CACHE
════════════════════════════════════════════════════════════ */
let dom = {};

function cacheDom() {
  dom = {
    themeToggle: document.getElementById('themeToggle'),
    screens: {
      details: document.getElementById('screen-details'),
      quiz:    document.getElementById('screen-quiz'),
      result:  document.getElementById('screen-result'),
      admin:   document.getElementById('screen-admin'),
    },
    // Resume Quiz Banner Elements
    resumeQuizBanner: document.getElementById('resumeQuizBanner'),
    resumeQuizInfo:   document.getElementById('resumeQuizInfo'),
    btnResumeQuiz:    document.getElementById('btnResumeQuiz'),
    btnDiscardQuiz:   document.getElementById('btnDiscardQuiz'),

    detailsForm:         document.getElementById('detailsForm'),
    studentName:         document.getElementById('studentName'),
    quizSideNameCard:    document.getElementById('quizSideNameCard'),
    quizSideStudentName: document.getElementById('quizSideStudentName'),
    quizSideHypeTitle:   document.getElementById('quizSideHypeTitle'),
    studentPhone:        document.getElementById('studentPhone'),
    studentQuid:         document.getElementById('studentQuid'),
    studentSection:      document.getElementById('studentSection'),
    studentSemester:     document.getElementById('studentSemester'),
    studentTrack:        document.getElementById('studentTrack'),
    studentSubject:      document.getElementById('studentSubject'),
    studentUnit:         document.getElementById('studentUnit'),
    nameError:           document.getElementById('nameError'),
    phoneError:          document.getElementById('phoneError'),
    quidError:           document.getElementById('quidError'),
    sectionError:        document.getElementById('sectionError'),
    subjectHint:         document.getElementById('subjectHint'),
    subjectError:        document.getElementById('subjectError'),
    unitError:           document.getElementById('unitError'),
    unitSyllabusPreview: document.getElementById('unitSyllabusPreview'),
    quizInfoNotice:      document.getElementById('quizInfoNotice'),
    quizMetaName:   document.getElementById('quizMetaName'),
    quizMetaTopic:  document.getElementById('quizMetaTopic'),
    timerDisplay:   document.getElementById('timerDisplay'),
    progressBar:    document.getElementById('progressBar'),
    statAnswered:   document.getElementById('statAnswered'),
    statUnanswered: document.getElementById('statUnanswered'),
    statMarked:     document.getElementById('statMarked'),
    gameXpCounter:  document.getElementById('gameXpCounter'),
    gameComboMeter: document.getElementById('gameComboMeter'),
    gameRoundBanner: document.getElementById('gameRoundBanner'),
    gameMilestoneBanner: document.getElementById('gameMilestoneBanner'),
    funMemeToast:   document.getElementById('funMemeToast'),
    questionPanel:  document.querySelector('.question-panel'),
    quizFxLayer:    document.getElementById('quizFxLayer'),
    quizVibePill:   document.getElementById('quizVibePill'),
    confettiContainer: document.getElementById('confettiContainer'),
    questionCount:  document.getElementById('questionCount'),
    markBadge:      document.getElementById('markBadge'),
    questionText:   document.getElementById('questionText'),
    optionsList:    document.getElementById('optionsList'),
    instantFeedbackBox: document.getElementById('instantFeedbackBox'),
    btnPrev:        document.getElementById('btnPrev'),
    btnMark:        document.getElementById('btnMark'),
    btnNext:        document.getElementById('btnNext'),
    btnSubmit:      document.getElementById('btnSubmit'),
    navGrid:        document.getElementById('navGrid'),

    // Anti-Cheating, Sound & Fullscreen
    cheatingWarningToast: document.getElementById('cheatingWarningToast'),
    cheatingToastText:    document.getElementById('cheatingToastText'),
    btnToggleAutoNext:    document.getElementById('btnToggleAutoNext'),
    btnSetupAutoNext:     document.getElementById('btnSetupAutoNext'),
    btnInlineAutoNext:    document.getElementById('btnInlineAutoNext'),
    btnToggleSound:       document.getElementById('btnToggleSound'),
    btnToggleFullscreen:  document.getElementById('btnToggleFullscreen'),
    examLockOverlay:      document.getElementById('examLockOverlay'),
    examLockMessage:      document.getElementById('examLockMessage'),
    btnReenterFullscreen: document.getElementById('btnReenterFullscreen'),

    resultPassFail:   document.getElementById('resultPassFail'),
    gameRankStamp:    document.getElementById('gameRankStamp'),
    resultVibeBanner: document.getElementById('resultVibeBanner'),
    donutFill:      document.getElementById('donutFill'),
    scorePercent:   document.getElementById('scorePercent'),
    rStudentName:   document.getElementById('rStudentName'),
    rQuid:          document.getElementById('rQuid'),
    rSection:       document.getElementById('rSection'),
    rSubject:       document.getElementById('rSubject'),
    rTotal:         document.getElementById('rTotal'),
    rCorrect:       document.getElementById('rCorrect'),
    rIncorrect:     document.getElementById('rIncorrect'),
    rUnattempted:   document.getElementById('rUnattempted'),
    rPercent:       document.getElementById('rPercent'),
    rTimeTaken:     document.getElementById('rTimeTaken'),
    rTabSwitches:   document.getElementById('rTabSwitches'),
    btnDownloadCert:document.getElementById('btnDownloadCert'),
    btnDownloadCSV: document.getElementById('btnDownloadCSV'),
    btnDownloadJSON:document.getElementById('btnDownloadJSON'),
    btnPrint:       document.getElementById('btnPrint'),
    btnDownload:    document.getElementById('btnDownload'),
    btnViewMyAllResults:     document.getElementById('btnViewMyAllResults'),
    btnRetry:       document.getElementById('btnRetry'),

    // Student Cumulative Results & Print Modal
    btnOpenStudentResults:       document.getElementById('btnOpenStudentResults'),
    studentResultsModal:         document.getElementById('studentResultsModal'),
    btnCloseStudentResultsModal: document.getElementById('btnCloseStudentResultsModal'),
    btnCloseStudentResultsBottom:document.getElementById('btnCloseStudentResultsBottom'),
    studentResultsLookupForm:    document.getElementById('studentResultsLookupForm'),
    myResultsQuidInput:          document.getElementById('myResultsQuidInput'),
    myResultsPhoneInput:         document.getElementById('myResultsPhoneInput'),
    btnFetchMyResults:           document.getElementById('btnFetchMyResults'),
    studentResultsStatusMsg:     document.getElementById('studentResultsStatusMsg'),
    studentResultsEmptyGuide:    document.getElementById('studentResultsEmptyGuide'),
    printableStudentTranscript:  document.getElementById('printableStudentTranscript'),
    transcriptGeneratedAt:       document.getElementById('transcriptGeneratedAt'),
    studentResultsSummary:       document.getElementById('studentResultsSummary'),
    studentResultsTableBody:     document.getElementById('studentResultsTableBody'),
    studentResultsTableFoot:     document.getElementById('studentResultsTableFoot'),
    studentResultsPendingBox:    document.getElementById('studentResultsPendingBox'),
    resultPendingUnitsBox:       document.getElementById('resultPendingUnitsBox'),
    btnPrintMyAllResults:        document.getElementById('btnPrintMyAllResults'),
    reviewList:     document.getElementById('reviewList'),
    submitModal:    document.getElementById('submitModal'),
    modalBody:      document.getElementById('modalBody'),
    btnModalCancel: document.getElementById('btnModalCancel'),
    btnModalConfirm:document.getElementById('btnModalConfirm'),

    // Certificate Modal Elements
    certificateModal:        document.getElementById('certificateModal'),
    btnCloseCertModal:       document.getElementById('btnCloseCertModal'),
    btnCloseCertModalBottom: document.getElementById('btnCloseCertModalBottom'),
    btnPrintCert:            document.getElementById('btnPrintCert'),
    certStudentName:         document.getElementById('certStudentName'),
    certSection:             document.getElementById('certSection'),
    certQuid:                document.getElementById('certQuid'),
    certExamTitle:           document.getElementById('certExamTitle'),
    certTotalQ:              document.getElementById('certTotalQ'),
    certScore:               document.getElementById('certScore'),
    certPercent:             document.getElementById('certPercent'),
    certDate:                document.getElementById('certDate'),
    certHash:                document.getElementById('certHash'),

    // Admin & Modal Elements
    btnOpenAdminLogin: document.getElementById('btnOpenAdminLogin'),
    footerAdminBtn:    document.getElementById('footerAdminBtn'),
    adminLoginModal:   document.getElementById('adminLoginModal'),
    adminLoginForm:    document.getElementById('adminLoginForm'),
    adminLoginPinInput:document.getElementById('adminLoginPinInput'),
    btnAdminTogglePin: document.getElementById('btnAdminTogglePin'),
    adminLoginErrorMsg:document.getElementById('adminLoginErrorMsg'),
    btnAdminLoginCancel:document.getElementById('btnAdminLoginCancel'),

    btnAdminGoStudent: document.getElementById('btnAdminGoStudent'),
    adminSidebarAvatarImg: document.getElementById('adminSidebarAvatarImg'),
    adminRoleBadge:    document.getElementById('adminRoleBadge'),
    adminSidebarSubInfo: document.getElementById('adminSidebarSubInfo'),
    btnCrEditProfile:  document.getElementById('btnCrEditProfile'),
    crProfileModal:    document.getElementById('crProfileModal'),
    btnCloseCrProfileModal: document.getElementById('btnCloseCrProfileModal'),
    btnCloseCrProfileBottom: document.getElementById('btnCloseCrProfileBottom'),
    crProfileForm:     document.getElementById('crProfileForm'),
    crProfilePreviewImg: document.getElementById('crProfilePreviewImg'),
    crProfilePhotoFileInput: document.getElementById('crProfilePhotoFileInput'),
    btnCrRemovePhoto:  document.getElementById('btnCrRemovePhoto'),
    crProfileNameInput: document.getElementById('crProfileNameInput'),
    crProfileMetaNote: document.getElementById('crProfileMetaNote'),
    btnAdminRefreshServer: document.getElementById('btnAdminRefreshServer'),
    btnAdminWaConnect:     document.getElementById('btnAdminWaConnect'),
    btnAdminOpenSectionSender: document.getElementById('btnAdminOpenSectionSender'),
    btnAdminTabSubmissions:    document.getElementById('btnAdminTabSubmissions'),
    btnAdminTabPendingTracker: document.getElementById('btnAdminTabPendingTracker'),
    btnAdminTabSectionSender:  document.getElementById('btnAdminTabSectionSender'),
    adminTabAllCount:          document.getElementById('adminTabAllCount'),
    adminTabPendingCount:      document.getElementById('adminTabPendingCount'),
    adminTabUniqueCount:       document.getElementById('adminTabUniqueCount'),
    adminPendingTrackerPanel:  document.getElementById('adminPendingTrackerPanel'),
    adminPendingTrackerSub:    document.getElementById('adminPendingTrackerSub'),
    adminPendingStatusFilter:  document.getElementById('adminPendingStatusFilter'),
    adminPendingSearch:        document.getElementById('adminPendingSearch'),
    adminPendingTrackerBody:   document.getElementById('adminPendingTrackerBody'),
    adminSectionSenderPanel:   document.getElementById('adminSectionSenderPanel'),
    adminSectionSenderSubjectFilter: document.getElementById('adminSectionSenderSubjectFilter'),
    adminSectionSenderSearch:  document.getElementById('adminSectionSenderSearch'),
    adminSectionSenderPills:   document.getElementById('adminSectionSenderPills'),
    adminSectionSenderGroups:  document.getElementById('adminSectionSenderGroups'),
    adminAllSubmissionsWrap:   document.getElementById('adminAllSubmissionsWrap'),
    adminWaQrModal:        document.getElementById('adminWaQrModal'),
    btnCloseAdminWaQrModal:document.getElementById('btnCloseAdminWaQrModal'),
    btnCloseAdminWaQrBottom:document.getElementById('btnCloseAdminWaQrBottom'),
    adminWaQrStatus:       document.getElementById('adminWaQrStatus'),
    adminWaQrBox:          document.getElementById('adminWaQrBox'),
    adminWaQrImage:        document.getElementById('adminWaQrImage'),
    adminWaQrHelp:         document.getElementById('adminWaQrHelp'),
    adminWaBridgeUrlInput: document.getElementById('adminWaBridgeUrlInput'),
    btnAdminSaveWaBridgeUrl:  document.getElementById('btnAdminSaveWaBridgeUrl'),
    btnAdminResetWaBridgeUrl: document.getElementById('btnAdminResetWaBridgeUrl'),
    btnAdminWaLogout:      document.getElementById('btnAdminWaLogout'),
    btnAdminExportJSON:document.getElementById('btnAdminExportJSON'),
    btnAdminExportCSV: document.getElementById('btnAdminExportCSV'),
    btnAdminViewJSON:  document.getElementById('btnAdminViewJSON'),
    btnAdminImportJSON:document.getElementById('btnAdminImportJSON'),
    adminJsonFileInput:document.getElementById('adminJsonFileInput'),
    btnAdminPrintSheet:document.getElementById('btnAdminPrintSheet'),
    btnAdminOpenSyncModal:document.getElementById('btnAdminOpenSyncModal'),
    btnAdminAddDemo:   document.getElementById('btnAdminAddDemo'),
    btnAdminClearAll:  document.getElementById('btnAdminClearAll'),
    btnAdminChangePin: document.getElementById('btnAdminChangePin'),
    btnAdminLogout:    document.getElementById('btnAdminLogout'),

    adminStudentDetailModal:      document.getElementById('adminStudentDetailModal'),
    adminDetailHeaderTitle:       document.getElementById('adminDetailHeaderTitle'),
    adminDetailSubTitle:          document.getElementById('adminDetailSubTitle'),
    adminDetailMeta:              document.getElementById('adminDetailMeta'),
    adminDetailFilters:           document.getElementById('adminDetailFilters'),
    adminDetailQuestions:         document.getElementById('adminDetailQuestions'),
    btnCloseAdminDetailModal:     document.getElementById('btnCloseAdminDetailModal'),
    btnCloseAdminDetailModalBottom: document.getElementById('btnCloseAdminDetailModalBottom'),
    btnAdminDetailCsv:            document.getElementById('btnAdminDetailCsv'),
    btnAdminDetailPrint:          document.getElementById('btnAdminDetailPrint'),
    btnAdminDetailWhatsApp:       document.getElementById('btnAdminDetailWhatsApp'),
    btnAdminDetailPdf:            document.getElementById('btnAdminDetailPdf'),

    adminStatTotal:    document.getElementById('adminStatTotal'),
    adminStatPassed:   document.getElementById('adminStatPassed'),
    adminStatPassRate: document.getElementById('adminStatPassRate'),
    adminStatFailed:   document.getElementById('adminStatFailed'),
    adminStatFailRate: document.getElementById('adminStatFailRate'),
    adminStatAvgScore: document.getElementById('adminStatAvgScore'),
    adminStatSectionCounts: document.getElementById('adminStatSectionCounts'),
    crStatUniqueStudents: document.getElementById('crStatUniqueStudents'),
    crStatSectionCounts:  document.getElementById('crStatSectionCounts'),

    adminSearchInput:  document.getElementById('adminSearchInput'),
    adminSectionFilter:document.getElementById('adminSectionFilter'),
    adminClassBoardFilter: document.getElementById('adminClassBoardFilter'),
    adminStatusFilter: document.getElementById('adminStatusFilter'),
    adminSortBy:       document.getElementById('adminSortBy'),
    adminRecordCountNotice: document.getElementById('adminRecordCountNotice'),
    adminTableBody:    document.getElementById('adminTableBody'),
    adminEmptyNotice:  document.getElementById('adminEmptyNotice'),
    btnAdminEmptyAddDemo: document.getElementById('btnAdminEmptyAddDemo'),

    adminJsonModal:    document.getElementById('adminJsonModal'),
    adminRawJsonBox:   document.getElementById('adminRawJsonBox'),
    btnCloseAdminJsonModal: document.getElementById('btnCloseAdminJsonModal'),
    btnAdminCopyJson:  document.getElementById('btnAdminCopyJson'),
    btnAdminDownloadJsonFile: document.getElementById('btnAdminDownloadJsonFile'),

    adminSyncModal:    document.getElementById('adminSyncModal'),
    btnCloseAdminSyncModal: document.getElementById('btnCloseAdminSyncModal'),
    adminGoogleSheetUrlInput: document.getElementById('adminGoogleSheetUrlInput'),
    btnAdminSaveSheetUrl: document.getElementById('btnAdminSaveSheetUrl'),

    // GitHub Sync Modal Elements
    btnAdminOpenGitHubModal: document.getElementById('btnAdminOpenGitHubModal'),
    adminGitHubModal: document.getElementById('adminGitHubModal'),
    btnCloseAdminGitHubModal: document.getElementById('btnCloseAdminGitHubModal'),
    btnCloseAdminGitHubModalBottom: document.getElementById('btnCloseAdminGitHubModalBottom'),
    btnAdminTriggerGitPush: document.getElementById('btnAdminTriggerGitPush'),
    adminGitPushStatus: document.getElementById('adminGitPushStatus'),
    adminGitHubTokenInput: document.getElementById('adminGitHubTokenInput'),
    btnAdminSaveGitHubToken: document.getElementById('btnAdminSaveGitHubToken'),
    btnAdminApiPushGitHub: document.getElementById('btnAdminApiPushGitHub'),
    adminGitHubApiStatus: document.getElementById('adminGitHubApiStatus')
  };
}

/* ════════════════════════════════════════════════════════════
   5.  UTILITIES
════════════════════════════════════════════════════════════ */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function showScreen(name) {
  if (name === 'admin' && !isAdminAuthenticated()) {
    openAdminLogin();
    return;
  }
  if (name === 'admin') {
    applyAdminRoleUi();
    try { sessionStorage.setItem('crazycoding_admin_screen_active_v1', 'true'); } catch (e) {}
  } else {
    try { sessionStorage.removeItem('crazycoding_admin_screen_active_v1'); } catch (e) {}
  }
  Object.entries(dom.screens).forEach(([key, el]) => {
    if (el) el.classList.toggle('active', key === name);
  });
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    if (name === 'admin') document.body.classList.add('admin-mode-wide');
    else document.body.classList.remove('admin-mode-wide');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ════════════════════════════════════════════════════════════
   6.  THEME
════════════════════════════════════════════════════════════ */
function applyVibeMode(vibe, persist = true) {
  const valid = ['midnight', 'pastel', 'matrix'];
  const chosen = valid.includes(vibe) ? vibe : 'pastel';
  const theme = chosen === 'pastel' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-vibe', chosen);
  document.documentElement.setAttribute('data-theme', theme);
  if (dom.themeToggle) dom.themeToggle.textContent = theme === 'dark' ? '\u2600\ufe0f' : '\u{1f319}';
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('#vibeModeStrip .vibe-chip').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-vibe') === chosen);
    });
  }
  if (persist) {
    localStorage.setItem('ccq-vibe', chosen);
    localStorage.setItem('ccq-theme', theme);
  }
}

function initTheme() {
  const savedVibe = localStorage.getItem('ccq-vibe');
  const savedTheme = localStorage.getItem('ccq-theme');
  let initialVibe = 'pastel';
  if (savedVibe && ['midnight', 'pastel', 'matrix'].includes(savedVibe)) {
    initialVibe = savedVibe;
  } else if (savedTheme === 'dark') {
    initialVibe = 'midnight';
  }
  applyVibeMode(initialVibe, false);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const nextVibe = current === 'dark' ? 'pastel' : 'midnight';
  applyVibeMode(nextVibe, true);
  playQuizSfx('nav');
}

/* ════════════════════════════════════════════════════════════
   7.  REGISTRATION / DETAILS SCREEN
════════════════════════════════════════════════════════════ */
function validateDetails() {
  let valid = true;
  let firstInvalid = null;

  // Auto-fill Quiz ID if user left it blank
  if (dom.studentQuid) {
    let quid = dom.studentQuid.value.trim();
    if (!quid) {
      quid = 'QUID-101';
      dom.studentQuid.value = quid;
    }
    if (dom.quidError) dom.quidError.textContent = '';
  }

  // Name check
  const name = dom.studentName ? dom.studentName.value.trim() : '';
  if (name.length < 2) {
    if (dom.nameError) dom.nameError.textContent = '⚠️ Please enter your full name (at least 2 characters).';
    if (!firstInvalid && dom.studentName) firstInvalid = dom.studentName;
    valid = false;
  } else {
    if (dom.nameError) dom.nameError.textContent = '';
  }

  // Validate Indian Phone Number (10 digits)
  let rawPhone = dom.studentPhone ? dom.studentPhone.value.trim().replace(/\D/g, '') : '';
  if (rawPhone.length === 12 && rawPhone.startsWith('91')) {
    rawPhone = rawPhone.slice(2);
  } else if (rawPhone.length === 11 && rawPhone.startsWith('0')) {
    rawPhone = rawPhone.slice(1);
  }

  if (!/^\d{10}$/.test(rawPhone)) {
    if (dom.phoneError) dom.phoneError.textContent = '⚠️ Please enter a valid 10-digit Indian mobile number.';
    if (!firstInvalid && dom.studentPhone) firstInvalid = dom.studentPhone;
    valid = false;
  } else {
    if (dom.phoneError) dom.phoneError.textContent = '';
  }

  // Section check (A, B, C, D, E, F, G, H, I, J, K, L)
  const allowedSections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  const section = dom.studentSection ? dom.studentSection.value.trim().toUpperCase() : '';
  if (!allowedSections.includes(section)) {
    if (dom.sectionError) dom.sectionError.textContent = '⚠️ Please select a Section (A to L).';
    if (!firstInvalid && dom.studentSection) firstInvalid = dom.studentSection;
    valid = false;
  } else {
    if (dom.sectionError) dom.sectionError.textContent = '';
  }

  // Subject check
  const selectedCode = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  if (!selectedCode) {
    if (dom.subjectError) dom.subjectError.textContent = '⚠️ Please select a Subject from the dropdown.';
    if (!firstInvalid && dom.studentSubject) firstInvalid = dom.studentSubject;
    valid = false;
  } else {
    if (dom.subjectError) dom.subjectError.textContent = '';
  }

  // Unit dropdown selection check
  const selectedUnit = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  if (!selectedUnit) {
    if (dom.unitError) dom.unitError.textContent = '⚠️ Please select a Unit from the dropdown.';
    if (!firstInvalid && dom.studentUnit) firstInvalid = dom.studentUnit;
    valid = false;
  } else if (selectedCode && getPoolCountForSelection(selectedCode, (selectedUnit === 'all' || selectedUnit === 'cbt100' || selectedUnit === MAIN_EXAM_40_KEY) ? getSubjectUnitKeys(selectedCode) : [selectedUnit]) === 0) {
    if (dom.unitError) dom.unitError.textContent = '⚠️ Questions for this selection are coming soon. Please pick a live subject.';
    if (!firstInvalid && dom.studentUnit) firstInvalid = dom.studentUnit;
    valid = false;
  } else {
    if (dom.unitError) dom.unitError.textContent = '';
  }

  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return valid;
}

function handleDetailsSubmit(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (!validateDetails()) return;

  // Extract clean 10-digit number and prepend India country code +91
  let rawPhone = dom.studentPhone ? dom.studentPhone.value.trim().replace(/\D/g, '') : '';
  if (rawPhone.length === 12 && rawPhone.startsWith('91')) rawPhone = rawPhone.slice(2);
  else if (rawPhone.length === 11 && rawPhone.startsWith('0')) rawPhone = rawPhone.slice(1);

  state.studentName     = dom.studentName ? dom.studentName.value.trim() : 'Student';
  state.studentNickname = '';
  state.studentAvatar   = '\u{1f60e}';
  state.studentPhone    = '+91' + rawPhone;
  state.studentQuid     = (dom.studentQuid && dom.studentQuid.value.trim()) ? dom.studentQuid.value.trim() : 'QUID-101';
  state.studentSection  = dom.studentSection ? dom.studentSection.value.trim() : 'I';

  const subjCode = dom.studentSubject ? dom.studentSubject.value.trim() : 'CS31105';
  const subjObj = getSubjectByCode(subjCode);
  state.selectedSemester     = dom.studentSemester ? dom.studentSemester.value.trim() : 'ALL';
  state.selectedTrack        = dom.studentTrack ? dom.studentTrack.value.trim() : 'ALL';
  state.selectedSubjectCode  = subjCode || 'CS31105';
  state.selectedSubjectTitle = subjObj ? subjObj.title : 'Front-End Web Development';
  state.selectedUnitKey      = dom.studentUnit ? dom.studentUnit.value.trim() : '';

  // Store selected units for display
  state.selectedUnits = getSelectedUnits();

  // Auto-save student contact number into section roster silently on login
  try {
    if (typeof fetch === 'function' && !isStaticHostedSite() && rawPhone.length >= 10) {
      fetch('/api/roster/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quid: state.studentQuid,
          name: state.studentName,
          section: state.studentSection,
          phone: state.studentPhone
        })
      }).catch(() => {});
    }
  } catch (err) {}

  enterExamLockFullscreen();
  startQuiz();
}

/* ════════════════════════════════════════════════════════════
   8.  BUILD QUESTION POOL — 50 RANDOM FROM SELECTED SUBJECT & UNIT
════════════════════════════════════════════════════════════ */
const QUIZ_QUESTION_LIMIT = 50;
const MAIN_EXAM_40_KEY = 'main40';
const MAIN_EXAM_40_MARKS = 40;
const ALL_UNIT_KEYS = ['unit1', 'unit2', 'unit3', 'unit4', 'unit5'];
const UNIT_ROMAN = { unit1: 'Unit I', unit2: 'Unit II', unit3: 'Unit III', unit4: 'Unit IV', unit5: 'Unit V' };

function getSubjectUnitKeys(code) {
  const subj = code ? getSubjectByCode(code) : null;
  if (subj && subj.units && typeof subj.units === 'object') {
    const keys = Object.keys(subj.units);
    if (keys.length > 0) return keys;
  }
  return [...ALL_UNIT_KEYS];
}

function isChapterBasedSubject(code) {
  const subj = code ? getSubjectByCode(code) : null;
  if (!subj) return false;
  if (subj.unitType === 'chapter') return true;
  return !!(subj.units && Object.keys(subj.units).some(k => /^ch\d+$/i.test(k)));
}

function getUnitDisplayLabel(code, uKey) {
  const m = /^ch(\d+)$/i.exec(String(uKey || ''));
  if (m) return `Chapter ${m[1]}`;
  return UNIT_ROMAN[uKey] || String(uKey || '');
}

function getSubjectCatalogList() {
  if (Array.isArray(window.QU_SUBJECTS) && window.QU_SUBJECTS.length > 0) {
    return window.QU_SUBJECTS;
  }
  return [{
    code: 'CS31105',
    title: 'Front-End Web Development',
    semester: 1,
    tracks: ['CSE', 'AIML', 'CSDF', 'DS', 'FSD', 'CTIS', 'AIR'],
    units: {
      unit1: { title: 'HTML Fundamentals', topics: 'Tags, Forms, Tables, Semantic HTML' },
      unit2: { title: 'CSS Styling', topics: 'Selectors, Box Model, Flexbox, Grid, Animations' },
      unit3: { title: 'JS Fundamentals', topics: 'Variables, Loops, Functions, Scope' },
      unit4: { title: 'JS Interactive Web', topics: 'Arrays, DOM, Events, Storage' },
      unit5: { title: 'Front-End Applications', topics: 'ES6, JSON, APIs, fetch()' },
    }
  }];
}

function getSubjectByCode(code) {
  if (!code) return null;
  if (window.QU_SUBJECT_MAP && window.QU_SUBJECT_MAP[code]) {
    return window.QU_SUBJECT_MAP[code];
  }
  return getSubjectCatalogList().find(s => s.code === code) || null;
}

function getPoolCountForSelection(code, unitKeys) {
  let count = 0;
  (unitKeys || []).forEach(uKey => {
    count += _ccqSecure.getUnitCount(code, uKey);
  });
  return count;
}

function getSubjectTotalQuestions(code) {
  return getPoolCountForSelection(code, getSubjectUnitKeys(code));
}

function syncTrackOptionsForSemester() {
  if (!dom.studentTrack || !dom.studentSemester) return;
  const sv = dom.studentSemester.value;
  const isBoard = sv === '10' || sv === '11' || sv === '12';
  const isBtech = sv !== 'ALL' && !isBoard;
  const boardTracks = new Set(['CBSE', 'UP']);
  Array.from(dom.studentTrack.options).forEach(opt => {
    if (opt.value === 'ALL') {
      opt.hidden = false;
      opt.disabled = false;
      opt.textContent = sv === '11' ? 'UP Board (Class 11)' : (isBoard ? 'All Boards (CBSE + UP)' : (isBtech ? 'All Tracks (Core + All)' : 'All Tracks & Boards'));
      return;
    }
    const isBoardOpt = boardTracks.has(opt.value);
    const hide = (isBoard && !isBoardOpt) || (sv === '11' && opt.value === 'CBSE') || (isBtech && isBoardOpt);
    opt.hidden = hide;
    opt.disabled = hide;
  });
}

function populateSubjectDropdown() {
  if (!dom.studentSubject) return;
  syncTrackOptionsForSemester();
  const semVal = dom.studentSemester ? dom.studentSemester.value : 'ALL';
  const trackVal = dom.studentTrack ? dom.studentTrack.value : 'ALL';
  const prevSelected = dom.studentSubject.value || state.selectedSubjectCode || '';

  const allSubjects = getSubjectCatalogList();
  const filtered = [];
  const seenCodes = new Set();
  allSubjects.forEach(s => {
    const matchSem = semVal === 'ALL' || String(s.semester) === String(semVal);
    const matchTrack = trackVal === 'ALL' || (Array.isArray(s.tracks) && s.tracks.includes(trackVal));
    if (matchSem && matchTrack && !seenCodes.has(s.code)) {
      seenCodes.add(s.code);
      filtered.push(s);
    }
  });

  // Order live subjects first by semester, pending subjects afterwards
  filtered.sort((a, b) => {
    const aLive = getSubjectTotalQuestions(a.code) > 0 ? 0 : 1;
    const bLive = getSubjectTotalQuestions(b.code) > 0 ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;
    if (a.semester !== b.semester) return a.semester - b.semester;
    return a.code.localeCompare(b.code);
  });

  dom.studentSubject.innerHTML = '<option value="">— Select Subject —</option>';
  let liveCount = 0;
  let soonCount = 0;

  filtered.forEach(subj => {
    const totalQ = getSubjectTotalQuestions(subj.code);
    const opt = document.createElement('option');
    opt.value = subj.code;
    const levelLabel = (subj.semester === 10 || subj.semester === 11 || subj.semester === 12) ? `Class ${subj.semester}` : `Sem ${subj.semester}`;
    if (totalQ > 0) {
      liveCount++;
      opt.textContent = `✅ ${levelLabel} • ${subj.code} — ${subj.title} (${totalQ} MCQs)`;
    } else {
      soonCount++;
      opt.textContent = `⏳ ${levelLabel} • ${subj.code} — ${subj.title} (Coming Soon)`;
      opt.disabled = true;
    }
    dom.studentSubject.appendChild(opt);
  });

  if (prevSelected && filtered.some(s => s.code === prevSelected && getSubjectTotalQuestions(s.code) > 0)) {
    dom.studentSubject.value = prevSelected;
  } else if ((semVal === '10' || semVal === '11' || semVal === '12') && liveCount > 0) {
    const firstLive = filtered.find(s => getSubjectTotalQuestions(s.code) > 0);
    dom.studentSubject.value = firstLive ? firstLive.code : '';
  } else {
    dom.studentSubject.value = '';
  }

  if (dom.subjectHint) {
    dom.subjectHint.textContent = `${liveCount} live subject(s) ready with MCQs` + (soonCount > 0 ? ` • ${soonCount} coming soon` : '');
  }
  if (dom.subjectError) dom.subjectError.textContent = '';

  populateUnitDropdown();
}

function populateUnitDropdown() {
  if (!dom.studentUnit) return;
  const code = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  const prevUnit = dom.studentUnit.value;

  if (!code) {
    dom.studentUnit.innerHTML = '<option value="">— Select Subject First —</option>';
    updateUnitPreview();
    return;
  }

  const subj = getSubjectByCode(code);
  const unitsMeta = (subj && subj.units) ? subj.units : {};
  const subjKeys = getSubjectUnitKeys(code);
  const isChapterMode = isChapterBasedSubject(code);
  const totalQ = getSubjectTotalQuestions(code);

  const unitLabelEl = document.querySelector('label[for="studentUnit"]');
  if (unitLabelEl) {
    unitLabelEl.innerHTML = isChapterMode
      ? '📖 Select Chapter <span class="required">*</span>'
      : '📖 Select Unit <span class="required">*</span>';
  }

  dom.studentUnit.innerHTML = isChapterMode
    ? '<option value="">— Select Chapter —</option>'
    : '<option value="">— Select Unit —</option>';

  const main40BankCount = code === 'CS31105' ? _ccqSecure.getUnitCount(code, MAIN_EXAM_40_KEY) : 0;
  const hasMain40 = (code === 'CS31105' && (main40BankCount >= MAIN_EXAM_40_MARKS || totalQ >= MAIN_EXAM_40_MARKS));
  const hasCbt100 = (code === 'CS31105' && totalQ >= 100);
  if (hasMain40) {
    const main40Opt = document.createElement('option');
    main40Opt.value = MAIN_EXAM_40_KEY;
    main40Opt.textContent = `🔒 MAIN EXAM — ${MAIN_EXAM_40_MARKS} Marks (${MAIN_EXAM_40_MARKS} MCQs • Answers Hidden • All Units I–V)`;
    dom.studentUnit.appendChild(main40Opt);
  }
  if (hasCbt100) {
    const cbtOpt = document.createElement('option');
    cbtOpt.value = 'cbt100';
    cbtOpt.textContent = '🔥 MAIN CBT — 100 Special MCQs (Practice • All Units I–V)';
    dom.studentUnit.appendChild(cbtOpt);

    const allOptTop = document.createElement('option');
    allOptTop.value = 'all';
    const drawLimitTop = Math.min(QUIZ_QUESTION_LIMIT, totalQ);
    allOptTop.textContent = `All Units Combined (Unit I–V — ${totalQ} MCQs, Picks ${drawLimitTop} Random)`;
    dom.studentUnit.appendChild(allOptTop);
  }

  subjKeys.forEach(uKey => {
    const dLabel = getUnitDisplayLabel(code, uKey);
    const uMeta = unitsMeta[uKey] || { title: dLabel, topics: '' };
    const uCount = _ccqSecure.getUnitCount(code, uKey);
    const opt = document.createElement('option');
    opt.value = uKey;
    opt.textContent = `${dLabel} — ${uMeta.title} (${uCount} MCQs)`;
    if (uCount === 0) opt.disabled = true;
    dom.studentUnit.appendChild(opt);
  });

  if (!hasCbt100) {
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    const drawLimit = Math.min(QUIZ_QUESTION_LIMIT, totalQ);
    allOpt.textContent = isChapterMode
      ? `All Chapters Combined (Ch 1–${subjKeys.length} — ${totalQ} MCQs, Picks ${drawLimit} Random)`
      : `All Units Combined (Unit I–V — ${totalQ} MCQs, Picks ${drawLimit} Random)`;
    if (totalQ === 0) allOpt.disabled = true;
    dom.studentUnit.appendChild(allOpt);
  }

  const defaultUnit = hasMain40 ? MAIN_EXAM_40_KEY : (hasCbt100 ? 'cbt100' : (isChapterMode && totalQ > 0 ? 'all' : ''));
  if (prevUnit && (prevUnit === 'all' || prevUnit === 'cbt100' || prevUnit === MAIN_EXAM_40_KEY || subjKeys.includes(prevUnit))) {
    const matchOpt = Array.from(dom.studentUnit.options).find(o => o.value === prevUnit && !o.disabled);
    dom.studentUnit.value = matchOpt ? prevUnit : defaultUnit;
  } else {
    dom.studentUnit.value = defaultUnit;
  }

  if (dom.unitError) dom.unitError.textContent = '';
  updateUnitPreview();
}

function updateUnitPreview() {
  const code = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  const uVal = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  const subj = getSubjectByCode(code);

  if (!code || !subj || !uVal) {
    if (dom.unitSyllabusPreview) dom.unitSyllabusPreview.style.display = 'none';
    if (dom.quizInfoNotice) {
      dom.quizInfoNotice.innerHTML = '📋 <strong>Quiz Format:</strong> Up to 50 random questions per attempt (1 min/question). Passing marks: <strong>40%</strong>.';
    }
    return;
  }

  const subjKeys = getSubjectUnitKeys(code);
  const isChapterMode = isChapterBasedSubject(code);
  const isMainExam40 = (code === 'CS31105' && uVal === MAIN_EXAM_40_KEY);
  const isAllUnits = uVal === 'all' || uVal === 'cbt100' || isMainExam40;
  const unitKeys = isAllUnits ? [...subjKeys] : [uVal];
  const dedicatedMain40Count = isMainExam40 ? _ccqSecure.getUnitCount(code, MAIN_EXAM_40_KEY) : 0;
  const poolCount = dedicatedMain40Count > 0 ? dedicatedMain40Count : getPoolCountForSelection(code, unitKeys);
  const targetLimit = isMainExam40 ? MAIN_EXAM_40_MARKS : (uVal === 'cbt100' ? 100 : QUIZ_QUESTION_LIMIT);
  const quizCount = Math.min(targetLimit, poolCount);

  if (dom.quizInfoNotice) {
    if (isMainExam40) {
      dom.quizInfoNotice.innerHTML = dedicatedMain40Count >= MAIN_EXAM_40_MARKS
        ? `🔒 <strong>Main Exam (${MAIN_EXAM_40_MARKS} Marks):</strong> <strong>${quizCount}</strong> official MCQs covering Units I–V (1 mark each). Time limit: <strong>${quizCount} minutes</strong>. Passing marks: <strong>40% (${Math.ceil(quizCount * 0.4)}/${quizCount})</strong>. • <strong>Answers Hidden:</strong> Exam ke dauran ya submit ke baad jawab nahi dikhenge (Faculty/Admin view only).`
        : `🔒 <strong>Main Exam (${MAIN_EXAM_40_MARKS} Marks):</strong> <strong>${quizCount}</strong> balanced random MCQ(s) from all 5 units (1 mark each • from ${poolCount} total MCQs). Time limit: <strong>${quizCount} minutes</strong>. Passing marks: <strong>40% (${Math.ceil(quizCount * 0.4)}/${quizCount})</strong>. • <strong>Answers Hidden:</strong> Exam ke dauran ya submit ke baad jawab nahi dikhenge (Faculty/Admin view only).`;
    } else {
      const practiceTag = code === 'CS31105'
        ? ' • ✨ <strong>Instant Right/Wrong Answer:</strong> ON (click karte hi sahi/galat jawab dikhega)'
        : '';
      dom.quizInfoNotice.innerHTML = `📋 <strong>Quiz Format:</strong> <strong>${quizCount}</strong> random MCQ(s) from selected pool (${poolCount} total available). Time limit: <strong>${quizCount} minutes</strong>. Passing marks: <strong>40%</strong>.${practiceTag}`;
    }
  }

  if (!dom.unitSyllabusPreview) return;

  if (isAllUnits) {
    const unitLines = subjKeys.map(k => {
      const dLabel = getUnitDisplayLabel(code, k);
      const m = (subj.units && subj.units[k]) || { title: dLabel };
      return `${dLabel}: ${m.title}`;
    }).join(' • ');
    const badgeLabel = isMainExam40
      ? `🔒 ${quizCount} Marks • Answers Hidden`
      : `${quizCount} Random from ${poolCount} MCQs`;
    const titleSuffix = isMainExam40
      ? `Main Exam — ${quizCount} Marks (All Units)`
      : (isChapterMode ? `All ${subjKeys.length} Chapters` : 'All Units');
    dom.unitSyllabusPreview.innerHTML = `
      <div class="preview-title">
        <span>${isMainExam40 ? '🔒' : '📚'} ${escapeHtml(subj.code)} — ${escapeHtml(subj.title)} (${titleSuffix})</span>
        <span class="preview-count-badge">${badgeLabel}</span>
      </div>
      <div class="preview-topics">${escapeHtml(unitLines)}</div>
    `;
  } else {
    const dLabel = getUnitDisplayLabel(code, uVal);
    const m = (subj.units && subj.units[uVal]) || { title: dLabel, topics: '' };
    dom.unitSyllabusPreview.innerHTML = `
      <div class="preview-title">
        <span>📖 ${escapeHtml(dLabel)} — ${escapeHtml(m.title)}</span>
        <span class="preview-count-badge">${poolCount} MCQs Ready</span>
      </div>
      ${m.topics ? `<div class="preview-topics"><strong>${isChapterMode ? 'Chapter Topics:' : 'Syllabus Topics:'}</strong> ${escapeHtml(m.topics)}</div>` : ''}
    `;
  }
  dom.unitSyllabusPreview.style.display = 'block';
}

function getSelectedUnits() {
  const code = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  const subjKeys = getSubjectUnitKeys(code);
  const val = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  if (!val) return [];
  if (val === 'all' || val === 'cbt100' || val === MAIN_EXAM_40_KEY) return [...subjKeys];
  return subjKeys.includes(val) ? [val] : [];
}

function getSelectedSubjectLabel() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const subj = getSubjectByCode(code);
  const subjKeys = getSubjectUnitKeys(code);
  const isChapterMode = isChapterBasedSubject(code);
  const title = state.selectedSubjectTitle || (subj ? subj.title : 'Front-End Web Development');
  const prefix = code ? `${code} — ${title}` : title;
  if (state.selectedUnitKey === MAIN_EXAM_40_KEY && code === 'CS31105') {
    return `${prefix} (Main Exam — ${MAIN_EXAM_40_MARKS} Marks • All Units I–V)`;
  }
  const units = state.selectedUnits || [];
  if (units.length === subjKeys.length) {
    return isChapterMode ? `${prefix} (All Chapters 1–${subjKeys.length})` : `${prefix} (All Units I–V)`;
  }
  if (units.length === 1) {
    const uKey = units[0];
    const dLabel = getUnitDisplayLabel(code, uKey);
    const uMeta = subj && subj.units && subj.units[uKey];
    const uTitle = uMeta ? uMeta.title : dLabel;
    return `${prefix} • ${dLabel}: ${uTitle}`;
  }
  if (units.length > 0) {
    return `${prefix} (${units.map(u => getUnitDisplayLabel(code, u)).join(', ')})`;
  }
  return prefix;
}

function getSelectedSubjectMeta() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const subj = getSubjectByCode(code);
  const subjKeys = getSubjectUnitKeys(code);
  const isChapterMode = isChapterBasedSubject(code);
  const title = state.selectedSubjectTitle || (subj ? subj.title : 'Front-End Web Development');
  const semester = (subj && subj.semester) || state.selectedSemester || (dom.studentSemester ? Number(dom.studentSemester.value) : 1) || 1;
  const isMainExam40 = (state.selectedUnitKey === MAIN_EXAM_40_KEY && code === 'CS31105');
  const units = state.selectedUnits || [];
  let unitLabel = isChapterMode ? `All Chapters (1–${subjKeys.length})` : 'All Units (I–V)';
  if (isMainExam40) {
    unitLabel = `Main Exam (${MAIN_EXAM_40_MARKS} Marks • All Units I–V)`;
  } else if (units.length === subjKeys.length || units.length === 0) {
    unitLabel = units.length === 0 ? 'General' : (isChapterMode ? `All Chapters (1–${subjKeys.length})` : 'All Units (I–V)');
  } else {
    unitLabel = units.map(u => getUnitDisplayLabel(code, u)).join(', ');
  }
  const shortLabel = isMainExam40
    ? `${code} — ${title} • Main Exam (${MAIN_EXAM_40_MARKS} Marks)`
    : (units.length > 0 ? `${code} — ${title} • ${unitLabel}` : `${code} — ${title}`);
  return {
    semester,
    subjectCode: code,
    subjectTitle: title,
    unitLabel,
    shortLabel,
    fullLabel: getSelectedSubjectLabel()
  };
}

function getSelectedUnitShortLabel() {
  return getSelectedSubjectMeta().shortLabel;
}

function buildPool() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const selected = (state.selectedUnits && state.selectedUnits.length)
    ? state.selectedUnits
    : getSelectedUnits();
  const unitKeys = selected.length ? selected : getSubjectUnitKeys(code);

  const unitVal = state.selectedUnitKey || (dom.studentUnit ? dom.studentUnit.value.trim() : '');
  if (unitVal === MAIN_EXAM_40_KEY && code === 'CS31105') {
    const dedicatedMain40 = _ccqSecure.drawUnit(code, MAIN_EXAM_40_KEY);
    if (Array.isArray(dedicatedMain40) && dedicatedMain40.length >= MAIN_EXAM_40_MARKS) {
      return dedicatedMain40.slice(0, MAIN_EXAM_40_MARKS);
    }
    const target = MAIN_EXAM_40_MARKS;
    const seen = new Map();
    const perUnitPools = unitKeys.map(unitKey => {
      const items = [];
      _ccqSecure.drawUnit(code, unitKey).forEach(item => {
        const key = (item.q || '').trim().toLowerCase();
        if (!key || seen.has(key)) return;
        seen.set(key, true);
        items.push(item);
      });
      const pPool = shuffle(items.filter(item => item.priority));
      const rPool = shuffle(items.filter(item => !item.priority));
      return pPool.concat(rPool);
    });
    const picked = [];
    const baseQuota = unitKeys.length > 0 ? Math.floor(target / unitKeys.length) : target;
    const leftovers = [];
    perUnitPools.forEach(uList => {
      picked.push(...uList.slice(0, baseQuota));
      leftovers.push(...uList.slice(baseQuota));
    });
    if (picked.length < target && leftovers.length > 0) {
      picked.push(...shuffle(leftovers).slice(0, target - picked.length));
    }
    return shuffle(picked.slice(0, target));
  }

  const seen = new Map();
  const all = [];
  unitKeys.forEach(unitKey => {
    _ccqSecure.drawUnit(code, unitKey).forEach(item => {
      const key = (item.q || '').trim().toLowerCase();
      if (!key) return;
      if (!seen.has(key)) {
        seen.set(key, all.length);
        all.push(item);
      } else if (item.priority && !all[seen.get(key)].priority) {
        all[seen.get(key)] = item;
      }
    });
  });
  const priorityPool = shuffle(all.filter(item => item.priority));
  const regularPool = shuffle(all.filter(item => !item.priority));
  const combined = priorityPool.concat(regularPool);
  const limit = unitVal === 'cbt100' ? 100 : QUIZ_QUESTION_LIMIT;
  return combined.slice(0, Math.min(limit, combined.length));
}

/* ════════════════════════════════════════════════════════════
   8B. ANTI-CHEATING (TAB SWITCH DETECTION & FULLSCREEN)
════════════════════════════════════════════════════════════ */
const MAX_LOCKDOWN_VIOLATIONS = 3;
let lastTabSwitchTime = 0;
let cheatingToastTimeout = null;
let _examEnterGraceUntil = 0;
let _wakeLockSentinel = null;

function acquireExamWakeLock() {
  try {
    if (typeof navigator !== 'undefined' && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
      navigator.wakeLock.request('screen').then(sentinel => { _wakeLockSentinel = sentinel; }).catch(() => {});
    }
  } catch (e) {}
}

function lockHistoryForExam() {
  try {
    if (typeof window !== 'undefined' && window.history && typeof window.history.pushState === 'function') {
      window.history.pushState({ ccqExamLock: true }, '');
    }
  } catch (e) {}
}

function enterExamLockFullscreen() {
  _examEnterGraceUntil = Date.now() + 1400;
  if (document.body && document.body.classList) {
    document.body.classList.add('exam-screen-locked');
  }
  lockHistoryForExam();
  acquireExamWakeLock();
  try {
    const rootEl = document.documentElement;
    if (rootEl && typeof rootEl.requestFullscreen === 'function' && !document.fullscreenElement) {
      const req = rootEl.requestFullscreen({ navigationUI: 'hide' });
      if (req && typeof req.catch === 'function') {
        req.catch(() => rootEl.requestFullscreen().catch(() => {}));
      }
    }
    if (typeof navigator !== 'undefined' && navigator.keyboard && typeof navigator.keyboard.lock === 'function') {
      navigator.keyboard.lock(['Escape', 'F11', 'F5']).catch(() => {});
    }
  } catch (e) {
    // Ignore browser fullscreen/keyboard lock rejections gracefully
  }
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '🔒 Screen Locked';
  if (dom.examLockOverlay) dom.examLockOverlay.classList.add('hidden');
}

function exitExamLockdown() {
  if (document.body && document.body.classList) {
    document.body.classList.remove('exam-screen-locked');
  }
  if (dom.examLockOverlay) dom.examLockOverlay.classList.add('hidden');
  try {
    if (_wakeLockSentinel && typeof _wakeLockSentinel.release === 'function') {
      _wakeLockSentinel.release().catch(() => {});
      _wakeLockSentinel = null;
    }
    if (typeof navigator !== 'undefined' && navigator.keyboard && typeof navigator.keyboard.unlock === 'function') {
      navigator.keyboard.unlock();
    }
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '⛶ Fullscreen';
}

function showExamLockOverlay(msg) {
  if (dom.examLockMessage) dom.examLockMessage.textContent = msg;
  if (dom.examLockOverlay) dom.examLockOverlay.classList.remove('hidden');
}

function handleExamLockViolation(reasonLabel = 'App / tab switch detected') {
  if (!state.isQuizActive) return;
  const now = Date.now();
  if (now < _examEnterGraceUntil) return;
  if (now - lastTabSwitchTime < 1500) return; // Debounce 1.5s
  lastTabSwitchTime = now;

  state.tabSwitchCount++;
  saveActiveQuizSession();

  if (state.tabSwitchCount >= MAX_LOCKDOWN_VIOLATIONS) {
    showCheatingToast(`🚨 Violation ${state.tabSwitchCount}/${MAX_LOCKDOWN_VIOLATIONS}: Quiz auto-submitted due to repeated ${reasonLabel}!`);
    submitQuiz(true);
    return;
  }

  const msg = `⚠️ Warning (${state.tabSwitchCount}/${MAX_LOCKDOWN_VIOLATIONS}): ${reasonLabel}! Switching apps or exiting fullscreen is not allowed until submission.`;
  showCheatingToast(msg);
  showExamLockOverlay(msg);
  triggerHaptic([35, 50, 35]);
}

function handleTabSwitch() {
  handleExamLockViolation('App / tab switch detected');
}

function showCheatingToast(msg) {
  if (!dom.cheatingWarningToast) return;
  if (dom.cheatingToastText) dom.cheatingToastText.textContent = msg;
  dom.cheatingWarningToast.style.display = 'flex';
  if (cheatingToastTimeout) clearTimeout(cheatingToastTimeout);
  cheatingToastTimeout = setTimeout(() => {
    if (dom.cheatingWarningToast) dom.cheatingWarningToast.style.display = 'none';
  }, 4500);
}

function toggleFullscreen() {
  if (state.isQuizActive) {
    if (!document.fullscreenElement) {
      enterExamLockFullscreen();
    } else {
      showCheatingToast('🔒 Fullscreen is locked until you submit the quiz!');
    }
    return;
  }
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '⛶ Exit Fullscreen';
  } else {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '⛶ Fullscreen';
  }
}

/* ════════════════════════════════════════════════════════════
   8C. AUTO-SAVE & RESUME QUIZ PROGRESS
════════════════════════════════════════════════════════════ */
const QUIZ_SESSION_KEY = 'crazycoding_active_quiz_session';

function saveActiveQuizSession() {
  if (!state.isQuizActive || !state.questions.length) return;
  try {
    const sessionData = {
      studentName: state.studentName,
      studentNickname: state.studentNickname,
      studentAvatar: state.studentAvatar,
      studentPhone: state.studentPhone,
      studentQuid: state.studentQuid,
      studentSection: state.studentSection,
      selectedSemester: state.selectedSemester,
      selectedTrack: state.selectedTrack,
      selectedSubjectCode: state.selectedSubjectCode,
      selectedSubjectTitle: state.selectedSubjectTitle,
      selectedUnitKey: state.selectedUnitKey,
      selectedUnits: state.selectedUnits,
      questions: state.questions,
      currentIndex: state.currentIndex,
      userAnswers: state.userAnswers,
      markedForReview: state.markedForReview,
      visitedQuestions: state.visitedQuestions,
      totalSeconds: state.totalSeconds,
      secondsLeft: state.secondsLeft,
      tabSwitchCount: state.tabSwitchCount,
      timestamp: Date.now()
    };
    localStorage.setItem(QUIZ_SESSION_KEY, _ccqSecure.sealSession(sessionData));
  } catch (e) {}
}

function clearActiveQuizSession() {
  try {
    localStorage.removeItem(QUIZ_SESSION_KEY);
    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';
  } catch (e) {}
}

function checkActiveQuizSession() {
  try {
    const raw = localStorage.getItem(QUIZ_SESSION_KEY);
    if (!raw) {
      if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';
      return;
    }
    const session = _ccqSecure.unsealSession(raw);
    if (!session || !session.questions || !session.questions.length) {
      clearActiveQuizSession();
      return;
    }
    const answered = (session.userAnswers || []).filter(a => a !== null).length;
    const total = session.questions.length;
    const subjLabel = session.selectedSubjectCode ? ` • ${session.selectedSubjectCode}` : '';
    if (dom.resumeQuizInfo) {
      dom.resumeQuizInfo.textContent = `Candidate: ${session.studentName || 'Student'} (Sec ${session.studentSection || 'I'}${subjLabel}) • ${answered}/${total} questions answered • ${formatTime(session.secondsLeft || 0)} left`;
    }
    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'block';
  } catch (e) {
    clearActiveQuizSession();
  }
}

function resumeActiveQuizSession() {
  try {
    const raw = localStorage.getItem(QUIZ_SESSION_KEY);
    if (!raw) return;
    const s = _ccqSecure.unsealSession(raw);
    state.studentName = s.studentName || '';
    state.studentNickname = '';
    state.studentAvatar = s.studentAvatar || '\u{1f60e}';
    state.studentPhone = s.studentPhone || '';
    state.studentQuid = s.studentQuid || '';
    state.studentSection = s.studentSection || '';
    state.selectedSemester = s.selectedSemester || 'ALL';
    state.selectedTrack = s.selectedTrack || 'ALL';
    state.selectedSubjectCode = s.selectedSubjectCode || 'CS31105';
    state.selectedSubjectTitle = s.selectedSubjectTitle || 'Front-End Web Development';
    state.selectedUnitKey = s.selectedUnitKey || '';
    state.selectedUnits = s.selectedUnits || [];
    state.questions = s.questions || [];
    state.currentIndex = s.currentIndex || 0;
    state.userAnswers = s.userAnswers || [];
    state.markedForReview = s.markedForReview || [];
    state.visitedQuestions = s.visitedQuestions || [];
    const fallbackSecs = (state.questions.length || QUIZ_QUESTION_LIMIT) * 60;
    state.totalSeconds = s.totalSeconds || fallbackSecs;
    state.secondsLeft = s.secondsLeft !== undefined ? s.secondsLeft : fallbackSecs;
    state.tabSwitchCount = s.tabSwitchCount || 0;
    state.isQuizActive = true;
    state.navDirection = 'pop';
    state.celebratedMilestones = {};
    const resumedAnswered = (state.userAnswers || []).filter(a => a !== null).length;
    if (isInstantFeedbackMode()) {
      let resumedCorrect = 0;
      state.questions.forEach((rq, rIdx) => {
        const chosen = state.userAnswers[rIdx];
        if (chosen === null || chosen === undefined) return;
        const rAns = _ccqSecure.peekAnswer(rq);
        if (rAns && chosen === rAns.correct) resumedCorrect++;
      });
      state.combo = 0;
      state.xp = resumedCorrect * 50;
    } else {
      state.combo = resumedAnswered;
      state.xp = resumedAnswered * 50;
    }

    if (dom.quizMetaName) {
      dom.quizMetaName.textContent = formatQuizMetaIdentity();
    }
    if (dom.quizMetaTopic) {
      dom.quizMetaTopic.textContent = `📖 ${getSelectedUnitShortLabel()} — ${state.questions.length} Questions`;
    }

    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';

    enterExamLockFullscreen();
    syncProgressNodes(state.questions.length);
    buildNavGrid();
    updateVibeHud(false);
    updateGameHud(false);
    startNameHypeAnimation();
    renderQuestion();
    startTimer();
    showScreen('quiz');
  } catch (err) {
    alert('❌ Could not restore session. Starting fresh quiz.');
    clearActiveQuizSession();
  }
}

/* ════════════════════════════════════════════════════════════
   8D. OFFICIAL CERTIFICATE GENERATION & PRINTING
════════════════════════════════════════════════════════════ */
function openCertificateModal() {
  let correct = 0;
  state.questions.forEach((q, i) => {
    if (state.userAnswers[i] === q.correct) correct++;
  });
  const total = state.questions.length || QUIZ_QUESTION_LIMIT;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  if (dom.certStudentName) dom.certStudentName.textContent = state.studentName || 'Student Name';
  if (dom.certSection) dom.certSection.textContent = state.studentSection || 'I';
  if (dom.certQuid) dom.certQuid.textContent = state.studentQuid || 'QUID-101';
  if (dom.certExamTitle) dom.certExamTitle.textContent = getSelectedSubjectLabel();
  if (dom.certTotalQ) dom.certTotalQ.textContent = total;
  if (dom.certScore) dom.certScore.textContent = `${correct} / ${total}`;
  if (dom.certPercent) dom.certPercent.textContent = `${pct}%`;
  if (dom.certDate) {
    dom.certDate.textContent = new Date().toLocaleDateString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }
  if (dom.certHash) {
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    dom.certHash.textContent = `CC-${new Date().getFullYear()}-${randomHex}`;
  }

  if (dom.certificateModal) dom.certificateModal.classList.add('active', 'open');
}

function closeCertificateModal() {
  if (dom.certificateModal) dom.certificateModal.classList.remove('active', 'open');
}

function printCertificate() {
  window.print();
}

/* ════════════════════════════════════════════════════════════
   9.  START QUIZ
════════════════════════════════════════════════════════════ */
function syncProgressNodes(total) {
  const container = document.getElementById('progressNodes');
  if (!container) return;
  const n = Math.max(1, Number(total) || 50);
  if (n <= 40) {
    const step = Math.max(1, Math.round(n / 4));
    const marks = [step, step * 2, step * 3].filter(v => v < n);
    container.innerHTML = marks.map(v => {
      const pct = Math.round((v / n) * 100);
      return `<span class="progress-node" data-pct="${pct}" style="left:${pct}%;">${v}</span>`;
    }).join('') + `<span class="progress-node" data-pct="100" style="left:100%;">👑</span>`;
  } else {
    const step = Math.max(1, Math.round(n / 5));
    const marks = [step, step * 2, step * 3, step * 4].filter(v => v < n);
    container.innerHTML = marks.map(v => {
      const pct = Math.round((v / n) * 100);
      return `<span class="progress-node" data-pct="${pct}" style="left:${pct}%;">${v}</span>`;
    }).join('') + `<span class="progress-node" data-pct="100" style="left:100%;">👑</span>`;
  }
}

function startQuiz() {
  unlockQuizAudio();
  clearTimeout(_autoNextTimer);
  const pool = buildPool();

  // Randomise option order per question and seal answer/explanation inside vault
  state.questions = _ccqSecure.prepareActiveQuestions(pool);

  state.currentIndex     = 0;
  state.userAnswers      = new Array(state.questions.length).fill(null);
  state.markedForReview  = new Array(state.questions.length).fill(false);
  state.visitedQuestions = new Array(state.questions.length).fill(false);
  state.visitedQuestions[0] = true;

  // 1 min per question  
  state.totalSeconds = state.questions.length * 60;
  state.secondsLeft  = state.totalSeconds;

  state.isQuizActive   = true;
  state._isSubmitting  = false;
  state.tabSwitchCount = 0;
  state.navDirection   = 'pop';
  state.celebratedMilestones = {};
  state.xp             = 0;
  state.combo          = 0;

  dom.quizMetaName.textContent = formatQuizMetaIdentity();
  if (dom.quizMetaTopic) {
    dom.quizMetaTopic.textContent = `📖 ${getSelectedUnitShortLabel()} — ${state.questions.length} Questions`;
  }

  saveActiveQuizSession();
  syncProgressNodes(state.questions.length);
  buildNavGrid();
  updateVibeHud(false);
  updateGameHud(false);
  startNameHypeAnimation();
  renderQuestion();
  startTimer();
  showScreen('quiz');
  triggerRoundStartSplash(state.questions.length);
}

/* ════════════════════════════════════════════════════════════
   10.  QUIZ SCREEN RENDERING & GEN-Z INTERACTIVE FX
════════════════════════════════════════════════════════════ */
let _ccqAudioCtx = null;
let _autoNextTimer = null;

function isSoundEnabled() {
  return localStorage.getItem('ccq-sound') !== 'false';
}

function isAutoNextEnabled() {
  return localStorage.getItem('ccq-autonext') !== 'false';
}

function initAutoNextMode() {
  const on = isAutoNextEnabled();
  const label = on ? '\u{26a1} Auto Next: ON' : '\u{23f8}\u{fe0f} Auto Next: OFF';
  [dom.btnToggleAutoNext, dom.btnSetupAutoNext, dom.btnInlineAutoNext].forEach(btn => {
    if (!btn) return;
    btn.textContent = label;
    btn.classList.toggle('auto-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

function toggleAutoNextMode() {
  const next = !isAutoNextEnabled();
  if (!next) clearTimeout(_autoNextTimer);
  localStorage.setItem('ccq-autonext', next ? 'true' : 'false');
  initAutoNextMode();
  playQuizSfx('nav');
}

function triggerHaptic(pattern = 18) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Ignore vibration errors cleanly
  }
}

function unlockQuizAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_ccqAudioCtx) _ccqAudioCtx = new Ctx();
    if (_ccqAudioCtx.state === 'suspended') _ccqAudioCtx.resume().catch(() => {});
  } catch (e) {}
}

function initSoundMode() {
  if (!dom.btnToggleSound) return;
  const on = isSoundEnabled();
  dom.btnToggleSound.textContent = on ? '🔊 SFX' : '🔇 Muted';
  dom.btnToggleSound.classList.toggle('muted', !on);
}

function toggleSoundMode() {
  const next = !isSoundEnabled();
  localStorage.setItem('ccq-sound', next ? 'true' : 'false');
  initSoundMode();
  if (next) playQuizSfx('select');
}

function playQuizSfx(kind, stepHint = 0) {
  if (!isSoundEnabled()) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_ccqAudioCtx) _ccqAudioCtx = new Ctx();
    if (_ccqAudioCtx.state === 'suspended') _ccqAudioCtx.resume().catch(() => {});
    const now = _ccqAudioCtx.currentTime;

    const tone = (freq, start, dur, vol = 0.14, type = 'sine', endFreq = null) => {
      const osc = _ccqAudioCtx.createOscillator();
      const gain = _ccqAudioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      }
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(_ccqAudioCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'select') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5];
      const base = notes[stepHint % notes.length];
      // Arcade bass pop + ascending coin lock-in chime
      tone(190, now, 0.075, 0.16, 'sine', 85);
      tone(base, now + 0.008, 0.085, 0.14, 'triangle');
      tone(base * 1.5, now + 0.048, 0.12, 0.13, 'triangle');
      if ((state.combo || 0) >= 5) {
        tone(base * 2, now + 0.09, 0.13, 0.08, 'sine');
      }
    } else if (kind === 'correct') {
      [523.25, 659.25, 783.99].forEach((f, idx) => tone(f, now + idx * 0.055, 0.14, 0.14, 'triangle'));
    } else if (kind === 'wrong') {
      tone(240, now, 0.12, 0.13, 'sawtooth', 175);
      tone(170, now + 0.09, 0.18, 0.11, 'sawtooth', 120);
    } else if (kind === 'nav') {
      tone(420, now, 0.055, 0.08, 'triangle', 600);
    } else if (kind === 'mark') {
      tone(523.25, now, 0.08, 0.11, 'triangle');
      tone(783.99, now + 0.055, 0.12, 0.11, 'triangle');
    } else if (kind === 'milestone') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => tone(f, now + idx * 0.055, 0.17, 0.14, 'triangle'));
    } else if (kind === 'pass') {
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, idx) => tone(f, now + idx * 0.065, 0.25, 0.15, 'triangle'));
    }
  } catch (e) {
    // Ignore audio context restriction errors gracefully
  }
}

function formatQuestionMarkup(rawText) {
  const text = typeof rawText === 'string' ? rawText : '';
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines.length >= 2) {
    const first = lines[0].trim();
    const rest = lines.slice(1).join('\n').trim();
    const looksLikeCode =
      /[{};()=>\[\]#]|print\(|console\.log|SELECT\s|INSERT\s|UPDATE\s|CREATE\s|def\s|class\s|int\s|void\s|for\s*\(|while\s*\(|if\s*\(|import\s|return\s|<\w+/.test(rest) ||
      lines.slice(1).some(l => /^\s{2,}/.test(l));
    if (rest && (looksLikeCode || lines.length >= 3)) {
      return (
        `<div class="question-prompt-line">${escapeHtml(first)}</div>` +
        `<div class="code-snippet-box"><div class="code-snippet-chrome"><div class="code-snippet-dots"><span></span><span></span><span></span></div><span class="code-snippet-tag">Code / Trace</span></div><pre><code>${escapeHtml(rest)}</code></pre></div>`
      );
    }
  }
  return `<div class="question-prompt-line">${escapeHtml(text)}</div>`;
}

function updateVibeHud(shouldBump = false) {
  if (!dom.quizVibePill) return;
  const total = state.questions.length || 1;
  const answered = state.userAnswers.filter(a => a !== null).length;
  const pct = Math.round((answered / total) * 100);

  let label = '⚡ Flow Mode';
  let cls = 'vibe-pill';
  if (answered >= total && total > 0) {
    label = '👑 All Locked! Ready';
    cls = 'vibe-pill vibe-god';
  } else if (pct >= 75) {
    label = `🚀 Final Boss (${answered}/${total})`;
    cls = 'vibe-pill vibe-god';
  } else if (pct >= 50) {
    label = `💎 Halfway Beast (${answered}/${total})`;
    cls = 'vibe-pill vibe-hot';
  } else if (answered >= 10) {
    label = `🔥 On Fire (${answered}x)`;
    cls = 'vibe-pill vibe-hot';
  } else if (answered >= 3) {
    label = `⚡ Cooking (${answered}x)`;
  }

  dom.quizVibePill.textContent = label;
  dom.quizVibePill.className = cls;
  if (shouldBump) {
    void dom.quizVibePill.offsetWidth;
    dom.quizVibePill.classList.add('vibe-bump');
  }
}

function spawnFloatingFx(xPct, yPct, label, isMilestone = false) {
  if (!dom.quizFxLayer) return;
  const el = document.createElement('span');
  el.className = 'fx-floater' + (isMilestone ? ' fx-milestone' : '');
  el.style.left = Math.max(12, Math.min(88, xPct)) + '%';
  el.style.top  = Math.max(15, Math.min(85, yPct)) + '%';
  el.textContent = label;
  dom.quizFxLayer.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function spawnMilestoneSparks(originXPct = 50, originYPct = 25, count = 14, maxSpread = 48) {
  if (!dom.quizFxLayer) return;
  const colors = ['#f95721', '#ec4899', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
  for (let s = 0; s < count; s++) {
    const spark = document.createElement('span');
    spark.className = 'fx-spark';
    const angle = (Math.PI * 2 * s) / count + (Math.random() * 0.28);
    const dist = 24 + Math.random() * maxSpread;
    spark.style.left = originXPct + '%';
    spark.style.top = originYPct + '%';
    spark.style.backgroundColor = colors[s % colors.length];
    if (spark.style && typeof spark.style.setProperty === 'function') {
      spark.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      spark.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
    }
    dom.quizFxLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 760);
  }
}

function isInstantFeedbackMode() {
  return state.selectedSubjectCode === 'CS31105' && state.selectedUnitKey !== MAIN_EXAM_40_KEY;
}

function renderInstantFeedback(idx) {
  const box = dom.instantFeedbackBox || document.getElementById('instantFeedbackBox');
  const q = state.questions[idx];
  const chosen = state.userAnswers[idx];
  const items = dom.optionsList ? dom.optionsList.querySelectorAll('.option-item') : [];

  if (!isInstantFeedbackMode() || !q || chosen === null || typeof chosen !== 'number') {
    if (box) {
      box.classList.add('hidden');
      box.classList.remove('is-correct', 'is-wrong');
      box.innerHTML = '';
    }
    return null;
  }

  const ans = _ccqSecure.peekAnswer(q);
  if (!ans || typeof ans.correct !== 'number') {
    if (box) box.classList.add('hidden');
    return null;
  }

  const labels = ['A', 'B', 'C', 'D'];
  const isRight = chosen === ans.correct;

  items.forEach((li, optIdx) => {
    li.classList.remove('selected', 'practice-correct', 'practice-wrong');
    li.classList.add('practice-locked');
    li.setAttribute('aria-disabled', 'true');
    if (optIdx === ans.correct) {
      li.classList.add('practice-correct');
      li.setAttribute('aria-checked', optIdx === chosen ? 'true' : 'false');
    } else if (optIdx === chosen && !isRight) {
      li.classList.add('practice-wrong');
      li.setAttribute('aria-checked', 'true');
    } else {
      li.setAttribute('aria-checked', 'false');
    }
  });

  if (box) {
    const rightLabel = labels[ans.correct] || '';
    const rightText = escapeHtml((q.options && q.options[ans.correct]) || '');
    const expHtml = ans.explanation
      ? `<div class="instant-feedback-exp">💡 ${escapeHtml(ans.explanation)}</div>`
      : '';
    const exampleHtml = ans.example
      ? `<div class="instant-feedback-example"><div class="instant-example-label">🧪 Example</div><pre><code>${escapeHtml(ans.example)}</code></pre></div>`
      : '';
    box.classList.remove('hidden', 'is-correct', 'is-wrong');
    box.classList.add(isRight ? 'is-correct' : 'is-wrong');
    box.innerHTML = isRight
      ? `<div class="instant-feedback-title">✅ Sahi Jawab! (Correct Answer)</div>${expHtml}${exampleHtml}`
      : `<div class="instant-feedback-title">❌ Galat Jawab! Sahi jawab hai: <strong>${rightLabel}. ${rightText}</strong></div>${expHtml}${exampleHtml}`;
  }

  return { isRight, correct: ans.correct };
}

function renderQuestion() {
  const idx   = state.currentIndex;
  const q     = state.questions[idx];
  const total = state.questions.length;
  state.questionOpenedAt = Date.now();

  if (dom.questionPanel) {
    dom.questionPanel.classList.remove('q-animate', 'q-slide-next', 'q-slide-prev');
    void dom.questionPanel.offsetWidth;
    const animClass = state.navDirection === 'next'
      ? 'q-slide-next'
      : (state.navDirection === 'prev' ? 'q-slide-prev' : 'q-animate');
    dom.questionPanel.classList.add(animClass);
  }

  dom.questionCount.textContent = `Question ${idx + 1} of ${total}`;
  dom.questionText.innerHTML    = formatQuestionMarkup(q.q);
  dom.markBadge.classList.toggle('hidden', !state.markedForReview[idx]);

  const labels = ['A', 'B', 'C', 'D'];
  dom.optionsList.innerHTML = '';
  q.options.forEach((opt, i) => {
    const li = document.createElement('li');
    const isSel = state.userAnswers[idx] === i;
    li.className = 'option-item opt-enter' + (isSel ? ' selected' : '');
    li.style.animationDelay = `${i * 42}ms`;
    li.setAttribute('role', 'radio');
    li.setAttribute('aria-checked', isSel ? 'true' : 'false');
    li.setAttribute('tabindex', '0');
    li.innerHTML = `<span class="option-label">${labels[i]}</span><span>${escapeHtml(opt)}</span>`;
    li.addEventListener('click', evt => selectOption(i, evt));
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOption(i); } });
    dom.optionsList.appendChild(li);
  });

  dom.btnPrev.disabled = idx === 0;
  dom.btnNext.textContent = idx === total - 1 ? 'Review \u2192' : 'Next \u2192';

  renderInstantFeedback(idx);
  updateStats();
  updateNavGrid();
}

const STUDENT_HYPE_TITLES = [
  'Super Excellent! \u{2728}',
  'Next Level Vibes! \u{1f680}',
  'Genius Mode ON! \u{1f9e0}',
  'On Fire Today! \u{1f525}',
  'Unstoppable Speed! \u{26a1}',
  'Future Topper! \u{1f451}',
  'Sharp Focus Locked! \u{1f3af}',
  'Boss Mode Active! \u{1f60e}'
];

let _funMemeHideTimer = null;
let _lastFunMemeIdx = -1;
let _nameHypeTimer = null;
let _nameHypeIdx = 0;

function formatQuizMetaIdentity() {
  const name = state.studentName || 'Student';
  return `\u{1f464} ${name} | Sec: ${state.studentSection}`;
}

function cycleNameHypeTitle(forcePop = true) {
  const fullName = (state.studentName || 'Student').trim() || 'Student';
  const firstName = fullName.split(/\s+/)[0];
  if (dom.quizSideStudentName) {
    dom.quizSideStudentName.textContent = `${fullName} \u2022 Sec ${state.studentSection || 'I'}`;
  }
  const titleText = STUDENT_HYPE_TITLES[_nameHypeIdx % STUDENT_HYPE_TITLES.length];
  _nameHypeIdx = (_nameHypeIdx + 1) % STUDENT_HYPE_TITLES.length;

  if (dom.quizSideHypeTitle) {
    dom.quizSideHypeTitle.textContent = `${firstName} \u2014 ${titleText}`;
    if (forcePop) {
      dom.quizSideHypeTitle.classList.remove('hype-pop');
      void dom.quizSideHypeTitle.offsetWidth;
      dom.quizSideHypeTitle.classList.add('hype-pop');
    }
  }
}

function startNameHypeAnimation() {
  stopNameHypeAnimation();
  _nameHypeIdx = 0;
  cycleNameHypeTitle(true);
  _nameHypeTimer = setInterval(() => {
    if (!state.isQuizActive) {
      stopNameHypeAnimation();
      return;
    }
    cycleNameHypeTitle(true);
  }, 3200);
  if (_nameHypeTimer && typeof _nameHypeTimer.unref === 'function') {
    _nameHypeTimer.unref();
  }
}

function stopNameHypeAnimation() {
  if (_nameHypeTimer) {
    clearInterval(_nameHypeTimer);
    _nameHypeTimer = null;
  }
}

function showFunnyMemePopup(triggerType = 'streak', xpGain = 50) {
  if (!dom.funMemeToast) return;
  const fullName = (state.studentName || 'Student').trim() || 'Student';
  const firstName = fullName.split(/\s+/)[0];
  const answered = state.userAnswers ? state.userAnswers.filter(a => a !== null).length : 0;

  const memePool = [
    `\u{2728} ${firstName} \u2014 Super Excellent! Keep going!`,
    `\u{1f525} ${fullName} ne option lock kiya hai \u2014 full confidence!`,
    `\u{26a1} Arey ${firstName}! Itni speed mein toh Compiler bhi sharma jaye! (+${xpGain} XP)`,
    `\u{1f9e0} ${firstName}'s Genius Mode ON \u2014 agla question bhi pakka!`,
    `\u{1f680} Next Level ${firstName}! ${answered} questions locked!`,
    `\u{1f451} "${fullName}" = Pure Topper Energy!`
  ];
  if (triggerType === 'start') {
    memePool.unshift(`\u{1f3ae} Swagat hai ${fullName}! Super Excellent start karein!`);
  } else if (triggerType === 'fast') {
    memePool.unshift(`\u{26a1} Bullet speed ${firstName}! Super Excellent pick!`);
  }

  let pick = Math.floor(Math.random() * memePool.length);
  if (triggerType === 'start' || triggerType === 'fast') {
    pick = 0;
  } else if (pick === _lastFunMemeIdx && memePool.length > 1) {
    pick = (pick + 1) % memePool.length;
  }
  _lastFunMemeIdx = pick;

  dom.funMemeToast.textContent = memePool[pick];
  dom.funMemeToast.classList.remove('hidden');
  clearTimeout(_funMemeHideTimer);
  _funMemeHideTimer = setTimeout(() => {
    if (dom.funMemeToast) dom.funMemeToast.classList.add('hidden');
  }, 3200);
}

function updateGameHud(shouldBounce = false) {
  if (dom.gameXpCounter) {
    dom.gameXpCounter.textContent = `⚡ ${state.xp || 0} XP`;
    if (shouldBounce) {
      dom.gameXpCounter.classList.remove('hud-pop');
      void dom.gameXpCounter.offsetWidth;
      dom.gameXpCounter.classList.add('hud-pop');
    }
  }
  if (dom.gameComboMeter) {
    const combo = state.combo || 0;
    dom.gameComboMeter.textContent = combo >= 5 ? `🔥 x${combo} MAX COMBO` : `🔥 x${combo} COMBO`;
    dom.gameComboMeter.classList.toggle('combo-blaze', combo >= 3);
    if (shouldBounce) {
      dom.gameComboMeter.classList.remove('hud-pop');
      void dom.gameComboMeter.offsetWidth;
      dom.gameComboMeter.classList.add('hud-pop');
    }
  }
}

function triggerRoundStartSplash(totalQs) {
  if (!dom.gameRoundBanner) return;
  const core = dom.gameRoundBanner.querySelector ? dom.gameRoundBanner.querySelector('.round-banner-core') : null;
  const who = (state.studentName || 'PLAYER').toUpperCase();
  if (core) core.textContent = `\u{2694}\u{fe0f} ${who} IN THE ARENA \u2022 ${totalQs} MCQs \u2022 LET'S COOK!`;
  dom.gameRoundBanner.classList.remove('hidden', 'play-splash');
  void dom.gameRoundBanner.offsetWidth;
  dom.gameRoundBanner.classList.add('play-splash');
  playQuizSfx('milestone');
  showFunnyMemePopup('start');
  setTimeout(() => {
    if (dom.gameRoundBanner) dom.gameRoundBanner.classList.add('hidden');
  }, 1700);
}

function showWaveBanner(msg) {
  if (!dom.gameMilestoneBanner) return;
  dom.gameMilestoneBanner.textContent = msg;
  dom.gameMilestoneBanner.classList.remove('hidden');
  if (dom.questionPanel) {
    dom.questionPanel.classList.remove('arcade-crit-shake');
    void dom.questionPanel.offsetWidth;
    dom.questionPanel.classList.add('arcade-crit-shake');
  }
  setTimeout(() => {
    if (dom.gameMilestoneBanner) dom.gameMilestoneBanner.classList.add('hidden');
  }, 2400);
}

function selectOption(i, clickEvt = null) {
  unlockQuizAudio();
  clearTimeout(_autoNextTimer);
  const idx = state.currentIndex;
  const instantMode = isInstantFeedbackMode();
  if (instantMode && state.userAnswers[idx] !== null) {
    return;
  }
  const wasUnanswered = state.userAnswers[idx] === null;
  state.userAnswers[idx] = i;
  const instantResult = instantMode ? renderInstantFeedback(idx) : null;

  let isFastPick = false;
  let xpGain = 50;
  const isRightPick = !instantMode || !!(instantResult && instantResult.isRight);
  if (wasUnanswered) {
    if (isRightPick) {
      state.combo = (state.combo || 0) + 1;
      isFastPick = !!(state.questionOpenedAt && (Date.now() - state.questionOpenedAt) <= 8000);
      const comboBonus = state.combo >= 5 ? 25 : 0;
      const speedBonus = isFastPick ? 25 : 0;
      xpGain = 50 + comboBonus + speedBonus;
      state.xp = (state.xp || 0) + xpGain;
    } else {
      state.combo = 0;
      xpGain = 0;
    }
  }

  const items = dom.optionsList ? dom.optionsList.querySelectorAll('.option-item') : [];
  items.forEach((li, optIdx) => {
    const selected = optIdx === i;
    li.classList.remove('option-game-burst');
    if (!instantMode) {
      li.classList.toggle('selected', selected);
      li.setAttribute('aria-checked', selected ? 'true' : 'false');
    }
    if (selected && dom.questionPanel) {
      if (isRightPick) {
        void li.offsetWidth;
        li.classList.add('option-game-burst');
        setTimeout(() => li.classList.remove('option-game-burst'), 480);

        const beam = document.createElement('span');
        beam.className = 'option-beam';
        li.appendChild(beam);
        setTimeout(() => beam.remove(), 520);
      }

      const ripple = document.createElement('span');
      ripple.className = 'option-ripple';
      const rect = typeof li.getBoundingClientRect === 'function' ? li.getBoundingClientRect() : { left: 0, top: 0, width: 300, height: 48 };
      const rx = clickEvt && clickEvt.clientX ? (clickEvt.clientX - rect.left) : rect.width * 0.35;
      const ry = clickEvt && clickEvt.clientY ? (clickEvt.clientY - rect.top)  : rect.height * 0.5;
      ripple.style.left = rx + 'px';
      ripple.style.top  = ry + 'px';
      li.appendChild(ripple);
      setTimeout(() => ripple.remove(), 560);

      const panelRect = typeof dom.questionPanel.getBoundingClientRect === 'function'
        ? dom.questionPanel.getBoundingClientRect()
        : { left: 0, top: 0, width: 600, height: 400 };
      const tapX = clickEvt && clickEvt.clientX ? clickEvt.clientX - panelRect.left : (rect.left - panelRect.left + rect.width * 0.45);
      const tapY = clickEvt && clickEvt.clientY ? clickEvt.clientY - panelRect.top  : (rect.top - panelRect.top + rect.height * 0.5);
      const xPct = panelRect.width > 0 ? (tapX / panelRect.width) * 100 : 50;
      const yPct = panelRect.height > 0 ? (tapY / panelRect.height) * 100 : 55;
      const answeredCount = state.userAnswers.filter(a => a !== null).length;

      if (instantMode && instantResult) {
        if (instantResult.isRight) {
          spawnFloatingFx(xPct, yPct, `✅ Sahi Jawab! +${xpGain} XP`, true);
          spawnMilestoneSparks(xPct, yPct, 12, 40);
          playQuizSfx('correct');
          triggerHaptic([18, 30, 18]);
        } else {
          spawnFloatingFx(xPct, yPct, '❌ Galat Jawab!', false);
          playQuizSfx('wrong');
          triggerHaptic([35, 30]);
        }
      } else if (wasUnanswered && answeredCount > 0 && answeredCount % 10 === 0 && !state.celebratedMilestones[answeredCount]) {
        state.celebratedMilestones[answeredCount] = true;
        spawnFloatingFx(50, 22, `🔥 WAVE ${answeredCount} CLEAR! +${xpGain} XP`, true);
        spawnMilestoneSparks(50, 24, 18, 60);
        playQuizSfx('milestone');
        triggerHaptic([24, 35, 30]);
        const totalQs = state.questions.length;
        const leftQs = Math.max(0, totalQs - answeredCount);
        const waveLabels = {
          10: '⚔️ WAVE 10 CLEAR — WARMED UP!',
          20: '🔥 20 LOCKED IN — DOUBLE STREAK!',
          30: leftQs === 10 ? '🚨 FINAL WAVE — 10 LEFT!' : '💎 30 DOWN — BOSS LEVEL PACE!',
          40: leftQs === 0 ? '👑 ALL 40 LOCKED — READY TO SUBMIT!' : `🚨 FINAL WAVE — ${leftQs} LEFT!`,
          50: '👑 ALL 50 LOCKED — READY TO SUBMIT!',
        };
        showWaveBanner(waveLabels[answeredCount] || `🔥 ${answeredCount} QUESTIONS CLEARED!`);
        if (dom.progressBar) {
          dom.progressBar.classList.add('milestone-pop');
          setTimeout(() => dom.progressBar && dom.progressBar.classList.remove('milestone-pop'), 900);
        }
      } else {
        const popLabel = isFastPick
          ? `⚡ FAST +${xpGain} XP!`
          : (state.combo >= 5 ? `+${xpGain} XP • x${state.combo} 🔥` : `+${xpGain} XP ⚡`);
        spawnFloatingFx(xPct, yPct, popLabel, isFastPick);
        spawnMilestoneSparks(xPct, yPct, isFastPick ? 12 : 8, 34);
        playQuizSfx('select', answeredCount);
        triggerHaptic(18);
        if (wasUnanswered && (isFastPick || answeredCount % 4 === 0)) {
          showFunnyMemePopup(isFastPick ? 'fast' : 'streak', xpGain);
        }
      }
    }
  });

  updateVibeHud(wasUnanswered && isRightPick);
  updateGameHud(wasUnanswered && isRightPick);
  if (wasUnanswered && isRightPick) cycleNameHypeTitle(true);
  updateStats();
  updateNavGrid();
  saveActiveQuizSession();

  if (!instantMode && isAutoNextEnabled() && state.isQuizActive && idx < state.questions.length - 1) {
    _autoNextTimer = setTimeout(() => {
      if (state.isQuizActive && state.currentIndex === idx) {
        goTo(idx + 1);
      }
    }, 560);
  }
}

function goTo(index) {
  clearTimeout(_autoNextTimer);
  if (index < 0 || index >= state.questions.length) return;
  state.navDirection = index > state.currentIndex ? 'next' : (index < state.currentIndex ? 'prev' : 'pop');
  state.visitedQuestions[index] = true;
  state.currentIndex = index;
  playQuizSfx('nav');
  renderQuestion();
  saveActiveQuizSession();
}

function toggleMark() {
  clearTimeout(_autoNextTimer);
  const idx = state.currentIndex;
  state.markedForReview[idx] = !state.markedForReview[idx];
  playQuizSfx('mark');
  if (state.markedForReview[idx]) spawnFloatingFx(82, 14, '🔖 Marked', false);
  dom.markBadge.classList.toggle('hidden', !state.markedForReview[idx]);
  updateStats();
  updateNavGrid();
  saveActiveQuizSession();
}

function updateStats() {
  const total      = state.questions.length;
  const answered   = state.userAnswers.filter(a => a !== null).length;
  const unanswered = total - answered;
  const marked     = state.markedForReview.filter(Boolean).length;
  if (dom.statAnswered)   dom.statAnswered.textContent   = `Answered: ${answered}`;
  if (dom.statUnanswered) dom.statUnanswered.textContent = `Unanswered: ${unanswered}`;
  if (dom.statMarked)     dom.statMarked.textContent     = `Marked: ${marked}`;
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  if (dom.progressBar) {
    dom.progressBar.style.width = pct + '%';
    dom.progressBar.setAttribute('aria-valuenow', pct);
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('#progressNodes .progress-node').forEach(node => {
      const targetPct = parseInt(node.getAttribute('data-pct') || '0', 10);
      node.classList.toggle('reached', pct >= targetPct && total > 0);
    });
  }
}

function buildNavGrid() {
  dom.navGrid.innerHTML = '';
  state.questions.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.textContent = i + 1;
    btn.addEventListener('click', () => goTo(i));
    dom.navGrid.appendChild(btn);
  });
}

function updateNavGrid() {
  const instantMode = isInstantFeedbackMode();
  dom.navGrid.querySelectorAll('.nav-btn').forEach((btn, i) => {
    btn.className = 'nav-btn';
    if (i === state.currentIndex)       btn.classList.add('active-q');
    if (state.userAnswers[i] !== null) {
      btn.classList.add('answered');
      if (instantMode) {
        const ans = _ccqSecure.peekAnswer(state.questions[i]);
        if (ans && typeof ans.correct === 'number') {
          btn.classList.add(state.userAnswers[i] === ans.correct ? 'practice-nav-correct' : 'practice-nav-wrong');
        }
      }
    } else if (state.visitedQuestions[i]) {
      btn.classList.add('unanswered');
    }
    if (state.markedForReview[i])       btn.classList.add('marked');
  });
}

/* ════════════════════════════════════════════════════════════
   11.  TIMER
════════════════════════════════════════════════════════════ */
function startTimer() {
  clearInterval(state.timerInterval);
  dom.timerDisplay.classList.remove('warn', 'timer-urgent');
  updateTimerDisplay();
  state.timerInterval = setInterval(() => {
    state.secondsLeft--;
    updateTimerDisplay();
    if (state.secondsLeft % 10 === 0) saveActiveQuizSession();
    if (state.secondsLeft <= 60) dom.timerDisplay.classList.add('warn');
    if (state.secondsLeft <= 0) { clearInterval(state.timerInterval); submitQuiz(true); }
  }, 1000);
}

function updateTimerDisplay() {
  const secs = Math.max(0, state.secondsLeft);
  dom.timerDisplay.textContent = '\u23f1 ' + formatTime(secs);
  dom.timerDisplay.classList.toggle('timer-urgent', state.isQuizActive && secs > 0 && secs <= 120);
}

/* ════════════════════════════════════════════════════════════
   12.  MODAL
════════════════════════════════════════════════════════════ */
function showSubmitModal() {
  const total      = state.questions.length;
  const answered   = state.userAnswers.filter(a => a !== null).length;
  const unanswered = total - answered;
  const marked     = state.markedForReview.filter(Boolean).length;
  dom.modalBody.innerHTML = `
    <p>Are you sure you want to submit your quiz?</p>
    <div class="modal-summary">
      <div class="summary-chip chip-answered"><span>${answered}</span> answered</div>
      <div class="summary-chip chip-unanswered"><span>${unanswered}</span> unanswered</div>
      <div class="summary-chip chip-marked"><span>${marked}</span> marked</div>
    </div>
    ${unanswered > 0 ? '<p class="modal-warn-text">\u26a0\ufe0f You still have unanswered questions.</p>' : ''}
  `;
  dom.submitModal.classList.add('active');
  dom.submitModal.classList.add('open');
  dom.btnModalConfirm.focus();
}

function hideSubmitModal() {
  dom.submitModal.classList.remove('active');
  dom.submitModal.classList.remove('open');
}

/* ════════════════════════════════════════════════════════════
   13.  SUBMIT
════════════════════════════════════════════════════════════ */
function submitQuiz(autoSubmit = false) {
  if (!state.isQuizActive || state._isSubmitting) return;
  state._isSubmitting = true;
  clearTimeout(_autoNextTimer);
  stopNameHypeAnimation();
  state.isQuizActive = false;
  clearInterval(state.timerInterval);
  hideSubmitModal();
  clearActiveQuizSession();
  exitExamLockdown();
  _ccqSecure.revealAfterSubmit(state.questions);

  state.timeTakenSec = state.totalSeconds - Math.max(0, state.secondsLeft);

  let correct = 0, incorrect = 0, unattempted = 0;
  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    if (ans === null) unattempted++;
    else if (ans === q.correct) correct++;
    else incorrect++;
  });

  const total  = state.questions.length;
  const pct    = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = pct >= 40;

  // Save to local spreadsheet database & auto-sync to Google Sheet (Admin only)
  saveToLocalSpreadsheet(total, correct, incorrect, unattempted, pct, passed);
  sendToGoogleSheet(total, correct, incorrect, unattempted, pct, passed);

  // Build snapshot for post-submit Answer Review ONLY in CS31105 practice mode
  const practiceReviewSnapshot = isInstantFeedbackMode()
    ? {
        correct,
        incorrect,
        unattempted,
        total,
        pct,
        passed,
        items: state.questions.map((q, i) => ({
          q: q.q,
          options: Array.isArray(q.options) ? q.options.slice() : [],
          correct: q.correct,
          explanation: q.explanation || '',
          example: q.example || '',
          chosen: state.userAnswers[i]
        }))
      }
    : null;
  window._lastPracticeReview = practiceReviewSnapshot;

  // Clear questions & answer keys from memory so student cannot inspect answers after submit
  state.questions = [];
  state.userAnswers = [];
  state.markedForReview = [];
  state.visitedQuestions = [];

  renderResult(total, practiceReviewSnapshot);
  showScreen('result');

  if (autoSubmit) alert('\u23f0 Time is up! Quiz auto-submitted.');
}

/* ════════════════════════════════════════════════════════════
   14.  RESULT SCREEN (CONFIDENTIAL SUBMISSION RECEIPT)
════════════════════════════════════════════════════════════ */
function renderResultAnswerReview(reviewData, filter = 'ALL') {
  const box = document.getElementById('resultAnswerReviewBox');
  if (!box) return;
  if (!reviewData || !Array.isArray(reviewData.items) || !reviewData.items.length) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  const labels = ['A', 'B', 'C', 'D'];
  const itemsHtml = reviewData.items.map((it, idx) => {
    const isUnatt = it.chosen === null || typeof it.chosen !== 'number';
    const isRight = !isUnatt && it.chosen === it.correct;
    const statusKey = isUnatt ? 'SKIP' : (isRight ? 'RIGHT' : 'WRONG');
    if (filter !== 'ALL' && filter !== statusKey) return '';

    const badgeText = isUnatt ? '⏭ Skipped' : (isRight ? '✅ Right' : '❌ Wrong');
    const cardCls = isUnatt ? 'is-skip' : (isRight ? 'is-right' : 'is-wrong');
    const chosenText = isUnatt
      ? 'Not attempted'
      : `${labels[it.chosen] || ''}. ${escapeHtml(it.options[it.chosen] || '')}`;
    const correctText = `${labels[it.correct] || ''}. ${escapeHtml(it.options[it.correct] || '')}`;
    const expHtml = it.explanation
      ? `<div class="review-q-exp">💡 ${escapeHtml(it.explanation)}</div>`
      : '';
    const exHtml = it.example
      ? `<div class="instant-feedback-example"><div class="instant-example-label">🧪 Example</div><pre><code>${escapeHtml(it.example)}</code></pre></div>`
      : '';

    return `
      <div class="review-q-item ${cardCls}">
        <div class="review-q-head">
          <span class="review-q-num">Q${idx + 1}</span>
          <span class="review-q-badge ${cardCls}">${badgeText}</span>
        </div>
        <div class="review-q-text">${escapeHtml(it.q)}</div>
        <div class="review-q-ans-row">
          <span class="review-ans-chip ${isUnatt ? 'chip-skip' : (isRight ? 'chip-right' : 'chip-wrong')}">
            <strong>Your Answer:</strong> ${chosenText}
          </span>
          ${!isRight ? `<span class="review-ans-chip chip-right"><strong>Correct Answer:</strong> ${correctText}</span>` : ''}
        </div>
        ${expHtml}${exHtml}
      </div>
    `;
  }).filter(Boolean).join('');

  const fBtn = (key, label) =>
    `<button type="button" class="review-filter-btn ${filter === key ? 'active' : ''}" onclick="window.filterResultAnswerReview('${key}')">${label}</button>`;

  box.style.display = 'block';
  box.innerHTML = `
    <div class="review-section-head">
      <div>
        <h3 style="margin:0; font-size:1.05rem;">📝 Answer Review — Konsa Sahi, Konsa Galat</h3>
        <div class="review-summary-counts">
          <span class="rsc-right">✅ Right: ${reviewData.correct}</span>
          <span class="rsc-wrong">❌ Wrong: ${reviewData.incorrect}</span>
          <span class="rsc-skip">⏭ Skipped: ${reviewData.unattempted}</span>
        </div>
      </div>
      <div class="review-filter-bar">
        ${fBtn('ALL', `All (${reviewData.total})`)}
        ${fBtn('RIGHT', `✅ Right (${reviewData.correct})`)}
        ${fBtn('WRONG', `❌ Wrong (${reviewData.incorrect})`)}
        ${fBtn('SKIP', `⏭ Skipped (${reviewData.unattempted})`)}
      </div>
    </div>
    <div class="review-q-list">${itemsHtml || '<div class="review-empty">Is filter mein koi question nahi hai.</div>'}</div>
  `;
}

window.filterResultAnswerReview = function(filter) {
  renderResultAnswerReview(window._lastPracticeReview || null, filter || 'ALL');
};

function renderResult(total, practiceReview = null) {
  if (dom.resultPassFail) {
    if (practiceReview) {
      const meta = getSelectedSubjectMeta();
      const normQuid = String(state.studentQuid || '').trim().toLowerCase();
      const myPassedRows = getStoredSubmissions().filter(r =>
        String(r.quid || '').trim().toLowerCase() === normQuid &&
        (String(r.status || '').toUpperCase() === 'PASSED' || Number(r.percent) >= 40)
      );
      const passedSummary = computePendingUnitsForStudent(myPassedRows, meta.subjectCode)[0];
      const passedCount = passedSummary ? passedSummary.completedUnits.length : 0;
      const pendingList = passedSummary ? passedSummary.pendingUnits.map(u => u.roman).join(', ') : '';
      const allCleared = practiceReview.passed && passedCount === 5;

      if (allCleared) {
        dom.resultPassFail.textContent = `✅ PASSED — All 5 Units Clear (${practiceReview.pct}%)`;
        dom.resultPassFail.className = 'passfail-badge pass';
      } else {
        dom.resultPassFail.textContent = practiceReview.passed
          ? `⏳ PENDING (${passedCount}/5 Units Passed • ${practiceReview.pct}%)`
          : `⏳ PENDING — Retake (${practiceReview.pct}%)`;
        dom.resultPassFail.className = 'passfail-badge pending';
      }
      if (dom.resultVibeBanner) {
        dom.resultVibeBanner.textContent = allCleared
          ? `🎉 Badhai ho! Aapne sabhi 5 Units pass kar liye hain! Latest Score: ${practiceReview.correct}/${practiceReview.total} (${practiceReview.pct}%).`
          : `⏳ Result Status: PENDING — Score: ${practiceReview.correct}/${practiceReview.total} (${practiceReview.pct}%). Jab tak saare 5 Units PASS (≥40%) nahi honge, status PENDING rahega aur reminders aate rahenge.${pendingList ? ' Remaining: ' + pendingList : ''}`;
      }
    } else {
      dom.resultPassFail.textContent = '\u2705 SUBMITTED';
      dom.resultPassFail.className   = 'passfail-badge pass';
      if (dom.resultVibeBanner) {
        dom.resultVibeBanner.textContent = '🔒 Quiz Submitted Successfully! Your responses have been encrypted and recorded for Prof. Ankush. Result will be declared by faculty.';
      }
    }
  }

  if (dom.rStudentName) {
    const nickPart = state.studentNickname ? ` ("${state.studentNickname}")` : '';
    const avPart = state.studentAvatar ? `${state.studentAvatar} ` : '';
    dom.rStudentName.textContent = `${avPart}${state.studentName}${nickPart}`;
  }
  if (dom.rQuid)        dom.rQuid.textContent        = state.studentQuid;
  if (dom.rSection)     dom.rSection.textContent     = `Section ${state.studentSection}`;
  if (dom.rSubject)     dom.rSubject.textContent     = getSelectedSubjectLabel();
  if (dom.rTotal)       dom.rTotal.textContent       = total;
  if (dom.rTimeTaken)   dom.rTimeTaken.textContent   = formatTime(state.timeTakenSec);

  if (dom.rTabSwitches) {
    dom.rTabSwitches.textContent = state.tabSwitchCount === 0
      ? '0 (Clean attempt ✅)'
      : `${state.tabSwitchCount} switch(es) logged ⚠️`;
    dom.rTabSwitches.style.color = state.tabSwitchCount === 0 ? 'var(--clr-success)' : 'var(--clr-danger)';
    dom.rTabSwitches.style.fontWeight = '700';
  }

  if (dom.reviewList) dom.reviewList.innerHTML = '';
  if (state.selectedUnitKey === MAIN_EXAM_40_KEY && state.selectedSubjectCode === 'CS31105') {
    if (dom.resultPendingUnitsBox) {
      dom.resultPendingUnitsBox.style.display = 'none';
      dom.resultPendingUnitsBox.innerHTML = '';
    }
  } else {
    renderResultPendingUnitsBox();
  }
  renderResultAnswerReview(practiceReview, 'ALL');
  playQuizSfx('milestone');
}

function extractUnitKeysFromRecord(row, subjCodeOverride = '') {
  const matched = new Set();
  if (!row) return matched;
  const code = String(subjCodeOverride || row.subjectCode || '').trim().toUpperCase();
  const hay = [row.unitLabel || '', row.subject || '', row.subjectFull || ''].join(' | ');
  const subjKeys = code ? getSubjectUnitKeys(code) : [...ALL_UNIT_KEYS];
  if (/all\s*(units|chapters)|units?\s*\(?\s*i\s*[-–—]\s*v\s*\)?|chapters?\s*\(?\s*1\s*[-–—]\s*\d+\s*\)?/i.test(hay)) {
    subjKeys.forEach(k => matched.add(k));
    return matched;
  }
  const chMatches = hay.match(/\b(?:chapter|ch)\s*(\d{1,2})\b/gi);
  if (chMatches && chMatches.length) {
    chMatches.forEach(tok => {
      const num = tok.match(/\d{1,2}/);
      if (num) matched.add('ch' + num[0]);
    });
    return matched;
  }
  if (/\bIII\b/i.test(hay) || /\bUnit\s*3\b/i.test(hay)) matched.add('unit3');
  if (/\bIV\b/i.test(hay) || /\bUnit\s*4\b/i.test(hay)) matched.add('unit4');
  if (/\bII\b/i.test(hay) || /\bUnit\s*2\b/i.test(hay)) matched.add('unit2');
  if (/\bV\b/i.test(hay) || /\bUnit\s*5\b/i.test(hay)) matched.add('unit5');
  if (/\bI\b/i.test(hay) || /\bUnit\s*1\b/i.test(hay)) matched.add('unit1');
  return matched;
}

function computePendingUnitsForStudent(records, focusSubjectCode = null) {
  const bySubject = new Map();
  (records || []).forEach(row => {
    if (!row) return;
    const rawSubj = String(row.subject || row.subjectFull || '').trim();
    const codeMatch = rawSubj.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
    const code = String(row.subjectCode || (codeMatch ? codeMatch[1].toUpperCase() : '')).trim().toUpperCase();
    if (!code) return;
    if (focusSubjectCode && code !== String(focusSubjectCode).trim().toUpperCase()) return;

    let entry = bySubject.get(code);
    if (!entry) {
      const subj = typeof getSubjectByCode === 'function' ? getSubjectByCode(code) : null;
      entry = {
        subjectCode: code,
        subjectTitle: String(row.subjectTitle || (subj ? subj.title : code)).trim(),
        semester: row.semester || (subj ? subj.semester : ''),
        subjMeta: subj,
        doneSet: new Set()
      };
      bySubject.set(code, entry);
    }
    extractUnitKeysFromRecord(row, code).forEach(uKey => entry.doneSet.add(uKey));
  });

  if (focusSubjectCode && !bySubject.has(String(focusSubjectCode).trim().toUpperCase())) {
    const code = String(focusSubjectCode).trim().toUpperCase();
    const subj = typeof getSubjectByCode === 'function' ? getSubjectByCode(code) : null;
    bySubject.set(code, {
      subjectCode: code,
      subjectTitle: subj ? subj.title : code,
      semester: subj ? subj.semester : '',
      subjMeta: subj,
      doneSet: new Set()
    });
  }

  const summaries = [];
  bySubject.forEach(entry => {
    const completedUnits = [];
    const pendingUnits = [];
    const subjKeys = getSubjectUnitKeys(entry.subjectCode);
    subjKeys.forEach(uKey => {
      const roman = getUnitDisplayLabel(entry.subjectCode, uKey);
      const uMeta = entry.subjMeta && entry.subjMeta.units && entry.subjMeta.units[uKey];
      const title = uMeta && uMeta.title ? uMeta.title : roman;
      const info = { key: uKey, roman, title };
      if (entry.doneSet.has(uKey)) completedUnits.push(info);
      else pendingUnits.push(info);
    });
    summaries.push({
      subjectCode: entry.subjectCode,
      subjectTitle: entry.subjectTitle,
      semester: entry.semester,
      completedUnits,
      pendingUnits,
      totalUnits: subjKeys.length,
      isAllDone: pendingUnits.length === 0
    });
  });
  return summaries;
}

window.startPendingUnitQuiz = function(subjectCode, unitKey) {
  const subj = typeof getSubjectByCode === 'function' ? getSubjectByCode(subjectCode) : null;
  showScreen('details');
  if (subj && dom.studentSemester) {
    dom.studentSemester.value = String(subj.semester || 1);
    if (typeof syncSemQuickStrip === 'function') syncSemQuickStrip();
    if (typeof populateSubjectDropdown === 'function') populateSubjectDropdown();
  }
  if (dom.studentSubject) {
    dom.studentSubject.value = subjectCode;
    if (typeof populateUnitDropdown === 'function') populateUnitDropdown();
  }
  if (dom.studentUnit && unitKey) {
    dom.studentUnit.value = unitKey;
    if (typeof updateUnitPreview === 'function') updateUnitPreview();
  }
};

function renderResultPendingUnitsBox() {
  if (!dom.resultPendingUnitsBox) return;
  const meta = getSelectedSubjectMeta();
  const normQuid = String(state.studentQuid || '').trim().toLowerCase();
  const all = getStoredSubmissions();
  const studentSubs = normQuid
    ? all.filter(s => String(s.quid || '').trim().toLowerCase() === normQuid)
    : all.slice(0, 1);
  const summaries = computePendingUnitsForStudent(studentSubs, meta.subjectCode);
  if (!summaries.length) {
    dom.resultPendingUnitsBox.style.display = 'none';
    dom.resultPendingUnitsBox.innerHTML = '';
    return;
  }
  const s = summaries[0];
  const pillClass = s.isAllDone ? 'pending-units-count-pill all-done' : 'pending-units-count-pill';
  const pillText = s.isAllDone
    ? `✅ All ${s.totalUnits} Units Completed!`
    : `⏳ ${s.pendingUnits.length} Unit${s.pendingUnits.length === 1 ? '' : 's'} Pending (${s.completedUnits.length}/${s.totalUnits} Done)`;

  const doneChips = s.completedUnits.map(u => `<span class="done-unit-chip">✅ ${escapeHtml(u.roman)}: ${escapeHtml(u.title)}</span>`).join('');
  const pendingChips = s.pendingUnits.map(u => `<button type="button" class="pending-unit-chip" title="Click karke yeh pending unit abhi attempt karein" onclick="startPendingUnitQuiz('${escapeHtml(s.subjectCode)}','${escapeHtml(u.key)}')">⏳ ${escapeHtml(u.roman)}: ${escapeHtml(u.title)} →</button>`).join('');

  dom.resultPendingUnitsBox.innerHTML = `
    <div class="pending-units-head">
      <div class="pending-units-title">📌 Pending Units — ${escapeHtml(s.subjectCode)} (${escapeHtml(s.subjectTitle)})</div>
      <span class="${pillClass}">${pillText}</span>
    </div>
    <div class="pending-units-chips">
      ${doneChips}
      ${pendingChips}
    </div>
  `;
  dom.resultPendingUnitsBox.style.display = 'block';
}

/** Confetti celebration effect (Pure CSS & JS) */
function triggerConfetti() {
  if (!dom.confettiContainer) return;
  dom.confettiContainer.innerHTML = '';
  const colors = ['#f95721', '#1e88e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 1.5) + 's';
    piece.style.animationDuration = (2.2 + Math.random() * 2) + 's';
    piece.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
    dom.confettiContainer.appendChild(piece);
  }
}

function renderReview() {
  const labels = ['A', 'B', 'C', 'D'];
  dom.reviewList.innerHTML = '';
  state.questions.forEach((q, i) => {
    const userAns   = state.userAnswers[i];
    const isCorrect = userAns === q.correct;
    const isSkipped = userAns === null;

    const item = document.createElement('div');
    item.className = 'review-item';

    const icon = document.createElement('div');
    icon.className   = 'review-status-icon';
    icon.textContent = isSkipped ? '\u2b1c' : (isCorrect ? '\u2705' : '\u274c');
    item.appendChild(icon);

    const hdr = document.createElement('div');
    hdr.className = 'review-item-header';
    hdr.innerHTML = `<div class="review-qnum">${i + 1}</div><div class="review-qtext">${formatQuestionMarkup(q.q)}</div>`;
    item.appendChild(hdr);

    const ul = document.createElement('ul');
    ul.className = 'review-options';
    q.options.forEach((opt, oi) => {
      const li = document.createElement('li');
      li.className = 'review-option';
      if (oi === q.correct) {
        li.classList.add('opt-correct');
        li.innerHTML = `\u2705 <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(Correct Answer)</em>`;
      } else if (oi === userAns && oi !== q.correct) {
        li.classList.add('opt-wrong');
        li.innerHTML = `\u274c <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(Your Answer)</em>`;
      } else {
        li.classList.add('opt-neutral');
        li.innerHTML = `<strong>${labels[oi]}.</strong> ${escapeHtml(opt)}`;
      }
      ul.appendChild(li);
    });
    item.appendChild(ul);

    const meta = document.createElement('div');
    meta.className = 'review-meta';
    meta.innerHTML = `
      <span>Your Answer: <strong>${userAns !== null ? labels[userAns] + '. ' + escapeHtml(q.options[userAns]) : 'Not Attempted'}</strong></span>
      <span>Correct: <strong>${labels[q.correct]}. ${escapeHtml(q.options[q.correct])}</strong></span>`;
    item.appendChild(meta);

    if (q.explanation) {
      const exp = document.createElement('div');
      exp.className = 'review-explanation';
      exp.innerHTML = `<strong>Explanation:</strong> ${escapeHtml(q.explanation)}`;
      item.appendChild(exp);
    }
    dom.reviewList.appendChild(item);
  });
}

/* ════════════════════════════════════════════════════════════
   16.  PRINT & DOWNLOAD
════════════════════════════════════════════════════════════ */
function printResult() { window.print(); }

function downloadResult() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;
  const labels      = ['A', 'B', 'C', 'D'];

  let text = [
    '==============================================',
    '  CRAZYCODING QUIZ PRACTICE -- RESULT',
    '==============================================',
    `Quiz ID      : ${state.studentQuid}`,
    `Student      : ${state.studentName}`,
    `Section      : Section ${state.studentSection}`,
    `Phone        : ${state.studentPhone}`,
    `Subject      : ${getSelectedSubjectLabel()}`,
    `Date         : ${new Date().toLocaleString()}`,
    '----------------------------------------------',
    `Total        : ${total}`,
    `Correct      : ${correct}`,
    `Incorrect    : ${incorrect}`,
    `Unattempted  : ${unattempted}`,
    `Percentage   : ${pct}%`,
    `Result       : ${passed ? 'PASSED' : 'FAILED'}`,
    `Time Taken   : ${formatTime(state.timeTakenSec)}`,
    '==============================================',
    '         DETAILED ANSWER REVIEW',
    '==============================================',
  ].join('\r\n');

  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    text += `\r\n\r\nQ${i + 1}: ${q.q}\r\n`;
    q.options.forEach((opt, oi) => {
      const mark = oi === q.correct ? '[CORRECT]' : (oi === ans ? '[YOUR ANSWER]' : '');
      text += `  ${labels[oi]}. ${opt}  ${mark}\r\n`;
    });
    text += `Answer     : ${ans !== null ? labels[ans] + '. ' + q.options[ans] : 'Not Attempted'}\r\n`;
    text += `Explanation: ${q.explanation || 'N/A'}\r\n`;
    text += '---------------------------------------------';
  });
  text += '\r\n\r\n==============================================\r\n';
  text += 'CrazyCoding Quiz Practice\r\n';
  text += 'By Mr. Ankush | Asst. Professor, CSE\r\n';
  text += '==============================================\r\n';

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `CrazyCoding_Result_${state.studentName.replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadJSONResult() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;

  const resultData = {
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    contact: "+91 9568326772",
    portal: "CrazyCoding Quiz Practice",
    subject: getSelectedSubjectLabel(),
    student: {
      name: state.studentName,
      phone: state.studentPhone,
      quid: state.studentQuid,
      section: state.studentSection
    },
    performance: {
      totalQuestions: total,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      unattempted: unattempted,
      percentage: pct,
      status: passed ? "PASSED" : "FAILED",
      timeTaken: formatTime(state.timeTakenSec),
      tabSwitches: state.tabSwitchCount || 0,
      timestamp: new Date().toLocaleString('en-IN')
    },
    detailedReview: state.questions.map((q, i) => ({
      questionNo: i + 1,
      question: q.q,
      options: q.options,
      correctOptionIndex: q.correct,
      correctOptionText: q.options[q.correct],
      studentAnswerIndex: state.userAnswers[i],
      studentAnswerText: state.userAnswers[i] !== null ? q.options[state.userAnswers[i]] : "Not Attempted",
      isCorrect: state.userAnswers[i] === q.correct,
      explanation: q.explanation
    }))
  };

  const jsonStr = JSON.stringify(resultData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `CrazyCoding_Result_${state.studentName.replace(/\s+/g, '_')}_${state.studentQuid}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ════════════════════════════════════════════════════════════
   17.  DOWNLOAD RESULT AS SPREADSHEET (CSV / EXCEL COMPATIBLE)
════════════════════════════════════════════════════════════ */
function downloadCSV() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;
  const labels      = ['A', 'B', 'C', 'D'];

  // Spreadsheet Header & Summary Row
  const csvRows = [
    ['Timestamp', 'Quiz ID', 'Student Name', 'Section', 'WhatsApp Number', 'Subject', 'Total Questions', 'Correct', 'Incorrect', 'Unattempted', 'Percentage', 'Status', 'Time Taken', 'Tab Switches'],
    [
      `"${new Date().toLocaleString()}"`,
      `"${state.studentQuid}"`,
      `"${state.studentName}"`,
      `"${state.studentSection}"`,
      `"${state.studentPhone}"`,
      `"${getSelectedSubjectLabel().replace(/"/g, '""')}"`,
      total,
      correct,
      incorrect,
      unattempted,
      `"${pct}%"`,
      `"${passed ? 'PASSED' : 'FAILED'}"`,
      `"${formatTime(state.timeTakenSec)}"`,
      state.tabSwitchCount || 0
    ],
    [],
    ['--- DETAILED QUESTION REVIEW ---'],
    ['Q.No', 'Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Option', 'Your Answer', 'Status', 'Explanation']
  ];

  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    const isCorrect = ans === q.correct;
    const isSkipped = ans === null;
    csvRows.push([
      i + 1,
      `"${(q.q || '').replace(/"/g, '""')}"`,
      `"${(q.options[0] || '').replace(/"/g, '""')}"`,
      `"${(q.options[1] || '').replace(/"/g, '""')}"`,
      `"${(q.options[2] || '').replace(/"/g, '""')}"`,
      `"${(q.options[3] || '').replace(/"/g, '""')}"`,
      labels[q.correct],
      ans !== null ? labels[ans] : 'Not Attempted',
      isSkipped ? 'Skipped' : (isCorrect ? 'Correct' : 'Incorrect'),
      `"${(q.explanation || 'N/A').replace(/"/g, '""')}"`
    ]);
  });

  const csvContent = '\uFEFF' + csvRows.map(row => row.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CrazyCoding_Spreadsheet_${state.studentName.replace(/\s+/g, '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Save result record to browser database for local spreadsheet view
function saveToLocalSpreadsheet(total, correct, incorrect, unattempted, pct, passed) {
  try {
    const detailedReview = (state.questions || []).map((q, i) => ({
      qNo: i + 1,
      q: q.q,
      options: Array.isArray(q.options) ? q.options.slice() : [],
      correct: q.correct,
      userAns: state.userAnswers[i] !== undefined ? state.userAnswers[i] : null,
      isCorrect: state.userAnswers[i] === q.correct,
      explanation: q.explanation || ''
    }));

    const subjMeta = getSelectedSubjectMeta();
    const list = JSON.parse(localStorage.getItem('crazycoding_quiz_submissions') || '[]');
    const record = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }),
      quid: state.studentQuid || 'N/A',
      name: state.studentName || 'Student',
      nickname: state.studentNickname || '',
      avatar: state.studentAvatar || '\u{1f60e}',
      section: state.studentSection || 'I',
      phone: state.studentPhone || '+91',
      semester: subjMeta.semester,
      subjectCode: subjMeta.subjectCode,
      subjectTitle: subjMeta.subjectTitle,
      unitLabel: subjMeta.unitLabel,
      subject: subjMeta.shortLabel,
      subjectFull: subjMeta.fullLabel,
      score: correct,
      total: total,
      incorrect: incorrect,
      unattempted: unattempted,
      percent: pct,
      status: passed ? 'PASSED' : 'FAILED',
      timeTaken: formatTime(state.timeTakenSec),
      tabSwitches: state.tabSwitchCount || 0,
      autoLockedByTabSwitch: (state.tabSwitchCount || 0) >= MAX_LOCKDOWN_VIOLATIONS,
      xp: state.xp || 0,
      detailedReview: detailedReview
    };
    list.unshift(record);
    try {
      localStorage.setItem('crazycoding_quiz_submissions', JSON.stringify(list));
    } catch (quotaErr) {
      // Keep full detailedReview for newest 25 local rows if browser storage approaches limit
      const compact = list.map((item, idx) => idx < 25 ? item : Object.assign({}, item, { detailedReview: undefined }));
      localStorage.setItem('crazycoding_quiz_submissions', JSON.stringify(compact));
    }

    // Auto-save COMPLETE record (including detailedReview) to live server JSON database when running via local server
    if (!isStaticHostedSite()) {
      try {
        fetch(`${getLocalApiBase()}/api/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        }).catch(() => {});
      } catch(e) {}
    }
  } catch (err) {
    console.warn('Local spreadsheet save error:', err);
  }
}

// Online Google Sheets Web App Endpoint
// Can be set here or dynamically configured via localStorage
const GOOGLE_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwth1hNMrJs12-t9cqvTcgnV9WtiJie2TGSdebFOcwHsuQFpZ5gKba3KnEcTQ-523I/exec';

function sendToGoogleSheet(total, correct, incorrect, unattempted, pct, passed) {
  const sheetUrl = localStorage.getItem('crazycoding_google_sheet_url') || GOOGLE_SHEET_WEBAPP_URL;
  if (!sheetUrl) return; // Silent if URL not configured yet

  const compactReview = (state.questions || []).map((q, i) => ({
    qNo: i + 1,
    q: q.q,
    o: Array.isArray(q.options) ? q.options.slice() : [],
    c: q.correct,
    u: state.userAnswers[i] !== undefined ? state.userAnswers[i] : null,
    e: q.explanation || ''
  }));
  const payloadReview = JSON.stringify(compactReview).length <= 45000 ? compactReview : undefined;

  const subjMeta = getSelectedSubjectMeta();
  const payload = {
    timestamp: new Date().toLocaleString('en-IN'),
    quid: state.studentQuid,
    name: state.studentName,
    section: state.studentSection,
    phone: state.studentPhone,
    semester: subjMeta.semester,
    subjectCode: subjMeta.subjectCode,
    subjectTitle: subjMeta.subjectTitle,
    unitLabel: subjMeta.unitLabel,
    subject: subjMeta.shortLabel,
    subjectFull: subjMeta.fullLabel,
    total: total,
    correct: correct,
    incorrect: incorrect,
    unattempted: unattempted,
    percent: pct,
    status: passed ? 'PASSED' : 'FAILED',
    timeTaken: formatTime(state.timeTakenSec),
    tabSwitches: state.tabSwitchCount || 0,
    autoLockedByTabSwitch: (state.tabSwitchCount || 0) >= MAX_LOCKDOWN_VIOLATIONS,
    xp: state.xp || 0,
    detailedReview: payloadReview
  };

  try {
    fetch(sheetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => console.log('Sheet sync note:', err));
  } catch(e) {}
}

/* ════════════════════════════════════════════════════════════
   17.  RETRY
════════════════════════════════════════════════════════════ */
function retryQuiz() {
  clearTimeout(_autoNextTimer);
  if (dom.donutFill) dom.donutFill.setAttribute('stroke-dasharray', '0 314.16');
  showScreen('details');
}

/* ════════════════════════════════════════════════════════════
   18.  KEYBOARD SHORTCUTS (quiz screen only)
════════════════════════════════════════════════════════════ */
function handleKeydown(e) {
  if (!document.getElementById('screen-quiz').classList.contains('active')) return;
  const k = (e.key || '').toLowerCase();
  if (state.isQuizActive) {
    if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && ['c', 'x', 'u', 's', 'p'].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(k))) {
      e.preventDefault();
      showCheatingToast('🔒 Copy & DevTools shortcuts are disabled during the quiz!');
      return;
    }
  }
  switch (e.key) {
    case 'ArrowLeft':  e.preventDefault(); goTo(state.currentIndex - 1); break;
    case 'ArrowRight': e.preventDefault(); goTo(state.currentIndex + 1); break;
    case '1': case 'a': case 'A': selectOption(0); break;
    case '2': case 'b': case 'B': selectOption(1); break;
    case '3': case 'c': case 'C': selectOption(2); break;
    case '4': case 'd': case 'D': selectOption(3); break;
    case 'm': case 'M': toggleMark(); break;
  }
}

/* ════════════════════════════════════════════════════════════
   19.  EVENT WIRING
════════════════════════════════════════════════════════════ */
function wireEvents() {
  if (dom.themeToggle) dom.themeToggle.addEventListener('click', toggleTheme);
  if (dom.btnToggleSound) dom.btnToggleSound.addEventListener('click', toggleSoundMode);
  if (dom.btnToggleAutoNext) dom.btnToggleAutoNext.addEventListener('click', toggleAutoNextMode);
  if (dom.btnSetupAutoNext) dom.btnSetupAutoNext.addEventListener('click', toggleAutoNextMode);
  if (dom.btnInlineAutoNext) dom.btnInlineAutoNext.addEventListener('click', toggleAutoNextMode);

  // Mobile horizontal swipe between questions (ignore scrolling inside code cards)
  if (dom.questionPanel) {
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeIgnored = false;
    dom.questionPanel.addEventListener('touchstart', e => {
      if (e.target && e.target.closest && e.target.closest('.code-snippet-box')) {
        swipeIgnored = true;
        return;
      }
      swipeIgnored = false;
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    dom.questionPanel.addEventListener('touchend', e => {
      if (swipeIgnored || !state.isQuizActive) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goTo(state.currentIndex + 1);
        else goTo(state.currentIndex - 1);
      }
    }, { passive: true });
  }

  dom.detailsForm.addEventListener('submit', handleDetailsSubmit);
  const btnStartDirect = document.getElementById('btnStartQuizDirect');
  if (btnStartDirect) {
    btnStartDirect.addEventListener('click', handleDetailsSubmit);
  }

  // Live input formatting for Indian Phone (only allow digits up to 10)
  if (dom.studentPhone) {
    dom.studentPhone.addEventListener('input', e => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
    });
  }
  if (dom.studentName) {
    dom.studentName.addEventListener('input', updateLiveSessionTerminal);
  }
  if (dom.quizMetaName) {
    dom.quizMetaName.style.cursor = 'pointer';
    dom.quizMetaName.title = 'Tap for a Hype Boost!';
    dom.quizMetaName.addEventListener('click', () => {
      if (!state.isQuizActive) return;
      unlockQuizAudio();
      playQuizSfx('select', 5);
      cycleNameHypeTitle(true);
      showFunnyMemePopup('streak', 50);
    });
  }
  if (dom.studentSection) {
    dom.studentSection.addEventListener('change', updateLiveSessionTerminal);
  }
  if (dom.studentSemester) {
    dom.studentSemester.addEventListener('change', () => {
      const sv = dom.studentSemester.value;
      if (dom.studentTrack) {
        const tv = dom.studentTrack.value;
        if (sv === '11') {
          dom.studentTrack.value = 'UP';
        } else if ((sv === '10' || sv === '12') && tv !== 'ALL' && tv !== 'CBSE' && tv !== 'UP') {
          dom.studentTrack.value = 'ALL';
        } else if (sv !== 'ALL' && sv !== '10' && sv !== '11' && sv !== '12' && (tv === 'CBSE' || tv === 'UP')) {
          dom.studentTrack.value = 'ALL';
        }
      }
      syncSemQuickStrip();
      populateSubjectDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentTrack) {
    dom.studentTrack.addEventListener('change', () => {
      const tv = dom.studentTrack.value;
      if (dom.studentSemester) {
        const sv = dom.studentSemester.value;
        if ((tv === 'CBSE' || tv === 'UP') && sv !== 'ALL' && sv !== '10' && sv !== '11' && sv !== '12') {
          dom.studentSemester.value = 'ALL';
          syncSemQuickStrip();
        } else if (tv === 'CBSE' && sv === '11') {
          dom.studentSemester.value = 'ALL';
          syncSemQuickStrip();
        } else if (tv !== 'ALL' && tv !== 'CBSE' && tv !== 'UP' && (sv === '10' || sv === '11' || sv === '12')) {
          dom.studentSemester.value = 'ALL';
          syncSemQuickStrip();
        }
      }
      populateSubjectDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentSubject) {
    dom.studentSubject.addEventListener('change', () => {
      if (dom.studentSubject.value && dom.subjectError) dom.subjectError.textContent = '';
      populateUnitDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentUnit) {
    dom.studentUnit.addEventListener('change', () => {
      if (dom.studentUnit.value && dom.unitError) dom.unitError.textContent = '';
      updateUnitPreview();
      updateLiveSessionTerminal();
    });
  }

  const semStrip = document.getElementById('semQuickStrip');
  if (semStrip) {
    semStrip.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.sem-chip') : null;
      if (!btn || !dom.studentSemester) return;
      const sv = btn.getAttribute('data-sem') || 'ALL';
      dom.studentSemester.value = sv;
      if (dom.studentTrack) {
        const tv = dom.studentTrack.value;
        if (sv === '11') {
          dom.studentTrack.value = 'UP';
        } else if ((sv === '10' || sv === '12') && tv !== 'ALL' && tv !== 'CBSE' && tv !== 'UP') {
          dom.studentTrack.value = 'ALL';
        } else if (sv !== 'ALL' && sv !== '10' && sv !== '11' && sv !== '12' && (tv === 'CBSE' || tv === 'UP')) {
          dom.studentTrack.value = 'ALL';
        }
      }
      syncSemQuickStrip();
      populateSubjectDropdown();
      updateLiveSessionTerminal();
      playQuizSfx('nav');
    });
  }

  const vibeStrip = document.getElementById('vibeModeStrip');
  if (vibeStrip) {
    vibeStrip.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.vibe-chip') : null;
      if (!btn) return;
      applyVibeMode(btn.getAttribute('data-vibe'), true);
      playQuizSfx('select', 2);
    });
  }

  dom.btnPrev.addEventListener('click', () => goTo(state.currentIndex - 1));
  dom.btnNext.addEventListener('click', () => {
    if (state.currentIndex === state.questions.length - 1) showSubmitModal();
    else goTo(state.currentIndex + 1);
  });
  dom.btnMark.addEventListener('click', toggleMark);
  dom.btnSubmit.addEventListener('click', showSubmitModal);

  dom.btnModalCancel.addEventListener('click', hideSubmitModal);
  dom.btnModalConfirm.addEventListener('click', () => submitQuiz(false));
  dom.submitModal.addEventListener('click', e => { if (e.target === dom.submitModal) hideSubmitModal(); });

  if (dom.btnPrint) dom.btnPrint.addEventListener('click', printResult);
  if (dom.btnDownloadCSV) {
    dom.btnDownloadCSV.addEventListener('click', downloadCSV);
  }
  if (dom.btnDownload) dom.btnDownload.addEventListener('click', downloadResult);
  if (dom.btnDownloadJSON) {
    dom.btnDownloadJSON.addEventListener('click', downloadJSONResult);
  }
  if (dom.btnViewMyAllResults) {
    dom.btnViewMyAllResults.addEventListener('click', () => openStudentResultsModal(true));
  }
  if (dom.btnRetry) dom.btnRetry.addEventListener('click', retryQuiz);

  // ─────────────────────────────────────────
  // Student All Results & Print Lookup Modal
  // ─────────────────────────────────────────
  if (dom.btnOpenStudentResults) {
    dom.btnOpenStudentResults.addEventListener('click', () => openStudentResultsModal(true));
  }
  if (dom.btnCloseStudentResultsModal) {
    dom.btnCloseStudentResultsModal.addEventListener('click', closeStudentResultsModal);
  }
  if (dom.btnCloseStudentResultsBottom) {
    dom.btnCloseStudentResultsBottom.addEventListener('click', closeStudentResultsModal);
  }
  if (dom.studentResultsModal) {
    dom.studentResultsModal.addEventListener('click', e => {
      if (e.target === dom.studentResultsModal) closeStudentResultsModal();
    });
  }
  if (dom.myResultsPhoneInput) {
    dom.myResultsPhoneInput.addEventListener('input', e => {
      const digits = e.target.value.replace(/\D/g, '');
      e.target.value = digits.length > 10 ? digits.slice(-10) : digits;
    });
  }
  if (dom.studentResultsLookupForm) {
    dom.studentResultsLookupForm.addEventListener('submit', e => {
      e.preventDefault();
      fetchAndRenderStudentResults();
    });
  }
  if (dom.btnPrintMyAllResults) {
    dom.btnPrintMyAllResults.addEventListener('click', printStudentAllResults);
  }

  // ─────────────────────────────────────────
  // Admin Login & Navigation
  // ─────────────────────────────────────────
  if (dom.btnOpenAdminLogin) dom.btnOpenAdminLogin.addEventListener('click', openAdminLogin);
  if (dom.footerAdminBtn) dom.footerAdminBtn.addEventListener('click', openAdminLogin);
  if (dom.btnAdminLoginCancel) dom.btnAdminLoginCancel.addEventListener('click', closeAdminLogin);
  if (dom.adminLoginForm) dom.adminLoginForm.addEventListener('submit', handleAdminLoginSubmit);
  if (dom.adminLoginModal) {
    dom.adminLoginModal.addEventListener('click', (e) => {
      if (e.target === dom.adminLoginModal) closeAdminLogin();
    });
  }
  if (dom.btnAdminTogglePin && dom.adminLoginPinInput) {
    dom.btnAdminTogglePin.addEventListener('click', () => {
      const isPwd = dom.adminLoginPinInput.type === 'password';
      dom.adminLoginPinInput.type = isPwd ? 'text' : 'password';
      dom.btnAdminTogglePin.textContent = isPwd ? '🙈' : '👁️';
    });
  }

  // ─────────────────────────────────────────
  // Admin Dashboard Actions
  // ─────────────────────────────────────────
  if (dom.btnAdminGoStudent) dom.btnAdminGoStudent.addEventListener('click', () => showScreen('details'));
  if (dom.btnAdminRefreshServer) dom.btnAdminRefreshServer.addEventListener('click', () => syncSubmissionsFromServer(true));
  if (dom.btnAdminWaConnect) dom.btnAdminWaConnect.addEventListener('click', openAdminWaQrModal);
  const btnMainExamRem = document.getElementById('btnAdminMainExamReminder');
  if (btnMainExamRem) btnMainExamRem.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('main40'); }, 60);
  });
  const btnOpenReminders = document.getElementById('btnAdminOpenReminders');
  if (btnOpenReminders) btnOpenReminders.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('mcq'); }, 40);
  });
  const btnLowScore = document.getElementById('btnAdminLowScoreAlert');
  if (btnLowScore) btnLowScore.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('guidance'); }, 40);
  });
  const btnTopTen = document.getElementById('btnAdminTopTenAlert');
  if (btnTopTen) btnTopTen.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('top10'); }, 40);
  });
  const btnTabLock = document.getElementById('btnAdminTabLockAlert');
  if (btnTabLock) btnTabLock.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('tablock'); }, 40);
  });
  const btnQuickCr = document.getElementById('btnAdminQuickCrReport');
  if (btnQuickCr) btnQuickCr.addEventListener('click', () => {
    openAdminReminderModal();
    setTimeout(() => { if (typeof window.filterReminderHubTab === 'function') window.filterReminderHubTab('cr'); }, 40);
  });
  const btnCloseRemTop = document.getElementById('btnCloseAdminReminderModal');
  const btnCloseRemBot = document.getElementById('btnCloseAdminReminderBottom');
  const remModalEl = document.getElementById('adminReminderModal');
  if (btnCloseRemTop) btnCloseRemTop.addEventListener('click', closeAdminReminderModal);
  if (btnCloseRemBot) btnCloseRemBot.addEventListener('click', closeAdminReminderModal);
  if (remModalEl) remModalEl.addEventListener('click', e => { if (e.target === remModalEl) closeAdminReminderModal(); });
  const remProvSel = document.getElementById('remSmsProvider');
  if (remProvSel) remProvSel.addEventListener('change', syncReminderProviderFields);
  const btnRemSave = document.getElementById('btnRemSaveConfig');
  if (btnRemSave) btnRemSave.addEventListener('click', saveAdminReminderConfig);
  const btnRemTest = document.getElementById('btnRemSendTest');
  if (btnRemTest) btnRemTest.addEventListener('click', () => triggerAdminReminderRun(true));
  const btnRemRun = document.getElementById('btnRemRunNow');
  if (btnRemRun) btnRemRun.addEventListener('click', () => triggerAdminReminderRun(false, false));
  const btnRemRunAll = document.getElementById('btnRemRunNowAll');
  if (btnRemRunAll) btnRemRunAll.addEventListener('click', () => triggerAdminReminderRun(false, true));
  if (dom.btnCloseAdminWaQrModal) dom.btnCloseAdminWaQrModal.addEventListener('click', closeAdminWaQrModal);
  if (dom.btnCloseAdminWaQrBottom) dom.btnCloseAdminWaQrBottom.addEventListener('click', closeAdminWaQrModal);
  if (dom.adminWaQrModal) {
    dom.adminWaQrModal.addEventListener('click', e => {
      if (e.target === dom.adminWaQrModal) closeAdminWaQrModal();
    });
  }
  if (dom.btnAdminWaLogout) dom.btnAdminWaLogout.addEventListener('click', disconnectAdminWaBridge);
  if (dom.btnAdminSaveWaBridgeUrl) {
    dom.btnAdminSaveWaBridgeUrl.addEventListener('click', () => {
      const val = dom.adminWaBridgeUrlInput ? dom.adminWaBridgeUrlInput.value.trim() : '';
      saveCustomWaBridgeUrl(val);
      openAdminWaQrModal();
    });
  }
  if (dom.btnAdminResetWaBridgeUrl) {
    dom.btnAdminResetWaBridgeUrl.addEventListener('click', () => {
      saveCustomWaBridgeUrl('');
      if (dom.adminWaBridgeUrlInput) dom.adminWaBridgeUrlInput.value = '';
      openAdminWaQrModal();
    });
  }
  if (dom.btnCloseAdminDetailModal) dom.btnCloseAdminDetailModal.addEventListener('click', closeAdminDetailModal);
  if (dom.btnCloseAdminDetailModalBottom) dom.btnCloseAdminDetailModalBottom.addEventListener('click', closeAdminDetailModal);
  if (dom.adminStudentDetailModal) {
    dom.adminStudentDetailModal.addEventListener('click', e => {
      if (e.target === dom.adminStudentDetailModal) closeAdminDetailModal();
    });
  }
  if (dom.adminDetailFilters) {
    dom.adminDetailFilters.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.detail-filter-chip') : null;
      if (!btn || !_activeAdminInspectRecord) return;
      dom.adminDetailFilters.querySelectorAll('.detail-filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminDetailQuestions(_activeAdminInspectRecord, btn.getAttribute('data-filter') || 'all');
    });
  }
  if (dom.btnAdminDetailCsv) {
    dom.btnAdminDetailCsv.addEventListener('click', () => {
      if (_activeAdminInspectRecord) exportStudentDetailCSV(_activeAdminInspectRecord);
    });
  }
  if (dom.btnAdminDetailPrint) {
    dom.btnAdminDetailPrint.addEventListener('click', printAdminDetailPaper);
  }
  if (dom.btnAdminDetailWhatsApp) {
    dom.btnAdminDetailWhatsApp.addEventListener('click', () => {
      if (_activeAdminInspectRecord) sendAdminResultWhatsApp(_activeAdminInspectRecord.id, _activeAdminInspectRecord);
    });
  }
  if (dom.btnAdminDetailPdf) {
    dom.btnAdminDetailPdf.addEventListener('click', () => {
      if (_activeAdminInspectRecord) downloadStudentResultPdf(_activeAdminInspectRecord.id, _activeAdminInspectRecord);
    });
  }
  if (dom.btnAdminLogout) dom.btnAdminLogout.addEventListener('click', logoutAdmin);
  if (dom.btnCrEditProfile) dom.btnCrEditProfile.addEventListener('click', openCrProfileModal);
  if (dom.btnCloseCrProfileModal) dom.btnCloseCrProfileModal.addEventListener('click', closeCrProfileModal);
  if (dom.btnCloseCrProfileBottom) dom.btnCloseCrProfileBottom.addEventListener('click', closeCrProfileModal);
  if (dom.crProfileModal) {
    dom.crProfileModal.addEventListener('click', e => {
      if (e.target === dom.crProfileModal) closeCrProfileModal();
    });
  }
  if (dom.crProfilePhotoFileInput) dom.crProfilePhotoFileInput.addEventListener('change', handleCrPhotoUpload);
  if (dom.btnCrRemovePhoto) {
    dom.btnCrRemovePhoto.addEventListener('click', () => {
      _pendingCrPhotoDataUrl = '';
      if (dom.crProfilePreviewImg) dom.crProfilePreviewImg.src = 'profile.png';
      if (dom.crProfilePhotoFileInput) dom.crProfilePhotoFileInput.value = '';
    });
  }
  if (dom.crProfileForm) dom.crProfileForm.addEventListener('submit', handleCrProfileSave);
  if (dom.btnAdminChangePin) dom.btnAdminChangePin.addEventListener('click', changeAdminPin);
  if (dom.btnAdminExportCSV) dom.btnAdminExportCSV.addEventListener('click', exportAdminCSV);
  if (dom.btnAdminExportJSON) dom.btnAdminExportJSON.addEventListener('click', exportAdminJSON);
  if (dom.btnAdminViewJSON) dom.btnAdminViewJSON.addEventListener('click', openAdminJsonViewer);
  if (dom.btnAdminPrintSheet) dom.btnAdminPrintSheet.addEventListener('click', () => window.print());
  if (dom.btnAdminAddDemo) dom.btnAdminAddDemo.addEventListener('click', addAdminDemoStudent);
  if (dom.btnAdminEmptyAddDemo) dom.btnAdminEmptyAddDemo.addEventListener('click', addAdminDemoStudent);
  if (dom.btnAdminClearAll) dom.btnAdminClearAll.addEventListener('click', clearAllAdminRecords);

  if (dom.btnAdminImportJSON && dom.adminJsonFileInput) {
    dom.btnAdminImportJSON.addEventListener('click', () => dom.adminJsonFileInput.click());
    dom.adminJsonFileInput.addEventListener('change', importAdminJSON);
  }

  if (dom.adminSearchInput) dom.adminSearchInput.addEventListener('input', renderAdminDashboard);
  if (dom.adminSectionFilter) dom.adminSectionFilter.addEventListener('change', renderAdminDashboard);
  if (dom.adminClassBoardFilter) dom.adminClassBoardFilter.addEventListener('change', renderAdminDashboard);
  if (dom.adminStatusFilter) dom.adminStatusFilter.addEventListener('change', renderAdminDashboard);
  if (dom.adminSortBy) dom.adminSortBy.addEventListener('change', renderAdminDashboard);
  if (dom.btnAdminOpenSectionSender) {
    dom.btnAdminOpenSectionSender.addEventListener('click', () => {
      setAdminViewMode('section-sender');
      if (dom.adminSectionSenderPanel && typeof dom.adminSectionSenderPanel.scrollIntoView === 'function') {
        dom.adminSectionSenderPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
  if (dom.btnAdminTabSectionSender) {
    dom.btnAdminTabSectionSender.addEventListener('click', () => setAdminViewMode('section-sender'));
  }
  if (dom.btnAdminTabPendingTracker) {
    dom.btnAdminTabPendingTracker.addEventListener('click', () => setAdminViewMode('pending-tracker'));
  }
  if (dom.btnAdminTabSubmissions) {
    dom.btnAdminTabSubmissions.addEventListener('click', () => setAdminViewMode('submissions'));
  }
  if (dom.adminPendingStatusFilter) {
    dom.adminPendingStatusFilter.addEventListener('change', renderAdminPendingTracker);
  }
  if (dom.adminPendingSearch) {
    dom.adminPendingSearch.addEventListener('input', renderAdminPendingTracker);
  }
  if (dom.adminSectionSenderSearch) {
    dom.adminSectionSenderSearch.addEventListener('input', renderAdminSectionSender);
  }
  if (dom.adminSectionSenderSubjectFilter) {
    dom.adminSectionSenderSubjectFilter.addEventListener('change', renderAdminSectionSender);
  }

  // ─────────────────────────────────────────
  // Admin JSON Viewer Modal
  // ─────────────────────────────────────────
  if (dom.btnCloseAdminJsonModal && dom.adminJsonModal) {
    dom.btnCloseAdminJsonModal.addEventListener('click', () => dom.adminJsonModal.classList.remove('active', 'open'));
    dom.adminJsonModal.addEventListener('click', (e) => {
      if (e.target === dom.adminJsonModal) dom.adminJsonModal.classList.remove('active', 'open');
    });
  }
  if (dom.btnAdminCopyJson) {
    dom.btnAdminCopyJson.addEventListener('click', () => {
      if (dom.adminRawJsonBox) {
        navigator.clipboard.writeText(dom.adminRawJsonBox.textContent).then(() => {
          dom.btnAdminCopyJson.textContent = '✅ Copied!';
          setTimeout(() => { dom.btnAdminCopyJson.textContent = '📋 Copy JSON'; }, 2000);
        });
      }
    });
  }
  if (dom.btnAdminDownloadJsonFile) {
    dom.btnAdminDownloadJsonFile.addEventListener('click', exportAdminJSON);
  }

  // ─────────────────────────────────────────
  // Resume Quiz Banner Actions
  // ─────────────────────────────────────────
  if (dom.btnResumeQuiz) dom.btnResumeQuiz.addEventListener('click', resumeActiveQuizSession);
  if (dom.btnDiscardQuiz) dom.btnDiscardQuiz.addEventListener('click', clearActiveQuizSession);

  // ─────────────────────────────────────────
  // Anti-Cheating & Strict Exam Fullscreen Lockdown
  // ─────────────────────────────────────────
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.addEventListener('click', toggleFullscreen);
  if (dom.btnReenterFullscreen) dom.btnReenterFullscreen.addEventListener('click', enterExamLockFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (!state.isQuizActive) return;
    if (!document.fullscreenElement) {
      handleExamLockViolation('Fullscreen exited');
    } else {
      if (dom.examLockOverlay) dom.examLockOverlay.classList.add('hidden');
      if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '🔒 Screen Locked';
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.isQuizActive) {
      acquireExamWakeLock();
    }
    if (document.hidden) handleTabSwitch();
  });
  window.addEventListener('blur', handleTabSwitch);
  window.addEventListener('popstate', () => {
    if (!state.isQuizActive) return;
    lockHistoryForExam();
    showCheatingToast('🔒 Back navigation is locked until you submit the quiz!');
    if (typeof document.documentElement.requestFullscreen === 'function' && !document.fullscreenElement) {
      showExamLockOverlay('🔒 Back gesture blocked! Stay in Fullscreen until you submit the quiz.');
    }
  });
  window.addEventListener('beforeunload', e => {
    if (state.isQuizActive) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
  window.addEventListener('resize', () => {
    if (!state.isQuizActive || Date.now() < _examEnterGraceUntil) return;
    if (typeof window.screen !== 'undefined' && window.screen.availWidth && window.innerWidth) {
      const splitWidth = window.innerWidth < window.screen.availWidth * 0.72;
      const splitHeight = window.innerHeight < window.screen.availHeight * 0.68;
      if (splitWidth || splitHeight) {
        handleExamLockViolation('Split-screen / window resize detected');
      }
    }
  });
  document.addEventListener('contextmenu', e => {
    if (state.isQuizActive) {
      e.preventDefault();
      showCheatingToast('🔒 Right-click is disabled while the quiz is active!');
    }
  });
  ['copy', 'cut', 'dragstart', 'selectstart'].forEach(evtName => {
    document.addEventListener(evtName, e => {
      if (state.isQuizActive) {
        e.preventDefault();
        if (evtName === 'copy' || evtName === 'cut') {
          showCheatingToast('🔒 Copying quiz text is disabled until submission!');
        }
      }
    });
  });

  // ─────────────────────────────────────────
  // Official Certificate Modal Actions
  // ─────────────────────────────────────────
  if (dom.btnDownloadCert) dom.btnDownloadCert.addEventListener('click', openCertificateModal);
  if (dom.btnCloseCertModal) dom.btnCloseCertModal.addEventListener('click', closeCertificateModal);
  if (dom.btnCloseCertModalBottom) dom.btnCloseCertModalBottom.addEventListener('click', closeCertificateModal);
  if (dom.btnPrintCert) dom.btnPrintCert.addEventListener('click', printCertificate);
  if (dom.certificateModal) {
    dom.certificateModal.addEventListener('click', (e) => {
      if (e.target === dom.certificateModal) closeCertificateModal();
    });
  }

  // ─────────────────────────────────────────
  // Admin Cloud Sync Modal
  // ─────────────────────────────────────────
  if (dom.btnAdminOpenSyncModal && dom.adminSyncModal) {
    dom.btnAdminOpenSyncModal.addEventListener('click', () => {
      if (dom.adminGoogleSheetUrlInput) {
        dom.adminGoogleSheetUrlInput.value = localStorage.getItem('crazycoding_google_sheet_url') || '';
      }
      dom.adminSyncModal.classList.add('active', 'open');
    });
    if (dom.btnCloseAdminSyncModal) {
      dom.btnCloseAdminSyncModal.addEventListener('click', () => dom.adminSyncModal.classList.remove('active', 'open'));
    }
    dom.adminSyncModal.addEventListener('click', (e) => {
      if (e.target === dom.adminSyncModal) dom.adminSyncModal.classList.remove('active', 'open');
    });
    if (dom.btnAdminSaveSheetUrl && dom.adminGoogleSheetUrlInput) {
      dom.btnAdminSaveSheetUrl.addEventListener('click', () => {
        const url = dom.adminGoogleSheetUrlInput.value.trim();
        localStorage.setItem('crazycoding_google_sheet_url', url);
        alert('✅ Google Sheets Web App URL successfully save ho gaya hai!');
        dom.adminSyncModal.classList.remove('active', 'open');
      });
    }
  }

  // ─────────────────────────────────────────
  // Admin GitHub Sync Modal & Actions
  // ─────────────────────────────────────────
  if (dom.btnAdminOpenGitHubModal) dom.btnAdminOpenGitHubModal.addEventListener('click', openGitHubModal);
  if (dom.btnCloseAdminGitHubModal) dom.btnCloseAdminGitHubModal.addEventListener('click', closeGitHubModal);
  if (dom.btnCloseAdminGitHubModalBottom) dom.btnCloseAdminGitHubModalBottom.addEventListener('click', closeGitHubModal);
  if (dom.adminGitHubModal) {
    dom.adminGitHubModal.addEventListener('click', (e) => {
      if (e.target === dom.adminGitHubModal) closeGitHubModal();
    });
  }
  if (dom.btnAdminTriggerGitPush) dom.btnAdminTriggerGitPush.addEventListener('click', triggerServerGitPush);
  if (dom.btnAdminSaveGitHubToken && dom.adminGitHubTokenInput) {
    dom.btnAdminSaveGitHubToken.addEventListener('click', () => {
      const token = dom.adminGitHubTokenInput.value.trim();
      localStorage.setItem(GITHUB_TOKEN_KEY, token);
      alert('✅ GitHub Personal Access Token successfully save ho gaya hai!');
    });
  }
  if (dom.btnAdminApiPushGitHub) dom.btnAdminApiPushGitHub.addEventListener('click', triggerGitHubApiPush);

  document.addEventListener('keydown', handleKeydown);
}

/* ════════════════════════════════════════════════════════════
   19B. GITHUB REPOSITORY LIVE SYNC LOGIC
════════════════════════════════════════════════════════════ */
const GITHUB_REPO = 'ankushkumar9548/CrazyCoding-Quiz';
const GITHUB_TOKEN_KEY = 'crazycoding_github_token';

function openGitHubModal() {
  if (dom.adminGitHubTokenInput) {
    dom.adminGitHubTokenInput.value = localStorage.getItem(GITHUB_TOKEN_KEY) || '';
  }
  if (dom.adminGitPushStatus) dom.adminGitPushStatus.style.display = 'none';
  if (dom.adminGitHubApiStatus) dom.adminGitHubApiStatus.style.display = 'none';
  if (dom.adminGitHubModal) dom.adminGitHubModal.classList.add('active', 'open');
}

function closeGitHubModal() {
  if (dom.adminGitHubModal) dom.adminGitHubModal.classList.remove('active', 'open');
}

// Method 1: Local server git push
async function triggerServerGitPush() {
  if (!requireSuperAdmin()) return;
  if (!dom.btnAdminTriggerGitPush) return;
  dom.btnAdminTriggerGitPush.disabled = true;
  dom.btnAdminTriggerGitPush.textContent = '⏳ Pushing to GitHub...';
  if (dom.adminGitPushStatus) {
    dom.adminGitPushStatus.style.display = 'block';
    dom.adminGitPushStatus.style.background = '#fef3c7';
    dom.adminGitPushStatus.style.color = '#b45309';
    dom.adminGitPushStatus.textContent = 'Git commit & push in progress...';
  }

  try {
    const res = await fetch(`${getLocalApiBase()}/api/git-push`, { method: 'POST' });
    const data = await res.json();
    if (data.status === 'success') {
      dom.adminGitPushStatus.style.background = '#ecfdf5';
      dom.adminGitPushStatus.style.color = '#065f46';
      dom.adminGitPushStatus.textContent = data.message || '✅ Successfully pushed to GitHub!';
    } else {
      dom.adminGitPushStatus.style.background = '#fee2e2';
      dom.adminGitPushStatus.style.color = '#b91c1c';
      dom.adminGitPushStatus.textContent = data.message || '⚠️ Server push completed with note.';
    }
  } catch (err) {
    dom.adminGitPushStatus.style.background = '#fee2e2';
    dom.adminGitPushStatus.style.color = '#b91c1c';
    dom.adminGitPushStatus.textContent = '❌ Server not reachable. Please start server via start_server.bat or use GitHub API token method below.';
  } finally {
    dom.btnAdminTriggerGitPush.disabled = false;
    dom.btnAdminTriggerGitPush.textContent = '🚀 Push to GitHub Now';
  }
}

// Method 2: GitHub REST API direct push
async function triggerGitHubApiPush() {
  if (!requireSuperAdmin()) return;
  const token = (dom.adminGitHubTokenInput ? dom.adminGitHubTokenInput.value.trim() : '') || localStorage.getItem(GITHUB_TOKEN_KEY);
  if (!token) {
    alert('Please enter your GitHub Personal Access Token to sync via API.');
    return;
  }
  if (!dom.btnAdminApiPushGitHub) return;
  dom.btnAdminApiPushGitHub.disabled = true;
  dom.btnAdminApiPushGitHub.textContent = '⏳ Syncing via GitHub API...';
  if (dom.adminGitHubApiStatus) {
    dom.adminGitHubApiStatus.style.display = 'block';
    dom.adminGitHubApiStatus.style.background = '#fef3c7';
    dom.adminGitHubApiStatus.style.color = '#b45309';
    dom.adminGitHubApiStatus.textContent = 'Fetching current file SHA from GitHub...';
  }

  try {
    const submissions = getStoredSubmissions();
    const contentStr = JSON.stringify(submissions, null, 2);
    const contentBase64 = btoa(unescape(encodeURIComponent(contentStr)));

    // 1. Fetch current file SHA
    let sha = '';
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/students_database.json`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
    }

    // 2. Put file to update
    const putPayload = {
      message: `data: Sync ${submissions.length} student submissions from Quiz Portal [skip ci]`,
      content: contentBase64,
      branch: 'main'
    };
    if (sha) putPayload.sha = sha;

    const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/students_database.json`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(putPayload)
    });

    if (putRes.ok) {
      dom.adminGitHubApiStatus.style.background = '#ecfdf5';
      dom.adminGitHubApiStatus.style.color = '#065f46';
      dom.adminGitHubApiStatus.textContent = `✅ Successfully saved ${submissions.length} student submissions to GitHub repository!`;
    } else {
      const errData = await putRes.json().catch(() => ({}));
      dom.adminGitHubApiStatus.style.background = '#fee2e2';
      dom.adminGitHubApiStatus.style.color = '#b91c1c';
      dom.adminGitHubApiStatus.textContent = `❌ GitHub API Error: ${errData.message || 'Token unauthorized or repo error.'}`;
    }
  } catch (err) {
    dom.adminGitHubApiStatus.style.background = '#fee2e2';
    dom.adminGitHubApiStatus.style.color = '#b91c1c';
    dom.adminGitHubApiStatus.textContent = `❌ Network Error: ${err.message}`;
  } finally {
    dom.btnAdminApiPushGitHub.disabled = false;
    dom.btnAdminApiPushGitHub.textContent = '☁️ Sync to GitHub via API';
  }
}

/* ════════════════════════════════════════════════════════════
   20.  ON-PAGE PROFESSOR ADMIN DASHBOARD LOGIC
════════════════════════════════════════════════════════════ */
const ADMIN_PIN_KEY = 'crazycoding_admin_pin_v2';
const ADMIN_AUTH_KEY = 'crazycoding_admin_auth';
const ADMIN_ROLE_KEY = 'crazycoding_admin_role_v1';
const ADMIN_CR_ID_KEY = 'crazycoding_admin_cr_id_v1';
const ADMIN_CR_NAME_KEY = 'crazycoding_admin_cr_name_v1';
const ADMIN_CR_SECTION_KEY = 'crazycoding_admin_cr_section_v1';
const CR_ADMINS_KEY = 'crazycoding_cr_admins_v2';
const DEFAULT_ADMIN_PIN = 'Ankush@123';
const DEFAULT_CR_ADMINS = [
  { id: 'cr1', name: 'Hariom Kumar', section: 'I', roleLabel: 'Student • CR Admin (Section I)', pin: 'CR1@123', photo: '' },
  { id: 'cr2', name: 'Mr. Aryan Katariya', section: 'J', roleLabel: 'Student • CR Admin (Section J)', pin: 'CR2@123', photo: '' },
  { id: 'cr3', name: 'Sudhanshu Chauhan', section: 'L', roleLabel: 'Student • CR Admin (Section L)', pin: 'CR3@123', photo: '' }
];
let _pendingCrPhotoDataUrl = null;

function getAdminPin() {
  return localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_ADMIN_PIN;
}

function getCrAdmins() {
  try {
    const raw = localStorage.getItem(CR_ADMINS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 3) {
        return parsed.map((c, idx) => ({
          id: c.id || DEFAULT_CR_ADMINS[idx].id,
          name: String(c.name || DEFAULT_CR_ADMINS[idx].name).trim(),
          section: String(c.section || DEFAULT_CR_ADMINS[idx].section).trim().toUpperCase(),
          roleLabel: String(c.roleLabel || DEFAULT_CR_ADMINS[idx].roleLabel).trim(),
          pin: String(c.pin || DEFAULT_CR_ADMINS[idx].pin).trim(),
          photo: String(c.photo || '').trim()
        }));
      }
    }
  } catch (e) {}
  return DEFAULT_CR_ADMINS.map(c => Object.assign({}, c));
}

function getActiveCrRecord() {
  if (!isAdminAuthenticated() || getAdminRole() !== 'cr') return null;
  const crId = sessionStorage.getItem(ADMIN_CR_ID_KEY) || '';
  const crSec = getAdminAllowedSection();
  const list = getCrAdmins();
  return list.find(c => (crId && c.id === crId) || c.section === crSec) || null;
}

function openCrProfileModal() {
  if (!isAdminAuthenticated() || getAdminRole() !== 'cr') {
    alert('ℹ️ Yeh option CR Admin ke apna Name aur Photo edit karne ke liye hai.');
    return;
  }
  const cr = getActiveCrRecord();
  if (!cr) return;
  _pendingCrPhotoDataUrl = cr.photo || '';
  if (dom.crProfileNameInput) dom.crProfileNameInput.value = cr.name || '';
  if (dom.crProfilePreviewImg) dom.crProfilePreviewImg.src = cr.photo || 'profile.png';
  if (dom.crProfilePhotoFileInput) dom.crProfilePhotoFileInput.value = '';
  if (dom.crProfileMetaNote) {
    dom.crProfileMetaNote.textContent = `🔒 Assigned Section: Section ${cr.section} (Read-Only Attempt & Pending Tracker)`;
  }
  if (dom.crProfileModal) dom.crProfileModal.classList.add('active', 'open');
}

function closeCrProfileModal() {
  if (dom.crProfileModal) dom.crProfileModal.classList.remove('active', 'open');
}

function handleCrPhotoUpload(e) {
  const file = e && e.target && e.target.files ? e.target.files[0] : null;
  if (!file || typeof FileReader === 'undefined') return;
  const reader = new FileReader();
  reader.onload = ev => {
    const rawDataUrl = String((ev && ev.target && ev.target.result) || '');
    if (!rawDataUrl) return;
    if (typeof Image !== 'function' || typeof document === 'undefined' || !document.createElement) {
      _pendingCrPhotoDataUrl = rawDataUrl;
      if (dom.crProfilePreviewImg) dom.crProfilePreviewImg.src = rawDataUrl;
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 240;
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.width || maxDim) * scale));
        canvas.height = Math.max(1, Math.round((img.height || maxDim) * scale));
        const ctx2d = canvas.getContext && canvas.getContext('2d');
        if (ctx2d) {
          ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          _pendingCrPhotoDataUrl = compressed || rawDataUrl;
        } else {
          _pendingCrPhotoDataUrl = rawDataUrl;
        }
      } catch (err) {
        _pendingCrPhotoDataUrl = rawDataUrl;
      }
      if (dom.crProfilePreviewImg) dom.crProfilePreviewImg.src = _pendingCrPhotoDataUrl || 'profile.png';
    };
    img.onerror = () => {
      _pendingCrPhotoDataUrl = rawDataUrl;
      if (dom.crProfilePreviewImg) dom.crProfilePreviewImg.src = rawDataUrl;
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function handleCrProfileSave(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!isAdminAuthenticated() || getAdminRole() !== 'cr') return;
  const cr = getActiveCrRecord();
  if (!cr) return;
  const newName = dom.crProfileNameInput ? dom.crProfileNameInput.value.trim() : '';
  if (!newName) {
    alert('⚠️ Please apna Name enter karein!');
    return;
  }
  const list = getCrAdmins();
  const idx = list.findIndex(c => c.id === cr.id);
  if (idx === -1) return;
  list[idx].name = newName;
  if (_pendingCrPhotoDataUrl !== null) {
    list[idx].photo = _pendingCrPhotoDataUrl;
  }
  try {
    localStorage.setItem(CR_ADMINS_KEY, JSON.stringify(list));
  } catch (err) {
    alert('⚠️ Photo file size bahut bada hai! Chhoti image select karein.');
    return;
  }
  sessionStorage.setItem(ADMIN_CR_NAME_KEY, newName);
  closeCrProfileModal();
  applyAdminRoleUi();
}

function getAdminRole() {
  const role = sessionStorage.getItem(ADMIN_ROLE_KEY);
  return role === 'cr' ? 'cr' : 'super';
}

function getAdminAllowedSection() {
  if (!isAdminAuthenticated() || getAdminRole() !== 'cr') return 'ALL';
  const sec = String(sessionStorage.getItem(ADMIN_CR_SECTION_KEY) || '').trim().toUpperCase();
  return sec || 'I';
}

function isSuperAdmin() {
  return isAdminAuthenticated() && getAdminRole() === 'super';
}

function requireSuperAdmin() {
  if (isSuperAdmin()) return true;
  alert('🔒 Yeh option sirf Super Admin (Prof. Ankush) ke liye allowed hai. CR Admin sirf apni Section ke attempted aur pending quizzes dekh sakte hain.');
  return false;
}

function applyAdminRoleUi() {
  const isCr = isAdminAuthenticated() && !isSuperAdmin();
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    if (isCr) document.body.classList.add('admin-role-cr');
    else document.body.classList.remove('admin-role-cr');
  }
  const activeCr = isCr ? getActiveCrRecord() : null;
  const crName = (activeCr && activeCr.name) || sessionStorage.getItem(ADMIN_CR_NAME_KEY) || 'CR Admin';
  const crSection = (activeCr && activeCr.section) || getAdminAllowedSection();
  const crPhoto = (activeCr && activeCr.photo) ? activeCr.photo : '';
  if (dom.adminSidebarAvatarImg) {
    dom.adminSidebarAvatarImg.src = isCr ? (crPhoto || 'profile.png') : 'profile.png';
    dom.adminSidebarAvatarImg.alt = isCr ? crName : 'Mr. Ankush';
  }
  if (dom.adminRoleBadge) {
    if (isCr) {
      dom.adminRoleBadge.textContent = `👁️ Sec ${crSection} • CR Admin`;
      dom.adminRoleBadge.classList.add('cr-badge');
    } else {
      dom.adminRoleBadge.textContent = '🔒 Super Admin';
      dom.adminRoleBadge.classList.remove('cr-badge');
    }
  }
  if (dom.adminSidebarSubInfo) {
    dom.adminSidebarSubInfo.innerHTML = isCr
      ? `<strong>${escapeHtml(crName)}</strong><br>Student • CR Admin (Section ${escapeHtml(crSection)} Only)`
      : '<strong>Mr. Ankush</strong> (Asst. Prof., CSE)<br>📞 +91 9568326772';
  }
  if (dom.adminSectionFilter) {
    if (isCr) {
      dom.adminSectionFilter.value = crSection;
      dom.adminSectionFilter.disabled = true;
    } else {
      dom.adminSectionFilter.disabled = false;
    }
  }
  if (dom.adminPendingTrackerSub) {
    dom.adminPendingTrackerSub.textContent = isCr
      ? `Section ${crSection} ke har student ki completed aur unit-wise pending quizzes list (Read-Only).`
      : 'Har student ki subject-wise completed aur pending units list (no duplicate student names).';
  }
  if (dom.adminSearchInput) {
    dom.adminSearchInput.placeholder = isCr
      ? `🔍 Search Section ${crSection} Student Name or QUID...`
      : '🔍 Search by Student Name, QUID, or Phone...';
  }
  if (isCr) {
    if (dom.adminStatusFilter) dom.adminStatusFilter.value = 'ALL';
    if (dom.adminSortBy && (dom.adminSortBy.value === 'scoreHigh' || dom.adminSortBy.value === 'scoreLow')) {
      dom.adminSortBy.value = 'newest';
    }
    if (typeof _adminViewMode !== 'undefined' && _adminViewMode === 'section-sender') {
      setAdminViewMode('submissions');
    }
  }
}

function isAdminAuthenticated() {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

function openAdminLogin() {
  if (isAdminAuthenticated()) {
    applyAdminRoleUi();
    showScreen('admin');
    renderAdminDashboard();
    ensureSectionRosterLoaded();
    syncSubmissionsFromServer();
    return;
  }
  if (dom.adminLoginModal) {
    dom.adminLoginModal.classList.add('active', 'open');
    if (dom.adminLoginPinInput) {
      dom.adminLoginPinInput.value = '';
      dom.adminLoginPinInput.focus();
    }
    if (dom.adminLoginErrorMsg) dom.adminLoginErrorMsg.textContent = '';
  }
}

function closeAdminLogin() {
  if (dom.adminLoginModal) dom.adminLoginModal.classList.remove('active', 'open');
}

function handleAdminLoginSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const entered = dom.adminLoginPinInput ? dom.adminLoginPinInput.value.trim() : '';
  const superPin = getAdminPin();
  const crMatch = getCrAdmins().find(c => c.pin && entered === c.pin);
  if (entered === superPin) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    sessionStorage.setItem(ADMIN_ROLE_KEY, 'super');
    sessionStorage.removeItem(ADMIN_CR_ID_KEY);
    sessionStorage.removeItem(ADMIN_CR_NAME_KEY);
    sessionStorage.removeItem(ADMIN_CR_SECTION_KEY);
    if (dom.adminSectionFilter) {
      dom.adminSectionFilter.disabled = false;
      dom.adminSectionFilter.value = 'ALL';
    }
    closeAdminLogin();
    applyAdminRoleUi();
    showScreen('admin');
    renderAdminDashboard();
    syncSubmissionsFromServer();
  } else if (crMatch) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    sessionStorage.setItem(ADMIN_ROLE_KEY, 'cr');
    sessionStorage.setItem(ADMIN_CR_ID_KEY, crMatch.id);
    sessionStorage.setItem(ADMIN_CR_NAME_KEY, crMatch.name);
    sessionStorage.setItem(ADMIN_CR_SECTION_KEY, crMatch.section);
    closeAdminLogin();
    applyAdminRoleUi();
    showScreen('admin');
    renderAdminDashboard();
    syncSubmissionsFromServer();
  } else {
    if (dom.adminLoginErrorMsg) dom.adminLoginErrorMsg.textContent = '❌ Incorrect Password! Access Denied.';
    if (dom.adminLoginPinInput) {
      dom.adminLoginPinInput.value = '';
      dom.adminLoginPinInput.focus();
    }
  }
}

function logoutAdmin() {
  sessionStorage.removeItem(ADMIN_AUTH_KEY);
  sessionStorage.removeItem(ADMIN_ROLE_KEY);
  sessionStorage.removeItem(ADMIN_CR_ID_KEY);
  sessionStorage.removeItem(ADMIN_CR_NAME_KEY);
  sessionStorage.removeItem(ADMIN_CR_SECTION_KEY);
  try { sessionStorage.removeItem('crazycoding_admin_screen_active_v1'); } catch (e) {}
  if (dom.adminSectionFilter) {
    dom.adminSectionFilter.disabled = false;
    dom.adminSectionFilter.value = 'ALL';
  }
  if (typeof closeCrProfileModal === 'function') closeCrProfileModal();
  if (typeof closeAdminDetailModal === 'function') closeAdminDetailModal();
  if (typeof closeAdminWaQrModal === 'function') closeAdminWaQrModal();
  if (typeof document !== 'undefined' && document.body && document.body.classList) {
    document.body.classList.remove('admin-role-cr');
  }
  showScreen('details');
}

function changeAdminPin() {
  if (!requireSuperAdmin()) return;
  const crList = getCrAdmins();
  const crInfo = crList.map((c, i) => `${i + 1}. ${c.name} (Sec ${c.section}): ${c.pin}`).join('\n');
  const choice = prompt(
    `🔐 Super Admin & 3 CR Admin Passwords Manager:\n` +
    `• Super Admin: (Current Saved)\n` +
    `${crInfo}\n\n` +
    `Change karne ke liye number type karein:\n` +
    `0 = Super Admin Password change karein\n` +
    `1 = ${crList[0].name} (Sec ${crList[0].section}) Password change karein\n` +
    `2 = ${crList[1].name} (Sec ${crList[1].section}) Password change karein\n` +
    `3 = ${crList[2].name} (Sec ${crList[2].section}) Password change karein`,
    '0'
  );
  if (choice === null) return;
  const pick = choice.trim();
  if (pick === '0') {
    const current = prompt('Current Super Admin Password enter karein:');
    if (current === null) return;
    if (current !== getAdminPin()) {
      alert('❌ Current Password galat hai!');
      return;
    }
    const newPin = prompt('Naya Super Admin Password enter karein (min 4 characters):');
    if (!newPin || newPin.trim().length < 4) {
      alert('❌ Password kam se kam 4 characters ka hona chahiye!');
      return;
    }
    localStorage.setItem(ADMIN_PIN_KEY, newPin.trim());
    alert('✅ Super Admin Password update ho gaya!');
  } else if (pick === '1' || pick === '2' || pick === '3') {
    const idx = Number(pick) - 1;
    const newCrPin = prompt(`Naya Password enter karein for ${crList[idx].name} — Sec ${crList[idx].section} (min 4 characters):`, crList[idx].pin);
    if (!newCrPin || newCrPin.trim().length < 4) {
      alert('❌ Password kam se kam 4 characters ka hona chahiye!');
      return;
    }
    const cleanPin = newCrPin.trim();
    if (cleanPin === getAdminPin()) {
      alert('❌ CR Password aur Super Admin Password same nahi ho sakte!');
      return;
    }
    crList[idx].pin = cleanPin;
    localStorage.setItem(CR_ADMINS_KEY, JSON.stringify(crList));
    alert(`✅ ${crList[idx].name} (Sec ${crList[idx].section}) ka Password update ho gaya: ${cleanPin}`);
  } else {
    alert('ℹ️ Koi password change nahi kiya gaya.');
  }
}

function getStoredSubmissions() {
  try {
    return JSON.parse(localStorage.getItem('crazycoding_quiz_submissions') || '[]');
  } catch(e) {
    return [];
  }
}

function saveStoredSubmissions(list) {
  localStorage.setItem('crazycoding_quiz_submissions', JSON.stringify(list));
  renderAdminDashboard();
}

function normalizeCloudRecord(row, fallbackIdx = 0) {
  if (!row || typeof row !== 'object') return null;
  const rawPct = String(row.percent !== undefined ? row.percent : (row.pct !== undefined ? row.pct : '0')).replace('%', '').trim();
  const numScore = Number(row.score !== undefined ? row.score : row.correct) || 0;
  const numTotal = Number(row.total) || QUIZ_QUESTION_LIMIT;
  let pctVal = parseFloat(rawPct);
  if (Number.isNaN(pctVal)) pctVal = numTotal > 0 ? Math.round((numScore / numTotal) * 100) : 0;
  let expandedDetail = row.detailedReview;
  if (typeof expandedDetail === 'string') {
    try { expandedDetail = JSON.parse(expandedDetail); } catch (e) { expandedDetail = undefined; }
  }
  if (Array.isArray(expandedDetail)) {
    expandedDetail = expandedDetail.map((item, qi) => ({
      qNo: item.qNo || qi + 1,
      q: item.q || '',
      options: Array.isArray(item.options) ? item.options : (Array.isArray(item.o) ? item.o : []),
      correct: item.correct !== undefined ? item.correct : item.c,
      userAns: item.userAns !== undefined ? item.userAns : (item.u !== undefined ? item.u : null),
      explanation: item.explanation !== undefined ? item.explanation : (item.e || '')
    }));
  } else {
    expandedDetail = undefined;
  }

  const rawSubj = String(row.subject || row.subjectFull || '').trim();
  const codeMatch = rawSubj.match(/\b([A-Z]{2,4}\d{4,6})\b/i);
  const resolvedCode = String(row.subjectCode || (codeMatch ? codeMatch[1].toUpperCase() : '')).trim();
  const catalogSubj = resolvedCode && typeof getSubjectByCode === 'function' ? getSubjectByCode(resolvedCode) : null;
  const resolvedTitle = String(row.subjectTitle || (catalogSubj ? catalogSubj.title : '')).trim();
  const resolvedSem = row.semester || (catalogSubj ? catalogSubj.semester : '');
  let displaySubj = rawSubj;
  if (resolvedCode && resolvedTitle && displaySubj && !displaySubj.toLowerCase().includes(resolvedTitle.toLowerCase())) {
    const unitPart = displaySubj.replace(new RegExp('^' + resolvedCode + '\\s*[•\\-—]*\\s*', 'i'), '').trim();
    displaySubj = unitPart ? `${resolvedCode} — ${resolvedTitle} • ${unitPart}` : `${resolvedCode} — ${resolvedTitle}`;
  }

  return Object.assign({}, row, {
    id: row.id || (Date.parse(row.timestamp) || (1700000000000 + fallbackIdx)),
    quid: String(row.quid !== undefined && row.quid !== null ? row.quid : 'N/A').trim(),
    name: String(row.name || 'Student').trim(),
    section: String(row.section || 'I').trim(),
    phone: String(row.phone || '').trim(),
    semester: resolvedSem,
    subjectCode: resolvedCode,
    subjectTitle: resolvedTitle,
    subject: displaySubj,
    subjectFull: String(row.subjectFull || displaySubj).trim(),
    score: numScore,
    total: numTotal,
    percent: Math.round(pctVal),
    status: String(row.status || (Math.round(pctVal) >= 40 ? 'PASSED' : 'FAILED')).trim(),
    timeTaken: String(row.timeTaken || '\u2014').trim(),
    tabSwitches: Number(row.tabSwitches) || 0,
    xp: Number(row.xp) || 0,
    detailedReview: expandedDetail
  });
}

async function fetchGoogleSheetRecords() {
  const sheetUrl = (typeof localStorage !== 'undefined' ? localStorage.getItem('crazycoding_google_sheet_url') : '') || GOOGLE_SHEET_WEBAPP_URL;
  if (!sheetUrl || typeof fetch !== 'function') return { records: [], legacyGetOnly: false };
  try {
    const res = await fetch(sheetUrl);
    if (!res || !res.ok) return { records: [], legacyGetOnly: false };
    const text = await res.text();
    const trimmed = (text || '').trim();
    if (!trimmed || trimmed[0] !== '[' && trimmed[0] !== '{') {
      return { records: [], legacyGetOnly: /backend is running/i.test(trimmed) };
    }
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return {
        records: parsed.map((r, i) => normalizeCloudRecord(r, i)).filter(Boolean),
        legacyGetOnly: false
      };
    }
    return { records: [], legacyGetOnly: false };
  } catch (e) {
    return { records: [], legacyGetOnly: false };
  }
}

function isSyntheticFallbackId(id) {
  const n = Number(id);
  return !Number.isFinite(n) || n <= 0 || (n >= 1700000000000 && n < 1700000100000);
}

function normalizeTimeKey(t) {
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

const DELETED_RECORDS_KEY = 'crazycoding_deleted_records_v1';

function loadLocalDeletedStore() {
  try {
    const p = JSON.parse(localStorage.getItem(DELETED_RECORDS_KEY) || '{}');
    return {
      ids: Array.isArray(p.ids) ? p.ids.map(String) : [],
      sigs: Array.isArray(p.sigs) ? p.sigs.map(String) : []
    };
  } catch (e) {
    return { ids: [], sigs: [] };
  }
}

function saveLocalDeletedStore(store) {
  const clean = {
    ids: Array.from(new Set((store.ids || []).map(String))),
    sigs: Array.from(new Set((store.sigs || []).filter(Boolean).map(String)))
  };
  try { localStorage.setItem(DELETED_RECORDS_KEY, JSON.stringify(clean)); } catch (e) {}
  return clean;
}

function makeClientDeleteSig(rec) {
  if (!rec || typeof rec !== 'object') return '';
  const q = String(rec.quid || '').trim().toLowerCase();
  const n = String(rec.name || '').trim().toLowerCase();
  const sj = String(rec.subject || rec.subjectFull || '').toLowerCase().replace(/[\u2013\u2014\u2022\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const sc = Number(rec.score !== undefined ? rec.score : rec.correct) || 0;
  const tot = Number(rec.total) || 0;
  const tm = normalizeTimeKey(rec.timeTaken || '');
  return `${q}|${n}|${sj}|${sc}|${tot}|${tm}`;
}

function isRecordDeletedLocal(rec, delStore) {
  if (!rec || !delStore) return false;
  if (rec.id !== undefined && rec.id !== null && !isSyntheticFallbackId(rec.id) && delStore.ids.includes(String(rec.id))) return true;
  const sig = makeClientDeleteSig(rec);
  if (sig && delStore.sigs.includes(sig)) return true;
  return false;
}

function mergeSubmissionLists(lists) {
  const delStore = loadLocalDeletedStore();
  const merged = [];
  const normSubjKey = s => String(s || '').toLowerCase().replace(/[\u2013\u2014\u2022\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const findDuplicateIndex = item => {
    const itemId = item.id ? Number(item.id) : 0;
    const itemQuid = String(item.quid || '').trim().toLowerCase();
    const itemName = String(item.name || '').trim().toLowerCase();
    const itemSubj = normSubjKey(item.subject);
    const itemTime = normalizeTimeKey(item.timeTaken);
    const itemScore = Number(item.score);
    const itemTotal = Number(item.total) || 0;
    return merged.findIndex(existing => {
      if (itemId && existing.id && Number(existing.id) === itemId && item.source !== 'google_sheet' && existing.source !== 'google_sheet') {
        return true;
      }
      const exTime = normalizeTimeKey(existing.timeTaken);
      const exTotal = Number(existing.total) || 0;
      const sameIdentity =
        String(existing.quid || '').trim().toLowerCase() === itemQuid &&
        String(existing.name || '').trim().toLowerCase() === itemName;
      if (!sameIdentity) return false;
      const sameScore = Number(existing.score) === itemScore && (!itemTotal || !exTotal || exTotal === itemTotal);
      const sameSubj = normSubjKey(existing.subject) === itemSubj;
      const sameTime = (!itemTime || !exTime || exTime === itemTime);
      return sameScore && sameSubj && sameTime;
    });
  };

  lists.forEach(list => {
    (list || []).forEach((raw, idx) => {
      const item = normalizeCloudRecord(raw, idx);
      if (!item || isRecordDeletedLocal(item, delStore)) return;
      const dupIdx = findDuplicateIndex(item);
      if (dupIdx === -1) {
        merged.push(item);
      } else if (Array.isArray(item.detailedReview) && !Array.isArray(merged[dupIdx].detailedReview)) {
        merged[dupIdx] = Object.assign({}, merged[dupIdx], item);
      }
    });
  });

  merged.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
  return merged;
}

let _serverPublicBaseUrl = '';

async function refreshServerPublicBaseUrl() {
  if (typeof window === 'undefined' || !window.location || window.location.protocol === 'file:' || isStaticHostedSite() || typeof fetch !== 'function') return;
  try {
    const res = await fetch('/api/server-info');
    if (res && res.ok) {
      const info = await res.json();
      if (info && info.publicBaseUrl) _serverPublicBaseUrl = info.publicBaseUrl;
    }
  } catch (e) {}
}

async function syncSubmissionsFromServer(showFeedback = false) {
  try {
    const srvPromise = typeof fetch === 'function'
      ? fetch(getSubmissionsFetchUrl()).then(r => (r && r.ok ? r.json() : [])).catch(() => [])
      : Promise.resolve([]);
    const delPromise = (typeof fetch === 'function' && !isStaticHostedSite())
      ? fetch(`${getLocalApiBase()}/api/deleted-records`, { cache: 'no-store' }).then(r => (r && r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null);
    const [srvRes, sheetRes, delRes] = await Promise.allSettled([
      srvPromise,
      fetchGoogleSheetRecords(),
      delPromise,
      refreshServerPublicBaseUrl()
    ]);
    if (delRes && delRes.status === 'fulfilled' && delRes.value) {
      const localDel = loadLocalDeletedStore();
      saveLocalDeletedStore({
        ids: localDel.ids.concat(Array.isArray(delRes.value.ids) ? delRes.value.ids : []),
        sigs: localDel.sigs.concat(Array.isArray(delRes.value.sigs) ? delRes.value.sigs : [])
      });
    }
    const serverList = srvRes.status === 'fulfilled' && Array.isArray(srvRes.value) ? srvRes.value : [];
    const sheetInfo = sheetRes.status === 'fulfilled' && sheetRes.value ? sheetRes.value : { records: [], legacyGetOnly: false };
    const sheetList = Array.isArray(sheetInfo.records) ? sheetInfo.records : [];
    const localList = getStoredSubmissions();
    const combined = mergeSubmissionLists([localList, serverList, sheetList]);
    const delStoreNow = loadLocalDeletedStore();
    const delRemovedLocal = localList.some(r => isRecordDeletedLocal(r, delStoreNow));

    if (delRemovedLocal || (combined.length > 0 && (combined.length !== localList.length || sheetList.length > 0 || serverList.some(it => Array.isArray(it.detailedReview))))) {
      saveStoredSubmissions(combined);
    } else {
      renderAdminDashboard();
    }
    refreshAdminWaStatus();
    if (showFeedback) {
      renderAdminDashboard();
      const sheetNote = sheetInfo.legacyGetOnly
        ? '\n⚠️ Google Sheet read API abhi enabled nahi hai (sirf local/server rows sync hui).'
        : (sheetList.length > 0 ? `\n🌐 Google Sheet se ${sheetList.length} records synced!` : '');
      alert(`✅ Live sync complete! Total ${getStoredSubmissions().length} submissions dashboard mein loaded hain.${sheetNote}`);
    }
  } catch (e) {
    if (showFeedback) alert('⚠️ Server sync unavailable (using local browser records).');
  }
}

const _waInFlightKeys = new Set();

function getWaStudentDedupKeys(record, normalizedPhone) {
  const keys = [];
  const phone = normalizedPhone || (typeof normalizeWhatsAppDigits === 'function' && record ? normalizeWhatsAppDigits(record.phone) : '');
  if (phone) keys.push(`phone:${phone}`);
  const normQuid = String((record && record.quid) || '').trim().toLowerCase();
  if (normQuid && normQuid !== 'n/a' && normQuid !== 'unknown' && normQuid !== 'result') {
    keys.push(`quid:${normQuid}`);
  }
  return keys;
}

let _adminViewMode = 'submissions';
let _activeSenderSectionFilter = 'ALL';
const _senderStudentCache = new Map();

function setAdminViewMode(mode) {
  if (mode === 'section-sender' && !isSuperAdmin()) {
    mode = 'submissions';
  }
  if (mode === 'section-sender') _adminViewMode = 'section-sender';
  else if (mode === 'pending-tracker') _adminViewMode = 'pending-tracker';
  else _adminViewMode = 'submissions';

  const isSender = _adminViewMode === 'section-sender';
  const isPending = _adminViewMode === 'pending-tracker';
  const isSub = _adminViewMode === 'submissions';

  if (dom.btnAdminTabSubmissions) {
    dom.btnAdminTabSubmissions.classList.toggle('active', isSub);
    dom.btnAdminTabSubmissions.setAttribute('aria-selected', isSub ? 'true' : 'false');
  }
  if (dom.btnAdminTabPendingTracker) {
    dom.btnAdminTabPendingTracker.classList.toggle('active', isPending);
    dom.btnAdminTabPendingTracker.setAttribute('aria-selected', isPending ? 'true' : 'false');
  }
  if (dom.btnAdminTabSectionSender) {
    dom.btnAdminTabSectionSender.classList.toggle('active', isSender);
    dom.btnAdminTabSectionSender.setAttribute('aria-selected', isSender ? 'true' : 'false');
  }
  if (dom.adminSectionSenderPanel) {
    dom.adminSectionSenderPanel.style.display = isSender ? 'block' : 'none';
  }
  if (dom.adminPendingTrackerPanel) {
    dom.adminPendingTrackerPanel.style.display = isPending ? 'block' : 'none';
  }
  if (dom.adminAllSubmissionsWrap) {
    dom.adminAllSubmissionsWrap.style.display = isSub ? 'block' : 'none';
  }
  if (isSender) {
    renderAdminSectionSender();
  } else if (isPending) {
    renderAdminPendingTracker();
  }
}

function getScopedAdminSubmissions() {
  const all = getStoredSubmissions();
  const allowedSec = getAdminAllowedSection();
  if (allowedSec && allowedSec !== 'ALL') {
    return all.filter(item => String(item.section || '').trim().toUpperCase() === allowedSec);
  }
  return all;
}

let _sectionRosterCache = null;
let _sectionRosterLoadStarted = false;

async function ensureSectionRosterLoaded() {
  if (_sectionRosterCache || _sectionRosterLoadStarted || typeof fetch !== 'function') return;
  _sectionRosterLoadStarted = true;
  const urls = isStaticHostedSite() ? ['./section_roster.json'] : ['/api/roster', './section_roster.json'];
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res && res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          _sectionRosterCache = data;
          renderAdminPendingTracker();
          return;
        }
      }
    } catch (e) {}
  }
  _sectionRosterLoadStarted = false;
}

function normRosterName(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function renderAdminPendingTracker() {
  ensureSectionRosterLoaded();
  const scoped = getScopedAdminSubmissions();
  const { sections, uniqueStudents } = getUniqueStudentsGroupedBySection(scoped);

  // Merge section roster (if loaded) so non-attempted students appear clearly under Pending
  const rosterSections = (_sectionRosterCache && typeof _sectionRosterCache === 'object') ? _sectionRosterCache : {};
  const crSecFilter = (typeof getActiveCrSection === 'function') ? getActiveCrSection() : '';
  const allSectionSet = new Set(Object.keys(sections));
  Object.keys(rosterSections).forEach(sec => {
    const cleanSec = String(sec || '').trim().toUpperCase();
    if (!cleanSec) return;
    if (crSecFilter && crSecFilter !== 'ALL' && crSecFilter !== cleanSec) return;
    allSectionSet.add(cleanSec);
  });

  const mergedSections = {};
  let totalPendingCount = 0;

  Array.from(allSectionSet).sort().forEach(sec => {
    const subStudents = (sections[sec] || []).slice();
    const rosterList = Array.isArray(rosterSections[sec]) ? rosterSections[sec] : [];
    const usedKeys = new Set();
    const combined = [];

    // Pre-compute pending summaries for submitted students
    subStudents.forEach(st => {
      const subjSummaries = computePendingUnitsForStudent(st.records);
      st.pendingSummaries = subjSummaries;
      st.hasPendingUnits = subjSummaries.some(ps => ps.pendingUnits.length > 0);
      st.notStarted = false;
    });

    // Helper: key unique per submitted student group
    const getStKey = (st, i) => `${st.quid || ''}|${st.name || ''}|${i}`;
    const qidMap = new Map();
    subStudents.forEach((st, i) => {
      const k = String(st.quid || '').trim().toLowerCase();
      if (k) {
        if (!qidMap.has(k)) qidMap.set(k, []);
        qidMap.get(k).push({ st, key: getStKey(st, i) });
      }
    });

    // First pass: match roster students by exact QID
    const unmatchedRoster = [];
    rosterList.forEach(r => {
      const rQid = String(r.qid || '').trim();
      const qHits = qidMap.get(rQid.toLowerCase()) || [];
      const hit = qHits.find(h => !usedKeys.has(h.key));
      if (hit) {
        usedKeys.add(hit.key);
        combined.push(Object.assign({}, hit.st, {
          name: r.name || hit.st.name,
          quid: rQid,
          phone: hit.st.phone || r.phone || '',
          flagged: r.flagged || '',
          matchNote: ''
        }));
      } else {
        unmatchedRoster.push(r);
      }
    });

    // Second pass: match remaining roster students by exact normalized name (catches placeholder QIDs like QUID-101)
    unmatchedRoster.forEach(r => {
      const rName = normRosterName(r.name);
      const rQid = String(r.qid || '').trim();
      let foundIdx = -1;
      for (let i = 0; i < subStudents.length; i++) {
        const key = getStKey(subStudents[i], i);
        if (usedKeys.has(key)) continue;
        if (rName && normRosterName(subStudents[i].name) === rName) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx >= 0) {
        const hit = subStudents[foundIdx];
        usedKeys.add(getStKey(hit, foundIdx));
        combined.push(Object.assign({}, hit, {
          name: r.name || hit.name,
          quid: rQid,
          phone: hit.phone || r.phone || '',
          flagged: r.flagged || '',
          matchNote: hit.quid && String(hit.quid).trim() !== rQid ? `Submitted QID: ${hit.quid}` : ''
        }));
      } else {
        combined.push({
          name: r.name || 'Student',
          quid: rQid,
          phone: r.phone || '',
          section: sec,
          records: [],
          pendingSummaries: [],
          hasPendingUnits: true,
          notStarted: true,
          flagged: r.flagged || '',
          matchNote: ''
        });
      }
    });

    // Append any extra submitted students not matched to the roster (e.g. typo QIDs or sections without a roster yet)
    subStudents.forEach((st, i) => {
      if (!usedKeys.has(getStKey(st, i))) {
        combined.push(Object.assign({}, st, {
          flagged: '',
          matchNote: rosterList.length ? 'Not in roster (check QID/typo)' : ''
        }));
      }
    });

    combined.forEach(st => {
      if (st.notStarted || st.hasPendingUnits) totalPendingCount++;
    });
    mergedSections[sec] = combined;
  });

  if (dom.adminTabPendingCount) dom.adminTabPendingCount.textContent = totalPendingCount;

  if (!dom.adminPendingTrackerBody) return;
  const statusFilter = dom.adminPendingStatusFilter ? dom.adminPendingStatusFilter.value : 'ALL';
  const q = dom.adminPendingSearch ? dom.adminPendingSearch.value.trim().toLowerCase() : '';
  const sectionKeys = Object.keys(mergedSections).sort();

  const groupsHtml = [];
  sectionKeys.forEach(sec => {
    const secAll = mergedSections[sec] || [];
    const givenCnt = secAll.filter(st => !st.notStarted).length;
    const notStartedCnt = secAll.filter(st => st.notStarted).length;

    const filtered = secAll.filter(st => {
      const isPending = !!(st.notStarted || st.hasPendingUnits);
      if (statusFilter === 'PENDING' && !isPending) return false;
      if (statusFilter === 'DONE' && isPending) return false;
      if (!q) return true;
      return (st.name || '').toLowerCase().includes(q)
        || String(st.quid || '').toLowerCase().includes(q)
        || (st.matchNote || '').toLowerCase().includes(q)
        || (st.records || []).some(r => String(r.subject || r.subjectFull || '').toLowerCase().includes(q));
    });
    if (!filtered.length) return;

    const rowsHtml = filtered.map((st, idx) => {
      const flagHtml = st.flagged === 'red'
        ? ' <span style="display:inline-block; font-size:0.7rem; font-weight:800; padding:1px 6px; border-radius:999px; background:#fee2e2; color:#b91c1c; margin-left:4px;">🚩 Red Flag</span>'
        : '';
      const noteHtml = st.matchNote
        ? `<div style="font-size:0.72rem; color:#b45309; font-weight:600;">⚠️ ${escapeHtml(st.matchNote)}</div>`
        : '';
      let subjHtml = '';
      if (st.notStarted) {
        subjHtml = '<span style="color:#dc2626; font-weight:700; font-size:0.8rem;">🔴 Not Started / Exam Pending (0 attempts)</span>';
      } else {
        const summaries = st.pendingSummaries || [];
        subjHtml = summaries.map(ps => {
          const doneText = ps.completedUnits.length ? ps.completedUnits.map(u => u.roman).join(', ') : 'None';
          const pendText = ps.pendingUnits.length ? ps.pendingUnits.map(u => `${u.roman}`).join(', ') : 'All 5 Done';
          return `
            <div style="margin-bottom:4px; font-size:0.78rem; line-height:1.4;">
              <strong>${escapeHtml(ps.subjectCode)} — ${escapeHtml(ps.subjectTitle)}:</strong>
              <span style="color:#047857; font-weight:700;">✅ ${escapeHtml(doneText)}</span> |
              <span style="color:${ps.pendingUnits.length ? '#b45309' : '#047857'}; font-weight:700;">${ps.pendingUnits.length ? '⏳ Pending: ' + escapeHtml(pendText) : '✅ All 5 Units Done'}</span>
            </div>
          `;
        }).join('') || '<span style="color:#047857; font-weight:700; font-size:0.8rem;">✅ Submitted</span>';
      }

      const phoneHtml = st.phone
        ? `<span style="color:#047857; font-weight:700; font-size:0.78rem; white-space:nowrap;">📱 ${escapeHtml(st.phone)}</span>`
        : `<span style="color:var(--clr-text-muted); font-size:0.76rem; font-style:italic;">Not added yet</span>`;

      return `
        <tr>
          <td style="text-align:center; font-weight:700; color:var(--clr-text-muted);">${idx + 1}</td>
          <td><strong>${escapeHtml(st.name)}</strong>${flagHtml}${noteHtml}${st.nickname ? `<div class="admin-nickname-badge">${escapeHtml(st.avatar || '\u{1f60e}')} ${escapeHtml(st.nickname)}</div>` : ''}</td>
          <td><span class="quid-tag">${escapeHtml(st.quid || 'N/A')}</span></td>
          <td style="text-align:center;"><span class="section-tag sec-${escapeHtml(sec)}">Section ${escapeHtml(sec)}</span></td>
          <td>${phoneHtml}</td>
          <td>${subjHtml}</td>
        </tr>
      `;
    }).join('');

    const badgeText = notStartedCnt > 0
      ? `✅ ${givenCnt} Given • 🔴 ${notStartedCnt} Not Started`
      : `${filtered.length} ${filtered.length === 1 ? 'Student' : 'Students'}`;

    groupsHtml.push(`
      <div class="section-sender-group-card">
        <div class="section-sender-group-head">
          <span>📂 Section ${escapeHtml(sec)} — Unit-Wise Pending Status</span>
          <span class="section-sender-group-badge">${badgeText}</span>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-spreadsheet">
            <thead>
              <tr>
                <th style="width:45px; text-align:center;">#</th>
                <th>Student Name</th>
                <th>Quiz ID (QUID)</th>
                <th style="text-align:center;">Section</th>
                <th>Contact (WhatsApp)</th>
                <th>Completed &amp; Pending Units (Unit-Wise)</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `);
  });

  if (!groupsHtml.length) {
    dom.adminPendingTrackerBody.innerHTML = `<div style="text-align:center; padding:2rem; color:var(--clr-text-muted); font-weight:600;">Is section/filter mein koi student submission nahi mila.</div>`;
  } else {
    dom.adminPendingTrackerBody.innerHTML = groupsHtml.join('');
  }
}

function setAdminSenderSectionFilter(sec) {
  _activeSenderSectionFilter = sec || 'ALL';
  renderAdminSectionSender();
}
window.setAdminSenderSectionFilter = setAdminSenderSectionFilter;

window.sendSectionStudentResultPdf = function(studentKey) {
  const entry = _senderStudentCache.get(studentKey);
  if (!entry || !entry.latestRecord) {
    alert('\u{26a0}\u{fe0f} Student record nahi mila!');
    return;
  }
  return window.sendAdminResultPdfOnWhatsApp(entry.latestRecord.id, entry.latestRecord, entry.records);
};

function getUniqueStudentsGroupedBySection(submissions) {
  const ordered = [...submissions].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
  const studentMap = new Map();
  const quidIndex = new Map();
  const phoneNameIndex = new Map();

  ordered.forEach(row => {
    if (!row) return;
    const normQuid = String(row.quid || '').trim().toLowerCase();
    const validQuid = normQuid && normQuid !== 'n/a' && normQuid !== 'unknown';
    const normName = String(row.name || 'Student').trim().toLowerCase().replace(/\s+/g, ' ');
    const sec = String(row.section || 'Other').trim().toUpperCase() || 'Other';
    const phone10 = normalizeWhatsAppDigits(row.phone).slice(-10);

    let key = null;
    if (validQuid && quidIndex.has(normQuid)) {
      key = quidIndex.get(normQuid);
    } else if (phone10 && phoneNameIndex.has(`${phone10}|${normName}`)) {
      key = phoneNameIndex.get(`${phone10}|${normName}`);
    } else {
      if (validQuid) key = `quid:${normQuid}`;
      else if (phone10) key = `phone:${phone10}|${normName}`;
      else key = `name:${normName}|sec:${sec}`;
    }

    if (validQuid && !quidIndex.has(normQuid)) quidIndex.set(normQuid, key);
    if (phone10 && !phoneNameIndex.has(`${phone10}|${normName}`)) phoneNameIndex.set(`${phone10}|${normName}`, key);

    let entry = studentMap.get(key);
    if (!entry) {
      entry = {
        key,
        section: sec,
        name: String(row.name || 'Student').trim() || 'Student',
        quid: row.quid || 'N/A',
        phone: row.phone || '',
        avatar: row.avatar || '',
        nickname: row.nickname || '',
        latestRecord: row,
        records: []
      };
      studentMap.set(key, entry);
    }
    entry.records.push(row);
    // Keep highest id / latest metadata + valid phone/quid if latest lacked one
    if ((Number(row.id) || 0) >= (Number(entry.latestRecord.id) || 0)) {
      entry.latestRecord = row;
      entry.section = sec;
      entry.name = String(row.name || entry.name).trim() || entry.name;
      if (row.phone) entry.phone = row.phone;
      if (validQuid) entry.quid = row.quid;
    } else {
      if (!entry.phone && row.phone) entry.phone = row.phone;
      if ((!entry.quid || entry.quid === 'N/A') && validQuid) entry.quid = row.quid;
    }
  });

  const sections = {};
  const uniqueStudents = [];
  studentMap.forEach(entry => {
    let totalScore = 0;
    let totalMax = 0;
    entry.records.forEach(r => {
      totalScore += Number(r.score) || 0;
      totalMax += Number(r.total) || QUIZ_QUESTION_LIMIT;
    });
    entry.quizzesCount = entry.records.length;
    entry.totalScore = totalScore;
    entry.totalMax = totalMax;
    entry.overallPct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
    uniqueStudents.push(entry);
    if (!sections[entry.section]) sections[entry.section] = [];
    sections[entry.section].push(entry);
  });

  Object.keys(sections).forEach(sec => {
    sections[sec].sort((a, b) => a.name.localeCompare(b.name));
  });

  return { sections, totalUnique: uniqueStudents.length, uniqueStudents };
}

function renderAdminSectionSender() {
  const submissions = getStoredSubmissions();
  const { sections, totalUnique } = getUniqueStudentsGroupedBySection(submissions);

  if (dom.adminTabAllCount) dom.adminTabAllCount.textContent = submissions.length;
  if (dom.adminTabUniqueCount) dom.adminTabUniqueCount.textContent = totalUnique;

  _senderStudentCache.clear();
  Object.keys(sections).forEach(sec => {
    sections[sec].forEach(st => _senderStudentCache.set(st.key, st));
  });

  if (!dom.adminSectionSenderPills || !dom.adminSectionSenderGroups) return;

  const sectionKeys = Object.keys(sections).sort();
  if (_activeSenderSectionFilter !== 'ALL' && !sections[_activeSenderSectionFilter]) {
    _activeSenderSectionFilter = 'ALL';
  }

  if (dom.adminSectionSenderSubjectFilter) {
    const prevVal = dom.adminSectionSenderSubjectFilter.value || 'ALL';
    const subjSet = new Set();
    submissions.forEach(s => {
      const label = String(s.subject || s.subjectFull || '').trim();
      if (label) subjSet.add(label);
    });
    const subjList = [...subjSet].sort((a, b) => a.localeCompare(b));
    dom.adminSectionSenderSubjectFilter.innerHTML = '<option value="ALL">📚 All Subjects</option>' +
      subjList.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
    dom.adminSectionSenderSubjectFilter.value = subjSet.has(prevVal) ? prevVal : 'ALL';
  }
  const activeSubjectFilter = dom.adminSectionSenderSubjectFilter ? dom.adminSectionSenderSubjectFilter.value : 'ALL';

  let pillsHtml = `<button type="button" class="section-sender-pill ${_activeSenderSectionFilter === 'ALL' ? 'active' : ''}" onclick="setAdminSenderSectionFilter('ALL')">All Sections (${totalUnique})</button>`;
  sectionKeys.forEach(sec => {
    pillsHtml += `<button type="button" class="section-sender-pill ${_activeSenderSectionFilter === sec ? 'active' : ''}" onclick="setAdminSenderSectionFilter('${escapeHtml(sec)}')">Section ${escapeHtml(sec)} (${sections[sec].length})</button>`;
  });
  dom.adminSectionSenderPills.innerHTML = pillsHtml;

  const q = dom.adminSectionSenderSearch ? dom.adminSectionSenderSearch.value.trim().toLowerCase() : '';
  const visibleSectionKeys = _activeSenderSectionFilter === 'ALL' ? sectionKeys : sectionKeys.filter(s => s === _activeSenderSectionFilter);

  const groupsHtml = [];
  visibleSectionKeys.forEach(sec => {
    const filteredStudents = sections[sec].filter(st => {
      const matchesSubject = activeSubjectFilter === 'ALL' || st.records.some(r => String(r.subject || r.subjectFull || '').trim() === activeSubjectFilter);
      if (!matchesSubject) return false;
      if (!q) return true;
      return (st.name || '').toLowerCase().includes(q)
        || String(st.quid || '').toLowerCase().includes(q)
        || String(st.phone || '').toLowerCase().includes(q)
        || st.records.some(r => String(r.subject || r.subjectFull || '').toLowerCase().includes(q));
    });
    if (!filteredStudents.length) return;

    const rowsHtml = filteredStudents.map((st, idx) => {
      const waBtnLabel = '\u{1f4f2} Send PDF';
      const waBtnClass = 'btn-row-wa';
      const waBtnTitle = 'Combined Official PDF sidha student ke WhatsApp par send karein';
      const encodedKey = encodeURIComponent(st.key).replace(/'/g, '%27');
      const isPass = st.overallPct >= 40;
      const subjectChipsHtml = st.records.map(r => {
        const sLabel = String(r.subject || r.subjectFull || 'Quiz').trim();
        const sScore = `${r.score !== undefined ? r.score : 0}/${r.total || QUIZ_QUESTION_LIMIT}`;
        return `<span class="sender-subject-chip">📚 ${escapeHtml(sLabel)} <strong>(${sScore})</strong></span>`;
      }).join('');

      return `
        <tr>
          <td style="text-align:center; font-weight:700; color:var(--clr-text-muted);">${idx + 1}</td>
          <td><strong>${escapeHtml(st.name)}</strong>${st.nickname ? `<div class="admin-nickname-badge">${escapeHtml(st.avatar || '\u{1f60e}')} ${escapeHtml(st.nickname)}</div>` : ''}</td>
          <td><span class="quid-tag">${escapeHtml(st.quid || 'N/A')}</span></td>
          <td style="font-weight:600; color:var(--clr-success);">${escapeHtml(st.phone || '—')}</td>
          <td><div class="sender-subject-chips">${subjectChipsHtml}</div></td>
          <td><span style="font-weight:700; font-size:0.82rem;">${st.quizzesCount} ${st.quizzesCount === 1 ? 'Quiz' : 'Quizzes'}</span></td>
          <td style="font-weight:700; color:${isPass ? 'var(--clr-success)' : 'var(--clr-danger)'};">${st.totalScore} / ${st.totalMax} (${st.overallPct}%)</td>
          <td style="text-align:center;">
            <div class="admin-row-actions">
              <button type="button" class="btn-row-view" onclick="viewAdminRecord(${Number(st.latestRecord.id) || 0})">👁️ View</button>
              <button type="button" class="${waBtnClass}" title="${waBtnTitle}" onclick="sendSectionStudentResultPdf(decodeURIComponent('${encodedKey}'))">${waBtnLabel}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    groupsHtml.push(`
      <div class="section-sender-group-card">
        <div class="section-sender-group-head">
          <span>📂 Section ${escapeHtml(sec)}</span>
          <span class="section-sender-group-badge">${filteredStudents.length} Unique ${filteredStudents.length === 1 ? 'Student' : 'Students'}</span>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-spreadsheet">
            <thead>
              <tr>
                <th style="width:45px; text-align:center;">#</th>
                <th>Student Name (Unique)</th>
                <th>Quiz ID (QUID)</th>
                <th>WhatsApp Phone</th>
                <th>Subjects Attended</th>
                <th>Quizzes</th>
                <th>Combined Score</th>
                <th style="text-align:center;">Send Result PDF</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `);
  });

  if (!groupsHtml.length) {
    dom.adminSectionSenderGroups.innerHTML = `<div style="text-align:center; padding:2rem; color:var(--clr-text-muted); font-weight:600;">Koi matching student nahi mila.</div>`;
  } else {
    dom.adminSectionSenderGroups.innerHTML = groupsHtml.join('');
  }
}

function updateAdminDetailWaButton(record) {
  if (!dom.btnAdminDetailWhatsApp || !record) return;
  dom.btnAdminDetailWhatsApp.textContent = '\u{1f4c4}\u{1f4f2} Send PDF on WhatsApp';
  dom.btnAdminDetailWhatsApp.title = 'Generate Official PDF & Auto-Send directly to Student WhatsApp';
  dom.btnAdminDetailWhatsApp.classList.remove('wa-sent-locked');
}

function renderAdminDashboard() {
  if (!dom.adminTableBody) return;
  const isCrMode = isAdminAuthenticated() && !isSuperAdmin();
  const allowedSection = getAdminAllowedSection();
  const submissions = getScopedAdminSubmissions();
  let filtered = [...submissions];

  // Search filter (CR Admin searches Name, QUID, Subject only — no phone)
  const q = dom.adminSearchInput ? dom.adminSearchInput.value.trim().toLowerCase() : '';
  if (q) {
    filtered = filtered.filter(item =>
      (item.name || '').toLowerCase().includes(q) ||
      (item.quid || '').toLowerCase().includes(q) ||
      (item.subject || '').toLowerCase().includes(q) ||
      (!isCrMode && (item.phone || '').toLowerCase().includes(q))
    );
  }

function matchesAdminClassBoardFilter(item, filterVal) {
  if (!filterVal || filterVal === 'ALL') return true;
  const sem = String(item.semester || '').trim();
  const code = String(item.subjectCode || '').toUpperCase();
  const subj = String(item.subject || item.subjectFull || '').toUpperCase();
  const combined = `${code} ${subj}`;
  const isCbse10 = code.startsWith('CBSE10_') || combined.includes('CBSE10_') || (sem === '10' && combined.includes('CBSE'));
  const isUp10 = code.startsWith('UP10_') || combined.includes('UP10_') || (sem === '10' && combined.includes('UP BOARD'));
  const isUp11 = code.startsWith('UP11_') || combined.includes('UP11_') || (sem === '11' && combined.includes('UP BOARD'));
  const isCbse12 = code.startsWith('CBSE12_') || combined.includes('CBSE12_') || (sem === '12' && combined.includes('CBSE'));
  const isUp12 = code.startsWith('UP12_') || combined.includes('UP12_') || (sem === '12' && combined.includes('UP BOARD'));
  const is10 = sem === '10' || isCbse10 || isUp10 || combined.includes('CLASS 10');
  const is11 = sem === '11' || isUp11 || combined.includes('CLASS 11');
  const is12 = sem === '12' || isCbse12 || isUp12 || combined.includes('CLASS 12');
  if (filterVal === '10') return is10;
  if (filterVal === '11') return is11;
  if (filterVal === '12') return is12;
  if (filterVal === 'CBSE') return isCbse10 || isCbse12;
  if (filterVal === 'UP') return isUp10 || isUp11 || isUp12;
  if (filterVal === 'CBSE10') return isCbse10;
  if (filterVal === 'UP10') return isUp10;
  if (filterVal === 'UP11') return isUp11;
  if (filterVal === 'CBSE12') return isCbse12;
  if (filterVal === 'UP12') return isUp12;
  if (filterVal === 'BTECH') return !is10 && !is11 && !is12;
  return true;
}

  // Class / Board filter
  const classBoardVal = dom.adminClassBoardFilter ? dom.adminClassBoardFilter.value : 'ALL';
  if (classBoardVal !== 'ALL') {
    filtered = filtered.filter(item => matchesAdminClassBoardFilter(item, classBoardVal));
  }

  // Section filter (Locked to CR's assigned section in CR mode)
  const sec = isCrMode
    ? allowedSection
    : (dom.adminSectionFilter ? dom.adminSectionFilter.value : 'ALL');
  if (sec !== 'ALL') {
    filtered = filtered.filter(item => (item.section || '').toUpperCase() === sec);
  }

  // Status filter (Super Admin only)
  const st = (!isCrMode && dom.adminStatusFilter) ? dom.adminStatusFilter.value : 'ALL';
  if (st !== 'ALL') {
    filtered = filtered.filter(item => item.status === st);
  }

  // Sort (CR Admin cannot sort by scores)
  let sortVal = dom.adminSortBy ? dom.adminSortBy.value : 'newest';
  if (isCrMode && (sortVal === 'scoreHigh' || sortVal === 'scoreLow')) {
    sortVal = 'newest';
  }
  if (sortVal === 'newest') {
    filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
  } else if (sortVal === 'scoreHigh') {
    filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
  } else if (sortVal === 'scoreLow') {
    filtered.sort((a, b) => (a.score || 0) - (b.score || 0));
  } else if (sortVal === 'nameAZ') {
    filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }

  // Update Stats
  const total = submissions.length;
  const groupedStats = typeof getUniqueStudentsGroupedBySection === 'function'
    ? getUniqueStudentsGroupedBySection(submissions)
    : { totalUnique: 0 };
  if (dom.adminStatTotal) dom.adminStatTotal.textContent = total;
  if (dom.crStatUniqueStudents) dom.crStatUniqueStudents.textContent = groupedStats.totalUnique || 0;
  if (dom.adminTabAllCount) dom.adminTabAllCount.textContent = total;
  if (total === 0) {
    if (dom.adminStatPassed) dom.adminStatPassed.textContent = '0';
    if (dom.adminStatPassRate) dom.adminStatPassRate.textContent = 'Pass Rate: 0%';
    if (dom.adminStatFailed) dom.adminStatFailed.textContent = '0';
    if (dom.adminStatFailRate) dom.adminStatFailRate.textContent = 'Fail Rate: 0%';
    if (dom.adminStatAvgScore) dom.adminStatAvgScore.textContent = '0%';
    if (dom.adminStatSectionCounts) dom.adminStatSectionCounts.textContent = 'None';
    if (dom.crStatSectionCounts) dom.crStatSectionCounts.textContent = isCrMode ? `Sec ${allowedSection}: 0` : 'None';
  } else {
    const passedCount = submissions.filter(s => s.status === 'PASSED').length;
    const failedCount = total - passedCount;
    const passRate = Math.round((passedCount / total) * 100);
    const avgScore = Math.round(submissions.reduce((sum, s) => sum + (s.percent || s.pct || 0), 0) / total);

    const secMap = {};
    submissions.forEach(s => {
      const secKey = (s.section || '').toUpperCase() || 'Other';
      secMap[secKey] = (secMap[secKey] || 0) + 1;
    });
    const secSummary = Object.keys(secMap).sort().map(k => `${k}: ${secMap[k]}`).join(' | ');

    if (dom.adminStatPassed) dom.adminStatPassed.textContent = passedCount;
    if (dom.adminStatPassRate) dom.adminStatPassRate.textContent = `Pass Rate: ${passRate}%`;
    if (dom.adminStatFailed) dom.adminStatFailed.textContent = failedCount;
    if (dom.adminStatFailRate) dom.adminStatFailRate.textContent = `Fail Rate: ${100 - passRate}%`;
    if (dom.adminStatAvgScore) dom.adminStatAvgScore.textContent = avgScore + '%';
    if (dom.adminStatSectionCounts) dom.adminStatSectionCounts.textContent = secSummary;
    if (dom.crStatSectionCounts) dom.crStatSectionCounts.textContent = secSummary || `Sec ${allowedSection}: ${total}`;
  }

  // Render Table
  dom.adminTableBody.innerHTML = '';
  if (filtered.length === 0) {
    if (dom.adminEmptyNotice) dom.adminEmptyNotice.style.display = 'block';
    if (dom.adminRecordCountNotice) dom.adminRecordCountNotice.textContent = isCrMode
      ? `Section ${allowedSection}: 0 attempts`
      : 'Showing 0 records';
    if (typeof renderAdminSectionSender === 'function' && !isCrMode) renderAdminSectionSender();
    if (typeof renderAdminPendingTracker === 'function') renderAdminPendingTracker();
    return;
  }

  if (dom.adminEmptyNotice) dom.adminEmptyNotice.style.display = 'none';
  if (dom.adminRecordCountNotice) dom.adminRecordCountNotice.textContent = isCrMode
    ? `Section ${allowedSection}: ${filtered.length} of ${submissions.length} student attempts`
    : `Showing ${filtered.length} of ${submissions.length} records`;

  filtered.forEach((row, idx) => {
    const tr = document.createElement('tr');
    if (isCrMode) {
      const normQuid = String(row.quid || '').trim().toLowerCase();
      const sameStudentSubs = normQuid && normQuid !== 'n/a'
        ? submissions.filter(s => String(s.quid || '').trim().toLowerCase() === normQuid)
        : [row];
      const rawSubj = String(row.subject || row.subjectFull || '').trim();
      const cm = String(row.subjectCode || ((rawSubj.match(/\b([A-Z]{2,4}\d{4,6})\b/i) || [])[1] || '')).trim().toUpperCase();
      const pendSummaries = cm ? computePendingUnitsForStudent(sameStudentSubs, cm) : [];
      let pendHtml = '<span style="color:var(--clr-text-muted); font-size:0.78rem;">—</span>';
      if (pendSummaries.length > 0) {
        const ps = pendSummaries[0];
        pendHtml = ps.pendingUnits.length > 0
          ? `<span style="color:#b45309; font-weight:700; font-size:0.78rem;">⏳ Pending (${ps.pendingUnits.length}): ${escapeHtml(ps.pendingUnits.map(u => u.roman).join(', '))}</span>`
          : `<span style="color:#047857; font-weight:700; font-size:0.78rem;">✅ All 5 Done</span>`;
      }
      tr.innerHTML = `
        <td style="text-align:center; font-weight:700; color:var(--clr-text-muted);">${idx + 1}</td>
        <td style="font-size:0.82rem; color:var(--clr-text-muted);">${escapeHtml(row.timestamp || '—')}</td>
        <td><span class="quid-tag">${escapeHtml(row.quid || 'N/A')}</span></td>
        <td><strong>${escapeHtml(row.name || 'Student')}</strong>${row.nickname ? `<div class="admin-nickname-badge">${escapeHtml(row.avatar || '\u{1f60e}')} ${escapeHtml(row.nickname)}</div>` : ''}</td>
        <td style="text-align:center;"><span class="section-tag sec-${escapeHtml(row.section || 'I')}">Section ${escapeHtml(row.section || 'I')}</span></td>
        <td style="font-size:0.82rem; font-weight:600;">${escapeHtml(row.subject || 'CS31105 • Front-End Web Dev')}</td>
        <td style="text-align:center;"><span class="status-chip chip-pass">✅ Attempted</span></td>
        <td>${pendHtml}</td>
      `;
    } else {
      const isPass = row.status === 'PASSED';
      const pctColor = isPass ? 'var(--clr-success)' : 'var(--clr-danger)';
      const waBtnLabel = '\u{1f4f2} Send';
      const waBtnClass = 'btn-row-wa';
      const waBtnTitle = 'Send Official PDF directly to Student WhatsApp';

      tr.innerHTML = `
        <td style="text-align:center; font-weight:700; color:var(--clr-text-muted);">${idx + 1}</td>
        <td style="font-size:0.82rem; color:var(--clr-text-muted);">${escapeHtml(row.timestamp || '—')}</td>
        <td><span class="quid-tag">${escapeHtml(row.quid || 'N/A')}</span></td>
        <td><strong>${escapeHtml(row.name || 'Student')}</strong>${row.nickname ? `<div class="admin-nickname-badge">${escapeHtml(row.avatar || '\u{1f60e}')} ${escapeHtml(row.nickname)}</div>` : ''}</td>
        <td style="text-align:center;"><span class="section-tag sec-${escapeHtml(row.section || 'I')}">Section ${escapeHtml(row.section || 'I')}</span></td>
        <td style="font-size:0.82rem; font-weight:600;">${escapeHtml(row.subject || 'CS31105 • Front-End Web Dev')}</td>
        <td>
          <button type="button" onclick="sendAdminResultPdfOnWhatsApp(${Number(row.id) || 0})" title="${waBtnTitle}" style="background:none; border:none; padding:0; color:var(--clr-success); font-weight:600; display:inline-flex; align-items:center; gap:4px; cursor:pointer; font-size:0.86rem;">
            💬 ${escapeHtml(row.phone || '—')}
          </button>
        </td>
        <td style="font-weight:700;">${row.score !== undefined ? row.score : '—'} / ${row.total || QUIZ_QUESTION_LIMIT}</td>
        <td>
          <div class="table-pct-bar">
            <span style="font-weight:700; font-size:0.82rem;">${row.percent || row.pct || 0}%</span>
            <div class="table-pct-track">
              <div class="table-pct-fill" style="width:${row.percent || row.pct || 0}%; background:${pctColor};"></div>
            </div>
          </div>
        </td>
        <td style="text-align:center;">
          <span class="status-chip ${isPass ? 'chip-pass' : 'chip-fail'}">
            ${isPass ? '✅ PASSED' : '❌ FAILED'}
          </span>
        </td>
        <td style="font-size:0.82rem; color:var(--clr-text-muted);">${escapeHtml(row.timeTaken || '—')}</td>
        <td style="text-align:center;">
          ${(row.tabSwitches && row.tabSwitches > 0)
            ? `<span style="background:#fee2e2; color:#b91c1c; padding:2px 7px; border-radius:4px; font-weight:700; font-size:0.8rem;" title="Switched tabs ${row.tabSwitches} times">⚠️ ${row.tabSwitches}</span>`
            : `<span style="color:#10b981; font-weight:700; font-size:0.85rem;" title="Clean attempt">0</span>`
          }
        </td>
        <td style="text-align:center;">
          <div class="admin-row-actions">
            <button class="btn-row-view" title="View full submitted quiz data &amp; answers" onclick="viewAdminRecord(${Number(row.id) || 0})">👁️ View</button>
            <button class="${waBtnClass}" title="${waBtnTitle}" onclick="sendAdminResultPdfOnWhatsApp(${Number(row.id) || 0})">${waBtnLabel}</button>
            <button class="btn-row-del" title="Delete record" onclick="deleteAdminRecord(${Number(row.id) || 0})">🗑️</button>
          </div>
        </td>
      `;
    }
    dom.adminTableBody.appendChild(tr);
  });
  if (typeof renderAdminSectionSender === 'function' && !isCrMode) renderAdminSectionSender();
  if (typeof renderAdminPendingTracker === 'function') renderAdminPendingTracker();
}

let _activeAdminInspectRecord = null;

function closeAdminDetailModal() {
  if (dom.adminStudentDetailModal) dom.adminStudentDetailModal.classList.remove('active', 'open');
  _activeAdminInspectRecord = null;
}

function triggerScopedPrint(bodyClass) {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.remove('printing-student-results', 'printing-admin-paper');
  document.body.classList.add(bodyClass);
  const cleanup = () => {
    document.body.classList.remove(bodyClass);
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('afterprint', cleanup);
    }
  };
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('afterprint', cleanup);
  }
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
  setTimeout(cleanup, 1500);
}

function printAdminDetailPaper() {
  triggerScopedPrint('printing-admin-paper');
}

/* ════════════════════════════════════════════════════════════
   20B. STUDENT ALL RESULTS LOOKUP & PRINTABLE TRANSCRIPT
════════════════════════════════════════════════════════════ */
let _activeStudentTranscriptRecords = [];
let _activeStudentTranscriptMeta = { quid: '', phone10: '' };

function normalizeLast10Digits(val) {
  return String(val || '').replace(/\D/g, '').slice(-10);
}

function setStudentResultsStatus(msg, tone = 'info') {
  if (!dom.studentResultsStatusMsg) return;
  dom.studentResultsStatusMsg.textContent = msg;
  dom.studentResultsStatusMsg.className = `student-results-status-msg status-${tone}`;
}

function openStudentResultsModal(prefill = true) {
  if (state.isQuizActive) {
    alert('\u{1f512} Quiz chal raha hai! Submit karne ke baad hi aap apne sabhi results dekh sakte hain.');
    return;
  }
  if (prefill) {
    let quid = state.studentQuid || '';
    if (!quid) {
      const localList = getStoredSubmissions();
      if (localList.length > 0) quid = localList[0].quid || '';
    }
    if (!quid && dom.studentQuid && dom.studentQuid.value.trim()) {
      quid = dom.studentQuid.value.trim();
    }
    if (dom.myResultsQuidInput) dom.myResultsQuidInput.value = quid;
  }

  if (dom.studentResultsModal) dom.studentResultsModal.classList.add('active', 'open');

  const qVal = dom.myResultsQuidInput ? dom.myResultsQuidInput.value.trim() : '';
  if (qVal) {
    fetchAndRenderStudentResults();
  } else {
    if (dom.printableStudentTranscript) dom.printableStudentTranscript.style.display = 'none';
    if (dom.studentResultsEmptyGuide) dom.studentResultsEmptyGuide.style.display = 'grid';
    if (dom.btnPrintMyAllResults) dom.btnPrintMyAllResults.disabled = true;
    setStudentResultsStatus('\u{1f4cb} Sirf apna Quiz ID (QUID) enter karke "Show All My Results" dabaye (e.g. 26010539).', 'info');
  }
}

function closeStudentResultsModal() {
  if (dom.studentResultsModal) dom.studentResultsModal.classList.remove('active', 'open');
}

async function fetchAndRenderStudentResults() {
  const rawQuid = dom.myResultsQuidInput ? dom.myResultsQuidInput.value.trim() : '';
  const normQuid = rawQuid.toLowerCase();

  if (!normQuid) {
    setStudentResultsStatus('\u{2139}\u{fe0f} Please apna Quiz ID (QUID) enter karein.', 'info');
    if (dom.printableStudentTranscript) dom.printableStudentTranscript.style.display = 'none';
    if (dom.studentResultsEmptyGuide) dom.studentResultsEmptyGuide.style.display = 'grid';
    if (dom.btnPrintMyAllResults) dom.btnPrintMyAllResults.disabled = true;
    return;
  }

  setStudentResultsStatus(`\u{23f3} QUID "${rawQuid}" ke sabhi quiz results load ho rahe hain...`, 'loading');

  const [srvRes, sheetRes] = await Promise.allSettled([
    (typeof fetch === 'function' ? fetch(getSubmissionsFetchUrl()).then(r => (r && r.ok ? r.json() : [])).catch(() => []) : Promise.resolve([])),
    fetchGoogleSheetRecords()
  ]);
  const serverList = srvRes.status === 'fulfilled' && Array.isArray(srvRes.value) ? srvRes.value : [];
  const sheetInfo = sheetRes.status === 'fulfilled' && sheetRes.value ? sheetRes.value : { records: [], legacyGetOnly: false };
  const sheetList = Array.isArray(sheetInfo.records) ? sheetInfo.records : [];
  const localList = getStoredSubmissions();

  const merged = mergeSubmissionLists([serverList, sheetList, localList]);

  const matched = merged
    .filter(item => String(item.quid || '').trim().toLowerCase() === normQuid)
    .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));

  _activeStudentTranscriptRecords = matched;
  _activeStudentTranscriptMeta = { quid: rawQuid, phone10: '' };
  renderStudentAllResultsReport(matched, rawQuid, '', !!sheetInfo.legacyGetOnly);
}

function getAcademicGradeLabel(pct) {
  if (pct >= 90) return { grade: 'A+ (Outstanding)', warn: false };
  if (pct >= 80) return { grade: 'A (Excellent)', warn: false };
  if (pct >= 70) return { grade: 'B+ (Very Good)', warn: false };
  if (pct >= 60) return { grade: 'B (Good)', warn: false };
  if (pct >= 40) return { grade: 'C (Passed)', warn: false };
  return { grade: 'Needs Practice', warn: true };
}

function renderStudentAllResultsReport(records, quid, _unusedPhone, sheetReadDisabled = false) {
  if (!records || records.length === 0) {
    if (dom.printableStudentTranscript) dom.printableStudentTranscript.style.display = 'none';
    if (dom.studentResultsEmptyGuide) dom.studentResultsEmptyGuide.style.display = 'grid';
    if (dom.btnPrintMyAllResults) dom.btnPrintMyAllResults.disabled = true;
    setStudentResultsStatus(
      sheetReadDisabled
        ? `\u{274c} QUID "${quid}" local database mein nahi mila aur Google Sheet Web App READ mode par nahi hai.`
        : `\u{274c} QUID "${quid}" ke liye koi submitted quiz nahi mila. Sahi Quiz ID check karein.`,
      'error'
    );
    return;
  }

  const latest = records[0];
  const totalQuizzes = records.length;
  const passedCount = records.filter(r => r.status === 'PASSED').length;
  const failedCount = totalQuizzes - passedCount;
  const sumScore = records.reduce((s, r) => s + (Number(r.score) || 0), 0);
  const sumTotal = records.reduce((s, r) => s + (Number(r.total) || QUIZ_QUESTION_LIMIT), 0);
  const overallPct = sumTotal > 0 ? Math.round((sumScore / sumTotal) * 100) : 0;
  const totalXp = records.reduce((s, r) => s + (Number(r.xp) || 0), 0);
  const totalSwitches = records.reduce((s, r) => s + (Number(r.tabSwitches) || 0), 0);
  const gradeInfo = getAcademicGradeLabel(overallPct);

  setStudentResultsStatus(
    `\u{2705} ${totalQuizzes} quiz attempt(s) loaded for ${latest.name || 'Student'} (QUID: ${latest.quid || quid})!`,
    'success'
  );
  if (dom.transcriptGeneratedAt) {
    dom.transcriptGeneratedAt.textContent = `Generated: ${new Date().toLocaleString('en-IN')}`;
  }
  if (dom.studentResultsSummary) {
    const nickPart = latest.nickname ? ` \u2022 "${escapeHtml(latest.nickname)}"` : '';
    const avatarPart = latest.avatar ? `${escapeHtml(latest.avatar)} ` : '';
    dom.studentResultsSummary.innerHTML = `
      <div class="transcript-student-hero">
        <div>
          <div class="transcript-student-name-main">${avatarPart}${escapeHtml(latest.name || 'Student')}${nickPart}</div>
          <div class="transcript-student-meta-sub">
            QUID: <strong>${escapeHtml(latest.quid || quid)}</strong> \u2022 Section: <strong>${escapeHtml(latest.section || 'I')}</strong>
          </div>
        </div>
        <div class="transcript-grade-pill ${gradeInfo.warn ? 'grade-warn' : ''}">
          <small>Overall Standing</small>
          <strong>${gradeInfo.grade}</strong>
        </div>
      </div>
      <div class="transcript-kpi-grid">
        <div class="transcript-kpi-box"><small>Total Quizzes</small><strong>${totalQuizzes} (${passedCount} Pass / ${failedCount} Fail)</strong></div>
        <div class="transcript-kpi-box"><small>Combined Marks</small><strong>${sumScore} / ${sumTotal}</strong></div>
        <div class="transcript-kpi-box"><small>Overall Percentage</small><strong>${overallPct}%</strong></div>
        <div class="transcript-kpi-box"><small>XP &amp; Integrity</small><strong>\u{26a1} ${totalXp} XP \u2022 ${totalSwitches} Switches</strong></div>
      </div>
    `;
  }
  if (dom.studentResultsTableBody) {
    dom.studentResultsTableBody.innerHTML = '';
    records.forEach((row, idx) => {
      const tr = document.createElement('tr');
      const isPass = row.status === 'PASSED';
      const pct = row.percent !== undefined ? row.percent : (row.pct || 0);
      tr.innerHTML = `
        <td style="text-align:center; font-weight:700;">${idx + 1}</td>
        <td style="font-size:0.8rem;">${escapeHtml(row.timestamp || '\u2014')}</td>
        <td style="font-weight:600;">${escapeHtml(row.subjectFull || row.subject || 'Quiz')}</td>
        <td style="font-weight:700;">${row.score !== undefined ? row.score : 0} / ${row.total || QUIZ_QUESTION_LIMIT}</td>
        <td><strong>${pct}%</strong></td>
        <td><span class="status-chip ${isPass ? 'chip-pass' : 'chip-fail'}">${isPass ? '\u{2705} PASSED' : '\u{274c} FAILED'}</span></td>
        <td>${escapeHtml(row.timeTaken || '\u2014')}</td>
        <td style="text-align:center;">${row.tabSwitches || 0}</td>
      `;
      dom.studentResultsTableBody.appendChild(tr);
    });
  }
  if (dom.studentResultsTableFoot) {
    dom.studentResultsTableFoot.innerHTML = `
      <tr>
        <td colspan="3" style="text-align:right;">AGGREGATE TOTAL (${totalQuizzes} Quizzes):</td>
        <td>${sumScore} / ${sumTotal}</td>
        <td>${overallPct}%</td>
        <td>${passedCount}/${totalQuizzes} Passed</td>
        <td colspan="2" style="text-align:center;">${totalSwitches} Tab Switches</td>
      </tr>
    `;
  }
  if (dom.studentResultsPendingBox) {
    const pendingSummaries = computePendingUnitsForStudent(records);
    if (pendingSummaries.length > 0) {
      dom.studentResultsPendingBox.innerHTML = `
        <div class="transcript-pending-title">📌 Subject-Wise Completed &amp; Pending Units Summary</div>
        <div class="transcript-pending-list">
          ${pendingSummaries.map(ps => {
            const doneList = ps.completedUnits.length ? ps.completedUnits.map(u => u.roman).join(', ') : 'None';
            const pendList = ps.pendingUnits.length ? ps.pendingUnits.map(u => `${u.roman} (${u.title})`).join(', ') : 'All 5 Units Completed ✅';
            return `<div class="transcript-pending-row">
              <strong>${escapeHtml(ps.subjectCode)} — ${escapeHtml(ps.subjectTitle)}:</strong>
              <span style="color:#047857; font-weight:700;">✅ Completed: ${escapeHtml(doneList)}</span> |
              <span style="color:${ps.pendingUnits.length ? '#b45309' : '#047857'}; font-weight:700;">${ps.pendingUnits.length ? '⏳ Pending to Complete: ' : ''}${escapeHtml(pendList)}</span>
            </div>`;
          }).join('')}
        </div>
      `;
      dom.studentResultsPendingBox.style.display = 'block';
    } else {
      dom.studentResultsPendingBox.style.display = 'none';
      dom.studentResultsPendingBox.innerHTML = '';
    }
  }

  if (dom.studentResultsEmptyGuide) dom.studentResultsEmptyGuide.style.display = 'none';
  if (dom.printableStudentTranscript) dom.printableStudentTranscript.style.display = 'block';
  if (dom.btnPrintMyAllResults) dom.btnPrintMyAllResults.disabled = false;
}

function printStudentAllResults() {
  if (!_activeStudentTranscriptRecords || _activeStudentTranscriptRecords.length === 0) {
    alert('\u{26a0}\u{fe0f} Pehle apna QUID daalkar results load karein!');
    return;
  }
  triggerScopedPrint('printing-student-results');
}

function renderAdminDetailQuestions(record, filterMode = 'all') {
  if (!dom.adminDetailQuestions) return;
  const list = Array.isArray(record.detailedReview) ? record.detailedReview : [];
  dom.adminDetailQuestions.innerHTML = '';

  let correctCnt = 0;
  let wrongCnt = 0;
  let skippedCnt = 0;
  list.forEach(item => {
    const isSkipped = item.userAns === null || item.userAns === undefined;
    if (isSkipped) skippedCnt++;
    else if (item.userAns === item.correct) correctCnt++;
    else wrongCnt++;
  });

  if (dom.adminDetailFilters) {
    dom.adminDetailFilters.style.display = list.length > 0 ? 'flex' : 'none';
    if (list.length > 0) {
      dom.adminDetailFilters.querySelectorAll('.detail-filter-chip').forEach(btn => {
        const f = btn.getAttribute('data-filter');
        if (f === 'all') btn.textContent = `All (${list.length})`;
        else if (f === 'correct') btn.textContent = `\u2705 Correct (${correctCnt})`;
        else if (f === 'wrong') btn.textContent = `\u274c Wrong (${wrongCnt})`;
        else if (f === 'skipped') btn.textContent = `\u2b1c Unattempted (${skippedCnt})`;
      });
    }
  }

  if (list.length === 0) {
    const score = Number(record.score) || 0;
    const total = Number(record.total) || QUIZ_QUESTION_LIMIT;
    const pct = record.percent !== undefined ? record.percent : (record.pct || 0);
    const wrongOrSkip = Math.max(0, total - score);
    const allSubs = getStoredSubmissions();
    const normQuid = String(record.quid || '').trim().toLowerCase();
    const sameQuizzes = normQuid
      ? allSubs.filter(s => String(s.quid || '').trim().toLowerCase() === normQuid)
      : [record];
    const quizRowsHtml = sameQuizzes.map((qRow, idx) => `
      <tr>
        <td style="text-align:center; font-weight:700;">${idx + 1}</td>
        <td>${escapeHtml(qRow.timestamp || '\u2014')}</td>
        <td><strong>${escapeHtml(qRow.subjectFull || qRow.subject || 'Quiz')}</strong></td>
        <td><strong>${qRow.score ?? 0} / ${qRow.total || QUIZ_QUESTION_LIMIT}</strong></td>
        <td>${qRow.percent ?? qRow.pct ?? 0}%</td>
        <td>${qRow.status === 'PASSED' ? '\u2705 PASSED' : '\u274c FAILED'}</td>
      </tr>
    `).join('');

    dom.adminDetailQuestions.innerHTML = `
      <div class="admin-detail-meta-grid" style="margin-bottom:0.85rem;">
        <div class="detail-meta-box"><small>\u2705 Correct Answers</small><strong style="color:#10b981;">${score} / ${total}</strong></div>
        <div class="detail-meta-box"><small>\u274c Wrong / Unattempted</small><strong style="color:#ef4444;">${wrongOrSkip} Qs</strong></div>
        <div class="detail-meta-box"><small>\u{1f4c8} Accuracy</small><strong>${pct}% (${escapeHtml(record.status || 'PASSED')})</strong></div>
        <div class="detail-meta-box"><small>\u{1f4da} Total Attempts by QUID</small><strong>${sameQuizzes.length} Quiz(zes)</strong></div>
      </div>
      <div class="transcript-table-wrap" style="margin-bottom:0.85rem;">
        <table class="admin-data-table transcript-table">
          <thead><tr><th>#</th><th>Date &amp; Time</th><th>Subject</th><th>Score</th><th>%</th><th>Status</th></tr></thead>
          <tbody>${quizRowsHtml}</tbody>
        </table>
      </div>
      <div class="alert alert-info" style="margin:0;">
        \u{2139}\u{fe0f} <strong>Note:</strong> Ye submission purane Google Sheet sync format (12 summary columns) se aaya hai, isliye is attempt ke 50 individual questions cloud sheet mein store nahi the. Updated <code>GoogleSheet_Code.gs</code> deploy hone ke baad sabhi naye student attempts ka poora 50-question breakdown bhi yahan live dikhega.
      </div>`;
    return;
  }

  const labels = ['A', 'B', 'C', 'D'];
  const filtered = list.filter(item => {
    const isSkipped = item.userAns === null || item.userAns === undefined;
    const isCorrect = !isSkipped && item.userAns === item.correct;
    if (filterMode === 'correct') return isCorrect;
    if (filterMode === 'wrong') return !isSkipped && !isCorrect;
    if (filterMode === 'skipped') return isSkipped;
    return true;
  });

  if (filtered.length === 0) {
    dom.adminDetailQuestions.innerHTML = `<div class="alert alert-info" style="margin:0;">Is filter mein koi question nahi mila.</div>`;
    return;
  }

  filtered.forEach(item => {
    const isSkipped = item.userAns === null || item.userAns === undefined;
    const isCorrect = !isSkipped && item.userAns === item.correct;

    const card = document.createElement('div');
    card.className = 'review-item';

    const icon = document.createElement('div');
    icon.className = 'review-status-icon';
    icon.textContent = isSkipped ? '\u2b1c' : (isCorrect ? '\u2705' : '\u274c');
    card.appendChild(icon);

    const hdr = document.createElement('div');
    hdr.className = 'review-item-header';
    hdr.innerHTML = `<div class="review-qnum">${item.qNo || '?'}</div><div class="review-qtext">${formatQuestionMarkup(item.q)}</div>`;
    card.appendChild(hdr);

    const ul = document.createElement('ul');
    ul.className = 'review-options';
    (item.options || []).forEach((opt, oi) => {
      const li = document.createElement('li');
      li.className = 'review-option';
      if (oi === item.correct) {
        li.classList.add('opt-correct');
        li.innerHTML = `\u2705 <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(${oi === item.userAns ? 'Student Correct Pick' : 'Correct Answer'})</em>`;
      } else if (oi === item.userAns) {
        li.classList.add('opt-wrong');
        li.innerHTML = `\u274c <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(Student Answer)</em>`;
      } else {
        li.classList.add('opt-neutral');
        li.innerHTML = `<strong>${labels[oi]}.</strong> ${escapeHtml(opt)}`;
      }
      ul.appendChild(li);
    });
    card.appendChild(ul);

    const meta = document.createElement('div');
    meta.className = 'review-meta';
    meta.innerHTML = `
      <span>Student Answer: <strong>${!isSkipped && item.options && item.options[item.userAns] !== undefined ? labels[item.userAns] + '. ' + escapeHtml(item.options[item.userAns]) : 'Not Attempted'}</strong></span>
      <span>Correct Answer: <strong>${item.options && item.options[item.correct] !== undefined ? labels[item.correct] + '. ' + escapeHtml(item.options[item.correct]) : labels[item.correct] || '—'}</strong></span>`;
    card.appendChild(meta);

    if (item.explanation) {
      const exp = document.createElement('div');
      exp.className = 'review-explanation';
      exp.innerHTML = `<strong>Explanation:</strong> ${escapeHtml(item.explanation)}`;
      card.appendChild(exp);
    }
    dom.adminDetailQuestions.appendChild(card);
  });
}

function exportStudentDetailCSV(record) {
  const list = Array.isArray(record.detailedReview) ? record.detailedReview : [];
  const labels = ['A', 'B', 'C', 'D'];
  const rows = [
    ['Student', 'QUID', 'Section', 'Phone', 'Subject', 'Score', 'Total', 'Percentage', 'Status', 'Time Taken', 'Tab Switches', 'Timestamp'],
    [
      `"${(record.name || '').replace(/"/g, '""')}"`,
      `"${(record.quid || '').replace(/"/g, '""')}"`,
      `"${(record.section || '').replace(/"/g, '""')}"`,
      `"${(record.phone || '').replace(/"/g, '""')}"`,
      `"${(record.subjectFull || record.subject || '').replace(/"/g, '""')}"`,
      record.score ?? 0,
      record.total ?? list.length,
      `"${record.percent ?? record.pct ?? 0}%"`,
      `"${record.status || ''}"`,
      `"${record.timeTaken || ''}"`,
      record.tabSwitches || 0,
      `"${record.timestamp || ''}"`
    ],
    [],
    ['Q.No', 'Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Option', 'Student Answer', 'Result', 'Explanation']
  ];
  list.forEach(item => {
    const skipped = item.userAns === null || item.userAns === undefined;
    const ok = !skipped && item.userAns === item.correct;
    rows.push([
      item.qNo || '',
      `"${(item.q || '').replace(/"/g, '""')}"`,
      `"${((item.options && item.options[0]) || '').replace(/"/g, '""')}"`,
      `"${((item.options && item.options[1]) || '').replace(/"/g, '""')}"`,
      `"${((item.options && item.options[2]) || '').replace(/"/g, '""')}"`,
      `"${((item.options && item.options[3]) || '').replace(/"/g, '""')}"`,
      labels[item.correct] || '',
      !skipped ? (labels[item.userAns] || '') : 'Not Attempted',
      skipped ? 'Unattempted' : (ok ? 'Correct' : 'Incorrect'),
      `"${(item.explanation || '').replace(/"/g, '""')}"`
    ]);
  });
  const csvContent = '\uFEFF' + rows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CrazyCoding_${(record.name || 'Student').replace(/\s+/g, '_')}_${record.quid || 'Paper'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function normalizeWhatsAppDigits(rawPhone) {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
  else if (digits.length === 10) digits = '91' + digits;
  return digits.length >= 10 ? digits : '';
}

function buildStudentResultPdfLink(record) {
  const quidParam = encodeURIComponent(String(record.quid || '').trim());
  const idParam = encodeURIComponent(String(record.id || '').trim());
  const query = quidParam ? `quid=${quidParam}` : `id=${idParam}`;
  if (_serverPublicBaseUrl) {
    return `${_serverPublicBaseUrl}/api/result-pdf?${query}`;
  }
  if (typeof window !== 'undefined' && window.location) {
    const host = String(window.location.hostname || '').toLowerCase();
    const isLocalNode = window.location.protocol === 'http:' && !host.includes('github.io') && !host.includes('netlify') && !host.includes('vercel');
    if (isLocalNode && window.location.origin) {
      return `${window.location.origin}/api/result-pdf?${query}`;
    }
    if (window.location.origin && window.location.origin !== 'null') {
      return `${window.location.origin}${window.location.pathname || '/'}?resultPdf=${quidParam || idParam}`;
    }
  }
  return `http://localhost:3000/api/result-pdf?${query}`;
}

function buildStudentWhatsAppMessage(record) {
  const pdfLink = buildStudentResultPdfLink(record);
  const name = record.name || 'Student';
  const quid = record.quid || 'N/A';
  return [
    `\u{1f4c4} *CrazyCoding Official Result PDF \u2014 ${name} (QUID: ${quid})*`,
    'Tap link to view & download your PDF Report Card:',
    pdfLink
  ].join('\n');
}

function buildStudentWhatsAppUrl(record, allList = null) {
  const waPhone = normalizeWhatsAppDigits(record.phone);
  const msg = buildStudentWhatsAppMessage(record, allList);
  return waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}` : '#';
}

function pdfSanitizeAscii(str) {
  return String(str || '')
    .replace(/[\u2013\u2014\u2022]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pdfEscapeText(str) {
  return pdfSanitizeAscii(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function pdfWrapLine(str, maxLen = 78) {
  const clean = pdfSanitizeAscii(str);
  if (clean.length <= maxLen) return [clean];
  const words = clean.split(' ');
  const out = [];
  let cur = '';
  words.forEach(w => {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxLen) cur += ' ' + w;
    else { out.push(cur); cur = w; }
  });
  if (cur) out.push(cur);
  return out.length ? out : [clean.slice(0, maxLen)];
}

function generateStudentResultPdfString(record, allList = null) {
  const all = Array.isArray(allList) ? allList : getStoredSubmissions();
  const score = record.score !== undefined ? record.score : 0;
  const total = record.total || QUIZ_QUESTION_LIMIT;
  const pct = record.percent !== undefined ? record.percent : (record.pct || 0);
  const isPass = record.status === 'PASSED';

  const normQuid = String(record.quid || '').trim().toLowerCase();
  const sameStudentQuizzes = normQuid
    ? all.filter(s => String(s.quid || '').trim().toLowerCase() === normQuid)
    : [record];

  const ops = [];
  const drawText = (font, size, x, y, text, rgb = [0.06, 0.09, 0.16]) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} rg`);
    ops.push(`BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscapeText(text)}) Tj ET`);
  };

  // Compact A5 portrait (148 x 210 mm = 420 x 595 pt)
  const W = 420;
  const H = 595;
  const M = 18;
  const CW = W - M * 2;
  const pctClamped = Math.max(0, Math.min(100, Number(pct) || 0));
  // Overall status: PASSED only when ALL 5 units are passed (>= 40%), else PENDING
  const overallPassedSet = new Set();
  sameStudentQuizzes.forEach(qRow => {
    const qPass = qRow.status === 'PASSED' || Number(qRow.percent) >= 40;
    if (!qPass) return;
    extractUnitKeysFromRecord(qRow).forEach(u => overallPassedSet.add(u));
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
  const drawLine = (x1, y1, x2, y2, rgb, lw = 0.5) => {
    ops.push(`${rgb[0].toFixed(2)} ${rgb[1].toFixed(2)} ${rgb[2].toFixed(2)} RG ${lw} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Card frame
  fillRect(0, 0, W, H, [1, 1, 1]);
  strokeRect(12, 12, W - 24, H - 24, [0.82, 0.86, 0.91], 0.9);

  // Header Banner
  fillRect(M, 508, CW, 69, [0.06, 0.10, 0.21]);
  fillRect(M, 504, CW, 4, accentRgb);
  drawText('F2', 8, M + 12, 560, 'CRAZYCODING  |  B.TECH CSE QUIZ PORTAL', [0.56, 0.78, 0.99]);
  drawText('F2', 16, M + 12, 538, 'RESULT REPORT CARD', [1, 1, 1]);
  drawText('F1', 8, M + 12, 519, 'Evaluator: Mr. Ankush  (Asst. Prof., CSE)', [0.82, 0.87, 0.94]);

  fillRect(W - M - 84, 535, 72, 24, accentRgb);
  drawText('F2', 9.5, W - M - (headerBadgeText === 'PASSED' ? 68 : 71), 543, headerBadgeText, [1, 1, 1]);
  drawText('F1', 7.2, W - M - 82, 524, `${overallPassedSet.size}/5 Units Passed`, [0.82, 0.87, 0.94]);
  drawText('F1', 7.0, W - M - 82, 514, pdfSanitizeAscii(String(record.timestamp || new Date().toLocaleDateString('en-IN'))).slice(0, 18), [0.72, 0.78, 0.88]);

  // Student Profile Box (2-col)
  fillRect(M, 434, CW, 60, [0.97, 0.98, 0.99]);
  strokeRect(M, 434, CW, 60, [0.84, 0.88, 0.93], 0.7);
  drawLine(M + 205, 442, M + 205, 486, [0.88, 0.91, 0.95], 0.6);

  drawText('F2', 6.8, M + 10, 482, 'STUDENT NAME', [0.42, 0.48, 0.57]);
  drawText('F2', 10.5, M + 10, 469, pdfSanitizeAscii(record.name || 'Student').slice(0, 28));
  drawText('F2', 6.8, M + 10, 454, 'SECTION', [0.42, 0.48, 0.57]);
  drawText('F1', 9, M + 10, 442, `Section ${record.section || 'I'}`);

  drawText('F2', 6.8, M + 216, 482, 'QUIZ ID (QUID)', [0.42, 0.48, 0.57]);
  drawText('F2', 10.5, M + 216, 469, pdfSanitizeAscii(record.quid || 'N/A').slice(0, 20), [0.12, 0.25, 0.55]);
  drawText('F2', 6.8, M + 216, 454, 'WHATSAPP', [0.42, 0.48, 0.57]);
  drawText('F1', 9, M + 216, 442, pdfSanitizeAscii(record.phone || 'N/A').slice(0, 18));

  // Hero Score Card + Progress Bar
  fillRect(M, 358, CW, 66, accentBg);
  strokeRect(M, 358, CW, 66, accentRgb, 0.9);
  drawText('F2', 7, M + 12, 411, 'LATEST ATTEMPT SUMMARY', accentDark);
  const subjShort = pdfSanitizeAscii(record.subjectFull || record.subject || 'Quiz').slice(0, 44);
  drawText('F2', 9.2, M + 12, 396, subjShort);
  drawText('F1', 8, M + 12, 381, `Time: ${record.timeTaken || '-'}   |   Tab Switches: ${record.tabSwitches || 0}`, [0.33, 0.40, 0.48]);

  drawText('F2', 19, W - M - 108, 393, `${score}/${total}`, accentDark);
  drawText('F2', 10, W - M - 44, 397, `${pctClamped}%`, accentDark);

  const barX = M + 12;
  const barY = 366;
  const barW = CW - 24;
  const barFill = Math.max(2, Math.round((barW * pctClamped) / 100));
  fillRect(barX, barY, barW, 6, [0.85, 0.89, 0.93]);
  fillRect(barX, barY, barFill, 6, accentRgb);

  // Attempt History Table (compact A5)
  let y = 338;
  drawText('F2', 8.5, M, y, `ATTEMPT HISTORY (${sameStudentQuizzes.length} Quiz${sameStudentQuizzes.length === 1 ? '' : 'zes'})`, [0.12, 0.16, 0.25]);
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
  sameStudentQuizzes.slice(0, 10).forEach((qRow, idx) => {
    const qScore = Number(qRow.score) || 0;
    const qTot = Number(qRow.total) || QUIZ_QUESTION_LIMIT;
    const qPct = qRow.percent !== undefined ? qRow.percent : (qRow.pct || 0);
    const qPass = qRow.status === 'PASSED';
    sumScore += qScore;
    sumMax += qTot;
    if (idx % 2 === 1) fillRect(M, y - 4, CW, 15, [0.97, 0.98, 0.99]);
    const subjText = pdfSanitizeAscii(qRow.subject || 'Quiz').slice(0, 38);
    drawText('F1', 7.5, M + 6, y + 1, String(idx + 1));
    drawText('F1', 7.4, M + 22, y + 1, subjText);
    drawText('F2', 7.5, M + 230, y + 1, `${qScore}/${qTot}`);
    drawText('F1', 7.5, M + 276, y + 1, `${qPct}%`);
    drawText('F2', 7.2, M + 312, y + 1, qPass ? 'PASSED' : 'FAILED', qPass ? [0.02, 0.47, 0.34] : [0.73, 0.11, 0.11]);
    drawLine(M, y - 4, M + CW, y - 4, [0.90, 0.92, 0.96], 0.4);
    y -= 16;
  });

  if (sameStudentQuizzes.length > 0 && y > 76) {
    const overallPct = sumMax > 0 ? Math.round((sumScore / sumMax) * 100) : 0;
    fillRect(M, y - 5, CW, 18, [0.92, 0.95, 1.00]);
    drawText('F2', 8, M + 22, y + 1, `TOTAL (${sameStudentQuizzes.length} Attempt${sameStudentQuizzes.length === 1 ? '' : 's'})`);
    drawText('F2', 8, M + 230, y + 1, `${sumScore}/${sumMax}`);
    drawText('F2', 8, M + 276, y + 1, `${overallPct}%`);
    y -= 24;
  }

  const pendingPdfSummaries = computePendingUnitsForStudent(sameStudentQuizzes);
  if (pendingPdfSummaries.length > 0 && y > 76) {
    drawText('F2', 7.8, M, y, 'UNIT STATUS:', [0.70, 0.32, 0.04]);
    y -= 12;
    pendingPdfSummaries.slice(0, 3).forEach(ps => {
      if (y <= 64) return;
      const doneText = ps.completedUnits.length ? ps.completedUnits.map(u => u.roman.replace(/^Unit\s+/i, '')).join(', ') : '-';
      const pendText = ps.pendingUnits.length
        ? `Pending: ${ps.pendingUnits.map(u => u.roman.replace(/^Unit\s+/i, '')).join(', ')}`
        : 'All 5 Units Done!';
      const lineStr = pdfSanitizeAscii(`${ps.subjectCode}  Done: [${doneText}]   |   ${pendText}`).slice(0, 74);
      drawText('F1', 7.3, M + 4, y, lineStr, ps.pendingUnits.length ? [0.55, 0.25, 0.05] : [0.02, 0.47, 0.34]);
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
  objects.forEach(obj => {
    offsets.push(pdf.length);
    pdf += obj;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return pdf;
}

function generateStudentResultPdfBlob(record, allList = null) {
  const pdfStr = generateStudentResultPdfString(record, allList);
  const bytes = new Uint8Array(pdfStr.length);
  for (let i = 0; i < pdfStr.length; i++) {
    bytes[i] = pdfStr.charCodeAt(i) & 0xff;
  }
  return new Blob([bytes], { type: 'application/pdf' });
}

function getStudentPdfFilename(record) {
  const safeName = String(record.name || 'Student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
  const safeQuid = String(record.quid || 'Result').replace(/[^a-z0-9_-]+/gi, '_') || 'Result';
  return `CrazyCoding_Result_${safeName}_${safeQuid}.pdf`;
}

function triggerPdfBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  if (typeof a.click === 'function') a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function showAdminWaPdfToast(msg) {
  if (typeof document === 'undefined' || !document.body) return;
  const existing = document.getElementById('adminWaPdfToast');
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  const el = document.createElement('div');
  el.id = 'adminWaPdfToast';
  el.className = 'admin-wa-pdf-toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 6000);
}

window.downloadStudentResultPdf = function(id, directRecord = null) {
  const all = getStoredSubmissions();
  const record = directRecord || all.find(s => Number(s.id) === Number(id));
  if (!record) {
    alert('\u{26a0}\u{fe0f} Student record nahi mila!');
    return null;
  }
  const blob = generateStudentResultPdfBlob(record, all);
  const fileName = getStudentPdfFilename(record);
  triggerPdfBlobDownload(blob, fileName);
  return { blob, fileName };
};

let _waQrPollTimer = null;
let _pendingWaPdfSend = null;

function isStaticHostedSite() {
  if (typeof window === 'undefined' || !window.location) return false;
  const host = String(window.location.hostname || '').toLowerCase();
  return host.includes('github.io') || host.includes('netlify') || host.includes('vercel') || host.includes('pages.dev');
}

function getSubmissionsFetchUrl() {
  if (typeof window === 'undefined' || !window.location) return '/api/submissions';
  if (window.location.protocol === 'file:') return 'http://localhost:3000/api/submissions';
  return isStaticHostedSite() ? './students_database.json' : '/api/submissions';
}

const WA_BRIDGE_STORAGE_KEY = 'crazycoding_wa_bridge_url_v1';
let _resolvedWaBridgeBase = null;

function normalizeBridgeUrl(raw) {
  const clean = String(raw || '').trim().replace(/\/+$/, '');
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  return '';
}

function getSavedWaBridgeUrl() {
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const p = new URLSearchParams(window.location.search);
      const qBridge = normalizeBridgeUrl(p.get('bridge') || '');
      if (qBridge) {
        if (typeof localStorage !== 'undefined') localStorage.setItem(WA_BRIDGE_STORAGE_KEY, qBridge);
        return qBridge;
      }
    }
    if (typeof localStorage !== 'undefined') {
      const saved = normalizeBridgeUrl(localStorage.getItem(WA_BRIDGE_STORAGE_KEY) || '');
      if (saved && /^https?:\/\/(localhost|127\.0\.0\.1):(5500|5501|5502)$/i.test(saved)) {
        localStorage.removeItem(WA_BRIDGE_STORAGE_KEY);
        return '';
      }
      return saved;
    }
  } catch (e) {}
  return '';
}

function saveCustomWaBridgeUrl(url) {
  const clean = normalizeBridgeUrl(url);
  _resolvedWaBridgeBase = clean || null;
  try {
    if (typeof localStorage !== 'undefined') {
      if (clean) localStorage.setItem(WA_BRIDGE_STORAGE_KEY, clean);
      else localStorage.removeItem(WA_BRIDGE_STORAGE_KEY);
    }
  } catch (e) {}
  return clean;
}

function getLocalApiBase() {
  const custom = getSavedWaBridgeUrl();
  if (custom) return custom;
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.protocol === 'file:' || isStaticHostedSite()) {
      return (_resolvedWaBridgeBase && /^https?:\/\//i.test(_resolvedWaBridgeBase))
        ? _resolvedWaBridgeBase
        : 'http://localhost:3000';
    }
    return '';
  }
  return 'http://localhost:3000';
}

function getCandidateWaBridgeBases() {
  const custom = getSavedWaBridgeUrl();
  const fallbacks = ['http://localhost:3000', 'http://127.0.0.1:3000'];
  const dedupe = arr => arr.filter((v, i, a) => a.indexOf(v) === i);
  if (custom) {
    return dedupe([custom, ...fallbacks]);
  }
  if (typeof window !== 'undefined' && window.location) {
    const port = String(window.location.port || '');
    const host = String(window.location.hostname || '').toLowerCase();
    const isLocalHost = host === 'localhost' || host === '127.0.0.1';
    const isLiveServer = isLocalHost && (port === '5500' || port === '5501' || port === '5502');
    if (window.location.protocol === 'file:' || isStaticHostedSite() || isLiveServer) {
      return (_resolvedWaBridgeBase && /^https?:\/\//i.test(_resolvedWaBridgeBase))
        ? dedupe([_resolvedWaBridgeBase, ...fallbacks])
        : fallbacks;
    }
  }
  return dedupe(['', ...fallbacks]);
}

async function fetchWaBridge(endpoint, options) {
  if (typeof fetch !== 'function') throw new Error('Fetch unavailable');
  const candidates = getCandidateWaBridgeBases();
  let lastErr = null;
  let lastRes = null;
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}${endpoint}`, options);
      if (res) {
        lastRes = res;
        if (res.ok || (res.status !== 404 && res.status !== 405)) {
          if (base) _resolvedWaBridgeBase = base;
          return res;
        }
      }
    } catch (e) {
      lastErr = e;
    }
  }
  if (lastRes) return lastRes;
  throw lastErr || new Error('WhatsApp bridge unreachable');
}

function updateAdminWaButtonUi(waData) {
  if (!dom.btnAdminWaConnect) return;
  const st = waData && waData.status ? waData.status : 'disconnected';
  if (st === 'ready') {
    dom.btnAdminWaConnect.textContent = `\u{1f7e2} WA Connected${waData.phoneName ? ' (' + waData.phoneName.split(' ')[0] + ')' : ''}`;
    dom.btnAdminWaConnect.classList.add('wa-ready');
  } else if (st === 'qr') {
    dom.btnAdminWaConnect.textContent = '\u{1f4f7} Scan WhatsApp QR';
    dom.btnAdminWaConnect.classList.remove('wa-ready');
  } else if (st === 'initializing') {
    dom.btnAdminWaConnect.textContent = '\u{23f3} WA Connecting...';
    dom.btnAdminWaConnect.classList.remove('wa-ready');
  } else if (st === 'direct_mode') {
    dom.btnAdminWaConnect.textContent = '\u{1f4f2} Direct PDF Mode (GitHub)';
    dom.btnAdminWaConnect.classList.remove('wa-ready');
  } else {
    dom.btnAdminWaConnect.textContent = '\u{1f4f1} Connect WhatsApp';
    dom.btnAdminWaConnect.classList.remove('wa-ready');
  }
}

function syncReminderProviderFields() {
  const prov = document.getElementById('remSmsProvider');
  const f2s = document.getElementById('remFast2SmsFields');
  const twi = document.getElementById('remTwilioFields');
  if (!prov || !f2s || !twi) return;
  const isTwilio = prov.value === 'twilio';
  f2s.style.display = isTwilio ? 'none' : 'block';
  twi.style.display = isTwilio ? 'flex' : 'none';
}

function setReminderActionStatus(msg, isError) {
  const el = document.getElementById('remActionStatus');
  if (!el) return;
  el.style.display = 'block';
  el.style.background = isError ? '#fee2e2' : '#dcfce7';
  el.style.color = isError ? '#991b1b' : '#166534';
  el.textContent = msg;
}

window.filterReminderHubTab = function(tabKey) {
  const key = String(tabKey || 'all').toLowerCase();
  document.querySelectorAll('#hubTabsBar .hub-tab-pill').forEach(btn => {
    btn.classList.toggle('active', (btn.dataset.hubTab || '') === key);
  });
  document.querySelectorAll('#adminReminderModal [data-hub-section]').forEach(sec => {
    const tags = String(sec.dataset.hubSection || '').split(/\s+/);
    const show = key === 'all' || tags.includes('test') || tags.includes(key) || (key === 'mcq' && tags.includes('logs'));
    sec.classList.toggle('hub-section-hidden', !show);
  });
};

function renderReminderSnapshot(snap) {
  if (!snap || !snap.config) return;
  const cfg = snap.config;
  const statsBar = document.getElementById('reminderStatsBar');
  if (statsBar) {
    statsBar.innerHTML =
      `<div class="hub-kpi-card"><span class="hub-kpi-label">👥 Unique Students</span><span class="hub-kpi-val">${snap.totalUniqueStudents || 0}</span><span class="hub-kpi-sub">Active with phone</span></div>` +
      `<div class="hub-kpi-card ${(snap.dueCount || 0) > 0 ? 'is-warn' : ''}"><span class="hub-kpi-label">⏳ Due Reminders</span><span class="hub-kpi-val">${snap.dueCount || 0}</span><span class="hub-kpi-sub">Last: ${escapeHtml(cfg.lastRunAt ? String(cfg.lastRunAt).split(',')[0] : 'Never')}</span></div>` +
      `<div class="hub-kpi-card ${snap.waReady ? 'is-ready' : ''}"><span class="hub-kpi-label">📱 WA Bridge</span><span class="hub-kpi-val">${snap.waReady ? '🟢 Ready' : '⚪ Offline'}</span><span class="hub-kpi-sub">${snap.waReady ? 'Auto-PDF & SMS Live' : 'Scan QR to connect'}</span></div>` +
      `<div class="hub-kpi-card"><span class="hub-kpi-label">⚠️ Tab-Switch</span><span class="hub-kpi-val">${snap.tabSwitchAnyCount || 0} <span style="font-size:0.74rem; color:#dc2626;">(${snap.tabLockLockedCount || 0} locked)</span></span><span class="hub-kpi-sub">1+ switched (3+ locked)</span></div>`;
  }
  const mainTotalBadge = document.getElementById('mainExamTotalBadge');
  const mainPendingBadge = document.getElementById('mainExamPendingBadge');
  const mainDoneBadge = document.getElementById('mainExamDoneBadge');
  if (mainTotalBadge) mainTotalBadge.textContent = `${snap.mainExamTotalCount || 0} Total`;
  if (mainPendingBadge) mainPendingBadge.textContent = `${snap.mainExamPendingCount || 0} Pending`;
  if (mainDoneBadge) mainDoneBadge.textContent = `${snap.mainExamDoneCount || 0} Done`;
  const lockBadge = document.getElementById('tabLockCountBadge');
  const anyBadge = document.getElementById('tabSwitchAnyCountBadge');
  const lockListEl = document.getElementById('tabLockPreviewList');
  const lockedArr = Array.isArray(snap.tabLockLockedStudents) ? snap.tabLockLockedStudents : [];
  const anyArr = Array.isArray(snap.tabSwitchAnyStudents) ? snap.tabSwitchAnyStudents : [];
  if (lockBadge) lockBadge.textContent = `${lockedArr.length} Locked (3+)`;
  if (anyBadge) anyBadge.textContent = `${anyArr.length} Switched (1+)`;
  if (lockListEl) {
    if (anyArr.length === 0) {
      lockListEl.innerHTML = '<div class="hub-list-row"><em>✅ Abhi kisi student ne tab switch nahi kiya hai.</em></div>';
    } else {
      lockListEl.innerHTML = anyArr.map((st, idx) => {
        const tabs = Number(st.maxTabSwitches) || 1;
        return `<div class="hub-list-row">` +
          `<div class="hub-list-row-main"><span style="font-weight:800; opacity:0.65;">${idx + 1}.</span><span class="hub-list-row-name">${escapeHtml(st.name)}</span><span class="hub-list-row-meta">${escapeHtml(st.quid)} • Sec ${escapeHtml(st.section)}</span></div>` +
          `<span class="hub-row-pill ${tabs >= 3 ? 'red' : 'amber'}">${tabs}x tab</span>` +
        `</div>`;
      }).join('');
    }
  }
  const topTenBadge = document.getElementById('topTenCountBadge');
  const topTenListEl = document.getElementById('topTenPreviewList');
  const topTenArr = Array.isArray(snap.topTenStudents) ? snap.topTenStudents : [];
  if (topTenBadge) topTenBadge.textContent = `Top ${topTenArr.length}`;
  if (topTenListEl) {
    if (topTenArr.length === 0) {
      topTenListEl.innerHTML = '<div class="hub-list-row"><em>Abhi koi Top 10 record available nahi hai.</em></div>';
    } else {
      topTenListEl.innerHTML = topTenArr.map(st => {
        const medal = st.rank === 1 ? '🥇' : (st.rank === 2 ? '🥈' : (st.rank === 3 ? '🥉' : '🏅'));
        return `<div class="hub-list-row">` +
          `<div class="hub-list-row-main"><span>${medal}</span><span class="hub-list-row-name">#${st.rank} ${escapeHtml(st.name)}</span><span class="hub-list-row-meta">${escapeHtml(st.quid)} • Sec ${escapeHtml(st.section)} • Avg ${st.avgPercent}%</span></div>` +
          `<span class="hub-row-pill gold">${st.bestScore}/${st.bestTotal} (${st.bestPercent}%)</span>` +
        `</div>`;
      }).join('');
    }
  }
  const perfSubjSel = document.getElementById('perfSubjectFilter');
  if (perfSubjSel && Array.isArray(snap.availableSubjects)) {
    const prevVal = snap.selectedSubject || perfSubjSel.value || 'ALL';
    perfSubjSel.innerHTML = '<option value="ALL">All Subjects (Overall)</option>' +
      snap.availableSubjects.map(s => `<option value="${escapeHtml(s.code)}">${escapeHtml(s.label)} (${s.uniqueStudents} students)</option>`).join('');
    perfSubjSel.value = Array.from(perfSubjSel.options).some(o => o.value === prevVal) ? prevVal : 'ALL';
    if (!perfSubjSel.dataset.bound) {
      perfSubjSel.dataset.bound = '1';
      perfSubjSel.addEventListener('change', async () => {
        try {
          const r = await fetchWaBridge(`/api/reminders/status?subject=${encodeURIComponent(perfSubjSel.value || 'ALL')}`);
          if (r && r.ok) renderReminderSnapshot(await r.json());
        } catch (e) {}
      });
    }
  }
  const lowFailBadge = document.getElementById('lowScoreFailedBadge');
  const lowB10Badge = document.getElementById('lowScoreBottom10Badge');
  const lowListEl = document.getElementById('lowScorePreviewList');
  const lowArr = Array.isArray(snap.lowScoreBottom10Students) ? snap.lowScoreBottom10Students : [];
  if (lowFailBadge) lowFailBadge.textContent = `${snap.lowScoreFailedCount || 0} Weak (<40%)`;
  if (lowB10Badge) lowB10Badge.textContent = `${snap.lowScoreBottom10Count || 0} Low (<60%)`;
  if (lowListEl) {
    if (lowArr.length === 0) {
      lowListEl.innerHTML = '<div class="hub-list-row"><em>✅ Koi bhi student low-score category (&lt;60%) mein nahi hai!</em></div>';
    } else {
      lowListEl.innerHTML = lowArr.map(st => {
        const isVeryWeak = st.avgPercent < 40;
        return `<div class="hub-list-row">` +
          `<div class="hub-list-row-main"><span>${isVeryWeak ? '🔴' : '🟡'}</span><span class="hub-list-row-name">#${st.pos} ${escapeHtml(st.name)}</span><span class="hub-list-row-meta">${escapeHtml(st.quid)} • Sec ${escapeHtml(st.section)} • Pass ${st.passedCount}/${st.attemptsCount}</span></div>` +
          `<span class="hub-row-pill ${isVeryWeak ? 'red' : 'sky'}">Avg ${st.avgPercent}%</span>` +
        `</div>`;
      }).join('');
    }
  }
  const elEnabled = document.getElementById('remEnabled');
  const elFreq = document.getElementById('remFrequency');
  const elChan = document.getElementById('remChannel');
  const elProv = document.getElementById('remSmsProvider');
  const elTpl = document.getElementById('remMessageTemplate');
  const elTwFrom = document.getElementById('remTwilioFrom');
  const elHint = document.getElementById('remCredStatusHint');
  if (elEnabled) elEnabled.value = cfg.enabled ? 'true' : 'false';
  if (elFreq) elFreq.value = cfg.frequency || 'weekly';
  if (elChan) elChan.value = cfg.channel || 'whatsapp';
  if (elProv) elProv.value = cfg.smsProvider || 'fast2sms';
  if (elTpl && !elTpl.dataset.dirty) elTpl.value = cfg.messageTemplate || '';
  if (elTwFrom && cfg.twilioFrom) elTwFrom.value = cfg.twilioFrom;
  if (cfg.crPhones && typeof cfg.crPhones === 'object') {
    ['I', 'J', 'L'].forEach(sec => {
      const inp = document.getElementById('crPhone' + sec);
      if (inp && cfg.crPhones[sec]) {
        const d = String(cfg.crPhones[sec]).replace(/\D/g, '');
        inp.value = d.length > 10 ? d.slice(-10) : d;
      }
    });
  }
  if (elHint) {
    const parts = [];
    if (cfg.hasFast2smsKey) parts.push('Fast2SMS Key Saved ✓');
    if (cfg.hasTwilioCreds) parts.push('Twilio Creds Saved ✓');
    elHint.textContent = parts.length ? `(${parts.join(' • ')})` : '(Not configured yet)';
  }
  syncReminderProviderFields();

  const logsEl = document.getElementById('remLogsList');
  if (logsEl) {
    const hist = Array.isArray(snap.recentHistory) ? snap.recentHistory : [];
    if (hist.length === 0) {
      logsEl.innerHTML = '<em>No reminders sent yet.</em>';
    } else {
      logsEl.innerHTML = hist.map(h =>
        `<div style="padding:3px 0; border-bottom:1px dashed var(--clr-border);">` +
        `<strong>${h.status === 'sent' ? '✅' : '❌'} ${escapeHtml(h.name || 'Student')}</strong> (+${escapeHtml(h.phone)}) via <code>${escapeHtml(h.via)}</code> — ${escapeHtml(h.at)}` +
        (h.error ? `<div style="color:#b91c1c;">${escapeHtml(h.error)}</div>` : '') +
        `</div>`
      ).join('');
    }
  }
}

async function openAdminReminderModal() {
  const modal = document.getElementById('adminReminderModal');
  if (!modal) return;
  modal.classList.add('open');
  const elTpl = document.getElementById('remMessageTemplate');
  if (elTpl) delete elTpl.dataset.dirty;
  try {
    const res = await fetchWaBridge('/api/reminders/status');
    if (res && res.ok) {
      renderReminderSnapshot(await res.json());
    }
  } catch (e) {
    setReminderActionStatus('Server unreachable: Start node server.js (start_server.bat) to manage reminders.', true);
  }
}

window.sendMainExam40RemindersUi = async function(isTest, scope = 'all') {
  const mode = scope === 'pending' ? 'pending' : 'all';
  const statusEl = document.getElementById('mainExamActionStatus');
  const btnAll = document.getElementById('btnMainExamSendAll');
  const btnPend = document.getElementById('btnMainExamSendPending');
  const btnTest = document.getElementById('btnMainExamSendTest');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fee2e2' : '#dcfce7';
    statusEl.style.color = isErr ? '#991b1b' : '#166534';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  try {
    const testPhone = isTest ? (document.getElementById('remTestPhone')?.value.trim() || '') : '';
    if (isTest && testPhone.replace(/\D/g, '').length < 10) {
      setSt('Pehle upar Test box mein valid 10-digit mobile number daalein.', true);
      return;
    }
    if (!isTest) {
      const badgeId = mode === 'pending' ? 'mainExamPendingBadge' : 'mainExamTotalBadge';
      const badgeTxt = (document.getElementById(badgeId)?.textContent || '').trim();
      if (/^0\b/.test(badgeTxt)) {
        setSt(mode === 'pending' ? '✅ Sabhi students ne Main Exam (40 Marks) attempt kar liya hai!' : 'ℹ️ Abhi koi student phone number available nahi hai.', false);
        return;
      }
      const confirmMsg = mode === 'pending'
        ? `Kya aap sabhi PENDING students (${badgeTxt}) ko Front-End 40 Marks MAIN EXAM ka WhatsApp/SMS reminder abhi bhejna chahte hain?`
        : `Kya aap SABHI students (${badgeTxt}) ko Front-End 40 Marks MAIN EXAM ka WhatsApp/SMS reminder abhi bhejna chahte hain?`;
      if (!confirm(confirmMsg)) return;
    }
    if (btnAll) btnAll.disabled = true;
    if (btnPend) btnPend.disabled = true;
    if (btnTest) btnTest.disabled = true;
    setSt(
      isTest
        ? '⏳ Sample Main Quiz (40 Marks) reminder bheja ja raha hai...'
        : (mode === 'pending' ? '⏳ Pending students ko Main Quiz reminder bheja ja raha hai...' : '⏳ ALL students ko Main Quiz (40 Marks) reminder bheja ja raha hai...'),
      false
    );
    const res = await fetchWaBridge('/api/main-exam-reminder/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testPhone, scope: mode })
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    if (data && data.status === 'ok') {
      const errDetail = (data.details && data.details[0] && data.details[0].error) ? ` (${data.details[0].error})` : '';
      setSt(`Done! Sent: ${data.sent}, Failed: ${data.failed} (Targeted: ${data.targeted})${data.failed ? errDetail : ''}`, data.sent === 0 && data.failed > 0);
    } else {
      setSt(data?.message || 'Send failed.', true);
    }
  } catch (e) {
    setSt('Error: ' + e.message, true);
  } finally {
    if (btnAll) btnAll.disabled = false;
    if (btnPend) btnPend.disabled = false;
    if (btnTest) btnTest.disabled = false;
  }
};

window.sendTabLockReexamAlertsUi = async function(isTest, scope = 'locked') {
  const mode = scope === 'any' ? 'any' : 'locked';
  const statusEl = document.getElementById('tabLockActionStatus');
  const btnAll = document.getElementById('btnTabLockSendAll');
  const btnAny = document.getElementById('btnTabSwitchAnySendAll');
  const btnTest = document.getElementById('btnTabLockSendTest');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fee2e2' : '#dcfce7';
    statusEl.style.color = isErr ? '#991b1b' : '#166534';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  try {
    const testPhone = isTest ? (document.getElementById('remTestPhone')?.value.trim() || '') : '';
    if (isTest && testPhone.replace(/\D/g, '').length < 10) {
      setSt('Pehle upar Test box mein valid 10-digit mobile number daalein.', true);
      return;
    }
    if (!isTest) {
      const badgeId = mode === 'any' ? 'tabSwitchAnyCountBadge' : 'tabLockCountBadge';
      const badgeTxt = (document.getElementById(badgeId)?.textContent || '').trim();
      if (/^0\b/.test(badgeTxt)) {
        setSt(mode === 'any' ? '✅ Kisi student ne tab switch nahi kiya hai.' : '✅ Abhi koi student tab-switch locked (3+) nahi hai.', false);
        return;
      }
      const confirmMsg = mode === 'any'
        ? `Kya aap UN SABHI students (${badgeTxt}) ko ek saath WhatsApp/SMS bhejna chahte hain jinhone 1 ya zyada baar tab switch kiya hai?`
        : `Kya aap sabhi tab-switch locked students (${badgeTxt}) ko dobara exam (Re-Exam) dene ka WhatsApp/SMS abhi bhejna chahte hain?`;
      if (!confirm(confirmMsg)) return;
    }
    if (btnAll) btnAll.disabled = true;
    if (btnAny) btnAny.disabled = true;
    if (btnTest) btnTest.disabled = true;
    setSt(
      isTest
        ? '⏳ Sample Tab-Switch SMS bheja ja raha hai...'
        : (mode === 'any' ? '⏳ ALL tab-switch students (1+) ko SMS bheja ja raha hai...' : '⏳ Tab-switch locked students (3+) ko Re-Exam SMS bheja ja raha hai...'),
      false
    );
    const res = await fetchWaBridge('/api/tab-lock-alert/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testPhone, scope: mode })
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    if (data && data.status === 'ok') {
      const errDetail = (data.details && data.details[0] && data.details[0].error) ? ` (${data.details[0].error})` : '';
      setSt(`Done! Sent: ${data.sent}, Failed: ${data.failed} (Targeted: ${data.targeted})${data.failed ? errDetail : ''}`, data.sent === 0 && data.failed > 0);
    } else {
      setSt(data?.message || 'Send failed.', true);
    }
  } catch (e) {
    setSt('Error: ' + e.message, true);
  } finally {
    if (btnAll) btnAll.disabled = false;
    if (btnAny) btnAny.disabled = false;
    if (btnTest) btnTest.disabled = false;
  }
};

window.sendLowScoreGuidanceUi = async function(isTest, scope = 'failed') {
  const mode = scope === 'bottom10' ? 'bottom10' : 'failed';
  const statusEl = document.getElementById('lowScoreActionStatus');
  const btnFail = document.getElementById('btnLowScoreSendFailed');
  const btnB10 = document.getElementById('btnLowScoreSendBottom10');
  const btnTest = document.getElementById('btnLowScoreSendTest');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fee2e2' : '#dcfce7';
    statusEl.style.color = isErr ? '#991b1b' : '#166534';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  try {
    const testPhone = isTest ? (document.getElementById('remTestPhone')?.value.trim() || '') : '';
    const subjSel = document.getElementById('perfSubjectFilter');
    const subjectCode = subjSel ? (subjSel.value || 'ALL') : 'ALL';
    const subjName = subjSel ? (subjSel.options[subjSel.selectedIndex]?.text || subjectCode) : subjectCode;
    if (isTest && testPhone.replace(/\D/g, '').length < 10) {
      setSt('Pehle upar Test box mein valid 10-digit mobile number daalein.', true);
      return;
    }
    if (!isTest) {
      const badgeId = mode === 'bottom10' ? 'lowScoreBottom10Badge' : 'lowScoreFailedBadge';
      const badgeTxt = (document.getElementById(badgeId)?.textContent || '').trim();
      if (/^0\b/.test(badgeTxt)) {
        setSt('✅ Is category mein abhi koi student nahi hai.', false);
        return;
      }
      const confirmMsg = mode === 'bottom10'
        ? `Subject: ${subjName}\n\nKya aap low-score Bottom 10 students (${badgeTxt}) ko Subject-wise Progress Report Card PDF + motivating guidance bhejna chahte hain?`
        : `Subject: ${subjName}\n\nKya aap bahut kam score wale students (${badgeTxt}) ko Subject-wise Progress Report Card PDF + motivating guidance bhejna chahte hain?`;
      if (!confirm(confirmMsg)) return;
    }
    if (btnFail) btnFail.disabled = true;
    if (btnB10) btnB10.disabled = true;
    if (btnTest) btnTest.disabled = true;
    setSt(
      isTest ? '⏳ Sample Progress Report Card + Guidance bheja ja raha hai...' : '⏳ Students ko Subject-wise Progress Report Card PDF + Guidance bheja ja raha hai...',
      false
    );
    const res = await fetchWaBridge('/api/low-score/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testPhone, scope: mode, subjectCode })
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    if (data && data.status === 'ok') {
      const errDetail = (data.details && data.details.find(d => d.error)?.error) ? ` (${data.details.find(d => d.error).error})` : '';
      setSt(`📈 Done! Sent: ${data.sent}, Failed: ${data.failed} (Targeted: ${data.targeted})${data.failed ? errDetail : ''}`, data.sent === 0 && data.failed > 0);
    } else {
      setSt(data?.message || 'Send failed.', true);
    }
  } catch (e) {
    setSt('Error: ' + e.message, true);
  } finally {
    if (btnFail) btnFail.disabled = false;
    if (btnB10) btnB10.disabled = false;
    if (btnTest) btnTest.disabled = false;
  }
};

window.sendTopTenReportCardsUi = async function(isTest) {
  const statusEl = document.getElementById('topTenActionStatus');
  const btnAll = document.getElementById('btnTopTenSendAll');
  const btnTest = document.getElementById('btnTopTenSendTest');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fee2e2' : '#dcfce7';
    statusEl.style.color = isErr ? '#991b1b' : '#166534';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  try {
    const testPhone = isTest ? (document.getElementById('remTestPhone')?.value.trim() || '') : '';
    const subjSel = document.getElementById('perfSubjectFilter');
    const subjectCode = subjSel ? (subjSel.value || 'ALL') : 'ALL';
    const subjName = subjSel ? (subjSel.options[subjSel.selectedIndex]?.text || subjectCode) : subjectCode;
    if (isTest && testPhone.replace(/\D/g, '').length < 10) {
      setSt('Pehle upar Test box mein valid 10-digit mobile number daalein.', true);
      return;
    }
    if (!isTest) {
      const ok = confirm(`Subject: ${subjName}\n\nKya aap TOP 10 students ko unka Subject-wise A5 Report Card PDF + Best Wishes WhatsApp par abhi bhejna chahte hain?`);
      if (!ok) return;
    }
    if (btnAll) btnAll.disabled = true;
    if (btnTest) btnTest.disabled = true;
    setSt(
      isTest ? '⏳ Sample Top 10 Report Card PDF + Best Wishes bheja ja raha hai...' : '⏳ TOP 10 students ko Subject-wise A5 Report Card PDF + Best Wishes bheja ja raha hai...',
      false
    );
    const res = await fetchWaBridge('/api/top-ten/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testPhone, subjectCode })
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    if (data && data.status === 'ok') {
      const errDetail = (data.details && data.details.find(d => d.error)?.error) ? ` (${data.details.find(d => d.error).error})` : '';
      setSt(`🏆 Done! Sent: ${data.sent}, Failed: ${data.failed} (Targeted: ${data.targeted})${data.failed ? errDetail : ''}`, data.sent === 0 && data.failed > 0);
    } else {
      setSt(data?.message || 'Send failed.', true);
    }
  } catch (e) {
    setSt('Error: ' + e.message, true);
  } finally {
    if (btnAll) btnAll.disabled = false;
    if (btnTest) btnTest.disabled = false;
  }
};

window.sendCrAdminReport = async function(section, crName, inputId) {
  const statusEl = document.getElementById('crReportStatus');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fef2f2' : '#ecfdf5';
    statusEl.style.color = isErr ? '#b91c1c' : '#065f46';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  const inp = document.getElementById(inputId);
  const phone = inp ? inp.value.trim() : '';
  if (phone.replace(/\D/g, '').length < 10) {
    setSt(`⚠️ Please enter a valid 10-digit WhatsApp number for Section ${section} CR.`, true);
    return;
  }
  setSt(`⏳ Sending Section ${section} pending report to ${crName}...`, false);
  try {
    const res = await fetchWaBridge('/api/cr-report/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, crName, phone })
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.status === 'sent') {
      setSt(`✅ Section ${section} Report sent to ${crName} (+${out.to})! Given: ${out.given} | Pending: ${out.pending}`, false);
    } else {
      setSt(`❌ ${out.message || 'Failed to send CR report.'}`, true);
    }
  } catch (e) {
    setSt(`❌ Error: ${e.message}`, true);
  }
};

window.sendAllCrAdminReports = async function() {
  const crs = [
    { label: 'CR1', section: 'I', crName: 'Hariom Kumar', inputId: 'crPhoneI' },
    { label: 'CR2', section: 'J', crName: 'Mr. Aryan Katariya', inputId: 'crPhoneJ' },
    { label: 'CR3', section: 'L', crName: 'Sudhanshu Chauhan', inputId: 'crPhoneL' }
  ];
  const ready = crs.map(c => {
    const inp = document.getElementById(c.inputId);
    const phone = inp ? inp.value.trim() : '';
    return Object.assign({}, c, { phone, valid: phone.replace(/\D/g, '').length >= 10 });
  });
  const toSend = ready.filter(c => c.valid);
  const skipped = ready.filter(c => !c.valid);
  const statusEl = document.getElementById('crReportStatus');
  const setSt = (msg, isErr) => {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.textContent = msg;
    statusEl.style.background = isErr ? '#fef2f2' : '#ecfdf5';
    statusEl.style.color = isErr ? '#b91c1c' : '#065f46';
    statusEl.style.border = `1px solid ${isErr ? '#fca5a5' : '#6ee7b7'}`;
  };
  if (toSend.length === 0) {
    setSt('⚠️ Kam se kam ek CR Admin ka 10-digit WhatsApp number enter karein (CR1 / CR2 / CR3).', true);
    return;
  }
  const summaryNames = toSend.map(c => `${c.label} (${c.crName} - Sec ${c.section})`).join(', ');
  if (!confirm(`Kya aap pending report in CR Admins ko ek saath bhejna chahte hain?\n\n${summaryNames}${skipped.length ? `\n\nSkipped (no number): ${skipped.map(s => s.label).join(', ')}` : ''}`)) {
    return;
  }

  let sent = 0;
  let failed = 0;
  const notes = [];
  setSt(`⏳ Sending reports to ${toSend.length} CR Admin(s)...`, false);

  for (const c of toSend) {
    try {
      const res = await fetchWaBridge('/api/cr-report/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section: c.section, crName: c.crName, phone: c.phone })
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.status === 'sent') {
        sent++;
        notes.push(`✅ ${c.label}: Sent (Given ${out.given} / Pending ${out.pending})`);
      } else {
        failed++;
        notes.push(`❌ ${c.label}: ${out.message || 'Failed'}`);
      }
    } catch (e) {
      failed++;
      notes.push(`❌ ${c.label}: ${e.message}`);
    }
  }
  if (skipped.length) {
    notes.push(`⏭ Skipped (no number): ${skipped.map(s => s.label).join(', ')}`);
  }
  setSt(`Done! Sent: ${sent}, Failed: ${failed} | ${notes.join('  •  ')}`, sent === 0 && failed > 0);
};

function closeAdminReminderModal() {
  const modal = document.getElementById('adminReminderModal');
  if (modal) modal.classList.remove('open');
}

async function saveAdminReminderConfig() {
  try {
    const payload = {
      enabled: document.getElementById('remEnabled')?.value === 'true',
      frequency: document.getElementById('remFrequency')?.value || 'weekly',
      channel: document.getElementById('remChannel')?.value || 'whatsapp',
      smsProvider: document.getElementById('remSmsProvider')?.value || 'fast2sms',
      fast2smsApiKey: document.getElementById('remFast2SmsKey')?.value.trim() || '',
      twilioAccountSid: document.getElementById('remTwilioSid')?.value.trim() || '',
      twilioAuthToken: document.getElementById('remTwilioToken')?.value.trim() || '',
      twilioFrom: document.getElementById('remTwilioFrom')?.value.trim() || '',
      messageTemplate: document.getElementById('remMessageTemplate')?.value.trim() || ''
    };
    const res = await fetchWaBridge('/api/reminders/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    setReminderActionStatus('✅ Reminder settings saved! Background scheduler ' + (payload.enabled ? 'ENABLED.' : 'paused.'), false);
  } catch (e) {
    setReminderActionStatus('Failed to save settings: ' + e.message, true);
  }
}

async function triggerAdminReminderRun(isTest, forceAll = false) {
  try {
    const testPhone = isTest ? (document.getElementById('remTestPhone')?.value.trim() || '') : '';
    if (isTest && testPhone.replace(/\D/g, '').length < 10) {
      setReminderActionStatus('Please enter a valid 10-digit mobile number for test.', true);
      return;
    }
    if (!isTest && forceAll) {
      const ok = confirm('Kya aap sabhi students ko ek saath MCQ Practice reminder message abhi bhejna chahte hain?');
      if (!ok) return;
    }
    setReminderActionStatus(
      isTest ? '⏳ Sending test reminder...' : (forceAll ? '⏳ Sabhi students ko MCQ Practice alert bheja ja raha hai...' : '⏳ Sending reminders to due students...'),
      false
    );
    const res = await fetchWaBridge('/api/reminders/run-now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testPhone, force: !!forceAll })
    });
    const data = await res.json();
    if (data && data.snapshot) renderReminderSnapshot(data.snapshot);
    if (data && data.status === 'ok') {
      const errDetail = (data.details && data.details[0] && data.details[0].error) ? ` (${data.details[0].error})` : '';
      setReminderActionStatus(`Done! Sent: ${data.sent}, Failed: ${data.failed} (Targeted: ${data.targeted})${data.failed ? errDetail : ''}`, data.sent === 0 && data.failed > 0);
    } else {
      setReminderActionStatus(data?.message || 'Reminder run finished.', data?.status === 'error');
    }
  } catch (e) {
    setReminderActionStatus('Reminder run failed: ' + e.message, true);
  }
}

async function refreshAdminWaStatus() {
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetchWaBridge('/api/whatsapp/status');
    if (!res || !res.ok) return null;
    const data = await res.json();
    updateAdminWaButtonUi(data);
    renderAdminWaQrModalState(data);
    return data;
  } catch (e) {
    if (isStaticHostedSite()) {
      updateAdminWaButtonUi({ status: 'direct_mode' });
    }
    return null;
  }
}

function renderAdminWaQrModalState(data) {
  if (!data || !dom.adminWaQrModal) return;
  if (dom.adminWaQrStatus) {
    if (data.status === 'ready') {
      dom.adminWaQrStatus.textContent = `\u{2705} WhatsApp Connected! (${data.phoneName || ''} +${data.phoneNumber || ''})`;
    } else if (data.status === 'qr') {
      dom.adminWaQrStatus.textContent = '\u{1f4f7} Neeche wala QR Code apne WhatsApp se scan karein!';
    } else if (data.status === 'error') {
      dom.adminWaQrStatus.textContent = `\u{274c} ${data.lastError || 'Connection error. Dubara try karein.'}`;
    } else {
      dom.adminWaQrStatus.textContent = '\u{23f3} WhatsApp Web QR load ho raha hai (5-10 sec)...';
    }
  }
  if (dom.adminWaQrBox && dom.adminWaQrImage) {
    if (data.status === 'qr' && data.qrDataUrl) {
      dom.adminWaQrImage.src = data.qrDataUrl;
      dom.adminWaQrBox.style.display = 'flex';
    } else {
      dom.adminWaQrBox.style.display = 'none';
    }
  }
  if (dom.btnAdminWaLogout) {
    dom.btnAdminWaLogout.style.display = data.status === 'ready' ? 'inline-flex' : 'none';
  }
  if (data.status === 'ready') {
    stopAdminWaQrPoll();
    if (_pendingWaPdfSend) {
      const pending = _pendingWaPdfSend;
      _pendingWaPdfSend = null;
      closeAdminWaQrModal();
      window.sendAdminResultPdfOnWhatsApp(pending.id, pending.record);
    }
  }
}

function stopAdminWaQrPoll() {
  if (_waQrPollTimer) {
    clearInterval(_waQrPollTimer);
    _waQrPollTimer = null;
  }
}

async function openAdminWaQrModal() {
  if (!requireSuperAdmin()) return;
  if (dom.adminWaQrModal) dom.adminWaQrModal.classList.add('active', 'open');
  if (dom.adminWaBridgeUrlInput) {
    const port = (typeof window !== 'undefined' && window.location) ? String(window.location.port || '') : '';
    const isLiveServer = port === '5500' || port === '5501' || port === '5502';
    dom.adminWaBridgeUrlInput.value = getSavedWaBridgeUrl() || ((isStaticHostedSite() || isLiveServer) ? 'http://localhost:3000' : window.location.origin);
  }
  try {
    const res = await fetchWaBridge('/api/whatsapp/connect', { method: 'POST' });
    if (res && res.ok) {
      const data = await res.json();
      updateAdminWaButtonUi(data);
      renderAdminWaQrModalState(data);
      if (dom.adminWaQrHelp) {
        dom.adminWaQrHelp.innerHTML = 'Apne phone mein <strong>WhatsApp → Linked Devices → Link a Device</strong> kholkar QR scan karein.<br>Ek baar scan hone ke baad har student ko <strong>1 click mein ONLY PDF</strong> automatic send hoga!';
      }
    } else {
      if (dom.adminWaQrBox) dom.adminWaQrBox.style.display = 'none';
      if (dom.adminWaQrStatus) {
        dom.adminWaQrStatus.textContent = '\u{274c} QR engine chalu nahi hai — start_server.bat double-click karein, phir 1-Time QR yahin show hoga.';
      }
      return;
    }
  } catch (e) {
    if (dom.adminWaQrBox) dom.adminWaQrBox.style.display = 'none';
    if (isStaticHostedSite()) {
      updateAdminWaButtonUi({ status: 'direct_mode' });
      if (dom.adminWaQrStatus) {
        dom.adminWaQrStatus.textContent = '\u{2139}\u{fe0f} GitHub Online Mode Active — Bina QR ke bhi PDF Send Ready hai!';
      }
      if (dom.adminWaQrHelp) {
        dom.adminWaQrHelp.innerHTML = `
          GitHub Pages ek static hosting hai (is par Node.js QR bridge nahi chalta), lekin <strong>2 aasan tarike</strong> hain:<br>
          <strong>1) Abhi Seedha Send Karein (Bina Server):</strong> Close dabakar kisi bhi <strong>📲 Send</strong> button par click karein — student ka <strong>Official PDF</strong> download/share hokar sidha WhatsApp chat khol dega!<br>
          <strong>2) 1-Click Auto Background Send:</strong> PC par <code>start_server.bat</code> chalakar <a href="http://localhost:3000" target="_blank" style="color:var(--clr-blue); font-weight:700;">http://localhost:3000</a> kholein, ya upar <strong>https:// Bridge URL</strong> daalkar Connect karein.
        `;
      }
    } else if (dom.adminWaQrStatus) {
      dom.adminWaQrStatus.textContent = '\u{274c} Local server (port 3000) chal nahi raha. start_server.bat ya node server.js start karein.';
    }
    return;
  }
  stopAdminWaQrPoll();
  _waQrPollTimer = setInterval(async () => {
    if (!dom.adminWaQrModal || !dom.adminWaQrModal.classList.contains('open')) {
      stopAdminWaQrPoll();
      return;
    }
    await refreshAdminWaStatus();
  }, 2000);
  if (_waQrPollTimer && typeof _waQrPollTimer.unref === 'function') _waQrPollTimer.unref();
}

function closeAdminWaQrModal() {
  stopAdminWaQrPoll();
  if (dom.adminWaQrModal) dom.adminWaQrModal.classList.remove('active', 'open');
}

async function disconnectAdminWaBridge() {
  if (!confirm('Kya aap sach mein WhatsApp QR bridge disconnect karna chahte hain? (Dobara QR scan karna padega)')) return;
  try {
    await fetchWaBridge('/api/whatsapp/logout', { method: 'POST' });
  } catch (e) {}
  await refreshAdminWaStatus();
}

window.sendAdminResultPdfOnWhatsApp = async function(id, directRecord = null, explicitAllRecords = null) {
  if (!requireSuperAdmin()) return;
  const all = getStoredSubmissions();
  const record = directRecord || all.find(s => Number(s.id) === Number(id));
  if (!record) {
    alert('\u{26a0}\u{fe0f} Student record nahi mila!');
    return;
  }
  const waPhone = normalizeWhatsAppDigits(record.phone);
  if (!waPhone) {
    alert('\u{26a0}\u{fe0f} Is student ka valid 10-digit WhatsApp number saved nahi hai!');
    return;
  }

  const dedupKeys = getWaStudentDedupKeys(record, waPhone);
  if (dedupKeys.some(k => _waInFlightKeys.has(k))) {
    showAdminWaPdfToast(`\u{23f3} ${record.name || 'Student'} (+${waPhone}) ko PDF already send ho raha hai...`);
    return;
  }

  const normQuid = String(record.quid || '').trim().toLowerCase();
  const sameStudentQuizzes = (Array.isArray(explicitAllRecords) && explicitAllRecords.length)
    ? explicitAllRecords
    : (normQuid ? all.filter(s => String(s.quid || '').trim().toLowerCase() === normQuid) : [record]);

  dedupKeys.forEach(k => _waInFlightKeys.add(k));
  showAdminWaPdfToast(`\u{23f3} ${record.name || 'Student'} ka PDF banakar WhatsApp (+${waPhone}) par bhej rahe hain...`);

  try {
    const res = await fetchWaBridge('/api/whatsapp/send-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ record, allRecords: sameStudentQuizzes })
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.status === 'sent') {
      showAdminWaPdfToast(`\u{2705} Official PDF (${out.fileName}) sidha ${record.name || 'Student'} (+${out.to}) ke WhatsApp par SEND ho gaya!`);
      refreshAdminWaStatus();
      return;
    }
    if (res.ok && out.status === 'already_sending') {
      showAdminWaPdfToast(`\u{23f3} ${record.name || 'Student'} (+${waPhone}) ko PDF already send ho raha hai...`);
      return;
    }
    if (out.status === 'needs_qr') {
      _pendingWaPdfSend = { id, record };
      openAdminWaQrModal();
      return;
    }
    alert(`\u{274c} WhatsApp PDF send fail: ${out.message || 'Unknown error'}`);
  } catch (err) {
    // Cloud / GitHub Pages website fallback when localhost:3000 server bridge is offline
    try {
      const pdfBlob = generateStudentResultPdfBlob(record, sameStudentQuizzes);
      const fileName = getStudentPdfFilename(record);
      const canNativeFileShare = typeof navigator !== 'undefined'
        && typeof navigator.share === 'function'
        && typeof navigator.canShare === 'function'
        && typeof File === 'function';

      if (canNativeFileShare) {
        try {
          const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
          if (navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({ files: [pdfFile], title: fileName });
            showAdminWaPdfToast(`\u{2705} Official PDF (${fileName}) share panel khul gaya — WhatsApp (+${waPhone}) select karke send karein!`);
            return;
          }
        } catch (shareErr) {}
      }

      triggerPdfBlobDownload(pdfBlob, fileName);
      const waChatUrl = `https://wa.me/${waPhone}`;
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        window.open(waChatUrl, '_blank', 'noopener,noreferrer');
      }
      showAdminWaPdfToast(`\u{1f4c4} PDF download ho gaya (${fileName}) aur +${waPhone} ki WhatsApp chat khul rahi hai — bas downloaded PDF attach kar dein! (Auto 1-click send ke liye PC par start_server.bat run karein)`);
    } catch (fallbackErr) {
      alert('\u{274c} WhatsApp PDF fallback error: ' + (fallbackErr.message || 'Unknown error'));
    }
  } finally {
    dedupKeys.forEach(k => _waInFlightKeys.delete(k));
  }
};

window.sendAdminResultWhatsApp = window.sendAdminResultPdfOnWhatsApp;

window.viewAdminRecord = function(id) {
  if (!requireSuperAdmin()) return;
  const record = getStoredSubmissions().find(s => Number(s.id) === Number(id));
  if (!record) {
    alert('⚠️ Student record nahi mila!');
    return;
  }
  _activeAdminInspectRecord = record;
  updateAdminDetailWaButton(record);

  if (dom.adminDetailHeaderTitle) {
    const nickBadge = record.nickname ? ` \u2022 ${record.avatar || '\u{1f60e}'} "${record.nickname}"` : '';
    dom.adminDetailHeaderTitle.textContent = `📄 ${record.name || 'Student'}${nickBadge} (${record.quid || 'N/A'}) — Sec ${record.section || 'I'}`;
  }
  if (dom.adminDetailSubTitle) {
    dom.adminDetailSubTitle.textContent = `${record.subjectFull || record.subject || 'Quiz'} • ${record.timestamp || ''}`;
  }
  if (dom.adminDetailMeta) {
    const total = record.total || (record.detailedReview ? record.detailedReview.length : 0);
    const pct = record.percent !== undefined ? record.percent : (record.pct || 0);
    dom.adminDetailMeta.innerHTML = `
      <div class="detail-meta-box"><small>Score</small><strong>${record.score !== undefined ? record.score : 0} / ${total} (${pct}%)</strong></div>
      <div class="detail-meta-box"><small>Status</small><strong>${escapeHtml(record.status || '—')}</strong></div>
      <div class="detail-meta-box"><small>WhatsApp Phone</small><strong>${escapeHtml(record.phone || '—')}</strong></div>
      <div class="detail-meta-box"><small>Time &amp; XP</small><strong>${escapeHtml(record.timeTaken || '—')} • ${record.xp || 0} XP</strong></div>
      <div class="detail-meta-box"><small>Tab Switches</small><strong>${record.tabSwitches || 0} logged</strong></div>
      <div class="detail-meta-box"><small>Saved Questions</small><strong>${Array.isArray(record.detailedReview) ? record.detailedReview.length : 0} Qs</strong></div>
    `;
  }
  if (dom.adminDetailFilters) {
    dom.adminDetailFilters.querySelectorAll('.detail-filter-chip').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-filter') === 'all');
    });
  }
  renderAdminDetailQuestions(record, 'all');
  if (dom.adminStudentDetailModal) dom.adminStudentDetailModal.classList.add('active', 'open');
};

window.deleteAdminRecord = function(id) {
  if (!requireSuperAdmin()) return;
  if (!confirm('⚠️ Kya aap is student ka record PERMANENTLY delete karna chahte hain? (Ye refresh / sync ke baad bhi wapas nahi aayega)')) return;
  const all = getStoredSubmissions();
  const target = all.find(s => Number(s.id) === Number(id)) || null;
  const tSig = target ? makeClientDeleteSig(target) : '';
  const delStore = loadLocalDeletedStore();
  if (id !== undefined && id !== null && !isSyntheticFallbackId(id)) delStore.ids.push(String(id));
  if (target) {
    if (tSig) delStore.sigs.push(tSig);
    if (target.id !== undefined && target.id !== null && !isSyntheticFallbackId(target.id)) delStore.ids.push(String(target.id));
  }
  saveLocalDeletedStore(delStore);

  const list = all.filter(s => Number(s.id) !== Number(id) && (!tSig || makeClientDeleteSig(s) !== tSig));
  saveStoredSubmissions(list);

  // Permanently delete on server (students_database.json + google_sheet_snapshot.json + deleted_records.json)
  if (typeof fetch === 'function' && !isStaticHostedSite()) {
    fetch(`${getLocalApiBase()}/api/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, record: target })
    })
      .then(r => {
        if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : 'ERR'));
        return r.json();
      })
      .then(() => {
        if (typeof showAdminWaPdfToast === 'function') {
          showAdminWaPdfToast(`🗑️ ${target && target.name ? target.name : 'Record'} permanently delete ho gaya!`);
        }
      })
      .catch(() => {
        if (typeof showAdminWaPdfToast === 'function') {
          showAdminWaPdfToast('⚠️ Sirf browser se delete hua — local server (port 3000) chalakar dobara check karein.', true);
        }
      });
  }
};

function addAdminDemoStudent() {
  if (!requireSuperAdmin()) return;
  const demoNames = ['Rahul Sharma', 'Priya Patel', 'Aman Verma', 'Sneha Gupta', 'Rohit Singh', 'Ananya Roy'];
  const demoSections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  const demoSubjects = [
    'CS31105 • All Units (I–V)',
    'CS31101 • Unit I',
    'CS32104 • Unit II',
    'CS33201 • All Units (I–V)',
    'CS35302 • Unit III'
  ];
  const randName = demoNames[Math.floor(Math.random() * demoNames.length)];
  const randSec = demoSections[Math.floor(Math.random() * demoSections.length)];
  const randScore = Math.floor(Math.random() * 36) + 15;
  const randPct = Math.round((randScore / QUIZ_QUESTION_LIMIT) * 100);
  const isPassed = randPct >= 40;
  const randQuid = 'QUID-' + Math.floor(100 + Math.random() * 900);
  const randPhone = '+91987' + Math.floor(1000000 + Math.random() * 9000000);

  const newRecord = {
    id: Date.now(),
    timestamp: new Date().toLocaleString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    }),
    quid: randQuid,
    name: randName,
    section: randSec,
    phone: randPhone,
    subject: demoSubjects[Math.floor(Math.random() * demoSubjects.length)],
    score: randScore,
    total: QUIZ_QUESTION_LIMIT,
    percent: randPct,
    status: isPassed ? 'PASSED' : 'FAILED',
    timeTaken: `${Math.floor(Math.random() * 30) + 10}m ${Math.floor(Math.random() * 60)}s`,
    tabSwitches: Math.floor(Math.random() * 3)
  };

  const list = getStoredSubmissions();
  list.unshift(newRecord);
  saveStoredSubmissions(list);
}

function clearAllAdminRecords() {
  if (!requireSuperAdmin()) return;
  const list = getStoredSubmissions();
  if (list.length === 0) {
    alert('Sheet already empty hai.');
    return;
  }
  if (confirm('⚠️ Warning: Kya aap sach mein poora data PERMANENTLY clear karna chahte hain? (Refresh / sync ke baad bhi wapas nahi aayega)')) {
    const delStore = loadLocalDeletedStore();
    list.forEach(r => {
      if (r && r.id !== undefined && r.id !== null && !isSyntheticFallbackId(r.id)) delStore.ids.push(String(r.id));
      const sig = makeClientDeleteSig(r);
      if (sig) delStore.sigs.push(sig);
    });
    saveLocalDeletedStore(delStore);
    saveStoredSubmissions([]);
    if (typeof fetch === 'function' && !isStaticHostedSite()) {
      fetch(`${getLocalApiBase()}/api/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearAll: true, records: list })
      }).catch(() => {});
    }
  }
}

function exportAdminCSV() {
  if (!requireSuperAdmin()) return;
  const submissions = getStoredSubmissions();
  if (submissions.length === 0) {
    alert('Export karne ke liye koi data nahi hai!');
    return;
  }
  const headers = ['Row Number', 'Date & Time', 'Quiz ID (QUID)', 'Student Name', 'Section', 'WhatsApp Phone', 'Subject', 'Score', 'Total Questions', 'Percentage', 'Status', 'Time Taken', 'Tab Switches'];
  const rows = [headers];
  submissions.forEach((item, index) => {
    rows.push([
      index + 1,
      `"${(item.timestamp || '').replace(/"/g, '""')}"`,
      `"${(item.quid || '').replace(/"/g, '""')}"`,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      `"${(item.section || '').replace(/"/g, '""')}"`,
      `"${(item.phone || '').replace(/"/g, '""')}"`,
      `"${(item.subject || 'HTML & CSS').replace(/"/g, '""')}"`,
      item.score !== undefined ? item.score : 0,
      item.total || 100,
      `"${(item.percent || item.pct || 0)}%"`,
      `"${(item.status || '').replace(/"/g, '""')}"`,
      `"${(item.timeTaken || '').replace(/"/g, '""')}"`,
      item.tabSwitches || 0
    ]);
  });
  const csvContent = '\uFEFF' + rows.map(e => e.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CrazyCoding_Students_Spreadsheet_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportAdminJSON() {
  if (!requireSuperAdmin()) return;
  const submissions = getStoredSubmissions();
  if (submissions.length === 0) {
    alert('Export karne ke liye koi data nahi hai!');
    return;
  }
  const dataToExport = {
    exportedAt: new Date().toISOString(),
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    portal: "CrazyCoding Quiz Practice",
    totalSubmissions: submissions.length,
    submissions: submissions
  };
  const jsonStr = JSON.stringify(dataToExport, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CrazyCoding_Students_Data_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function openAdminJsonViewer() {
  if (!requireSuperAdmin()) return;
  const submissions = getStoredSubmissions();
  const dataToExport = {
    portal: "CrazyCoding Quiz Practice",
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    total: submissions.length,
    submissions: submissions
  };
  if (dom.adminRawJsonBox) {
    dom.adminRawJsonBox.textContent = JSON.stringify(dataToExport, null, 2);
  }
  if (dom.adminJsonModal) dom.adminJsonModal.classList.add('active', 'open');
}

function importAdminJSON(e) {
  if (!requireSuperAdmin()) return;
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(event.target.result);
      const newItems = Array.isArray(parsed) ? parsed : (parsed.submissions || []);
      if (!Array.isArray(newItems) || newItems.length === 0) {
        alert('❌ File mein koi valid student submissions nahi mile!');
        return;
      }
      const list = getStoredSubmissions();
      let addedCount = 0;
      newItems.forEach(item => {
        const exists = list.some(s => (s.id && s.id === item.id) || (s.quid === item.quid && s.name === item.name));
        if (!exists) {
          list.push(item);
          addedCount++;
        }
      });
      saveStoredSubmissions(list);
      alert(`✅ Success: ${addedCount} student records JSON file se successfully load ho gaye!`);
    } catch (err) {
      alert('❌ Invalid JSON file format!');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

/* ════════════════════════════════════════════════════════════
   21.  INIT
════════════════════════════════════════════════════════════ */
function syncSemQuickStrip() {
  const strip = document.getElementById('semQuickStrip');
  if (!strip || !dom.studentSemester) return;
  const val = dom.studentSemester.value || 'ALL';
  strip.querySelectorAll('.sem-chip').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sem') === val);
  });
}

function updateLiveSessionTerminal() {
  const codeEl = document.getElementById('liveSessionCode');
  if (!codeEl) return;
  const nameVal = dom.studentName && dom.studentName.value.trim() ? dom.studentName.value.trim() : 'Future Developer';
  const displayStudent = nameVal;
  const secVal  = dom.studentSection && dom.studentSection.value ? `Sec ${dom.studentSection.value}` : 'Any Sec';
  const rawSem = dom.studentSemester ? dom.studentSemester.value : 'ALL';
  const semVal = rawSem === 'ALL'
    ? 'All (Sem 1-8 & 10/11/12)'
    : ((rawSem === '10' || rawSem === '11' || rawSem === '12') ? `Class ${rawSem}` : `Semester ${rawSem}`);
  const subjCode = dom.studentSubject ? dom.studentSubject.value : '';
  const subjMeta = subjCode && typeof getCatalogEntry === 'function' ? getCatalogEntry(subjCode) : null;
  const subjLabel = subjMeta ? `${subjMeta.code} • ${subjMeta.title.slice(0, 26)}` : 'Select a Subject...';
  const unitVal = dom.studentUnit ? dom.studentUnit.value : '';
  let poolStr = 'Pick Unit / All';
  if (subjCode && unitVal && typeof getPoolCountForSelection === 'function') {
    const subjKeys = getSubjectUnitKeys(subjCode);
    const isChapterMode = isChapterBasedSubject(subjCode);
    const isMain40 = (subjCode === 'CS31105' && unitVal === MAIN_EXAM_40_KEY);
    const isAll = unitVal === 'all' || unitVal === 'cbt100' || isMain40;
    const unitKeys = isAll ? subjKeys : [unitVal];
    const main40Cnt = isMain40 ? _ccqSecure.getUnitCount(subjCode, MAIN_EXAM_40_KEY) : 0;
    const cnt = main40Cnt > 0 ? main40Cnt : getPoolCountForSelection(subjCode, unitKeys);
    const limit = isMain40 ? MAIN_EXAM_40_MARKS : (unitVal === 'cbt100' ? 100 : (typeof QUIZ_QUESTION_LIMIT !== 'undefined' ? QUIZ_QUESTION_LIMIT : 50));
    const draw = Math.min(limit, cnt);
    poolStr = isMain40
      ? `Main Exam (${draw} Marks • Answers Hidden)`
      : `${unitVal === 'cbt100' ? 'All Units CBT' : (unitVal === 'all' ? (isChapterMode ? `All ${subjKeys.length} Chapters` : 'All 5 Units') : getUnitDisplayLabel(subjCode, unitVal))} (${draw} / ${cnt} MCQs)`;
  }
  const statusStr = subjCode && unitVal ? 'READY_TO_COOK ⚡' : 'CONFIGURING_SESSION...';

  codeEl.innerHTML =
    `<span class="tk-kw">const</span> <span class="tk-var">session</span> = {\n` +
    `  <span class="tk-key">student</span>:  <span class="tk-str">"${escapeHtml(displayStudent)} (${escapeHtml(secVal)})"</span>,\n` +
    `  <span class="tk-key">semester</span>: <span class="tk-str">"${escapeHtml(semVal)}"</span>,\n` +
    `  <span class="tk-key">subject</span>:  <span class="tk-str">"${escapeHtml(subjLabel)}"</span>,\n` +
    `  <span class="tk-key">drill</span>:    <span class="tk-str">"${escapeHtml(poolStr)}"</span>,\n` +
    `  <span class="tk-key">status</span>:   <span class="tk-hi">"${escapeHtml(statusStr)}"</span>\n` +
    `};`;

  const termBox = codeEl.closest ? codeEl.closest('.hero-code-terminal') : null;
  if (termBox) {
    termBox.classList.add('term-flash');
    setTimeout(() => termBox.classList.remove('term-flash'), 380);
  }
}

function initSpotlightCards() {
  if (typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll('.spotlight-card').forEach(card => {
    if (!card || typeof card.addEventListener !== 'function') return;
    card.addEventListener('mousemove', e => {
      if (typeof card.getBoundingClientRect !== 'function' || !card.style || typeof card.style.setProperty !== 'function') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function initHeroTicker() {
  const el = document.getElementById('heroLiveTicker');
  if (!el) return;
  const phrases = [
    'C++ • Python • DSA • Web • AI/ML',
    'Code Output & Error-Finding Drills ⚡',
    '156 CSE Subjects • Sem 1 to Sem 8',
    '50 Random MCQs • Instant Analytics 🔥',
  ];
  let idx = 0;
  setInterval(() => {
    el.classList.add('ticker-swap');
    setTimeout(() => {
      idx = (idx + 1) % phrases.length;
      el.textContent = phrases[idx];
      el.classList.remove('ticker-swap');
    }, 260);
  }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  cacheDom();
  initTheme();
  initSoundMode();
  initAutoNextMode();
  initHeroTicker();
  initSpotlightCards();
  populateSubjectDropdown();
  syncSemQuickStrip();
  updateLiveSessionTerminal();
  wireEvents();
  checkActiveQuizSession();
  refreshServerPublicBaseUrl();
  let restoreAdmin = false;
  try {
    restoreAdmin = isAdminAuthenticated() && sessionStorage.getItem('crazycoding_admin_screen_active_v1') === 'true';
  } catch (e) {}
  if (restoreAdmin) {
    applyAdminRoleUi();
    showScreen('admin');
    renderAdminDashboard();
    ensureSectionRosterLoaded();
    syncSubmissionsFromServer();
  } else {
    showScreen('details');
  }

  // Direct PDF link support (?resultPdf=QUID)
  try {
    const params = new URLSearchParams(window.location.search || '');
    const sharedQuid = (params.get('resultPdf') || '').trim();
    if (sharedQuid) {
      openStudentResultsModal(false);
      if (dom.myResultsQuidInput) dom.myResultsQuidInput.value = sharedQuid;
      fetchAndRenderStudentResults();
    }
  } catch (e) {}
});
