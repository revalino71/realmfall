import { Router } from "express";
import {
  GEM_PACKS,
  BATTLE_PASS_PRODUCT_ID,
} from "@realmfall/shared";
import { fulfillGemPurchase, findUserByEmail } from "../services/payments.js";

const router = Router();

const GUMROAD_PRODUCT_MAP: Record<string, string> = {
  ...Object.fromEntries(GEM_PACKS.map((p) => [p.gumroadSlug, p.id])),
  "battle-pass-s1": BATTLE_PASS_PRODUCT_ID,
};

router.post("/gumroad", async (req, res) => {
  const sellerId = process.env.GUMROAD_SELLER_ID;
  if (sellerId && req.body.seller_id && req.body.seller_id !== sellerId) {
    return res.status(403).json({ error: "Invalid seller" });
  }

  const email = (req.body.email as string)?.toLowerCase();
  const saleId = req.body.sale_id as string;
  const permalink = (req.body.permalink as string) || (req.body.product_permalink as string) || "";

  if (!email || !saleId) return res.status(400).json({ error: "Missing fields" });

  const slug = permalink.split("/").pop() || "";
  const productId = GUMROAD_PRODUCT_MAP[slug];
  if (!productId) return res.status(400).json({ error: "Unknown product" });

  const user = await findUserByEmail(email);
  if (!user) {
    console.warn(`Gumroad purchase for unknown email: ${email}`);
    return res.status(404).json({ error: "No account for email" });
  }

  try {
    await fulfillGemPurchase(user.id, "gumroad", saleId, productId);
    return res.json({ ok: true });
  } catch (e) {
    console.error("Gumroad fulfillment error:", e);
    return res.status(500).json({ error: "Fulfillment failed" });
  }
});

export default router;
