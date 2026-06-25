import { tokens } from "../theme/realmfall-tokens";
import { Grid2, ProgressBar, StatBox, Sub, Viewport } from "../components/ui";

export function CombatScreen() {
  return (
    <Grid2>
      <Viewport>
        <span style={{ position: "absolute", top: "38%", left: "42%", color: tokens.text.primary, fontFamily: "monospace" }}>-142</span>
        <span style={{ position: "absolute", top: "32%", left: "52%", color: tokens.class.warrior, fontWeight: 700, fontFamily: "monospace" }}>CRIT -284</span>
        <div style={{ position: "absolute", bottom: 16, left: 16, right: 16 }}>
          <div style={{ fontSize: 13, marginBottom: 6 }}>Ice Wolf · Lv 5</div>
          <ProgressBar label="Mob HP" value={35} max={100} color={tokens.world.ice} />
        </div>
      </Viewport>
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <StatBox label="Combo" value="x5" color={tokens.accent.gold} />
          <StatBox label="XP Mult" value="1.5x" color={tokens.rarity.uncommon} />
        </div>
        <StatBox label="Target" value="Ice Wolf" />
        <Sub>Frostbound mobs in The Shattered Vale. Space to attack, Tab to cycle targets.</Sub>
      </div>
    </Grid2>
  );
}
