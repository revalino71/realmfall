import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Void-touched bell on the deep rift — rings with a hollow reverse tone. */
const BELL = { x: 4.5, z: -70 };

export function riftVoidBellProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BELL.x, playerZ - BELL.z);
}

/** 0–1 for soft HUD wash near void bell. */
export function riftVoidBellStrength(playerX: number, playerZ: number): number {
  const d = riftVoidBellProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftVoidBellRefs {
  root: TransformNode;
  bell: TransformNode;
  clapper: Mesh;
  nextRingAt: number;
  ringingUntil: number;
}

/** Dark metal bell — distinct from hub brass bell; inverted void glow. */
export function createRiftVoidBell(scene: Scene): RiftVoidBellRefs {
  const metal = new StandardMaterial("riftVoidBellMetalMat", scene);
  metal.diffuseColor = Color3.FromHexString("#3a4050");
  metal.emissiveColor = Color3.FromHexString("#205060").scale(0.25);
  metal.specularColor = Color3.FromHexString("#60c0d0").scale(0.35);

  const voidMat = new StandardMaterial("riftVoidBellVoidMat", scene);
  voidMat.diffuseColor = Color3.FromHexString("#101828");
  voidMat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.35);
  voidMat.disableLighting = true;

  const cord = new StandardMaterial("riftVoidBellCordMat", scene);
  cord.diffuseColor = Color3.FromHexString("#2a1c28");
  cord.emissiveColor = Color3.FromHexString("#180c18").scale(0.1);

  const root = new TransformNode("riftVoidBellRoot", scene);
  root.position = new Vector3(BELL.x, 1.8, BELL.z);

  const hanger = MeshBuilder.CreateCylinder("riftVoidBellHanger", {
    height: 0.35, diameter: 0.04, tessellation: 5,
  }, scene);
  hanger.position.y = 0.15;
  hanger.parent = root;
  hanger.material = cord;
  hanger.isPickable = false;

  const bell = new TransformNode("riftVoidBellPivot", scene);
  bell.parent = root;
  bell.position.set(0, -0.1, 0);

  const shell = MeshBuilder.CreateCylinder("riftVoidBellShell", {
    height: 0.45,
    diameterTop: 0.12,
    diameterBottom: 0.42,
    tessellation: 12,
  }, scene);
  shell.position.y = -0.2;
  shell.parent = bell;
  shell.material = metal;
  shell.isPickable = false;

  const rim = MeshBuilder.CreateTorus("riftVoidBellRim", {
    diameter: 0.42, thickness: 0.04, tessellation: 14,
  }, scene);
  rim.position.y = -0.42;
  rim.rotation.x = Math.PI / 2;
  rim.parent = bell;
  rim.material = voidMat;
  rim.isPickable = false;

  const clapper = MeshBuilder.CreateSphere("riftVoidBellClapper", {
    diameter: 0.1, segments: 5,
  }, scene);
  clapper.position.y = -0.35;
  clapper.parent = bell;
  clapper.material = voidMat;
  clapper.isPickable = false;

  return {
    root,
    bell,
    clapper,
    nextRingAt: performance.now() + 4000 + Math.random() * 5000,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby void-bell ring just started (for SFX). */
export function updateRiftVoidBell(
  refs: RiftVoidBellRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftVoidBellProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.bell.rotation.z = Math.sin(t * 0.0005) * 0.04;
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 1100;
    refs.nextRingAt = now + 9000 + Math.random() * 15000;
    if (dist < 14) cue = true;
  }

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 1100;
    refs.bell.rotation.z = Math.sin(u * Math.PI * 5) * 0.25 * (1 - u);
    refs.bell.rotation.x = Math.sin(u * Math.PI * 4) * 0.1 * (1 - u);
    refs.clapper.position.x = Math.sin(u * Math.PI * 6) * 0.08 * (1 - u);
    const mat = refs.clapper.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#80ffff").scale(0.3 + Math.sin(u * Math.PI) * 0.5);
  } else {
    refs.bell.rotation.z = Math.sin(t * 0.0009) * 0.06;
    refs.bell.rotation.x = Math.sin(t * 0.0007) * 0.03;
    refs.clapper.position.x = Math.sin(t * 0.001) * 0.02;
    const mat = refs.clapper.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.35);
  }

  return cue;
}
