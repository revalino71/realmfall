import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Flat whetstone by the forge — distinct from the spinning grindstone. */
const STONE = { x: -5.8, z: 4.4 };

export function hubSharpeningStoneProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STONE.x, playerZ - STONE.z);
}

export interface HubSharpeningStoneRefs {
  root: TransformNode;
  blade: TransformNode;
  nextStrokeAt: number;
  strokingUntil: number;
}

/** Bench whetstone with a knife that draws across it. */
export function createHubSharpeningStone(scene: Scene): HubSharpeningStoneRefs {
  const stone = new StandardMaterial("hubWhetStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#6a7080");
  stone.emissiveColor = Color3.FromHexString("#404858").scale(0.12);
  stone.specularColor = Color3.FromHexString("#a0a8b0").scale(0.3);

  const wood = new StandardMaterial("hubWhetWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const steel = new StandardMaterial("hubWhetSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#9aa0a8");
  steel.emissiveColor = Color3.FromHexString("#c0c8d0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e8f0f8").scale(0.55);

  const root = new TransformNode("hubSharpeningStoneRoot", scene);
  root.position = new Vector3(STONE.x, 0, STONE.z);
  root.rotation.y = -0.3;

  const bench = MeshBuilder.CreateBox("hubWhetBench", {
    width: 0.7, height: 0.5, depth: 0.4,
  }, scene);
  bench.position.y = 0.25;
  bench.parent = root;
  bench.material = wood;
  bench.isPickable = false;

  const block = MeshBuilder.CreateBox("hubWhetBlock", {
    width: 0.45, height: 0.08, depth: 0.18,
  }, scene);
  block.position.y = 0.54;
  block.parent = root;
  block.material = stone;
  block.isPickable = false;

  const blade = new TransformNode("hubWhetBladePivot", scene);
  blade.parent = root;
  blade.position.set(-0.15, 0.6, 0);

  const handle = MeshBuilder.CreateBox("hubWhetHandle", {
    width: 0.08, height: 0.06, depth: 0.22,
  }, scene);
  handle.position.set(0, 0, -0.2);
  handle.parent = blade;
  handle.material = wood;
  handle.isPickable = false;

  const edge = MeshBuilder.CreateBox("hubWhetEdge", {
    width: 0.04, height: 0.02, depth: 0.35,
  }, scene);
  edge.position.set(0, 0.01, 0.05);
  edge.parent = blade;
  edge.material = steel;
  edge.isPickable = false;

  return {
    root,
    blade,
    nextStrokeAt: performance.now() + 2500 + Math.random() * 3500,
    strokingUntil: 0,
  };
}

/** Returns true when a nearby sharpening stroke just started (for SFX). */
export function updateHubSharpeningStone(
  refs: HubSharpeningStoneRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubSharpeningStoneProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.blade.position.x = -0.15;
    return false;
  }

  if (now >= refs.nextStrokeAt) {
    refs.strokingUntil = now + 700;
    refs.nextStrokeAt = now + 5500 + Math.random() * 10000;
    if (dist < 10) cue = true;
  }

  if (now < refs.strokingUntil) {
    const u = 1 - (refs.strokingUntil - now) / 700;
    refs.blade.position.x = -0.15 + Math.sin(u * Math.PI) * 0.35;
    refs.blade.rotation.z = Math.sin(u * Math.PI * 2) * 0.08;
  } else {
    refs.blade.position.x = -0.15 + Math.sin(t * 0.0005) * 0.02;
    refs.blade.rotation.z = 0;
  }

  return cue;
}
