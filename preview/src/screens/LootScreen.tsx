import { tokens } from "../theme/realmfall-tokens";
import { Grid2, Heading, Panel, RarityBadge } from "../components/ui";
import type { Rarity } from "../theme/realmfall-tokens";

const ITEMS: { rarity: Rarity; example: string; note: string }[] = [
  { rarity: "common", example: "Rusty Dagger", note: "Standard drop" },
  { rarity: "uncommon", example: "Iron Blade", note: "Slight green tint" },
  { rarity: "rare", example: "Frost Staff", note: "Glow + sound on drop" },
  { rarity: "epic", example: "Shadow Assassin Skin", note: "Glow + sound + screen shake" },
];

export function LootScreen() {
  return (
    <div>
      <Heading>Loot Rarity Tiers</Heading>
      <Grid2>
        {ITEMS.map((item) => (
          <Panel key={item.rarity}>
            <RarityBadge rarity={item.rarity} />
            <div style={{ fontWeight: 600, marginTop: 10, marginBottom: 4 }}>{item.example}</div>
            <div style={{ fontSize: 13, color: tokens.text.secondary }}>{item.note}</div>
          </Panel>
        ))}
      </Grid2>
    </div>
  );
}
