/**
 * Infi-Focus v2.0 (Infinite Focus. Zero Distractions.)
 * Background Service Worker — Navigation Enforcement Engine, Persistent Timer,
 * and 100% Unbreakable Anti-Cheat Focus Lock.
 *
 * CRITICAL: Once a session is active (isActive=true), NO early termination is
 * permitted under ANY circumstance. All stop/unlock requests are hard-rejected
 * until Date.now() >= sessionState.endTime.
 */

const DEFAULT_ALLOWED_SITES = [
  { id: 'site_1', domain: 'wikipedia.org', category: 'Research', title: 'Wikipedia' },
  { id: 'site_2', domain: 'leetcode.com', category: 'Coding', title: 'LeetCode' },
  { id: 'site_3', domain: 'github.com', category: 'Coding', title: 'GitHub' },
  { id: 'site_4', domain: 'stackoverflow.com', category: 'Coding', title: 'Stack Overflow' },
  { id: 'site_5', domain: 'geeksforgeeks.org', category: 'Coding', title: 'GeeksforGeeks' },
  { id: 'site_6', domain: 'pw.live', category: 'Lectures', title: 'Physics Wallah' },
  { id: 'site_7', domain: 'docs.google.com', category: 'Docs & PDF', title: 'Google Docs' },
  { id: 'site_8', domain: 'chatgpt.com', category: 'Research', title: 'ChatGPT' },
  { id: 'site_9', domain: 'scholar.google.com', category: 'Research', title: 'Google Scholar' },
  { id: 'site_10', domain: 'khanacademy.org', category: 'Lectures', title: 'Khan Academy' },
  { id: 'site_11', domain: 'nptel.ac.in', category: 'Lectures', title: 'NPTEL' },
  { id: 'site_12', domain: 'coursera.org', category: 'Lectures', title: 'Coursera' }
];

const DEFAULT_ALLOWED_CHANNELS = [
  { id: 'ch_1', handle: '@PhysicsWallah', name: 'Physics Wallah - Alakh Pandey' },
  { id: 'ch_2', handle: '@MITOpenCourseWare', name: 'MIT OpenCourseWare' },
  { id: 'ch_3', handle: '@freecodecamp', name: 'freeCodeCamp.org' },
  { id: 'ch_4', handle: '@3blue1brown', name: '3Blue1Brown' },
  { id: 'ch_5', handle: '@NesoAcademy', name: 'Neso Academy' },
  { id: 'ch_6', handle: '@GateSmashers', name: 'Gate Smashers' }
];

const DEFAULT_BLOCKED_SITES = [
  'instagram.com', 'reddit.com', 'netflix.com', 'x.com', 'twitter.com',
  'tiktok.com', 'facebook.com', 'twitch.tv', '9gag.com', 'discord.com', 'pinterest.com'
];

const DEFAULT_SHIELD_SETTINGS = {
  blockShortsAlways: true,
  blockReelsAlways: true,
  blockYoutubeCompletely: false,
  hideYTHomeFeed: true,
  hideYTSidebarRecommendations: true,
  hideYTComments: true,
  hideYTEndScreens: true,
  hideYTDistractingTabs: true,
  alwaysOnBlacklist: true
};

const DEFAULT_SESSION_STATE = {
  isActive: false,
  durationMinutes: 45,
  startTime: null,
  endTime: null,
  isStrictLocked: true
};

const DEFAULT_STATS = {
  todayFocusMinutes: 0,
  totalFocusHours: 0,
  blockedAttemptsCount: 0,
  shortsBlockedCount: 0,
  dailyStreak: 1,
  lastActiveDate: getTodayDateString()
};

// Domains ALWAYS allowed regardless of session state
const ALWAYS_ALLOWED_DOMAINS = [
  'google.com', 'google.co.in', 'googleapis.com', 'gstatic.com',
  'accounts.google.com', 'drive.google.com', 'mail.google.com',
  'classroom.google.com', 'meet.google.com', 'chrome.google.com',
  'chromewebstore.google.com', 'bing.com', 'duckduckgo.com',
  'localhost', '127.0.0.1', 'newtab'
];

