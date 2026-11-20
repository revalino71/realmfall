import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden snow shovel leaned in a drift — blade scrapes when the wind tips it. */
const SHOVEL = { x: -54.5, z: 65.5 };

export function glacierSnowShovelProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SHOVEL.x, playerZ - SHOVEL.z);
}

/** 0–1 for soft HUD ice flash near snow shovel. */
export function glacierSnowShovelStrength(playerX: number, playerZ: number): number {
  const d = glacierSnowShovelProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierSnowShovelRefs {
  root: TransformNode;
  shaft: TransformNode;
  nextScrapeAt: number;
  scrapingUntil: number;
}

/** Long-handled drift shovel with ice-rimmed blade. */
export function createGlacierSnowShovel(scene: Scene): GlacierSnowShovelRefs {
  const wood = new StandardMaterial("glacierSnowShovelWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const steel = new StandardMaterial("glacierSnowShovelSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);

  const snow = new StandardMaterial("glacierSnowShovelSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.2);

  const root = new TransformNode("glacierSnowShovelRoot", scene);
  root.position = new Vector3(SHOVEL.x, 0.05, SHOVEL.z);
  root.rotation.y = 0.55;

  // Drift base
  const drift = MeshBuilder.CreateSphere("glacierSnowShovelDrift", {
    diameter: 0.7, segments: 6,
  }, scene);
  drift.position.set(0.1, 0.1, 0.15);
  drift.scaling.set(1.1, 0.4, 0.9);
  drift.parent = root;
  drift.material = snow;
  drift.isPickable = false;

  const shaft = new TransformNode("glacierSnowShovelShaft", scene);
  shaft.parent = root;
  shaft.position.set(0, 0.15, 0);
  shaft.rotation.z = -0.55;
  shaft.rotation.x = 0.15;

  const handle = MeshBuilder.CreateCylinder("glacierSnowShovelHandle", {
    height: 1.1, diameter: 0.05, tessellation: 6,
  }, scene);
  handle.position.y = 0.55;
  handle.parent = shaft;
  handle.material = wood;
  handle.isPickable = false;

  const grip = MeshBuilder.CreateBox("glacierSnowShovelGrip", {
    width: 0.18, height: 0.04, depth: 0.04,
  }, scene);
  grip.position.y = 1.1;
  grip.parent = shaft;
  grip.material = wood;
  grip.isPickable = false;

  const blade = MeshBuilder.CreateBox("glacierSnowShovelBlade", {
    width: 0.35, height: 0.04, depth: 0.28,
  }, scene);
  blade.position.set(0, 0.02, 0.05);
  blade.parent = shaft;
  blade.material = steel;
  blade.isPickable = false;

  // Ice rim on blade
  const rim = MeshBuilder.CreateBox("glacierSnowShovelRim", {
    width: 0.38, height: 0.03, depth: 0.06,
  }, scene);
  rim.position.set(0, 0.04, 0.16);
  rim.parent = shaft;
  rim.material = snow;
  rim.isPickable = false;

  return {
    root,
    shaft,
    nextScrapeAt: performance.now() + 3500 + Math.random() * 4500,
    scrapingUntil: 0,
  };
}

/** Returns true when a nearby shovel scrape just started (for SFX). */
export function updateGlacierSnowShovel(
  refs: GlacierSnowShovelRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierSnowShovelProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.shaft.rotation.z = -0.55 + Math.sin(t * 0.0004) * 0.02;
    return false;
  }

  if (now >= refs.nextScrapeAt) {
    refs.scrapingUntil = now + 700;
    refs.nextScrapeAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.scrapingUntil) {
    const u = 1 - (refs.scrapingUntil - now) / 700;
    refs.shaft.rotation.z = -0.55 + Math.sin(u * Math.PI) * 0.35;
    refs.shaft.rotation.x = 0.15 + Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
    refs.shaft.position.y = 0.15 + Math.sin(u * Math.PI) * 0.06;
  } else {
    refs.shaft.rotation.z = -0.55 + Math.sin(t * 0.001) * 0.04;
    refs.shaft.rotation.x = 0.15 + Math.sin(t * 0.0007) * 0.02;
    refs.shaft.position.y = 0.15;
  }

  return cue;
}
