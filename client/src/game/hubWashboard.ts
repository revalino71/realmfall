import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Corrugated washboard by the laundry line — scrub scrape when someone works a shirt. */
const BOARD = { x: 5.6, z: 3.2 };

export function hubWashboardProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BOARD.x, playerZ - BOARD.z);
}

/** 0–1 for soft HUD wash near washboard. */
export function hubWashboardStrength(playerX: number, playerZ: number): number {
  const d = hubWashboardProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubWashboardRefs {
  root: TransformNode;
  scrub: TransformNode;
  nextScrubAt: number;
  scrubbingUntil: number;
}

/** Wooden washboard in a tub — distinct from laundry line flap. */
export function createHubWashboard(scene: Scene): HubWashboardRefs {
  const wood = new StandardMaterial("hubWashboardWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const zinc = new StandardMaterial("hubWashboardZincMat", scene);
  zinc.diffuseColor = Color3.FromHexString("#8a9098");
  zinc.emissiveColor = Color3.FromHexString("#606870").scale(0.15);
  zinc.specularColor = Color3.FromHexString("#d0d8e0").scale(0.4);

  const water = new StandardMaterial("hubWashboardWaterMat", scene);
  water.diffuseColor = Color3.FromHexString("#4a7090");
  water.emissiveColor = Color3.FromHexString("#2a4860").scale(0.15);
  water.alpha = 0.65;

  const cloth = new StandardMaterial("hubWashboardClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#c8c0a8");
  cloth.emissiveColor = Color3.FromHexString("#807860").scale(0.1);

  const root = new TransformNode("hubWashboardRoot", scene);
  root.position = new Vector3(BOARD.x, 0, BOARD.z);
  root.rotation.y = 0.5;

  const tub = MeshBuilder.CreateCylinder("hubWashboardTub", {
    height: 0.35, diameterTop: 0.55, diameterBottom: 0.5, tessellation: 12,
  }, scene);
  tub.position.y = 0.2;
  tub.parent = root;
  tub.material = wood;
  tub.isPickable = false;

  const surface = MeshBuilder.CreateCylinder("hubWashboardSurface", {
    height: 0.04, diameter: 0.48, tessellation: 12,
  }, scene);
  surface.position.y = 0.35;
  surface.parent = root;
  surface.material = water;
  surface.isPickable = false;

  // Board frame
  const frame = MeshBuilder.CreateBox("hubWashboardFrame", {
    width: 0.35, height: 0.55, depth: 0.04,
  }, scene);
  frame.position.set(0, 0.55, 0.05);
  frame.rotation.x = -0.35;
  frame.parent = root;
  frame.material = wood;
  frame.isPickable = false;

  // Corrugations
  for (let i = 0; i < 7; i++) {
    const rib = MeshBuilder.CreateBox(`hubWashboardRib_${i}`, {
      width: 0.3, height: 0.025, depth: 0.03,
    }, scene);
    rib.position.set(0, 0.4 + i * 0.055, 0.08 + i * 0.01);
    rib.rotation.x = -0.35;
    rib.parent = root;
    rib.material = zinc;
    rib.isPickable = false;
  }

  const scrub = new TransformNode("hubWashboardScrub", scene);
  scrub.parent = root;
  scrub.position.set(0, 0.55, 0.12);

  const rag = MeshBuilder.CreateBox("hubWashboardRag", {
    width: 0.18, height: 0.04, depth: 0.12,
  }, scene);
  rag.parent = scrub;
  rag.material = cloth;
  rag.isPickable = false;

  return {
    root,
    scrub,
    nextScrubAt: performance.now() + 3000 + Math.random() * 4000,
    scrubbingUntil: 0,
  };
}

/** Returns true when a nearby scrub scrape just started (for SFX). */
export function updateHubWashboard(
  refs: HubWashboardRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubWashboardProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.scrub.position.y = 0.55;
    return false;
  }

  if (now >= refs.nextScrubAt) {
    refs.scrubbingUntil = now + 750;
    refs.nextScrubAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.scrubbingUntil) {
    const u = 1 - (refs.scrubbingUntil - now) / 750;
    refs.scrub.position.y = 0.45 + Math.sin(u * Math.PI * 6) * 0.12;
    refs.scrub.position.x = Math.sin(u * Math.PI * 4) * 0.06 * (1 - u);
    refs.scrub.rotation.z = Math.sin(u * Math.PI * 5) * 0.15 * (1 - u);
  } else {
    refs.scrub.position.y = 0.55 + Math.sin(t * 0.001) * 0.01;
    refs.scrub.position.x = 0;
    refs.scrub.rotation.z = 0;
  }

  return cue;
}
