#!/usr/bin/env bash
# Deploy Realmfall server to Fly.io (run from repo root)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="${FLY_APP:-realmfall}"

if ! command -v flyctl >/dev/null && ! command -v fly >/dev/null; then
  echo "Install Fly CLI: curl -L https://fly.io/install.sh | sh"
  exit 1
fi

FLY="${FLY:-flyctl}"
command -v "$FLY" >/dev/null || FLY=fly

if [ -z "${JWT_SECRET:-}" ]; then
  echo "Generate and export JWT_SECRET before deploy, e.g.:"
  echo "  export JWT_SECRET=\$(openssl rand -hex 32)"
  exit 1
fi

if [ -z "${CLIENT_URL:-}" ]; then
  echo "Set CLIENT_URL to your Cloudflare client URL, e.g.:"
  echo "  export CLIENT_URL=https://realmfall.pages.dev"
  exit 1
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Set DATABASE_URL to your Supabase Postgres connection string."
  echo "  Or run: ./scripts/easy-deploy-server.sh  (password only — easier)"
  exit 1
fi

if ! "$FLY" status -a "$APP" >/dev/null 2>&1; then
  echo "==> Creating Fly app: $APP"
  "$FLY" apps create "$APP" --org personal 2>/dev/null || "$FLY" apps create "$APP"
  cp "$ROOT/server/fly.toml" "$ROOT/server/fly.toml.bak" 2>/dev/null || true
fi

echo "==> Setting secrets"
"$FLY" secrets set \
  JWT_SECRET="$JWT_SECRET" \
  CLIENT_URL="$CLIENT_URL" \
  DATABASE_URL="$DATABASE_URL" \
  NODE_ENV=production \
  -a "$APP"

echo "==> Deploying (monorepo root context)"
cd "$ROOT"
"$FLY" deploy \
  --config server/fly.toml \
  --dockerfile server/Dockerfile \
  --app "$APP" \
  "$@"

echo ""
echo "Server live at https://${APP}.fly.dev"
echo "Health: curl https://${APP}.fly.dev/health"
echo ""
echo "Point the client at it:"
echo "  npm run deploy:client:prod -- https://${APP}.fly.dev"
