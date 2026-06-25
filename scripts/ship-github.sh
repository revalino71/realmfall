#!/usr/bin/env bash
# GitHub + Render — push repo, then open Render Blueprint
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! gh auth status >/dev/null 2>&1; then
  echo "First run: gh auth login"
  echo "  → GitHub.com → HTTPS → Login with browser"
  gh auth login
fi

if [ ! -f .git/HEAD ]; then
  rm -rf .git 2>/dev/null || true
  git init -b main
  git add .
  git commit -m "Realmfall MVP — Render deploy"
  echo "✓ Initial commit"
fi

if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote: $(git remote get-url origin)"
  git push -u origin main
else
  echo "Creating GitHub repo realmfall (public) and pushing..."
  gh repo create realmfall --public --source=. --remote=origin --push
fi

echo ""
echo "✓ Code is on GitHub"
echo ""
echo "NEXT — Render (browser):"
echo "  1. Open: https://dashboard.render.com/select-repo?type=blueprint"
echo "  2. Connect GitHub if asked → pick repo: realmfall"
echo "  3. Apply blueprint → when prompted, set DATABASE_URL to:"
echo "     postgresql://postgres:YOUR_PASSWORD@db.lfnhkfazjqumnkkmirkh.supabase.co:5432/postgres"
echo "  4. Wait for deploy (~10 min), copy URL e.g. https://realmfall-server.onrender.com"
echo ""
echo "THEN — back here:"
echo "  npm run deploy:client:prod -- https://realmfall-server.onrender.com"
echo ""

if command -v open >/dev/null; then
  open "https://dashboard.render.com/select-repo?type=blueprint" 2>/dev/null || true
fi
