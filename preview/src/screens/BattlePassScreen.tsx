import { tokens } from "../theme/realmfall-tokens";
import { Btn, Heading, Panel, ProgressBar, Sub } from "../components/ui";

const TIERS = [
  { tier: 1, free: "50 Gold", premium: "Emote" },
  { tier: 5, free: "100 Gold", premium: "Weapon Skin" },
  { tier: 10, free: "25 Gems", premium: "Mount Recolor" },
  { tier: 20, free: "50 Gems", premium: "Exclusive Skin" },
  { tier: 30, free: "50 Gems", premium: "200 Gems" },
];

export function BattlePassScreen() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div>
          <Heading>Season 1 · Shattered Crown</Heading>
          <Sub>Tier 14 / 30 · 12 days 4 hours remaining</Sub>
        </div>
        <Btn primary>Unlock Premium · $4.99</Btn>
      </div>
      <ProgressBar label="Battle Pass XP" value={47} max={100} color={tokens.rarity.epic} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginTop: 20 }}>
        {TIERS.map((t) => (
          <Panel key={t.tier} style={{ padding: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Tier {t.tier}</div>
            <div style={{ fontSize: 12, color: tokens.text.secondary, lineHeight: 1.6 }}>
              Free: {t.free}<br />Premium: {t.premium}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
