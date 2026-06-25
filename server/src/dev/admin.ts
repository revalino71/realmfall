import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users, characters } from "../db/init.js";

export const DEV_ADMIN_ID = "00000000-0000-4000-8000-000000000001";
export const DEV_ADMIN_EMAIL = "admin@realmfall.local";
const DEV_ADMIN_CHAR_ID = "00000000-0000-4000-8000-000000000002";

export function isDevSkipAuth(): boolean {
  if (process.env.DEV_SKIP_AUTH === "false") return false;
  if (process.env.DEV_SKIP_AUTH === "true") return true;
  return process.env.NODE_ENV !== "production" && !process.env.DATABASE_URL?.trim();
}

export async function ensureDevAdmin() {
  const rows = await db.select().from(users).where(eq(users.id, DEV_ADMIN_ID)).limit(1);
  const passwordHash = await bcrypt.hash("dev", 10);

  if (!rows.length) {
    await db.insert(users).values({
      id: DEV_ADMIN_ID,
      email: DEV_ADMIN_EMAIL,
      passwordHash,
      gemBalance: 999_999,
      battlePassPremium: true,
      battlePassXp: 10_000,
      createdAt: new Date(),
    });
  } else {
    await db
      .update(users)
      .set({
        email: DEV_ADMIN_EMAIL,
        gemBalance: 999_999,
        battlePassPremium: true,
        battlePassXp: 10_000,
      })
      .where(eq(users.id, DEV_ADMIN_ID));
  }

  const charRows = await db.select().from(characters).where(eq(characters.userId, DEV_ADMIN_ID)).limit(1);
  if (!charRows.length) {
    await db.insert(characters).values({
      id: DEV_ADMIN_CHAR_ID,
      userId: DEV_ADMIN_ID,
      slotIndex: 0,
      name: "Admin",
      class: "warrior",
      level: 20,
      xp: 0,
      gold: 99_999,
      posX: 0,
      posZ: 0,
      equippedCosmetics: JSON.stringify({
        skin: "",
        nameplate: "gold_nameplate",
        weapon_skin: "flame_greatsword",
        mount: "dire_wolf_mount",
        emote: "victory_emote",
      }),
    });
  }
}

export async function getDevAdminUser() {
  await ensureDevAdmin();
  const rows = await db.select().from(users).where(eq(users.id, DEV_ADMIN_ID)).limit(1);
  return rows[0]!;
}
