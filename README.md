# CampusConnect AI+ · Smart Notice Scanner (2.5)
**Cosmo Hacks 2026 · College+ · solo project · Shees Ahmad**

A private, offline-first student workspace for university students in Peshawar and beyond, combining notices, schedule planning, study tools and real photo-to-text OCR.

## Live app
https://sheeskhan123.github.io/campusconnect-ai/

## Features
- **Smart Notice Scanner:** choose a PNG, JPG or WEBP, recognize text locally with Tesseract OCR, edit the result, review an extracted event draft, then explicitly confirm and save it to the planner. Supports selectable English, Urdu and Pashto recognition models. English printed example tested end-to-end; other scripts must be carefully reviewed. Ambiguous dates or missing fields are not invented. This replaces the previous Merit and Help Desk options.
- **Notice hub:** searchable fictional starter records, revision archive, local notice editor and source references.
- **Source-grounded assistant:** deterministic multilingual keyword retrieval over saved notices; shows matching IDs or a no-match answer. No live LLM or API key.
- **Planner:** saved events, automatic interval-overlap detection and calendar export in Pakistan time.
- **Study Studio:** assignments, weekly classes, GPA estimates, attendance planning, focus timer and animated example dashboard.
- **Offline-first web and Android:** English/Urdu/Pashto UI, light/dark themes, responsive layout, right-to-left and reduced-motion support. After initial PWA caching, OCR and the student tools work offline.

## Run & install
Serve the source using `python -m http.server 8000`; open `http://localhost:8000`. On deployed HTTPS use Safari's Share → Add to Home Screen or a compatible browser's install option. The signed Android 2.5 APK retains the earlier 2.3/2.4 internal application ID and certificate so those editions can update while retaining saved records. Physical Android/iOS installation and Android picker still need verification. Android source is included in the combined competition source archive.

## Implementation
`scanner.js` loads pinned local Tesseract.js 5.1.1, the Tesseract.js Core 5.1.1 LSTM WebAssembly module, and tessdata_fast 4.1.0 recognition data. It extracts explicit ISO dates, time ranges and labeled fields without guessing uncertain data. The image, OCR text and confidence exist in memory; only the student-confirmed notice text/fields are stored.
`app.js` handles local records, UI, planner and study tools; `data.js` and `offline-api.js` implement retrieval, revisions, overlap and calendar export; `sw.js` caches the app including all OCR files. Native Android packages exact web assets using a restricted virtual HTTPS origin, system image picker and calendar bridge.

## Verification
- `node test_scanner.mjs` validates parsing and ambiguous/invalid input behavior.
- `node test_notice.mjs` validates current notice retrieval, time conflict checks and calendar export.
- `python test_scanner_web.py` validates real OCR for a printed fictional sample, exact extracted fields, confirmation, planner persistence, offline OCR and Urdu/Pashto RTL layout in mobile-size Chromium.
- Android equivalent browser test runs the actual signed APK assets with native-style CSP and local routes; see test results. Native physical device behavior has not been independently tested.

## Privacy and limitations
No account, analytics, remote generation or photo uploads. Personal data stays local; clearing app data deletes saved records. OCR may misread text, especially unusual fonts, handwriting, rotated or blurred images, or Urdu/Pashto. Confirm against the original notice, manually fill missing details, and verify official university information before acting. The sample is explicitly fictional. No university partnership, native device testing, or real-world adoption is claimed.

## Open-source components
- [Tesseract.js 5.1.1](https://github.com/naptha/tesseract.js), Apache 2.0; included JS license/notices.
- [Tesseract.js Core 5.1.1](https://github.com/naptha/tesseract.js-core), Apache 2.0; included core license.
- [tessdata_fast 4.1.0](https://github.com/tesseract-ocr/tessdata_fast/tree/4.1.0), Apache 2.0; included data license. Recognition language files are gzip-compressed unchanged data.
 
## History & AI disclosure
CampusConnect began December 29, 2026 within the Cosmo Hacks build window. Version 2.5 replaces Merit Lab and Campus Help Desk with an offline OCR-based workflow. Earlier versions remain in Git history. Shees directed the scope and requested iterations; AI assistance was used for code, tests, documentation and synthetic narration. The participant should understand and be able to explain the implementation before submitting.
