# Chrome Web Store Listing — Infi-Focus Pro

> Last Updated: 2026-11-06 (Version 2.0.0)

## Store Listing

**Extension Name** [REQUIRED]  
Infi-Focus (Infinite Focus. Zero Distractions.)

**Short Description** [REQUIRED]  
Infinite Focus. Zero Distractions. Strict study whitelist, educational YouTube filtering, Shorts/Reels eradication, and unbreakable focus.

**Detailed Description** [REQUIRED]  
Infi-Focus transforms your desktop browser into an elite, distraction-free study sanctuary inspired by high-performance productivity tools like Linear, Raycast, and Regain.

Standard site blockers merely maintain reactive blacklists, leaving millions of distracting rabbit holes wide open. Infi-Focus enforces an inverted, strict study whitelist: during active Focus Sessions, the entire web is blocked except for your explicitly approved learning portals and lecture creators.

KEY CAPABILITIES:

1. Strict Study Whitelist Mode
Block every distracting website across the browser. You decide exactly which domains are permitted (e.g., Wikipedia, LeetCode, GitHub, PhysicsWallah, Google Docs, ChatGPT, GeeksforGeeks). Any unapproved website is immediately intercepted and replaced with a calming, motivational focus screen.

2. Smart YouTube Educational Gatekeeper
Instead of bluntly blocking YouTube entirely, Infi-Focus filters YouTube down to ONLY your verified educational creators. When opening a lecture, Infi-Focus verifies the creator handle in real time. If approved, playback proceeds uninterrupted with a verified study badge. If unapproved, playback is paused, muted, and covered by a study shield.

3. Complete Shorts & Reels Eradication
Short-form vertical video is engineered to hijack dopamine loops and fracture sustained concentration. Infi-Focus eradicates YouTube Shorts, Instagram Reels, Facebook Reels, and TikTok at both the URL level and DOM level, completely stripping algorithmic recommendation shelves.

4. 100% Unbreakable Anti-Cheat Focus Lock
Once a deep focus block is activated, it is 100% unbreakable. No early stops or cancellations are permitted under any circumstances until the timer reaches 00:00. Whitelist modifications, channel additions, and shield toggles are strictly locked to protect your attention span from impulsive tampering.

5. Studio-Grade Bento Analytics & 60+ Curated Channels
Track your daily study streaks with visual consistency indicators, total focused hours completed, distraction attempts intercepted, and review a live activity feed. Browse a curated directory of 60+ top educational creators across Coding, Mathematics, JEE/NEET, GATE, Science, Business, and UPSC with 1-click addition to your Study Hub.

PRIVACY & LOCAL COMPUTATION:
Infi-Focus operates 100% locally on your computer. Your whitelist, browsing state, and focus metrics are stored strictly inside your browser's local sandbox. No data is collected, tracked, or sent to external servers.

**Category** [REQUIRED]  
Productivity

**Single Purpose** [REQUIRED]  
Enforces strict website whitelisting, educational YouTube filtering, and shorts/reels eradication to sustain deep focus during study sessions.

**Primary Language** [REQUIRED]  
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|---|---|---|---|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Extension Icon 16 | 16×16 PNG | ✅ Ready | `icons/icon-16.png` |
| Extension Icon 32 | 32×32 PNG | ✅ Ready | `icons/icon-32.png` |
| Extension Icon 48 | 48×48 PNG | ✅ Ready | `icons/icon-48.png` |

---

## Permissions Justification

| Permission | Type | Justification |
|---|---|---|
| `storage` | permissions | Stores local study whitelists, allowed YouTube channels, distraction shield toggles, focus timer state, and study analytics. |
| `tabs` | permissions | Required to inspect active tab URLs for whitelist enforcement, display domain suggestions in the smart tab dock, and update toolbar badge countdowns. |
| `alarms` | permissions | Operates background focus session timers and Pomodoro phase transitions accurately even when popups and dashboards are closed. |
| `webNavigation` | permissions | Intercepts navigation attempts immediately before non-whitelisted sites begin rendering, preventing distracting content from flashing on screen. |
| `notifications` | permissions | Sends desktop alerts when a study session or Pomodoro break finishes so the student knows when to transition. |
| `<all_urls>` | host_permissions | Necessary to enforce the browser-wide strict study whitelist mode across any non-whitelisted website and redirect blocked navigation attempts to the local blocked page. |

---

## Privacy & Data Use

**Does the extension collect user data?** No. All data processing occurs strictly client-side within the local browser sandbox.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes
