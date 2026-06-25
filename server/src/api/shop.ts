import { Router } from "express";
import { and, eq } from "drizzle-orm";
import crypto from "crypto";
import {
  SHOP_CATALOG,
  GEM_PACKS,
  GEM_PACK_BY_ID,
  BATTLE_PASS_PRODUCT_ID,
  BATTLE_PASS_USD_CENTS,
  BATTLE_PASS_TIERS,
  BATTLE_PASS_SEASON,
  bpXpProgress,
  gumroadUrl,
  BATTLE_PASS_GUMROAD_SLUG,
} from "@realmfall/shared";
import { db, users, ownedItems, characters, redeemedKeys } from "../db/init.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { debitGems, getGemBalance } from "../services/currency.js";
import { fulfillGemPurchase } from "../services/payments.js";
import { createPayPalOrder, capturePayPalOrder, isPayPalConfigured, getPayPalClientId } from "../services/paypal.js";

const router = Router();

const LICENSE_KEY_MAP: Record<string, string> = {
  "REALM-STARTER-100": "gem_starter",
  "REALM-STANDARD-550": "gem_standard",
  "REALM-PREMIUM-1200": "gem_premium",
  "REALM-BATTLEPASS-S1": BATTLE_PASS_PRODUCT_ID,
};

router.get("/catalog", requireAuth, async (req: AuthedRequest, res) => {
  const userRows = await db.select().from(users).where(eq(users.id, req.user!.userId)).limit(1);
  const user = userRows[0];
  if (!user) return res.status(404).json({ error: "Not found" });

  const owned = await db.select().from(ownedItems).where(eq(ownedItems.userId, user.id));
  const claimed: number[] = JSON.parse(user.battlePassClaimed || "[]");

  return res.json({
    catalog: SHOP_CATALOG,
    gemPacks: GEM_PACKS.map((p) => ({ ...p, gumroadUrl: gumroadUrl(p.gumroadSlug, user.email) })),
    battlePass: {
      season: BATTLE_PASS_SEASON,
      tiers: BATTLE_PASS_TIERS,
      xp: user.battlePassXp,
      premium: user.battlePassPremium,
      claimed,
      progress: bpXpProgress(user.battlePassXp),
      gumroadUrl: gumroadUrl(BATTLE_PASS_GUMROAD_SLUG, user.email),
      usdCents: BATTLE_PASS_USD_CENTS,
    },
    gemBalance: user.gemBalance,
    ownedItemIds: owned.map((o: { itemId: string }) => o.itemId),
    paypalClientId: getPayPalClientId(),
    paypalEnabled: isPayPalConfigured(),
    email: user.email,
  });
});

router.get("/inventory", requireAuth, async (req: AuthedRequest, res) => {
  const owned = await db.select().from(ownedItems).where(eq(ownedItems.userId, req.user!.userId));
  return res.json({ items: owned.map((o: { itemId: string }) => o.itemId) });
});

router.post("/purchase", requireAuth, async (req: AuthedRequest, res) => {
  const { itemId } = req.body as { itemId?: string };
  const item = SHOP_CATALOG.find((i) => i.id === itemId);
  if (!item) return res.status(400).json({ error: "Invalid item" });

  const existing = await db
    .select()
    .from(ownedItems)
    .where(and(eq(ownedItems.userId, req.user!.userId), eq(ownedItems.itemId, itemId!)))
    .limit(1);
  if (existing.length) return res.status(409).json({ error: "Already owned" });

  try {
    const balance = await debitGems(req.user!.userId, item.gemPrice);
    await db.insert(ownedItems).values({
      id: crypto.randomUUID(),
      userId: req.user!.userId,
      itemId: item.id,
      source: "shop",
      acquiredAt: new Date(),
    });
    return res.json({ ok: true, gemBalance: balance, itemId: item.id });
  } catch (e) {
    return res.status(400).json({ error: e instanceof Error ? e.message : "Purchase failed" });
  }
});

router.post("/equip", requireAuth, async (req: AuthedRequest, res) => {
  const { characterId, itemId, slot } = req.body as { characterId?: string; itemId?: string; slot?: string };
  if (!characterId || !itemId || !slot) return res.status(400).json({ error: "Missing fields" });

  const owned = await db
    .select()
    .from(ownedItems)
    .where(and(eq(ownedItems.userId, req.user!.userId), eq(ownedItems.itemId, itemId)))
    .limit(1);
  if (!owned.length) return res.status(403).json({ error: "Not owned" });

  const charRows = await db
    .select()
    .from(characters)
    .where(and(eq(characters.id, characterId), eq(characters.userId, req.user!.userId)))
    .limit(1);
  const char = charRows[0];
  if (!char) return res.status(404).json({ error: "Character not found" });

  const equipped = JSON.parse(char.equippedCosmetics || "{}") as Record<string, string>;
  equipped[slot] = itemId;
  await db.update(characters).set({ equippedCosmetics: JSON.stringify(equipped) }).where(eq(characters.id, characterId));

  return res.json({ ok: true, equipped });
});

