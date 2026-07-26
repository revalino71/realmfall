import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Abandoned ice saw half-buried in the frozen lake. */
const SAW = { x: 66, z: 52 };

export function lakeIceSawProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SAW.x, playerZ - SAW.z);
}

export interface LakeIceSawRefs {
  root: TransformNode;
  blade: Mesh;
  nextScrapeAt: number;
  scrapingUntil: number;
}

/** Long toothed ice saw — wind rocks it with a metallic scrape. */
export function createLakeIceSaw(scene: Scene): LakeIceSawRefs {
  const wood = new StandardMaterial("lakeIceSawWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a20");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const steel = new StandardMaterial("lakeIceSawSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#8a9098");
  steel.emissiveColor = Color3.FromHexString("#a8b0b8").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0e8f0").scale(0.55);
  steel.specularPower = 64;

  const ice = new StandardMaterial("lakeIceSawIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a8c8e0");
  ice.emissiveColor = Color3.FromHexString("#6a90b0").scale(0.15);
  ice.alpha = 0.8;

  const root = new TransformNode("lakeIceSawRoot", scene);
  root.position = new Vector3(SAW.x, 0.05, SAW.z);
  root.rotation.y = -0.9;
  root.rotation.z = 0.45;

  // Cut groove in ice
  const groove = MeshBuilder.CreateBox("lakeIceSawGroove", {
    width: 0.08, height: 0.04, depth: 1.4,
  }, scene);
  groove.position.set(0, 0.02, 0.2);
  groove.rotation.z = -0.45;
  groove.parent = root;
  groove.material = ice;
  groove.isPickable = false;

  const handle = MeshBuilder.CreateBox("lakeIceSawHandle", {
    width: 0.08, height: 0.55, depth: 0.1,
  }, scene);
  handle.position.set(0, 0.55, -0.35);
  handle.parent = root;
  handle.material = wood;
  handle.isPickable = false;

  const grip = MeshBuilder.CreateCylinder("lakeIceSawGrip", {
    height: 0.35, diameter: 0.08, tessellation: 6,
  }, scene);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0, 0.85, -0.35);
  grip.parent = root;
  grip.material = wood;
  grip.isPickable = false;

  const blade = MeshBuilder.CreateBox("lakeIceSawBlade", {
    width: 0.04, height: 0.12, depth: 1.5,
  }, scene);
  blade.position.set(0, 0.25, 0.35);
  blade.parent = root;
  blade.material = steel;
  blade.isPickable = false;

  // Teeth
  for (let i = 0; i < 8; i++) {
    const tooth = MeshBuilder.CreateCylinder(`lakeIceSawTooth_${i}`, {
      height: 0.08, diameterTop: 0.01, diameterBottom: 0.05, tessellation: 3,
    }, scene);
    tooth.rotation.x = Math.PI / 2;
    tooth.position.set(0, 0.16, -0.2 + i * 0.16);
    tooth.parent = root;
    tooth.material = steel;
    tooth.isPickable = false;
  }

  return {
    root,
    blade,
    nextScrapeAt: performance.now() + 3000 + Math.random() * 4000,
    scrapingUntil: 0,
  };
}

/** Returns true when a nearby saw scrape just started (for SFX). */
export function updateLakeIceSaw(
  refs: LakeIceSawRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceSawProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.root.rotation.z = 0.45 + Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextScrapeAt) {
    refs.scrapingUntil = now + 700;
    refs.nextScrapeAt = now + 7000 + Math.random() * 12000;
    if (dist < 13) cue = true;
  }

  if (now < refs.scrapingUntil) {
    const u = 1 - (refs.scrapingUntil - now) / 700;
    refs.root.rotation.z = 0.45 + Math.sin(u * Math.PI * 4) * 0.08 * (1 - u);
    refs.root.position.y = 0.05 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.03;
    const mat = refs.blade.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#c0d0e0").scale(0.15 + Math.sin(u * Math.PI) * 0.3);
  } else {
    refs.root.rotation.z = 0.45 + Math.sin(t * 0.0009) * 0.035;
    refs.root.position.y = 0.05;
    const mat = refs.blade.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#a8b0b8").scale(0.18);
  }

  return cue;
}
