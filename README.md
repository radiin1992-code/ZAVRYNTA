# ZAVRYNTA — Create Beyond Limits

A responsive, local-first content planning and creation workspace. This starter release intentionally uses **no paid AI APIs**, requires no login, and sends no drafts to a ZAVRYNTA backend.

## Features
- Caption studio with editable, reusable writing structures and tone options
- Idea prompt generator with curated prompts
- Topic-based hashtag starter sets plus custom keywords
- Content planner with date and platform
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

## Important limitations
- There is no account system, cloud sync, payment processing, subscription enforcement or social-network publishing in this starter release. GitHub Pages must be enabled once by the repository owner before the public site can deploy.
- The Free/Pro business model is a future product decision. Do not advertise paid plans or collect payments until access control, billing, refunds and customer support are implemented.
- Hashtag suggestions are curated starter ideas, not live trend rankings.
- No AI API is called. The caption and idea tools use templates and deterministic prompts.

## Technology
Vanilla HTML, CSS and JavaScript. No build step and no secret keys in the frontend.
