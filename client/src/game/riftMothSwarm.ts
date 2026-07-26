import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

/** Void moths drawn to rift energy — distinct from warm fire/window moths. */
const SWARMS: { x: number; y: number; z: number; n: number; r: number }[] = [
  { x: -2, y: 1.4, z: -38, n: 8, r: 1.6 },
  { x: 3, y: 1.8, z: -50, n: 6, r: 1.3 },
  { x: -1.5, y: 1.2, z: -62, n: 7, r: 1.5 },
];

export function riftMothSwarmProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SWARMS) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 for soft HUD wash near rift moth swarms. */
export function riftMothSwarmStrength(playerX: number, playerZ: number): number {
  const d = riftMothSwarmProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftMothSwarmRefs {
  moths: {
    mesh: Mesh;
    cx: number;
    cy: number;
    cz: number;
    radius: number;
    speed: number;
    phase: number;
    bob: number;
  }[];
  nextFlutterAt: number;
  flutteringUntil: number;
}

/** Violet/cyan void moths swirling along the rift path. */
export function createRiftMothSwarm(scene: Scene): RiftMothSwarmRefs {
  const mat = new StandardMaterial("riftMothSwarmMat", scene);
  mat.diffuseColor = Color3.FromHexString("#c0a0ff");
  mat.emissiveColor = Color3.FromHexString("#8050e0").scale(0.55);
  mat.disableLighting = true;

  const moths: RiftMothSwarmRefs["moths"] = [];

  SWARMS.forEach((src, si) => {
    for (let i = 0; i < src.n; i++) {
      const mesh = MeshBuilder.CreateSphere(`riftMoth_${si}_${i}`, {
        diameter: 0.07, segments: 4,
      }, scene);
      mesh.scaling.set(1.2, 0.5, 0.9);
      mesh.material = mat;
      mesh.isPickable = false;
      moths.push({
        mesh,
        cx: src.x,
        cy: src.y,
        cz: src.z,
        radius: src.r * (0.6 + Math.random() * 0.5),
        speed: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        bob: 0.4 + Math.random() * 0.6,
      });
    }
  });

  return {
    moths,
    nextFlutterAt: performance.now() + 3000 + Math.random() * 4000,
    flutteringUntil: 0,
  };
}

/** Returns true when a nearby flutter burst just started (for SFX). */
export function updateRiftMothSwarm(
  refs: RiftMothSwarmRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftMothSwarmProximity(playerX, playerZ);
  const near = dist < 30;

  if (now >= refs.nextFlutterAt) {
    refs.flutteringUntil = now + 800;
    refs.nextFlutterAt = now + 6000 + Math.random() * 11000;
    if (near && dist < 14) cue = true;
  }

  const surge = now < refs.flutteringUntil
    ? 1 + Math.sin((1 - (refs.flutteringUntil - now) / 800) * Math.PI) * 0.8
    : 1;

  for (const m of refs.moths) {
    const d = Math.hypot(playerX - m.cx, playerZ - m.cz);
    m.mesh.setEnabled(d < 40);
    if (d >= 40) continue;

    const a = t * 0.001 * m.speed * surge + m.phase;
    const r = m.radius * (near ? 1 : 0.7);
    m.mesh.position.set(
      m.cx + Math.cos(a) * r,
      m.cy + Math.sin(t * 0.002 * m.bob + m.phase) * 0.35 * surge,
      m.cz + Math.sin(a * 1.3) * r * 0.85,
    );
    m.mesh.rotation.y = a + Math.PI / 2;
    m.mesh.scaling.set(
      1.2 + Math.sin(t * 0.02 + m.phase) * 0.15,
      0.5,
      0.9,
    );
  }

  return cue;
}
