import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

/** Outskirts pine crows — wing flaps, distinct from frostmere ravens. */
const PERCHES: { x: number; y: number; z: number }[] = [
  { x: -12, y: 3.2, z: 62 },
  { x: -8.5, y: 2.8, z: 66.5 },
  { x: -15.2, y: 3.5, z: 68 },
];

export function outskirtsCrowProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const p of PERCHES) {
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    if (d < best) best = d;
  }
  return best;
}

export interface OutskirtsCrowFlapRefs {
  crows: {
    body: Mesh;
    wingL: Mesh;
    wingR: Mesh;
    perch: { x: number; y: number; z: number };
    phase: number;
    nextFlapAt: number;
    flappingUntil: number;
  }[];
}

/** Pine-perch crows that shuffle and flap in the north wind. */
export function createOutskirtsCrowFlap(scene: Scene): OutskirtsCrowFlapRefs {
  const mat = new StandardMaterial("outskirtsCrowMat", scene);
  mat.diffuseColor = Color3.FromHexString("#1e2228");
  mat.emissiveColor = Color3.FromHexString("#2a3038").scale(0.2);

  const crows: OutskirtsCrowFlapRefs["crows"] = [];

  PERCHES.forEach((p, i) => {
    const body = MeshBuilder.CreateSphere(`outskirtsCrowBody_${i}`, {
      diameter: 0.28, segments: 5,
    }, scene);
    body.scaling.set(1.3, 0.7, 0.95);
    body.position.set(p.x, p.y, p.z);
    body.material = mat;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`outskirtsCrowHead_${i}`, {
      diameter: 0.14, segments: 4,
    }, scene);
    head.position.set(p.x + 0.14, p.y + 0.05, p.z);
    head.material = mat;
    head.isPickable = false;

    const wingL = MeshBuilder.CreateBox(`outskirtsCrowWingL_${i}`, {
      width: 0.35, height: 0.04, depth: 0.18,
    }, scene);
    wingL.position.set(p.x - 0.05, p.y + 0.05, p.z + 0.18);
    wingL.material = mat;
    wingL.isPickable = false;

    const wingR = MeshBuilder.CreateBox(`outskirtsCrowWingR_${i}`, {
      width: 0.35, height: 0.04, depth: 0.18,
    }, scene);
    wingR.position.set(p.x - 0.05, p.y + 0.05, p.z - 0.18);
    wingR.material = mat;
    wingR.isPickable = false;

    crows.push({
      body,
      wingL,
      wingR,
      perch: { ...p },
      phase: Math.random() * Math.PI * 2,
      nextFlapAt: performance.now() + 4000 + Math.random() * 6000 + i * 1500,
      flappingUntil: 0,
    });
  });

  return { crows };
}

/** Returns true when a nearby wing flap just started (for SFX). */
export function updateOutskirtsCrowFlap(
  refs: OutskirtsCrowFlapRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const c of refs.crows) {
    const dist = Math.hypot(c.perch.x - playerX, c.perch.z - playerZ);
    const near = dist < 40;
    c.body.setEnabled(near);
    c.wingL.setEnabled(near);
    c.wingR.setEnabled(near);
    if (!near) continue;

    if (now >= c.nextFlapAt) {
      c.flappingUntil = now + 550;
      c.nextFlapAt = now + 8000 + Math.random() * 14000;
      if (dist < 18) cue = true;
    }

    if (now < c.flappingUntil) {
      const u = 1 - (c.flappingUntil - now) / 550;
      const flap = Math.sin(u * Math.PI * 6) * 0.7 * (1 - u);
      c.wingL.rotation.z = flap;
      c.wingR.rotation.z = -flap;
      c.wingL.position.y = c.perch.y + 0.05 + Math.abs(flap) * 0.1;
      c.wingR.position.y = c.perch.y + 0.05 + Math.abs(flap) * 0.1;
      c.body.position.y = c.perch.y + Math.abs(flap) * 0.08;
    } else {
      const bob = Math.sin(t * 0.002 + c.phase) * 0.02;
      c.body.position.y = c.perch.y + bob;
      c.body.rotation.y = c.phase * 0.2 + Math.sin(t * 0.0007 + c.phase) * 0.25;
      c.wingL.rotation.z = Math.sin(t * 0.001 + c.phase) * 0.08;
      c.wingR.rotation.z = -Math.sin(t * 0.001 + c.phase) * 0.08;
      c.wingL.position.y = c.perch.y + 0.05 + bob;
      c.wingR.position.y = c.perch.y + 0.05 + bob;
    }
  }

  return cue;
}
