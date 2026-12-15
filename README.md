# Bladison — Vanilla Rust + WebAssembly

A terminal-style personal website built with plain Rust, HTML and CSS. Rust handles browser interactions through `wasm-bindgen` and `web-sys`; there is no Leptos, Vue, React, Vite, or frontend application framework.

## What is included

- Terminal-style landing page.
- Rust-powered terminal commands: `help`, `about`, `whoami`, `games`, `dis`, `discord`, `steam`, `comment`, `guestbook`, and `clear`.
- `dis` opens the supplied Discord profile.
- `steam` opens the supplied Steam profile.
- Responsive desktop and mobile layout.
- About section and gaming/social profile cards.
- Interactive guestbook at the bottom of the page.
- Guestbook entries are stored in the current visitor's browser using `localStorage`.

## Important guestbook limitation

This is a frontend-only guestbook. Each visitor's comments remain in that visitor's own browser and are not visible to other visitors. A shared public guestbook needs a backend API and database, for example Cloudflare Workers + D1. Do not describe this local-only version as a shared comment system.

## Build requirements

- Rust stable (the current `wasm-bindgen-cli` line requires a recent Rust toolchain; use current stable).
- `wasm32-unknown-unknown` target.
- `wasm-bindgen-cli` 0.2.129. The CLI version is pinned to match the `wasm-bindgen` Rust crate version in `Cargo.toml`.

### Build locally

Install Rust with rustup, then run:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --locked --version 0.2.129
./build.sh
```

Serve the generated `dist/` directory using a local static server. Opening `public/index.html` directly will not work before the WASM package has been generated.

## Cloudflare Pages configuration

Connect the GitHub repository to **Cloudflare Pages** (not the Workers application setup screen).

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Root directory | Leave blank / repository root |
| Build output directory | `dist` |
| Build command | See below |

Use this Cloudflare Pages build command:

```bash
bash build-cloudflare.sh
```

The script installs Rust if needed, adds the WebAssembly target, compiles the project, installs the version-matched `wasm-bindgen-cli` if needed, and assembles the deployable `dist/` folder. The first Cloudflare build can take longer because it needs to install the Rust toolchain and compile the binding tool.

Cloudflare Pages serves the generated static files in `dist/`. Cloudflare's documentation explains the build command and output-directory fields: https://developers.cloudflare.com/pages/configuration/build-configuration/

## Project layout

```text
.
├── src/
│   └── lib.rs                 # Rust browser logic
├── public/
│   ├── index.html             # HTML structure
│   ├── favicon.svg
│   └── styles/
│       └── main.css           # Styling and responsive layout
├── Cargo.toml
├── rust-toolchain.toml
├── build.sh
└── README.md
```

## Extending the project

- Add new terminal commands in `run_command` in `src/lib.rs`.
- Edit the page content in `public/index.html`.
- Change the visual design in `public/styles/main.css`.
- Add backend requests and shared comments when a real server/API is introduced.
