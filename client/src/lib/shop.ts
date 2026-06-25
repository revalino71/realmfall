const API_URL = import.meta.env.VITE_API_URL || "http://localhost:2567";

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export interface ShopCatalogResponse {
  catalog: { id: string; name: string; type: string; gemPrice: number; description: string; color?: string }[];
  gemPacks: { id: string; name: string; gems: number; usdCents: number; gumroadUrl: string }[];
  battlePass: {
    season: number;
    xp: number;
    premium: boolean;
    claimed: number[];
    progress: { tier: number; current: number; needed: number; pct: number };
    gumroadUrl: string;
    usdCents: number;
  };
  gemBalance: number;
  ownedItemIds: string[];
  paypalClientId: string | null;
  paypalEnabled: boolean;
  email: string;
}

export async function fetchShopCatalog(token: string) {
  const res = await fetch(`${API_URL}/api/shop/catalog`, { headers: authHeaders(token) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed");
  return data as ShopCatalogResponse;
}

export async function purchaseShopItem(token: string, itemId: string) {
  const res = await fetch(`${API_URL}/api/shop/purchase`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ itemId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Purchase failed");
  return data as { gemBalance: number };
}

export async function equipCosmetic(token: string, characterId: string, itemId: string, slot: string) {
  const res = await fetch(`${API_URL}/api/shop/equip`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ characterId, itemId, slot }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Equip failed");
  return data;
}

export async function createPayPalOrder(token: string, productId: string) {
  const res = await fetch(`${API_URL}/api/shop/paypal/create-order`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ productId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "PayPal error");
  return data.orderId as string;
}

export async function capturePayPalOrder(token: string, orderId: string) {
  const res = await fetch(`${API_URL}/api/shop/paypal/capture-order`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ orderId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Capture failed");
  return data as { gemBalance: number; gems: number };
}

export async function redeemLicenseKey(token: string, key: string) {
  const res = await fetch(`${API_URL}/api/shop/redeem-key`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ key }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Redeem failed");
  return data as { gemBalance: number };
}

export async function claimBattlePassTier(token: string, tier: number) {
  const res = await fetch(`${API_URL}/api/shop/battlepass/claim`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ tier }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Claim failed");
  return data;
}
