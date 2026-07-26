import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

/** Local copy — avoid circular import with environment.ts. */
function groundY(x: number, z: number): number {
  const distHub = Math.hypot(x, z);
  const hubFlat = distHub < 9 ? 0 : 1;
  const northHill = z > OUTSKIRTS_MIN_Z ? Math.sin(x * 0.04) * 0.35 : 0;
  return (
    hubFlat * (Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.55 + Math.sin(x * 0.15 + z * 0.11) * 0.2)
    + northHill
  );
}

/** Pine cluster centers — match buildForest / pineNeedles. */
export const PINE_CLUSTERS: [number, number, number][] = [
  [22, 18, 10], [-28, 12, 9], [38, -22, 11], [-18, -35, 9],
  [55, 8, 8], [-50, -15, 9], [8, 58, 12], [-25, 68, 10],
  [30, 72, 9], [0, -55, 8],
];

export function pineForestProximity(x: number, z: number): number {
  let best = 0;
  for (const [cx, cz, r] of PINE_CLUSTERS) {
    const d = Math.hypot(x - cx, z - cz);
    const near = d < r ? 1 - d / r : 0;
    if (near > best) best = near;
  }
  if (z > OUTSKIRTS_MIN_Z && z < 80) best = Math.max(best, 0.12);
  return best;
}

interface FallingCone {
  mesh: Mesh;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  alive: boolean;
  groundY: number;
}

export interface PineConeDropRefs {
  pool: FallingCone[];
  nextDropAt: number;
  mat: StandardMaterial;
}

/** Occasional pinecones dropping from treeline canopies. */
export function createPineConeDrop(scene: Scene): PineConeDropRefs {
  const mat = new StandardMaterial("fallingPineConeMat", scene);
  mat.diffuseColor = Color3.FromHexString("#5a4030");
  mat.emissiveColor = Color3.FromHexString("#3a2818").scale(0.15);
  mat.specularColor = Color3.FromHexString("#8a6848").scale(0.2);

  const pool: FallingCone[] = [];
  for (let i = 0; i < 6; i++) {
    const mesh = MeshBuilder.CreateCylinder(`fallingPineCone_${i}`, {
      height: 0.18, diameterTop: 0.04, diameterBottom: 0.1, tessellation: 6,
    }, scene);
    mesh.material = mat;
    mesh.isPickable = false;
    mesh.setEnabled(false);
    pool.push({
      mesh, vx: 0, vy: 0, vz: 0, spin: 0, alive: false, groundY: 0,
    });
  }

  return {
    pool,
    nextDropAt: performance.now() + 4000 + Math.random() * 6000,
    mat,
  };
}

/** Returns true when a cone just landed near the player (for SFX). */
export function updatePineConeDrop(
  refs: PineConeDropRefs,
  playerX: number,
  playerZ: number,
  dtMs: number,
): boolean {
  let landedNear = false;
  const now = performance.now();
  const prox = pineForestProximity(playerX, playerZ);
  const dt = Math.min(0.05, dtMs / 1000);

  // Spawn
  if (prox > 0.2 && now >= refs.nextDropAt) {
    const slot = refs.pool.find((c) => !c.alive);
    if (slot) {
      // Pick a nearby cluster
      let bestCx = playerX;
      let bestCz = playerZ;
      let best = Infinity;
      for (const [cx, cz, r] of PINE_CLUSTERS) {
        const d = Math.hypot(playerX - cx, playerZ - cz);
        if (d < best && d < r + 8) {
          best = d;
          bestCx = cx;
          bestCz = cz;
        }
      }
      const ox = bestCx + (Math.random() - 0.5) * 8;
      const oz = bestCz + (Math.random() - 0.5) * 8;
      const gy = groundY(ox, oz);
      slot.mesh.position.set(ox, gy + 5.5 + Math.random() * 2.5, oz);
      slot.vx = (Math.random() - 0.5) * 0.8;
      slot.vy = -0.4 - Math.random() * 0.5;
      slot.vz = (Math.random() - 0.5) * 0.8;
      slot.spin = (Math.random() - 0.5) * 4;
      slot.groundY = gy + 0.08;
      slot.alive = true;
      slot.mesh.setEnabled(true);
      refs.nextDropAt = now + 5000 + Math.random() * 12000;
    } else {
      refs.nextDropAt = now + 2000;
    }
  } else if (prox <= 0.2 && refs.nextDropAt < now) {
    refs.nextDropAt = now + 4000 + Math.random() * 6000;
  }

  for (const c of refs.pool) {
    if (!c.alive) continue;
    c.vy -= 9.5 * dt;
    c.mesh.position.x += c.vx * dt;
    c.mesh.position.y += c.vy * dt;
    c.mesh.position.z += c.vz * dt;
    c.mesh.rotation.x += c.spin * dt;
    c.mesh.rotation.z += c.spin * 0.6 * dt;

    if (c.mesh.position.y <= c.groundY) {
      c.mesh.position.y = c.groundY;
      const dist = Math.hypot(c.mesh.position.x - playerX, c.mesh.position.z - playerZ);
      if (dist < 18) landedNear = true;
      c.alive = false;
      // Brief settle then hide
      setTimeout(() => {
        if (!c.alive) c.mesh.setEnabled(false);
      }, 900);
    }
  }

  return landedNear;
}
