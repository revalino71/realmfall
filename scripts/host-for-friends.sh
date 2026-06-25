#!/usr/bin/env bash
# Host for friends — free temporary public URL via Cloudflare Tunnel (no account/card).
# Your Mac must stay on. URL changes each time you run this.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v cloudflared >/dev/null 2>&1; then
  echo "Installing cloudflared (one time)..."
  if command -v brew >/dev/null; then
    brew install cloudflared
  else
    echo "Install Homebrew from https://brew.sh then run this again."
    exit 1
  fi
fi

npm run build:shared >/dev/null 2>&1 || true

cleanup() {
  kill "$SERVER_PID" "$TUNNEL_PID" "$CLIENT_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

npm run dev:server &
SERVER_PID=$!
sleep 2

LOG=$(mktemp)
cloudflared tunnel --url http://localhost:2567 >"$LOG" 2>&1 &
TUNNEL_PID=$!

echo "Waiting for public link..."
PUBLIC_URL=""
for _ in $(seq 1 30); do
  PUBLIC_URL=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -1 || true)
  [ -n "$PUBLIC_URL" ] && break
  sleep 1
done

if [ -z "$PUBLIC_URL" ]; then
  echo "Could not get tunnel URL. Try again or use ./scripts/play-local.sh"
  cat "$LOG"
  exit 1
fi

WS_URL="${PUBLIC_URL/https:\/\//wss://}"
echo ""
echo "  Share this link with friends (Mac must stay on):"
echo "  $PUBLIC_URL"
echo ""

VITE_API_URL="$PUBLIC_URL" VITE_COLYSEUS_URL="$WS_URL" npm run dev:client &
CLIENT_PID=$!
sleep 2

if command -v open >/dev/null; then
  open "http://localhost:5173"
fi

echo "  You play at: http://localhost:5173"
echo "  Press Ctrl+C to stop"
echo ""

wait