function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ============================================================================
// INSTALL & INITIALIZATION
// ============================================================================
chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get([
    'sessionState', 'allowedStudySites', 'allowedYoutubeChannels',
    'blockedSites', 'shieldSettings', 'stats', 'blockedHistory', 'isAppEnabled'
  ]);

  const updates = {};
  if (data.isAppEnabled === undefined) updates.isAppEnabled = true;
  if (!data.sessionState) updates.sessionState = DEFAULT_SESSION_STATE;
  if (!data.allowedStudySites) updates.allowedStudySites = DEFAULT_ALLOWED_SITES;
  if (!data.allowedYoutubeChannels) updates.allowedYoutubeChannels = DEFAULT_ALLOWED_CHANNELS;
  if (!data.blockedSites) updates.blockedSites = DEFAULT_BLOCKED_SITES;
  if (!data.shieldSettings) {
    updates.shieldSettings = DEFAULT_SHIELD_SETTINGS;
  } else {
    updates.shieldSettings = { ...DEFAULT_SHIELD_SETTINGS, ...data.shieldSettings };
  }
  if (!data.stats) updates.stats = DEFAULT_STATS;
  if (!data.blockedHistory) updates.blockedHistory = [];
  if (!data.idleDurationMinutes) updates.idleDurationMinutes = 45;

  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }

  await chrome.alarms.create('infifocus_badge_pulse', { periodInMinutes: 1 });
  await updateToolbarBadge();
});

// ============================================================================
// ALARM HANDLER
// ============================================================================
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'infifocus_session_alarm') {
    await handleSessionExpired();
  } else if (alarm.name === 'infifocus_badge_pulse') {
    await updateToolbarBadge();
  }
});

async function handleSessionExpired() {
  const { sessionState, stats = DEFAULT_STATS } = await chrome.storage.local.get(['sessionState', 'stats']);
  if (!sessionState || !sessionState.isActive) {
    await updateToolbarBadge();
    return;
  }

  // Update streak & stats
  const today = getTodayDateString();
  if (stats.lastActiveDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (stats.lastActiveDate === yStr) {
      stats.dailyStreak = (stats.dailyStreak || 0) + 1;
    } else {
      stats.dailyStreak = 1;
    }
    stats.lastActiveDate = today;
    stats.todayFocusMinutes = 0;
  }

  const focusedMins = Number(sessionState.durationMinutes) || 45;
  stats.todayFocusMinutes = (stats.todayFocusMinutes || 0) + focusedMins;
  stats.totalFocusHours = Number(((stats.totalFocusHours || 0) + (focusedMins / 60)).toFixed(2));

  const resetState = {
    isActive: false,
    durationMinutes: sessionState.durationMinutes,
    startTime: null,
    endTime: null,
    isStrictLocked: true
  };

  await chrome.alarms.clear('infifocus_session_alarm');
  await chrome.storage.local.set({ sessionState: resetState, stats });

  try {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
      title: '∞ Infi-Focus: Deep Work Goal Achieved!',
      message: `Infinite focus sustained! You completed ${focusedMins} minutes of uninterrupted deep work. Incredible discipline.`,
      priority: 2
    });
  } catch (err) {
    console.error('Notification failed:', err);
  }

  await updateToolbarBadge();
}

// ============================================================================
// TOOLBAR BADGE
// ============================================================================
async function updateToolbarBadge() {
  try {
    const { isAppEnabled = true, sessionState } = await chrome.storage.local.get(['isAppEnabled', 'sessionState']);
    if (!isAppEnabled) {
      await chrome.action.setBadgeText({ text: 'OFF' });
      await chrome.action.setBadgeBackgroundColor({ color: '#64748B' });
      return;
    }
    if (sessionState && sessionState.isActive && sessionState.endTime) {
      const remaining = sessionState.endTime - Date.now();
      if (remaining > 0) {
        const mins = Math.max(1, Math.ceil(remaining / 60000));
        await chrome.action.setBadgeText({ text: `${mins}m` });
        await chrome.action.setBadgeBackgroundColor({ color: '#E11D48' }); // Always rose = unbreakable
        return;
      }
    }
    await chrome.action.setBadgeText({ text: '' });
  } catch (err) {
    console.error('Badge error:', err);
  }
}

// ============================================================================
// DOMAIN HELPERS
// ============================================================================
function cleanHostname(raw) {
  if (!raw) return '';
  return raw.toLowerCase().replace(/^www\./, '').split('/')[0].split('?')[0];
}

