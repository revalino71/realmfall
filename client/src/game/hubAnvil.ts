import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Iron anvil by the frost-oil forge — rings when struck. */
const ANVIL = { x: -5.4, z: 3.6 };

export function hubAnvilProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - ANVIL.x, playerZ - ANVIL.z);
}

export interface HubAnvilRefs {
  root: TransformNode;
  horn: Mesh;
  hammerPivot: TransformNode;
  nextRingAt: number;
  ringingUntil: number;
}

/** Pedestal anvil with resting hammer — occasional forge ring. */
export function createHubAnvil(scene: Scene): HubAnvilRefs {
  const iron = new StandardMaterial("hubAnvilIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a5058");
  iron.emissiveColor = Color3.FromHexString("#303840").scale(0.14);
  iron.specularColor = Color3.FromHexString("#c0c8d0").scale(0.55);
  iron.specularPower = 64;

  const wood = new StandardMaterial("hubAnvilWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const root = new TransformNode("hubAnvilRoot", scene);
  root.position = new Vector3(ANVIL.x, 0, ANVIL.z);
  root.rotation.y = -0.4;

  const stump = MeshBuilder.CreateCylinder("hubAnvilStump", {
    height: 0.45, diameter: 0.55, tessellation: 8,
  }, scene);
  stump.position.y = 0.22;
  stump.parent = root;
  stump.material = wood;
  stump.isPickable = false;

  const body = MeshBuilder.CreateBox("hubAnvilBody", {
    width: 0.55, height: 0.22, depth: 0.28,
  }, scene);
  body.position.y = 0.55;
  body.parent = root;
  body.material = iron;
  body.isPickable = false;

  const horn = MeshBuilder.CreateCylinder("hubAnvilHorn", {
    height: 0.35, diameterTop: 0.06, diameterBottom: 0.16, tessellation: 8,
  }, scene);
  horn.rotation.z = Math.PI / 2;
  horn.position.set(0.38, 0.58, 0);
  horn.parent = root;
  horn.material = iron;
  horn.isPickable = false;

  const heel = MeshBuilder.CreateBox("hubAnvilHeel", {
    width: 0.18, height: 0.16, depth: 0.22,
  }, scene);
  heel.position.set(-0.28, 0.52, 0);
  heel.parent = root;
  heel.material = iron;
  heel.isPickable = false;

  const hammerPivot = new TransformNode("hubAnvilHammerPivot", scene);
  hammerPivot.parent = root;
  hammerPivot.position.set(0.05, 0.72, 0.2);
  hammerPivot.rotation.z = -0.35;

  const haft = MeshBuilder.CreateBox("hubAnvilHaft", {
    width: 0.05, height: 0.32, depth: 0.05,
  }, scene);
  haft.position.set(0, 0.1, 0);
  haft.parent = hammerPivot;
  haft.material = wood;
  haft.isPickable = false;

  const head = MeshBuilder.CreateBox("hubAnvilHammerHead", {
    width: 0.18, height: 0.1, depth: 0.1,
  }, scene);
  head.position.set(0, 0.28, 0);
  head.parent = hammerPivot;
  head.material = iron;
  head.isPickable = false;

  return {
    root,
    horn,
    hammerPivot,
    nextRingAt: performance.now() + 2500 + Math.random() * 3500,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby anvil ring just started (for SFX). */
export function updateHubAnvil(
  refs: HubAnvilRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubAnvilProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.hammerPivot.rotation.z = -0.35 + Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 450;
    refs.nextRingAt = now + 5000 + Math.random() * 9000;
    if (dist < 11) cue = true;
  }

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 450;
    // Hammer swing down then bounce
    refs.hammerPivot.rotation.z = -0.35 + Math.sin(u * Math.PI) * 0.9;
    refs.root.position.y = Math.sin(u * Math.PI * 4) * 0.012 * (1 - u);
    const mat = refs.horn.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#a8b0b8").scale(0.15 + Math.sin(u * Math.PI) * 0.35);
  } else {
    refs.hammerPivot.rotation.z = -0.35 + Math.sin(t * 0.0008) * 0.03;
    refs.root.position.y = 0;
    const mat = refs.horn.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#303840").scale(0.14);
  }

  return cue;
}
