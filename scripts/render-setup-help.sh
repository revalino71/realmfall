#!/usr/bin/env bash
# Print Render.com setup steps (free — no Fly credit card)
set -euo pipefail
cat <<'EOF'

=== Deploy game server on Render (FREE) ===

Your game website is already live: https://realmfall.pages.dev

Fly.io wanted a credit card. Render free tier works without that.

--- Do this once (about 5 minutes) ---

1. Open: https://dashboard.render.com
   Sign up free (GitHub login is easiest)

2. Click: New +  →  Web Service

3. If it asks for a repo:
   - Push realmfall to GitHub first, OR
   - Use "Deploy an existing image" later — easiest is GitHub:
     In Terminal:
       cd ~/Projects/realmfall
       git init
       git add .
       git commit -m "Realmfall"
     Create empty repo on github.com, then:
       git remote add origin YOUR_GITHUB_URL
       git push -u origin main

4. Pick your realmfall repo → Create Web Service

5. Settings:
   - Name: realmfall-server
   - Region: closest to you
   - Branch: main
   - Root Directory: (leave blank)
   - Runtime: Docker
   - Dockerfile Path: server/Dockerfile
   - Plan: Free

6. Environment Variables (click Add):
   - CLIENT_URL = https://realmfall.pages.dev
   - DATABASE_URL = (paste below — your Supabase connection)
   - JWT_SECRET = any long random string (e.g. copy from password generator)

   DATABASE_URL value:
   postgresql://postgres:YOUR_PASSWORD@db.lfnhkfazjqumnkkmirkh.supabase.co:5432/postgres
   (Replace YOUR_PASSWORD with your Supabase database password)

7. Click Create Web Service — wait ~10 min for first build

8. Copy your Render URL (looks like https://realmfall-server.onrender.com)

9. Redeploy the game client with that URL:
   cd ~/Projects/realmfall
   VITE_API_URL=https://YOUR-RENDER-URL.onrender.com \
   VITE_COLYSEUS_URL=wss://YOUR-RENDER-URL.onrender.com \
   npm run deploy:client

10. Play at https://realmfall.pages.dev

Note: Free Render sleeps after ~15 min idle — first click wakes it (30 sec).

EOF