function isDomainWhitelisted(hostname, allowedSites = []) {
  const h = cleanHostname(hostname);
  return allowedSites.some((site) => {
    if (!site || !site.domain) return false;
    const d = cleanHostname(site.domain.replace(/^https?:\/\//, ''));
    return h === d || h.endsWith('.' + d);
  });
}

function isDomainBlacklisted(hostname, blockedSites = []) {
  const h = cleanHostname(hostname);
  return blockedSites.some((site) => {
    if (!site) return false;
    const d = cleanHostname(String(site).replace(/^https?:\/\//, ''));
    return h === d || h.endsWith('.' + d);
  });
}

function isShortsOrReels(urlObj) {
  const host = urlObj.hostname.toLowerCase();
  const path = urlObj.pathname.toLowerCase();
  if (host.includes('youtube.com') && path.startsWith('/shorts')) return true;
  if (host.includes('instagram.com') && (path.startsWith('/reels') || path.startsWith('/reel'))) return true;
  if (host.includes('facebook.com') && path.startsWith('/reel')) return true;
  if (host.includes('tiktok.com')) return true;
  return false;
}

// ============================================================================
// NAVIGATION ENFORCEMENT
// ============================================================================
async function enforceNavigation(tabId, rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return;

  const lowerUrl = rawUrl.toLowerCase();

  // Skip system/internal URLs
  if (
    lowerUrl.startsWith('chrome://') ||
    lowerUrl.startsWith('chrome-extension://') ||
    lowerUrl.startsWith('edge://') ||
    lowerUrl.startsWith('devtools://') ||
    lowerUrl.startsWith('about:') ||
    lowerUrl.startsWith('data:') ||
    lowerUrl.startsWith('blob:') ||
    lowerUrl.startsWith('view-source:') ||
    lowerUrl.startsWith('file://') ||
    lowerUrl.startsWith('filesystem:') ||
    lowerUrl === 'chrome://newtab/'
  ) return;

  const { isAppEnabled = true } = await chrome.storage.local.get('isAppEnabled');
  if (!isAppEnabled) return;

  let urlObj;
  try {
    urlObj = new URL(rawUrl);
  } catch {
    return;
  }

  const host = urlObj.hostname.toLowerCase().replace(/^www\./, '');

  // Always-allowed: Google services, search engines, localhost
  const alwaysAllowed = ALWAYS_ALLOWED_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
  if (alwaysAllowed) return;

  // Skip PDF documents
  const pathLower = urlObj.pathname.toLowerCase();
  if (
    pathLower.endsWith('.pdf') ||
    rawUrl.toLowerCase().includes('.pdf?') ||
    rawUrl.toLowerCase().includes('format=pdf')
  ) return;

  const {
    sessionState = DEFAULT_SESSION_STATE,
    allowedStudySites = DEFAULT_ALLOWED_SITES,
    blockedSites = DEFAULT_BLOCKED_SITES,
    shieldSettings = DEFAULT_SHIELD_SETTINGS
  } = await chrome.storage.local.get(['sessionState', 'allowedStudySites', 'blockedSites', 'shieldSettings']);

  // Check: Complete YouTube block (always-on setting)
  if (shieldSettings.blockYoutubeCompletely && (host === 'youtube.com' || host.endsWith('.youtube.com'))) {
    await recordBlocked('youtube_completely_blocked', rawUrl, 'YouTube completely blocked');
    const dest = chrome.runtime.getURL(`blocked.html?reason=youtube_completely_blocked&url=${encodeURIComponent(rawUrl)}`);
    await chrome.tabs.update(tabId, { url: dest });
    return;
  }

  // Check: Shorts & Reels (always-on eradication)
  if (isShortsOrReels(urlObj)) {
    const shouldBlock = sessionState.isActive || shieldSettings.blockShortsAlways || shieldSettings.blockReelsAlways;
    if (shouldBlock) {
      await recordBlocked('shorts_blocked', rawUrl, 'Short-form video eradicated');
      const dest = chrome.runtime.getURL(`blocked.html?reason=shorts_blocked&url=${encodeURIComponent(rawUrl)}`);
      await chrome.tabs.update(tabId, { url: dest });
      return;
    }
  }

  // Active session: strict whitelist enforcement
  if (sessionState.isActive) {
    // YouTube is handled by content.js at channel/watch level — allow domain through
    if (host === 'youtube.com' || host.endsWith('.youtube.com')) return;

    if (!isDomainWhitelisted(host, allowedStudySites)) {
      await recordBlocked('site_not_whitelisted', rawUrl, `Domain ${host} not in whitelist`);
      const dest = chrome.runtime.getURL(`blocked.html?reason=site_not_whitelisted&url=${encodeURIComponent(rawUrl)}`);
      await chrome.tabs.update(tabId, { url: dest });
      return;
    }
  } else {
    // Always-on blacklist (outside sessions)
    if (shieldSettings.alwaysOnBlacklist && isDomainBlacklisted(host, blockedSites)) {
      await recordBlocked('site_blacklisted', rawUrl, `Domain ${host} is blacklisted`);
      const dest = chrome.runtime.getURL(`blocked.html?reason=site_blacklisted&url=${encodeURIComponent(rawUrl)}`);
      await chrome.tabs.update(tabId, { url: dest });
      return;
    }
  }
}

async function recordBlocked(reason, url, detail = '') {
  try {
    const { stats = DEFAULT_STATS, blockedHistory = [] } = await chrome.storage.local.get(['stats', 'blockedHistory']);
    stats.blockedAttemptsCount = (stats.blockedAttemptsCount || 0) + 1;
    if (reason === 'shorts_blocked') stats.shortsBlockedCount = (stats.shortsBlockedCount || 0) + 1;

    const entry = {
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      reason,
      url: url || '',
      detail: detail || ''
    };

    const history = [entry, ...blockedHistory].slice(0, 100);
    await chrome.storage.local.set({ stats, blockedHistory: history });
  } catch (err) {
    console.error('recordBlocked error:', err);
  }
}

// Audit all open tabs when session starts
async function auditOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.id && tab.url) {
        await enforceNavigation(tab.id, tab.url);
      }
    }
  } catch (err) {
    console.error('auditOpenTabs error:', err);
  }
}

