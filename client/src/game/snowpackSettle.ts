import { Scene, Mesh, Vector3 } from "@babylonjs/core";

export interface SnowpackSettleRefs {
  drifts: { mesh: Mesh; baseScale: Vector3; nextAt: number; settleUntil: number }[];
}

/** Soft settle pulses on banked snow drifts. */
export function createSnowpackSettle(scene: Scene): SnowpackSettleRefs {
  const drifts: SnowpackSettleRefs["drifts"] = [];
  for (const m of scene.meshes) {
    if (!m.name.startsWith("snowDrift_") || m.name.includes("Tip")) continue;
    drifts.push({
      mesh: m as Mesh,
      baseScale: m.scaling.clone(),
      nextAt: performance.now() + 4000 + Math.random() * 12000,
      settleUntil: 0,
    });
  }
  return { drifts };
}

/** Distance to nearest major snowpack berm. */
export function snowpackProximity(refs: SnowpackSettleRefs, playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const d of refs.drifts) {
    const p = d.mesh.position;
    const dist = Math.hypot(p.x - playerX, p.z - playerZ);
    if (dist < best) best = dist;
  }
  return best;
}

/** Returns true when a nearby drift just settled (for thud SFX). */
export function updateSnowpackSettle(
  refs: SnowpackSettleRefs,
  playerX: number,
  playerZ: number,
): boolean {
  let thud = false;
  const now = performance.now();
  for (const d of refs.drifts) {
    const dist = Math.hypot(d.mesh.position.x - playerX, d.mesh.position.z - playerZ);
    if (dist > 60) {
      d.mesh.scaling.copyFrom(d.baseScale);
      continue;
    }
    if (now >= d.nextAt) {
      d.settleUntil = now + 380;
      d.nextAt = now + 8000 + Math.random() * 16000;
      if (dist < 14) thud = true;
    }
    if (now < d.settleUntil) {
      const u = 1 - (d.settleUntil - now) / 380;
      const squash = Math.sin(u * Math.PI) * 0.08;
      d.mesh.scaling.x = d.baseScale.x * (1 + squash * 0.3);
      d.mesh.scaling.y = d.baseScale.y * (1 - squash);
      d.mesh.scaling.z = d.baseScale.z * (1 + squash * 0.2);
    } else {
      d.mesh.scaling.copyFrom(d.baseScale);
    }
  }
  return thud;
}
