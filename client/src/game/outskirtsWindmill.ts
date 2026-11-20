import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Small ridge windmill — sails creak as they turn in the pine wind. */
const MILL = { x: -18, z: 42 };

export function outskirtsWindmillProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - MILL.x, playerZ - MILL.z);
}

/** 0–1 for soft HUD wash near windmill creak. */
export function outskirtsWindmillStrength(playerX: number, playerZ: number): number {
  const d = outskirtsWindmillProximity(playerX, playerZ);
  return d < 20 ? 1 - d / 20 : 0;
}

export interface OutskirtsWindmillRefs {
  root: TransformNode;
  sails: TransformNode;
  nextCreakAt: number;
  creakingUntil: number;
}

/** Tower mill with four sails that spin and creak on gusts. */
export function createOutskirtsWindmill(scene: Scene): OutskirtsWindmillRefs {
  const wood = new StandardMaterial("outskirtsMillWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const sail = new StandardMaterial("outskirtsMillSailMat", scene);
  sail.diffuseColor = Color3.FromHexString("#c8b8a0");
  sail.emissiveColor = Color3.FromHexString("#806850").scale(0.1);

  const stone = new StandardMaterial("outskirtsMillStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#6a6870");
  stone.emissiveColor = Color3.FromHexString("#3a3840").scale(0.1);

  const root = new TransformNode("outskirtsWindmillRoot", scene);
  root.position = new Vector3(MILL.x, 0, MILL.z);
  root.rotation.y = 0.4;

  const base = MeshBuilder.CreateCylinder("outskirtsMillBase", {
    height: 0.3, diameter: 1.2, tessellation: 10,
  }, scene);
  base.position.y = 0.15;
  base.parent = root;
  base.material = stone;
  base.isPickable = false;

  const tower = MeshBuilder.CreateCylinder("outskirtsMillTower", {
    height: 2.4, diameterTop: 0.55, diameterBottom: 0.85, tessellation: 10,
  }, scene);
  tower.position.y = 1.4;
  tower.parent = root;
  tower.material = wood;
  tower.isPickable = false;

  const cap = MeshBuilder.CreateSphere("outskirtsMillCap", {
    diameter: 0.7, segments: 8,
  }, scene);
  cap.scaling.y = 0.6;
  cap.position.y = 2.7;
  cap.parent = root;
  cap.material = wood;
  cap.isPickable = false;

  const hub = MeshBuilder.CreateSphere("outskirtsMillHub", {
    diameter: 0.2, segments: 6,
  }, scene);
  hub.position.set(0, 2.3, 0.4);
  hub.parent = root;
  hub.material = wood;
  hub.isPickable = false;

  const sails = new TransformNode("outskirtsMillSailsPivot", scene);
  sails.parent = root;
  sails.position.set(0, 2.3, 0.4);

  for (let i = 0; i < 4; i++) {
    const arm = new TransformNode(`outskirtsMillArm_${i}`, scene);
    arm.parent = sails;
    arm.rotation.z = (i / 4) * Math.PI * 2;

    const spar = MeshBuilder.CreateBox(`outskirtsMillSpar_${i}`, {
      width: 0.08, height: 1.4, depth: 0.06,
    }, scene);
    spar.position.y = 0.7;
    spar.parent = arm;
    spar.material = wood;
    spar.isPickable = false;

    const cloth = MeshBuilder.CreateBox(`outskirtsMillCloth_${i}`, {
      width: 0.35, height: 1.0, depth: 0.02,
    }, scene);
    cloth.position.set(0.12, 0.75, 0);
    cloth.parent = arm;
    cloth.material = sail;
    cloth.isPickable = false;
  }

  return {
    root,
    sails,
    nextCreakAt: performance.now() + 2500 + Math.random() * 3500,
    creakingUntil: 0,
  };
}

/** Returns true when a nearby sail creak just started (for SFX). */
export function updateOutskirtsWindmill(
  refs: OutskirtsWindmillRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsWindmillProximity(playerX, playerZ);
  const near = dist < 30;

  // Always spin slowly when near enough to animate
  const spinRate = near ? 0.012 : 0.004;
  refs.sails.rotation.z += spinRate;

  if (!near) {
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakingUntil = now + 600;
    refs.nextCreakAt = now + 6500 + Math.random() * 11000;
    if (dist < 16) cue = true;
  }

  if (now < refs.creakingUntil) {
    const u = 1 - (refs.creakingUntil - now) / 600;
    refs.sails.rotation.z += 0.03 * Math.sin(u * Math.PI);
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.025 * (1 - u);
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
  }

  return cue;
}
