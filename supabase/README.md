# Supabase setup (free Postgres)

Realmfall uses **SQLite locally** and **Supabase Postgres in production** — no paid Fly volume.

## 1. Create project

1. Go to [supabase.com](https://supabase.com) → **New project** (free tier).
2. Save your database password.

## 2. Get connection string

**Project Settings → Database → Connection string → URI**

Use the **Session pooler** or **Direct** URI (port 5432). Example:

```
postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

## 3. Configure server

Add to `server/.env` (local test against Supabase) or Fly secrets (production):

```bash
DATABASE_URL=postgresql://postgres.[ref]:[password]@....supabase.com:5432/postgres
```

Leave `DATABASE_URL` **unset** for normal local dev — SQLite file is used automatically.

## 4. Tables

On first server start, tables are created automatically.

Optional: run `supabase/migrations/001_schema.sql` in **SQL Editor** if you prefer to create schema manually.

## 5. Deploy server (Fly, no volume)

```bash
export JWT_SECRET=$(openssl rand -hex 32)
export CLIENT_URL=https://realmfall.pages.dev
export DATABASE_URL='postgresql://...'   # Supabase URI
./scripts/deploy-server.sh
```

Fly only runs the Node app; **all player data lives in Supabase** (free tier).

## Free tier limits (typical)

- 500 MB database storage
- Pauses after ~1 week inactivity on free projects (wake on request)
- Enough for MVP / early players

## Security

- Never commit `DATABASE_URL` to git
- Use Fly secrets: `flyctl secrets set DATABASE_URL='...' -a realmfall`
- Enable **RLS** only if you add Supabase client-side access; the game server uses the service role connection string with full DB access
