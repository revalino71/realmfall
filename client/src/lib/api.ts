const API_URL = import.meta.env.VITE_API_URL || "http://localhost:2567";

export function shouldDevSkipAuth(): boolean {
  if (import.meta.env.VITE_DEV_SKIP_AUTH === "false") return false;
  if (import.meta.env.VITE_DEV_SKIP_AUTH === "true") return true;
  if (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes("localhost")) {
    return false;
  }
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
}

export interface User {
  id: string;
  email: string;
  gemBalance: number;
}

export interface CharacterSlot {
  id: string;
  slotIndex: number;
  name: string;
  characterClass: string;
  level: number;
  xp: number;
  gold?: number;
}

export interface RetentionStatus {
  streakDay: number;
  canClaim: boolean;
  reward: { day: number; gold: number; gems?: number };
  gemBalance: number;
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(8000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Poll until server responds (Render free tier cold start ~30–60s). */
export async function waitForServer(maxMs = 90_000, onRetry?: (attempt: number) => void): Promise<boolean> {
  const start = Date.now();
  let attempt = 0;
  while (Date.now() - start < maxMs) {
    if (await checkServerHealth()) return true;
    attempt += 1;
    onRetry?.(attempt);
    await new Promise((r) => setTimeout(r, 3000));
  }
  return false;
}

export function getApiUrl(): string {
  return API_URL;
}

export function isProductionClient(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

export async function devLogin() {
  const res = await fetch(`${API_URL}/api/auth/dev-login`, { method: "POST" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Dev login failed");
  return data as { token: string; user: User; dev: true };
}

export async function register(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Register failed");
  return data as { token: string; user: User };
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data as { token: string; user: User };
}

export async function fetchCharacters(token: string) {
  const res = await fetch(`${API_URL}/api/characters`, { headers: authHeaders(token) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to load characters");
  return data.slots as (CharacterSlot | null)[];
}

export async function createCharacter(
  token: string,
  slotIndex: number,
  name: string,
  characterClass: string
) {
  const res = await fetch(`${API_URL}/api/characters`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ slotIndex, name, characterClass }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Create failed");
  return data as CharacterSlot;
}

export async function deleteCharacter(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/characters/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Delete failed");
  }
}

export async function fetchRetentionStatus(token: string) {
  const res = await fetch(`${API_URL}/api/retention/status`, { headers: authHeaders(token) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed");
  return data as RetentionStatus;
}

export async function claimDailyStreak(token: string) {
  const res = await fetch(`${API_URL}/api/retention/claim-streak`, {
    method: "POST",
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Claim failed");
  return data as RetentionStatus & { reward: RetentionStatus["reward"] };
}