// ============================================================================
// NAVIGATION LISTENERS
// ============================================================================
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId === 0) {
    enforceNavigation(details.tabId, details.url);
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url) {
    enforceNavigation(tabId, changeInfo.url);
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.sessionState) {
    updateToolbarBadge();
  }
});

// ============================================================================
// MESSAGE HANDLER
// ============================================================================
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      switch (message.action) {

        case 'startSession': {
          const { sessionState: existing } = await chrome.storage.local.get('sessionState');
          if (existing && existing.isActive) {
            sendResponse({ success: false, error: 'A session is already active.' });
            return;
          }

          const durationMinutes = Math.max(1, Math.min(360, Number(message.durationMinutes) || 45));
          const startTime = Date.now();
          const endTime = startTime + durationMinutes * 60 * 1000;

          const sessionState = {
            isActive: true,
            durationMinutes,
            startTime,
            endTime,
            isStrictLocked: true // ALWAYS unbreakable — no exceptions
          };

          await chrome.storage.local.set({ sessionState });
          await chrome.alarms.create('infifocus_session_alarm', { when: endTime });
          await updateToolbarBadge();
          auditOpenTabs();
          sendResponse({ success: true, sessionState });
          break;
        }

        // ================================================================
        // UNBREAKABLE LOCK: stopSession is ALWAYS rejected if session is active
        // This is the core anti-cheat mechanism. NO bypass allowed.
        // ================================================================
        case 'stopSession': {
          const { sessionState } = await chrome.storage.local.get('sessionState');
          if (sessionState && sessionState.isActive) {
            const remaining = sessionState.endTime - Date.now();
            if (remaining > 0) {
              sendResponse({
                success: false,
                error: 'UNBREAKABLE FOCUS LOCK: Session cannot be stopped before the timer reaches 00:00. Stay focused.',
                remaining
              });
              return;
            }
          }
          // Timer already expired — just clean up
          const reset = { isActive: false, durationMinutes: 45, startTime: null, endTime: null, isStrictLocked: true };
          await chrome.alarms.clear('infifocus_session_alarm');
          await chrome.storage.local.set({ sessionState: reset });
          await updateToolbarBadge();
          sendResponse({ success: true, sessionState: reset });
          break;
        }

        // ================================================================
        // unlockStrictSession: Also blocked if session is active
        // ================================================================
        case 'unlockStrictSession': {
          const { sessionState } = await chrome.storage.local.get('sessionState');
          if (sessionState && sessionState.isActive && sessionState.endTime - Date.now() > 0) {
            sendResponse({
              success: false,
              error: 'UNBREAKABLE FOCUS LOCK: Session is active. Focus lock cannot be lifted.'
            });
            return;
          }
          sendResponse({ success: true });
          break;
        }

        case 'recordBlockedAttempt': {
          await recordBlocked(
            message.reason || 'custom_blocked',
            message.url || (sender.tab ? sender.tab.url : ''),
            message.detail || message.channel || ''
          );
          sendResponse({ success: true });
          break;
        }

        case 'whitelistCurrentTab': {
          const { sessionState, allowedStudySites = [] } = await chrome.storage.local.get(['sessionState', 'allowedStudySites']);
          if (sessionState && sessionState.isActive) {
            sendResponse({ success: false, error: 'Cannot modify whitelist during an active focus session.' });
            return;
          }
          const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (!activeTab || !activeTab.url) {
            sendResponse({ success: false, error: 'No active tab found.' });
            return;
          }
          try {
            const urlObj = new URL(activeTab.url);
            const domain = urlObj.hostname.replace(/^www\./, '');
            if (!isDomainWhitelisted(domain, allowedStudySites)) {
              const newSite = {
                id: `site_${Date.now()}`,
                domain,
                category: message.category || 'General',
                title: activeTab.title ? activeTab.title.split(' - ')[0].slice(0, 40) : domain
              };
              allowedStudySites.push(newSite);
              await chrome.storage.local.set({ allowedStudySites });
              sendResponse({ success: true, site: newSite });
            } else {
              sendResponse({ success: true, message: 'Domain already whitelisted.' });
            }
          } catch {
            sendResponse({ success: false, error: 'Invalid URL.' });
          }
          break;
        }

        case 'whitelistYoutubeChannel': {
          const { sessionState, allowedYoutubeChannels = [] } = await chrome.storage.local.get(['sessionState', 'allowedYoutubeChannels']);
          if (sessionState && sessionState.isActive) {
            sendResponse({ success: false, error: 'Cannot add channels during an active focus session.' });
            return;
          }
          const { handle, name } = message;
          if (!handle && !name) {
            sendResponse({ success: false, error: 'Channel handle or name required.' });
            return;
          }
          const formattedHandle = handle ? (handle.startsWith('@') ? handle : `@${handle}`) : '';
          const normalizedHandle = formattedHandle.toLowerCase();
          const alreadyExists = allowedYoutubeChannels.some((ch) =>
            (ch.handle || '').toLowerCase() === normalizedHandle
          );
          if (alreadyExists) {
            sendResponse({ success: true, message: 'Channel already in Study Hub.' });
            return;
          }
          const newChannel = {
            id: `ch_${Date.now()}`,
            handle: formattedHandle,
            name: name || formattedHandle
          };
          allowedYoutubeChannels.push(newChannel);
          await chrome.storage.local.set({ allowedYoutubeChannels });
          sendResponse({ success: true, channel: newChannel });
          break;
        }

        case 'toggleShieldSetting': {
          const { sessionState } = await chrome.storage.local.get('sessionState');
          if (sessionState && sessionState.isActive) {
            sendResponse({ success: false, error: 'Cannot change shield settings during an active focus session.' });
            return;
          }
          const { key, value } = message;
          const { shieldSettings = DEFAULT_SHIELD_SETTINGS } = await chrome.storage.local.get('shieldSettings');
          shieldSettings[key] = value;
          await chrome.storage.local.set({ shieldSettings });
          if (key === 'blockYoutubeCompletely' && value) auditOpenTabs();
          sendResponse({ success: true, shieldSettings });
          break;
        }

        case 'toggleMasterApp': {
          const { sessionState } = await chrome.storage.local.get('sessionState');
          if (sessionState && sessionState.isActive) {
            sendResponse({ success: false, error: 'Cannot toggle the extension during an active focus session.' });
            return;
          }
          const { isAppEnabled = true } = await chrome.storage.local.get('isAppEnabled');
          const newState = message.value !== undefined ? Boolean(message.value) : !isAppEnabled;
          await chrome.storage.local.set({ isAppEnabled: newState });
          await updateToolbarBadge();
          sendResponse({ success: true, isAppEnabled: newState });
          break;
        }

        case 'getSessionStatus': {
          const data = await chrome.storage.local.get(['sessionState', 'stats', 'shieldSettings', 'isAppEnabled']);
          sendResponse({
            isAppEnabled: data.isAppEnabled !== false,
            sessionState: data.sessionState || DEFAULT_SESSION_STATE,
            stats: data.stats || DEFAULT_STATS,
            shieldSettings: data.shieldSettings || DEFAULT_SHIELD_SETTINGS
          });
          break;
        }

        default:
          sendResponse({ success: false, error: 'Unknown action.' });
      }
    } catch (err) {
      console.error('Background message error:', err);
      sendResponse({ success: false, error: err.message });
    }
  })();
  return true; // Keep message channel open for async
});
