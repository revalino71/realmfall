import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Trail marker stake driven into the glacier — cloth snaps when the wind catches it. */
const STAKE = { x: -48.5, z: 61.5 };

export function glacierSnowStakeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STAKE.x, playerZ - STAKE.z);
}

/** 0–1 for soft HUD flash near snow stake. */
export function glacierSnowStakeStrength(playerX: number, playerZ: number): number {
  const d = glacierSnowStakeProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierSnowStakeRefs {
  root: TransformNode;
  cloth: Mesh;
  nextSnapAt: number;
  snappingUntil: number;
}

/** Wooden stake with a faded trail cloth — distinct from glacier flag. */
export function createGlacierSnowStake(scene: Scene): GlacierSnowStakeRefs {
  const wood = new StandardMaterial("glacierSnowStakeWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const clothMat = new StandardMaterial("glacierSnowStakeClothMat", scene);
  clothMat.diffuseColor = Color3.FromHexString("#a04040");
  clothMat.emissiveColor = Color3.FromHexString("#602020").scale(0.2);

  const snow = new StandardMaterial("glacierSnowStakeSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.2);

  const ice = new StandardMaterial("glacierSnowStakeIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.7;

  const root = new TransformNode("glacierSnowStakeRoot", scene);
  root.position = new Vector3(STAKE.x, 0.05, STAKE.z);
  root.rotation.y = 0.6;

  // Snow mound
  const mound = MeshBuilder.CreateSphere("glacierSnowStakeMound", {
    diameter: 0.55, segments: 6,
  }, scene);
  mound.position.y = 0.08;
  mound.scaling.set(1, 0.4, 1);
  mound.parent = root;
  mound.material = snow;
  mound.isPickable = false;

  const pole = MeshBuilder.CreateCylinder("glacierSnowStakePole", {
    height: 1.6, diameter: 0.07, tessellation: 6,
  }, scene);
  pole.position.y = 0.85;
  pole.parent = root;
  pole.material = wood;
  pole.isPickable = false;

  // Ice collar where stake meets snow
  const collar = MeshBuilder.CreateTorus("glacierSnowStakeCollar", {
    diameter: 0.2, thickness: 0.04, tessellation: 10,
  }, scene);
  collar.position.y = 0.2;
  collar.rotation.x = Math.PI / 2;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  const cloth = MeshBuilder.CreateBox("glacierSnowStakeCloth", {
    width: 0.35, height: 0.22, depth: 0.02,
  }, scene);
  cloth.position.set(0.2, 1.45, 0);
  cloth.parent = root;
  cloth.material = clothMat;
  cloth.isPickable = false;

  // Tie point
  const tie = MeshBuilder.CreateSphere("glacierSnowStakeTie", {
    diameter: 0.05, segments: 4,
  }, scene);
  tie.position.set(0.04, 1.45, 0);
  tie.parent = root;
  tie.material = wood;
  tie.isPickable = false;

  return {
    root,
    cloth,
    nextSnapAt: performance.now() + 3500 + Math.random() * 4500,
    snappingUntil: 0,
  };
}

/** Returns true when a nearby cloth snap just started (for SFX). */
export function updateGlacierSnowStake(
  refs: GlacierSnowStakeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierSnowStakeProximity(playerX, playerZ);
  const near = dist < 22;
  const mat = refs.cloth.material as StandardMaterial;

  if (!near) {
    refs.cloth.rotation.y = Math.sin(t * 0.001) * 0.1;
    refs.cloth.scaling.x = 1;
    return false;
  }

  if (now >= refs.nextSnapAt) {
    refs.snappingUntil = now + 650;
    refs.nextSnapAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.snappingUntil) {
    const u = 1 - (refs.snappingUntil - now) / 650;
    refs.cloth.rotation.y = Math.sin(u * Math.PI * 6) * 0.6 * (1 - u);
    refs.cloth.rotation.z = Math.sin(u * Math.PI * 4) * 0.2 * (1 - u);
    refs.cloth.scaling.x = 1 + Math.sin(u * Math.PI * 5) * 0.15 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.03 * (1 - u);
    if (mat) mat.emissiveColor = Color3.FromHexString("#a04040").scale(0.2 + Math.sin(u * Math.PI) * 0.25);
  } else {
    refs.cloth.rotation.y = Math.sin(t * 0.003) * 0.25;
    refs.cloth.rotation.z = Math.sin(t * 0.002) * 0.08;
    refs.cloth.scaling.x = 1 + Math.sin(t * 0.004) * 0.05;
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
    if (mat) mat.emissiveColor = Color3.FromHexString("#602020").scale(0.2);
  }

  return cue;
}
