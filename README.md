<div align="center">

<img src="icons/icon-128.png" alt="Infi-Focus Logo" width="110" />

# ∞ Infi·Focus Pro

### **Infinite Focus. Zero Distractions.**
*Part of the **Infi-Verse** Ecosystem — An elite, distraction-free study sanctuary & unbreakable focus engine for Chromium browsers.*

<p>
  <img src="https://img.shields.io/badge/Version-2.0.0-6366F1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Version 2.0.0" />
  <img src="https://img.shields.io/badge/Manifest-V3-10B981?style=for-the-badge&logo=javascript&logoColor=white" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Focus_Lock-100%25_Unbreakable-E11D48?style=for-the-badge&logo=shield&logoColor=white" alt="Unbreakable Focus Lock" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Local-8B5CF6?style=for-the-badge&logo=lock&logoColor=white" alt="100% Local Privacy" />
  <img src="https://img.shields.io/badge/Zero_Dependencies-Vanilla_JS-F59E0B?style=for-the-badge" alt="Vanilla JS" />
</p>

<p>
  <a href="#-why-infi-focus">Why Infi-Focus</a> •
  <a href="#-core-capabilities">Capabilities</a> •
  <a href="#-architecture--enforcement-flow">Architecture</a> •
  <a href="#-youtube-study-hub-60-creators">YouTube Study Hub</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-privacy--permissions">Privacy</a>
</p>

</div>

---

## ✨ Why Infi-Focus?

Standard site blockers rely on **reactive blacklists**—blocking a handful of websites while leaving millions of algorithmic rabbit holes wide open.

**Infi-Focus inverts the model.** During an active Focus Session, the entire web is locked down to **only** your explicitly approved study portals and verified YouTube lecture creators. Combine that with short-form video eradication, YouTube feed sanitization, and a **hard-coded unbreakable session lock**, and your browser becomes a pure deep-work sanctuary.

---

## 🎨 Brand & Shield Color System

| Signal Color | Hex | Meaning inside Infi-Focus |
| :--- | :--- | :--- |
| 🟢 **Emerald** | `#10B981` | Verified study channels, active focus streaks, and safe learning portals |
| 🟣 **Indigo** | `#6366F1` | Command Center controls, timer presets, and Watch Page Focus Mode |
| 🔮 **Violet** | `#8B5CF6` | Infi-Verse brand accent, Study Sanctuary portal, and discovery hub |
| 🔴 **Rose** | `#E11D48` | Unbreakable active countdown badge (`Xm`), Shorts/Reels eradication, and blocked intercepts |
| ⚪ **Slate** | `#64748B` | Standby / master switch `OFF` state |

---

## 🚀 Core Capabilities

### 1. 🛡️ Strict Study Whitelist Mode
When a focus session is active, any navigation to an unapproved domain is intercepted *before the page renders* (`webNavigation.onBeforeNavigate`) and redirected to the calming **Infi-Focus Shield** ([`blocked.html`](blocked.html)) featuring a rotating deep-work quote and a **Pivot to Study** launcher.

- **Pre-loaded Default Study Sites:**
  - 💻 **Coding:** `leetcode.com`, `github.com`, `stackoverflow.com`, `geeksforgeeks.org`
  - 🎓 **Lectures:** `pw.live`, `khanacademy.org`, `nptel.ac.in`, `coursera.org`
  - 🔬 **Research:** `wikipedia.org`, `chatgpt.com`, `scholar.google.com`
  - 📄 **Docs & PDF:** `docs.google.com`
- **Smart Always-Allowed Essentials:** Google Workspace/Search (`google.com`, `drive.google.com`, `mail.google.com`, `classroom.google.com`, `meet.google.com`), search engines (`bing.com`, `duckduckgo.com`), local dev servers (`localhost`, `127.0.0.1`), and `.pdf` documents stay accessible automatically.
- **1-Click Smart Tab Dock:** Whitelist your current tab directly from the popup before a session starts.

---

### 2. 🎯 Smart YouTube Educational Gatekeeper
Instead of forcing you to choose between "all of YouTube" or "no YouTube at all," Infi-Focus verifies YouTube at the **creator level** in real time:

- **Real-Time Verification:** On every `/watch` page, [`content.js`](content.js) pauses playback, extracts the creator handle from the DOM (with a YouTube `oembed` fallback), and checks it against your approved list.
- **Verified Study Badge:** Approved channels play seamlessly with a green **`∞ Infi-Focus Verified Study Channel`** badge next to the channel name.
- **Unapproved Video Shield:** Unapproved videos are paused, muted, reset to `0:00`, and covered by a full-screen Study Shield overlay with quick links back to your Dashboard or YouTube Sanctuary.
- **Floating `+ Add to Study Hub` Pill:** Browse channels when not in a locked session and whitelist creators directly from YouTube channel or watch pages in one click.
- **SPA-Aware:** Hooks into `yt-navigate-finish`, `yt-page-data-updated`, `popstate`, and a `MutationObserver` so YouTube's single-page navigation can never slip past verification.

