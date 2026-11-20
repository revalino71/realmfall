import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Hollow reed whistle on a shore stump — thin wind-note when the breeze finds the holes. */
const WHISTLE = { x: 49.5, z: 38.5 };

export function lakeReedWhistleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - WHISTLE.x, playerZ - WHISTLE.z);
}

/** 0–1 for soft HUD pale wash near reed whistle. */
export function lakeReedWhistleStrength(playerX: number, playerZ: number): number {
  const d = lakeReedWhistleProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface LakeReedWhistleRefs {
  root: TransformNode;
  pipe: Mesh;
  nextWhistleAt: number;
  whistlingUntil: number;
}

/** Carved reed pipe on a stump — distinct from shore reed rustle clump. */
export function createLakeReedWhistle(scene: Scene): LakeReedWhistleRefs {
  const wood = new StandardMaterial("lakeReedWhistleWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const reed = new StandardMaterial("lakeReedWhistleReedMat", scene);
  reed.diffuseColor = Color3.FromHexString("#8a9a60");
  reed.emissiveColor = Color3.FromHexString("#506030").scale(0.16);

  const ice = new StandardMaterial("lakeReedWhistleIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#b0d0e0");
  ice.emissiveColor = Color3.FromHexString("#70a0c0").scale(0.18);
  ice.alpha = 0.7;

  const root = new TransformNode("lakeReedWhistleRoot", scene);
  root.position = new Vector3(WHISTLE.x, 0.05, WHISTLE.z);
  root.rotation.y = 0.4;

  const stump = MeshBuilder.CreateCylinder("lakeReedWhistleStump", {
    height: 0.35, diameterTop: 0.35, diameterBottom: 0.42, tessellation: 8,
  }, scene);
  stump.position.y = 0.18;
  stump.parent = root;
  stump.material = wood;
  stump.isPickable = false;

  // Frost collar
  const collar = MeshBuilder.CreateTorus("lakeReedWhistleCollar", {
    diameter: 0.4, thickness: 0.06, tessellation: 10,
  }, scene);
  collar.position.y = 0.05;
  collar.rotation.x = Math.PI / 2;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  const pipe = MeshBuilder.CreateCylinder("lakeReedWhistlePipe", {
    height: 0.55, diameter: 0.06, tessellation: 7,
  }, scene);
  pipe.position.set(0.05, 0.5, 0);
  pipe.rotation.z = 0.9;
  pipe.rotation.x = -0.2;
  pipe.parent = root;
  pipe.material = reed;
  pipe.isPickable = false;

  // Finger holes
  for (let i = 0; i < 4; i++) {
    const hole = MeshBuilder.CreateSphere(`lakeReedWhistleHole_${i}`, {
      diameter: 0.025, segments: 4,
    }, scene);
    hole.position.set(0.05 + Math.cos(0.9) * (0.05 + i * 0.1), 0.5 + Math.sin(0.9) * (0.05 + i * 0.1), 0.035);
    hole.parent = root;
    hole.material = wood;
    hole.isPickable = false;
  }

  // Mouthpiece tip
  const tip = MeshBuilder.CreateCylinder("lakeReedWhistleTip", {
    height: 0.08, diameterTop: 0.03, diameterBottom: 0.06, tessellation: 6,
  }, scene);
  tip.position.set(-0.12, 0.38, 0.05);
  tip.rotation.z = 0.9;
  tip.parent = root;
  tip.material = reed;
  tip.isPickable = false;

  return {
    root,
    pipe,
    nextWhistleAt: performance.now() + 4000 + Math.random() * 5000,
    whistlingUntil: 0,
  };
}

/** Returns true when a nearby reed whistle note just started (for SFX). */
export function updateLakeReedWhistle(
  refs: LakeReedWhistleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeReedWhistleProximity(playerX, playerZ);
  const near = dist < 20;
  const mat = refs.pipe.material as StandardMaterial;

  if (!near) {
    refs.pipe.rotation.z = 0.9 + Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextWhistleAt) {
    refs.whistlingUntil = now + 900;
    refs.nextWhistleAt = now + 9000 + Math.random() * 15000;
    if (dist < 12) cue = true;
  }

  if (now < refs.whistlingUntil) {
    const u = 1 - (refs.whistlingUntil - now) / 900;
    refs.pipe.rotation.z = 0.9 + Math.sin(u * Math.PI * 4) * 0.08 * (1 - u);
    refs.pipe.scaling.y = 1 + Math.sin(u * Math.PI * 6) * 0.04 * (1 - u);
    if (mat) mat.emissiveColor = Color3.FromHexString("#80a040").scale(0.16 + Math.sin(u * Math.PI) * 0.25);
  } else {
    refs.pipe.rotation.z = 0.9 + Math.sin(t * 0.0012) * 0.04;
    refs.pipe.scaling.y = 1;
    if (mat) mat.emissiveColor = Color3.FromHexString("#506030").scale(0.16);
  }

  return cue;
}
