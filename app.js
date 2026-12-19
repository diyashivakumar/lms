(() => {
  const root = document.getElementById('app');
  const USER = window.USER_PROFILE;
  const SYLLABUS = window.CIE3_SYLLABUS;
  const CONTESTS = window.CONTESTS;
  const QUESTIONS = window.CIE3_QUESTIONS;
  const STORAGE_KEY = 'bmsce-lms-cie3-v2';

  const freshState = () => ({
    startedAt: null,
    submitted: false,
    submittedAt: null,
    currentIndex: 0,
    language: 'python',
    fontSize: 13,
    codes: Object.fromEntries(
      QUESTIONS.map((q) => [q.id, { ...q.starterByLang }])
    ),
    passed: {},
    history: []
  });

  let state = freshState();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && raw.codes) {
      state = { ...freshState(), ...raw };
    }
  } catch {}

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  };

  // Views: 'dashboard' | 'contests' | 'exam' | 'submitted'
  let currentView = 'dashboard';
  let consoleTab = 'samples';
  let consoleResult = null;
  let consoleExpanded = false;
  let customInput = '';
  let running = false;
  let worker = null;
  let workerTimeout = null;
  let timerInterval = null;
  let modalState = null;
  let toastMessage = '';
  let toastTimer = null;
  let splitLeftPct = 48;
  let editorMaximized = false;
  let enteredFullscreen = false;
  let showReconnectBanner = true;

  // Monaco editor instance
  let monacoReady = false;
  let monacoLoading = false;
  let monacoEditor = null;
  let monacoModels = {};

  const esc = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);

  const icon = (name, size = 16) => {
    const props = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    const paths = {
      home: `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
      book: `<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>`,
      userPlus: `<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>`,
      fileCode: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>`,
      clipboard: `<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>`,
      video: `<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>`,
      puzzle: `<path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/>`,
      swords: `<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>`,
      history: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>`,
      trophy: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`,
      lineChart: `<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>`,
      barChart: `<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>`,
      mic: `<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>`,
      userCircle: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>`,
      user: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
      users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
      search: `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`,
      flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>`,
      coin: `<circle cx="12" cy="12" r="8"/><line x1="12" y1="8" x2="12" y2="16"/><path d="M9.5 10.5h5"/>`,
      moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`,
      bell: `<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>`,
      checkCircle: `<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>`,
      target: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`,
      star: `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`,
      chevronUp: `<path d="m18 15-6-6-6 6"/>`,
      chevronDown: `<path d="m6 9 6 6 6-6"/>`,
      chevronLeft: `<path d="m15 18-6-6 6-6"/>`,
      chevronRight: `<path d="m9 18 6-6-6-6"/>`,
      arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
      arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
      sliders: `<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>`,
      clock: `<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`,
      lock: `<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
      key: `<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>`,
      shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
      shieldCheck: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>`,
      calendar: `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`,
      eye: `<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>`,
      volume: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`,
      play: `<polygon points="6 3 20 12 6 21 6 3"/>`,
      send: `<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>`,
      code: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
      code2: `<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>`,
      reset: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>`,
      settings2: `<path d="M12 7h8"/><path d="M4 7h2"/><circle cx="9" cy="7" r="2.5"/><path d="M4 17h8"/><path d="M18 17h2"/><circle cx="15" cy="17" r="2.5"/>`,
      maximize: `<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>`,
      camera: `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`,
      monitor: `<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>`,
      xCircle: `<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>`,
      alertTriangle: `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`
    };
    return `<svg ${props}>${paths[name] || ''}</svg>`;
  };

  const solvedCount = () => QUESTIONS.filter((q) => state.passed[q.id]).length;
  const totalDurationMs = CONTESTS[0].durationMs;
  const remainingMs = () =>
    state.startedAt ? Math.max(0, totalDurationMs - (Date.now() - state.startedAt)) : totalDurationMs;

  const formatHMS = (ms) => {
    const sec = Math.ceil(ms / 1000);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const showToast = (msg) => {
    toastMessage = msg;
    renderToast();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage = '';
      renderToast();
    }, 3200);
  };

  const renderToast = () => {
    document.querySelector('.toast-banner')?.remove();
    if (toastMessage) {
      document.body.insertAdjacentHTML('beforeend', `<div class="toast-banner">${esc(toastMessage)}</div>`);
    }
  };

  /* ==================== SIDEBAR & TOPBAR ==================== */
  const renderSidebar = () => {
    const isDash = currentView === 'dashboard';
    const isContests = currentView === 'contests';
    const navBtn = (id, label, iconName, clickable, active) => `
      <button class="sidebar-nav-item ${clickable ? 'clickable' : 'inert'} ${active ? 'active' : ''}"
        ${clickable ? `data-action="${id}"` : 'tabindex="-1" aria-disabled="true"'}>
        ${icon(iconName, 17)}
        <span>${label}</span>
      </button>
    `;
    return `
      <aside class="lms-sidebar">
        <div class="sidebar-brand-row">
          <div class="brand-badge">&lt;/&gt;</div>
          <div class="brand-title"><span class="bms">BMSCE</span><span class="lms">LMS</span></div>
          <button class="sidebar-collapse-btn" tabindex="-1" aria-hidden="true">${icon('chevronLeft', 13)}</button>
        </div>
        <div class="sidebar-scroll">
          ${navBtn('dashboard', 'Dashboard', 'home', false, isDash)}
          <div class="sidebar-section-label">
            <span class="label-left">ACADEMIC</span>
            ${icon('chevronUp', 13)}
          </div>
          ${navBtn('my-courses', 'My Courses', 'book', false, false)}
          ${navBtn('join-course', 'Join Course', 'userPlus', false, false)}
          ${navBtn('assignments', 'Assignments', 'fileCode', false, false)}
          ${navBtn('quizzes', 'Quizzes', 'clipboard', false, false)}
          ${navBtn('join-session', 'Join Session', 'video', false, false)}

          <div class="sidebar-section-label ${isContests ? 'section-active' : ''}">
            <span class="label-left">${isContests ? '<span class="section-dot"></span>' : ''}COMPETITIVE</span>
            ${icon('chevronUp', 13)}
          </div>
          ${navBtn('assigned-problems', 'Assigned Problems', 'puzzle', false, false)}
          ${navBtn('contests', 'Contests', 'swords', true, isContests)}
          ${navBtn('submissions', 'My Submissions', 'history', false, false)}
          ${navBtn('leaderboard', 'Leaderboard', 'trophy', false, false)}
          ${navBtn('skill-analytics', 'Skill Analytics', 'lineChart', false, false)}
          ${navBtn('coding-analytics', 'Coding Analytics', 'barChart', false, false)}
          ${navBtn('ai-interviews', 'AI Interviews', 'mic', false, false)}
        </div>
        <div class="sidebar-footer">
          ${navBtn('my-profile', 'My Profile', 'userCircle', false, false)}
        </div>
      </aside>
    `;
  };

  const renderTopbar = () => `
    <header class="lms-topbar">
      <div class="topbar-search">
        ${icon('search', 15)}
        <span>Search...</span>
        <kbd>⌘ K</kbd>
      </div>
      <div class="topbar-right">
        <div class="stat-pill streak">${icon('flame', 14)}<span>${USER.streak}</span></div>
        <div class="stat-pill xp">${icon('coin', 14)}<span>${USER.xp} XP</span></div>
        <button class="topbar-icon-btn" tabindex="-1" aria-hidden="true">${icon('moon', 17)}</button>
        <button class="topbar-icon-btn" tabindex="-1" aria-hidden="true">
          ${icon('bell', 17)}
          <span class="notif-badge">3</span>
        </button>
        <div class="avatar-btn" title="${esc(USER.fullName)} (${esc(USER.email)})">${icon('user', 16)}</div>
      </div>
    </header>
  `;

  /* ==================== DASHBOARD VIEW (SCREENSHOT 8) ==================== */
  const renderDashboard = () => `
    <div class="lms-shell">
      ${renderSidebar()}
      <div class="lms-main-col">
        ${renderTopbar()}
        <main class="page-container">
          <h1 class="page-title">Up late, ${esc(USER.name)}</h1>
          <p class="page-subtitle">Pick up where you left off or review your upcoming coursework.</p>

          <div class="caught-up-banner">
            <span style="color:#22c55e; display:grid; place-items:center;">${icon('checkCircle', 19)}</span>
            <div><strong>All caught up.</strong> <span>No upcoming or overdue coursework right now.</span></div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-top">
                <span>Total XP</span>
                <span style="color:#eab308;">${icon('trophy', 17)}</span>
              </div>
              <div class="kpi-value">${USER.xp}</div>
              <div class="kpi-sub">Level ${USER.level}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-top">
                <span>Streak</span>
                <span style="color:#f97316;">${icon('flame', 17)}</span>
              </div>
              <div class="kpi-value">${USER.streakDays}</div>
              <div class="kpi-sub">Active daily habit</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-top">
                <span>Courses</span>
                <span class="kpi-icon-box" style="background:rgba(56,105,189,0.16); color:#5c92e6;">${icon('book', 15)}</span>
              </div>
              <div class="kpi-value">3</div>
              <div class="kpi-sub">Active coursework</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-top">
                <span>Assignments</span>
                <span style="color:#22c55e;">${icon('target', 17)}</span>
              </div>
              <div class="kpi-value">0/0</div>
              <div class="kpi-sub">All submitted</div>
            </div>
          </div>

          <div class="dashboard-split">
            <section class="card-panel">
              <div class="panel-title-row">
                <div class="panel-title-left">
                  <span style="color:#94a3b8; display:grid; place-items:center;">${icon('book', 18)}</span>
                  <span>My Courses</span>
                </div>
                <span class="view-all-link">View all ${icon('arrowRight', 13)}</span>
              </div>

              <div class="course-list">
                <div class="course-row">
                  <div class="course-avatar cc">CC</div>
                  <div class="course-info">
                    <div class="course-title-line"><strong>Competitive Coding</strong></div>
                    <div class="course-meta">Shravya A R · 0/0 lessons</div>
                    <div class="course-progress-row">
                      <div class="progress-bar-track"><div class="progress-bar-fill" style="width:97%;"></div></div>
                      <span class="progress-pct">97%</span>
                    </div>
                    <div class="course-next">Next: No lessons yet</div>
                  </div>
                  <span style="color:#64748b;">${icon('chevronRight', 16)}</span>
                </div>

                <div class="course-row">
                  <div class="course-avatar pr">PR</div>
                  <div class="course-info">
                    <div class="course-title-line">
                      <strong>Placement Readiness System -2024-2028 BATCH</strong>
                      <span class="completed-pill">${icon('checkCircle', 11)} Completed</span>
                    </div>
                    <div class="course-meta">Manjunath D R · 0/0 lessons</div>
                    <div class="course-next">Revisit lessons and materials any time</div>
                  </div>
                  <span style="color:#64748b;">${icon('chevronRight', 16)}</span>
                </div>
              </div>
            </section>

            <div class="right-stack">
              <section class="card-panel">
                <div class="level-head">
                  <div class="level-badge-group">
                    <div class="level-star-box">${icon('star', 18)}</div>
                    <div>
                      <div style="font-size:15px; font-weight:700; color:#f8fafc;">
                        Level ${USER.level} <span class="architect-pill">${USER.levelTitle}</span>
                      </div>
                      <div style="font-size:12px; color:#8b97a8; margin-top:2px;">${USER.xpToNext} XP to Level 9</div>
                    </div>
                  </div>
                  <strong style="font-size:14px; color:#f8fafc;">${USER.xp} XP</strong>
                </div>
                <div class="progress-bar-track"><div class="progress-bar-fill" style="width:26.1%;"></div></div>
                <div class="xp-range-row">
                  <span>${USER.levelMin}</span>
                  <span>${USER.levelMax}</span>
                </div>
              </section>

              <section class="card-panel">
                <div class="daily-top">
                  <span class="daily-label">
                    <span style="color:#5c92e6; display:grid; place-items:center;">${icon('target', 16)}</span>
                    DAILY PRACTICE
                  </span>
                  <span class="completed-pill">${icon('checkCircle', 11)} Done</span>
                </div>
                <div class="daily-title">Days Since Last Login</div>
                <span class="intermediate-pill">Intermediate</span>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;

  /* ==================== CONTESTS VIEW (SCREENSHOT 9) ==================== */
  const renderContests = () => `
    <div class="lms-shell">
      ${renderSidebar()}
      <div class="lms-main-col">
        ${renderTopbar()}
        <main class="page-container">
          <h1 class="page-title">Contests</h1>
          <p class="page-subtitle">Compete in timed coding contests with live leaderboards</p>

          <div class="contest-tabs-row">
            <button class="contest-tab-pill active" tabindex="-1">All</button>
            <button class="contest-tab-pill" tabindex="-1">Live now</button>
            <button class="contest-tab-pill" tabindex="-1">Upcoming</button>
            <button class="contest-tab-pill" tabindex="-1">Past</button>
          </div>

          <div class="contest-toolbar-row">
            <div class="contest-search-box">
              ${icon('search', 15)}
              <span>Search contests...</span>
            </div>
            <div class="contest-results-right">
              <span>${CONTESTS.length} results</span>
              <span class="dropdown-pill">Sort by ${icon('chevronDown', 14)}</span>
            </div>
          </div>

          <div class="contest-filters-row">
            ${icon('sliders', 15)}
            <span class="dropdown-pill">Status ${icon('chevronDown', 13)}</span>
            <span class="dropdown-pill">Type ${icon('chevronDown', 13)}</span>
            <span class="dropdown-pill">Access ${icon('chevronDown', 13)}</span>
            <span class="dropdown-pill">My Contests ${icon('chevronDown', 13)}</span>
          </div>

          <div class="contests-grid">
            ${CONTESTS.map((c) => {
              const isCie3 = c.clickable;
              const badgeClass = isCie3 && state.submitted ? 'submitted' : c.statusTone;
              const badgeLabel = isCie3 && state.submitted ? 'Submitted' : c.status;
              const btnLabel = isCie3
                ? state.submitted
                  ? 'View Submission'
                  : 'Enter Contest'
                : 'View Details';
              return `
                <article class="contest-card ${isCie3 ? 'clickable-contest' : 'inert-contest'}"
                  ${isCie3 ? 'data-action="open-cie3" role="button" tabindex="0"' : 'aria-disabled="true"'}>
                  <div class="contest-card-head">
                    <h3>${esc(c.title)}</h3>
                    <span class="contest-status-badge ${badgeClass}">${esc(badgeLabel)}</span>
                  </div>
                  <div class="contest-category">${esc(c.category)}</div>
                  <p class="contest-desc">${esc(c.subtitle)}</p>
                  <div class="contest-meta-row">
                    <span>${icon('users', 14)} ${c.participants}</span>
                    <span>${icon('trophy', 14)} ${c.problemsCount} problems</span>
                    <span>${icon('clock', 14)} ${esc(c.durationLabel)}</span>
                  </div>
                  <div class="contest-tags-row">
                    ${c.tags
                      .map(
                        (t) =>
                          `<span class="tag-pill ${t.tone}">${icon(t.icon, 12)} ${esc(t.label)}</span>`
                      )
                      .join('')}
                  </div>
                  <div class="contest-date-row">
                    ${icon('calendar', 14)}
                    <span>${esc(c.date)}</span>
                  </div>
                  <button class="contest-card-btn" ${isCie3 ? 'data-action="open-cie3"' : 'tabindex="-1" aria-disabled="true"'}>
                    ${esc(btnLabel)}
                  </button>
                </article>
              `;
            }).join('')}
          </div>

          <section class="syllabus-card">
            <div class="syllabus-header">
              <div>
                <h2>${esc(SYLLABUS.title)}</h2>
                <p>${esc(SYLLABUS.subtitle)}</p>
              </div>
              <span class="syllabus-rule-pill">${esc(SYLLABUS.ruleSummary)}</span>
            </div>
            <div class="syllabus-grid">
              ${SYLLABUS.topics
                .map(
                  (t) => `
                <div class="syllabus-topic">
                  <div class="syllabus-module">${esc(t.module)}</div>
                  <h4>${esc(t.name)}</h4>
                  <p>${esc(t.details)}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </section>

          <div class="pagination-bar">
            <div class="pagination-left">
              <span>1–${CONTESTS.length} of ${CONTESTS.length}</span>
              <span>per page</span>
              <span class="dropdown-pill" style="height:30px; padding:0 10px;">12 ${icon('chevronDown', 13)}</span>
            </div>
            <div class="pagination-pages">
              <span class="page-btn">&laquo;</span>
              <span class="page-btn">&lsaquo;</span>
              <span class="page-btn active">1</span>
              <span class="page-btn">&rsaquo;</span>
              <span class="page-btn">&raquo;</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  `;

  /* ==================== EXAM ARENA VIEW (SCREENSHOTS 1-7) ==================== */
  const renderConsoleBody = (q) => {
    if (consoleTab === 'custom') {
      return `
        <div>
          <textarea class="custom-input-area" id="custom-stdin" placeholder="Enter custom standard input...">${esc(customInput)}</textarea>
          <button class="btn-run-samples" data-action="run-custom" ${running ? 'disabled' : ''}>
            ${icon('play', 12)} Run Custom Input
          </button>
        </div>
      `;
    }

    if (!consoleResult) {
      return `<div class="console-empty-hint">Click <strong>Run sample tests</strong> to check your code against the provided examples — no need to type input. For SQL, the tables and data are set up automatically; just write your SELECT.</div>`;
    }

    if (consoleResult.error) {
      return `<div class="console-summary-line fail">${esc(consoleResult.error)}</div>`;
    }

    const items = consoleResult.items;
    const passed = items.filter((it) => it.pass).length;
    const isCustom = consoleResult.kind === 'custom';
    const summaryText = isCustom
      ? 'Custom input execution complete'
      : consoleResult.kind === 'submit'
      ? `${passed}/${items.length} test cases passed`
      : `${passed}/${items.length} sample tests passed`;

    return `
      <div class="console-summary-line ${isCustom ? '' : passed === items.length ? 'pass' : 'fail'}">${summaryText}</div>
      ${items
        .map((it, idx) => {
          const label = isCustom
            ? 'Custom Output'
            : idx < q.samples.length
            ? `Sample ${idx}`
            : `Hidden Test ${idx - q.samples.length + 1}`;
          return `
            <div class="sample-result-card">
              <div class="sample-result-head ${isCustom ? '' : it.pass ? 'pass' : 'fail'}">
                ${isCustom ? '' : it.pass ? icon('checkCircle', 14) : icon('xCircle', 14)}
                <span>${label}</span>
              </div>
              <div class="sample-3col">
                <div><small>INPUT</small><pre>${esc(it.test.input)}</pre></div>
                ${isCustom ? '' : `<div><small>EXPECTED</small><pre>${esc(it.test.output)}</pre></div>`}
                <div><small>YOUR OUTPUT</small><pre>${esc(it.error || it.output || '(no output)')}</pre></div>
              </div>
            </div>
          `;
        })
        .join('')}
    `;
  };

  const renderConsoleSection = (q) => {
    const sampleBadge =
      consoleResult && !consoleResult.error && consoleResult.kind !== 'custom'
        ? (() => {
            const p = consoleResult.items.filter((x) => x.pass).length;
            const tot = consoleResult.items.length;
            return `<span class="console-count-pill ${p === tot ? 'pass' : 'fail'}">${p}/${tot}</span>`;
          })()
        : '';

    return `
      <div class="console-tabs-bar">
        <button class="console-tab ${consoleTab === 'samples' ? 'active' : ''}" data-tab="samples">
          Sample Tests ${sampleBadge}
        </button>
        <button class="console-tab ${consoleTab === 'custom' ? 'active' : ''}" data-tab="custom">Custom Input</button>
        <button class="console-tab ${consoleTab === 'output' ? 'active' : ''}" data-tab="output">Output</button>
        ${
          consoleResult
            ? `<button class="expand-outputs-btn" data-action="toggle-console-expand">${consoleExpanded ? 'Collapse outputs' : 'Expand outputs'}</button>`
            : ''
        }
      </div>
      <div class="console-body">${renderConsoleBody(q)}</div>
    `;
  };

  const syncExamShellUI = () => {
    if (currentView !== 'exam') {
      render();
      return;
    }
    const q = QUESTIONS[state.currentIndex];
    const consoleEl = document.getElementById('exam-console');
    if (consoleEl) {
      consoleEl.style.height = consoleExpanded ? '54%' : '';
      consoleEl.innerHTML = renderConsoleSection(q);
    }
    const tabsEl = document.querySelector('.exam-q-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = QUESTIONS.map((item, idx) => {
        const cls = [
          'exam-q-tab',
          idx === state.currentIndex ? 'active' : '',
          state.passed[item.id] && idx !== state.currentIndex ? 'solved' : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `<button class="${cls}" data-question="${idx}" data-tooltip="${esc(item.title)} (${item.points} pts)">${item.id}</button>`;
      }).join('');
    }
    const solveEl = document.querySelector('.solve-count-pill');
    if (solveEl) solveEl.textContent = `${solvedCount()} / 2 solved`;
    const runBtn = document.querySelector('[data-action="run-samples"]');
    const subBtn = document.querySelector('[data-action="submit-code"]');
    if (runBtn) {
      runBtn.disabled = running;
      const span = runBtn.querySelector('span');
      if (span) span.textContent = running ? 'Running...' : 'Run sample tests';
    }
    if (subBtn) subBtn.disabled = running;
    if (monacoEditor) monacoEditor.layout();
  };

  const renderExam = () => {
    const q = QUESTIONS[state.currentIndex];
    const code = state.codes[q.id]?.[state.language] ?? q.starter;

    return `
      <div class="exam-arena" style="--split-left:${splitLeftPct}%;">
        <header class="exam-topbar">
          <div class="exam-title-group">
            <button class="exam-back-btn" data-action="locked-back" title="Fullscreen exam active">${icon('arrowLeft', 16)}</button>
            <span class="exam-name">CCO CIE 3 A to K Sectio...</span>
          </div>

          <div class="exam-q-tabs">
            ${QUESTIONS.map((item, idx) => {
              const cls = [
                'exam-q-tab',
                idx === state.currentIndex ? 'active' : '',
                state.passed[item.id] && idx !== state.currentIndex ? 'solved' : ''
              ]
                .filter(Boolean)
                .join(' ');
              return `
                <button class="${cls}" data-question="${idx}" data-tooltip="${esc(item.title)} (${item.points} pts)">
                  ${item.id}
                </button>
              `;
            }).join('')}
          </div>

          <div class="exam-right-controls">
            <span class="exam-participants">${icon('users', 14)} 263</span>
            <span class="proctor-icons">
              ${icon('eye', 15)}
              <span class="shield-ok">${icon('shieldCheck', 15)}</span>
            </span>
            <span class="exam-timer-pill">
              ${icon('clock', 14)}
              <span id="exam-timer">${formatHMS(remainingMs())}</span>
              ${icon('volume', 14)}
            </span>
            <button class="exam-nav-action" data-action="open-history">${icon('history', 14)} History</button>
            <button class="exam-nav-action" data-action="open-leaderboard" title="Standings">${icon('trophy', 15)}</button>
            <button class="exam-finish-btn" data-action="finish-exam">${icon('send', 14)} Finish</button>
          </div>
        </header>

        ${
          showReconnectBanner
            ? `
          <div class="exam-reconnect-bar" id="exam-reconnect-bar">
            ${icon('alertTriangle', 14)}
            <span>Live updates are paused (reconnecting) — but your timer and submissions keep working normally. Verdicts appear automatically.</span>
            <button class="reconnect-close-btn" data-action="dismiss-banner" title="Dismiss" aria-label="Dismiss">&times;</button>
          </div>
        `
            : ''
        }

        <div class="exam-subbar">
          <div class="exam-subbar-left" style="${editorMaximized ? 'display:none;' : ''}">
            <span>Description</span>
          </div>
          <div class="exam-subbar-right">
            <button class="btn-run-samples" data-action="run-samples" ${running ? 'disabled' : ''}>
              ${icon('play', 12)} <span>${running ? 'Running...' : 'Run sample tests'}</span>
            </button>
            <button class="btn-submit-code" data-action="submit-code" ${running ? 'disabled' : ''}>
              ${icon('send', 13)} <span>Submit</span>
            </button>
          </div>
        </div>

        <div class="exam-workspace">
          <section class="exam-problem-pane" style="${editorMaximized ? 'display:none;' : ''}">
            <div class="exam-problem-scroll">
              <div class="problem-title-row">
                <h1>${q.id}. ${esc(q.title)}</h1>
                <div class="problem-chevrons">
                  <button data-action="prev-q" ${state.currentIndex === 0 ? 'disabled' : ''}>${icon('chevronLeft', 16)}</button>
                  <button data-action="next-q" ${state.currentIndex === QUESTIONS.length - 1 ? 'disabled' : ''}>${icon('chevronRight', 16)}</button>
                </div>
              </div>

              <div class="problem-badges">
                <span class="diff-pill ${q.difficulty.toLowerCase()}">${esc(q.difficulty)}</span>
                <span class="pts-pill">${q.points} pts</span>
                <span class="limits-pill">${icon('clock', 13)} ${esc(q.timeLimit)} ${esc(q.memLimit)}</span>
              </div>

              <div class="problem-prose">${q.introHtml}</div>

              <div class="problem-section-heading">${esc(q.walkthroughTitle)}</div>
              <pre class="walkthrough-box">${esc(q.walkthroughCode)}</pre>

              ${
                q.visualCard
                  ? `
                <div class="visual-state-card">
                  <div class="visual-state-title">${esc(q.visualCard.title)}</div>
                  <div class="visual-state-label">${esc(q.visualCard.label)}</div>
                  <div class="visual-cells">
                    ${q.visualCard.cells
                      .map((c) => `<span class="visual-cell ${c.active ? 'active' : ''}">${esc(c.text)}</span>`)
                      .join('')}
                  </div>
                  <div class="visual-caption">${esc(q.visualCard.caption)}</div>
                </div>
              `
                  : ''
              }

              <div class="problem-sub-heading">Description</div>
              <div class="problem-prose"><p>${esc(q.descriptionNote)}</p></div>

              <div class="problem-section-heading">Task</div>
              <div class="problem-prose">${q.taskHtml}</div>

              <div class="problem-sub-heading">Input Format</div>
              <pre class="format-box">${esc(q.inputFormat)}</pre>

              <div class="problem-sub-heading">Output Format</div>
              <pre class="format-box">${esc(q.outputFormat)}</pre>

              <div class="problem-sub-heading">Constraints</div>
              <pre class="format-box">${esc(q.constraints)}</pre>
            </div>

            <div class="proctor-corner-bar">
              ${icon('shieldCheck', 14)}
              <strong>100%</strong>
              <span class="muted-icons">${icon('camera', 13)} ${icon('monitor', 13)}</span>
            </div>
          </section>

          <div class="exam-splitter" id="exam-splitter" style="${editorMaximized ? 'display:none;' : ''}"></div>

          <section class="exam-editor-pane">
            <div class="editor-toolbar">
              <div class="lang-toolbar-left">
                <span class="lang-code-glyph">${icon('code2', 15)}</span>
                <div class="lang-select-wrap">
                  <select class="lang-select" id="lang-select">
                    <option value="python" ${state.language === 'python' ? 'selected' : ''}>Python</option>
                    <option value="javascript" ${state.language === 'javascript' ? 'selected' : ''}>JavaScript</option>
                    <option value="cpp" ${state.language === 'cpp' ? 'selected' : ''}>C++</option>
                    <option value="java" ${state.language === 'java' ? 'selected' : ''}>Java</option>
                  </select>
                  <span class="lang-chevron">${icon('chevronDown', 13)}</span>
                </div>
              </div>
              <div class="editor-tool-icons">
                <button class="editor-tool-btn" data-action="reset-editor" title="Reset starter code">${icon('reset', 15)}</button>
                <button class="editor-tool-btn" data-action="cycle-font" title="Editor font size (${state.fontSize}px)">${icon('settings2', 15)}</button>
                <button class="editor-tool-btn" data-action="toggle-max" title="Toggle editor size">${icon('maximize', 14)}</button>
              </div>
            </div>

            <div class="editor-host-wrap">
              <div class="monaco-mount" id="monaco-mount"></div>
              <div class="fallback-editor" id="fallback-editor" style="${monacoReady ? 'display:none;' : ''}">
                <div class="fallback-lines" id="fallback-lines"></div>
                <textarea class="fallback-textarea" id="fallback-textarea" spellcheck="false" style="font-size:${state.fontSize}px;">${esc(code)}</textarea>
              </div>
            </div>

            <div class="exam-console" id="exam-console" style="${consoleExpanded ? 'height:54%;' : ''}">
              ${renderConsoleSection(q)}
            </div>
          </section>
        </div>
      </div>
    `;
  };

  /* ==================== SUBMITTED VIEW ==================== */
  const renderSubmitted = () => {
    const solved = solvedCount();
    const score = solved * 100;
    const submittedTime = state.submittedAt
      ? new Date(state.submittedAt).toLocaleString()
      : new Date().toLocaleString();
    return `
      <div class="submitted-screen">
        <section class="submitted-card">
          <div class="submitted-badge">${icon('checkCircle', 15)} Submitted</div>
          <h1>CIE 3 — Assessment Submitted</h1>
          <div class="submitted-meta">
            <div><strong>${esc(USER.fullName)}</strong> · ${esc(USER.email)}</div>
            <div>Submitted on ${esc(submittedTime)}</div>
          </div>

          <div class="submitted-stats">
            <div class="submitted-stat-box">
              <small>Questions Solved</small>
              <strong>${solved} / 2 required</strong>
            </div>
            <div class="submitted-stat-box">
              <small>Score</small>
              <strong>${score} pts</strong>
            </div>
            <div class="submitted-stat-box">
              <small>Status</small>
              <strong style="color:#4ade80;">Submitted</strong>
            </div>
          </div>

          <div class="submitted-q-list">
            ${QUESTIONS.map((q) => {
              const ok = Boolean(state.passed[q.id]);
              return `
                <div class="submitted-q-row">
                  <span><strong>${q.id}. ${esc(q.title)}</strong></span>
                  <span style="color:${ok ? '#4ade80' : '#94a3b8'}; font-weight:600;">
                    ${ok ? 'Accepted (100 pts)' : 'Not Submitted'}
                  </span>
                </div>
              `;
            }).join('')}
          </div>

          <div class="submitted-actions">
            <button class="btn-secondary-lms" data-action="reset-attempt">Retake CIE 3</button>
            <button class="btn-primary-lms" data-action="back-to-contests">Back to Contests</button>
          </div>
        </section>
      </div>
    `;
  };

  /* ==================== MODALS (HISTORY / LEADERBOARD / SYLLABUS) ==================== */
  const renderModal = () => {
    document.querySelector('.modal-overlay')?.remove();
    if (!modalState) return;
    let bodyHtml = '';
    if (modalState === 'history') {
      bodyHtml = state.history.length
        ? state.history
            .map(
              (h) => `
            <div class="submitted-q-row" style="border-radius:8px; margin-bottom:8px; border:1px solid #1e2736;">
              <div>
                <strong>${h.id}. ${esc(h.title)}</strong>
                <div style="font-size:11.5px; color:#8b97a8;">${new Date(h.time).toLocaleTimeString()} · ${esc(h.language)}</div>
              </div>
              <strong style="color:${h.accepted ? '#4ade80' : '#f87171'};">
                ${h.accepted ? 'Accepted' : 'Wrong Answer'} (${h.passed}/${h.total})
              </strong>
            </div>
          `
            )
            .join('')
        : '<p style="color:#94a3b8;">No submissions recorded yet in this session.</p>';
    } else if (modalState === 'leaderboard') {
      const myScore = solvedCount() * 100;
      const rows = [
        { rank: 1, name: 'Aarav N', solved: 2, score: 200 },
        { rank: 2, name: 'Diya Shivakumar (You)', solved: solvedCount(), score: myScore },
        { rank: 3, name: 'Rohan K', solved: 1, score: 100 },
        { rank: 4, name: 'Sneha M', solved: 1, score: 100 }
      ].sort((a, b) => b.score - a.score);
      bodyHtml = `
        <div class="submitted-q-list">
          ${rows
            .map(
              (r, i) => `
            <div class="submitted-q-row">
              <span><strong>#${i + 1}</strong> &nbsp; ${esc(r.name)}</span>
              <span style="color:#4ade80; font-weight:600;">${r.score} pts (${r.solved} solved)</span>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } else if (modalState === 'syllabus') {
      bodyHtml = `
        <p style="color:#94a3b8; margin-top:0;">${esc(SYLLABUS.ruleSummary)}</p>
        ${SYLLABUS.topics
          .map(
            (t) => `
          <div class="syllabus-topic" style="margin-bottom:8px;">
            <div class="syllabus-module">${esc(t.module)}</div>
            <h4>${esc(t.name)}</h4>
            <p>${esc(t.details)}</p>
          </div>
        `
          )
          .join('')}
      `;
    }

    const titleMap = {
      history: 'Submission History',
      leaderboard: 'CIE 3 Live Standings',
      syllabus: 'Syllabus for CIE-3'
    };

    document.body.insertAdjacentHTML(
      'beforeend',
      `
      <div class="modal-overlay" data-action="close-modal">
        <div class="modal-box" onclick="event.stopPropagation()">
          <div class="modal-head">
            <h3>${titleMap[modalState]}</h3>
            <button class="modal-close" data-action="close-modal">&times;</button>
          </div>
          ${bodyHtml}
        </div>
      </div>
    `
    );
  };

  /* ==================== MONACO EDITOR INTEGRATION ==================== */
  const monacoLangId = (lang) =>
    lang === 'cpp' ? 'cpp' : lang === 'java' ? 'java' : lang === 'javascript' ? 'javascript' : 'python';

  const getActiveCode = () => {
    const q = QUESTIONS[state.currentIndex];
    return state.codes[q.id]?.[state.language] ?? q.starter;
  };

  const setActiveCode = (val) => {
    const q = QUESTIONS[state.currentIndex];
    if (!state.codes[q.id]) state.codes[q.id] = {};
    state.codes[q.id][state.language] = val;
    saveState();
  };

  const initMonacoLoader = () => {
    if (monacoReady || monacoLoading) return;
    monacoLoading = true;
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/loader.js';
    script.onload = () => {
      if (!window.require) return;
      window.require.config({
        paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs' }
      });
      window.require(['vs/editor/editor.main'], () => {
        window.monaco.editor.defineTheme('bmsce-dark', {
          base: 'vs-dark',
          inherit: true,
          rules: [],
          colors: {
            'editor.background': '#1e1e1e',
            'editorGutter.background': '#1e1e1e',
            'editorLineNumber.foreground': '#6b7280',
            'editorLineNumber.activeForeground': '#e5e7eb',
            'editor.lineHighlightBackground': '#262626',
            'editorIndentGuide.background1': '#333333'
          }
        });
        monacoReady = true;
        monacoLoading = false;
        if (currentView === 'exam') mountMonaco();
      });
    };
    script.onerror = () => {
      monacoLoading = false;
    };
    document.head.appendChild(script);
  };

  const mountMonaco = () => {
    const mount = document.getElementById('monaco-mount');
    const fallback = document.getElementById('fallback-editor');
    if (!mount || !monacoReady || !window.monaco) return;
    if (fallback) fallback.style.display = 'none';

    const q = QUESTIONS[state.currentIndex];
    const modelKey = `${q.id}:${state.language}`;
    if (!monacoModels[modelKey]) {
      monacoModels[modelKey] = window.monaco.editor.createModel(
        getActiveCode(),
        monacoLangId(state.language)
      );
      monacoModels[modelKey].onDidChangeContent(() => {
        if (monacoEditor && monacoEditor.getModel() === monacoModels[modelKey]) {
          setActiveCode(monacoModels[modelKey].getValue());
        }
      });
    }

    if (monacoEditor) {
      monacoEditor.dispose();
      monacoEditor = null;
    }

    monacoEditor = window.monaco.editor.create(mount, {
      model: monacoModels[modelKey],
      theme: 'bmsce-dark',
      fontFamily: "'JetBrains Mono', Consolas, monospace",
      fontSize: state.fontSize,
      lineHeight: 21,
      minimap: { enabled: false },
      automaticLayout: true,
      scrollBeyondLastLine: false,
      folding: true,
      renderLineHighlight: 'all',
      padding: { top: 10, bottom: 10 },
      tabSize: 4
    });
  };

  const bindFallbackEditor = () => {
    const ta = document.getElementById('fallback-textarea');
    const lines = document.getElementById('fallback-lines');
    if (!ta || !lines) return;
    const syncLines = () => {
      const count = ta.value.split('\n').length;
      lines.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
      lines.scrollTop = ta.scrollTop;
    };
    ta.addEventListener('input', () => {
      setActiveCode(ta.value);
      syncLines();
    });
    ta.addEventListener('scroll', syncLines);
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end');
        ta.dispatchEvent(new Event('input'));
      }
    });
    syncLines();
  };

  const bindSplitter = () => {
    const splitter = document.getElementById('exam-splitter');
    const arena = document.querySelector('.exam-arena');
    if (!splitter || !arena) return;
    splitter.addEventListener('pointerdown', (e) => {
      splitter.setPointerCapture(e.pointerId);
      const onMove = (ev) => {
        const pct = (ev.clientX / window.innerWidth) * 100;
        splitLeftPct = Math.max(28, Math.min(68, pct));
        arena.style.setProperty('--split-left', `${splitLeftPct}%`);
        if (monacoEditor) monacoEditor.layout();
      };
      splitter.addEventListener('pointermove', onMove);
      splitter.addEventListener(
        'pointerup',
        () => splitter.removeEventListener('pointermove', onMove),
        { once: true }
      );
    });
  };

  /* ==================== FULLSCREEN & EXAM LIFECYCLE ==================== */
  const stopWorker = () => {
    clearTimeout(workerTimeout);
    if (worker) {
      worker.terminate();
      worker = null;
    }
    running = false;
  };

  const finalizeAndSubmitExam = () => {
    if (currentView !== 'exam') return;
    stopWorker();
    state.submitted = true;
    state.submittedAt = new Date().toISOString();
    saveState();
    enteredFullscreen = false;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    currentView = 'submitted';
    modalState = null;
    render();
  };

  const enterCIE3 = () => {
    if (state.submitted) {
      currentView = 'submitted';
      render();
      return;
    }
    if (!state.startedAt) {
      state.startedAt = Date.now();
      saveState();
    }
    enteredFullscreen = false;
    currentView = 'exam';
    consoleTab = 'samples';
    consoleResult = null;
    initMonacoLoader();
    render();

    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          enteredFullscreen = true;
        })
        .catch(() => {
          enteredFullscreen = false;
        });
    } else if (document.fullscreenElement) {
      enteredFullscreen = true;
    }
  };

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
      if (currentView === 'exam') enteredFullscreen = true;
    } else if (currentView === 'exam' && enteredFullscreen) {
      finalizeAndSubmitExam();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentView === 'exam') {
      if (modalState) {
        modalState = null;
        renderModal();
        return;
      }
      if (!document.fullscreenElement) {
        finalizeAndSubmitExam();
      }
    }
  });

  /* ==================== CODE EXECUTION ==================== */
  const runTests = (kind) => {
    if (running || currentView !== 'exam') return;
    const q = QUESTIONS[state.currentIndex];
    const code = getActiveCode();

    if (state.language === 'cpp' || state.language === 'java') {
      consoleTab = kind === 'custom' ? 'output' : 'samples';
      consoleResult = {
        error: `In-browser execution supports Python and JavaScript. Switch language to Python or JavaScript to run and verify test cases locally.`
      };
      syncExamShellUI();
      return;
    }

    const tests =
      kind === 'custom'
        ? [{ input: customInput }]
        : kind === 'submit'
        ? [...q.samples, ...q.tests]
        : q.samples;

    running = true;
    consoleResult = null;
    consoleTab = kind === 'custom' ? 'output' : 'samples';
    syncExamShellUI();

    const workerFile = state.language === 'javascript' ? 'js-worker.js' : 'python-worker.js';
    let activeWorker;
    try {
      worker = activeWorker = new Worker(workerFile);
    } catch {
      running = false;
      consoleResult = {
        error: 'Unable to start execution worker. Serve this folder over HTTP(S) (e.g., localhost or Vercel).'
      };
      syncExamShellUI();
      return;
    }

    const fail = (msg) => {
      if (worker !== activeWorker) return;
      stopWorker();
      consoleResult = { error: msg };
      syncExamShellUI();
    };

    workerTimeout = setTimeout(
      () => fail('Runtime initialization timed out. Please check your internet connection and retry.'),
      90000
    );

    activeWorker.onerror = () => fail('Execution worker failed to load.');
    activeWorker.onmessage = ({ data }) => {
      if (worker !== activeWorker) return;
      if (data.type === 'ready') {
        clearTimeout(workerTimeout);
        workerTimeout = setTimeout(() => fail('Execution exceeded the 12s local time limit.'), 12000);
        return;
      }
      if (data.type === 'error') {
        fail(data.message);
        return;
      }
      if (data.type !== 'result') return;

      const norm = (v) => String(v ?? '').trim().split(/\s+/).join(' ');
      const items = data.results.map((r, i) => ({
        ...r,
        test: tests[i],
        pass: !r.error && kind !== 'custom' && norm(r.output) === norm(tests[i].output)
      }));

      stopWorker();
      consoleResult = { kind, items };

      if (kind === 'submit') {
        const accepted = items.every((i) => i.pass);
        if (accepted) state.passed[q.id] = true;
        state.history.unshift({
          id: q.id,
          title: q.title,
          language: state.language,
          time: new Date().toISOString(),
          accepted,
          passed: items.filter((i) => i.pass).length,
          total: items.length
        });
        saveState();
        showToast(accepted ? `${q.id}. ${q.title} — Accepted!` : `${q.id}. ${q.title} — Some test cases failed.`);
      }
      syncExamShellUI();
    };

    activeWorker.postMessage({ code, tests });
  };

  /* ==================== RENDER LOOP & EVENTS ==================== */
  const render = () => {
    if (monacoEditor) {
      monacoEditor.dispose();
      monacoEditor = null;
    }

    if (currentView === 'dashboard') {
      root.innerHTML = renderDashboard();
    } else if (currentView === 'contests') {
      root.innerHTML = renderContests();
    } else if (currentView === 'exam') {
      root.innerHTML = renderExam();
      bindFallbackEditor();
      bindSplitter();
      if (monacoReady) mountMonaco();
    } else if (currentView === 'submitted') {
      root.innerHTML = renderSubmitted();
    }

    renderModal();
    renderToast();

    clearInterval(timerInterval);
    if (currentView === 'exam') {
      timerInterval = setInterval(() => {
        const el = document.getElementById('exam-timer');
        if (el) el.textContent = formatHMS(remainingMs());
        if (remainingMs() <= 0) finalizeAndSubmitExam();
      }, 1000);
    }
  };

  document.addEventListener('click', (e) => {
    const qBtn = e.target.closest('[data-question]');
    if (qBtn && currentView === 'exam' && !running) {
      state.currentIndex = Number(qBtn.dataset.question);
      consoleTab = 'samples';
      consoleResult = null;
      saveState();
      render();
      return;
    }

    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn && currentView === 'exam') {
      consoleTab = tabBtn.dataset.tab;
      syncExamShellUI();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case 'contests':
        currentView = 'contests';
        render();
        break;
      case 'open-cie3':
        enterCIE3();
        break;
      case 'locked-back':
        showToast('Fullscreen exam mode active — press Esc or click Finish to submit.');
        break;
      case 'dismiss-banner':
        showReconnectBanner = false;
        document.getElementById('exam-reconnect-bar')?.remove();
        if (monacoEditor) monacoEditor.layout();
        break;
      case 'prev-q':
        if (state.currentIndex > 0 && !running) {
          state.currentIndex -= 1;
          consoleTab = 'samples';
          consoleResult = null;
          saveState();
          render();
        }
        break;
      case 'next-q':
        if (state.currentIndex < QUESTIONS.length - 1 && !running) {
          state.currentIndex += 1;
          consoleTab = 'samples';
          consoleResult = null;
          saveState();
          render();
        }
        break;
      case 'run-samples':
        runTests('samples');
        break;
      case 'run-custom':
        runTests('custom');
        break;
      case 'submit-code':
        runTests('submit');
        break;
      case 'toggle-console-expand':
        consoleExpanded = !consoleExpanded;
        syncExamShellUI();
        break;
      case 'reset-editor': {
        const q = QUESTIONS[state.currentIndex];
        const fresh = q.starterByLang[state.language] || q.starter;
        setActiveCode(fresh);
        const key = `${q.id}:${state.language}`;
        if (monacoModels[key]) monacoModels[key].setValue(fresh);
        render();
        showToast('Starter code restored');
        break;
      }
      case 'cycle-font':
        state.fontSize = state.fontSize === 13 ? 14 : state.fontSize === 14 ? 16 : 13;
        saveState();
        render();
        break;
      case 'toggle-max':
        editorMaximized = !editorMaximized;
        render();
        break;
      case 'open-history':
        modalState = 'history';
        renderModal();
        break;
      case 'open-leaderboard':
        modalState = 'leaderboard';
        renderModal();
        break;
      case 'open-syllabus':
        modalState = 'syllabus';
        renderModal();
        break;
      case 'close-modal':
        modalState = null;
        renderModal();
        break;
      case 'finish-exam':
        finalizeAndSubmitExam();
        break;
      case 'back-to-contests':
        currentView = 'contests';
        render();
        break;
      case 'reset-attempt':
        state = freshState();
        monacoModels = {};
        saveState();
        enterCIE3();
        break;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'lang-select' && currentView === 'exam') {
      state.language = e.target.value;
      saveState();
      render();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'custom-stdin') {
      customInput = e.target.value;
    }
  });

  render();
})();
