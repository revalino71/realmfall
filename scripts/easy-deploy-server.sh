#!/usr/bin/env bash
# Easy server deploy — you only need your Supabase DATABASE PASSWORD (not the full URL).
# Project: lfnhkfazjqumnkkmirkh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT_REF="lfnhkfazjqumnkkmirkh"

echo ""
echo "=== Realmfall server deploy (simple) ==="
echo ""
echo "You need ONE thing: your Supabase database password."
echo "(The password you chose when you created the Supabase project.)"
echo ""
echo "Forgot it? Open this link → scroll to Database password → Reset:"
echo "  https://supabase.com/dashboard/project/${PROJECT_REF}/database/settings"
echo ""

if [ -z "${SUPABASE_PASSWORD:-}" ]; then
  read -rsp "Paste your Supabase database password here, then press Enter: " SUPABASE_PASSWORD
  echo ""
fi

if [ -z "$SUPABASE_PASSWORD" ]; then
  echo "No password entered. Stopping."
  exit 1
fi

export DATABASE_URL="postgresql://postgres:${SUPABASE_PASSWORD}@db.${PROJECT_REF}.supabase.co:5432/postgres"
export JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
export CLIENT_URL="${CLIENT_URL:-https://realmfall.pages.dev}"

echo ""
echo "Deploying to Fly.io (game server)..."
echo "Your game site: https://realmfall.pages.dev"
echo ""

"$ROOT/scripts/deploy-server.sh" "$@"
