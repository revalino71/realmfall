import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Pewter candle mold by the hearth — wax drips and the tin clinks when set. */
const MOLD = { x: 1.6, z: 6.4 };

export function hubCandleMoldProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - MOLD.x, playerZ - MOLD.z);
}

/** 0–1 for soft HUD amber wash near candle mold. */
export function hubCandleMoldStrength(playerX: number, playerZ: number): number {
  const d = hubCandleMoldProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubCandleMoldRefs {
  root: TransformNode;
  mold: TransformNode;
  wax: Mesh;
  nextPourAt: number;
  pouringUntil: number;
}

/** Multi-tube tin mold with warm wax pour animation. */
export function createHubCandleMold(scene: Scene): HubCandleMoldRefs {
  const wood = new StandardMaterial("hubCandleMoldWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const tin = new StandardMaterial("hubCandleMoldTinMat", scene);
  tin.diffuseColor = Color3.FromHexString("#8a9098");
  tin.emissiveColor = Color3.FromHexString("#606870").scale(0.15);
  tin.specularColor = Color3.FromHexString("#d0d8e0").scale(0.5);

  const waxMat = new StandardMaterial("hubCandleMoldWaxMat", scene);
  waxMat.diffuseColor = Color3.FromHexString("#e8d0a0");
  waxMat.emissiveColor = Color3.FromHexString("#c08040").scale(0.25);

  const root = new TransformNode("hubCandleMoldRoot", scene);
  root.position = new Vector3(MOLD.x, 0, MOLD.z);
  root.rotation.y = -0.4;

  const bench = MeshBuilder.CreateBox("hubCandleMoldBench", {
    width: 0.55, height: 0.06, depth: 0.4,
  }, scene);
  bench.position.y = 0.55;
  bench.parent = root;
  bench.material = wood;
  bench.isPickable = false;

  for (const [ox, oz] of [[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]] as const) {
    const leg = MeshBuilder.CreateBox(`hubCandleMoldLeg_${ox}_${oz}`, {
      width: 0.05, height: 0.52, depth: 0.05,
    }, scene);
    leg.position.set(ox, 0.26, oz);
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;
  }

  const mold = new TransformNode("hubCandleMoldBody", scene);
  mold.parent = root;
  mold.position.y = 0.58;

  // Frame
  const frame = MeshBuilder.CreateBox("hubCandleMoldFrame", {
    width: 0.42, height: 0.08, depth: 0.28,
  }, scene);
  frame.position.y = 0.04;
  frame.parent = mold;
  frame.material = tin;
  frame.isPickable = false;

  // Tubes
  for (let i = 0; i < 4; i++) {
    const tube = MeshBuilder.CreateCylinder(`hubCandleMoldTube_${i}`, {
      height: 0.35, diameter: 0.07, tessellation: 8,
    }, scene);
    tube.position.set(-0.12 + i * 0.08, 0.22, 0);
    tube.parent = mold;
    tube.material = tin;
    tube.isPickable = false;
  }

  const wax = MeshBuilder.CreateCylinder("hubCandleMoldWax", {
    height: 0.12, diameter: 0.05, tessellation: 6,
  }, scene);
  wax.position.set(0, 0.55, 0);
  wax.parent = root;
  wax.material = waxMat;
  wax.isPickable = false;
  wax.scaling.setAll(0.3);

  return {
    root,
    mold,
    wax,
    nextPourAt: performance.now() + 3500 + Math.random() * 4500,
    pouringUntil: 0,
  };
}

/** Returns true when a nearby wax pour / tin clink just started (for SFX). */
export function updateHubCandleMold(
  refs: HubCandleMoldRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubCandleMoldProximity(playerX, playerZ);
  const near = dist < 18;
  const waxMat = refs.wax.material as StandardMaterial;

  if (!near) {
    refs.wax.scaling.setAll(0.3);
    refs.mold.rotation.z = 0;
    return false;
  }

  if (now >= refs.nextPourAt) {
    refs.pouringUntil = now + 800;
    refs.nextPourAt = now + 7500 + Math.random() * 13000;
    if (dist < 10) cue = true;
  }

  if (now < refs.pouringUntil) {
    const u = 1 - (refs.pouringUntil - now) / 800;
    refs.mold.rotation.z = Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
    const s = 0.3 + Math.sin(u * Math.PI) * 1.4;
    refs.wax.scaling.set(s * 0.5, s, s * 0.5);
    refs.wax.position.y = 0.55 + u * 0.15;
    if (waxMat) waxMat.emissiveColor = Color3.FromHexString("#c08040").scale(0.25 + Math.sin(u * Math.PI) * 0.35);
  } else {
    refs.mold.rotation.z = Math.sin(t * 0.0006) * 0.01;
    refs.wax.scaling.setAll(0.3 + Math.sin(t * 0.002) * 0.05);
    refs.wax.position.y = 0.55;
    if (waxMat) waxMat.emissiveColor = Color3.FromHexString("#c08040").scale(0.25);
  }

  return cue;
}
