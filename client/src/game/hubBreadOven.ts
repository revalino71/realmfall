import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Clay bread oven by the kitchen — door opens with a warm crackle. */
const OVEN = { x: 1.2, z: 5.5 };

export function hubBreadOvenProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - OVEN.x, playerZ - OVEN.z);
}

/** 0–1 for soft HUD warmth near oven crackle. */
export function hubBreadOvenStrength(playerX: number, playerZ: number): number {
  const d = hubBreadOvenProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubBreadOvenRefs {
  root: TransformNode;
  door: TransformNode;
  glow: Mesh;
  nextBakeAt: number;
  bakingUntil: number;
}

/** Domed oven with iron door that peeks open and glows. */
export function createHubBreadOven(scene: Scene): HubBreadOvenRefs {
  const clay = new StandardMaterial("hubBreadOvenClayMat", scene);
  clay.diffuseColor = Color3.FromHexString("#6a4a38");
  clay.emissiveColor = Color3.FromHexString("#3a2818").scale(0.12);

  const iron = new StandardMaterial("hubBreadOvenIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#3a3a40");
  iron.emissiveColor = Color3.FromHexString("#202028").scale(0.1);
  iron.specularColor = Color3.FromHexString("#808090").scale(0.3);

  const glowMat = new StandardMaterial("hubBreadOvenGlowMat", scene);
  glowMat.diffuseColor = Color3.FromHexString("#ff8020");
  glowMat.emissiveColor = Color3.FromHexString("#ff6010").scale(0.55);
  glowMat.disableLighting = true;

  const root = new TransformNode("hubBreadOvenRoot", scene);
  root.position = new Vector3(OVEN.x, 0, OVEN.z);
  root.rotation.y = -0.4;

  const base = MeshBuilder.CreateCylinder("hubBreadOvenBase", {
    height: 0.35, diameter: 0.85, tessellation: 12,
  }, scene);
  base.position.y = 0.18;
  base.parent = root;
  base.material = clay;
  base.isPickable = false;

  const dome = MeshBuilder.CreateSphere("hubBreadOvenDome", {
    diameter: 0.8, segments: 10,
  }, scene);
  dome.scaling.y = 0.65;
  dome.position.y = 0.55;
  dome.parent = root;
  dome.material = clay;
  dome.isPickable = false;

  const chimney = MeshBuilder.CreateCylinder("hubBreadOvenChimney", {
    height: 0.35, diameter: 0.12, tessellation: 6,
  }, scene);
  chimney.position.set(-0.15, 0.95, -0.1);
  chimney.parent = root;
  chimney.material = clay;
  chimney.isPickable = false;

  const door = new TransformNode("hubBreadOvenDoorPivot", scene);
  door.parent = root;
  door.position.set(0.38, 0.35, 0.1);

  const doorMesh = MeshBuilder.CreateBox("hubBreadOvenDoor", {
    width: 0.08, height: 0.35, depth: 0.32,
  }, scene);
  doorMesh.position.x = 0.04;
  doorMesh.parent = door;
  doorMesh.material = iron;
  doorMesh.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubBreadOvenHandle", {
    width: 0.04, height: 0.04, depth: 0.12,
  }, scene);
  handle.position.set(0.1, 0, 0);
  handle.parent = door;
  handle.material = iron;
  handle.isPickable = false;

  const glow = MeshBuilder.CreateSphere("hubBreadOvenGlow", {
    diameter: 0.25, segments: 6,
  }, scene);
  glow.position.set(0.25, 0.35, 0.1);
  glow.parent = root;
  glow.material = glowMat;
  glow.isPickable = false;
  glow.scaling.setAll(0.3);

  // Loaves on the side
  for (let i = 0; i < 2; i++) {
    const loaf = MeshBuilder.CreateSphere(`hubBreadOvenLoaf_${i}`, {
      diameter: 0.18, segments: 5,
    }, scene);
    loaf.scaling.set(1.4, 0.6, 0.9);
    loaf.position.set(-0.35 + i * 0.2, 0.12, 0.4);
    loaf.parent = root;
    loaf.material = clay;
    loaf.isPickable = false;
  }

  return {
    root,
    door,
    glow,
    nextBakeAt: performance.now() + 3000 + Math.random() * 4000,
    bakingUntil: 0,
  };
}

/** Returns true when a nearby oven crackle just started (for SFX). */
export function updateHubBreadOven(
  refs: HubBreadOvenRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBreadOvenProximity(playerX, playerZ);
  const near = dist < 18;
  const mat = refs.glow.material as StandardMaterial;

  if (!near) {
    refs.door.rotation.y = 0;
    refs.glow.scaling.setAll(0.3);
    if (mat) mat.emissiveColor = Color3.FromHexString("#ff6010").scale(0.3);
    return false;
  }

  if (now >= refs.nextBakeAt) {
    refs.bakingUntil = now + 900;
    refs.nextBakeAt = now + 7500 + Math.random() * 13000;
    if (dist < 10) cue = true;
  }

  if (now < refs.bakingUntil) {
    const u = 1 - (refs.bakingUntil - now) / 900;
    refs.door.rotation.y = Math.sin(u * Math.PI) * 1.1;
    refs.glow.scaling.setAll(0.5 + Math.sin(u * Math.PI) * 1.2);
    if (mat) mat.emissiveColor = Color3.FromHexString("#ff8020").scale(0.4 + Math.sin(u * Math.PI) * 0.5);
  } else {
    refs.door.rotation.y = Math.sin(t * 0.0005) * 0.05;
    refs.glow.scaling.setAll(0.35 + Math.sin(t * 0.003) * 0.08);
    if (mat) mat.emissiveColor = Color3.FromHexString("#ff6010").scale(0.4 + Math.sin(t * 0.004) * 0.15);
  }

  return cue;
}