---

### 3. ⚡ Complete Shorts, Reels & Dopamine-Loop Eradication
Short-form vertical feeds are engineered to fracture sustained attention. Infi-Focus eliminates them at **both the URL level and DOM level**:

| Platform | URL Interception | DOM / Feed Sanitization |
| :--- | :--- | :--- |
| **YouTube** | Redirects `/shorts/*` immediately | Purges Shorts sidebar links, shelves, and `ytd-reel-shelf-renderer` elements; replaces home feed with **Study Sanctuary** search portal |
| **YouTube Watch Page** | — | Hides recommendation sidebar (`#secondary`), comments (`#comments`), end-screen cards, and distracting tabs |
| **Instagram** | Redirects `/reels/*` & `/reel/*` | Hides Reels navigation & feed entries |
| **Facebook** | Redirects `/reel/*` | Blocks Reels URLs at navigation and content script level |
| **TikTok** | Blocks `tiktok.com` entirely | Kills video elements immediately and redirects to Shield |
| **Always-On Blacklist** | Blocks 11 default distractors 24/7 (`instagram.com`, `reddit.com`, `netflix.com`, `x.com`, `twitter.com`, `tiktok.com`, `facebook.com`, `twitch.tv`, `9gag.com`, `discord.com`, `pinterest.com`) | Active even outside focus sessions (toggleable when idle) |

---

### 4. 🔒 100% Unbreakable Anti-Cheat Focus Lock
Once you press **Start Infi-Focus Session**, the session is strictly locked in [`background.js`](background.js):

- **Zero Early Exits:** Both `stopSession` and `unlockStrictSession` message handlers hard-reject termination requests until `Date.now() >= sessionState.endTime`.
- **Tamper-Proof Controls:** Whitelist additions, YouTube channel modifications, Distraction Shield toggles, and the Master Power switch are all locked while a session is active.
- **Flexible Durations:** Choose `25m Pomodoro`, `45m Deep`, `60m Block`, `90m Ultra`, or set a **Custom** duration anywhere from `1` to `360` minutes with `±5m` steppers.
- **Persistent Background Alarms:** Powered by `chrome.alarms`, sessions continue accurately even if you close the popup or dashboard, display a live rose `Xm` countdown badge on the toolbar icon, and trigger a desktop notification upon completion.

---

### 5. 📊 Bento Command Center & Live Interception Feed
Open the full-screen Dashboard ([`dashboard.html`](dashboard.html)) from the popup's expand button for a Studio-grade command center:

- 🔥 **Daily Study Streak** with Monday–Sunday consistency dots
- ⏱️ **Total Focus Hours** & today's focused minutes
- 🎬 **Shorts & Reels Eradicated** counter
- 🚫 **Distractions Intercepted** counter
- 📜 **Live Distraction Interception Feed** logging the last 100 blocked attempts with timestamps, categories, and target URLs

---

## 🎓 YouTube Study Hub (60+ Creators)

Infi-Focus ships with a built-in **Discover Study Channels** directory containing **60+ curated educational creators** across **9 specialized categories**—ready to add with a single click:

| Category | Example Curated Creators |
| :--- | :--- |
| 💻 **Coding & CS** | `@freecodecamp`, `@Fireship`, `@NeetCode`, `@TakeUforward`, `@AbdulBari`, `@TraversyMedia` |
| 📐 **Math & Physics** | `@3blue1brown`, `@ProfessorLeonard`, `@blackpenredpen`, `@DrTreforBazett`, `@FloatHeadPhysics` |
| 🎯 **JEE / NEET** | `@PhysicsWallah`, `@MathonGo`, `@IIT_JEE_Wallah`, `@VedantuJEENEETEnglish` |
| 🔬 **Science** | `@kurzgesagt`, `@VeritasiumMedia`, `@SciShow`, `@smartereveryday`, `@TED-Ed` |
| 📖 **Language & Writing** | `@EnglishwithLucy`, `@LearnEnglishWithTV`, `@NotionForBeginners`, `@GrammarlyInc` |
| 📊 **Business & Finance** | `@Y-Combinator`, `@HBR`, `@InvestopediaChannel`, `@ca-rachana` |
| 🎨 **Design & UX** | `@FigmaDesign`, `@DesignCourse`, `@AdobeCreativeCloud`, `@flux-ux` |
| 🛠️ **GATE / Engineering** | `@GateSmashers`, `@NesoAcademy`, `@MITOpenCourseWare`, `@nptel`, `@LoveBabbarCodes` |
| 🏛️ **UPSC & GK** | `@StudyIQ`, `@PWOnlyIAS`, `@VisionIAS_Official`, `@ShyamMourya` |

