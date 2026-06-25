#!/usr/bin/env bash
# Deploy visual preview dashboard to Cloudflare Pages
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT="${CF_PREVIEW_PROJECT:-realmfall-preview}"
BRANCH="${CF_PAGES_BRANCH:-main}"

cd "$ROOT"
npm run build:preview

npx wrangler pages deploy preview/dist \
  --project-name="$PROJECT" \
  --branch="$BRANCH" \
  "$@"

echo "Preview: https://${PROJECT}.pages.dev"
