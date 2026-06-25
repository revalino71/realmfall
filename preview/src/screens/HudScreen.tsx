import { tokens } from "../theme/realmfall-tokens";
import { Panel, ProgressBar, Viewport } from "../components/ui";

export function HudScreen() {
  return (
    <Viewport>
      <div style={{ position: "absolute", inset: 0, padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ width: 200 }}>
            <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>Ashwalker · Lv 7</div>
            <ProgressBar label="HP" value={72} max={100} color={tokens.class.warrior} />
            <ProgressBar label="XP" value={92} max={100} color={tokens.accent.gold} />
          </div>
          <div style={{ textAlign: "right", fontSize: 13 }}>
            <div style={{ color: tokens.accent.gold, fontWeight: 600, marginBottom: 6 }}>Kill Streak x5 · 1.5x XP</div>
            <div>Gems: 340 · Gold: 1,240</div>
            <div style={{ color: tokens.text.muted, marginTop: 4 }}>Battle Pass · 12d 4h · Tier 14/30</div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 16, left: 16, right: 16 }}>
          <Panel style={{ padding: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Daily Quests</div>
            <div style={{ fontSize: 12, color: tokens.text.secondary, lineHeight: 1.8 }}>
              Kill 10 wolves — 7/10<br />
              Deal 500 damage — 420/500<br />
              Play 15 minutes — 12/15 min
            </div>
          </Panel>
        </div>
      </div>
    </Viewport>
  );
}
