import { tokens } from "../theme/realmfall-tokens";
import { Btn, Grid2, Grid3, Heading, Panel, RarityBadge } from "../components/ui";

const PACKS = [
  { name: "Starter", gems: 100, price: "$0.99" },
  { name: "Standard", gems: 550, price: "$4.99" },
  { name: "Premium", gems: 1200, price: "$9.99" },
];

const COSMETICS = [
  { name: "Shadow Assassin Skin", gems: 800, rarity: "epic" as const },
  { name: "Flame Greatsword", gems: 400, rarity: "rare" as const },
  { name: "Dire Wolf Mount", gems: 1200, rarity: "epic" as const },
  { name: "Victory Emote", gems: 200, rarity: "uncommon" as const },
];

export function ShopScreen() {
  return (
    <div>
      <Heading>Gem Shop</Heading>
      <Grid3>
        {PACKS.map((p) => (
          <Panel key={p.name}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontWeight: 600 }}>{p.name}</span>
              <span style={{ color: tokens.accent.gold }}>{p.gems} Gems</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>{p.price}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Btn primary>PayPal</Btn>
              <Btn>Buy on Gumroad</Btn>
            </div>
          </Panel>
        ))}
      </Grid3>
      <Heading>Cosmetics · Gems only</Heading>
      <Grid2>
        {COSMETICS.map((item) => (
          <Panel key={item.name}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <RarityBadge rarity={item.rarity} />
                <div style={{ fontWeight: 600, marginTop: 8 }}>{item.name}</div>
              </div>
              <Btn>{item.gems} Gems</Btn>
            </div>
          </Panel>
        ))}
      </Grid2>
    </div>
  );
}
