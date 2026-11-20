import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden butter paddle on the dairy bench — soft slap when someone works a pat. */
const PADDLE = { x: 7.2, z: 6.2 };

export function hubButterPaddleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PADDLE.x, playerZ - PADDLE.z);
}

/** 0–1 for soft HUD wash near butter paddle. */
export function hubButterPaddleStrength(playerX: number, playerZ: number): number {
  const d = hubButterPaddleProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubButterPaddleRefs {
  root: TransformNode;
  paddle: TransformNode;
  nextSlapAt: number;
  slappingUntil: number;
}

/** Flat paddle + butter pat — distinct from the barrel churn dasher. */
export function createHubButterPaddle(scene: Scene): HubButterPaddleRefs {
  const wood = new StandardMaterial("hubButterPaddleWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a4830");
  wood.emissiveColor = Color3.FromHexString("#2e1e12").scale(0.12);

  const cream = new StandardMaterial("hubButterPaddleCreamMat", scene);
  cream.diffuseColor = Color3.FromHexString("#e8d090");
  cream.emissiveColor = Color3.FromHexString("#c0a060").scale(0.18);

  const cloth = new StandardMaterial("hubButterPaddleClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#d8d0b8");
  cloth.emissiveColor = Color3.FromHexString("#908870").scale(0.08);

  const root = new TransformNode("hubButterPaddleRoot", scene);
  root.position = new Vector3(PADDLE.x, 0, PADDLE.z);
  root.rotation.y = -0.4;

  // Low dairy bench
  const bench = MeshBuilder.CreateBox("hubButterPaddleBench", {
    width: 0.55, height: 0.12, depth: 0.4,
  }, scene);
  bench.position.y = 0.35;
  bench.parent = root;
  bench.material = wood;
  bench.isPickable = false;

  const legL = MeshBuilder.CreateBox("hubButterPaddleLegL", {
    width: 0.06, height: 0.3, depth: 0.06,
  }, scene);
  legL.position.set(-0.2, 0.15, 0.12);
  legL.parent = root;
  legL.material = wood;
  legL.isPickable = false;

  const legR = MeshBuilder.CreateBox("hubButterPaddleLegR", {
    width: 0.06, height: 0.3, depth: 0.06,
  }, scene);
  legR.position.set(0.2, 0.15, -0.12);
  legR.parent = root;
  legR.material = wood;
  legR.isPickable = false;

  // Butter pat on cloth
  const napkin = MeshBuilder.CreateBox("hubButterPaddleNapkin", {
    width: 0.28, height: 0.015, depth: 0.22,
  }, scene);
  napkin.position.set(0.05, 0.42, 0);
  napkin.parent = root;
  napkin.material = cloth;
  napkin.isPickable = false;

  const pat = MeshBuilder.CreateBox("hubButterPaddlePat", {
    width: 0.16, height: 0.06, depth: 0.12,
  }, scene);
  pat.position.set(0.05, 0.46, 0);
  pat.parent = root;
  pat.material = cream;
  pat.isPickable = false;

  const paddle = new TransformNode("hubButterPaddleBlade", scene);
  paddle.parent = root;
  paddle.position.set(-0.12, 0.55, 0.05);

  const handle = MeshBuilder.CreateCylinder("hubButterPaddleHandle", {
    height: 0.28, diameter: 0.035, tessellation: 6,
  }, scene);
  handle.position.y = 0.14;
  handle.parent = paddle;
  handle.material = wood;
  handle.isPickable = false;

  const blade = MeshBuilder.CreateBox("hubButterPaddleFlat", {
    width: 0.14, height: 0.02, depth: 0.1,
  }, scene);
  blade.position.y = -0.02;
  blade.parent = paddle;
  blade.material = wood;
  blade.isPickable = false;

  return {
    root,
    paddle,
    nextSlapAt: performance.now() + 2800 + Math.random() * 4000,
    slappingUntil: 0,
  };
}

/** Returns true when a nearby paddle slap just started (for SFX). */
export function updateHubButterPaddle(
  refs: HubButterPaddleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubButterPaddleProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.paddle.rotation.z = Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextSlapAt) {
    refs.slappingUntil = now + 650;
    refs.nextSlapAt = now + 6500 + Math.random() * 11000;
    if (dist < 10) cue = true;
  }

  if (now < refs.slappingUntil) {
    const u = 1 - (refs.slappingUntil - now) / 650;
    refs.paddle.rotation.z = Math.sin(u * Math.PI * 5) * 0.45 * (1 - u * 0.4);
    refs.paddle.position.y = 0.55 + Math.sin(u * Math.PI * 4) * 0.04 * (1 - u);
    refs.paddle.rotation.x = Math.sin(u * Math.PI * 3) * 0.12 * (1 - u);
  } else {
    refs.paddle.rotation.z = Math.sin(t * 0.001) * 0.04;
    refs.paddle.position.y = 0.55;
    refs.paddle.rotation.x = 0;
  }

  return cue;
}
