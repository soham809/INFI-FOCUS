/**
 * Infi-Focus v2.0 (Infinite Focus. Zero Distractions.)
 * Full Dashboard Controller — Bento Analytics, Smart Whitelisting,
 * YouTube Educational Hub (Dual-Tab + 60+ Discover Directory),
 * and 100% Unbreakable Anti-Cheat Focus Enforcement.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Navigation elements
  const railTabs = document.querySelectorAll('.rail-tab-btn');
  const stageViews = document.querySelectorAll('.stage-view');
  const viewTitle = document.getElementById('view-title');
  const viewDesc = document.getElementById('view-desc');
  const topbarLockIndicator = document.getElementById('topbar-lock-indicator');
  const topbarLockText = document.getElementById('topbar-lock-text');
  const dashboardPowerBtn = document.getElementById('dashboard-power-btn');
  const dashboardPowerText = document.getElementById('dashboard-power-text');
  const dashToast = document.getElementById('dash-toast');

  // Sidebar mini timer elements
  const sidebarStatusIndicator = document.getElementById('sidebar-status-indicator');
  const sidebarStatusLabel = document.getElementById('sidebar-status-label');
  const sidebarStrictBadge = document.getElementById('sidebar-strict-badge');
  const sidebarTimerDigits = document.getElementById('sidebar-timer-digits');
  const sidebarTimerCaption = document.getElementById('sidebar-timer-caption');
  const sidebarTimerBtn = document.getElementById('sidebar-timer-btn');

  // View 1 (Command Overview) elements
  const heroHeading = document.getElementById('hero-heading');
  const heroCountdown = document.getElementById('hero-countdown');
  const heroActionBtn = document.getElementById('hero-action-btn');
  const heroLivePill = document.getElementById('hero-live-pill');
  const heroPresetButtons = document.querySelectorAll('.hero-preset-btn');
  const heroCustomInputBox = document.getElementById('hero-custom-input-box');
  const heroCustomMinsField = document.getElementById('hero-custom-mins-field');
  const heroCustomMinus = document.getElementById('hero-custom-minus');
  const heroCustomPlus = document.getElementById('hero-custom-plus');

  const metricStreak = document.getElementById('metric-streak');
  const metricHours = document.getElementById('metric-hours');
  const metricTodayMins = document.getElementById('metric-today-mins');
  const metricShorts = document.getElementById('metric-shorts');
  const metricSitesBlocked = document.getElementById('metric-sites-blocked');
  const feedTableBody = document.getElementById('feed-table-body');
  const clearFeedBtn = document.getElementById('clear-feed-btn');

  // View 2 (Study Websites) elements
  const whitelistForm = document.getElementById('whitelist-form');
  const domainInput = document.getElementById('domain-input');
  const categorySelect = document.getElementById('category-select');
  const titleInput = document.getElementById('title-input');
  const filterSitesInput = document.getElementById('filter-sites-input');
  const sitesCounter = document.getElementById('sites-counter');
  const sitesGrid = document.getElementById('sites-grid');
  const sitePresetButtons = document.querySelectorAll('#view-whitelist .preset-pill-btn');
  const catPills = document.querySelectorAll('.cat-pill');

  // View 3 (YouTube Hub) elements
  const channelForm = document.getElementById('channel-form');
  const channelInput = document.getElementById('channel-input');
  const channelNameField = document.getElementById('channel-name-field');
  const filterChannelsInput = document.getElementById('filter-channels-input');
  const channelsCounter = document.getElementById('channels-counter');
  const channelsGrid = document.getElementById('channels-grid');
  const channelPresetButtons = document.querySelectorAll('#view-youtube .preset-pill-btn');

  // YouTube Hub Tab Elements
  const ytHubTabs = document.querySelectorAll('.yt-hub-tab');
  const ytTabPanels = document.querySelectorAll('.yt-tab-panel');
  const discoverSearchInput = document.getElementById('discover-search-input');
  const discoverGrid = document.getElementById('discover-channels-grid');
  const discCatPills = document.querySelectorAll('.disc-cat-pill');

  let activeDiscoverCat = 'all';
  let discoverSearchQuery = '';

  // View 4 (Distraction Shield Matrix) elements
  const toggleBlockYt = document.getElementById('matrix-toggle-blockyt');
  const toggleShorts = document.getElementById('matrix-toggle-shorts');
  const toggleReels = document.getElementById('matrix-toggle-reels');
  const toggleHomeFeed = document.getElementById('matrix-toggle-homefeed');
  const toggleWatchFocus = document.getElementById('matrix-toggle-watchfocus');
  const toggleBlacklist = document.getElementById('matrix-toggle-blacklist');
  const blacklistForm = document.getElementById('blacklist-form');
  const blacklistInput = document.getElementById('blacklist-input');
  const blacklistTagsGrid = document.getElementById('blacklist-tags-grid');

  // State cache
  let localSessionState = {};
  let localAllowedSites = [];
  let localAllowedChannels = [];
  let localBlockedSites = [];
  let localShieldSettings = {};
  let localStats = {};
  let localHistory = [];
  let heroSelectedMinutes = 45;
  let isHeroCustomActive = false;
  let selectedCategoryFilter = 'all';

  // =========================================================================
  // STUDY CHANNELS DISCOVERY DATABASE (60+ curated educational creators)
  // =========================================================================
  const STUDY_CHANNELS_DB = [
    // === CODING & CS ===
    { handle: '@freecodecamp', name: 'freeCodeCamp.org', cat: 'coding', desc: 'Full coding courses: Web Dev, Python, ML, CS fundamentals', emoji: '💻' },
    { handle: '@Fireship', name: 'Fireship', cat: 'coding', desc: 'Fast-paced modern web dev, JS, TypeScript, Firebase', emoji: '🔥' },
    { handle: '@TraversyMedia', name: 'Traversy Media', cat: 'coding', desc: 'Web development tutorials, HTML, CSS, JS, React, Node', emoji: '💻' },
    { handle: '@TheNetNinja', name: 'The Net Ninja', cat: 'coding', desc: 'Modern JS, React, Vue, Firebase, Node.js, MongoDB', emoji: '🥷' },
    { handle: '@codersbite', name: 'Coders Bite', cat: 'coding', desc: 'DSA, Competitive Programming, CP tricks', emoji: '💻' },
    { handle: '@kevin-powell', name: 'Kevin Powell', cat: 'coding', desc: 'CSS mastery, layouts, Flexbox, Grid, responsive design', emoji: '🎨' },
    { handle: '@Academind', name: 'Academind', cat: 'coding', desc: 'React, Angular, Node, Web Dev deep dives', emoji: '📚' },
    { handle: '@programmingwithmosh', name: 'Programming with Mosh', cat: 'coding', desc: 'Python, C#, React, Node — beginner to advanced', emoji: '🧑‍💻' },
    { handle: '@NeetCode', name: 'NeetCode', cat: 'coding', desc: 'LeetCode DSA solutions, system design, interview prep', emoji: '🎯' },
    { handle: '@TechWithTim', name: 'Tech With Tim', cat: 'coding', desc: 'Python, ML, game dev, competitive programming', emoji: '⏱️' },
    { handle: '@AbdulBari', name: 'Abdul Bari', cat: 'coding', desc: 'DSA from scratch — algorithms, sorting, trees, graphs', emoji: '🌳' },
    { handle: '@CodeWithHarry', name: 'Code With Harry', cat: 'coding', desc: 'Full stack, Python, C++, Django — Hindi tutorials', emoji: '🧑‍💻' },
    { handle: '@ApnaCollegeOfficial', name: 'Apna College', cat: 'coding', desc: 'DSA, Java, Web Dev — structured Hindi CS curriculum', emoji: '🏫' },
    { handle: '@TakeUforward', name: 'take U forward (Striver)', cat: 'coding', desc: 'DSA A-Z, SDE sheet, competitive programming mastery', emoji: '⚡' },
    { handle: '@Jenny_lectures', name: 'Jenny\'s Lectures CS', cat: 'coding', desc: 'C, C++, Data Structures, Algorithms, DBMS, OS', emoji: '📖' },
    { handle: '@SeniorityTech', name: 'Seniority Tech', cat: 'coding', desc: 'System design, software architecture, senior interviews', emoji: '🏗️' },
    { handle: '@husseinalnasser', name: 'Hussein Nasser', cat: 'coding', desc: 'Backend engineering, databases, proxies, Kafka, networking', emoji: '🔧' },
    { handle: '@CSDojo', name: 'CS Dojo', cat: 'coding', desc: 'Python, data structures, ML basics for beginners', emoji: '🥋' },

    // === MATH & PHYSICS ===
    { handle: '@3blue1brown', name: '3Blue1Brown', cat: 'math', desc: 'Visual mathematics: linear algebra, calculus, neural nets', emoji: '🔵' },
    { handle: '@patrickjmt', name: 'patrickJMT', cat: 'math', desc: 'Calculus, algebra, differential equations — step by step', emoji: '📐' },
    { handle: '@ProfessorLeonard', name: 'Professor Leonard', cat: 'math', desc: 'Full college calculus courses, statistics, precalculus', emoji: '📊' },
    { handle: '@blackpenredpen', name: 'blackpenredpen', cat: 'math', desc: 'Calculus challenges, integrals, differential equations fun', emoji: '✏️' },
    { handle: '@MichelvanBiezen', name: 'Michel van Biezen', cat: 'math', desc: 'Physics, Chemistry, Math, Engineering — 4000+ videos', emoji: '⚛️' },
    { handle: '@DrTreforBazett', name: 'Dr. Trefor Bazett', cat: 'math', desc: 'Calculus, linear algebra, real analysis — university level', emoji: '🎓' },
    { handle: '@SyberMath', name: 'SyberMath', cat: 'math', desc: 'Algebra challenges, competition math, olympiad problems', emoji: '🏆' },
    { handle: '@FloatHeadPhysics', name: 'FloatHeadPhysics', cat: 'math', desc: 'Intuitive physics explanations, mechanics, electromagnetism', emoji: '🔬' },
    { handle: '@flippingphysics', name: 'Flipping Physics', cat: 'math', desc: 'AP Physics, mechanics, kinematics, electromagnetism', emoji: '🎢' },

    // === JEE / NEET ===
    { handle: '@PhysicsWallah', name: 'Physics Wallah', cat: 'jee-neet', desc: 'JEE, NEET, Class 11-12 Physics, Chemistry, Math — Hindi', emoji: '⚡' },
    { handle: '@VedantuJEENEETEnglish', name: 'Vedantu JEE NEET', cat: 'jee-neet', desc: 'JEE Main, Advanced, NEET live classes and doubt sessions', emoji: '📚' },
    { handle: '@PWOnlineClasses', name: 'PW Online Classes', cat: 'jee-neet', desc: 'Physics Wallah official — full JEE/NEET batch lectures', emoji: '🎯' },
    { handle: '@Unacademy_JEE_NEET', name: 'Unacademy JEE NEET', cat: 'jee-neet', desc: 'Top educators for JEE/NEET preparation', emoji: '🏫' },
    { handle: '@IIT_JEE_Wallah', name: 'JEE Wallah', cat: 'jee-neet', desc: 'IIT JEE preparation — Maths, Physics, Chemistry', emoji: '🎯' },
    { handle: '@MathonGo', name: 'MathonGo', cat: 'jee-neet', desc: 'Maths for JEE — shortcuts, tricks, full topic coverage', emoji: '📐' },
    { handle: '@AakashEduServicesLtd', name: 'Aakash BYJU\'S', cat: 'jee-neet', desc: 'JEE, NEET lectures from top Aakash faculty', emoji: '📖' },

    // === SCIENCE ===
    { handle: '@kurzgesagt', name: 'Kurzgesagt – In a Nutshell', cat: 'science', desc: 'Animated science: space, biology, physics, existential topics', emoji: '🌌' },
    { handle: '@SciShow', name: 'SciShow', cat: 'science', desc: 'Science discoveries, biology, chemistry, space — daily', emoji: '🔬' },
    { handle: '@VeritasiumMedia', name: 'Veritasium', cat: 'science', desc: 'Physics experiments, math paradoxes, viral science', emoji: '⚡' },
    { handle: '@smartereveryday', name: 'SmarterEveryDay', cat: 'science', desc: 'Engineering, physics, slow-motion science experiments', emoji: '🔭' },
    { handle: '@NationalGeographic', name: 'National Geographic', cat: 'science', desc: 'Nature, wildlife, geography, environmental science', emoji: '🌍' },
    { handle: '@CrashCourse', name: 'CrashCourse', cat: 'science', desc: 'History, science, economics, literature — fast overviews', emoji: '💥' },
    { handle: '@TED-Ed', name: 'TED-Ed', cat: 'science', desc: 'Short animated educational lessons on every topic', emoji: '💡' },
    { handle: '@markrober', name: 'Mark Rober', cat: 'science', desc: 'Engineering experiments, physics in action, NASA insights', emoji: '🚀' },

    // === LANGUAGE & WRITING ===
    { handle: '@EnglishwithLucy', name: 'English with Lucy', cat: 'language', desc: 'English grammar, vocabulary, pronunciation, IELTS', emoji: '🇬🇧' },
    { handle: '@LearnEnglishWithTV', name: 'Learn English With TV', cat: 'language', desc: 'TV series-based English learning, idioms, expressions', emoji: '📺' },
    { handle: '@NotionForBeginners', name: 'Thomas Frank Explains', cat: 'language', desc: 'Productivity, writing, note-taking, study systems', emoji: '📝' },
    { handle: '@GrammarlyInc', name: 'Grammarly', cat: 'language', desc: 'Writing tips, grammar, communication skills', emoji: '✍️' },
    { handle: '@ShahEnglish', name: 'Shah English', cat: 'language', desc: 'Spoken English, grammar, vocabulary — Hindi medium', emoji: '🗣️' },

    // === BUSINESS & FINANCE ===
    { handle: '@GrahamStephan', name: 'Graham Stephan', cat: 'business', desc: 'Personal finance, investing, real estate, wealth building', emoji: '💰' },
    { handle: '@Y-Combinator', name: 'Y Combinator', cat: 'business', desc: 'Startup advice, founder stories, product, growth, fundraising', emoji: '🚀' },
    { handle: '@HBR', name: 'Harvard Business Review', cat: 'business', desc: 'Management, leadership, strategy, organizational behavior', emoji: '📊' },
    { handle: '@InvestopediaChannel', name: 'Investopedia', cat: 'business', desc: 'Finance fundamentals, investing, economics, trading basics', emoji: '📈' },
    { handle: '@ca-rachana', name: 'CA Rachana Phadke Ranade', cat: 'business', desc: 'Stock market, investing, finance — Hindi, India focused', emoji: '📉' },
    { handle: '@PrakalpaOnline', name: 'Pranjal Kamra', cat: 'business', desc: 'Fundamental investing, value investing, Indian stock market', emoji: '💹' },

    // === DESIGN & UX ===
    { handle: '@AdobeCreativeCloud', name: 'Adobe Creative Cloud', cat: 'design', desc: 'Photoshop, Illustrator, Premiere Pro official tutorials', emoji: '🎨' },
    { handle: '@DesignCourse', name: 'DesignCourse', cat: 'design', desc: 'UI/UX, Figma, graphic design, web design fundamentals', emoji: '🖌️' },
    { handle: '@FigmaDesign', name: 'Figma', cat: 'design', desc: 'Official Figma tutorials, components, prototyping, design systems', emoji: '✏️' },
    { handle: '@CharliMarieTV', name: 'Charli Marie', cat: 'design', desc: 'Graphic design, branding, Figma, freelance design career', emoji: '🎀' },
    { handle: '@flux-ux', name: 'Flux Academy', cat: 'design', desc: 'Web design, Webflow, freelancing, UX workflows', emoji: '🔄' },

    // === GATE & ENGINEERING ===
    { handle: '@GateSmashers', name: 'Gate Smashers', cat: 'gate', desc: 'GATE CS — DBMS, OS, COA, CN, Algorithms, Theory', emoji: '🛠️' },
    { handle: '@NesoAcademy', name: 'Neso Academy', cat: 'gate', desc: 'Network Theory, Digital Electronics, CS — GATE prep', emoji: '📡' },
    { handle: '@MITOpenCourseWare', name: 'MIT OpenCourseWare', cat: 'gate', desc: 'MIT full courses — EE, CS, Math, Physics, Engineering', emoji: '🎓' },
    { handle: '@nptel', name: 'NPTEL IIT JEE', cat: 'gate', desc: 'IIT lectures — Engineering, CS, Math, Management courses', emoji: '🏛️' },
    { handle: '@LoveBabbarCodes', name: 'Love Babbar', cat: 'gate', desc: 'DSA, C++, System Design, GATE prep — Hindi', emoji: '❤️' },

    // === UPSC & GK ===
    { handle: '@StudyIQ', name: 'StudyIQ IAS', cat: 'upsc', desc: 'UPSC IAS, Current Affairs, Polity, Geography, Economy', emoji: '🏛️' },
    { handle: '@PWOnlyIAS', name: 'PW Only IAS', cat: 'upsc', desc: 'UPSC CSE, Current Affairs, GS Paper coaching', emoji: '📰' },
    { handle: '@ShyamMourya', name: 'Khan Sir Official', cat: 'upsc', desc: 'General Knowledge, Math tricks, SSC, Railways — Hindi', emoji: '📖' },
    { handle: '@VisionIAS_Official', name: 'Vision IAS', cat: 'upsc', desc: 'UPSC IAS preparation — Polity, Economy, Environment', emoji: '👁️' },
  ];

  const viewInfo = {
    'view-overview': {
      title: 'Command Overview & Bento Analytics',
      desc: 'Monitor live focus metrics, study streaks, and manage your distraction-free workspace.'
    },
    'view-whitelist': {
      title: 'Study Websites Whitelist Manager',
      desc: 'Strict Whitelist Mode permits ONLY these approved educational and reference domains.'
    },
    'view-youtube': {
      title: 'YouTube Educational Channel Hub',
      desc: 'YouTube is filtered down strictly to verified creators. Unapproved videos are locked.'
    },
    'view-shield': {
      title: 'Distraction Shield & Shorts Eradicator',
      desc: 'Eradicate vertical dopamine traps and sanitize algorithmic interfaces across platforms.'
    }
  };

  // =========================================================================
  // Navigation View Switching with Tab Memory
  // =========================================================================
  function switchView(targetView) {
    if (!document.getElementById(targetView)) targetView = 'view-overview';

    railTabs.forEach((t) => t.classList.toggle('active', t.dataset.view === targetView));
    stageViews.forEach((v) => v.classList.toggle('active', v.id === targetView));

    if (viewInfo[targetView]) {
      viewTitle.textContent = viewInfo[targetView].title;
      viewDesc.textContent = viewInfo[targetView].desc;
    }
    localStorage.setItem('infifocus_active_tab', targetView);
  }

  railTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchView(tab.dataset.view);
    });
  });

  // Restore saved view on load
  const savedTab = localStorage.getItem('infifocus_active_tab') || 'view-overview';
  switchView(savedTab);

  // Initialize Data
  await refreshDashboard();
  setInterval(syncLiveTimers, 1000);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local') refreshDashboard();
  });

  // =========================================================================
  // 1. Data Refresh & Synchronization
  // =========================================================================
  async function refreshDashboard() {
    const data = await chrome.storage.local.get([
      'isAppEnabled',
      'sessionState',
      'allowedStudySites',
      'allowedYoutubeChannels',
      'blockedSites',
      'shieldSettings',
      'stats',
      'blockedHistory',
      'idleDurationMinutes',
      'isIdleCustom'
    ]);

    const isAppEnabled = data.isAppEnabled !== false;
    const isSessionActive = Boolean(data.sessionState && data.sessionState.isActive && data.sessionState.endTime > Date.now());

    if (dashboardPowerBtn && dashboardPowerText) {
      dashboardPowerBtn.classList.toggle('active', isAppEnabled);
      dashboardPowerBtn.classList.toggle('off', !isAppEnabled);
      dashboardPowerText.textContent = isAppEnabled ? 'App: ON' : 'App: PAUSED';
      dashboardPowerBtn.disabled = isSessionActive;
      dashboardPowerBtn.title = isSessionActive
        ? 'Cannot pause extension during an active unbreakable focus session'
        : (isAppEnabled ? 'Click to Pause Extension' : 'Click to Enable Extension');
    }

    localSessionState = data.sessionState || {};
    localAllowedSites = data.allowedStudySites || [];
    localAllowedChannels = data.allowedYoutubeChannels || [];
    localBlockedSites = data.blockedSites || [];
    localShieldSettings = data.shieldSettings || {};
    localStats = data.stats || {};
    localHistory = data.blockedHistory || [];

    if (!isSessionActive) {
      if (data.idleDurationMinutes) heroSelectedMinutes = data.idleDurationMinutes;
      isHeroCustomActive = Boolean(data.isIdleCustom);
      syncHeroPresetSelection();
    }

    updateLockBadges();
    syncLiveTimers();
    renderOverview();
    renderSitesList();
    renderChannelsList();
    renderShieldMatrix();
  }

  function updateLockBadges() {
    const isSessionActive = Boolean(localSessionState.isActive && localSessionState.endTime > Date.now());
    topbarLockIndicator.className = isSessionActive ? 'lock-shield-indicator locked' : 'lock-shield-indicator';
    topbarLockText.textContent = isSessionActive ? 'Unbreakable Focus Locked 🔒' : 'Unbreakable Lock Armed';
    sidebarStrictBadge.textContent = isSessionActive ? 'LOCKED 🔒' : 'UNBREAKABLE';
  }

  // =========================================================================
  // 2. Hero Preset Selection & Persistence
  // =========================================================================
  function syncHeroPresetSelection() {
    heroPresetButtons.forEach((btn) => {
      const val = btn.dataset.mins;
      if (isHeroCustomActive) {
        btn.classList.toggle('active', val === 'custom');
      } else {
        btn.classList.toggle('active', val === String(heroSelectedMinutes));
      }
    });

    if (isHeroCustomActive) {
      heroCustomInputBox.classList.remove('hidden');
      heroCustomMinsField.value = heroSelectedMinutes;
    } else {
      heroCustomInputBox.classList.add('hidden');
    }
  }

  async function persistDurationChoice() {
    await chrome.storage.local.set({
      idleDurationMinutes: heroSelectedMinutes,
      isIdleCustom: isHeroCustomActive
    });
  }

  heroPresetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
        showToast('Session is active. Duration cannot be changed.', true);
        return;
      }
      heroPresetButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const val = btn.dataset.mins;
      if (val === 'custom') {
        isHeroCustomActive = true;
        heroCustomInputBox.classList.remove('hidden');
        let parsed = parseInt(heroCustomMinsField.value, 10);
        if (isNaN(parsed) || parsed < 1) parsed = 45;
        heroSelectedMinutes = Math.min(360, Math.max(1, parsed));
        heroCustomMinsField.focus();
        heroCustomMinsField.select();
      } else {
        isHeroCustomActive = false;
        heroCustomInputBox.classList.add('hidden');
        heroSelectedMinutes = parseInt(val, 10) || 45;
      }

      heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
      persistDurationChoice();
    });
  });

  if (heroCustomMinus) {
    heroCustomMinus.addEventListener('click', () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) return;
      let current = parseInt(heroCustomMinsField.value, 10) || heroSelectedMinutes || 45;
      let next = Math.max(1, current - 5);
      heroSelectedMinutes = next;
      heroCustomMinsField.value = next;
      heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
      persistDurationChoice();
    });
  }

  if (heroCustomPlus) {
    heroCustomPlus.addEventListener('click', () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) return;
      let current = parseInt(heroCustomMinsField.value, 10) || heroSelectedMinutes || 45;
      let next = Math.min(360, current + 5);
      heroSelectedMinutes = next;
      heroCustomMinsField.value = next;
      heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
      persistDurationChoice();
    });
  }

  if (heroCustomMinsField) {
    heroCustomMinsField.addEventListener('input', () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) return;
      const raw = heroCustomMinsField.value.trim();
      if (raw === '') return;
      let val = parseInt(raw, 10);
      if (!isNaN(val) && val >= 1) {
        if (val > 360) val = 360;
        heroSelectedMinutes = val;
        heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
        sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
        sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
        persistDurationChoice();
      }
    });

    heroCustomMinsField.addEventListener('change', () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) return;
      let val = parseInt(heroCustomMinsField.value, 10);
      if (isNaN(val) || val < 1) val = 1;
      if (val > 360) val = 360;
      heroSelectedMinutes = val;
      heroCustomMinsField.value = heroSelectedMinutes;
      heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
      persistDurationChoice();
    });

    heroCustomMinsField.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleStartSession();
    });
  }

  // =========================================================================
  // 3. Live Timers Sync
  // =========================================================================
  function syncLiveTimers() {
    const isSessionActive = Boolean(localSessionState && localSessionState.isActive && localSessionState.endTime > Date.now());

    if (isSessionActive) {
      sidebarStatusIndicator.className = 'mini-timer-status active';
      sidebarStatusLabel.textContent = 'Focusing 🔒';

      if (heroLivePill) {
        heroLivePill.className = 'hero-live-pill strict';
        heroLivePill.textContent = '● Unbreakable Focus Active';
      }

      const remainingMs = localSessionState.endTime - Date.now();
      if (remainingMs > 0) {
        const totalSecs = Math.floor(remainingMs / 1000);
        const mins = Math.floor(totalSecs / 60);
        const secs = totalSecs % 60;
        const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        sidebarTimerDigits.textContent = timeStr;
        heroCountdown.textContent = timeStr;
        sidebarTimerCaption.textContent = `${localSessionState.durationMinutes}m unbreakable block`;
        heroHeading.textContent = 'Unbreakable Study Lock Engaged';

        // 100% Unbreakable: Buttons become locked status badges
        sidebarTimerBtn.className = 'mini-timer-cta locked';
        sidebarTimerBtn.textContent = '🔒 Locked Until 00:00';
        sidebarTimerBtn.disabled = true;

        heroActionBtn.className = 'hero-action-btn locked';
        heroActionBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span>🔒 Locked Until Timer Hits 00:00</span>
        `;
        heroActionBtn.disabled = true;
      } else {
        sidebarTimerDigits.textContent = '00:00';
        heroCountdown.textContent = '00:00';
      }
    } else {
      sidebarStatusIndicator.className = 'mini-timer-status';
      sidebarStatusLabel.textContent = 'Standby';
      sidebarTimerDigits.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      heroCountdown.textContent = `${String(heroSelectedMinutes).padStart(2, '0')}:00`;
      sidebarTimerCaption.textContent = 'Ready for Deep Work';
      heroHeading.textContent = 'Deep Work Sanctuary';

      if (heroLivePill) {
        heroLivePill.className = 'hero-live-pill';
        heroLivePill.textContent = '○ Standby Mode';
      }

      sidebarTimerBtn.className = 'mini-timer-cta';
      sidebarTimerBtn.textContent = `Start ${heroSelectedMinutes}m Session`;
      sidebarTimerBtn.disabled = false;

      heroActionBtn.className = 'hero-action-btn';
      heroActionBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        <span>Start Infi-Focus Session</span>
      `;
      heroActionBtn.disabled = false;
    }
  }

  // =========================================================================
  // 4. Session Start Action (UNBREAKABLE: Stop is strictly rejected)
  // =========================================================================
  async function handleStartSession() {
    if (localSessionState && localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('UNBREAKABLE FOCUS LOCK: Session cannot be stopped before 00:00 under any circumstances.', true);
      return;
    }

    const res = await chrome.runtime.sendMessage({
      action: 'startSession',
      durationMinutes: heroSelectedMinutes
    });

    if (res && res.success) {
      showToast('🔒 Unbreakable Infi-Focus Session Started! Stay focused.');
      await refreshDashboard();
    } else {
      showToast(res?.error || 'Failed to start session.', true);
    }
  }

  sidebarTimerBtn.addEventListener('click', () => {
    if (localSessionState && localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('UNBREAKABLE FOCUS LOCK: Session is 100% locked until timer hits 00:00.', true);
      return;
    }
    handleStartSession();
  });

  heroActionBtn.addEventListener('click', () => {
    if (localSessionState && localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('UNBREAKABLE FOCUS LOCK: Session is 100% locked until timer hits 00:00.', true);
      return;
    }
    handleStartSession();
  });

  if (dashboardPowerBtn) {
    dashboardPowerBtn.addEventListener('click', async () => {
      if (localSessionState && localSessionState.isActive && localSessionState.endTime > Date.now()) {
        showToast('Cannot pause extension during an active unbreakable focus session.', true);
        return;
      }
      const res = await chrome.runtime.sendMessage({ action: 'toggleMasterApp' });
      if (res && res.success) {
        showToast(res.isAppEnabled ? 'Infi-Focus: Activated 🛡️' : 'Infi-Focus: Paused ⏸️');
        await refreshDashboard();
      } else if (res && res.error) {
        showToast(res.error, true);
      }
    });
  }

  // =========================================================================
  // 5. View 1: Overview & Bento Stats
  // =========================================================================
  function renderOverview() {
    metricStreak.textContent = `${localStats.dailyStreak || 1} Days`;
    metricHours.textContent = `${(localStats.totalFocusHours || 0).toFixed(1)}h`;
    metricTodayMins.textContent = `Today: ${localStats.todayFocusMinutes || 0} minutes focused`;
    metricShorts.textContent = `${localStats.shortsBlockedCount || 0}`;
    metricSitesBlocked.textContent = `${localStats.blockedAttemptsCount || 0}`;

    // Render Feed Table
    feedTableBody.innerHTML = '';
    if (localHistory.length === 0) {
      feedTableBody.innerHTML = `
        <tr>
          <td colspan="4" class="feed-empty">No distraction attempts recorded yet. Your focus is completely pristine!</td>
        </tr>
      `;
      return;
    }

    localHistory.slice(0, 10).forEach((item) => {
      const row = document.createElement('tr');
      const timeStr = item.timestamp
        ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        : 'Just now';

      let catBadge = '<span class="badge-tag rose">Non-Whitelisted</span>';
      if (item.reason === 'shorts_blocked') catBadge = '<span class="badge-tag rose">Short-Form Reel</span>';
      else if (item.reason === 'youtube_channel_blocked') catBadge = '<span class="badge-tag rose">Unapproved Channel</span>';
      else if (item.reason === 'site_blacklisted') catBadge = '<span class="badge-tag rose">Blacklisted</span>';

      row.innerHTML = `
        <td>${timeStr}</td>
        <td>${catBadge}</td>
        <td style="max-width:320px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.url || item.detail)}">
          ${escapeHtml(item.url || item.detail || 'Target Link')}
        </td>
        <td><strong style="color:var(--cyber-emerald);">Intercepted 🛡️</strong></td>
      `;
      feedTableBody.appendChild(row);
    });
  }

  clearFeedBtn.addEventListener('click', async () => {
    if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('Cannot clear feed during an active focus session.', true);
      return;
    }
    await chrome.storage.local.set({ blockedHistory: [] });
    showToast('Distraction feed cleared.');
  });

  // =========================================================================
  // 6. View 2: Study Websites Whitelist
  // =========================================================================
  function cleanUrlToDomain(raw) {
    if (!raw) return '';
    return raw
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];
  }

  // Category Filter Chips
  catPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      catPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      selectedCategoryFilter = pill.dataset.cat || 'all';
      renderSitesList();
    });
  });

  function renderSitesList() {
    const isSessionActive = Boolean(localSessionState.isActive && localSessionState.endTime > Date.now());
    const filter = (filterSitesInput.value || '').toLowerCase().trim();
    const filtered = localAllowedSites.filter((s) => {
      const matchCat = selectedCategoryFilter === 'all' || s.category === selectedCategoryFilter;
      const matchText = (
        s.domain.toLowerCase().includes(filter) ||
        (s.title && s.title.toLowerCase().includes(filter)) ||
        (s.category && s.category.toLowerCase().includes(filter))
      );
      return matchCat && matchText;
    });

    sitesCounter.textContent = `${localAllowedSites.length} Domains Whitelisted`;
    sitesGrid.innerHTML = '';

    // Update Preset Buttons (Show ✓ if already added)
    if (sitePresetButtons && sitePresetButtons.length > 0) {
      sitePresetButtons.forEach((btn) => {
        if (!btn || !btn.dataset) return;
        const d = btn.dataset.domain || '';
        const title = btn.dataset.title || d;
        const isAdded = localAllowedSites.some((s) => s && s.domain === d);
        btn.classList.toggle('added', isAdded);
        btn.textContent = isAdded ? `✓ ${title}` : `+ ${title}`;
      });
    }

    if (filtered.length === 0) {
      sitesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
          No whitelisted study sites match your search or category filter.
        </div>
      `;
      return;
    }

    filtered.forEach((site) => {
      const card = document.createElement('div');
      card.className = 'bento-resource-card';

      card.innerHTML = `
        <div class="res-top">
          <img src="https://www.google.com/s2/favicons?domain=${site.domain}&sz=64" class="res-favicon" alt="Favicon" onerror="this.src='icons/icon-32.png'">
          <div class="res-meta">
            <div class="res-title" title="${escapeHtml(site.title || site.domain)}">${escapeHtml(site.title || site.domain)}</div>
            <div class="res-domain" title="${escapeHtml(site.domain)}">${escapeHtml(site.domain)}</div>
            <span class="res-chip">${escapeHtml(site.category || 'General')}</span>
          </div>
        </div>
        <div class="res-bottom">
          <a href="https://${site.domain}" target="_blank" rel="noopener noreferrer" class="res-action-link">
            Launch Site ↗
          </a>
          <button class="res-del-btn" data-site-id="${site.id}" title="${isSessionActive ? 'Locked during active session' : 'Remove'}" ${isSessionActive ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      `;
      sitesGrid.appendChild(card);
    });

    sitesGrid.querySelectorAll('.res-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
          showToast('Cannot delete whitelist entries during an active focus session.', true);
          return;
        }
        const siteId = btn.dataset.siteId;
        localAllowedSites = localAllowedSites.filter((s) => s.id !== siteId);
        await chrome.storage.local.set({ allowedStudySites: localAllowedSites });
        showToast('Domain removed from study whitelist.');
      });
    });
  }

  whitelistForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('Cannot add websites during an active focus session.', true);
      return;
    }

    const domain = cleanUrlToDomain(domainInput.value);
    if (!domain) return;

    if (localAllowedSites.some((s) => s.domain === domain)) {
      showToast('This domain is already on your study whitelist.', true);
      return;
    }

    const newSite = {
      id: `site_${Date.now()}`,
      domain,
      category: categorySelect.value || 'General',
      title: titleInput.value.trim() || domain
    };

    localAllowedSites.push(newSite);
    await chrome.storage.local.set({ allowedStudySites: localAllowedSites });
    domainInput.value = '';
    titleInput.value = '';
    showToast(`Added ${domain} to study whitelist!`);
  });

  sitePresetButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
        showToast('Cannot add sites during an active focus session.', true);
        return;
      }
      const domain = btn.dataset.domain;
      const cat = btn.dataset.cat;
      const title = btn.dataset.title;

      if (localAllowedSites.some((s) => s.domain === domain)) {
        showToast(`${domain} is already whitelisted.`);
        return;
      }

      localAllowedSites.push({
        id: `site_${Date.now()}`,
        domain,
        category: cat,
        title
      });

      await chrome.storage.local.set({ allowedStudySites: localAllowedSites });
      showToast(`Whitelisted ${domain}!`);
    });
  });

  filterSitesInput.addEventListener('input', renderSitesList);

  // =========================================================================
  // 7. View 3: YouTube Study Channel Hub
  // =========================================================================
  function normalizeChannelInput(raw) {
    if (!raw) return '';
    let val = raw.trim();
    if (val.includes('/@')) {
      val = val.split('/@')[1].split('/')[0];
    }
    return val.startsWith('@') ? val : `@${val}`;
  }

  function renderChannelsList() {
    const isSessionActive = Boolean(localSessionState.isActive && localSessionState.endTime > Date.now());
    const filter = (filterChannelsInput.value || '').toLowerCase().trim();
    const filtered = localAllowedChannels.filter((c) => {
      return (
        (c.handle && c.handle.toLowerCase().includes(filter)) ||
        (c.name && c.name.toLowerCase().includes(filter))
      );
    });

    channelsCounter.textContent = `${localAllowedChannels.length} Channels Approved`;
    channelsGrid.innerHTML = '';

    // Update Channel Preset Buttons
    if (channelPresetButtons && channelPresetButtons.length > 0) {
      channelPresetButtons.forEach((btn) => {
        if (!btn || !btn.dataset) return;
        const h = btn.dataset.handle || '';
        const name = btn.dataset.name || h;
        const isAdded = localAllowedChannels.some((c) => c && c.handle && c.handle.toLowerCase() === h.toLowerCase());
        btn.classList.toggle('added', isAdded);
        btn.textContent = isAdded ? `✓ ${name}` : `+ ${name}`;
      });
    }

    if (filtered.length === 0) {
      channelsGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px; color: var(--text-muted);">
          No approved educational channels match your search.
        </div>
      `;
      return;
    }

    filtered.forEach((ch) => {
      const card = document.createElement('div');
      card.className = 'bento-resource-card';

      const initial = (ch.name || ch.handle || 'Y').replace('@', '').charAt(0).toUpperCase();

      card.innerHTML = `
        <div class="res-top">
          <div class="res-avatar">${initial}</div>
          <div class="res-meta">
            <div class="res-title">
              ${escapeHtml(ch.name || ch.handle)}
              <svg viewBox="0 0 24 24" fill="currentColor" class="verified-svg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <div class="res-domain">${escapeHtml(ch.handle)}</div>
            <span class="res-chip emerald">Verified Study Channel</span>
          </div>
        </div>
        <div class="res-bottom">
          <a href="https://www.youtube.com/${ch.handle}/videos" target="_blank" rel="noopener noreferrer" class="res-action-link">
            Watch Lectures ↗
          </a>
          <button class="res-del-btn" data-ch-id="${ch.id}" title="${isSessionActive ? 'Locked during active session' : 'Remove'}" ${isSessionActive ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      `;
      channelsGrid.appendChild(card);
    });

    channelsGrid.querySelectorAll('.res-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
          showToast('Cannot delete channels during an active focus session.', true);
          return;
        }
        const chId = btn.dataset.chId;
        localAllowedChannels = localAllowedChannels.filter((c) => c.id !== chId);
        await chrome.storage.local.set({ allowedYoutubeChannels: localAllowedChannels });
        showToast('Channel removed from approved whitelist.');
      });
    });
  }

  channelForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('Cannot add channels during an active focus session.', true);
      return;
    }

    const handle = normalizeChannelInput(channelInput.value);
    if (!handle) return;

    const name = channelNameField.value.trim() || handle;

    if (localAllowedChannels.some((c) => c.handle?.toLowerCase() === handle.toLowerCase())) {
      showToast('This creator is already on your approved list.', true);
      return;
    }

    localAllowedChannels.push({
      id: `ch_${Date.now()}`,
      handle,
      name
    });

    await chrome.storage.local.set({ allowedYoutubeChannels: localAllowedChannels });
    channelInput.value = '';
    channelNameField.value = '';
    showToast(`Approved channel ${handle}!`);
  });

  channelPresetButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
        showToast('Cannot add channels during an active focus session.', true);
        return;
      }
      const handle = btn.dataset.handle;
      const name = btn.dataset.name;

      if (localAllowedChannels.some((c) => c.handle?.toLowerCase() === handle.toLowerCase())) {
        showToast(`${handle} is already approved.`);
        return;
      }

      localAllowedChannels.push({
        id: `ch_${Date.now()}`,
        handle,
        name
      });

      await chrome.storage.local.set({ allowedYoutubeChannels: localAllowedChannels });
      showToast(`Approved ${handle}!`);
    });
  });

  filterChannelsInput.addEventListener('input', renderChannelsList);

  // =========================================================================
  // 8. YouTube Hub Tab Switching
  // =========================================================================
  ytHubTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      ytHubTabs.forEach((t) => t.classList.remove('active'));
      ytTabPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      const panelId = `tab-${tab.dataset.tab}`;
      const panel = document.getElementById(panelId);
      if (panel) panel.classList.add('active');
      if (tab.dataset.tab === 'discover') renderDiscoverChannels();
    });
  });

  // Category filter for discover
  discCatPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      discCatPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeDiscoverCat = pill.dataset.discCat || 'all';
      renderDiscoverChannels();
    });
  });

  if (discoverSearchInput) {
    discoverSearchInput.addEventListener('input', () => {
      discoverSearchQuery = discoverSearchInput.value.toLowerCase().trim();
      renderDiscoverChannels();
    });
  }

  // =========================================================================
  // 9. Render Discover Channels Grid (60+ Directory)
  // =========================================================================
  function renderDiscoverChannels() {
    if (!discoverGrid) return;

    let list = STUDY_CHANNELS_DB;

    // Filter by category
    if (activeDiscoverCat !== 'all') {
      list = list.filter((ch) => ch.cat === activeDiscoverCat);
    }

    // Filter by search
    if (discoverSearchQuery) {
      list = list.filter((ch) =>
        ch.name.toLowerCase().includes(discoverSearchQuery) ||
        ch.handle.toLowerCase().includes(discoverSearchQuery) ||
        ch.desc.toLowerCase().includes(discoverSearchQuery)
      );
    }

    discoverGrid.innerHTML = '';

    if (list.length === 0) {
      discoverGrid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted);">
          No study channels match your search. Try a different keyword or category.
        </div>
      `;
      return;
    }

    list.forEach((ch) => {
      const isAlreadyAdded = localAllowedChannels.some(
        (c) => c.handle?.toLowerCase() === ch.handle.toLowerCase()
      );

      const card = document.createElement('div');
      card.className = 'disc-channel-card' + (isAlreadyAdded ? ' disc-added' : '');

      card.innerHTML = `
        <div class="disc-card-top">
          <div class="disc-emoji-avatar">${ch.emoji}</div>
          <div class="disc-card-meta">
            <div class="disc-card-name">${escapeHtml(ch.name)}</div>
            <div class="disc-card-handle">${escapeHtml(ch.handle)}</div>
          </div>
        </div>
        <div class="disc-card-desc">${escapeHtml(ch.desc)}</div>
        <div class="disc-card-footer">
          <a href="https://www.youtube.com/${ch.handle}/videos" target="_blank" rel="noopener noreferrer" class="disc-preview-link">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
            Preview
          </a>
          <button class="disc-add-btn ${isAlreadyAdded ? 'added' : ''}" data-handle="${ch.handle}" data-name="${ch.name}">
            ${isAlreadyAdded ? '✓ Added' : '+ Add to Study List'}
          </button>
        </div>
      `;

      discoverGrid.appendChild(card);
    });

    // Bind add buttons
    discoverGrid.querySelectorAll('.disc-add-btn:not(.added)').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
          showToast('Cannot add channels during an active focus session.', true);
          return;
        }
        const handle = btn.dataset.handle;
        const name = btn.dataset.name;

        if (localAllowedChannels.some((c) => c.handle?.toLowerCase() === handle.toLowerCase())) {
          showToast(`${handle} is already approved.`);
          return;
        }

        localAllowedChannels.push({
          id: `ch_${Date.now()}`,
          handle,
          name
        });
        await chrome.storage.local.set({ allowedYoutubeChannels: localAllowedChannels });
        showToast(`✅ ${name} added to your Study Hub!`);
        renderDiscoverChannels();
        renderChannelsList();
      });
    });
  }

  // =========================================================================
  // 10. View 4: Distraction Shield Matrix
  // =========================================================================
  function renderShieldMatrix() {
    const isSessionRunning = Boolean(localSessionState.isActive && localSessionState.endTime > Date.now());

    if (toggleBlockYt) toggleBlockYt.checked = Boolean(localShieldSettings.blockYoutubeCompletely);
    toggleShorts.checked = Boolean(localShieldSettings.blockShortsAlways !== false);
    toggleReels.checked = Boolean(localShieldSettings.blockReelsAlways !== false);
    toggleHomeFeed.checked = Boolean(localShieldSettings.hideYTHomeFeed !== false);
    toggleWatchFocus.checked = Boolean(localShieldSettings.hideYTSidebarRecommendations !== false);
    toggleBlacklist.checked = Boolean(localShieldSettings.alwaysOnBlacklist !== false);

    // Disable all toggles while focus timer is actively running
    [toggleBlockYt, toggleShorts, toggleReels, toggleHomeFeed, toggleWatchFocus, toggleBlacklist].forEach((t) => {
      if (t) {
        t.disabled = isSessionRunning;
        t.title = isSessionRunning ? 'Focus timer is running! Settings are locked.' : '';
      }
    });

    renderBlacklistTags();
  }

  async function updateShieldSettings(updates) {
    if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('🔒 Focus timer running! Settings cannot be changed during an active session.', true);
      renderShieldMatrix();
      return;
    }
    localShieldSettings = { ...localShieldSettings, ...updates };
    await chrome.storage.local.set({ shieldSettings: localShieldSettings });
    showToast('Distraction Shield Matrix updated! 🛡️');
  }

  if (toggleBlockYt) {
    toggleBlockYt.addEventListener('change', () => {
      updateShieldSettings({ blockYoutubeCompletely: toggleBlockYt.checked });
    });
  }
  toggleShorts.addEventListener('change', () => updateShieldSettings({ blockShortsAlways: toggleShorts.checked }));
  toggleReels.addEventListener('change', () => updateShieldSettings({ blockReelsAlways: toggleReels.checked }));
  toggleHomeFeed.addEventListener('change', () => updateShieldSettings({ hideYTHomeFeed: toggleHomeFeed.checked }));
  toggleWatchFocus.addEventListener('change', () => {
    updateShieldSettings({
      hideYTSidebarRecommendations: toggleWatchFocus.checked,
      hideYTComments: toggleWatchFocus.checked,
      hideYTEndScreens: toggleWatchFocus.checked
    });
  });
  toggleBlacklist.addEventListener('change', () => updateShieldSettings({ alwaysOnBlacklist: toggleBlacklist.checked }));

  function renderBlacklistTags() {
    blacklistTagsGrid.innerHTML = '';
    const isSessionActive = Boolean(localSessionState.isActive && localSessionState.endTime > Date.now());

    localBlockedSites.forEach((site) => {
      const tag = document.createElement('div');
      tag.className = 'bl-tag';
      tag.innerHTML = `
        <span>${escapeHtml(site)}</span>
        <button type="button" class="bl-del-btn" data-site="${site}" ${isSessionActive ? 'disabled' : ''}>&times;</button>
      `;
      blacklistTagsGrid.appendChild(tag);
    });

    blacklistTagsGrid.querySelectorAll('.bl-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
          showToast('Cannot modify blacklist during an active focus session.', true);
          return;
        }
        const s = btn.dataset.site;
        localBlockedSites = localBlockedSites.filter((item) => item !== s);
        await chrome.storage.local.set({ blockedSites: localBlockedSites });
        showToast(`Removed ${s} from permanent blacklist.`);
      });
    });
  }

  blacklistForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (localSessionState.isActive && localSessionState.endTime > Date.now()) {
      showToast('Cannot add blacklisted domains during an active focus session.', true);
      return;
    }

    const domain = cleanUrlToDomain(blacklistInput.value);
    if (!domain) return;

    if (localBlockedSites.includes(domain)) {
      showToast('Domain is already blacklisted.', true);
      return;
    }

    localBlockedSites.push(domain);
    await chrome.storage.local.set({ blockedSites: localBlockedSites });
    blacklistInput.value = '';
    showToast(`Added ${domain} to 24/7 distraction blacklist!`);
  });

  // =========================================================================
  // Toast Helper
  // =========================================================================
  let toastTimer = null;
  function showToast(msg, isError = false) {
    dashToast.textContent = msg;
    dashToast.className = isError ? 'dash-toast error' : 'dash-toast';
    dashToast.classList.remove('hidden');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dashToast.classList.add('hidden');
    }, 3200);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
