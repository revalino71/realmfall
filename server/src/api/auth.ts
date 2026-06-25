import { Router } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users } from "../db/init.js";
import { signToken } from "../lib/jwt.js";
import { getDevAdminUser, isDevSkipAuth } from "../dev/admin.js";

const router = Router();

router.post("/dev-login", async (_req, res) => {
  if (!isDevSkipAuth()) {
    return res.status(404).json({ error: "Not available" });
  }
  const user = await getDevAdminUser();
  const token = signToken({ userId: user.id, email: user.email });
  return res.json({
    token,
    user: { id: user.id, email: user.email, gemBalance: user.gemBalance },
    dev: true,
  });
});

router.post("/register", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.includes("@") || !password || password.length < 6) {
    return res.status(400).json({ error: "Valid email and password (6+ chars) required" });
  }
  const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (existing.length) return res.status(409).json({ error: "Email already registered" });

  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  await db.insert(users).values({
    id,
    email: email.toLowerCase(),
    passwordHash,
    gemBalance: 0,
    createdAt: new Date(),
  });

  const token = signToken({ userId: id, email: email.toLowerCase() });
  return res.json({ token, user: { id, email: email.toLowerCase(), gemBalance: 0 } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = signToken({ userId: user.id, email: user.email });
  return res.json({ token, user: { id: user.id, email: user.email, gemBalance: user.gemBalance } });
});

export default router;
