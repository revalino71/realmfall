import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Void mirror on the deep rift path — surface ripples with a reverse chime. */
const MIRROR = { x: -5.5, z: -72 };

export function riftVoidMirrorProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - MIRROR.x, playerZ - MIRROR.z);
}

/** 0–1 for soft HUD wash near void mirror. */
export function riftVoidMirrorStrength(playerX: number, playerZ: number): number {
  const d = riftVoidMirrorProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftVoidMirrorRefs {
  root: TransformNode;
  glass: Mesh;
  nextRippleAt: number;
  ripplingUntil: number;
}

/** Tall dark frame with cyan glass that warps on ripple. */
export function createRiftVoidMirror(scene: Scene): RiftVoidMirrorRefs {
  const frame = new StandardMaterial("riftMirrorFrameMat", scene);
  frame.diffuseColor = Color3.FromHexString("#2a2030");
  frame.emissiveColor = Color3.FromHexString("#181020").scale(0.15);
  frame.specularColor = Color3.FromHexString("#60a0b0").scale(0.25);

  const glass = new StandardMaterial("riftMirrorGlassMat", scene);
  glass.diffuseColor = Color3.FromHexString("#102030");
  glass.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.35);
  glass.specularColor = Color3.FromHexString("#a0ffff").scale(0.5);
  glass.alpha = 0.75;

  const root = new TransformNode("riftVoidMirrorRoot", scene);
  root.position = new Vector3(MIRROR.x, 0.2, MIRROR.z);
  root.rotation.y = Math.PI * 0.85;

  // Frame border
  const outer = MeshBuilder.CreateBox("riftMirrorOuter", {
    width: 0.9, height: 1.6, depth: 0.1,
  }, scene);
  outer.position.y = 1.0;
  outer.parent = root;
  outer.material = frame;
  outer.isPickable = false;

  const glassMesh = MeshBuilder.CreateBox("riftMirrorGlass", {
    width: 0.7, height: 1.35, depth: 0.04,
  }, scene);
  glassMesh.position.set(0, 1.0, 0.04);
  glassMesh.parent = root;
  glassMesh.material = glass;
  glassMesh.isPickable = false;

  // Pedestal
  const ped = MeshBuilder.CreateCylinder("riftMirrorPed", {
    height: 0.25, diameter: 0.6, tessellation: 8,
  }, scene);
  ped.position.y = 0.12;
  ped.parent = root;
  ped.material = frame;
  ped.isPickable = false;

  // Corner spikes
  for (const [ox, oy] of [[-0.4, 1.7], [0.4, 1.7], [-0.4, 0.3], [0.4, 0.3]] as const) {
    const spike = MeshBuilder.CreateSphere(`riftMirrorSpike_${ox}_${oy}`, {
      diameter: 0.12, segments: 4,
    }, scene);
    spike.position.set(ox, oy, 0);
    spike.parent = root;
    spike.material = glass;
    spike.isPickable = false;
  }

  return {
    root,
    glass: glassMesh,
    nextRippleAt: performance.now() + 3200 + Math.random() * 4500,
    ripplingUntil: 0,
  };
}

/** Returns true when a nearby mirror ripple just started (for SFX). */
export function updateRiftVoidMirror(
  refs: RiftVoidMirrorRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftVoidMirrorProximity(playerX, playerZ);
  const near = dist < 24;
  const mat = refs.glass.material as StandardMaterial;

  if (!near) {
    refs.glass.scaling.x = 1 + Math.sin(t * 0.001) * 0.02;
    if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.3);
    return false;
  }

  if (now >= refs.nextRippleAt) {
    refs.ripplingUntil = now + 900;
    refs.nextRippleAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.ripplingUntil) {
    const u = 1 - (refs.ripplingUntil - now) / 900;
    refs.glass.scaling.x = 1 + Math.sin(u * Math.PI * 6) * 0.08 * (1 - u);
    refs.glass.scaling.y = 1 + Math.sin(u * Math.PI * 5) * 0.06 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#a0ffff").scale(0.3 + Math.sin(u * Math.PI) * 0.5);
      mat.alpha = 0.6 + Math.sin(u * Math.PI) * 0.25;
    }
  } else {
    refs.glass.scaling.x = 1 + Math.sin(t * 0.002) * 0.03;
    refs.glass.scaling.y = 1 + Math.sin(t * 0.0015 + 1) * 0.02;
    refs.root.rotation.z = Math.sin(t * 0.0007) * 0.02;
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.35 + Math.sin(t * 0.003) * 0.15);
      mat.alpha = 0.75;
    }
  }

  return cue;
}
