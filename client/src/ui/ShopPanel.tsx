import { useCallback, useEffect, useState } from "react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { theme, BATTLE_PASS_PRODUCT_ID } from "@realmfall/shared";
import {
  fetchShopCatalog,
  purchaseShopItem,
  equipCosmetic,
  createPayPalOrder,
  capturePayPalOrder,
  redeemLicenseKey,
  claimBattlePassTier,
  type ShopCatalogResponse,
} from "../lib/shop";

interface Props {
  token: string;
  characterId: string;
  onClose: () => void;
  onEquipped?: (skinId: string) => void;
  onCosmeticChange?: () => void;
}

export function ShopPanel({ token, characterId, onClose, onEquipped, onCosmeticChange }: Props) {
  const [catalog, setCatalog] = useState<ShopCatalogResponse | null>(null);
  const [tab, setTab] = useState<"gems" | "cosmetics" | "pass">("cosmetics");
  const [error, setError] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setCatalog(await fetchShopCatalog(token));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void reload(); }, [reload]);

  const panel: React.CSSProperties = {
    position: "absolute", inset: 0, background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
  };
  const box: React.CSSProperties = {
    background: theme.bg.panel, border: `1px solid ${theme.border.gold}`,
    width: "min(520px, 94vw)", maxHeight: "85vh", overflow: "auto", padding: 20,
  };

  const buyItem = async (itemId: string) => {
    try {
      await purchaseShopItem(token, itemId);
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const equip = async (itemId: string, slot: string) => {
    try {
      await equipCosmetic(token, characterId, itemId, slot);
      onEquipped?.(slot === "skin" ? itemId : "");
      onCosmeticChange?.();
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const redeem = async () => {
    if (!licenseKey.trim()) return;
    try {
      await redeemLicenseKey(token, licenseKey.trim());
      setLicenseKey("");
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const PayPalBlock = ({ productId }: { productId: string }) => {
    if (!catalog?.paypalEnabled || !catalog.paypalClientId) {
      return <p style={{ fontSize: 11, color: theme.text.muted }}>PayPal not configured — use Gumroad or redeem a key</p>;
    }
    return (
      <PayPalScriptProvider options={{ clientId: catalog.paypalClientId, currency: "USD" }}>
        <PayPalButtons
          style={{ layout: "horizontal", height: 32 }}
          createOrder={async () => createPayPalOrder(token, productId)}
          onApprove={async (data) => {
            if (data.orderID) {
              await capturePayPalOrder(token, data.orderID);
              await reload();
            }
          }}
        />
      </PayPalScriptProvider>
    );
  };

  return (
    <div style={panel}>
      <div style={box}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, margin: 0 }}>Realmfall Shop</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: theme.text.muted, cursor: "pointer", fontSize: 18 }}>×</button>
        </div>
        <p style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 12 }}>
          {catalog ? `${catalog.gemBalance} Gems` : "..."} · Use the same email as your account for PayPal/Gumroad
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {(["cosmetics", "gems", "pass"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "6px 12px", fontSize: 12, cursor: "pointer",
              background: tab === t ? theme.accent.gold : theme.bg.elevated,
              color: tab === t ? "#0a0a0f" : theme.text.secondary,
              border: `1px solid ${theme.border.default}`,
            }}>
              {t === "cosmetics" ? "Cosmetics" : t === "gems" ? "Gem Packs" : "Battle Pass"}
            </button>
          ))}
        </div>
        {error && <p style={{ color: "#f87171", fontSize: 12, marginBottom: 8 }}>{error}</p>}
        {loading && <p style={{ color: theme.text.muted }}>Loading...</p>}

        {!loading && catalog && tab === "cosmetics" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {catalog.catalog.map((item) => {
              const owned = catalog.ownedItemIds.includes(item.id);
              return (
                <div key={item.id} style={{ padding: 10, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
                  <div style={{ fontWeight: 600, color: item.color || theme.text.primary }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: theme.text.secondary, margin: "4px 0" }}>{item.description}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    {owned ? (
                      <button onClick={() => equip(item.id, item.type === "nameplate" ? "nameplate" : item.type === "weapon_skin" ? "weapon_skin" : item.type)} style={miniBtn}>
                        Equip
                      </button>
                    ) : (
                      <button onClick={() => buyItem(item.id)} style={miniBtnGold}>{item.gemPrice} Gems</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && catalog && tab === "gems" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {catalog.gemPacks.map((pack) => (
              <div key={pack.id} style={{ padding: 10, background: theme.bg.elevated, border: `1px solid ${theme.border.default}` }}>
                <div style={{ fontWeight: 600 }}>{pack.name} — {pack.gems} Gems</div>
                <div style={{ fontSize: 11, color: theme.text.muted, margin: "4px 0" }}>${(pack.usdCents / 100).toFixed(2)}</div>
                <div style={{ marginTop: 6 }}><PayPalBlock productId={pack.id} /></div>
                <a href={pack.gumroadUrl} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: theme.accent.gold, marginTop: 6, display: "inline-block" }}>
                  Buy on Gumroad →
                </a>
              </div>
            ))}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 4 }}>Redeem license key</div>
              <div style={{ display: "flex", gap: 6 }}>
                <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="REALM-..." style={inputStyle} />
                <button onClick={redeem} style={miniBtnGold}>Redeem</button>
              </div>
            </div>
          </div>
        )}

        {!loading && catalog && tab === "pass" && (
          <div>
            <p style={{ fontSize: 13, color: theme.text.primary }}>Season {catalog.battlePass.season} · Tier {catalog.battlePass.progress.tier}/{30}</p>
            <div style={{ height: 6, background: theme.bg.elevated, margin: "8px 0" }}>
              <div style={{ width: `${catalog.battlePass.progress.pct}%`, height: "100%", background: theme.rarity.epic }} />
            </div>
            <p style={{ fontSize: 11, color: theme.text.muted }}>
              {catalog.battlePass.premium ? "Premium unlocked" : "Free track only — unlock premium via Gumroad/PayPal"}
            </p>
            {!catalog.battlePass.premium && (
              <>
                <div style={{ margin: "8px 0" }}><PayPalBlock productId={BATTLE_PASS_PRODUCT_ID} /></div>
                <a href={catalog.battlePass.gumroadUrl} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: theme.accent.gold }}>Buy Battle Pass on Gumroad →</a>
              </>
            )}
            <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Array.from({ length: catalog.battlePass.progress.tier }, (_, i) => i + 1).map((tier) => {
                if (catalog.battlePass.claimed.includes(tier)) return null;
                return (
                  <button key={tier} onClick={async () => { await claimBattlePassTier(token, tier); await reload(); }} style={miniBtn}>
                    Claim T{tier}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const miniBtn: React.CSSProperties = { padding: "4px 10px", fontSize: 11, background: theme.bg.base, border: `1px solid ${theme.border.default}`, color: theme.text.primary, cursor: "pointer" };
const miniBtnGold: React.CSSProperties = { ...miniBtn, background: theme.accent.gold, color: "#0a0a0f", border: "none", fontWeight: 600 };
const inputStyle: React.CSSProperties = { flex: 1, padding: "6px 8px", background: theme.bg.base, border: `1px solid ${theme.border.default}`, color: theme.text.primary, fontSize: 12 };
