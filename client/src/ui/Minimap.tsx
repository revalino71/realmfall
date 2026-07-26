import { theme, WORLD_SIZE } from "@realmfall/shared";

interface MinimapEntity {
  id: string;
  x: number;
  z: number;
  color: string;
  size?: number;
  /** Pulse elite/boss dots on the map */
  pulse?: boolean;
}

export interface MinimapLandmark {
  id: string;
  x: number;
  z: number;
  color: string;
  size?: number;
  shape?: "dot" | "square" | "diamond";
}

interface Props {
  playerX: number;
  playerZ: number;
  playerRotation?: number;
  entities: MinimapEntity[];
  landmarks?: MinimapLandmark[];
  playerCount?: number;
  bossActive?: boolean;
  pulseTick?: number;
  questGiverReady?: boolean;
  questObjective?: { x: number; z: number; label?: string } | null;
}

const HALF = WORLD_SIZE / 2;
const SIZE = 120;

export const WORLD_LANDMARKS: MinimapLandmark[] = [
  { id: "hub", x: 0, z: 0, color: theme.accent.goldDim, size: 6, shape: "square" },
  { id: "quest", x: 5, z: 3, color: "#fbbf24", size: 5 },
  { id: "frostmere", x: 21, z: 62, color: "#8a9ab0", size: 6, shape: "diamond" },
  { id: "rift", x: 0, z: -40, color: theme.world.rift, size: 7 },
  { id: "boss", x: 0, z: -70, color: theme.world.rift, size: 7, shape: "square" },
];

function toMap(x: number, z: number) {
  const px = ((x + HALF) / WORLD_SIZE) * SIZE;
  const py = ((z + HALF) / WORLD_SIZE) * SIZE;
  return { px: Math.max(2, Math.min(SIZE - 2, px)), py: Math.max(2, Math.min(SIZE - 2, py)) };
}

function landmarkStyle(l: MinimapLandmark) {
  const s = l.size || 5;
  const base: React.CSSProperties = {
    position: "absolute",
    width: s,
    height: s,
    margin: -(s / 2),
    background: l.color,
    opacity: 0.75,
    boxShadow: `0 0 4px ${l.color}`,
  };
  if (l.shape === "square") {
    return { ...base, borderRadius: 1 };
  }
  if (l.shape === "diamond") {
    return { ...base, borderRadius: 1, transform: "rotate(45deg)" };
  }
  return { ...base, borderRadius: "50%" };
}

export function Minimap({
  playerX, playerZ, playerRotation = 0, entities, landmarks = WORLD_LANDMARKS,
  playerCount = 1, bossActive = false, pulseTick = 0, questGiverReady = false, questObjective = null,
}: Props) {
  const player = toMap(playerX, playerZ);
  const headingDeg = (playerRotation * 180) / Math.PI;
  const bossPulse = bossActive ? 0.65 + Math.sin(pulseTick * 0.008) * 0.35 : 1;
  const questPulse = questGiverReady ? 0.6 + Math.sin(pulseTick * 0.01) * 0.4 : 1;
  const objectivePulse = 0.55 + Math.sin(pulseTick * 0.012) * 0.45;
  const objective = questObjective ? toMap(questObjective.x, questObjective.z) : null;

  return (
    <div style={{
      position: "absolute", bottom: 12, right: 12, width: SIZE, height: SIZE,
      background: "rgba(5,5,10,0.96)", border: `1px solid ${theme.border.gold}`,
      boxShadow: "0 4px 24px rgba(0,0,0,0.6)",
      overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.15, background: `radial-gradient(circle at 50% 50%, ${theme.world.rift} 0%, transparent 40%)` }} />
      <div style={{
        position: "absolute", top: 3, left: "50%", transform: "translateX(-50%)",
        fontSize: 9, fontWeight: 700, color: theme.accent.gold, letterSpacing: 1,
        textShadow: "0 1px 3px #000", pointerEvents: "none",
      }}>N</div>
      <div style={{
        position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)",
        fontSize: 8, color: theme.text.muted, opacity: 0.55, pointerEvents: "none",
      }}>S</div>
      {landmarks.map((l) => {
        const p = toMap(l.x, l.z);
        const isBoss = l.id === "boss";
        const isQuest = l.id === "quest";
        const pulseBoss = isBoss && bossActive;
        const pulseQuest = isQuest && questGiverReady;
        const pulse = pulseBoss ? bossPulse : pulseQuest ? questPulse : 1;
        return (
          <div
            key={l.id}
            title={l.id}
            style={{
              ...landmarkStyle(l),
              left: p.px,
              top: p.py,
              opacity: pulseBoss || pulseQuest ? pulse : 0.75,
              boxShadow: pulseBoss
                ? `0 0 ${8 + bossPulse * 10}px ${theme.world.rift}`
                : pulseQuest
                  ? `0 0 ${6 + questPulse * 8}px #fbbf24`
                  : `0 0 4px ${l.color}`,
              transform: l.shape === "diamond"
                ? `rotate(45deg) scale(${pulseBoss || pulseQuest ? 1 + pulse * 0.2 : 1})`
                : pulseBoss || pulseQuest ? `scale(${1 + pulse * 0.15})` : undefined,
            }}
          />
        );
      })}
      {objective && (
        <div
          title={questObjective?.label ?? "Quest objective"}
          style={{
            position: "absolute",
            left: objective.px,
            top: objective.py,
            width: 8,
            height: 8,
            margin: -4,
            borderRadius: "50%",
            background: theme.world.rift,
            opacity: objectivePulse,
            boxShadow: `0 0 ${6 + objectivePulse * 10}px ${theme.world.rift}`,
            transform: `scale(${1 + objectivePulse * 0.25})`,
            pointerEvents: "none",
          }}
        />
      )}
      {entities.map((e) => {
        const p = toMap(e.x, e.z);
        const s = e.size || 5;
        const shouldPulse = e.pulse || s >= 7;
        const pulse = shouldPulse ? 0.55 + Math.sin(pulseTick * 0.011 + s) * 0.45 : 1;
        const glow = shouldPulse ? 4 + pulse * 10 : 4;
        return (
          <div key={e.id} style={{
            position: "absolute", left: p.px, top: p.py, width: s, height: s,
            margin: -(s / 2), borderRadius: "50%", background: e.color,
            opacity: shouldPulse ? 0.55 + pulse * 0.45 : 0.95,
            boxShadow: `0 0 ${glow}px ${e.color}`,
            transform: shouldPulse ? `scale(${0.85 + pulse * 0.35})` : undefined,
          }} />
        );
      })}
      <div style={{
        position: "absolute", left: player.px, top: player.py, width: 10, height: 10, margin: -5,
        transform: `rotate(${headingDeg}deg)`,
        pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", left: "50%", top: "50%", width: 7, height: 7, margin: -3.5,
          borderRadius: "50%", background: theme.accent.gold, border: "1px solid #fff",
          boxShadow: `0 0 6px ${theme.accent.gold}`,
        }} />
        <div style={{
          position: "absolute", left: "50%", top: -1, width: 0, height: 0, marginLeft: -3,
          borderLeft: "3px solid transparent", borderRight: "3px solid transparent",
          borderBottom: `5px solid ${theme.accent.gold}`,
        }} />
      </div>
      <div style={{ position: "absolute", bottom: 2, left: 0, right: 0, textAlign: "center", fontSize: 9, color: theme.text.muted }}>
        {bossActive ? "⚠ Boss active" : questGiverReady ? "★ Quest ready" : questObjective ? "◎ Objective" : playerCount > 1 ? `${playerCount} online` : "Minimap"}
      </div>
    </div>
  );
}
