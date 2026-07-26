import type { TransformNode } from "@babylonjs/core";

const HUB_FLAGS: { x: number; z: number }[] = [
  { x: -6, z: 4 },
  { x: 6, z: 4 },
];

export function hubFlagProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const f of HUB_FLAGS) {
    const d = Math.hypot(playerX - f.x, playerZ - f.z);
    if (d < best) best = d;
  }
  return best;
}

export interface FlagSnapState {
  nextSnapAt: number;
  snapUntil: number;
  snapAmp: number;
}

/** Attach snap timers to hub banner pivots. */
export function initFlagSnapStates(pivots: TransformNode[]): FlagSnapState[] {
  return pivots.map((_, i) => ({
    nextSnapAt: performance.now() + 4000 + Math.random() * 6000 + i * 1500,
    snapUntil: 0,
    snapAmp: 0,
  }));
}

/** Applies sharp cloth snap gusts; returns true if a snap just started near player. */
export function updateFlagSnapGust(
  pivots: TransformNode[],
  states: FlagSnapState[],
  t: number,
  playerX: number,
  playerZ: number,
  blizzardSurge = false,
): boolean {
  let cue = false;
  const now = performance.now();

  pivots.forEach((pivot, i) => {
    const st = states[i];
    if (!st) return;

    // Base frozen sway (caller may also set rotation — we overwrite with full pose)
    const base = Math.sin(t * 0.0009 + i * 2.1) * 0.055;
    const catchIce = Math.sin(t * 0.00035 + i) > 0.92 ? 0.025 : 0;
    const gust = Math.sin(t * 0.0018 + i * 0.7) * 0.02;
    const bliz = blizzardSurge ? Math.sin(t * 0.004 + i) * 0.06 : 0;

    let snap = 0;
    if (now < st.snapUntil) {
      const u = 1 - (st.snapUntil - now) / 320;
      // Sharp whip then flutter settle
      snap = st.snapAmp * Math.sin(Math.min(1, u) * Math.PI) * (1 - u * 0.35);
      snap += Math.sin(u * 18) * st.snapAmp * 0.15 * (1 - u);
    }

    pivot.rotation.z = base + catchIce + gust + bliz + snap;
    pivot.rotation.x = Math.cos(t * 0.0007 + i) * 0.03 + snap * 0.25;

    const interval = blizzardSurge ? 4500 : 9000;
    if (now >= st.nextSnapAt) {
      st.snapAmp = 0.22 + Math.random() * 0.18 + (blizzardSurge ? 0.1 : 0);
      st.snapUntil = now + 320;
      st.nextSnapAt = now + interval + Math.random() * interval;
      const d = Math.hypot(pivot.position.x - playerX, pivot.position.z - playerZ);
      if (d < 22) cue = true;
    }
  });

  return cue;
}
