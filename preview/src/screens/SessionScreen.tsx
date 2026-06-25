import { tokens } from "../theme/realmfall-tokens";
import { Btn, Grid2, Heading, Panel, StatBox, Sub } from "../components/ui";

export function SessionScreen() {
  return (
    <div style={{ maxWidth: 440, margin: "0 auto", textAlign: "center" }}>
      <Heading>Session Complete</Heading>
      <Sub>The realm remembers your fallen deeds.</Sub>
      <Grid2>
        <StatBox label="XP Earned" value="1,840" color={tokens.rarity.uncommon} />
        <StatBox label="Kills" value="47" />
        <StatBox label="Gold" value="620" color={tokens.accent.gold} />
        <StatBox label="Streak Day" value="5" color={tokens.rarity.rare} />
      </Grid2>
      <Panel style={{ marginTop: 16, marginBottom: 20 }}>
        <Sub>Best kill streak: 12 · Rare drops: 3 · BP XP: +340</Sub>
      </Panel>
      <Btn primary>Return to Realm</Btn>
    </div>
  );
}
