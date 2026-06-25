import { eq } from "drizzle-orm";
import { db, users } from "../db/init.js";

export async function getGemBalance(userId: string): Promise<number> {
  const rows = await db.select({ gemBalance: users.gemBalance }).from(users).where(eq(users.id, userId)).limit(1);
  return rows[0]?.gemBalance ?? 0;
}

export async function creditGems(userId: string, amount: number): Promise<number> {
  if (amount <= 0) throw new Error("Invalid amount");
  const balance = await getGemBalance(userId);
  await db.update(users).set({ gemBalance: balance + amount }).where(eq(users.id, userId));
  return balance + amount;
}

export async function debitGems(userId: string, amount: number): Promise<number> {
  if (amount <= 0) throw new Error("Invalid amount");
  const balance = await getGemBalance(userId);
  if (balance < amount) throw new Error("Insufficient gems");
  await db.update(users).set({ gemBalance: balance - amount }).where(eq(users.id, userId));
  return balance - amount;
}
