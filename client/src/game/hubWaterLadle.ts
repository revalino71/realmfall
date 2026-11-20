import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wood scoop by the well — dips and drips when someone draws water. */
const LADLE = { x: -3.0, z: -2.0 };

export function hubWaterLadleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LADLE.x, playerZ - LADLE.z);
}

/** 0–1 for soft HUD water wash near ladle. */
export function hubWaterLadleStrength(playerX: number, playerZ: number): number {
  const d = hubWaterLadleProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubWaterLadleRefs {
  root: TransformNode;
  scoop: TransformNode;
  drip: Mesh;
  nextDipAt: number;
  dippingUntil: number;
}

/** Long-handled well scoop — distinct from washbasin hanging drip. */
export function createHubWaterLadle(scene: Scene): HubWaterLadleRefs {
  const wood = new StandardMaterial("hubWaterLadleWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const water = new StandardMaterial("hubWaterLadleWaterMat", scene);
  water.diffuseColor = Color3.FromHexString("#4a7090");
  water.emissiveColor = Color3.FromHexString("#2a4860").scale(0.2);
  water.alpha = 0.7;

  const iron = new StandardMaterial("hubWaterLadleIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#5a5848");
  iron.emissiveColor = Color3.FromHexString("#3a3830").scale(0.1);

  const root = new TransformNode("hubWaterLadleRoot", scene);
  root.position = new Vector3(LADLE.x, 0, LADLE.z);
  root.rotation.y = -0.3;

  // Peg post
  const post = MeshBuilder.CreateCylinder("hubWaterLadlePost", {
    height: 1.0, diameter: 0.08, tessellation: 6,
  }, scene);
  post.position.y = 0.5;
  post.parent = root;
  post.material = wood;
  post.isPickable = false;

  const peg = MeshBuilder.CreateBox("hubWaterLadlePeg", {
    width: 0.2, height: 0.04, depth: 0.04,
  }, scene);
  peg.position.set(0.1, 0.85, 0);
  peg.parent = root;
  peg.material = wood;
  peg.isPickable = false;

  const scoop = new TransformNode("hubWaterLadleScoop", scene);
  scoop.parent = root;
  scoop.position.set(0.15, 0.8, 0);
  scoop.rotation.z = 0.4;

  const handle = MeshBuilder.CreateCylinder("hubWaterLadleHandle", {
    height: 0.7, diameter: 0.04, tessellation: 5,
  }, scene);
  handle.position.y = -0.2;
  handle.parent = scoop;
  handle.material = wood;
  handle.isPickable = false;

  const bowl = MeshBuilder.CreateSphere("hubWaterLadleBowl", {
    diameter: 0.22, segments: 8, slice: 0.55,
  }, scene);
  bowl.position.y = -0.55;
  bowl.rotation.x = Math.PI;
  bowl.parent = scoop;
  bowl.material = wood;
  bowl.isPickable = false;

  const rim = MeshBuilder.CreateTorus("hubWaterLadleRim", {
    diameter: 0.2, thickness: 0.02, tessellation: 10,
  }, scene);
  rim.position.y = -0.48;
  rim.rotation.x = Math.PI / 2;
  rim.parent = scoop;
  rim.material = iron;
  rim.isPickable = false;

  const drip = MeshBuilder.CreateSphere("hubWaterLadleDrip", {
    diameter: 0.06, segments: 4,
  }, scene);
  drip.position.set(0.15, 0.3, 0);
  drip.parent = root;
  drip.material = water;
  drip.isPickable = false;
  drip.scaling.setAll(0.2);

  return {
    root,
    scoop,
    drip,
    nextDipAt: performance.now() + 3000 + Math.random() * 4000,
    dippingUntil: 0,
  };
}

/** Returns true when a nearby ladle dip just started (for SFX). */
export function updateHubWaterLadle(
  refs: HubWaterLadleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubWaterLadleProximity(playerX, playerZ);
  const near = dist < 18;
  const dripMat = refs.drip.material as StandardMaterial;

  if (!near) {
    refs.scoop.rotation.z = 0.4;
    refs.drip.scaling.setAll(0.2);
    return false;
  }

  if (now >= refs.nextDipAt) {
    refs.dippingUntil = now + 850;
    refs.nextDipAt = now + 7500 + Math.random() * 13000;
    if (dist < 10) cue = true;
  }

  if (now < refs.dippingUntil) {
    const u = 1 - (refs.dippingUntil - now) / 850;
    refs.scoop.rotation.z = 0.4 - Math.sin(u * Math.PI) * 0.9;
    refs.scoop.position.y = 0.8 - Math.sin(u * Math.PI) * 0.25;
    const s = Math.sin(u * Math.PI) * 1.6;
    refs.drip.scaling.set(s * 0.5, s, s * 0.5);
    refs.drip.position.y = 0.3 - u * 0.4;
    if (dripMat) dripMat.alpha = 0.7 * (1 - u * 0.4);
  } else {
    refs.scoop.rotation.z = 0.4 + Math.sin(t * 0.0008) * 0.03;
    refs.scoop.position.y = 0.8;
    refs.drip.scaling.setAll(0.2);
    refs.drip.position.y = 0.3;
    if (dripMat) dripMat.alpha = 0.5;
  }

  return cue;
}
