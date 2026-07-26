import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Stone wheel by the frost-oil forge — spins with a grit scrape. */
const STONE = { x: -4.6, z: 5.2 };

export function hubGrindstoneProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STONE.x, playerZ - STONE.z);
}

export interface HubGrindstoneRefs {
  root: TransformNode;
  wheel: Mesh;
  nextSpinAt: number;
  spinningUntil: number;
  spinSpeed: number;
}

/** Pedestal grindstone — occasional spin with grit sparkle. */
export function createHubGrindstone(scene: Scene): HubGrindstoneRefs {
  const wood = new StandardMaterial("hubGrindWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const stone = new StandardMaterial("hubGrindStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#7a8088");
  stone.emissiveColor = Color3.FromHexString("#505860").scale(0.1);
  stone.specularColor = Color3.FromHexString("#c0c8d0").scale(0.35);

  const iron = new StandardMaterial("hubGrindIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a5058");
  iron.emissiveColor = Color3.FromHexString("#303840").scale(0.12);
  iron.specularColor = Color3.FromHexString("#a0a8b0").scale(0.4);

  const root = new TransformNode("hubGrindstoneRoot", scene);
  root.position = new Vector3(STONE.x, 0, STONE.z);
  root.rotation.y = 0.9;

  const pedestal = MeshBuilder.CreateCylinder("hubGrindPedestal", {
    height: 0.55, diameterTop: 0.35, diameterBottom: 0.5, tessellation: 8,
  }, scene);
  pedestal.position.y = 0.28;
  pedestal.parent = root;
  pedestal.material = wood;
  pedestal.isPickable = false;

  const axle = MeshBuilder.CreateCylinder("hubGrindAxle", {
    height: 0.55, diameter: 0.08, tessellation: 6,
  }, scene);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.72, 0);
  axle.parent = root;
  axle.material = iron;
  axle.isPickable = false;

  const wheel = MeshBuilder.CreateCylinder("hubGrindWheel", {
    height: 0.12, diameter: 0.7, tessellation: 16,
  }, scene);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.72, 0);
  wheel.parent = root;
  wheel.material = stone;
  wheel.isPickable = false;

  // Trough / splash guard
  const trough = MeshBuilder.CreateBox("hubGrindTrough", {
    width: 0.55, height: 0.12, depth: 0.35,
  }, scene);
  trough.position.set(0, 0.42, 0.28);
  trough.parent = root;
  trough.material = wood;
  trough.isPickable = false;

  const crank = MeshBuilder.CreateBox("hubGrindCrank", {
    width: 0.06, height: 0.28, depth: 0.06,
  }, scene);
  crank.position.set(0.32, 0.72, 0);
  crank.parent = root;
  crank.material = iron;
  crank.isPickable = false;

  return {
    root,
    wheel,
    nextSpinAt: performance.now() + 2000 + Math.random() * 3000,
    spinningUntil: 0,
    spinSpeed: 0,
  };
}

/** Returns true when a nearby grind spin just started (for SFX). */
export function updateHubGrindstone(
  refs: HubGrindstoneRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubGrindstoneProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.spinSpeed *= 0.92;
    refs.wheel.rotation.x += refs.spinSpeed;
    return false;
  }

  if (now >= refs.nextSpinAt) {
    refs.spinningUntil = now + 1800 + Math.random() * 900;
    refs.nextSpinAt = now + 5500 + Math.random() * 9000;
    refs.spinSpeed = 0.12 + Math.random() * 0.08;
    if (dist < 11) cue = true;
  }

  if (now < refs.spinningUntil) {
    const u = 1 - (refs.spinningUntil - now) / 2200;
    refs.spinSpeed = 0.14 * (1 - u * 0.55);
    refs.root.rotation.z = Math.sin(t * 0.02) * 0.01;
  } else {
    refs.spinSpeed *= 0.96;
    refs.root.rotation.z = Math.sin(t * 0.0008) * 0.006;
  }

  refs.wheel.rotation.x += refs.spinSpeed;
  return cue;
}
