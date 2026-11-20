import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Iron ice tongs by the glacier cache — jaws clack when the wind shifts them. */
const TONGS = { x: -53.2, z: 70.8 };

export function glacierIceTongsProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - TONGS.x, playerZ - TONGS.z);
}

/** 0–1 for soft HUD steel flash near ice tongs. */
export function glacierIceTongsStrength(playerX: number, playerZ: number): number {
  const d = glacierIceTongsProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierIceTongsRefs {
  root: TransformNode;
  leftArm: TransformNode;
  rightArm: TransformNode;
  nextClackAt: number;
  clackingUntil: number;
}

/** Crossed ice tongs with a gripped chunk — distinct from ice bucket / pickaxe. */
export function createGlacierIceTongs(scene: Scene): GlacierIceTongsRefs {
  const steel = new StandardMaterial("glacierIceTongsSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.45);

  const wood = new StandardMaterial("glacierIceTongsWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const ice = new StandardMaterial("glacierIceTongsIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0d0e8");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.25);
  ice.alpha = 0.85;

  const root = new TransformNode("glacierIceTongsRoot", scene);
  root.position = new Vector3(TONGS.x, 0.1, TONGS.z);
  root.rotation.y = 0.4;

  // Rest crate
  const crate = MeshBuilder.CreateBox("glacierIceTongsCrate", {
    width: 0.45, height: 0.2, depth: 0.35,
  }, scene);
  crate.position.y = 0.1;
  crate.parent = root;
  crate.material = wood;
  crate.isPickable = false;

  const pivot = new TransformNode("glacierIceTongsPivot", scene);
  pivot.parent = root;
  pivot.position.set(0, 0.35, 0);

  const leftArm = new TransformNode("glacierIceTongsLeft", scene);
  leftArm.parent = pivot;
  leftArm.rotation.z = 0.35;

  const rightArm = new TransformNode("glacierIceTongsRight", scene);
  rightArm.parent = pivot;
  rightArm.rotation.z = -0.35;

  for (const [arm, side] of [[leftArm, "L"], [rightArm, "R"]] as const) {
    const bar = MeshBuilder.CreateBox(`glacierIceTongsBar_${side}`, {
      width: 0.04, height: 0.7, depth: 0.04,
    }, scene);
    bar.position.y = 0.25;
    bar.parent = arm;
    bar.material = steel;
    bar.isPickable = false;

    const jaw = MeshBuilder.CreateBox(`glacierIceTongsJaw_${side}`, {
      width: 0.08, height: 0.04, depth: 0.12,
    }, scene);
    jaw.position.set(side === "L" ? 0.04 : -0.04, -0.1, 0);
    jaw.parent = arm;
    jaw.material = steel;
    jaw.isPickable = false;

    const grip = MeshBuilder.CreateCylinder(`glacierIceTongsGrip_${side}`, {
      height: 0.15, diameter: 0.05, tessellation: 5,
    }, scene);
    grip.position.y = 0.65;
    grip.parent = arm;
    grip.material = wood;
    grip.isPickable = false;
  }

  // Ice chunk between jaws
  const chunk = MeshBuilder.CreateBox("glacierIceTongsChunk", {
    width: 0.14, height: 0.12, depth: 0.12,
  }, scene);
  chunk.position.set(0, 0.15, 0);
  chunk.rotation.set(0.2, 0.3, 0.1);
  chunk.parent = pivot;
  chunk.material = ice;
  chunk.isPickable = false;

  return {
    root,
    leftArm,
    rightArm,
    nextClackAt: performance.now() + 3500 + Math.random() * 4500,
    clackingUntil: 0,
  };
}

/** Returns true when a nearby tongs clack just started (for SFX). */
export function updateGlacierIceTongs(
  refs: GlacierIceTongsRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceTongsProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.leftArm.rotation.z = 0.35;
    refs.rightArm.rotation.z = -0.35;
    return false;
  }

  if (now >= refs.nextClackAt) {
    refs.clackingUntil = now + 600;
    refs.nextClackAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.clackingUntil) {
    const u = 1 - (refs.clackingUntil - now) / 600;
    const open = Math.sin(u * Math.PI * 3) * 0.25 * (1 - u);
    refs.leftArm.rotation.z = 0.35 + open;
    refs.rightArm.rotation.z = -0.35 - open;
    refs.root.rotation.z = Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
  } else {
    refs.leftArm.rotation.z = 0.35 + Math.sin(t * 0.001) * 0.03;
    refs.rightArm.rotation.z = -0.35 - Math.sin(t * 0.001) * 0.03;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.015;
  }

  return cue;
}
