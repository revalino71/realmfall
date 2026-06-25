#!/usr/bin/env bash
# Redeploy Cloudflare client pointing at your live game server (Render, Fly, etc.)
# Usage: ./scripts/deploy-client-with-url.sh https://realmfall-server.onrender.com
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

SERVER_URL="${1:-${SERVER_URL:-}}"
if [ -z "$SERVER_URL" ]; then
  echo "Usage: $0 https://your-game-server.example.com"
  echo "   or: SERVER_URL=https://... npm run deploy:client:prod"
  exit 1
fi

SERVER_URL="${SERVER_URL%/}"
case "$SERVER_URL" in
  https://*) WS_URL="wss://${SERVER_URL#https://}" ;;
  http://*)  WS_URL="ws://${SERVER_URL#http://}" ;;
  *) echo "URL must start with http:// or https://"; exit 1 ;;
esac

echo "Checking server health at $SERVER_URL/health ..."
for i in 1 2 3 4 5 6; do
  if curl -sf --max-time 20 "$SERVER_URL/health" | grep -q '"ok":true'; then
    echo "✓ Server is up"
    break
  fi
  if [ "$i" -eq 6 ]; then
    echo "Warning: server not responding yet (Render cold start?). Deploying client anyway."
  else
    echo "  waiting... ($i/6)"
    sleep 10
  fi
done

export VITE_API_URL="$SERVER_URL"
export VITE_COLYSEUS_URL="$WS_URL"
export VITE_DEV_SKIP_AUTH=false

echo "Deploying client → API $VITE_API_URL"
echo "                 WS  $VITE_COLYSEUS_URL"
"$ROOT/scripts/deploy-client.sh" "${@:2}"
