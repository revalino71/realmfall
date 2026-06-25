import { theme, WORLD_SIZE } from "@realmfall/shared";

interface MinimapEntity {
  id: string;
  x: number;
  z: number;
  color: string;
  size?: number;
}

interface Props {
  playerX: number;
  playerZ: number;
  entities: MinimapEntity[];
  playerCount?: number;
}

const HALF = WORLD_SIZE / 2;
const SIZE = 120;

function toMap(x: number, z: number) {
  const px = ((x + HALF) / WORLD_SIZE) * SIZE;
  const py = ((z + HALF) / WORLD_SIZE) * SIZE;
  return { px: Math.max(2, Math.min(SIZE - 2, px)), py: Math.max(2, Math.min(SIZE - 2, py)) };
}

export function Minimap({ playerX, playerZ, entities, playerCount = 1 }: Props) {
  const player = toMap(playerX, playerZ);

  return (
    <div style={{
      position: "absolute", bottom: 12, right: 12, width: SIZE, height: SIZE,
      background: "rgba(18,18,26,0.85)", border: `1px solid ${theme.border.gold}`,
      overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.15, background: `radial-gradient(circle at 50% 50%, ${theme.world.rift} 0%, transparent 40%)` }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 8, height: 8, margin: -4, background: theme.accent.goldDim, borderRadius: 1, transform: "translate(-50%,-50%)" }} title="Hub" />
      {entities.map((e) => {
        const p = toMap(e.x, e.z);
        return (
          <div key={e.id} style={{
            position: "absolute", left: p.px, top: p.py, width: e.size || 5, height: e.size || 5,
            margin: -((e.size || 5) / 2), borderRadius: "50%", background: e.color,
            boxShadow: `0 0 4px ${e.color}`,
          }} />
        );
      })}
      <div style={{
        position: "absolute", left: player.px, top: player.py, width: 7, height: 7, margin: -3.5,
        borderRadius: "50%", background: theme.accent.gold, border: "1px solid #fff",
        boxShadow: `0 0 6px ${theme.accent.gold}`,
      }} />
      <div style={{ position: "absolute", bottom: 2, left: 0, right: 0, textAlign: "center", fontSize: 9, color: theme.text.muted }}>
        {playerCount > 1 ? `${playerCount} online` : "Minimap"}
      </div>
    </div>
  );
}