---

## 🏗️ Architecture & Enforcement Flow

```mermaid
flowchart TD
    A[User Navigates to URL] --> B{App Enabled?}
    B -- No --> Z[Allow Normal Browsing]
    B -- Yes --> C{Always-Allowed Domain or PDF?}
    C -- Yes --> Z
    C -- No --> D{"Complete YT Block or Shorts / Reels / TikTok?"}
    D -- Yes --> X["Redirect to blocked.html & Log Stats"]
    D -- No --> E{Focus Session Active?}
    E -- No --> F{Always-On Blacklist Match?}
    F -- Yes --> X
    F -- No --> Z
    E -- Yes --> G{Is YouTube?}
    G -- No --> H{In Study Whitelist?}
    H -- Yes --> Z
    H -- No --> X
    G -- Yes --> I[content.js Gatekeeper]
    I --> J{YouTube Route?}
    J -- Home --> K[Render Clean Study Sanctuary Portal]
    J -- Watch --> L{Creator Approved?}
    L -- Yes --> M["Play & Show Verified Study Badge"]
    L -- No --> N["Pause, Mute & Show Study Shield Overlay"]
```

---

## 📁 Project Structure

```text
INFI-FOCUS/
├── manifest.json       # Chrome Extension Manifest V3 configuration & permissions
├── background.js       # Service worker: navigation enforcement, alarms, stats & unbreakable lock
├── content.js          # YouTube gatekeeper, Shorts/Reels eradicator, SPA observer & Study Portal
├── content.css         # Zero-flash document_start YouTube sanitization & overlay styles
├── popup.html          # Quick-launch circular timer ring, smart tab dock & shield pills
├── popup.css           # Popup styling
├── popup.js            # Popup controller & live countdown sync
├── dashboard.html      # Full-screen Command Center, Whitelist Manager, YouTube Hub & Shield Matrix
├── dashboard.css       # Dashboard layout & bento grid styling
├── dashboard.js        # Dashboard controller & 60+ curated YouTube channels database
├── blocked.html        # Motivational interception page & Study Pivot Launcher
├── blocked.css         # Blocked screen styling
├── blocked.js          # Interception reason handler, live timer ribbon & deep-work quotes
├── CHROMEWEBSTORE.md   # Chrome Web Store listing copy & permissions justification
└── icons/              # Extension icons (16px, 32px, 48px, 128px)
```

---

## 🛠️ Installation

Load **Infi-Focus** locally in Google Chrome, Brave, Edge, or any Chromium-based browser in under a minute:

1. **Clone or download** this repository to your machine.
2. Open your browser and navigate to:
   ```text
   chrome://extensions/
   ```
3. Toggle **Developer mode** ON (top-right corner).
4. Click **Load unpacked** and select the `INFI-FOCUS` project folder.
5. Pin **Infi-Focus** to your toolbar, click the **∞** icon, configure your Study Websites & YouTube Channels, and start your first unbreakable session!

---

## 🔐 Privacy & Permissions

**Infi-Focus operates 100% locally inside your browser.** No telemetry, no analytics trackers, no external accounts, and no servers—your whitelist, focus history, and study streaks never leave `chrome.storage.local`.

<details>
<summary><b>View Permission Transparency Breakdown</b></summary>

| Permission | Purpose |
| :--- | :--- |
| `storage` | Saves your local study whitelist, approved YouTube channels, shield toggles, active session lock state, and focus analytics |
| `tabs` | Reads the active tab URL for the Smart Tab Dock, updates blocked tabs, and audits open tabs when a session starts |
| `alarms` | Runs reliable background countdown timers and badge updates even when the popup/dashboard are closed |
| `webNavigation` | Intercepts unapproved navigation before pages begin rendering so distractions never flash on screen |
| `notifications` | Delivers a desktop notification when you complete a focus session |
| `<all_urls>` | Enables strict browser-wide whitelist enforcement during active focus sessions |

</details>

---

<div align="center">

**Built for deep work, exam prep, and distraction-free engineering.**  
*∞ Infi·Focus Pro — Infinite Focus. Zero Distractions.*

</div>
