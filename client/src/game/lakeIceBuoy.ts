import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Marker buoy frozen into the lake — bobs and groans against the ice. */
const BUOY = { x: 75, z: 48 };

export function lakeIceBuoyProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BUOY.x, playerZ - BUOY.z);
}

/** 0–1 for soft HUD flash near groaning buoy. */
export function lakeIceBuoyStrength(playerX: number, playerZ: number): number {
  const d = lakeIceBuoyProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIceBuoyRefs {
  root: TransformNode;
  float: Mesh;
  mast: Mesh;
  nextGroanAt: number;
  groaningUntil: number;
}

/** Red-band buoy with frost mast, bobbing in a thin-ice pocket. */
export function createLakeIceBuoy(scene: Scene): LakeIceBuoyRefs {
  const wood = new StandardMaterial("lakeIceBuoyWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#8a3020");
  wood.emissiveColor = Color3.FromHexString("#4a1810").scale(0.15);

  const band = new StandardMaterial("lakeIceBuoyBandMat", scene);
  band.diffuseColor = Color3.FromHexString("#e0e0e0");
  band.emissiveColor = Color3.FromHexString("#a0a0a0").scale(0.12);

  const ice = new StandardMaterial("lakeIceBuoyIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.7;

  const steel = new StandardMaterial("lakeIceBuoySteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#6a7080");
  steel.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#d0d8e0").scale(0.4);

  const root = new TransformNode("lakeIceBuoyRoot", scene);
  root.position = new Vector3(BUOY.x, 0.08, BUOY.z);

  const float = MeshBuilder.CreateSphere("lakeIceBuoyFloat", {
    diameter: 0.55, segments: 8,
  }, scene);
  float.scaling.y = 0.85;
  float.position.y = 0.28;
  float.parent = root;
  float.material = wood;
  float.isPickable = false;

  const stripe = MeshBuilder.CreateTorus("lakeIceBuoyStripe", {
    diameter: 0.5, thickness: 0.06, tessellation: 12,
  }, scene);
  stripe.position.y = 0.3;
  stripe.rotation.x = Math.PI / 2;
  stripe.parent = root;
  stripe.material = band;
  stripe.isPickable = false;

  const mast = MeshBuilder.CreateCylinder("lakeIceBuoyMast", {
    height: 0.7, diameter: 0.05, tessellation: 5,
  }, scene);
  mast.position.y = 0.7;
  mast.parent = root;
  mast.material = steel;
  mast.isPickable = false;

  const tip = MeshBuilder.CreateSphere("lakeIceBuoyTip", {
    diameter: 0.12, segments: 5,
  }, scene);
  tip.position.y = 1.1;
  tip.parent = root;
  tip.material = band;
  tip.isPickable = false;

  // Ice collar
  const collar = MeshBuilder.CreateCylinder("lakeIceBuoyCollar", {
    height: 0.08, diameter: 0.9, tessellation: 12,
  }, scene);
  collar.position.y = 0.04;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  return {
    root,
    float,
    mast,
    nextGroanAt: performance.now() + 3500 + Math.random() * 4500,
    groaningUntil: 0,
  };
}

/** Returns true when a nearby buoy groan just started (for SFX). */
export function updateLakeIceBuoy(
  refs: LakeIceBuoyRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceBuoyProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.root.position.y = 0.08;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.03;
    return false;
  }

  if (now >= refs.nextGroanAt) {
    refs.groaningUntil = now + 700;
    refs.nextGroanAt = now + 7000 + Math.random() * 12000;
    if (dist < 13) cue = true;
  }

  if (now < refs.groaningUntil) {
    const u = 1 - (refs.groaningUntil - now) / 700;
    refs.root.position.y = 0.08 + Math.sin(u * Math.PI) * 0.1;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.12 * (1 - u);
    refs.root.rotation.x = Math.sin(u * Math.PI * 2.5) * 0.08 * (1 - u);
    const mat = refs.float.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#6a2820").scale(0.15 + Math.sin(u * Math.PI) * 0.2);
  } else {
    refs.root.position.y = 0.08 + Math.sin(t * 0.0012) * 0.04;
    refs.root.rotation.z = Math.sin(t * 0.0009) * 0.05;
    refs.root.rotation.x = Math.sin(t * 0.0007 + 1) * 0.03;
    const mat = refs.float.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#4a1810").scale(0.15);
  }

  return cue;
}
