# Blasidon — scalable Vue foundation

A modular Vue 3 application designed to grow beyond a single-page prototype.

## Stack

- Vue 3 — UI and component system
- Vite — development and production build
- Vue Router — page routing
- Pinia — shared application state
- Plain CSS with design tokens — styling foundation

## Local development

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Cloudflare Pages

Connect this GitHub repository to Cloudflare Pages and use:

| Setting | Value |
| --- | --- |
| Framework preset | Vue |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node.js | 20.19+ or 22.12+ |

Cloudflare Pages will install dependencies from `package.json` and run the build.

## Project structure

```text
src/
  assets/       Static assets imported by the app
  components/   Reusable interface components
  layouts/      Shared page shells
  router/       Route definitions
  stores/       Pinia state stores
  services/     API and external-service boundaries
  composables/  Reusable Vue composition logic
  styles/       Tokens, reset, global styles
  utils/        Small pure helper functions
  views/        Route-level pages
```

## Architecture rules

1. Keep route-level page composition in `views/`.
2. Put reusable UI in `components/`; do not duplicate shared navigation or buttons.
3. Keep shared application state in `stores/`; keep local temporary state inside components.
4. Put network requests and external integrations in `services/`, not directly in page templates.
5. Put reusable reactive logic in `composables/`.
6. Keep global design tokens and base styles in `styles/`; scope component-specific styles to components.
7. Never commit secrets. Browser-exposed `VITE_*` variables are public; sensitive credentials belong on a server or Cloudflare Worker.
8. Add dependencies only when a real feature requires them.

## Current starter pages

- Home (`/`)
- About (`/about`)
- Not found fallback

The Home page contains a small Vue interaction to confirm that the app is running. Replace the sample copy and visual direction as the product requirements become clear.
