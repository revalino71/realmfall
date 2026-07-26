import {
  Scene, MeshBuilder, StandardMaterial, Color3, TransformNode,
} from "@babylonjs/core";
import { matMetal } from "./materials.js";

const ROPE_MIDS: { x: number; z: number }[] = [
  { x: 0, z: 4 },
  { x: -1.5, z: 42 },
  { x: 1.5, z: 42 },
  { x: 17, z: 59 },
  { x: -25.6, z: 68.6 },
];

export interface RopeSwayRefs {
  ropes: {
    pivot: TransformNode;
    phase: number;
    amp: number;
    nextSnapAt: number;
    snapUntil: number;
  }[];
}

/** Distance to nearest guy-line / flag rope. */
export function ropeProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const m of ROPE_MIDS) {
    const d = Math.hypot(playerX - m.x, playerZ - m.z);
    if (d < best) best = d;
  }
  // Hub banner poles
  best = Math.min(best, Math.hypot(playerX + 6, playerZ - 4), Math.hypot(playerX - 6, playerZ - 4));
  return best;
}

/** Hanging ropes / guy-lines that sway in the wind. */
export function createRopeSway(scene: Scene): RopeSwayRefs {
  const ropeMat = new StandardMaterial("ropeMat", scene);
  ropeMat.diffuseColor = Color3.FromHexString("#5a4a38");
  ropeMat.emissiveColor = Color3.FromHexString("#3a3028").scale(0.08);
  ropeMat.specularColor = Color3.FromHexString("#8a7050").scale(0.15);

  // [ax, ay, az, bx, by, bz]
  const spans: [number, number, number, number, number, number][] = [
    // Between hub banner poles
    [-5.6, 4.0, 4, 5.6, 4.0, 4],
    // Arch guy-lines
    [-3, 4.6, 42, 0, 5.2, 42],
    [3, 4.6, 42, 0, 5.2, 42],
    // Frostmere ruin to post
    [20, 2.0, 60, 14.2, 2.2, 58],
    // Watchtower stub
    [-26, 2.6, 68, -25.2, 1.8, 69.2],
  ];

  const ropes: RopeSwayRefs["ropes"] = [];
  spans.forEach((s, i) => {
    const [ax, ay, az, bx, by, bz] = s;
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2 - 0.15; // slight sag
    const mz = (az + bz) / 2;
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.hypot(dx, dy, dz);

    const pivot = new TransformNode(`ropePivot_${i}`, scene);
    pivot.position.set(mx, my, mz);
    pivot.rotation.z = Math.atan2(dx, dy) * 0.15;
    pivot.rotation.x = Math.atan2(dz, Math.hypot(dx, dy)) * 0.2;
    pivot.rotation.y = Math.atan2(dx, dz);

    const rope = MeshBuilder.CreateCylinder(`rope_${i}`, {
      height: len,
      diameter: 0.04,
      tessellation: 5,
    }, scene);
    rope.parent = pivot;
    rope.material = ropeMat;
    rope.isPickable = false;

    const knot = MeshBuilder.CreateSphere(`ropeKnot_${i}`, { diameter: 0.1, segments: 5 }, scene);
    knot.parent = pivot;
    knot.position.y = -0.1;
    knot.material = matMetal(scene, `ropeKnotMat_${i}`, "#6a5838", 0.15);
    knot.isPickable = false;

    ropes.push({
      pivot,
      phase: Math.random() * Math.PI * 2,
      amp: 0.04 + Math.random() * 0.04,
      nextSnapAt: performance.now() + 4000 + Math.random() * 10000 + i * 1500,
      snapUntil: 0,
    });
  });

  return { ropes };
}

/** Returns true when a nearby rope just snapped taut. */
export function updateRopeSway(
  refs: RopeSwayRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let snapped = false;
  const now = performance.now();

  for (const r of refs.ropes) {
    const dist = Math.hypot(r.pivot.position.x - playerX, r.pivot.position.z - playerZ);
    if (dist < 50 && now >= r.nextSnapAt) {
      r.snapUntil = now + 280;
      r.nextSnapAt = now + (gust > 1.2 ? 5000 : 9000) + Math.random() * 14000;
      if (dist < 18) snapped = true;
    }

    const sway = Math.sin(t * 0.0014 + r.phase) * r.amp * gust;
    const sway2 = Math.cos(t * 0.0011 + r.phase * 1.3) * r.amp * 0.6 * gust;
    let snapZ = 0;
    let snapX = 0;
    if (now < r.snapUntil) {
      const u = 1 - (r.snapUntil - now) / 280;
      const jerk = Math.sin(u * Math.PI * 5) * 0.14 * (1 - u);
      snapZ = jerk;
      snapX = jerk * 0.55;
    }
    r.pivot.rotation.z = sway + snapZ;
    r.pivot.rotation.x = sway2 + snapX;
  }

  return snapped;
}
