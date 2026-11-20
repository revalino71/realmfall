import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Bait bucket by the ice hut — worms slosh when the ice trembles. */
const BAIT = { x: 71.8, z: 54.2 };

export function lakeBaitBucketProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BAIT.x, playerZ - BAIT.z);
}

/** 0–1 for soft HUD wash near bait bucket. */
export function lakeBaitBucketStrength(playerX: number, playerZ: number): number {
  const d = lakeBaitBucketProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface LakeBaitBucketRefs {
  root: TransformNode;
  water: Mesh;
  nextSloshAt: number;
  sloshingUntil: number;
}

/** Small tin bait pail with murky water — distinct from glacier ice bucket. */
export function createLakeBaitBucket(scene: Scene): LakeBaitBucketRefs {
  const tin = new StandardMaterial("lakeBaitBucketTinMat", scene);
  tin.diffuseColor = Color3.FromHexString("#6a6858");
  tin.emissiveColor = Color3.FromHexString("#3a3830").scale(0.12);
  tin.specularColor = Color3.FromHexString("#a0a090").scale(0.35);

  const wood = new StandardMaterial("lakeBaitBucketWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const murk = new StandardMaterial("lakeBaitBucketMurkMat", scene);
  murk.diffuseColor = Color3.FromHexString("#4a6040");
  murk.emissiveColor = Color3.FromHexString("#2a3820").scale(0.15);
  murk.alpha = 0.75;

  const ice = new StandardMaterial("lakeBaitBucketIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.15);
  ice.alpha = 0.6;

  const root = new TransformNode("lakeBaitBucketRoot", scene);
  root.position = new Vector3(BAIT.x, 0.08, BAIT.z);
  root.rotation.y = 0.7;

  // Ice pad
  const pad = MeshBuilder.CreateCylinder("lakeBaitBucketPad", {
    height: 0.06, diameter: 0.45, tessellation: 10,
  }, scene);
  pad.position.y = 0.03;
  pad.parent = root;
  pad.material = ice;
  pad.isPickable = false;

  const pail = MeshBuilder.CreateCylinder("lakeBaitBucketPail", {
    height: 0.35, diameterTop: 0.28, diameterBottom: 0.24, tessellation: 10,
  }, scene);
  pail.position.y = 0.22;
  pail.parent = root;
  pail.material = tin;
  pail.isPickable = false;

  // Bail
  const bail = MeshBuilder.CreateTorus("lakeBaitBucketBail", {
    diameter: 0.26, thickness: 0.02, tessellation: 10,
  }, scene);
  bail.position.y = 0.42;
  bail.scaling.y = 0.65;
  bail.parent = root;
  bail.material = tin;
  bail.isPickable = false;

  const water = MeshBuilder.CreateCylinder("lakeBaitBucketWater", {
    height: 0.08, diameter: 0.22, tessellation: 10,
  }, scene);
  water.position.y = 0.28;
  water.parent = root;
  water.material = murk;
  water.isPickable = false;

  // Lid half-open
  const lid = MeshBuilder.CreateCylinder("lakeBaitBucketLid", {
    height: 0.03, diameter: 0.26, tessellation: 10,
  }, scene);
  lid.position.set(0.12, 0.42, 0);
  lid.rotation.z = 0.6;
  lid.parent = root;
  lid.material = wood;
  lid.isPickable = false;

  return {
    root,
    water,
    nextSloshAt: performance.now() + 3500 + Math.random() * 4500,
    sloshingUntil: 0,
  };
}

/** Returns true when a nearby bait slosh just started (for SFX). */
export function updateLakeBaitBucket(
  refs: LakeBaitBucketRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeBaitBucketProximity(playerX, playerZ);
  const near = dist < 20;
  const mat = refs.water.material as StandardMaterial;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.01;
    return false;
  }

  if (now >= refs.nextSloshAt) {
    refs.sloshingUntil = now + 700;
    refs.nextSloshAt = now + 8000 + Math.random() * 14000;
    if (dist < 12) cue = true;
  }

  if (now < refs.sloshingUntil) {
    const u = 1 - (refs.sloshingUntil - now) / 700;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
    refs.root.rotation.x = Math.sin(u * Math.PI * 3) * 0.06 * (1 - u);
    refs.water.scaling.x = 1 + Math.sin(u * Math.PI * 5) * 0.15 * (1 - u);
    refs.water.scaling.z = 1 + Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
    if (mat) mat.emissiveColor = Color3.FromHexString("#3a5030").scale(0.15 + Math.sin(u * Math.PI) * 0.2);
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0009) * 0.025;
    refs.root.rotation.x = Math.sin(t * 0.0006) * 0.015;
    refs.water.scaling.x = 1 + Math.sin(t * 0.002) * 0.03;
    refs.water.scaling.z = 1;
    if (mat) mat.emissiveColor = Color3.FromHexString("#2a3820").scale(0.15);
  }

  return cue;
}
