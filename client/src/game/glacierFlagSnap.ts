import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Frozen war banner on the glacier ridge — snaps hard in the pass wind. */
const FLAG = { x: -54, z: 74 };

export function glacierFlagProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - FLAG.x, playerZ - FLAG.z);
}

export interface GlacierFlagSnapRefs {
  root: TransformNode;
  cloth: Mesh;
  nextSnapAt: number;
  snappingUntil: number;
}

/** Ice-rimed banner on a spar — sharp cloth snap gusts. */
export function createGlacierFlagSnap(scene: Scene): GlacierFlagSnapRefs {
  const wood = new StandardMaterial("glacierFlagWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.1);

  const cloth = new StandardMaterial("glacierFlagClothMat", scene);
  cloth.diffuseColor = Color3.FromHexString("#3a5070");
  cloth.emissiveColor = Color3.FromHexString("#204060").scale(0.18);
  cloth.backFaceCulling = false;

  const ice = new StandardMaterial("glacierFlagIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;

  const root = new TransformNode("glacierFlagSnapRoot", scene);
  root.position = new Vector3(FLAG.x, 0, FLAG.z);
  root.rotation.y = 0.8;

  const pole = MeshBuilder.CreateCylinder("glacierFlagPole", {
    height: 3.2, diameter: 0.08, tessellation: 6,
  }, scene);
  pole.position.y = 1.6;
  pole.parent = root;
  pole.material = wood;
  pole.isPickable = false;

  // Ice rime collar
  const rime = MeshBuilder.CreateTorus("glacierFlagRime", {
    diameter: 0.18, thickness: 0.04, tessellation: 10,
  }, scene);
  rime.position.y = 2.9;
  rime.rotation.x = Math.PI / 2;
  rime.parent = root;
  rime.material = ice;
  rime.isPickable = false;

  const clothMesh = MeshBuilder.CreateBox("glacierFlagCloth", {
    width: 1.1, height: 0.7, depth: 0.04,
  }, scene);
  clothMesh.position.set(0.55, 2.55, 0);
  clothMesh.parent = root;
  clothMesh.material = cloth;
  clothMesh.isPickable = false;

  // Emblem stripe
  const stripe = MeshBuilder.CreateBox("glacierFlagStripe", {
    width: 0.15, height: 0.65, depth: 0.05,
  }, scene);
  stripe.position.set(0.35, 2.55, 0.01);
  stripe.parent = root;
  const stripeMat = new StandardMaterial("glacierFlagStripeMat", scene);
  stripeMat.diffuseColor = Color3.FromHexString("#c8d8e8");
  stripeMat.emissiveColor = Color3.FromHexString("#80a0c0").scale(0.2);
  stripe.material = stripeMat;
  stripe.isPickable = false;

  return {
    root,
    cloth: clothMesh,
    nextSnapAt: performance.now() + 2500 + Math.random() * 3500,
    snappingUntil: 0,
  };
}

/** Returns true when a nearby flag snap just started (for SFX). */
export function updateGlacierFlagSnap(
  refs: GlacierFlagSnapRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierFlagProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.cloth.rotation.y = Math.sin(t * 0.001) * 0.15;
    refs.cloth.scaling.x = 1;
    return false;
  }

  if (now >= refs.nextSnapAt) {
    refs.snappingUntil = now + 380;
    refs.nextSnapAt = now + 5500 + Math.random() * 10000;
    if (dist < 16) cue = true;
  }

  const base = Math.sin(t * 0.0012) * 0.2;
  if (now < refs.snappingUntil) {
    const u = 1 - (refs.snappingUntil - now) / 380;
    const whip = Math.sin(u * Math.PI) * (1 - u * 0.4);
    refs.cloth.rotation.y = base + whip * 0.9;
    refs.cloth.rotation.z = Math.sin(u * 20) * 0.12 * (1 - u);
    refs.cloth.scaling.x = 1 + whip * 0.15;
    refs.cloth.position.x = 0.55 + whip * 0.1;
  } else {
    refs.cloth.rotation.y = base + Math.sin(t * 0.0025) * 0.08;
    refs.cloth.rotation.z = Math.sin(t * 0.0018) * 0.04;
    refs.cloth.scaling.x = 1;
    refs.cloth.position.x = 0.55;
  }

  return cue;
}
