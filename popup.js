/**
 * Infi-Focus v2.0 — Popup Controller
 * Circular Timer Ring, Smart Context Dock, Bento Metrics, Shield Bar Toggles.
 * UNBREAKABLE FOCUS: Once a session starts, it cannot be stopped early.
 * The CTA button locks into a permanent "Locked Until 00:00" state.
 */

document.addEventListener('DOMContentLoaded', async () => {
  // =========================================================================
  // DOM refs
  // =========================================================================
  const statusPill   = document.getElementById('status-pill');
  const statusDot    = document.getElementById('status-dot');
  const statusText   = document.getElementById('status-text');
  const btnAppToggle = document.getElementById('btn-app-toggle');
  const btnStrictInfo= document.getElementById('btn-strict-info');
  const btnExpandDash= document.getElementById('btn-expand-dash');

  const timerStage   = document.getElementById('timer-stage');
  const timerDisplay = document.getElementById('timer-display');
  const timerBadge   = document.getElementById('timer-badge');
  const ringFill     = document.getElementById('ring-fill');
  const ambientGlow  = document.getElementById('ambient-glow');

  const chipRow      = document.getElementById('chip-row');
  const chips        = document.querySelectorAll('.chip');
  const customRow    = document.getElementById('custom-row');
  const customMins   = document.getElementById('custom-mins');
  const btnStepMinus = document.getElementById('btn-step-minus');
  const btnStepPlus  = document.getElementById('btn-step-plus');

  const ctaBtn       = document.getElementById('cta-btn');
  const ctaIcon      = document.getElementById('cta-icon');
  const ctaLabel     = document.getElementById('cta-label');

  const dockFavicon  = document.getElementById('dock-favicon');
  const dockDomain   = document.getElementById('dock-domain');
  const dockStatus   = document.getElementById('dock-status');
  const dockBtn      = document.getElementById('dock-btn');
  const dockBtnLabel = document.getElementById('dock-btn-label');
  const dockToast    = document.getElementById('dock-toast');

  const focusTimeEl  = document.getElementById('focus-time');
  const streakBadge  = document.getElementById('streak-badge');
  const blockedCount = document.getElementById('blocked-count');

  const pillShorts   = document.getElementById('pill-shorts');
  const pillReels    = document.getElementById('pill-reels');
  const pillCleanYt  = document.getElementById('pill-cleanyt');
  const pillBlockYt  = document.getElementById('pill-blockyt');

  // Constants
  const RING_C = 596.9; // 2π × 95
  ringFill.style.strokeDasharray = String(RING_C);

  let selectedMins    = 45;
  let isCustomMode    = false;
  let currentTabInfo  = { domain: '', isYoutube: false, channel: '' };

  // =========================================================================
  // BOOT
  // =========================================================================
  await inspectCurrentTab();
  await loadState();
  setInterval(tickTimer, 1000);

  // =========================================================================
  // 1. Inspect active browser tab
  // =========================================================================
  async function inspectCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.url) {
        dockDomain.textContent = 'Chrome System Page';
        dockStatus.textContent = 'Protected browser page';
        dockBtn.disabled = true;
        return;
      }

      const urlObj = new URL(tab.url);
      currentTabInfo.domain = urlObj.hostname.replace(/^www\./, '');

      if (currentTabInfo.domain) {
        dockFavicon.src = `https://www.google.com/s2/favicons?domain=${currentTabInfo.domain}&sz=32`;
        dockFavicon.onerror = () => { dockFavicon.src = 'icons/icon-16.png'; };
        dockDomain.textContent = currentTabInfo.domain;
      }

      if (currentTabInfo.domain.includes('youtube.com')) {
        currentTabInfo.isYoutube = true;
        if (urlObj.pathname === '/watch') {
          dockStatus.textContent = 'YouTube Video Page';
          dockBtnLabel.textContent = '+ Whitelist Channel';
        } else if (urlObj.pathname.startsWith('/@')) {
          const handlePart = urlObj.pathname.split('/@')[1] || '';
          currentTabInfo.channel = `@${handlePart.split('/')[0]}`;
          dockDomain.textContent = currentTabInfo.channel;
          dockStatus.textContent = 'YouTube Channel Page';
          dockBtnLabel.textContent = '+ Whitelist Channel';
        } else {
          dockStatus.textContent = 'YouTube Home / Browse';
          dockBtnLabel.textContent = 'YouTube Allowed';
          dockBtn.disabled = true;
        }
      } else {
        dockStatus.textContent = 'Standard Website';
        dockBtnLabel.textContent = '+ Whitelist Site';
      }
    } catch {
      dockDomain.textContent = 'Active Tab';
      dockBtn.disabled = true;
    }
  }

  // =========================================================================
  // 2. Load & render storage state
  // =========================================================================
  async function loadState() {
    const {
      isAppEnabled = true,
      sessionState,
      stats,
      shieldSettings,
      idleDurationMinutes = 45,
      isIdleCustom = false
    } = await chrome.storage.local.get([
      'isAppEnabled', 'sessionState', 'stats', 'shieldSettings',
      'idleDurationMinutes', 'isIdleCustom'
    ]);

    // App toggle button
    btnAppToggle.classList.toggle('on', Boolean(isAppEnabled));
    btnAppToggle.classList.toggle('off', !Boolean(isAppEnabled));

    // Strict lock icon — always locked, just informational
    btnStrictInfo.classList.add('lock-active');

    // Stats
    if (stats) {
      focusTimeEl.textContent = `${stats.todayFocusMinutes || 0}m`;
      streakBadge.textContent = `${stats.dailyStreak || 1}d streak`;
      blockedCount.textContent = String(stats.blockedAttemptsCount || 0);
    }

    // Shield pills
    if (shieldSettings) {
      syncPill(pillShorts, shieldSettings.blockShortsAlways);
      syncPill(pillReels, shieldSettings.blockReelsAlways);
      syncPill(pillCleanYt, shieldSettings.hideYTHomeFeed);
      syncPill(pillBlockYt, shieldSettings.blockYoutubeCompletely);
    }

    if (sessionState && sessionState.isActive && sessionState.endTime > Date.now()) {
      renderActive(sessionState);
    } else {
      selectedMins = idleDurationMinutes || 45;
      isCustomMode = Boolean(isIdleCustom);
      renderIdle();
    }
  }

  function syncPill(el, isOn) {
    if (!el) return;
    el.classList.toggle('on', Boolean(isOn));
    el.querySelector('.pill-dot').style.boxShadow = isOn ? '0 0 4px #10B981' : '';
  }

  // =========================================================================
  // 3. RENDER: Active Session State
  // =========================================================================
  function renderActive(state) {
    // Status pill
    statusPill.className = 'status-pill locked';
    statusText.textContent = '🔒 Unbreakable Focus';

    // Timer ring colors
    timerStage.classList.add('active');
    timerBadge.textContent = 'UNBREAKABLE FOCUS LOCKED 🔒';
    timerBadge.style.background = '#FFF1F2';
    timerBadge.style.borderColor = '#FDA4AF';
    timerBadge.style.color = '#E11D48';

    // Chip row hidden
    chipRow.classList.add('hidden');
    customRow.classList.add('hidden');

    // CTA locked state — PERMANENTLY LOCKED, no click handler
    ctaBtn.className = 'cta-btn locked';
    ctaIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
    ctaLabel.textContent = '🔒 Locked Until Timer Hits 00:00';

    // Dock & shields locked during session
    dockBtn.disabled = true;
    dockStatus.textContent = 'Locked during Focus Session';
    lockShieldPills(true);
    btnAppToggle.disabled = true;

    tickTimer();
  }

  // =========================================================================
  // 4. RENDER: Idle / Standby State
  // =========================================================================
  function renderIdle() {
    statusPill.className = 'status-pill';
    statusText.textContent = 'Standby';

    timerStage.classList.remove('active');
    timerBadge.style.background = '';
    timerBadge.style.borderColor = '';
    timerBadge.style.color = '';
    timerBadge.textContent = 'READY TO FOCUS';

    chipRow.classList.remove('hidden');
    renderChips();

    ctaBtn.className = 'cta-btn';
    ctaIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
    ctaLabel.textContent = 'Start Infi-Focus Session';

    dockBtn.disabled = false;
    dockStatus.textContent = currentTabInfo.isYoutube ? 'YouTube Channel Page' : 'Standard Website';
    lockShieldPills(false);
    btnAppToggle.disabled = false;

    timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
    ringFill.style.strokeDashoffset = '0';
  }

  function lockShieldPills(lock) {
    [pillShorts, pillReels, pillCleanYt, pillBlockYt].forEach((p) => {
      if (p) p.classList.toggle('locked-pill', lock);
    });
  }

  // =========================================================================
  // 5. Live Timer Tick
  // =========================================================================
  async function tickTimer() {
    const { sessionState } = await chrome.storage.local.get('sessionState');
    if (!sessionState || !sessionState.isActive || !sessionState.endTime) return;

    const remaining = sessionState.endTime - Date.now();
    if (remaining <= 0) {
      timerDisplay.textContent = '00:00';
      ringFill.style.strokeDashoffset = String(RING_C);
      await loadState();
      return;
    }

    const totalSecs = Math.floor(remaining / 1000);
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    const totalMs = sessionState.durationMinutes * 60 * 1000;
    const ratio = Math.max(0, Math.min(1, remaining / totalMs));
    ringFill.style.strokeDashoffset = String(RING_C * (1 - ratio));
  }

  // =========================================================================
  // 6. Duration Chip Selection
  // =========================================================================
  function renderChips() {
    chips.forEach((chip) => {
      const val = chip.dataset.mins;
      if (isCustomMode) {
        chip.classList.toggle('active', val === 'custom');
      } else {
        chip.classList.toggle('active', val === String(selectedMins));
      }
    });
    customRow.classList.toggle('hidden', !isCustomMode);
    if (isCustomMode) customMins.value = selectedMins;
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.mins;
      if (val === 'custom') {
        isCustomMode = true;
        const v = parseInt(customMins.value, 10);
        if (!isNaN(v) && v >= 1) selectedMins = Math.min(360, v);
        renderChips();
        customMins.focus();
        customMins.select();
      } else {
        isCustomMode = false;
        selectedMins = parseInt(val, 10) || 45;
        renderChips();
        timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
      }
      persistDuration();
    });
  });

  btnStepMinus.addEventListener('click', () => {
    const v = parseInt(customMins.value, 10) || selectedMins;
    selectedMins = Math.max(1, v - 5);
    customMins.value = selectedMins;
    timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
    persistDuration();
  });

  btnStepPlus.addEventListener('click', () => {
    const v = parseInt(customMins.value, 10) || selectedMins;
    selectedMins = Math.min(360, v + 5);
    customMins.value = selectedMins;
    timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
    persistDuration();
  });

  customMins.addEventListener('input', () => {
    const v = parseInt(customMins.value, 10);
    if (!isNaN(v) && v >= 1) {
      selectedMins = Math.min(360, v);
      timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
      persistDuration();
    }
  });

  customMins.addEventListener('change', () => {
    let v = parseInt(customMins.value, 10);
    if (isNaN(v) || v < 1) v = 1;
    if (v > 360) v = 360;
    selectedMins = v;
    customMins.value = v;
    timerDisplay.textContent = `${String(selectedMins).padStart(2, '0')}:00`;
    persistDuration();
  });

  customMins.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') ctaBtn.click();
  });

  async function persistDuration() {
    await chrome.storage.local.set({ idleDurationMinutes: selectedMins, isIdleCustom: isCustomMode });
  }

  // =========================================================================
  // 7. CTA Button — Start session only (stop is impossible during session)
  // =========================================================================
  ctaBtn.addEventListener('click', async () => {
    // If locked state (active session), do nothing — UI is already in locked state
    if (ctaBtn.classList.contains('locked')) return;

    const { sessionState } = await chrome.storage.local.get('sessionState');
    if (sessionState && sessionState.isActive) return;

    // Start session
    const res = await chrome.runtime.sendMessage({
      action: 'startSession',
      durationMinutes: selectedMins
    });

    if (res && res.success) {
      showToast('🔒 Unbreakable Focus Session Started!');
      await loadState();
    } else {
      showToast(res?.error || 'Failed to start session.', true);
    }
  });

  // =========================================================================
  // 8. App Toggle
  // =========================================================================
  btnAppToggle.addEventListener('click', async () => {
    const { sessionState } = await chrome.storage.local.get('sessionState');
    if (sessionState && sessionState.isActive) {
      showToast('Cannot pause app during an active focus session.', true);
      return;
    }
    const res = await chrome.runtime.sendMessage({ action: 'toggleMasterApp' });
    if (res && res.success) {
      showToast(res.isAppEnabled ? 'Infi-Focus: Active 🛡️' : 'Infi-Focus: Paused ⏸️');
      await loadState();
    }
  });

  // =========================================================================
  // 9. Strict Lock Info Button (informational only)
  // =========================================================================
  btnStrictInfo.addEventListener('click', () => {
    showToast('All Infi-Focus sessions are 100% Unbreakable. Stay focused!');
  });

  // =========================================================================
  // 10. Expand Dashboard
  // =========================================================================
  btnExpandDash.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  });

  // =========================================================================
  // 11. Context Dock Quick Whitelist
  // =========================================================================
  dockBtn.addEventListener('click', async () => {
    if (!currentTabInfo.domain) return;

    if (currentTabInfo.isYoutube) {
      let handle = currentTabInfo.channel;
      if (!handle) {
        // On /watch page, try to get handle from content script via tab query
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && tab.url) {
          const urlObj = new URL(tab.url);
          if (urlObj.pathname.startsWith('/@')) {
            handle = `@${urlObj.pathname.split('/@')[1].split('/')[0]}`;
          }
        }
      }
      if (!handle) {
        showToast('Could not detect channel. Try from channel page or use Dashboard.', true);
        return;
      }
      const res = await chrome.runtime.sendMessage({ action: 'whitelistYoutubeChannel', handle, name: handle });
      if (res && res.success) {
        showToast(`✓ Whitelisted ${handle}`);
        dockStatus.textContent = '✓ Channel approved for study!';
      } else {
        showToast(res?.error || 'Failed to whitelist channel.', true);
      }
    } else {
      const res = await chrome.runtime.sendMessage({ action: 'whitelistCurrentTab', category: 'General' });
      if (res && res.success) {
        showToast(`✓ Whitelisted ${currentTabInfo.domain}`);
        dockBtn.disabled = true;
        dockStatus.textContent = '✓ Site added to study whitelist!';
      } else {
        showToast(res?.error || 'Failed to whitelist.', true);
      }
    }
  });

  // =========================================================================
  // 12. Shield Bar Toggles
  // =========================================================================
  async function bindShieldPill(el, key, label) {
    if (!el) return;
    el.addEventListener('click', async () => {
      if (el.classList.contains('locked-pill')) return;
      const { sessionState } = await chrome.storage.local.get('sessionState');
      if (sessionState && sessionState.isActive) {
        showToast('Cannot change settings during an active session.', true);
        return;
      }
      const { shieldSettings = {} } = await chrome.storage.local.get('shieldSettings');
      const newVal = !shieldSettings[key];
      const res = await chrome.runtime.sendMessage({ action: 'toggleShieldSetting', key, value: newVal });
      if (res && res.success) {
        syncPill(el, newVal);
        showToast(`${label}: ${newVal ? 'ON ✓' : 'OFF'}`);
      } else {
        showToast(res?.error || 'Failed to toggle setting.', true);
      }
    });
  }

  bindShieldPill(pillShorts, 'blockShortsAlways', 'Shorts Block');
  bindShieldPill(pillReels, 'blockReelsAlways', 'Reels Block');
  bindShieldPill(pillCleanYt, 'hideYTHomeFeed', 'Clean YouTube');
  bindShieldPill(pillBlockYt, 'blockYoutubeCompletely', 'Block YouTube');

  // =========================================================================
  // 13. Toast Helper
  // =========================================================================
  let toastTimer = null;
  function showToast(msg, isError = false) {
    dockToast.textContent = msg;
    dockToast.className = `dock-toast${isError ? ' error' : ''}`;
    dockToast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dockToast.classList.add('hidden'), 3000);
  }

  // =========================================================================
  // 14. Real-time storage sync
  // =========================================================================
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local') {
      if (changes.sessionState || changes.isAppEnabled || changes.stats) {
        loadState();
      }
    }
  });
});
