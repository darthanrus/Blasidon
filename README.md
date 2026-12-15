# Blasidon — Vue starter

A lightweight static website starter using HTML, CSS, JavaScript, and Vue 3 from a CDN.

## Run locally

Open `index.html` in a browser. For a local development server, use the VS Code Live Server extension.

## Deploy to Cloudflare Pages using Git

1. Put `index.html`, `style.css`, and `app.js` in the root of your GitHub repository.
2. In Cloudflare, create a Pages project and connect the repository.
3. Choose **None** as the framework preset (or the equivalent static/no-framework option).
4. Leave **Build command** empty.
5. Set **Build output directory** to `/` if Cloudflare accepts the root path; otherwise use `.` for the repository root.
6. Deploy.

There is no npm install or build step for this starter. Vue 3 is loaded from the unpkg CDN in `index.html`.

## Add features later

- Add Vue state and methods in `app.js`.
- Add layout and visual styles in `style.css`.
- Add page structure and semantic markup in `index.html`.

For a larger app with routing, components, single-file `.vue` files, and a production build, migrate to Vue + Vite later. This starter intentionally avoids that extra setup.
