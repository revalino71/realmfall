#!/usr/bin/env bash
# One-time: init git + print GitHub push steps for Render Blueprint deploy
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -d .git ] || [ ! -f .git/HEAD ]; then
  rm -rf .git 2>/dev/null || true
  git init -b main
  git add .
  git commit -m "Realmfall MVP — ready for Render deploy"
  echo "✓ Git repo initialized with initial commit"
else
  echo "Git repo already exists"
  git status -sb
fi

cat <<'EOF'

--- Next: push to GitHub for Render ---

1. Create empty repo at https://github.com/new (name: realmfall)

2. Run:
     git remote add origin https://github.com/YOUR_USER/realmfall.git
     git push -u origin main

3. Render → New → Blueprint → connect repo → uses render.yaml

4. Set DATABASE_URL in Render dashboard (Supabase password)

5. After deploy:
     npm run deploy:client:prod -- https://YOUR-APP.onrender.com

EOF
