import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL?.trim();

export const dbDialect = databaseUrl ? "postgres" : "sqlite";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let db: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let users: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let characters: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let purchases: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let ownedItems: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export let redeemedKeys: any;

let pgClient: import("postgres").Sql | null = null;

async function initSqlite() {
  const Database = (await import("better-sqlite3")).default;
  const { drizzle: drizzleSqlite } = await import("drizzle-orm/better-sqlite3");
  const sqliteSchema = await import("./schema.sqlite.js");

  const dbPath = process.env.SQLITE_PATH || path.join(__dirname, "../../realmfall.db");
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  db = drizzleSqlite(sqlite, { schema: sqliteSchema });
  users = sqliteSchema.users;
  characters = sqliteSchema.characters;
  purchases = sqliteSchema.purchases;
  ownedItems = sqliteSchema.ownedItems;
  redeemedKeys = sqliteSchema.redeemedKeys;

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      gem_balance INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS characters (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      slot_index INTEGER NOT NULL,
      name TEXT NOT NULL,
      class TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 1,
      xp INTEGER NOT NULL DEFAULT 0,
      gold INTEGER NOT NULL DEFAULT 0,
      pos_x INTEGER NOT NULL DEFAULT 0,
      pos_z INTEGER NOT NULL DEFAULT 0,
      UNIQUE(user_id, slot_index)
    );
  `);
  for (const sql of [
    `ALTER TABLE users ADD COLUMN login_streak INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN last_login_date TEXT`,
    `ALTER TABLE users ADD COLUMN streak_claimed_date TEXT`,
    `ALTER TABLE users ADD COLUMN battle_pass_xp INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN battle_pass_premium INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN battle_pass_claimed TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE characters ADD COLUMN total_kills INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE characters ADD COLUMN mob_kills TEXT NOT NULL DEFAULT '{}'`,
    `ALTER TABLE characters ADD COLUMN inventory TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE characters ADD COLUMN quest_progress TEXT NOT NULL DEFAULT '{}'`,
    `ALTER TABLE characters ADD COLUMN achievements TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE characters ADD COLUMN equipped_cosmetics TEXT NOT NULL DEFAULT '{}'`,
  ]) {
    try { sqlite.exec(sql); } catch { /* exists */ }
  }
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      provider TEXT NOT NULL,
      external_id TEXT NOT NULL UNIQUE,
      product_id TEXT NOT NULL,
      gem_amount INTEGER NOT NULL DEFAULT 0,
      usd_cents INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS owned_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'shop',
      acquired_at INTEGER NOT NULL,
      UNIQUE(user_id, item_id)
    );
    CREATE TABLE IF NOT EXISTS redeemed_keys (
      key_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      product_id TEXT NOT NULL,
      redeemed_at INTEGER NOT NULL
    );
  `);
  console.log(`Database ready (sqlite): ${dbPath}`);
}

async function initPostgres() {
  const postgres = (await import("postgres")).default;
  const { drizzle: drizzlePg } = await import("drizzle-orm/postgres-js");
  const pgSchema = await import("./schema.pg.js");

  pgClient = postgres(databaseUrl!, {
    ssl: databaseUrl!.includes("localhost") ? false : "require",
    max: 10,
  });

  db = drizzlePg(pgClient, { schema: pgSchema });
  users = pgSchema.users;
  characters = pgSchema.characters;
  purchases = pgSchema.purchases;
  ownedItems = pgSchema.ownedItems;
  redeemedKeys = pgSchema.redeemedKeys;

  await pgClient.unsafe(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      gem_balance INTEGER NOT NULL DEFAULT 0,
      login_streak INTEGER NOT NULL DEFAULT 0,
      last_login_date TEXT,
      streak_claimed_date TEXT,
      battle_pass_xp INTEGER NOT NULL DEFAULT 0,
      battle_pass_premium BOOLEAN NOT NULL DEFAULT false,
      battle_pass_claimed TEXT NOT NULL DEFAULT '[]',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS characters (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      slot_index INTEGER NOT NULL,
      name TEXT NOT NULL,
      class TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 1,
      xp INTEGER NOT NULL DEFAULT 0,
      gold INTEGER NOT NULL DEFAULT 0,
      total_kills INTEGER NOT NULL DEFAULT 0,
      mob_kills TEXT NOT NULL DEFAULT '{}',
      inventory TEXT NOT NULL DEFAULT '[]',
      quest_progress TEXT NOT NULL DEFAULT '{}',
      achievements TEXT NOT NULL DEFAULT '[]',
      equipped_cosmetics TEXT NOT NULL DEFAULT '{}',
      pos_x INTEGER NOT NULL DEFAULT 0,
      pos_z INTEGER NOT NULL DEFAULT 0
    );
    CREATE UNIQUE INDEX IF NOT EXISTS user_slot_idx ON characters (user_id, slot_index);
    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      provider TEXT NOT NULL,
      external_id TEXT NOT NULL UNIQUE,
      product_id TEXT NOT NULL,
      gem_amount INTEGER NOT NULL DEFAULT 0,
      usd_cents INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS owned_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'shop',
      acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, item_id)
    );
    CREATE TABLE IF NOT EXISTS redeemed_keys (
      key_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      product_id TEXT NOT NULL,
      redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const host = databaseUrl!.split("@")[1]?.split("/")[0] ?? "supabase";
  console.log(`Database ready (postgres): ${host}`);
}

export async function initDb() {
  if (databaseUrl) {
    await initPostgres();
  } else {
    await initSqlite();
  }
}

export async function closeDb() {
  if (pgClient) {
    await pgClient.end();
    pgClient = null;
  }
}
