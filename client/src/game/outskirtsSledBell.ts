import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Small harness bells on outskirts sleds. */
const BELLS: { x: number; z: number }[] = [
  { x: 0.6, z: 50.5 },
  { x: -28.5, z: 54.2 },
  { x: -2.0, z: 58.5 },
];

export function outskirtsSledBellProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const b of BELLS) {
    const d = Math.hypot(playerX - b.x, playerZ - b.z);
    if (d < best) best = d;
  }
  return best;
}

export interface OutskirtsSledBellRefs {
  bells: {
    pivot: TransformNode;
    bell: Mesh;
    phase: number;
    nextJingleAt: number;
    jingleUntil: number;
  }[];
}

/** Tiny brass sled bells that jingle in the north wind. */
export function createOutskirtsSledBell(scene: Scene): OutskirtsSledBellRefs {
  const brass = new StandardMaterial("outskirtsSledBellBrassMat", scene);
  brass.diffuseColor = Color3.FromHexString("#9a7a38");
  brass.emissiveColor = Color3.FromHexString("#c4a050").scale(0.2);
  brass.specularColor = Color3.FromHexString("#ffd080").scale(0.5);
  brass.specularPower = 48;

  const leather = new StandardMaterial("outskirtsSledBellLeatherMat", scene);
  leather.diffuseColor = Color3.FromHexString("#4a3020");
  leather.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const bells: OutskirtsSledBellRefs["bells"] = [];

  BELLS.forEach((spot, i) => {
    const pivot = new TransformNode(`outskirtsSledBellPivot_${i}`, scene);
    pivot.position = new Vector3(spot.x, 0.85, spot.z);

    const strap = MeshBuilder.CreateBox(`outskirtsSledBellStrap_${i}`, {
      width: 0.25, height: 0.04, depth: 0.06,
    }, scene);
    strap.parent = pivot;
    strap.material = leather;
    strap.isPickable = false;

    const bell = MeshBuilder.CreateSphere(`outskirtsSledBell_${i}`, {
      diameter: 0.14, segments: 6,
    }, scene);
    bell.position.y = -0.12;
    bell.parent = pivot;
    bell.material = brass;
    bell.isPickable = false;

    const slit = MeshBuilder.CreateBox(`outskirtsSledBellSlit_${i}`, {
      width: 0.02, height: 0.06, depth: 0.08,
    }, scene);
    slit.position.y = -0.14;
    slit.parent = pivot;
    slit.material = leather;
    slit.isPickable = false;

    bells.push({
      pivot,
      bell,
      phase: Math.random() * Math.PI * 2,
      nextJingleAt: performance.now() + 3000 + Math.random() * 5000 + i * 1200,
      jingleUntil: 0,
    });
  });

  return { bells };
}

/** Returns true when a nearby jingle just started (for SFX). */
export function updateOutskirtsSledBell(
  refs: OutskirtsSledBellRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const b of refs.bells) {
    const dist = Math.hypot(b.pivot.position.x - playerX, b.pivot.position.z - playerZ);
    const near = dist < 40;
    b.pivot.setEnabled(near);
    if (!near) continue;

    if (now >= b.nextJingleAt) {
      b.jingleUntil = now + 650;
      b.nextJingleAt = now + (gust > 1.25 ? 4000 : 8000) + Math.random() * 10000;
      if (dist < 14) cue = true;
    }

    if (now < b.jingleUntil) {
      const u = 1 - (b.jingleUntil - now) / 650;
      b.pivot.rotation.z = Math.sin(u * Math.PI * 6) * 0.35 * (1 - u);
      b.pivot.rotation.x = Math.sin(u * Math.PI * 5) * 0.2 * (1 - u);
      b.bell.scaling.setAll(1 + Math.sin(u * Math.PI) * 0.08);
    } else {
      const idle = Math.sin(t * 0.0025 + b.phase) * 0.08 * gust;
      b.pivot.rotation.z = idle;
      b.pivot.rotation.x = Math.cos(t * 0.002 + b.phase) * 0.05;
      b.bell.scaling.setAll(1);
    }
  }

  return cue;
}
