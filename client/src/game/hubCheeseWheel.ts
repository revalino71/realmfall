import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Cheese wheel on the dairy shelf — rind scrapes when a wedge is cut. */
const CHEESE = { x: 7.4, z: 5.2 };

export function hubCheeseWheelProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CHEESE.x, playerZ - CHEESE.z);
}

/** 0–1 for soft HUD warm wash near cheese wheel. */
export function hubCheeseWheelStrength(playerX: number, playerZ: number): number {
  const d = hubCheeseWheelProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubCheeseWheelRefs {
  root: TransformNode;
  wheel: Mesh;
  knife: TransformNode;
  nextCutAt: number;
  cuttingUntil: number;
}

/** Waxed cheese wheel on a board with a resting knife. */
export function createHubCheeseWheel(scene: Scene): HubCheeseWheelRefs {
  const wood = new StandardMaterial("hubCheeseWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const rind = new StandardMaterial("hubCheeseRindMat", scene);
  rind.diffuseColor = Color3.FromHexString("#c8a040");
  rind.emissiveColor = Color3.FromHexString("#806020").scale(0.18);

  const paste = new StandardMaterial("hubCheesePasteMat", scene);
  paste.diffuseColor = Color3.FromHexString("#e8d080");
  paste.emissiveColor = Color3.FromHexString("#a08040").scale(0.15);

  const steel = new StandardMaterial("hubCheeseSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#808890");
  steel.emissiveColor = Color3.FromHexString("#505860").scale(0.12);
  steel.specularColor = Color3.FromHexString("#d0d8e0").scale(0.45);

  const root = new TransformNode("hubCheeseWheelRoot", scene);
  root.position = new Vector3(CHEESE.x, 0, CHEESE.z);
  root.rotation.y = 0.6;

  const board = MeshBuilder.CreateBox("hubCheeseBoard", {
    width: 0.7, height: 0.06, depth: 0.55,
  }, scene);
  board.position.y = 0.35;
  board.parent = root;
  board.material = wood;
  board.isPickable = false;

  // Legs
  for (const [ox, oz] of [[-0.25, -0.18], [0.25, -0.18], [-0.25, 0.18], [0.25, 0.18]] as const) {
    const leg = MeshBuilder.CreateBox(`hubCheeseLeg_${ox}_${oz}`, {
      width: 0.05, height: 0.32, depth: 0.05,
    }, scene);
    leg.position.set(ox, 0.16, oz);
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;
  }

  const wheel = MeshBuilder.CreateCylinder("hubCheeseWheel", {
    height: 0.22, diameter: 0.48, tessellation: 16,
  }, scene);
  wheel.position.y = 0.5;
  wheel.parent = root;
  wheel.material = rind;
  wheel.isPickable = false;

  // Cut face (wedge missing look)
  const face = MeshBuilder.CreateBox("hubCheeseFace", {
    width: 0.02, height: 0.2, depth: 0.22,
  }, scene);
  face.position.set(0.22, 0.5, 0.05);
  face.rotation.y = 0.4;
  face.parent = root;
  face.material = paste;
  face.isPickable = false;

  // Wax stamp
  const stamp = MeshBuilder.CreateCylinder("hubCheeseStamp", {
    height: 0.02, diameter: 0.12, tessellation: 8,
  }, scene);
  stamp.position.y = 0.62;
  stamp.parent = root;
  stamp.material = paste;
  stamp.isPickable = false;

  const knife = new TransformNode("hubCheeseKnifePivot", scene);
  knife.parent = root;
  knife.position.set(0.15, 0.62, -0.1);

  const blade = MeshBuilder.CreateBox("hubCheeseBlade", {
    width: 0.04, height: 0.02, depth: 0.28,
  }, scene);
  blade.position.z = 0.08;
  blade.parent = knife;
  blade.material = steel;
  blade.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubCheeseHandle", {
    width: 0.05, height: 0.04, depth: 0.12,
  }, scene);
  handle.position.z = -0.12;
  handle.parent = knife;
  handle.material = wood;
  handle.isPickable = false;

  return {
    root,
    wheel,
    knife,
    nextCutAt: performance.now() + 3500 + Math.random() * 4500,
    cuttingUntil: 0,
  };
}

/** Returns true when a nearby cheese cut scrape just started (for SFX). */
export function updateHubCheeseWheel(
  refs: HubCheeseWheelRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubCheeseWheelProximity(playerX, playerZ);
  const near = dist < 18;
  const rindMat = refs.wheel.material as StandardMaterial;

  if (!near) {
    refs.knife.rotation.y = 0;
    refs.knife.position.y = 0.62;
    return false;
  }

  if (now >= refs.nextCutAt) {
    refs.cuttingUntil = now + 750;
    refs.nextCutAt = now + 8000 + Math.random() * 14000;
    if (dist < 10) cue = true;
  }

  if (now < refs.cuttingUntil) {
    const u = 1 - (refs.cuttingUntil - now) / 750;
    refs.knife.rotation.y = Math.sin(u * Math.PI) * 0.9;
    refs.knife.position.y = 0.62 + Math.sin(u * Math.PI) * 0.08;
    refs.knife.rotation.z = Math.sin(u * Math.PI * 2) * 0.15 * (1 - u);
    refs.wheel.rotation.y = Math.sin(u * Math.PI) * 0.08;
    if (rindMat) rindMat.emissiveColor = Color3.FromHexString("#806020").scale(0.18 + Math.sin(u * Math.PI) * 0.15);
  } else {
    refs.knife.rotation.y = Math.sin(t * 0.0005) * 0.02;
    refs.knife.rotation.z = 0;
    refs.knife.position.y = 0.62;
    refs.wheel.rotation.y = Math.sin(t * 0.0003) * 0.01;
    if (rindMat) rindMat.emissiveColor = Color3.FromHexString("#806020").scale(0.18);
  }

  return cue;
}
