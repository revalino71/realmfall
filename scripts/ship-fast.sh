#!/usr/bin/env bash
# Shortest path to live multiplayer — Fly server + Cloudflare client (~10 min)
# Usage: ./scripts/ship-fast.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="realmfall"

echo ""
echo "=== Realmfall — fastest deploy (Fly + Pages) ==="
echo ""
echo "You need: Supabase database password (one paste)."
echo "Reset: https://supabase.com/dashboard/project/lfnhkfazjqumnkkmirkh/database/settings"
echo ""

if [ -z "${SUPABASE_PASSWORD:-}" ]; then
  read -rsp "Supabase password: " SUPABASE_PASSWORD
  echo ""
fi
[ -n "$SUPABASE_PASSWORD" ] || { echo "No password."; exit 1; }

export DATABASE_URL="postgresql://postgres:${SUPABASE_PASSWORD}@db.lfnhkfazjqumnkkmirkh.supabase.co:5432/postgres"
export JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
export CLIENT_URL="https://realmfall.pages.dev"

echo "→ Deploying server to Fly..."
if ! "$ROOT/scripts/deploy-server.sh"; then
  echo ""
  echo "Fly failed (often needs a credit card on fly.io/account)."
  echo "Fallback: open https://dashboard.render.com/select-repo?type=blueprint"
  echo "  Push code to GitHub first: ./scripts/prepare-github.sh"
  exit 1
fi

SERVER="https://${APP}.fly.dev"
echo "→ Waiting for $SERVER/health ..."
for i in 1 2 3 4 5 6 7 8 9 10; do
  curl -sf --max-time 15 "$SERVER/health" | grep -q '"ok":true' && break
  sleep 5
done

echo "→ Deploying client → $SERVER"
"$ROOT/scripts/deploy-client-with-url.sh" "$SERVER"

echo ""
echo "Done. Play: https://realmfall.pages.dev"
echo "Server: $SERVER"
