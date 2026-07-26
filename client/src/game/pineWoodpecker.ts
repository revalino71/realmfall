import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";
import { PINE_CLUSTERS } from "./pineConeDrop.js";

const PERCHES: { x: number; y: number; z: number }[] = [
  { x: PINE_CLUSTERS[0]![0] + 1.2, y: 3.4, z: PINE_CLUSTERS[0]![1] + 0.5 },
  { x: PINE_CLUSTERS[1]![0] - 0.8, y: 3.8, z: PINE_CLUSTERS[1]![1] + 1.0 },
  { x: PINE_CLUSTERS[2]?.[0] ?? 18, y: 3.2, z: (PINE_CLUSTERS[2]?.[1] ?? 42) - 0.6 },
];

export function pineWoodpeckerProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const p of PERCHES) {
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    if (d < best) best = d;
  }
  return best;
}

export interface PineWoodpeckerRefs {
  birds: {
    body: Mesh;
    head: Mesh;
    perch: { x: number; y: number; z: number };
    phase: number;
    nextTapAt: number;
    tappingUntil: number;
  }[];
}

/** Red-capped woodpeckers tapping pine trunks in the forest clusters. */
export function createPineWoodpecker(scene: Scene): PineWoodpeckerRefs {
  const bodyMat = new StandardMaterial("pineWoodpeckerBodyMat", scene);
  bodyMat.diffuseColor = Color3.FromHexString("#3a4550");
  bodyMat.emissiveColor = Color3.FromHexString("#2a3038").scale(0.12);

  const capMat = new StandardMaterial("pineWoodpeckerCapMat", scene);
  capMat.diffuseColor = Color3.FromHexString("#c03030");
  capMat.emissiveColor = Color3.FromHexString("#801818").scale(0.2);

  const birds: PineWoodpeckerRefs["birds"] = [];

  PERCHES.forEach((p, i) => {
    const body = MeshBuilder.CreateSphere(`pineWoodpeckerBody_${i}`, {
      diameter: 0.18, segments: 5,
    }, scene);
    body.scaling.set(0.9, 1.1, 1.4);
    body.position.set(p.x, p.y, p.z);
    body.material = bodyMat;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`pineWoodpeckerHead_${i}`, {
      diameter: 0.12, segments: 4,
    }, scene);
    head.position.set(p.x + 0.08, p.y + 0.08, p.z + 0.06);
    head.material = bodyMat;
    head.isPickable = false;

    const cap = MeshBuilder.CreateBox(`pineWoodpeckerCap_${i}`, {
      width: 0.06, height: 0.05, depth: 0.1,
    }, scene);
    cap.parent = head;
    cap.position.set(0, 0.06, 0);
    cap.material = capMat;
    cap.isPickable = false;

    const beak = MeshBuilder.CreateCylinder(`pineWoodpeckerBeak_${i}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.035, tessellation: 4,
    }, scene);
    beak.rotation.z = Math.PI / 2;
    beak.position.set(p.x + 0.16, p.y + 0.06, p.z + 0.08);
    beak.material = capMat;
    beak.isPickable = false;

    birds.push({
      body,
      head,
      perch: { ...p },
      phase: Math.random() * Math.PI * 2,
      nextTapAt: performance.now() + 3000 + Math.random() * 5000 + i * 1500,
      tappingUntil: 0,
    });
  });

  return { birds };
}

/** Returns true when a nearby peck burst just started (for SFX). */
export function updatePineWoodpecker(
  refs: PineWoodpeckerRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const b of refs.birds) {
    const dist = Math.hypot(b.perch.x - playerX, b.perch.z - playerZ);
    const near = dist < 40;
    b.body.setEnabled(near);
    b.head.setEnabled(near);
    if (!near) continue;

    if (now >= b.nextTapAt) {
      b.tappingUntil = now + 700;
      b.nextTapAt = now + 6000 + Math.random() * 12000;
      if (dist < 18) cue = true;
    }

    if (now < b.tappingUntil) {
      const u = 1 - (b.tappingUntil - now) / 700;
      const peck = Math.sin(u * Math.PI * 8) * 0.12;
      b.head.position.x = b.perch.x + 0.08 + peck;
      b.head.rotation.x = -Math.abs(peck) * 1.5;
      b.body.rotation.x = peck * 0.4;
    } else {
      const idle = Math.sin(t * 0.0015 + b.phase) * 0.04;
      b.head.position.x = b.perch.x + 0.08 + idle;
      b.head.position.y = b.perch.y + 0.08 + Math.abs(Math.sin(t * 0.002 + b.phase)) * 0.02;
      b.head.rotation.x = idle * 0.5;
      b.body.rotation.x = 0;
      b.body.rotation.y = idle * 0.8;
    }
  }

  return cue;
}
