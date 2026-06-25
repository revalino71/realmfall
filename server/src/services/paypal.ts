const PAYPAL_API = process.env.PAYPAL_API_URL || "https://api-m.sandbox.paypal.com";

async function paypalToken(): Promise<string> {
  const id = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("PayPal not configured");

  const auth = Buffer.from(`${id}:${secret}`).toString("base64");
  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok) throw new Error(data.error_description || "PayPal auth failed");
  return data.access_token!;
}

export function isPayPalConfigured(): boolean {
  return !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

export async function createPayPalOrder(userId: string, productId: string, usdCents: number) {
  const token = await paypalToken();
  const res = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [{
        amount: { currency_code: "USD", value: (usdCents / 100).toFixed(2) },
        custom_id: `${userId}:${productId}`,
      }],
    }),
  });
  const data = (await res.json()) as { id?: string; message?: string };
  if (!res.ok) throw new Error(data.message || "Create order failed");
  return data.id!;
}

export async function capturePayPalOrder(orderId: string) {
  const token = await paypalToken();
  const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  const data = (await res.json()) as {
    status?: string;
    purchase_units?: { payments?: { captures?: { id: string; custom_id?: string }[] } }[];
    message?: string;
  };
  if (!res.ok) throw new Error(data.message || "Capture failed");
  const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
  if (!capture) throw new Error("No capture data");
  return { captureId: capture.id, customId: capture.custom_id || "" };
}

export function getPayPalClientId(): string | null {
  return process.env.PAYPAL_CLIENT_ID || null;
}
