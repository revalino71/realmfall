import { sqliteTable, text, integer, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  gemBalance: integer("gem_balance").notNull().default(0),
  loginStreak: integer("login_streak").notNull().default(0),
  lastLoginDate: text("last_login_date"),
  streakClaimedDate: text("streak_claimed_date"),
  battlePassXp: integer("battle_pass_xp").notNull().default(0),
  battlePassPremium: integer("battle_pass_premium", { mode: "boolean" }).notNull().default(false),
  battlePassClaimed: text("battle_pass_claimed").notNull().default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const characters = sqliteTable(
  "characters",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    slotIndex: integer("slot_index").notNull(),
    name: text("name").notNull(),
    class: text("class").notNull(),
    level: integer("level").notNull().default(1),
    xp: integer("xp").notNull().default(0),
    gold: integer("gold").notNull().default(0),
    totalKills: integer("total_kills").notNull().default(0),
    mobKills: text("mob_kills").notNull().default("{}"),
    inventory: text("inventory").notNull().default("[]"),
    questProgress: text("quest_progress").notNull().default("{}"),
    achievements: text("achievements").notNull().default("[]"),
    equippedCosmetics: text("equipped_cosmetics").notNull().default("{}"),
    posX: integer("pos_x").notNull().default(0),
    posZ: integer("pos_z").notNull().default(0),
  },
  (t) => [uniqueIndex("user_slot_idx").on(t.userId, t.slotIndex)]
);

export const purchases = sqliteTable("purchases", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  provider: text("provider").notNull(),
  externalId: text("external_id").notNull().unique(),
  productId: text("product_id").notNull(),
  gemAmount: integer("gem_amount").notNull().default(0),
  usdCents: integer("usd_cents").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const ownedItems = sqliteTable(
  "owned_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    itemId: text("item_id").notNull(),
    source: text("source").notNull().default("shop"),
    acquiredAt: integer("acquired_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [uniqueIndex("user_item_idx").on(t.userId, t.itemId)]
);

export const redeemedKeys = sqliteTable("redeemed_keys", {
  keyHash: text("key_hash").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  productId: text("product_id").notNull(),
  redeemedAt: integer("redeemed_at", { mode: "timestamp" }).notNull(),
});
