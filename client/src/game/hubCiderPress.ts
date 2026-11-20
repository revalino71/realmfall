import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden cider press by the cart — screw turns with a wet squelch. */
const PRESS = { x: 2.8, z: 7.2 };

export function hubCiderPressProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PRESS.x, playerZ - PRESS.z);
}

/** 0–1 for soft HUD amber wash near press. */
export function hubCiderPressStrength(playerX: number, playerZ: number): number {
  const d = hubCiderPressProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubCiderPressRefs {
  root: TransformNode;
  screw: TransformNode;
  plate: Mesh;
  nextPressAt: number;
  pressingUntil: number;
}

/** Barrel press with vertical screw that plunges and drips cider. */
export function createHubCiderPress(scene: Scene): HubCiderPressRefs {
  const wood = new StandardMaterial("hubCiderWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const iron = new StandardMaterial("hubCiderIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#5a5848");
  iron.emissiveColor = Color3.FromHexString("#3a3830").scale(0.1);
  iron.specularColor = Color3.FromHexString("#a0a090").scale(0.3);

  const cider = new StandardMaterial("hubCiderMat", scene);
  cider.diffuseColor = Color3.FromHexString("#c07020");
  cider.emissiveColor = Color3.FromHexString("#804010").scale(0.2);
  cider.alpha = 0.85;

  const root = new TransformNode("hubCiderPressRoot", scene);
  root.position = new Vector3(PRESS.x, 0, PRESS.z);
  root.rotation.y = 0.5;

  const tub = MeshBuilder.CreateCylinder("hubCiderTub", {
    height: 0.45, diameterTop: 0.7, diameterBottom: 0.65, tessellation: 12,
  }, scene);
  tub.position.y = 0.3;
  tub.parent = root;
  tub.material = wood;
  tub.isPickable = false;

  // Frame posts
  for (const ox of [-0.35, 0.35]) {
    const post = MeshBuilder.CreateBox(`hubCiderPost_${ox}`, {
      width: 0.08, height: 1.1, depth: 0.08,
    }, scene);
    post.position.set(ox, 0.7, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const cross = MeshBuilder.CreateBox("hubCiderCross", {
    width: 0.8, height: 0.08, depth: 0.1,
  }, scene);
  cross.position.y = 1.2;
  cross.parent = root;
  cross.material = wood;
  cross.isPickable = false;

  const screw = new TransformNode("hubCiderScrewPivot", scene);
  screw.parent = root;
  screw.position.set(0, 1.0, 0);

  const rod = MeshBuilder.CreateCylinder("hubCiderRod", {
    height: 0.7, diameter: 0.06, tessellation: 6,
  }, scene);
  rod.position.y = -0.2;
  rod.parent = screw;
  rod.material = iron;
  rod.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubCiderHandle", {
    width: 0.45, height: 0.05, depth: 0.05,
  }, scene);
  handle.position.y = 0.2;
  handle.parent = screw;
  handle.material = wood;
  handle.isPickable = false;

  const plate = MeshBuilder.CreateCylinder("hubCiderPlate", {
    height: 0.06, diameter: 0.5, tessellation: 10,
  }, scene);
  plate.position.y = 0.55;
  plate.parent = root;
  plate.material = wood;
  plate.isPickable = false;

  const mash = MeshBuilder.CreateCylinder("hubCiderMash", {
    height: 0.08, diameter: 0.55, tessellation: 10,
  }, scene);
  mash.position.y = 0.42;
  mash.parent = root;
  mash.material = cider;
  mash.isPickable = false;

  // Catch bucket
  const bucket = MeshBuilder.CreateCylinder("hubCiderBucket", {
    height: 0.25, diameterTop: 0.22, diameterBottom: 0.18, tessellation: 8,
  }, scene);
  bucket.position.set(0.45, 0.15, 0.3);
  bucket.parent = root;
  bucket.material = wood;
  bucket.isPickable = false;

  return {
    root,
    screw,
    plate,
    nextPressAt: performance.now() + 3200 + Math.random() * 4500,
    pressingUntil: 0,
  };
}

/** Returns true when a nearby press turn just started (for SFX). */
export function updateHubCiderPress(
  refs: HubCiderPressRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubCiderPressProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.screw.rotation.y = Math.sin(t * 0.0004) * 0.2;
    refs.plate.position.y = 0.55;
    return false;
  }

  if (now >= refs.nextPressAt) {
    refs.pressingUntil = now + 1000;
    refs.nextPressAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.pressingUntil) {
    const u = 1 - (refs.pressingUntil - now) / 1000;
    refs.screw.rotation.y = u * Math.PI * 2.5;
    refs.plate.position.y = 0.55 - Math.sin(u * Math.PI) * 0.12;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.02 * (1 - u);
  } else {
    refs.screw.rotation.y = Math.sin(t * 0.0006) * 0.3;
    refs.plate.position.y = 0.55;
    refs.root.rotation.z = 0;
  }

  return cue;
}
