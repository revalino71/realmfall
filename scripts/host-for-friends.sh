#!/usr/bin/env bash
# Free multiplayer — no Render, no Fly, no credit card.
# Cloudflare quick tunnels. Mac must stay on. Share the GAME link with friends.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v cloudflared >/dev/null 2>&1; then
  echo "Installing cloudflared (one time)..."
  command -v brew >/dev/null && brew install cloudflared || {
    echo "Install Homebrew from https://brew.sh then run again."
    exit 1
  }
fi

wait_tunnel() {
  local log="$1"
  local url=""
  for _ in $(seq 1 45); do
    url=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$log" 2>/dev/null | head -1 || true)
    [ -n "$url" ] && { echo "$url"; return 0; }
    sleep 1
  done
  return 1
}

cleanup() {
  kill "$SERVER_PID" "$CLIENT_PID" 2>/dev/null || true
  kill "$API_TUNNEL_PID" "$GAME_TUNNEL_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo ""
echo "  Starting Realmfall (100% free, no card)..."
echo ""

npm run build:shared >/dev/null 2>&1 || npm run build:shared

npm run dev:server &
SERVER_PID=$!
sleep 2

API_LOG=$(mktemp)
cloudflared tunnel --url http://localhost:2567 >"$API_LOG" 2>&1 &
API_TUNNEL_PID=$!

echo "  Waiting for server tunnel..."
API_URL=$(wait_tunnel "$API_LOG") || { cat "$API_LOG"; exit 1; }
WS_URL="${API_URL/https:\/\//wss://}"
echo "  ✓ Server: $API_URL"

export VITE_API_URL="$API_URL"
export VITE_COLYSEUS_URL="$WS_URL"
export VITE_DEV_SKIP_AUTH=true

npm run dev:client &
CLIENT_PID=$!
sleep 3

GAME_LOG=$(mktemp)
cloudflared tunnel --url http://localhost:5173 >"$GAME_LOG" 2>&1 &
GAME_TUNNEL_PID=$!

echo "  Waiting for game tunnel..."
GAME_URL=$(wait_tunnel "$GAME_LOG") || { cat "$GAME_LOG"; exit 1; }

echo ""
echo "  ═══════════════════════════════════════════"
echo "  SHARE WITH FRIENDS:"
echo "  $GAME_URL"
echo "  ═══════════════════════════════════════════"
echo ""
echo "  You can also play at: http://localhost:5173"
echo "  Keep this window open. Ctrl+C to stop."
echo ""

command -v open >/dev/null && open "http://localhost:5173" || true
wait
