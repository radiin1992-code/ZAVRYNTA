# ZAVRYNTA — Create Beyond Limits

ZAVRYNTA is a local-first content planning and creation workspace. The first release intentionally uses **no paid AI APIs** and requires no backend account to try.

## Current MVP

- Responsive dashboard and navigation
- Caption studio with editable starter templates
- Idea prompt generator (curated, rule-based prompts; not AI)
- Topic-based hashtag starter sets
- Simple content planner
- Local content library using browser storage
- Installable PWA manifest and service worker
- Dark-first visual identity with a light theme toggle

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. For PWA installation and offline caching, deploy over HTTPS (GitHub Pages works).

## Important data note

Drafts are currently stored in the browser's `localStorage` on the current device. They do not sync between devices and can be lost if browser site data is cleared. Do not store sensitive information here.

## Roadmap

1. Test the first UI on mobile and desktop.
2. Add accessible editing, export, and backup/import.
3. Add optional Firebase authentication and cloud sync only after configuring Firebase securely.
4. Implement subscription entitlements and payments only after the free product is stable.

## Tech

Vanilla HTML, CSS and JavaScript. No runtime framework, no paid AI API, and no secret keys in the frontend.
