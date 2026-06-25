import { eq } from "drizzle-orm";
import {
  GEM_PACK_BY_ID,
  BATTLE_PASS_PRODUCT_ID,
  type GemPack,
} from "@realmfall/shared";
import { db, purchases, users } from "../db/init.js";
import { creditGems } from "./currency.js";

export async function fulfillGemPurchase(
  userId: string,
  provider: "paypal" | "gumroad" | "dev",
  externalId: string,
  productId: string
): Promise<{ gems: number; alreadyProcessed: boolean }> {
  const existing = await db.select().from(purchases).where(eq(purchases.externalId, externalId)).limit(1);
  if (existing.length) return { gems: existing[0].gemAmount, alreadyProcessed: true };

  let gems = 0;
  let usdCents = 0;

  if (productId === BATTLE_PASS_PRODUCT_ID) {
    await db.update(users).set({ battlePassPremium: true }).where(eq(users.id, userId));
    usdCents = 499;
  } else {
    const pack = GEM_PACK_BY_ID[productId] as GemPack | undefined;
    if (!pack) throw new Error("Unknown product");
    gems = pack.gems;
    usdCents = pack.usdCents;
    await creditGems(userId, gems);
  }

  await db.insert(purchases).values({
    id: crypto.randomUUID(),
    userId,
    provider,
    externalId,
    productId,
    gemAmount: gems,
    usdCents,
    createdAt: new Date(),
  });

  return { gems, alreadyProcessed: false };
}

export async function findUserByEmail(email: string) {
  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return rows[0] ?? null;
}
