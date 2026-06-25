# Realmfall

3D browser MMO RPG — icy Shattered Vale, 5 classes, 3 character slots, F2P with gem cosmetics.

## Quick start

```bash
npm install
npm run build:shared

# Terminal 1 — game server (API + Colyseus)
npm run dev:server

# Terminal 2 — game client
npm run dev:client
```

- **Game:** http://localhost:5173
- **API:** http://localhost:2567
- **WebSocket:** ws://localhost:2567

Copy env examples:
- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env`

## Controls

| Key | Action |
|-----|--------|
| WASD | Move |
| Mouse drag | Orbit camera |
| Scroll | Zoom |
| Space | Attack |
| Tab | Target mob |
| H | Achievements |
| I | Inventory |
| B | Shop |
| Q | Class ability (Shield Bash / Frost Nova / Shadow Strike / Renew / Power Shot) |

## Features (MVP)

- JWT auth, 3 character slots, SQLite (local) / Supabase Postgres (prod)
- Third-person icy world, mob AI, world boss (2hr timer)
- XP/leveling, loot, inventory, daily quests, login streak
- Gem shop, PayPal/Gumroad, battle pass, cosmetics
- Minimap, class appearances, Web Audio SFX

## Dev license keys

Redeem in **Shop → Gem Packs**:
- `REALM-STARTER-100` · `REALM-STANDARD-550` · `REALM-PREMIUM-1200` · `REALM-BATTLEPASS-S1`

## Deploy

| Layer | Host | Cost |
|-------|------|------|
| **Client** | Cloudflare Pages | Free |
| **Database** | Supabase Postgres | Free tier |
| **Game server** | Fly.io (Colyseus + API) | Free/low tier |

The client is a static Vite SPA on **Cloudflare Pages**. The game server stays on **Fly.io** — Colyseus needs a long-running WebSocket process (not a fit for Workers alone).

### 1. Supabase (free database)

1. Create a project at [supabase.com](https://supabase.com)
2. **Project Settings → Database → Connection string → URI**
3. Optional: run `supabase/migrations/001_schema.sql` in **SQL Editor**

### 2. Deploy client (Cloudflare Pages)

```bash
npm install
npx wrangler login
npm run deploy:client
```

After you have a live game server URL (Render, Fly, etc.):

```bash
npm run deploy:client:prod -- https://your-server.onrender.com
```

Live URL: **https://realmfall.pages.dev** (after first deploy)

**Cloudflare Dashboard** (optional Git CI): Workers & Pages → Create → Connect repo → Build command `npm run build:client`, output `client/dist`, set `VITE_*` env vars.

### 3. Deploy server (Fly.io + Supabase)

```bash
flyctl auth login
export JWT_SECRET=$(openssl rand -hex 32)
export CLIENT_URL=https://realmfall.pages.dev
export DATABASE_URL="postgresql://postgres.[ref]:[password]@...supabase.com:5432/postgres"
./scripts/deploy-server.sh
```

### Preview dashboard

```bash
npm run deploy:preview
# → https://realmfall-preview.pages.dev
```

## Environment variables

| Variable | Where | Description |
|----------|-------|-------------|
| `VITE_API_URL` | Cloudflare Pages (build) | Game API URL |
| `VITE_COLYSEUS_URL` | Cloudflare Pages (build) | WebSocket URL (`wss://`) |
| `DATABASE_URL` | Fly secret | Supabase Postgres URI |
| `JWT_SECRET` | Fly secret | Auth signing |
| `CLIENT_URL` | Fly secret | CORS origin (`https://realmfall.pages.dev`) |
| `PAYPAL_*` / `GUMROAD_*` | Fly secret | Optional payments |

Local dev uses SQLite when `DATABASE_URL` is unset (`server/realmfall.db`).
