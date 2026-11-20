import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Tiny birdhouse on a pine-path post — soft chirps when a bird settles. */
const HOUSE = { x: -15.5, z: 46.5 };

export function outskirtsBirdhouseProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HOUSE.x, playerZ - HOUSE.z);
}

/** 0–1 for soft HUD wash near birdhouse. */
export function outskirtsBirdhouseStrength(playerX: number, playerZ: number): number {
  const d = outskirtsBirdhouseProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface OutskirtsBirdhouseRefs {
  root: TransformNode;
  house: TransformNode;
  nextChirpAt: number;
  chirpingUntil: number;
}

/** Wooden birdhouse with snow-capped roof — distinct from crow flap / owl props. */
export function createOutskirtsBirdhouse(scene: Scene): OutskirtsBirdhouseRefs {
  const wood = new StandardMaterial("outskirtsBirdhouseWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a5038");
  wood.emissiveColor = Color3.FromHexString("#3a2818").scale(0.12);

  const dark = new StandardMaterial("outskirtsBirdhouseDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#3a2818");
  dark.emissiveColor = Color3.FromHexString("#1a1008").scale(0.1);

  const snow = new StandardMaterial("outskirtsBirdhouseSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.18);

  const root = new TransformNode("outskirtsBirdhouseRoot", scene);
  root.position = new Vector3(HOUSE.x, 0, HOUSE.z);
  root.rotation.y = 0.4;

  const post = MeshBuilder.CreateCylinder("outskirtsBirdhousePost", {
    height: 2.0, diameter: 0.08, tessellation: 6,
  }, scene);
  post.position.y = 1.0;
  post.parent = root;
  post.material = wood;
  post.isPickable = false;

  const house = new TransformNode("outskirtsBirdhouseBody", scene);
  house.parent = root;
  house.position.set(0, 1.85, 0);

  const box = MeshBuilder.CreateBox("outskirtsBirdhouseBox", {
    width: 0.28, height: 0.28, depth: 0.28,
  }, scene);
  box.parent = house;
  box.material = wood;
  box.isPickable = false;

  const roof = MeshBuilder.CreateCylinder("outskirtsBirdhouseRoof", {
    height: 0.18, diameterTop: 0.02, diameterBottom: 0.4, tessellation: 4,
  }, scene);
  roof.position.y = 0.2;
  roof.rotation.y = Math.PI / 4;
  roof.parent = house;
  roof.material = dark;
  roof.isPickable = false;

  const cap = MeshBuilder.CreateCylinder("outskirtsBirdhouseCap", {
    height: 0.04, diameterTop: 0.02, diameterBottom: 0.38, tessellation: 4,
  }, scene);
  cap.position.y = 0.22;
  cap.rotation.y = Math.PI / 4;
  cap.parent = house;
  cap.material = snow;
  cap.isPickable = false;

  const hole = MeshBuilder.CreateSphere("outskirtsBirdhouseHole", {
    diameter: 0.08, segments: 6,
  }, scene);
  hole.position.set(0, 0.02, 0.14);
  hole.parent = house;
  hole.material = dark;
  hole.isPickable = false;

  const perch = MeshBuilder.CreateCylinder("outskirtsBirdhousePerch", {
    height: 0.12, diameter: 0.025, tessellation: 5,
  }, scene);
  perch.rotation.z = Math.PI / 2;
  perch.position.set(0, -0.06, 0.18);
  perch.parent = house;
  perch.material = wood;
  perch.isPickable = false;

  return {
    root,
    house,
    nextChirpAt: performance.now() + 4000 + Math.random() * 5000,
    chirpingUntil: 0,
  };
}

/** Returns true when a nearby birdhouse chirp just started (for SFX). */
export function updateOutskirtsBirdhouse(
  refs: OutskirtsBirdhouseRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsBirdhouseProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.house.rotation.y = Math.sin(t * 0.0004) * 0.02;
    return false;
  }

  if (now >= refs.nextChirpAt) {
    refs.chirpingUntil = now + 800;
    refs.nextChirpAt = now + 9000 + Math.random() * 15000;
    if (dist < 12) cue = true;
  }

  if (now < refs.chirpingUntil) {
    const u = 1 - (refs.chirpingUntil - now) / 800;
    refs.house.position.y = 1.85 + Math.sin(u * Math.PI * 6) * 0.02 * (1 - u);
    refs.house.rotation.z = Math.sin(u * Math.PI * 4) * 0.04 * (1 - u);
  } else {
    refs.house.position.y = 1.85;
    refs.house.rotation.z = 0;
    refs.house.rotation.y = Math.sin(t * 0.001) * 0.03;
  }

  return cue;
}
