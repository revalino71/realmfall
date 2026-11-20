import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Lantern hung on a post near the scarecrow — glass rattles when the flame jumps. */
const LANTERN = { x: -14.2, z: 49.5 };

export function outskirtsScareLanternProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LANTERN.x, playerZ - LANTERN.z);
}

/** 0–1 for soft HUD amber wash near scare-crow lantern. */
export function outskirtsScareLanternStrength(playerX: number, playerZ: number): number {
  const d = outskirtsScareLanternProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface OutskirtsScareLanternRefs {
  root: TransformNode;
  flame: Mesh;
  glass: Mesh;
  nextRattleAt: number;
  rattlingUntil: number;
}

/** Post-hung storm lantern by the scarecrow — distinct from hub hanging lantern. */
export function createOutskirtsScareLantern(scene: Scene): OutskirtsScareLanternRefs {
  const wood = new StandardMaterial("outskirtsScareLanternWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const iron = new StandardMaterial("outskirtsScareLanternIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#3a3830");
  iron.emissiveColor = Color3.FromHexString("#1a1810").scale(0.1);
  iron.specularColor = Color3.FromHexString("#808070").scale(0.3);

  const glass = new StandardMaterial("outskirtsScareLanternGlassMat", scene);
  glass.diffuseColor = Color3.FromHexString("#c8a860");
  glass.emissiveColor = Color3.FromHexString("#e08020").scale(0.35);
  glass.alpha = 0.55;

  const flameMat = new StandardMaterial("outskirtsScareLanternFlameMat", scene);
  flameMat.diffuseColor = Color3.FromHexString("#ffb040");
  flameMat.emissiveColor = Color3.FromHexString("#ff8020").scale(0.7);
  flameMat.disableLighting = true;

  const root = new TransformNode("outskirtsScareLanternRoot", scene);
  root.position = new Vector3(LANTERN.x, 0, LANTERN.z);
  root.rotation.y = -0.3;

  const post = MeshBuilder.CreateCylinder("outskirtsScareLanternPost", {
    height: 2.2, diameter: 0.1, tessellation: 6,
  }, scene);
  post.position.y = 1.1;
  post.parent = root;
  post.material = wood;
  post.isPickable = false;

  const arm = MeshBuilder.CreateBox("outskirtsScareLanternArm", {
    width: 0.5, height: 0.06, depth: 0.06,
  }, scene);
  arm.position.set(0.2, 2.0, 0);
  arm.parent = root;
  arm.material = wood;
  arm.isPickable = false;

  const hook = MeshBuilder.CreateTorus("outskirtsScareLanternHook", {
    diameter: 0.12, thickness: 0.02, tessellation: 8,
  }, scene);
  hook.position.set(0.42, 1.95, 0);
  hook.rotation.x = Math.PI / 2;
  hook.parent = root;
  hook.material = iron;
  hook.isPickable = false;

  const cage = new TransformNode("outskirtsScareLanternCage", scene);
  cage.position.set(0.42, 1.65, 0);
  cage.parent = root;

  const top = MeshBuilder.CreateCylinder("outskirtsScareLanternTop", {
    height: 0.08, diameterTop: 0.08, diameterBottom: 0.22, tessellation: 8,
  }, scene);
  top.position.y = 0.22;
  top.parent = cage;
  top.material = iron;
  top.isPickable = false;

  const bottom = MeshBuilder.CreateCylinder("outskirtsScareLanternBottom", {
    height: 0.06, diameter: 0.2, tessellation: 8,
  }, scene);
  bottom.position.y = -0.18;
  bottom.parent = cage;
  bottom.material = iron;
  bottom.isPickable = false;

  const glassMesh = MeshBuilder.CreateCylinder("outskirtsScareLanternGlass", {
    height: 0.32, diameter: 0.18, tessellation: 8,
  }, scene);
  glassMesh.position.y = 0.02;
  glassMesh.parent = cage;
  glassMesh.material = glass;
  glassMesh.isPickable = false;

  const flame = MeshBuilder.CreateSphere("outskirtsScareLanternFlame", {
    diameter: 0.08, segments: 4,
  }, scene);
  flame.position.y = 0.0;
  flame.scaling.set(0.7, 1.2, 0.7);
  flame.parent = cage;
  flame.material = flameMat;
  flame.isPickable = false;

  return {
    root,
    flame,
    glass: glassMesh,
    nextRattleAt: performance.now() + 3000 + Math.random() * 4000,
    rattlingUntil: 0,
  };
}

/** Returns true when a nearby lantern rattle just started (for SFX). */
export function updateOutskirtsScareLantern(
  refs: OutskirtsScareLanternRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsScareLanternProximity(playerX, playerZ);
  const near = dist < 20;
  const glassMat = refs.glass.material as StandardMaterial;
  const flameMat = refs.flame.material as StandardMaterial;
  const cage = refs.flame.parent as TransformNode;

  if (!near) {
    refs.flame.scaling.set(0.7, 1.1 + Math.sin(t * 0.008) * 0.1, 0.7);
    if (glassMat) glassMat.emissiveColor = Color3.FromHexString("#e08020").scale(0.3);
    return false;
  }

  if (now >= refs.nextRattleAt) {
    refs.rattlingUntil = now + 750;
    refs.nextRattleAt = now + 7500 + Math.random() * 13000;
    if (dist < 12) cue = true;
  }

  if (now < refs.rattlingUntil) {
    const u = 1 - (refs.rattlingUntil - now) / 750;
    if (cage) {
      cage.rotation.z = Math.sin(u * Math.PI * 8) * 0.15 * (1 - u);
      cage.rotation.x = Math.sin(u * Math.PI * 6) * 0.08 * (1 - u);
    }
    const flicker = 0.5 + Math.sin(u * Math.PI * 10) * 0.45 * (1 - u * 0.3);
    refs.flame.scaling.set(0.6 + flicker * 0.3, 1.0 + flicker * 0.8, 0.6 + flicker * 0.3);
    if (glassMat) glassMat.emissiveColor = Color3.FromHexString("#ff9020").scale(0.25 + flicker * 0.5);
    if (flameMat) flameMat.emissiveColor = Color3.FromHexString("#ff8020").scale(0.5 + flicker * 0.5);
  } else {
    if (cage) {
      cage.rotation.z = Math.sin(t * 0.002) * 0.04;
      cage.rotation.x = Math.sin(t * 0.0015) * 0.02;
    }
    const idle = 0.9 + Math.sin(t * 0.01) * 0.15;
    refs.flame.scaling.set(0.7, 1.1 * idle, 0.7);
    if (glassMat) glassMat.emissiveColor = Color3.FromHexString("#e08020").scale(0.3 + Math.sin(t * 0.008) * 0.1);
    if (flameMat) flameMat.emissiveColor = Color3.FromHexString("#ff8020").scale(0.65);
  }

  return cue;
}
