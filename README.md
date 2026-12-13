# ZAVRYNTA — Create Beyond Limits

A responsive, local-first creative workspace with browser-native photo and video editing. This starter release intentionally uses **no paid AI APIs**, requires no login, and sends no drafts to a ZAVRYNTA backend.

## Features
- Caption studio with editable, reusable writing structures and tone options
- Idea prompt generator with curated prompts
- Topic-based hashtag starter sets plus custom keywords
- Content planner with date and platform
- Media Studio: photo filters, adjustments, rotation, flip, canvas ratios, text overlays, ZAVRYNTA watermark, PNG/JPEG/WebP export
- Video Studio: local video preview, trim start/end, playback speed, brightness/contrast/saturation, mute/volume, text/watermark overlays, WebM/MP4 browser-supported export
- Multi-track timeline: reorder multiple video/image clips, clip trimming and speed, independent clip color adjustments, music/audio tracks with volume and offsets, timed text layers with fade/slide/pop entrance, crossfade/wipe/zoom transitions, landscape/portrait/square canvas and 480p/720p/1080p browser rendering
- Post designer: create a branded square quote card and export a 1080 × 1080 PNG
- Searchable content library with copy and delete actions
- Brand profile and light/dark theme
- JSON backup export and import
- Installable PWA shell and basic offline caching
- Responsive mobile and desktop layout

## Deploy with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source and save.
3. This one-time step must be completed by the repository owner. The connected automation token cannot create or enable the Pages site because GitHub restricts that administrative action.
4. The workflow in `.github/workflows/pages.yml` checks JavaScript syntax and required assets, then deploys on each push to `main`.
5. After the workflow succeeds, open the Pages URL shown in **Settings → Pages**.

## Run locally
Open `index.html` in a browser. For PWA installation and service-worker caching, serve the repository over HTTPS or localhost.

## Data and privacy
- Drafts, planner items and brand settings are stored in browser `localStorage`.
- Data does not sync across devices and can be lost when browser site data is cleared.
- Use Workspace Settings to export/import a JSON backup or delete local content.
- See [Privacy](privacy.html) and [Terms](terms.html).

## Media editing limitations
- Video editing currently targets a single imported clip per edit session; it is not yet a full multi-track nonlinear editor.
- Browser export support varies by device. Video exports use MediaRecorder (usually WebM); MP4 is available only if the browser exposes a compatible encoder.
- Automatic speech transcription, AI background removal, object tracking, beat detection, cloud sync and social publishing are not included. No paid AI APIs are used.
- Large video rendering can be slow or memory-limited on phones. Keep the page open during export.

## Important limitations
- Multi-track export is real-time browser rendering, not a native professional render engine. Keep the app open; long or high-resolution projects may exceed phone memory or performance limits.
- The current timeline supports sequential video/image clips plus music and timed text overlays. It does not yet include unlimited stacked video layers, keyframe curves, chroma key, motion tracking, automatic captions, or project cloud sync.
- Export format depends on MediaRecorder support. Most mobile browsers export WebM; MP4 is not guaranteed.
- There is no account system, cloud sync, payment processing, subscription enforcement or social-network publishing in this starter release. GitHub Pages must be enabled once by the repository owner before the public site can deploy.
- The Free/Pro business model is a future product decision. Do not advertise paid plans or collect payments until access control, billing, refunds and customer support are implemented.
- Hashtag suggestions are curated starter ideas, not live trend rankings.
- No AI API is called. The caption and idea tools use templates and deterministic prompts.

## Technology
Vanilla HTML, CSS and JavaScript. No build step and no secret keys in the frontend.
