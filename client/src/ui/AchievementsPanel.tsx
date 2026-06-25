import { theme, ACHIEVEMENTS } from "@realmfall/shared";

interface Props {
  unlocked: string[];
  onClose: () => void;
}

export function AchievementsPanel({ unlocked, onClose }: Props) {
  const set = new Set(unlocked);

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: 420,
        maxHeight: "80vh",
        overflowY: "auto",
        padding: 20,
        background: "rgba(18,18,26,0.96)",
        border: `1px solid ${theme.border.gold}`,
        zIndex: 50,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontFamily: "Cinzel, serif", color: theme.accent.gold, fontSize: 20, margin: 0 }}>Achievements</h2>
        <button
          onClick={onClose}
          style={{ background: "transparent", border: `1px solid ${theme.border.default}`, color: theme.text.muted, padding: "4px 10px", cursor: "pointer", fontSize: 12 }}
        >
          Close (H)
        </button>
      </div>
      <p style={{ color: theme.text.secondary, fontSize: 12, marginBottom: 16 }}>
        {unlocked.length}/{ACHIEVEMENTS.length} unlocked
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {ACHIEVEMENTS.map((a) => {
          const done = set.has(a.id);
          return (
            <div
              key={a.id}
              style={{
                padding: 12,
                background: done ? theme.bg.elevated : theme.bg.base,
                border: `1px solid ${done ? theme.border.gold : theme.border.default}`,
                opacity: done ? 1 : 0.65,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 600, color: done ? theme.accent.gold : theme.text.primary }}>{a.title}</span>
                <span style={{ fontSize: 11, color: theme.text.muted }}>{done ? "✓" : `+${a.rewardGold}g`}</span>
              </div>
              <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 4 }}>{a.description}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
