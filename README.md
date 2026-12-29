# CampusConnect AI+ · Merit Edition
**Cosmo Hacks 2026 · College+ · solo project · Shees Ahmad**

CampusConnect is an offline-first student workspace for university students in Peshawar and beyond. It combines schedules, campus notices and admissions calculations without needing an account or an internet connection after installation.

> **Working prototype:** built during the Cosmo Hacks build window. All campus notice examples and example marks are fictional. No university partnership, current closing-merit prediction, or guaranteed admission is claimed.

## What it does
- **Notice hub:** searchable notices, revision archive, local notice editor and references.
- **Source-grounded notice assistant:** deterministic multilingual keyword retrieval over local notices; shows matching record IDs or a no-match answer. The shipped offline app does not use a live LLM, Gemini, or API key.
- **Planner:** saved notices, interval-overlap detection, and calendar export in Pakistan time.
- **Study Studio:** tasks/exams, timetable clashes, GPA estimation, attendance planning, focus timer, example-only visual dashboard.
- **Admissions Lab:** live weighted aggregates and required-entry-test score, with dated references for UET, University of Peshawar, and University of Agriculture Peshawar. Islamia College Peshawar has an academic-percentage estimate only, not a verified official aggregate.
- **Multilingual:** English, Urdu and Pashto, right-to-left support, light/dark appearance, responsive layout and reduced motion.
- **Offline-first:** browser storage, PWA service-worker cache, and matching native Android WebView edition.

## Try it
[Open the live CampusConnect web app](https://sheeskhan123.github.io/campusconnect-ai/). Web source is at the repository root (GitHub Pages-compatible). Run `python -m http.server 8000` from this directory, open `http://localhost:8000`. On a deployed HTTPS version, iPhone users can add the app to the home screen from Safari's Share menu. Android users can install the signed Merit APK if available. The complete Android source is included in [the Android source archive](CampusConnect-AI-Plus-Merit-2.3.0-Source.zip) and [combined competition source archive](CampusConnect-AI-Plus-Competition-Source.zip); it is a distinct application ID (`com.shees.campusconnect.merit`) and does not replace the original Android Plus app.

## Architecture
`app.js`: rendering, application state, forms, schedule and study tools.  
`data.js`: fictional multilingual notice records, relevance ranking, revisions/conflict utilities and calendar output.  
`offline-api.js`: local deterministic query handler; no network call.  
`merit.js`: input validation, weighted aggregate and reverse target calculation.  
`i18n.js`: English, Urdu, Pashto interface strings.  
`sw.js`: offline PWA asset caching.  
Android source archive: local WebView bootstrap with the exact Android assets; no internet permission.

## Verification
`node test_merit.mjs` checks five calculator routes and impossible targets.  
`node test_notice.mjs` checks matching, revision exclusion, no-match, conflict and timezone export.  
`python test_web.py` checks local PWA and mobile viewport; install Playwright and Chromium first (set CHROMIUM if using a specific executable).  
Android signed APK assets were separately exercised in a native-equivalent Chromium environment. Physical Android/iOS installation and behavior are not independently verified by the development assistant. See `test-results.txt` and the APK test results inside the Android source archive.

## Privacy and limits
All saved records live in local browser or app storage; there is no syncing, analytics or cloud inference. Clearing data removes local records; sample preview is separate. A shared device may expose local records to anyone who can access the device. Admissions formulas reflect the cited intake, not live admission policy; students must check the official portal. User-created notices are not official university announcements.

## Development and AI disclosure
CampusConnect began as a distinct student-life hackathon project on December 29, 2026, separate from Peshawar AI Planner and StudyMate AI. The early campus prototype, study tools, animated dashboard, PWA and Merit Lab were developed during the event with AI coding assistance. The participant directed the project and requested iterations; AI assisted with code generation, testing, documentation, and the demo narration. The source is available for inspection. The contestant should review and be able to explain each workflow before submitting. No claims are made about user adoption or testing with real student data.

Official dated formula references are linked in the Admission Lab. See `merit.js` and the accompanying source notes.
