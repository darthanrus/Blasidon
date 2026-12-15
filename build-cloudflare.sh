#!/usr/bin/env bash
set -euo pipefail

WASM_BINDGEN_VERSION="0.2.129"

if ! command -v rustup >/dev/null 2>&1; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
fi

. "$HOME/.cargo/env"
rustup target add wasm32-unknown-unknown
cargo build --release --target wasm32-unknown-unknown

if ! command -v wasm-bindgen >/dev/null 2>&1 || ! wasm-bindgen --version | grep -Fq "${WASM_BINDGEN_VERSION}"; then
  cargo install wasm-bindgen-cli --locked --version "${WASM_BINDGEN_VERSION}"
fi

rm -rf dist
mkdir -p dist/pkg
cp -R public/. dist/
wasm-bindgen \
  --target web \
  --out-dir dist/pkg \
  --out-name bladison_terminal \
  target/wasm32-unknown-unknown/release/bladison_terminal.wasm
