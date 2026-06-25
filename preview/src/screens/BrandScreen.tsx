import { tokens } from "../theme/realmfall-tokens";
import { PREVIEW_CLASSES } from "../theme/classes";
import { Heading, Panel, RarityBadge, Sub, Title } from "../components/ui";

export function BrandScreen() {
  return (
    <div>
      <Title>Realmfall</Title>
      <Sub>When the realms collapse, only the fallen rise.</Sub>
      <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Panel>
          <Heading>Launch Biome — The Shattered Vale</Heading>
          <Sub>Icy tundra, frostbound ruins, rift-lit sky. Snow ground, ice crystals, shattered pillars.</Sub>
          <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
            {Object.entries(tokens.world).map(([name, color]) => (
              <div key={name} style={{ textAlign: "center" }}>
                <div style={{ width: 40, height: 40, background: color, border: `1px solid ${tokens.border.default}` }} />
                <div style={{ fontSize: 11, color: tokens.text.muted, marginTop: 4, textTransform: "capitalize" }}>{name}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <Heading>Rarity & Classes</Heading>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            <RarityBadge rarity="common" />
            <RarityBadge rarity="uncommon" />
            <RarityBadge rarity="rare" />
            <RarityBadge rarity="epic" />
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
            {PREVIEW_CLASSES.map((c) => (
              <div key={c.id} style={{ textAlign: "center" }}>
                <div style={{ width: 36, height: 36, background: c.color, border: `1px solid ${tokens.border.default}` }} />
                <div style={{ fontSize: 10, color: tokens.text.muted, marginTop: 4 }}>{c.name}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: 12, border: `1px solid ${tokens.accent.goldDim}`, color: tokens.accent.gold }}>
            Gold accent · #c9a227 · 5 classes · 3 character slots
          </div>
        </Panel>
        <Panel>
          <Heading>Typography</Heading>
          <p style={{ fontFamily: tokens.font.display, fontSize: 22, marginTop: 12, color: tokens.accent.gold }}>Cinzel — Headings</p>
          <p style={{ fontFamily: tokens.font.body, fontSize: 14, marginTop: 8, color: tokens.text.secondary }}>Inter — UI body, stats, chat</p>
          <p style={{ fontFamily: "monospace", fontSize: 14, marginTop: 8, color: tokens.text.muted }}>-142 CRIT</p>
        </Panel>
        <Panel>
          <Heading>UI Style</Heading>
          <Sub>Dark fantasy · icy sky gradients on menus · thin gold borders · flat panels · moody and premium</Sub>
          <Sub>Mobs: Ice Wolves, Frostbound Soldiers · World Boss: Frostbound Behemoth</Sub>
        </Panel>
      </div>
    </div>
  );
}
