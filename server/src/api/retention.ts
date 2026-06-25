import { Router } from "express";
import { eq } from "drizzle-orm";
import {
  streakRewardForDay,
  yesterdayDateStr,
  todayDateStr,
} from "@realmfall/shared";
import { db, users, characters } from "../db/init.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

const router = Router();

function processLoginStreak(user: typeof users.$inferSelect) {
  const today = todayDateStr();
  if (user.lastLoginDate === today) {
    return { streak: user.loginStreak, changed: false };
  }
  let streak = user.loginStreak || 0;
  if (user.lastLoginDate === yesterdayDateStr()) {
    streak = Math.min(7, streak + 1);
  } else {
    streak = 1;
  }
  return { streak, changed: true, today };
}

router.get("/status", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await db.select().from(users).where(eq(users.id, req.user!.userId)).limit(1);
  const user = rows[0];
  if (!user) return res.status(404).json({ error: "User not found" });

  const today = todayDateStr();
  const { streak, changed } = processLoginStreak(user);

  if (changed) {
    await db
      .update(users)
      .set({ loginStreak: streak, lastLoginDate: today })
      .where(eq(users.id, user.id));
  }

  const canClaim = user.streakClaimedDate !== today;
  const reward = streakRewardForDay(streak);

  return res.json({
    streakDay: streak,
    canClaim,
    reward,
    gemBalance: user.gemBalance,
  });
});

router.post("/claim-streak", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await db.select().from(users).where(eq(users.id, req.user!.userId)).limit(1);
  let user = rows[0];
  if (!user) return res.status(404).json({ error: "User not found" });

  const today = todayDateStr();
  const { streak, changed } = processLoginStreak(user);
  if (changed) {
    await db.update(users).set({ loginStreak: streak, lastLoginDate: today }).where(eq(users.id, user.id));
    user = { ...user, loginStreak: streak, lastLoginDate: today };
  }

  if (user.streakClaimedDate === today) {
    return res.status(409).json({ error: "Already claimed today" });
  }

  const reward = streakRewardForDay(streak);
  const gems = reward.gems ?? 0;

  await db
    .update(users)
    .set({
      streakClaimedDate: today,
      gemBalance: user.gemBalance + gems,
    })
    .where(eq(users.id, user.id));

  const userChars = await db.select().from(characters).where(eq(characters.userId, user.id));
  for (const c of userChars) {
    await db.update(characters).set({ gold: c.gold + reward.gold }).where(eq(characters.id, c.id));
  }

  return res.json({
    streakDay: streak,
    reward,
    gemBalance: user.gemBalance + gems,
  });
});

export default router;