router.post("/paypal/create-order", requireAuth, async (req: AuthedRequest, res) => {
  const { productId } = req.body as { productId?: string };
  if (!productId) return res.status(400).json({ error: "Missing productId" });
  if (!isPayPalConfigured()) return res.status(503).json({ error: "PayPal not configured" });

  let usdCents = 0;
  if (productId === BATTLE_PASS_PRODUCT_ID) usdCents = BATTLE_PASS_USD_CENTS;
  else usdCents = GEM_PACK_BY_ID[productId]?.usdCents ?? 0;
  if (!usdCents) return res.status(400).json({ error: "Unknown product" });

  try {
    const orderId = await createPayPalOrder(req.user!.userId, productId, usdCents);
    return res.json({ orderId });
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : "PayPal error" });
  }
});

router.post("/paypal/capture-order", requireAuth, async (req: AuthedRequest, res) => {
  const { orderId } = req.body as { orderId?: string };
  if (!orderId) return res.status(400).json({ error: "Missing orderId" });

  try {
    const { captureId, customId } = await capturePayPalOrder(orderId);
    const [, productId] = (customId || "").split(":");
    if (!productId) return res.status(400).json({ error: "Invalid order" });

    const result = await fulfillGemPurchase(req.user!.userId, "paypal", captureId, productId);
    const gemBalance = await getGemBalance(req.user!.userId);
    return res.json({ ...result, gemBalance });
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : "Capture failed" });
  }
});

router.post("/redeem-key", requireAuth, async (req: AuthedRequest, res) => {
  const { key } = req.body as { key?: string };
  if (!key?.trim()) return res.status(400).json({ error: "Key required" });

  const productId = LICENSE_KEY_MAP[key.trim().toUpperCase()];
  if (!productId) return res.status(400).json({ error: "Invalid key" });

  const keyHash = crypto.createHash("sha256").update(key.trim().toUpperCase()).digest("hex");
  const used = await db.select().from(redeemedKeys).where(eq(redeemedKeys.keyHash, keyHash)).limit(1);
  if (used.length) return res.status(409).json({ error: "Key already redeemed" });

  await db.insert(redeemedKeys).values({
    keyHash,
    userId: req.user!.userId,
    productId,
    redeemedAt: new Date(),
  });

  const result = await fulfillGemPurchase(req.user!.userId, "gumroad", `key_${keyHash}`, productId);
  const gemBalance = await getGemBalance(req.user!.userId);
  return res.json({ ...result, gemBalance });
});

router.post("/battlepass/claim", requireAuth, async (req: AuthedRequest, res) => {
  const { tier } = req.body as { tier?: number };
  if (!tier) return res.status(400).json({ error: "Missing tier" });

  const userRows = await db.select().from(users).where(eq(users.id, req.user!.userId)).limit(1);
  const user = userRows[0];
  if (!user) return res.status(404).json({ error: "Not found" });

  const progress = bpXpProgress(user.battlePassXp);
  if (tier > progress.tier) return res.status(400).json({ error: "Tier not unlocked" });

  const claimed: number[] = JSON.parse(user.battlePassClaimed || "[]");
  if (claimed.includes(tier)) return res.status(409).json({ error: "Already claimed" });

  const tierDef = BATTLE_PASS_TIERS.find((t) => t.tier === tier);
  if (!tierDef) return res.status(400).json({ error: "Invalid tier" });

  let gems = user.gemBalance;
  let goldBonus = 0;

  if (tierDef.freeReward?.type === "gold") goldBonus += tierDef.freeReward.amount;
  if (user.battlePassPremium && tierDef.premiumReward) {
    if (tierDef.premiumReward.type === "gems") {
      gems += tierDef.premiumReward.amount;
    } else {
      goldBonus += tierDef.premiumReward.amount;
    }
  }

  claimed.push(tier);
  await db.update(users).set({ gemBalance: gems, battlePassClaimed: JSON.stringify(claimed) }).where(eq(users.id, user.id));

  if (goldBonus > 0) {
    const chars = await db.select().from(characters).where(eq(characters.userId, user.id));
    for (const c of chars) {
      await db.update(characters).set({ gold: c.gold + goldBonus }).where(eq(characters.id, c.id));
    }
  }

  return res.json({ ok: true, gemBalance: gems, goldBonus, claimed });
});

export default router;
