/**
 * Infi-Focus v2.0 — Blocked Page Controller
 * Displays reason, live countdown, rotating quotes, and pivot launcher.
 * NO STOP SESSION BUTTON — sessions are 100% unbreakable.
 */

(function () {
  'use strict';

  // =========================================================================
  // Discipline Quotes
  // =========================================================================
  const QUOTES = [
    { text: 'Clarity about what matters provides clarity about what does not.', author: '— Cal Newport, Deep Work' },
    { text: 'You have power over your mind, not outside events. Realize this, and you will find strength.', author: '— Marcus Aurelius, Meditations' },
    { text: 'Every action you take is a vote for the type of person you wish to become.', author: '— James Clear, Atomic Habits' },
    { text: 'Begin at once to live, and count each day as a separate life.', author: '— Seneca' },
    { text: 'Make the best use of what is in your power, and take the rest as it happens.', author: '— Epictetus' },
    { text: 'The successful warrior is the average man, with laser-like focus.', author: '— Bruce Lee' },
    { text: 'Either you run the day or the day runs you.', author: '— Jim Rohn' },
    { text: 'Focus on being productive instead of busy.', author: '— Tim Ferriss, The 4-Hour Workweek' },
    { text: 'The key is not to prioritize what\'s on your schedule, but to schedule your priorities.', author: '— Stephen R. Covey' },
    { text: 'Your focus determines your reality.', author: '— Qui-Gon Jinn' },
    { text: 'Discipline is the bridge between goals and accomplishment.', author: '— Jim Rohn' },
    { text: 'First say to yourself what you would be, and then do what you have to do.', author: '— Epictetus' },
    { text: 'It is not that we have a short time to live, but that we waste a lot of it.', author: '— Seneca, On the Shortness of Life' },
    { text: 'Deep work is the ability to focus without distraction on a cognitively demanding task.', author: '— Cal Newport' },
    { text: 'The impediment to action advances action. What stands in the way becomes the way.', author: '— Marcus Aurelius' }
  ];

  // =========================================================================
  // Reason Configuration
  // =========================================================================
  const REASONS = {
    site_not_whitelisted: {
      badge: 'SITE NOT WHITELISTED',
      badgeClass: '',
      title: 'Site Not in Study Whitelist',
      desc: 'This website is not approved for your Infi-Focus study session. Your whitelist enforces distraction-free deep work.',
      iconClass: ''
    },
    shorts_blocked: {
      badge: 'SHORT-FORM VIDEO ERADICATED',
      badgeClass: 'shorts',
      title: 'Shorts & Reels Eradicated',
      desc: 'YouTube Shorts, Instagram Reels, and TikTok are permanently blocked by Infi-Focus. Protect your attention span.',
      iconClass: 'shorts-icon'
    },
    youtube_completely_blocked: {
      badge: 'YOUTUBE COMPLETELY BLOCKED',
      badgeClass: '',
      title: 'YouTube is Fully Blocked',
      desc: 'The "Block YouTube Completely" shield is active. All YouTube access has been disabled. Focus on your studies.',
      iconClass: ''
    },
    site_blacklisted: {
      badge: 'DISTRACTION SITE BLOCKED',
      badgeClass: 'blacklist',
      title: 'Blacklisted Distraction Site',
      desc: 'This site is on your permanent Always-On Distraction Blacklist and is blocked around the clock.',
      iconClass: ''
    },
    youtube_channel_blocked: {
      badge: 'UNAPPROVED YOUTUBE CHANNEL',
      badgeClass: '',
      title: 'Channel Not in Study Hub',
      desc: 'This YouTube channel is not in your approved educational channel list. Only verified study channels are permitted during focus sessions.',
      iconClass: ''
    }
  };

  // =========================================================================
  // Parse URL params
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const reason = params.get('reason') || 'site_not_whitelisted';
  const targetUrl = params.get('url') || '';

  // =========================================================================
  // Apply reason-specific UI
  // =========================================================================
  const cfg = REASONS[reason] || REASONS.site_not_whitelisted;

  const reasonBadge = document.getElementById('reason-badge');
  const blockIconWrap = document.getElementById('block-icon-wrap');
  const shieldTitle = document.getElementById('shield-title');
  const shieldDesc = document.getElementById('shield-desc');
  const targetUrlEl = document.getElementById('target-url');
  const targetCard = document.getElementById('target-card');

  if (reasonBadge) {
    reasonBadge.textContent = cfg.badge;
    if (cfg.badgeClass) reasonBadge.classList.add(cfg.badgeClass);
  }
  if (blockIconWrap && cfg.iconClass) blockIconWrap.classList.add(cfg.iconClass);
  if (shieldTitle) shieldTitle.textContent = cfg.title;
  if (shieldDesc) shieldDesc.textContent = cfg.desc;

  if (targetUrl && targetUrlEl && targetCard) {
    try {
      const urlObj = new URL(targetUrl);
      targetUrlEl.textContent = urlObj.hostname.replace(/^www\./, '') + (urlObj.pathname !== '/' ? urlObj.pathname : '');
    } catch {
      targetUrlEl.textContent = targetUrl.slice(0, 60);
    }
  } else if (targetCard) {
    targetCard.style.display = 'none';
  }

  // =========================================================================
  // Shorts-specific icon
  // =========================================================================
  if (reason === 'shorts_blocked' && blockIconWrap) {
    blockIconWrap.innerHTML = `
      <svg class="block-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <line x1="4" y1="4" x2="20" y2="20"/>
      </svg>
    `;
  }

  // =========================================================================
  // Rotating Quotes
  // =========================================================================
  const quoteText = document.getElementById('quote-text');
  const quoteAttr = document.getElementById('quote-attr');

  function rotateQuote() {
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    if (quoteText) quoteText.textContent = `"${q.text}"`;
    if (quoteAttr) quoteAttr.textContent = q.attr || q.author;
  }

  rotateQuote();
  setInterval(rotateQuote, 12000);

  // =========================================================================
  // Live Session Timer Countdown
  // =========================================================================
  const timerRibbon = document.getElementById('timer-ribbon');
  const ribbonCountdown = document.getElementById('ribbon-countdown');

  async function tickSessionTimer() {
    const { sessionState } = await chrome.storage.local.get('sessionState');
    if (!sessionState || !sessionState.isActive || !sessionState.endTime) {
      if (timerRibbon) timerRibbon.classList.add('hidden');
      return;
    }

    const remaining = sessionState.endTime - Date.now();
    if (remaining <= 0) {
      if (ribbonCountdown) ribbonCountdown.textContent = 'Session Complete!';
      return;
    }

    const totalSecs = Math.floor(remaining / 1000);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;

    let display = '';
    if (h > 0) display = `${h}h ${String(m).padStart(2, '0')}m Remaining`;
    else display = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} Remaining`;

    if (ribbonCountdown) ribbonCountdown.textContent = display;
  }

  tickSessionTimer();
  setInterval(tickSessionTimer, 1000);

  // =========================================================================
  // Pivot Study Launcher (Whitelisted Sites + Channels)
  // =========================================================================
  async function buildLauncher() {
    const { allowedStudySites = [], allowedYoutubeChannels = [] } = await chrome.storage.local.get([
      'allowedStudySites', 'allowedYoutubeChannels'
    ]);

    const grid = document.getElementById('launcher-grid');
    if (grid) {
      if (allowedStudySites.length === 0) {
        grid.innerHTML = `<p style="font-size:12px;color:var(--text-dim);grid-column:1/-1;">No whitelisted sites yet. Open Dashboard to add study platforms.</p>`;
      } else {
        grid.innerHTML = allowedStudySites.slice(0, 12).map((site) => {
          const domain = site.domain || '';
          const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
          return `
            <a class="launcher-tile" href="https://${domain}" target="_top">
              <img src="${faviconUrl}" alt="" onerror="this.style.display='none'">
              <span class="launcher-tile-name">${escHtml(site.title || domain)}</span>
            </a>
          `;
        }).join('');
      }
    }

    const channelsEl = document.getElementById('launcher-channels');
    const channelsLabel = document.getElementById('channels-label');
    if (channelsEl && allowedYoutubeChannels.length > 0) {
      if (channelsLabel) channelsLabel.style.display = 'block';
      channelsEl.innerHTML = allowedYoutubeChannels.slice(0, 10).map((ch) => {
        const letter = (ch.name || ch.handle || 'C').charAt(0).toUpperCase();
        const url = ch.handle
          ? `https://www.youtube.com/${ch.handle.startsWith('@') ? ch.handle : '@' + ch.handle}/videos`
          : `https://www.youtube.com/results?search_query=${encodeURIComponent(ch.name || '')}`;
        return `
          <a class="channel-pill" href="${url}" target="_top">
            <div class="channel-avatar">${letter}</div>
            <span>${escHtml(ch.name || ch.handle)}</span>
          </a>
        `;
      }).join('');
    }
  }

  buildLauncher();

  // =========================================================================
  // Action Buttons
  // =========================================================================
  const btnDashboard = document.getElementById('btn-dashboard');
  const btnSafeSite = document.getElementById('btn-safe-site');

  if (btnDashboard) {
    btnDashboard.addEventListener('click', () => {
      window.location.href = chrome.runtime.getURL('dashboard.html');
    });
  }

  if (btnSafeSite) {
    btnSafeSite.addEventListener('click', async () => {
      const { allowedStudySites = [] } = await chrome.storage.local.get('allowedStudySites');
      if (allowedStudySites.length > 0) {
        const first = allowedStudySites[0];
        window.location.href = `https://${first.domain}`;
      } else {
        window.location.href = chrome.runtime.getURL('dashboard.html');
      }
    });
  }

  // =========================================================================
  // Helper
  // =========================================================================
  function escHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
