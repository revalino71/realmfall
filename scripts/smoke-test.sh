#!/usr/bin/env bash
set -euo pipefail

API="${API_URL:-http://localhost:2567}"
echo "Smoke test → $API"

curl -sf "$API/health" | grep -q ok && echo "✓ /health"

if [[ "${DEV_SKIP_AUTH:-true}" != "false" ]]; then
  TOKEN=$(curl -sf -X POST "$API/api/auth/dev-login" | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
  echo "✓ dev-login"
  curl -sf -H "Authorization: Bearer $TOKEN" "$API/api/auth/me" | grep -q admin@realmfall.local && echo "✓ /api/auth/me"
fi

echo "All smoke checks passed."
