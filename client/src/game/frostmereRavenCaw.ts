import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

/** Frostmere ruin ravens — distinct from general perch flock. */
const PERCHES: { x: number; y: number; z: number }[] = [
  { x: 19.5, y: 2.5, z: 58.5 },
  { x: 22.8, y: 2.1, z: 62.2 },
  { x: 16.5, y: 1.9, z: 61.0 },
];

export function frostmereRavenProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const p of PERCHES) {
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    if (d < best) best = d;
  }
  return best;
}

export interface FrostmereRavenCawRefs {
  ravens: {
    body: Mesh;
    head: Mesh;
    perch: { x: number; y: number; z: number };
    phase: number;
    nextCawAt: number;
    cawingUntil: number;
  }[];
}

/** Frostmere ravens that stretch and caw over the ruins. */
export function createFrostmereRavenCaw(scene: Scene): FrostmereRavenCawRefs {
  const mat = new StandardMaterial("frostmereRavenMat", scene);
  mat.diffuseColor = Color3.FromHexString("#1a1e24");
  mat.emissiveColor = Color3.FromHexString("#2a3038").scale(0.22);

  const ravens: FrostmereRavenCawRefs["ravens"] = [];

  PERCHES.forEach((p, i) => {
    const body = MeshBuilder.CreateSphere(`frostmereRavenBody_${i}`, {
      diameter: 0.26, segments: 5,
    }, scene);
    body.scaling.set(1.4, 0.7, 0.95);
    body.position.set(p.x, p.y, p.z);
    body.material = mat;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`frostmereRavenHead_${i}`, {
      diameter: 0.14, segments: 4,
    }, scene);
    head.position.set(p.x + 0.14, p.y + 0.06, p.z);
    head.material = mat;
    head.isPickable = false;

    const beak = MeshBuilder.CreateCylinder(`frostmereRavenBeak_${i}`, {
      height: 0.1, diameterTop: 0.01, diameterBottom: 0.04, tessellation: 4,
    }, scene);
    beak.rotation.z = Math.PI / 2;
    beak.position.set(p.x + 0.22, p.y + 0.05, p.z);
    beak.material = mat;
    beak.isPickable = false;

    ravens.push({
      body,
      head,
      perch: { ...p },
      phase: Math.random() * Math.PI * 2,
      nextCawAt: performance.now() + 4000 + Math.random() * 6000 + i * 1800,
      cawingUntil: 0,
    });
  });

  return { ravens };
}

/** Returns true when a nearby caw just started (for SFX). */
export function updateFrostmereRavenCaw(
  refs: FrostmereRavenCawRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const r of refs.ravens) {
    const dist = Math.hypot(r.perch.x - playerX, r.perch.z - playerZ);
    const near = dist < 40;
    r.body.setEnabled(near);
    r.head.setEnabled(near);
    if (!near) continue;

    if (now >= r.nextCawAt) {
      r.cawingUntil = now + 700;
      r.nextCawAt = now + 9000 + Math.random() * 16000;
      if (dist < 18) cue = true;
    }

    if (now < r.cawingUntil) {
      const u = 1 - (r.cawingUntil - now) / 700;
      // Stretch neck up and open beak pose
      r.head.position.y = r.perch.y + 0.06 + Math.sin(u * Math.PI) * 0.12;
      r.head.rotation.x = -Math.sin(u * Math.PI) * 0.45;
      r.body.rotation.x = -Math.sin(u * Math.PI) * 0.15;
      r.body.scaling.set(1.4, 0.7 + Math.sin(u * Math.PI) * 0.1, 0.95);
    } else {
      const bob = Math.sin(t * 0.002 + r.phase) * 0.02;
      r.head.position.y = r.perch.y + 0.06 + bob;
      r.head.rotation.x = Math.sin(t * 0.0015 + r.phase) * 0.1;
      r.body.rotation.x = 0;
      r.body.rotation.y = r.phase * 0.2 + Math.sin(t * 0.0008 + r.phase) * 0.2;
      r.body.scaling.set(1.4, 0.7, 0.95);
      r.body.position.y = r.perch.y + bob * 0.5;
    }
  }

  return cue;
}
