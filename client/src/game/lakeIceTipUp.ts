import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ice-fishing tip-up by a hole — flag snaps when the wind or a nibble hits. */
const TIPUP = { x: 64.5, z: 58.0 };

export function lakeIceTipUpProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - TIPUP.x, playerZ - TIPUP.z);
}

/** 0–1 for soft HUD wash near tip-up. */
export function lakeIceTipUpStrength(playerX: number, playerZ: number): number {
  const d = lakeIceTipUpProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface LakeIceTipUpRefs {
  root: TransformNode;
  flag: TransformNode;
  nextSnapAt: number;
  snappingUntil: number;
}

/** Cross-frame tip-up with spring flag — distinct from auger / fishing stool / hut. */
export function createLakeIceTipUp(scene: Scene): LakeIceTipUpRefs {
  const wood = new StandardMaterial("lakeIceTipUpWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const steel = new StandardMaterial("lakeIceTipUpSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);

  const cloth = new StandardMaterial("lakeIceTipUpClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#c04040");
  cloth.emissiveColor = Color3.FromHexString("#802020").scale(0.2);

  const ice = new StandardMaterial("lakeIceTipUpIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.7;

  const root = new TransformNode("lakeIceTipUpRoot", scene);
  root.position = new Vector3(TIPUP.x, 0.04, TIPUP.z);
  root.rotation.y = 0.7;

  // Hole ring
  const hole = MeshBuilder.CreateTorus("lakeIceTipUpHole", {
    diameter: 0.35, thickness: 0.06, tessellation: 12,
  }, scene);
  hole.position.y = 0.03;
  hole.rotation.x = Math.PI / 2;
  hole.parent = root;
  hole.material = ice;
  hole.isPickable = false;

  // Cross base
  const beamA = MeshBuilder.CreateBox("lakeIceTipUpBeamA", {
    width: 0.7, height: 0.05, depth: 0.06,
  }, scene);
  beamA.position.y = 0.08;
  beamA.parent = root;
  beamA.material = wood;
  beamA.isPickable = false;

  const beamB = MeshBuilder.CreateBox("lakeIceTipUpBeamB", {
    width: 0.06, height: 0.05, depth: 0.7,
  }, scene);
  beamB.position.y = 0.08;
  beamB.parent = root;
  beamB.material = wood;
  beamB.isPickable = false;

  // Upright mast
  const mast = MeshBuilder.CreateCylinder("lakeIceTipUpMast", {
    height: 0.85, diameter: 0.04, tessellation: 6,
  }, scene);
  mast.position.y = 0.5;
  mast.parent = root;
  mast.material = wood;
  mast.isPickable = false;

  // Spool / trip bar
  const spool = MeshBuilder.CreateCylinder("lakeIceTipUpSpool", {
    height: 0.08, diameter: 0.12, tessellation: 8,
  }, scene);
  spool.rotation.z = Math.PI / 2;
  spool.position.set(0.08, 0.35, 0);
  spool.parent = root;
  spool.material = wood;
  spool.isPickable = false;

  const flag = new TransformNode("lakeIceTipUpFlag", scene);
  flag.parent = root;
  flag.position.set(0, 0.85, 0);

  const spring = MeshBuilder.CreateCylinder("lakeIceTipUpSpring", {
    height: 0.25, diameter: 0.02, tessellation: 5,
  }, scene);
  spring.position.y = 0.1;
  spring.parent = flag;
  spring.material = steel;
  spring.isPickable = false;

  const banner = MeshBuilder.CreateBox("lakeIceTipUpBanner", {
    width: 0.14, height: 0.1, depth: 0.015,
  }, scene);
  banner.position.set(0.08, 0.22, 0);
  banner.parent = flag;
  banner.material = cloth;
  banner.isPickable = false;

  return {
    root,
    flag,
    nextSnapAt: performance.now() + 3000 + Math.random() * 4500,
    snappingUntil: 0,
  };
}

/** Returns true when a nearby tip-up flag snap just started (for SFX). */
export function updateLakeIceTipUp(
  refs: LakeIceTipUpRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceTipUpProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.flag.rotation.z = Math.sin(t * 0.0007) * 0.05;
    return false;
  }

  if (now >= refs.nextSnapAt) {
    refs.snappingUntil = now + 750;
    refs.nextSnapAt = now + 7500 + Math.random() * 13000;
    if (dist < 12) cue = true;
  }

  if (now < refs.snappingUntil) {
    const u = 1 - (refs.snappingUntil - now) / 750;
    // Flag flips up hard then flutters
    refs.flag.rotation.z = -0.2 + Math.sin(u * Math.PI) * 1.1 * (1 - u * 0.3);
    refs.flag.rotation.y = Math.sin(u * Math.PI * 6) * 0.2 * (1 - u);
    refs.flag.position.y = 0.85 + Math.sin(u * Math.PI * 3) * 0.02 * (1 - u);
  } else {
    refs.flag.rotation.z = -0.15 + Math.sin(t * 0.0015) * 0.08;
    refs.flag.rotation.y = Math.sin(t * 0.001) * 0.05;
    refs.flag.position.y = 0.85;
  }

  return cue;
}
