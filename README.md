# CampusConnect AI+ · Campus Help Desk (2.4)
**Cosmo Hacks 2026 · College+ · solo project · Shees Ahmad**

A private, offline-first student workspace designed for university students in Peshawar and beyond. It combines source-linked notices, schedule planning, study tools and campus-service preparation in English, Urdu and Pashto.

## Live app
https://sheeskhan123.github.io/campusconnect-ai/

## Features
- **Notice hub:** searchable fictional starter notices, revision archive, local notice editor and record references.
- **Source-grounded assistant:** deterministic multilingual keyword retrieval over saved notices; shows matching IDs or a no-match answer. This edition does not use a live LLM or an API key.
- **Planner:** saved events, interval-overlap detection, and calendar export in Pakistan time.
- **Study Studio:** deadline tracker, timetable clashes, GPA estimation, attendance planning, focus timer and animated example-only dashboard.
- **Campus Help Desk:** replaces the earlier Merit Lab. Six searchable service categories, multilingual preparation checklists, progress indicators and personal planned/visited/resolved tracking. Suggestions are generic, not verified university requirements; no service requests are submitted to any university.
- **Offline-first:** browser storage and PWA asset caching, responsive layout, light/dark appearance, right-to-left and reduced-motion support, plus an Android WebView version.

## Running and building
Serve the web source using `python -m http.server 8000` and open `http://localhost:8000`. The deployed HTTPS app can be installed from Safari's Share menu or a compatible browser's install option. Android sources are included in the combined competition source ZIP. The 2.4 signed APK retains the internal application ID of the 2.3 Android edition to preserve its local records on upgrade; the original Plus app remains separate.

## Architecture
- `app.js`: UI, state, forms, schedule, study tools, personal help desk.
- `helpdesk.js`: service catalog and local checklist/status validation.
- `data.js`, `offline-api.js`: local notice ranking, revisions, conflicts and calendar export.
- `styles.css`, `i18n.js`: responsive animations, accessible interface and translations.
- `sw.js`: offline PWA asset cache.
- Android Java/WebView wraps the bundled local web assets with a restricted origin and calendar bridge.

## Testing
Run `node test_helpdesk.mjs`, `node test_notice.mjs`, and `CHROMIUM=/path/to/chromium python test_web.py` (or omit CHROMIUM when Playwright's Chromium is installed). See test results. The Android package has been compiled and signed; browser tests exercise the exact packaged assets, not a physical Android or iPhone. No user adoption claims are made.

## Privacy and limits
All student-created records stay in local storage; no account, analytics or cloud inference. Clearing app data will remove records. The initial notice data is fictional. Help Desk checklists are preparation suggestions only, not university policy or real support tickets; confirm office locations, fees, documentation requirements and deadlines directly with the university.

## History & AI disclosure
CampusConnect started December 29, 2026 as a separate project for the Cosmo Hacks build period. The early notice and study features were followed by a PWA and Android edition. In version 2.4, the previous admission/merit calculator was removed from the app at the participant's request, replacing it with the student Campus Help Desk. Older versions remain in Git history. Shees directed the feature iterations; AI assistance was used for code, tests, documentation and synthetic narration. The participant should review and explain the source and workflows before submission. No official university partnership or live generative AI is claimed.
