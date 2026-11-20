import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden loom by the laundry line — shuttle clicks as cloth advances. */
const LOOM = { x: 5.8, z: 4.8 };

export function hubLoomProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LOOM.x, playerZ - LOOM.z);
}

/** 0–1 for soft HUD wash near loom click. */
export function hubLoomStrength(playerX: number, playerZ: number): number {
  const d = hubLoomProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubLoomRefs {
  root: TransformNode;
  shuttle: TransformNode;
  heddle: TransformNode;
  nextWeaveAt: number;
  weavingUntil: number;
}

/** Upright loom with shuttle that slides and heddle that lifts. */
export function createHubLoom(scene: Scene): HubLoomRefs {
  const wood = new StandardMaterial("hubLoomWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const cloth = new StandardMaterial("hubLoomClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#8a7058");
  cloth.emissiveColor = Color3.FromHexString("#4a3828").scale(0.1);

  const thread = new StandardMaterial("hubLoomThreadMat", scene);
  thread.diffuseColor = Color3.FromHexString("#c0a880");
  thread.emissiveColor = Color3.FromHexString("#806040").scale(0.1);

  const root = new TransformNode("hubLoomRoot", scene);
  root.position = new Vector3(LOOM.x, 0, LOOM.z);
  root.rotation.y = -0.5;

  // Frame sides
  for (const ox of [-0.4, 0.4]) {
    const post = MeshBuilder.CreateBox(`hubLoomPost_${ox}`, {
      width: 0.08, height: 1.4, depth: 0.08,
    }, scene);
    post.position.set(ox, 0.7, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const top = MeshBuilder.CreateBox("hubLoomTop", {
    width: 0.9, height: 0.08, depth: 0.1,
  }, scene);
  top.position.y = 1.4;
  top.parent = root;
  top.material = wood;
  top.isPickable = false;

  const beam = MeshBuilder.CreateCylinder("hubLoomBeam", {
    height: 0.85, diameter: 0.1, tessellation: 8,
  }, scene);
  beam.rotation.z = Math.PI / 2;
  beam.position.set(0, 0.35, 0.15);
  beam.parent = root;
  beam.material = wood;
  beam.isPickable = false;

  // Warp cloth
  const warp = MeshBuilder.CreateBox("hubLoomWarp", {
    width: 0.7, height: 0.9, depth: 0.02,
  }, scene);
  warp.position.set(0, 0.85, 0);
  warp.parent = root;
  warp.material = cloth;
  warp.isPickable = false;

  const heddle = new TransformNode("hubLoomHeddlePivot", scene);
  heddle.parent = root;
  heddle.position.set(0, 0.9, 0.05);

  const heddleBar = MeshBuilder.CreateBox("hubLoomHeddle", {
    width: 0.75, height: 0.06, depth: 0.04,
  }, scene);
  heddleBar.parent = heddle;
  heddleBar.material = wood;
  heddleBar.isPickable = false;

  const shuttle = new TransformNode("hubLoomShuttlePivot", scene);
  shuttle.parent = root;
  shuttle.position.set(0, 0.75, 0.08);

  const shuttleBody = MeshBuilder.CreateBox("hubLoomShuttle", {
    width: 0.22, height: 0.04, depth: 0.06,
  }, scene);
  shuttleBody.parent = shuttle;
  shuttleBody.material = thread;
  shuttleBody.isPickable = false;

  return {
    root,
    shuttle,
    heddle,
    nextWeaveAt: performance.now() + 2800 + Math.random() * 4000,
    weavingUntil: 0,
  };
}

/** Returns true when a nearby weave click just started (for SFX). */
export function updateHubLoom(
  refs: HubLoomRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubLoomProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.shuttle.position.x = Math.sin(t * 0.0005) * 0.1;
    return false;
  }

  if (now >= refs.nextWeaveAt) {
    refs.weavingUntil = now + 700;
    refs.nextWeaveAt = now + 5500 + Math.random() * 10000;
    if (dist < 9) cue = true;
  }

  if (now < refs.weavingUntil) {
    const u = 1 - (refs.weavingUntil - now) / 700;
    refs.shuttle.position.x = Math.sin(u * Math.PI) * 0.55;
    refs.heddle.position.y = 0.9 + Math.sin(u * Math.PI) * 0.12;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.02 * (1 - u);
  } else {
    refs.shuttle.position.x = Math.sin(t * 0.0008) * 0.15;
    refs.heddle.position.y = 0.9 + Math.sin(t * 0.001) * 0.02;
    refs.root.rotation.z = 0;
  }

  return cue;
}
