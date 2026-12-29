# CampusConnect AI+ — Study Studio web edition

A mobile-friendly Progressive Web App adapted from CampusConnect AI+ Android 2.2.0. It has the same offline notice hub, schedule planner, deadline tracker, weekly timetable, GPA estimator, attendance tracker, focus timer and animated Study Studio dashboard. Supports English, Urdu and Pashto.

## iPhone/iPad
Open the HTTPS live web app in Safari. Tap Share → Add to Home Screen. If offered, turn on Open as Web App, then tap Add. No APK or App Store registration is required. Internet is needed for the first visit; service worker caching supports later offline use on compatible browsers.

## Data and privacy
All records are stored locally in the browser or Home Screen app. They do not sync across devices or with the APK; clearing site data removes saved records. The optional dashboard examples are fictional and separate from real data. The notice assistant searches local records, not a cloud generative AI model. This edition sends no student records or API keys to a remote server.

## Run locally
Serve this folder over localhost (for example, `python -m http.server 8000`) and open the printed address. No package installation is required. Service workers require HTTPS or localhost.

## Project history
Adapted on December 29, 2026 from the CampusConnect Android app built during Cosmo Hacks 2026. The Android prototype and this web edition use shared original interface and data logic. AI coding assistance was used during development. The published Android 2.2 beta is listed in the GitHub Releases section.
