import { tokens } from "../theme/realmfall-tokens";
import { Heading, Panel, Sub } from "../components/ui";

const DAYS = [
  { day: 1, reward: "50 Gold", claimed: true },
  { day: 2, reward: "100 Gold", claimed: true },
  { day: 3, reward: "1 Potion", claimed: true },
  { day: 4, reward: "150 Gold", claimed: true },
  { day: 5, reward: "25 Gems", claimed: true },
  { day: 6, reward: "200 Gold", claimed: false, next: true },
  { day: 7, reward: "100 Gems", claimed: false },
];

export function DailyScreen() {
  return (
    <div>
      <Heading>Daily Login · Streak Day 5</Heading>
      <Sub>Log in tomorrow to keep your streak. Day 7 rewards 100 Gems.</Sub>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, marginTop: 20 }}>
        {DAYS.map((d) => (
          <Panel key={d.day} style={{
            padding: 12,
            textAlign: "center",
            borderColor: d.claimed ? tokens.accent.goldDim : tokens.border.default,
            opacity: d.claimed ? 1 : d.next ? 1 : 0.6,
          }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Day {d.day}</div>
            <div style={{ fontSize: 12, color: tokens.text.secondary, marginBottom: 8 }}>{d.reward}</div>
            {d.claimed && <span style={{ fontSize: 11, color: tokens.rarity.uncommon }}>CLAIMED</span>}
            {d.next && <span style={{ fontSize: 11, color: tokens.accent.gold }}>TOMORROW</span>}
          </Panel>
        ))}
      </div>
    </div>
  );
}
