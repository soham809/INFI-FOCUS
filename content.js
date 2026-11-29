/**
 * Infi-Focus v2.0 — Content Script
 * YouTube Educational Channel Gatekeeper, SPA Navigation Interceptor,
 * Shorts/Reels Eradicator, YouTube Sanitizer, and Floating Add Button.
 *
 * Runs on: YouTube, Instagram, Facebook, TikTok
 */

(function () {
  'use strict';

  const hostname = window.location.hostname.toLowerCase();
  let isCheckingChannel = false;
  let videoLockInterval = null;
  let mutationDebounce = null;
  let floatBtnDebounce = null;

  // =========================================================================
  // ZERO-FLASH IMMEDIATE SANITIZER (Runs at document_start)
  // =========================================================================
  (async function initImmediateSanitizer() {
    if (!hostname.includes('youtube.com')) return;
    try {
      const { isAppEnabled = true, sessionState } = await chrome.storage.local.get(['isAppEnabled', 'sessionState']);
      const isActive = isAppEnabled && Boolean(sessionState?.isActive && (!sessionState.endTime || sessionState.endTime > Date.now()));
      if (isActive && document.documentElement) {
        document.documentElement.classList.add('infi-focus-active');
      }
    } catch {}
  })();

  // =========================================================================
  // UTILITY
  // =========================================================================
  function normalizeStr(str) {
    if (!str) return '';
    return str.toLowerCase().replace(/^@/, '').replace(/\s+/g, ' ').trim();
  }

  function escHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // =========================================================================
  // 0. COMPLETE YOUTUBE BLOCK CHECK
  // =========================================================================
  async function checkYouTubeCompleteBlock() {
    if (!hostname.includes('youtube.com')) return false;
    const { isAppEnabled = true, shieldSettings = {} } = await chrome.storage.local.get(['isAppEnabled', 'shieldSettings']);
    if (!isAppEnabled) return false;
    if (!shieldSettings.blockYoutubeCompletely) return false;

    killAllVideos();
    const url = chrome.runtime.getURL(`blocked.html?reason=youtube_completely_blocked&url=${encodeURIComponent(location.href)}`);
    location.replace(url);
    return true;
  }

  // =========================================================================
  // 1. SHORTS & REELS ERADICATOR
  // =========================================================================
  async function checkShortsAndReels() {
    const { isAppEnabled = true } = await chrome.storage.local.get('isAppEnabled');
    if (!isAppEnabled) return false;

    const path = location.pathname.toLowerCase();
    let isShortForm = false;

    if (hostname.includes('youtube.com') && path.startsWith('/shorts')) isShortForm = true;
    else if (hostname.includes('instagram.com') && (path.startsWith('/reels') || path.startsWith('/reel'))) isShortForm = true;
    else if (hostname.includes('facebook.com') && path.startsWith('/reel')) isShortForm = true;
    else if (hostname.includes('tiktok.com')) isShortForm = true;

    if (!isShortForm) return false;

    killAllVideos();
    try {
      chrome.runtime.sendMessage({
        action: 'recordBlockedAttempt',
        reason: 'shorts_blocked',
        url: location.href,
        detail: 'Short-form content eradicated by Infi-Focus'
      });
    } catch {}

    const url = chrome.runtime.getURL(`blocked.html?reason=shorts_blocked&url=${encodeURIComponent(location.href)}`);
    location.replace(url);
    return true;
  }

  function killAllVideos() {
    document.querySelectorAll('video').forEach((v) => {
      try { v.pause(); v.muted = true; v.currentTime = 0; v.src = ''; } catch {}
    });
  }

  // =========================================================================
  // 2. PURGE SHORTS ELEMENTS FROM DOM
  // =========================================================================
  function purgeShortsFromDOM() {
    if (!hostname.includes('youtube.com') && !hostname.includes('instagram.com')) return;

    const BATCH_SIZE = 20;

    if (hostname.includes('youtube.com')) {
      const selectors = [
        'a[title="Shorts"]',
        'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
        'ytd-reel-shelf-renderer',
        'ytd-rich-shelf-renderer[is-shorts]',
        'ytd-rich-section-renderer:has(ytd-reel-shelf-renderer)',
        'ytd-video-renderer:has([overlay-style="SHORTS"])'
      ];

      selectors.forEach((sel) => {
        try {
          const els = Array.from(document.querySelectorAll(sel));
          for (let i = 0; i < els.length; i += BATCH_SIZE) {
            requestAnimationFrame(() => {
              els.slice(i, i + BATCH_SIZE).forEach((el) => el.remove());
            });
          }
        } catch {}
      });
    }

    if (hostname.includes('instagram.com')) {
      document.querySelectorAll('a[href*="/reels/"], svg[aria-label="Reels"]').forEach((el) => {
        const item = el.closest('div[role="listitem"]') || el.parentElement;
        if (item) requestAnimationFrame(() => { item.style.display = 'none'; });
      });
    }
  }

  // =========================================================================
  // 3. YOUTUBE SANITIZER
  // =========================================================================
  async function applyYouTubeSanitizer() {
    if (!hostname.includes('youtube.com')) return;

    const { isAppEnabled = true, sessionState, shieldSettings } = await chrome.storage.local.get([
      'isAppEnabled', 'sessionState', 'shieldSettings'
    ]);

    const root = document.documentElement;
    if (!isAppEnabled) {
      root.classList.remove('infi-focus-active', 'infi-hide-home-feed', 'infi-hide-sidebar', 'infi-hide-comments', 'infi-hide-endscreens', 'infi-hide-tabs');
      removeCleanPortal();
      return;
    }

    const isActive = Boolean(sessionState?.isActive && (!sessionState.endTime || sessionState.endTime > Date.now()));
    const ss = shieldSettings || {};

    // 1. STRICT YOUTUBE FOCUS SANITIZER:
    // Whenever a focus session is active (sessionState.isActive === true),
    // apply the 'infi-focus-active' class to document.documentElement.
    root.classList.toggle('infi-focus-active', isActive);

    root.classList.toggle('infi-hide-home-feed', Boolean(ss.hideYTHomeFeed));
    root.classList.toggle('infi-hide-sidebar', Boolean(isActive || ss.hideYTSidebarRecommendations));
    root.classList.toggle('infi-hide-comments', Boolean(isActive || ss.hideYTComments));
    root.classList.toggle('infi-hide-endscreens', Boolean(isActive || ss.hideYTEndScreens));
    root.classList.toggle('infi-hide-tabs', Boolean(isActive || ss.hideYTDistractingTabs));

    const isHome = location.pathname === '/' || location.pathname === '';
    if ((isActive || ss.hideYTHomeFeed) && isHome) {
      await renderCleanPortal();
    } else {
      removeCleanPortal();
    }
  }

  // =========================================================================
  // 4. CLEAN HOME PORTAL
  // =========================================================================
  async function renderCleanPortal() {
    if (document.getElementById('infifocus-clean-portal')) return;

    // Wait for the primary container to exist
    let container = null;
    for (let i = 0; i < 15; i++) {
      container = document.querySelector('ytd-browse[page-subtype="home"] #primary') ||
                  document.querySelector('ytd-browse[page-subtype="home"]') ||
                  document.querySelector('#primary');
      if (container) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    if (!container) return;

    const { allowedYoutubeChannels = [] } = await chrome.storage.local.get('allowedYoutubeChannels');

    let channelsHtml = '';
    if (allowedYoutubeChannels.length > 0) {
      channelsHtml = allowedYoutubeChannels.map((ch) => {
        const letter = (ch.name || ch.handle || 'C').charAt(0).toUpperCase();
        const url = ch.handle
          ? `https://www.youtube.com/${ch.handle.startsWith('@') ? ch.handle : '@' + ch.handle}/videos`
          : `https://www.youtube.com/results?search_query=${encodeURIComponent(ch.name || '')}`;
        return `
          <a href="${url}" class="infi-portal-channel-card">
            <div class="infi-portal-avatar">${letter}</div>
            <div>
              <div class="infi-portal-name">${escHtml(ch.name || ch.handle)}</div>
              <div class="infi-portal-handle">${escHtml(ch.handle || '')}</div>
            </div>
          </a>
        `;
      }).join('');
    } else {
      channelsHtml = `<p style="font-size:13px;color:#94A3B8;grid-column:1/-1;text-align:center;">No approved channels yet. Open Infi-Focus Dashboard to add study channels.</p>`;
    }

    const portal = document.createElement('div');
    portal.id = 'infifocus-clean-portal';
    portal.innerHTML = `
      <div class="infi-portal-badge">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        Infi-Focus Study Sanctuary
      </div>
      <h1 class="infi-portal-title">Infinite Focus. Zero Distractions.</h1>
      <p class="infi-portal-desc">YouTube's recommendation algorithm is disabled. Search for educational content or browse your approved study channels below.</p>
      <form class="infi-portal-search-form" id="infi-portal-search-form">
        <input type="text" class="infi-portal-search-input" id="infi-portal-search-input" placeholder="Search educational lectures, tutorials, documentation…" autocomplete="off">
        <button type="submit" class="infi-portal-search-btn">Search YouTube</button>
      </form>
      <div class="infi-portal-section-label">Approved Educational Channels</div>
      <div class="infi-portal-channels-grid">${channelsHtml}</div>
    `;

    container.prepend(portal);

    document.getElementById('infi-portal-search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('infi-portal-search-input')?.value.trim();
      if (val) location.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(val)}`;
    });
  }

  function removeCleanPortal() {
    document.getElementById('infifocus-clean-portal')?.remove();
  }

  // =========================================================================
  // 5. YOUTUBE CHANNEL VERIFICATION (Watch Page)
  // =========================================================================
  async function fetchChannelFromOEmbed(videoUrl) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`);
      if (!r.ok) return null;
      const data = await r.json();
      return { authorName: data.author_name || null, authorUrl: data.author_url || null };
    } catch {
      return null;
    }
  }

  function extractChannelFromDOM() {
    const link =
      document.querySelector('ytd-watch-metadata #owner #channel-name a') ||
      document.querySelector('ytd-video-owner-renderer #channel-name a') ||
      document.querySelector('#owner ytd-channel-name a') ||
      document.querySelector('ytd-channel-name a');

    let name = null;
    let handle = null;

    if (link) {
      name = link.textContent?.trim() || null;
      const href = link.getAttribute('href') || '';
      if (href.includes('/@')) {
        const raw = href.split('/@')[1] || '';
        handle = `@${raw.split('/')[0]}`;
      } else if (href.startsWith('@')) {
        handle = href;
      }
    }

    if (!name) {
      const meta = document.querySelector('link[itemprop="name"]');
      if (meta) name = meta.getAttribute('content');
    }

    return { name, handle };
  }

  async function verifyWatchPage() {
    if (isCheckingChannel) return;
    if (location.pathname !== '/watch') {
      removeBlockerOverlay();
      removeVerifiedBadge();
      stopVideoLock();
      return;
    }

    const { sessionState, allowedYoutubeChannels = [] } = await chrome.storage.local.get([
      'sessionState', 'allowedYoutubeChannels'
    ]);

    if (!sessionState?.isActive) {
      removeBlockerOverlay();
      removeVerifiedBadge();
      stopVideoLock();
      return;
    }

    isCheckingChannel = true;

    // Temporarily pause video while verifying
    const video = document.querySelector('video');
    if (video) { try { video.pause(); video.muted = true; } catch {} }

    // Try DOM extraction with retries
    let detected = extractChannelFromDOM();
    for (let i = 0; i < 12 && !detected.name && !detected.handle; i++) {
      await new Promise((r) => setTimeout(r, 150));
      detected = extractChannelFromDOM();
    }

    // Fallback to oEmbed API
    if (!detected.name || !detected.handle) {
      const oembed = await fetchChannelFromOEmbed(location.href);
      if (oembed) {
        if (!detected.name) detected.name = oembed.authorName;
        if (!detected.handle && oembed.authorUrl?.includes('/@')) {
          detected.handle = `@${oembed.authorUrl.split('/@')[1].split('/')[0]}`;
        }
      }
    }

    const nHandle = normalizeStr(detected.handle);
    const nName   = normalizeStr(detected.name);

    const isApproved = allowedYoutubeChannels.some((ch) => {
      const cHandle = normalizeStr(ch.handle);
      const cName   = normalizeStr(ch.name);
      if (nHandle && cHandle && nHandle === cHandle) return true;
      if (nName && cName && nName === cName) return true;
      if (nHandle && cName && nHandle.includes(cName.replace(/\s+/g, ''))) return true;
      return false;
    });

    if (isApproved) {
      removeBlockerOverlay();
      stopVideoLock();
      if (video) { try { video.muted = false; video.play().catch(() => {}); } catch {} }
      injectVerifiedBadge();
    } else {
      removeVerifiedBadge();
      injectBlockerOverlay(detected.name || detected.handle || 'Unapproved Channel', detected.handle);
      startVideoLock();
      try {
        chrome.runtime.sendMessage({
          action: 'recordBlockedAttempt',
          reason: 'youtube_channel_blocked',
          url: location.href,
          channel: detected.handle || detected.name || 'Unknown'
        });
      } catch {}
    }

    isCheckingChannel = false;
  }

  function startVideoLock() {
    if (videoLockInterval) clearInterval(videoLockInterval);
    videoLockInterval = setInterval(() => {
      const v = document.querySelector('video');
      if (v) { try { v.pause(); v.muted = true; v.currentTime = 0; } catch {} }
    }, 200);
  }

  function stopVideoLock() {
    if (videoLockInterval) { clearInterval(videoLockInterval); videoLockInterval = null; }
  }

  // =========================================================================
  // 6. VERIFIED BADGE
  // =========================================================================
  function injectVerifiedBadge() {
    if (document.querySelector('.infifocus-verified-badge')) return;
    const target =
      document.querySelector('ytd-watch-metadata #owner #channel-name') ||
      document.querySelector('ytd-video-owner-renderer #channel-name') ||
      document.querySelector('#owner ytd-channel-name');
    if (!target) return;

    const badge = document.createElement('span');
    badge.className = 'infifocus-verified-badge';
    badge.innerHTML = `
      <svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
      ∞ Infi-Focus Verified Study Channel
    `;
    target.appendChild(badge);
  }

  function removeVerifiedBadge() {
    document.querySelector('.infifocus-verified-badge')?.remove();
  }

  // =========================================================================
  // 7. YOUTUBE CHANNEL BLOCKER OVERLAY
  // =========================================================================
  function injectBlockerOverlay(channelName, channelHandle) {
    if (document.getElementById('infifocus-yt-blocker-overlay')) return;

    const displayName = channelHandle ? `${channelName} (${channelHandle})` : channelName;

    const overlay = document.createElement('div');
    overlay.id = 'infifocus-yt-blocker-overlay';
    overlay.innerHTML = `
      <div class="infi-overlay-card">
        <div class="infi-overlay-brand">
          <svg class="infi-overlay-brand-infinity" viewBox="0 0 44 24" fill="none">
            <path d="M15 12C15 7.58172 11.6421 4 7.5 4C3.91015 4 2 6.5 2 12C2 17.5 3.91015 20 7.5 20C11.6421 20 15 16.4183 15 12ZM15 12C15 16.4183 18.3579 20 22.5 20C26.0899 20 28 17.5 28 12C28 6.5 26.0899 4 22.5 4C18.3579 4 15 7.58172 15 12Z" transform="translate(7, 0)" stroke="url(#ovg)" stroke-width="3" stroke-linecap="round"/>
            <defs><linearGradient id="ovg" x1="0" y1="0" x2="44" y2="24" gradientUnits="userSpaceOnUse"><stop stop-color="#F43F5E"/><stop offset="0.5" stop-color="#6366F1"/><stop offset="1" stop-color="#10B981"/></linearGradient></defs>
          </svg>
          Infi-Focus Shield
        </div>
        <div class="infi-overlay-icon-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
          </svg>
        </div>
        <h2 class="infi-overlay-title">Unapproved YouTube Channel</h2>
        <p class="infi-overlay-subtitle">Infi-Focus has paused playback. This channel is not in your approved educational study list.</p>
        <div class="infi-channel-pill">
          <svg viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
          ${escHtml(displayName)}
        </div>
        <div class="infi-overlay-actions">
          <button class="infi-btn infi-btn-primary" id="infi-overlay-dashboard">Open Study Dashboard</button>
          <button class="infi-btn infi-btn-secondary" id="infi-overlay-sanctuary">Go to YouTube Sanctuary</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('infi-overlay-dashboard')?.addEventListener('click', () => {
      window.open(chrome.runtime.getURL('dashboard.html'), '_blank');
    });
    document.getElementById('infi-overlay-sanctuary')?.addEventListener('click', () => {
      location.href = 'https://www.youtube.com/';
    });
  }

  function removeBlockerOverlay() {
    document.getElementById('infifocus-yt-blocker-overlay')?.remove();
  }

  // =========================================================================
  // 8. FLOATING "ADD TO STUDY HUB" BUTTON
  // =========================================================================
  function getChannelFromPage() {
    const path = location.pathname;
    let handle = null;
    let name = null;

    if (path.startsWith('/@')) {
      const raw = path.split('/@')[1] || '';
      handle = `@${raw.split('/')[0]}`;
    } else if (path === '/watch') {
      const link =
        document.querySelector('ytd-watch-metadata #owner #channel-name a') ||
        document.querySelector('ytd-video-owner-renderer #channel-name a') ||
        document.querySelector('#owner ytd-channel-name a');
      if (link) {
        name = link.textContent?.trim() || null;
        const href = link.getAttribute('href') || '';
        if (href.includes('/@')) handle = `@${href.split('/@')[1].split('/')[0]}`;
      }
    }

    return { handle, name: name || handle || '' };
  }

  async function injectFloatingAddBtn() {
    const path = location.pathname;
    if (!path.startsWith('/@') && path !== '/watch') {
      removeFloatingAddBtn();
      return;
    }

    const { handle, name } = getChannelFromPage();
    if (!handle) { removeFloatingAddBtn(); return; }

    const { allowedYoutubeChannels = [] } = await chrome.storage.local.get('allowedYoutubeChannels');
    const isAdded = allowedYoutubeChannels.some((ch) => normalizeStr(ch.handle) === normalizeStr(handle));

    removeFloatingAddBtn();

    const btn = document.createElement('div');
    btn.id = 'infifocus-float-add-btn';
    btn.className = isAdded ? 'float-btn-approved' : 'float-btn-pending';
    btn.innerHTML = isAdded
      ? `<div class="float-btn-inner">
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
           <span>∞ Study Channel Approved</span>
         </div>`
      : `<div class="float-btn-inner">
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
           <span>+ Add to Study Hub</span>
         </div>`;
    document.body.appendChild(btn);

    if (!isAdded) {
      btn.addEventListener('click', async () => {
        const { sessionState, allowedYoutubeChannels: channels = [] } = await chrome.storage.local.get(['sessionState', 'allowedYoutubeChannels']);

        if (sessionState?.isActive) {
          const sp = btn.querySelector('span');
          if (sp) { sp.textContent = '🔒 Locked — session active'; }
          setTimeout(() => { if (sp) sp.textContent = '+ Add to Study Hub'; }, 2500);
          return;
        }

        const alreadyAdded = channels.some((ch) => normalizeStr(ch.handle) === normalizeStr(handle));
        if (alreadyAdded) { btn.className = 'float-btn-approved'; return; }

        channels.push({ id: `ch_${Date.now()}`, handle, name: name || handle });
        await chrome.storage.local.set({ allowedYoutubeChannels: channels });

        btn.className = 'float-btn-approved';
        btn.innerHTML = `<div class="float-btn-inner">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
          <span>✓ Added to Study Hub!</span>
        </div>`;
      });
    }
  }

  function removeFloatingAddBtn() {
    document.getElementById('infifocus-float-add-btn')?.remove();
  }

  // =========================================================================
  // 9. MAIN NAVIGATION HANDLER
  // =========================================================================
  async function handleNavigation() {
    const { isAppEnabled = true } = await chrome.storage.local.get('isAppEnabled');

    if (!isAppEnabled) {
      removeBlockerOverlay();
      removeVerifiedBadge();
      stopVideoLock();
      removeFloatingAddBtn();
      removeCleanPortal();
      document.documentElement.classList.remove(
        'infi-focus-active', 'infi-hide-home-feed', 'infi-hide-sidebar', 'infi-hide-comments',
        'infi-hide-endscreens', 'infi-hide-tabs'
      );
      return;
    }

    if (await checkYouTubeCompleteBlock()) return;
    if (await checkShortsAndReels()) return;

    purgeShortsFromDOM();
    await applyYouTubeSanitizer();

    if (hostname.includes('youtube.com')) {
      if (location.pathname === '/watch') {
        await verifyWatchPage();
      } else {
        removeBlockerOverlay();
        removeVerifiedBadge();
        stopVideoLock();
      }

      if (floatBtnDebounce) clearTimeout(floatBtnDebounce);
      floatBtnDebounce = setTimeout(injectFloatingAddBtn, 900);
    } else {
      removeFloatingAddBtn();
    }
  }

  // =========================================================================
  // 10. MutationObserver (SPA-aware)
  // =========================================================================
  const observer = new MutationObserver(() => {
    if (mutationDebounce) clearTimeout(mutationDebounce);
    mutationDebounce = setTimeout(() => {
      purgeShortsFromDOM();
      if (hostname.includes('youtube.com')) {
        if (location.pathname === '/watch' &&
            !document.querySelector('.infifocus-verified-badge') &&
            !document.getElementById('infifocus-yt-blocker-overlay')) {
          verifyWatchPage();
        }
        if (floatBtnDebounce) clearTimeout(floatBtnDebounce);
        floatBtnDebounce = setTimeout(injectFloatingAddBtn, 900);
      }
    }, 300);
  });

  // =========================================================================
  // 11. EVENT LISTENERS
  // =========================================================================
  document.addEventListener('yt-navigate-finish', handleNavigation);
  document.addEventListener('yt-page-data-updated', handleNavigation);
  window.addEventListener('popstate', handleNavigation);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (
      changes.isAppEnabled || changes.sessionState ||
      changes.shieldSettings || changes.allowedYoutubeChannels
    )) {
      if (hostname.includes('youtube.com') && (changes.sessionState || changes.isAppEnabled)) {
        (async () => {
          const { isAppEnabled = true, sessionState } = await chrome.storage.local.get(['isAppEnabled', 'sessionState']);
          const isActive = isAppEnabled && Boolean(sessionState?.isActive && (!sessionState.endTime || sessionState.endTime > Date.now()));
          document.documentElement.classList.toggle('infi-focus-active', isActive);
        })();
      }
      handleNavigation();
    }
  });

  // Initial run
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      handleNavigation();
      observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    });
  } else {
    handleNavigation();
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }
})();
