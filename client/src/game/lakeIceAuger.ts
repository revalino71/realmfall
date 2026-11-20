import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Hand ice auger by a fishing hole — bit scrapes when the wind turns it. */
const AUGER = { x: 68.5, z: 52.0 };

export function lakeIceAugerProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - AUGER.x, playerZ - AUGER.z);
}

/** 0–1 for soft HUD wash near ice auger. */
export function lakeIceAugerStrength(playerX: number, playerZ: number): number {
  const d = lakeIceAugerProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface LakeIceAugerRefs {
  root: TransformNode;
  shaft: TransformNode;
  nextScrapeAt: number;
  scrapingUntil: number;
}

/** Spiral ice auger planted in a hole — distinct from crack plate / fishing stool. */
export function createLakeIceAuger(scene: Scene): LakeIceAugerRefs {
  const wood = new StandardMaterial("lakeIceAugerWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const steel = new StandardMaterial("lakeIceAugerSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.45);

  const ice = new StandardMaterial("lakeIceAugerIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.7;

  const root = new TransformNode("lakeIceAugerRoot", scene);
  root.position = new Vector3(AUGER.x, 0.05, AUGER.z);
  root.rotation.y = -0.6;

  // Ice hole ring
  const hole = MeshBuilder.CreateTorus("lakeIceAugerHole", {
    diameter: 0.45, thickness: 0.08, tessellation: 14,
  }, scene);
  hole.position.y = 0.04;
  hole.rotation.x = Math.PI / 2;
  hole.parent = root;
  hole.material = ice;
  hole.isPickable = false;

  const shaft = new TransformNode("lakeIceAugerShaft", scene);
  shaft.parent = root;
  shaft.position.y = 0.1;
  shaft.rotation.z = 0.15;

  const pole = MeshBuilder.CreateCylinder("lakeIceAugerPole", {
    height: 1.1, diameter: 0.05, tessellation: 6,
  }, scene);
  pole.position.y = 0.55;
  pole.parent = shaft;
  pole.material = wood;
  pole.isPickable = false;

  // T-handle
  const handle = MeshBuilder.CreateCylinder("lakeIceAugerHandle", {
    height: 0.4, diameter: 0.04, tessellation: 6,
  }, scene);
  handle.rotation.z = Math.PI / 2;
  handle.position.y = 1.1;
  handle.parent = shaft;
  handle.material = wood;
  handle.isPickable = false;

  // Spiral bit
  for (let i = 0; i < 4; i++) {
    const flight = MeshBuilder.CreateBox(`lakeIceAugerFlight_${i}`, {
      width: 0.18, height: 0.03, depth: 0.08,
    }, scene);
    flight.position.y = 0.05 + i * 0.1;
    flight.rotation.y = i * 0.8;
    flight.parent = shaft;
    flight.material = steel;
    flight.isPickable = false;
  }

  const tip = MeshBuilder.CreateCylinder("lakeIceAugerTip", {
    height: 0.12, diameterTop: 0.01, diameterBottom: 0.06, tessellation: 5,
  }, scene);
  tip.position.y = -0.05;
  tip.parent = shaft;
  tip.material = steel;
  tip.isPickable = false;

  return {
    root,
    shaft,
    nextScrapeAt: performance.now() + 3500 + Math.random() * 4500,
    scrapingUntil: 0,
  };
}

/** Returns true when a nearby auger scrape just started (for SFX). */
export function updateLakeIceAuger(
  refs: LakeIceAugerRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceAugerProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.shaft.rotation.y = Math.sin(t * 0.0004) * 0.05;
    return false;
  }

  if (now >= refs.nextScrapeAt) {
    refs.scrapingUntil = now + 800;
    refs.nextScrapeAt = now + 8000 + Math.random() * 14000;
    if (dist < 12) cue = true;
  }

  if (now < refs.scrapingUntil) {
    const u = 1 - (refs.scrapingUntil - now) / 800;
    refs.shaft.rotation.y = u * Math.PI * 3;
    refs.shaft.position.y = 0.1 + Math.sin(u * Math.PI) * 0.06;
    refs.shaft.rotation.z = 0.15 + Math.sin(u * Math.PI * 4) * 0.05 * (1 - u);
  } else {
    refs.shaft.rotation.y = Math.sin(t * 0.0008) * 0.1;
    refs.shaft.position.y = 0.1;
    refs.shaft.rotation.z = 0.15;
  }

  return cue;
}
