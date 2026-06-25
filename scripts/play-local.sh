#!/usr/bin/env bash
# Play Realmfall on your Mac — no Fly, no Render, no credit card.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo ""
echo "  Realmfall — starting on your Mac"
echo "  (No cloud server needed)"
echo ""

if [ ! -d node_modules ]; then
  echo "First-time setup: installing (1–2 min)..."
  npm install
fi

npm run build:shared >/dev/null 2>&1 || npm run build:shared

cleanup() {
  echo ""
  echo "Stopping Realmfall..."
  kill "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

export DEV_SKIP_AUTH=true
export VITE_DEV_SKIP_AUTH=true

npm run dev:server &
SERVER_PID=$!
sleep 2

npm run dev:client &
CLIENT_PID=$!
sleep 2

echo ""
echo "  ✓ Game ready: http://localhost:5173"
echo "  ✓ Keep this window open while you play"
echo ""

if command -v open >/dev/null; then
  open "http://localhost:5173"
fi

wait
