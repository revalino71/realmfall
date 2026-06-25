import { useState } from "react";
import { tokens } from "./theme/realmfall-tokens";
import {
  BrandScreen,
  LoginScreen,
  CharacterSelectScreen,
  CharacterScreen,
  HudScreen,
  CombatScreen,
  ShopScreen,
  BattlePassScreen,
  DailyScreen,
  SessionScreen,
  LootScreen,
} from "./screens";

const SCREENS = [
  { id: "brand", label: "Brand", Component: BrandScreen },
  { id: "login", label: "Login", Component: LoginScreen },
  { id: "select", label: "Char Select", Component: CharacterSelectScreen },
  { id: "character", label: "Create Char", Component: CharacterScreen },
  { id: "hud", label: "HUD", Component: HudScreen },
  { id: "combat", label: "Combat", Component: CombatScreen },
  { id: "shop", label: "Shop", Component: ShopScreen },
  { id: "battlepass", label: "Battle Pass", Component: BattlePassScreen },
  { id: "daily", label: "Daily Rewards", Component: DailyScreen },
  { id: "session", label: "Session Summary", Component: SessionScreen },
  { id: "loot", label: "Loot Drop", Component: LootScreen },
] as const;

type ScreenId = (typeof SCREENS)[number]["id"];

export default function App() {
  const [active, setActive] = useState<ScreenId>("brand");
  const current = SCREENS.find((s) => s.id === active)!;
  const ActiveComponent = current.Component;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{
        width: 220,
        background: tokens.bg.panel,
        borderRight: `1px solid ${tokens.border.gold}`,
        padding: "24px 16px",
        flexShrink: 0,
      }}>
        <div style={{ fontFamily: tokens.font.display, fontSize: 22, color: tokens.accent.gold, letterSpacing: 2, marginBottom: 4 }}>
          Realmfall
        </div>
        <div style={{ fontSize: 11, color: tokens.text.muted, marginBottom: 24, letterSpacing: 1 }}>
          VISUAL DASHBOARD
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {SCREENS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              style={{
                textAlign: "left",
                padding: "10px 12px",
                background: active === s.id ? tokens.bg.elevated : "transparent",
                border: active === s.id ? `1px solid ${tokens.border.gold}` : "1px solid transparent",
                color: active === s.id ? tokens.accent.gold : tokens.text.secondary,
                fontSize: 13,
                fontWeight: active === s.id ? 600 : 400,
              }}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, padding: 32, overflow: "auto" }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: tokens.font.display, fontSize: 24, color: tokens.text.primary }}>
            {current.label}
          </h1>
          <p style={{ color: tokens.text.muted, fontSize: 13, marginTop: 4 }}>
            Icy Shattered Vale · 5 classes · synced with live game UI
          </p>
        </div>
        <ActiveComponent />
      </main>
    </div>
  );
}
