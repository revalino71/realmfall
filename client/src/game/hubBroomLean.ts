import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Spare broom leaned on the lean-to wall — slips and clacks when the wind catches it. */
const LEAN = { x: 4.0, z: 5.5 };

export function hubBroomLeanProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LEAN.x, playerZ - LEAN.z);
}

/** 0–1 for soft HUD wash near leaning broom. */
export function hubBroomLeanStrength(playerX: number, playerZ: number): number {
  const d = hubBroomLeanProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubBroomLeanRefs {
  root: TransformNode;
  broom: TransformNode;
  nextSlipAt: number;
  slippingUntil: number;
}

/** Wall-propped straw broom — distinct from the sweeping crate broom. */
export function createHubBroomLean(scene: Scene): HubBroomLeanRefs {
  const wood = new StandardMaterial("hubBroomLeanWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const straw = new StandardMaterial("hubBroomLeanStrawMat", scene);
  straw.diffuseColor = Color3.FromHexString("#c8a840");
  straw.emissiveColor = Color3.FromHexString("#806020").scale(0.12);

  const stone = new StandardMaterial("hubBroomLeanWallMat", scene);
  stone.diffuseColor = Color3.FromHexString("#4a4850");
  stone.emissiveColor = Color3.FromHexString("#2a2830").scale(0.1);

  const root = new TransformNode("hubBroomLeanRoot", scene);
  root.position = new Vector3(LEAN.x, 0, LEAN.z);
  root.rotation.y = -0.8;

  // Wall stub
  const wall = MeshBuilder.CreateBox("hubBroomLeanWall", {
    width: 0.08, height: 1.4, depth: 0.6,
  }, scene);
  wall.position.set(-0.15, 0.7, 0);
  wall.parent = root;
  wall.material = stone;
  wall.isPickable = false;

  const broom = new TransformNode("hubBroomLeanBroom", scene);
  broom.parent = root;
  broom.position.set(0.05, 0.15, 0);
  broom.rotation.z = 0.55;

  const shaft = MeshBuilder.CreateCylinder("hubBroomLeanShaft", {
    height: 1.15, diameter: 0.04, tessellation: 6,
  }, scene);
  shaft.position.y = 0.55;
  shaft.parent = broom;
  shaft.material = wood;
  shaft.isPickable = false;

  const head = MeshBuilder.CreateCylinder("hubBroomLeanHead", {
    height: 0.28, diameterTop: 0.08, diameterBottom: 0.18, tessellation: 8,
  }, scene);
  head.position.y = -0.05;
  head.parent = broom;
  head.material = straw;
  head.isPickable = false;

  return {
    root,
    broom,
    nextSlipAt: performance.now() + 3500 + Math.random() * 4500,
    slippingUntil: 0,
  };
}

/** Returns true when a nearby broom slip clack just started (for SFX). */
export function updateHubBroomLean(
  refs: HubBroomLeanRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBroomLeanProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.broom.rotation.z = 0.55;
    return false;
  }

  if (now >= refs.nextSlipAt) {
    refs.slippingUntil = now + 700;
    refs.nextSlipAt = now + 8000 + Math.random() * 14000;
    if (dist < 10) cue = true;
  }

  if (now < refs.slippingUntil) {
    const u = 1 - (refs.slippingUntil - now) / 700;
    // Tip out then settle back against wall
    refs.broom.rotation.z = 0.55 + Math.sin(u * Math.PI) * 0.45;
    refs.broom.rotation.x = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
    refs.broom.position.y = 0.15 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.04 * (1 - u);
  } else {
    refs.broom.rotation.z = 0.55 + Math.sin(t * 0.0008) * 0.03;
    refs.broom.rotation.x = 0;
    refs.broom.position.y = 0.15;
  }

  return cue;
}
