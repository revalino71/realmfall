import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Animated reed clump on the frozen lake shore — rustles in the wind. */
const CLUMP = { x: 52, z: 36 };

export function lakeReedRustleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CLUMP.x, playerZ - CLUMP.z);
}

export interface LakeReedRustleRefs {
  root: TransformNode;
  reeds: Mesh[];
  nextRustleAt: number;
  rustlingUntil: number;
}

/** Tall shore reeds that whisper and bend in gusts. */
export function createLakeReedRustle(scene: Scene): LakeReedRustleRefs {
  const reedMat = new StandardMaterial("lakeReedRustleMat", scene);
  reedMat.diffuseColor = Color3.FromHexString("#5a6a50");
  reedMat.emissiveColor = Color3.FromHexString("#3a4838").scale(0.18);
  reedMat.specularColor = Color3.Black();

  const tipMat = new StandardMaterial("lakeReedTipMat", scene);
  tipMat.diffuseColor = Color3.FromHexString("#8a9070");
  tipMat.emissiveColor = Color3.FromHexString("#5a6040").scale(0.15);

  const root = new TransformNode("lakeReedRustleRoot", scene);
  root.position = new Vector3(CLUMP.x, 0, CLUMP.z);

  const reeds: Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const h = 0.9 + Math.random() * 0.7;
    const reed = MeshBuilder.CreateCylinder(`lakeReedRustle_${i}`, {
      height: h, diameterTop: 0.02, diameterBottom: 0.05, tessellation: 4,
    }, scene);
    const a = (i / 9) * Math.PI * 2;
    const r = 0.15 + Math.random() * 0.45;
    reed.position.set(Math.cos(a) * r, h * 0.5, Math.sin(a) * r);
    reed.rotation.z = (Math.random() - 0.5) * 0.2;
    reed.parent = root;
    reed.material = reedMat;
    reed.isPickable = false;
    reeds.push(reed);

    const tip = MeshBuilder.CreateSphere(`lakeReedTip_${i}`, {
      diameter: 0.08, segments: 3,
    }, scene);
    tip.scaling.set(0.5, 1.4, 0.5);
    tip.position.set(reed.position.x, h + 0.05, reed.position.z);
    tip.parent = root;
    tip.material = tipMat;
    tip.isPickable = false;
  }

  return {
    root,
    reeds,
    nextRustleAt: performance.now() + 2500 + Math.random() * 3500,
    rustlingUntil: 0,
  };
}

/** Returns true when a nearby rustle just started (for SFX). */
export function updateLakeReedRustle(
  refs: LakeReedRustleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeReedRustleProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.reeds.forEach((r, i) => {
      r.rotation.z = Math.sin(t * 0.0006 + i) * 0.08;
    });
    return false;
  }

  if (now >= refs.nextRustleAt) {
    refs.rustlingUntil = now + 800;
    refs.nextRustleAt = now + 5000 + Math.random() * 9000;
    if (dist < 13) cue = true;
  }

  if (now < refs.rustlingUntil) {
    const u = 1 - (refs.rustlingUntil - now) / 800;
    refs.reeds.forEach((r, i) => {
      r.rotation.z = Math.sin(u * Math.PI * 5 + i * 0.8) * 0.35 * (1 - u * 0.3);
      r.rotation.x = Math.sin(u * Math.PI * 4 + i) * 0.15 * (1 - u);
    });
  } else {
    refs.reeds.forEach((r, i) => {
      r.rotation.z = Math.sin(t * 0.0012 + i * 1.1) * 0.12;
      r.rotation.x = Math.sin(t * 0.0009 + i * 0.7) * 0.06;
    });
  }

  return cue;
}
