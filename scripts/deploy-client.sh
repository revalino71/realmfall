#!/usr/bin/env bash
# Deploy Realmfall client to Cloudflare Pages (run from repo root)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT="${CF_PAGES_PROJECT:-realmfall}"
BRANCH="${CF_PAGES_BRANCH:-main}"

cd "$ROOT"

if ! npx wrangler --version >/dev/null 2>&1; then
  echo "Install wrangler: npm install (included in repo devDependencies)"
  exit 1
fi

export VITE_API_URL="${VITE_API_URL:-https://realmfall.fly.dev}"
export VITE_COLYSEUS_URL="${VITE_COLYSEUS_URL:-wss://realmfall.fly.dev}"

echo "==> Building client (VITE_API_URL=$VITE_API_URL)"
npm run build:client

echo "==> Ensuring Cloudflare Pages project exists"
if ! npx wrangler pages project list 2>/dev/null | grep -q "realmfall"; then
  npx wrangler pages project create "$PROJECT" --production-branch="$BRANCH" || true
fi

echo "==> Deploying to Cloudflare Pages project: $PROJECT"
npx wrangler pages deploy client/dist \
  --project-name="$PROJECT" \
  --branch="$BRANCH" \
  "$@"

echo ""
echo "Client URL: https://${PROJECT}.pages.dev"
echo "Set Fly secret: export CLIENT_URL=https://${PROJECT}.pages.dev"
