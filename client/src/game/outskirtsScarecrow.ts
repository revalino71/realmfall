import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ragged scarecrow on the pine ridge — cloth flaps and wood creaks in the wind. */
const CROW = { x: -16, z: 48 };

export function outskirtsScarecrowProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CROW.x, playerZ - CROW.z);
}

export interface OutskirtsScarecrowRefs {
  root: TransformNode;
  torso: TransformNode;
  arms: TransformNode;
  nextFlapAt: number;
  flappingUntil: number;
}

/** Cross-pole scarecrow with sack head and flapping sleeves. */
export function createOutskirtsScarecrow(scene: Scene): OutskirtsScarecrowRefs {
  const wood = new StandardMaterial("outskirtsScareWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const cloth = new StandardMaterial("outskirtsScareClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#6a5038");
  cloth.emissiveColor = Color3.FromHexString("#3a2818").scale(0.1);

  const sack = new StandardMaterial("outskirtsScareSackMat", scene);
  sack.diffuseColor = Color3.FromHexString("#c0a878");
  sack.emissiveColor = Color3.FromHexString("#806040").scale(0.12);

  const straw = new StandardMaterial("outskirtsScareStrawMat", scene);
  straw.diffuseColor = Color3.FromHexString("#c8a840");
  straw.emissiveColor = Color3.FromHexString("#806020").scale(0.1);

  const root = new TransformNode("outskirtsScarecrowRoot", scene);
  root.position = new Vector3(CROW.x, 0, CROW.z);
  root.rotation.y = 0.5;

  const pole = MeshBuilder.CreateCylinder("outskirtsScarePole", {
    height: 2.4, diameter: 0.1, tessellation: 6,
  }, scene);
  pole.position.y = 1.2;
  pole.parent = root;
  pole.material = wood;
  pole.isPickable = false;

  const torso = new TransformNode("outskirtsScareTorso", scene);
  torso.parent = root;
  torso.position.set(0, 1.55, 0);

  const body = MeshBuilder.CreateBox("outskirtsScareBody", {
    width: 0.55, height: 0.7, depth: 0.35,
  }, scene);
  body.parent = torso;
  body.material = cloth;
  body.isPickable = false;

  const arms = new TransformNode("outskirtsScareArms", scene);
  arms.parent = torso;
  arms.position.set(0, 0.15, 0);

  const cross = MeshBuilder.CreateCylinder("outskirtsScareCross", {
    height: 1.4, diameter: 0.07, tessellation: 5,
  }, scene);
  cross.rotation.z = Math.PI / 2;
  cross.parent = arms;
  cross.material = wood;
  cross.isPickable = false;

  for (const side of [-1, 1]) {
    const sleeve = MeshBuilder.CreateBox(`outskirtsScareSleeve_${side}`, {
      width: 0.35, height: 0.45, depth: 0.2,
    }, scene);
    sleeve.position.set(side * 0.55, -0.15, 0);
    sleeve.parent = arms;
    sleeve.material = cloth;
    sleeve.isPickable = false;

    const tuft = MeshBuilder.CreateCylinder(`outskirtsScareStraw_${side}`, {
      height: 0.25, diameterTop: 0.02, diameterBottom: 0.08, tessellation: 4,
    }, scene);
    tuft.position.set(side * 0.75, -0.35, 0);
    tuft.rotation.z = side * 0.4;
    tuft.parent = arms;
    tuft.material = straw;
    tuft.isPickable = false;
  }

  const head = MeshBuilder.CreateSphere("outskirtsScareHead", {
    diameter: 0.38, segments: 8,
  }, scene);
  head.position.set(0, 0.55, 0);
  head.scaling.y = 1.15;
  head.parent = torso;
  head.material = sack;
  head.isPickable = false;

  // Eyes
  for (const ox of [-0.08, 0.08]) {
    const eye = MeshBuilder.CreateSphere(`outskirtsScareEye_${ox}`, {
      diameter: 0.05, segments: 4,
    }, scene);
    eye.position.set(ox, 0.58, 0.16);
    eye.parent = torso;
    eye.material = wood;
    eye.isPickable = false;
  }

  return {
    root,
    torso,
    arms,
    nextFlapAt: performance.now() + 3500 + Math.random() * 4500,
    flappingUntil: 0,
  };
}

/** Returns true when a nearby cloth flap / creak just started (for SFX). */
export function updateOutskirtsScarecrow(
  refs: OutskirtsScarecrowRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsScarecrowProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.torso.rotation.z = Math.sin(t * 0.0005) * 0.04;
    refs.arms.rotation.z = Math.sin(t * 0.0007) * 0.05;
    return false;
  }

  if (now >= refs.nextFlapAt) {
    refs.flappingUntil = now + 800;
    refs.nextFlapAt = now + 7500 + Math.random() * 13000;
    if (dist < 15) cue = true;
  }

  if (now < refs.flappingUntil) {
    const u = 1 - (refs.flappingUntil - now) / 800;
    refs.torso.rotation.z = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
    refs.arms.rotation.z = Math.sin(u * Math.PI * 5) * 0.2 * (1 - u);
    refs.arms.rotation.x = Math.sin(u * Math.PI * 3) * 0.1 * (1 - u);
    refs.root.rotation.y = 0.5 + Math.sin(u * Math.PI * 2) * 0.08 * (1 - u);
  } else {
    refs.torso.rotation.z = Math.sin(t * 0.001) * 0.06;
    refs.arms.rotation.z = Math.sin(t * 0.0012 + 1) * 0.08;
    refs.arms.rotation.x = Math.sin(t * 0.0009) * 0.03;
    refs.root.rotation.y = 0.5 + Math.sin(t * 0.0004) * 0.03;
  }

  return cue;
}
