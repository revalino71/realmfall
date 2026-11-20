import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Carved ice throne on the glacier ridge — rings when wind shears the back. */
const THRONE = { x: -60, z: 78 };

export function glacierIceThroneProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - THRONE.x, playerZ - THRONE.z);
}

/** 0–1 for soft HUD glint near throne ring. */
export function glacierIceThroneStrength(playerX: number, playerZ: number): number {
  const d = glacierIceThroneProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierIceThroneRefs {
  root: TransformNode;
  back: Mesh;
  nextRingAt: number;
  ringingUntil: number;
}

/** High-backed ice seat with crystalline fins that shimmer on ring. */
export function createGlacierIceThrone(scene: Scene): GlacierIceThroneRefs {
  const ice = new StandardMaterial("glacierThroneIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a8d0e8");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.55);
  ice.alpha = 0.8;

  const deep = new StandardMaterial("glacierThroneDeepMat", scene);
  deep.diffuseColor = Color3.FromHexString("#507090");
  deep.emissiveColor = Color3.FromHexString("#306080").scale(0.2);
  deep.alpha = 0.9;

  const root = new TransformNode("glacierIceThroneRoot", scene);
  root.position = new Vector3(THRONE.x, 0.1, THRONE.z);
  root.rotation.y = 0.8;

  const seat = MeshBuilder.CreateBox("glacierThroneSeat", {
    width: 0.9, height: 0.2, depth: 0.7,
  }, scene);
  seat.position.y = 0.45;
  seat.parent = root;
  seat.material = ice;
  seat.isPickable = false;

  // Arms
  for (const ox of [-0.5, 0.5]) {
    const arm = MeshBuilder.CreateBox(`glacierThroneArm_${ox}`, {
      width: 0.12, height: 0.35, depth: 0.55,
    }, scene);
    arm.position.set(ox, 0.55, 0.05);
    arm.parent = root;
    arm.material = ice;
    arm.isPickable = false;
  }

  const back = MeshBuilder.CreateBox("glacierThroneBack", {
    width: 0.95, height: 1.2, depth: 0.15,
  }, scene);
  back.position.set(0, 1.1, -0.3);
  back.parent = root;
  back.material = deep;
  back.isPickable = false;

  // Spire fins
  for (let i = 0; i < 3; i++) {
    const fin = MeshBuilder.CreateCylinder(`glacierThroneFin_${i}`, {
      height: 0.5 + i * 0.15,
      diameterTop: 0.02,
      diameterBottom: 0.12,
      tessellation: 5,
    }, scene);
    fin.position.set(-0.3 + i * 0.3, 1.85 + i * 0.05, -0.3);
    fin.parent = root;
    fin.material = ice;
    fin.isPickable = false;
  }

  // Base dais
  const dais = MeshBuilder.CreateCylinder("glacierThroneDais", {
    height: 0.15, diameter: 1.4, tessellation: 10,
  }, scene);
  dais.position.y = 0.08;
  dais.parent = root;
  dais.material = ice;
  dais.isPickable = false;

  return {
    root,
    back,
    nextRingAt: performance.now() + 3500 + Math.random() * 4500,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby throne ring just started (for SFX). */
export function updateGlacierIceThrone(
  refs: GlacierIceThroneRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceThroneProximity(playerX, playerZ);
  const near = dist < 26;
  const mat = refs.back.material as StandardMaterial;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.015;
    if (mat) mat.emissiveColor = Color3.FromHexString("#306080").scale(0.2);
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 700;
    refs.nextRingAt = now + 8000 + Math.random() * 14000;
    if (dist < 14) cue = true;
  }

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 700;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.05 * (1 - u);
    refs.back.rotation.x = Math.sin(u * Math.PI * 5) * 0.04 * (1 - u);
    if (mat) mat.emissiveColor = Color3.FromHexString("#90d0f0").scale(0.25 + Math.sin(u * Math.PI) * 0.4);
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0008) * 0.02;
    refs.back.rotation.x = 0;
    if (mat) mat.emissiveColor = Color3.FromHexString("#306080").scale(0.22 + Math.sin(t * 0.002) * 0.08);
  }

  return cue;
}
