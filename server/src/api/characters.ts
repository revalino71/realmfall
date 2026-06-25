import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { MAX_CHARACTER_SLOTS, CLASS_LIST, type CharacterClass } from "@realmfall/shared";
import { db, characters } from "../db/init.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

const router = Router();
const VALID_CLASSES = new Set(CLASS_LIST.map((c) => c.id));

router.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await db.select().from(characters).where(eq(characters.userId, req.user!.userId));
  const slots: (typeof rows[0] | null)[] = Array(MAX_CHARACTER_SLOTS).fill(null);
  for (const row of rows) {
    if (row.slotIndex >= 0 && row.slotIndex < MAX_CHARACTER_SLOTS) {
      slots[row.slotIndex] = row;
    }
  }
  return res.json({
    slots: slots.map((c) =>
      c
        ? { id: c.id, slotIndex: c.slotIndex, name: c.name, characterClass: c.class, level: c.level, xp: c.xp, gold: c.gold }
        : null
    ),
  });
});

router.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const { slotIndex, name, characterClass } = req.body as {
    slotIndex?: number;
    name?: string;
    characterClass?: CharacterClass;
  };
  if (slotIndex === undefined || slotIndex < 0 || slotIndex >= MAX_CHARACTER_SLOTS) {
    return res.status(400).json({ error: "Invalid slot" });
  }
  if (!name?.trim() || name.length > 20) return res.status(400).json({ error: "Name required (max 20)" });
  if (!characterClass || !VALID_CLASSES.has(characterClass)) {
    return res.status(400).json({ error: "Invalid class" });
  }

  const existing = await db
    .select()
    .from(characters)
    .where(and(eq(characters.userId, req.user!.userId), eq(characters.slotIndex, slotIndex)))
    .limit(1);
  if (existing.length) return res.status(409).json({ error: "Slot occupied" });

  const id = crypto.randomUUID();
  await db.insert(characters).values({
    id,
    userId: req.user!.userId,
    slotIndex,
    name: name.trim(),
    class: characterClass,
    level: 1,
    xp: 0,
    gold: 0,
    posX: 0,
    posZ: 0,
  });

  return res.json({ id, slotIndex, name: name.trim(), characterClass, level: 1, xp: 0, gold: 0 });
});

router.delete("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await db
    .select()
    .from(characters)
    .where(and(eq(characters.id, req.params.id), eq(characters.userId, req.user!.userId)))
    .limit(1);
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  await db.delete(characters).where(eq(characters.id, req.params.id));
  return res.json({ ok: true });
});

export default router;
