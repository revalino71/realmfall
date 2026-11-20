import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Soul lantern on the deep rift — ethereal flame pulses with a hollow tone. */
const LANTERN = { x: -1.0, z: -74 };

export function riftSoulLanternProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LANTERN.x, playerZ - LANTERN.z);
}

/** 0–1 for soft HUD wash near soul lantern. */
export function riftSoulLanternStrength(playerX: number, playerZ: number): number {
  const d = riftSoulLanternProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftSoulLanternRefs {
  root: TransformNode;
  flame: Mesh;
  cage: TransformNode;
  nextPulseAt: number;
  pulsingUntil: number;
}

/** Floating dark cage with cyan soul-fire — distinct from hub/ice lanterns. */
export function createRiftSoulLantern(scene: Scene): RiftSoulLanternRefs {
  const metal = new StandardMaterial("riftSoulMetalMat", scene);
  metal.diffuseColor = Color3.FromHexString("#2a3040");
  metal.emissiveColor = Color3.FromHexString("#184050").scale(0.2);
  metal.specularColor = Color3.FromHexString("#60c0d0").scale(0.3);

  const soul = new StandardMaterial("riftSoulFlameMat", scene);
  soul.diffuseColor = Color3.FromHexString("#40e0ff");
  soul.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.7);
  soul.disableLighting = true;

  const cord = new StandardMaterial("riftSoulCordMat", scene);
  cord.diffuseColor = Color3.FromHexString("#1a1420");
  cord.emissiveColor = Color3.FromHexString("#100818").scale(0.1);

  const root = new TransformNode("riftSoulLanternRoot", scene);
  root.position = new Vector3(LANTERN.x, 1.4, LANTERN.z);

  const hanger = MeshBuilder.CreateCylinder("riftSoulHanger", {
    height: 0.4, diameter: 0.03, tessellation: 4,
  }, scene);
  hanger.position.y = 0.35;
  hanger.parent = root;
  hanger.material = cord;
  hanger.isPickable = false;

  const cage = new TransformNode("riftSoulCagePivot", scene);
  cage.parent = root;
  cage.position.set(0, 0, 0);

  const top = MeshBuilder.CreateCylinder("riftSoulTop", {
    height: 0.08, diameterTop: 0.1, diameterBottom: 0.28, tessellation: 8,
  }, scene);
  top.position.y = 0.2;
  top.parent = cage;
  top.material = metal;
  top.isPickable = false;

  const bottom = MeshBuilder.CreateCylinder("riftSoulBottom", {
    height: 0.06, diameter: 0.26, tessellation: 8,
  }, scene);
  bottom.position.y = -0.25;
  bottom.parent = cage;
  bottom.material = metal;
  bottom.isPickable = false;

  // Cage bars
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bar = MeshBuilder.CreateCylinder(`riftSoulBar_${i}`, {
      height: 0.4, diameter: 0.025, tessellation: 4,
    }, scene);
    bar.position.set(Math.cos(a) * 0.12, -0.02, Math.sin(a) * 0.12);
    bar.parent = cage;
    bar.material = metal;
    bar.isPickable = false;
  }

  const flame = MeshBuilder.CreateSphere("riftSoulFlame", {
    diameter: 0.16, segments: 6,
  }, scene);
  flame.scaling.y = 1.3;
  flame.position.y = -0.02;
  flame.parent = cage;
  flame.material = soul;
  flame.isPickable = false;

  return {
    root,
    flame,
    cage,
    nextPulseAt: performance.now() + 3000 + Math.random() * 4000,
    pulsingUntil: 0,
  };
}

/** Returns true when a nearby soul pulse just started (for SFX). */
export function updateRiftSoulLantern(
  refs: RiftSoulLanternRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftSoulLanternProximity(playerX, playerZ);
  const near = dist < 24;
  const mat = refs.flame.material as StandardMaterial;

  // Idle float
  refs.root.position.y = 1.4 + Math.sin(t * 0.0012) * 0.08;

  if (!near) {
    refs.cage.rotation.y = t * 0.0004;
    refs.flame.scaling.set(1, 1.3, 1);
    if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.5);
    return false;
  }

  if (now >= refs.nextPulseAt) {
    refs.pulsingUntil = now + 800;
    refs.nextPulseAt = now + 7000 + Math.random() * 12000;
    if (dist < 13) cue = true;
  }

  if (now < refs.pulsingUntil) {
    const u = 1 - (refs.pulsingUntil - now) / 800;
    refs.cage.rotation.y += 0.04;
    const pulse = 1 + Math.sin(u * Math.PI) * 0.6;
    refs.flame.scaling.set(pulse, 1.3 * pulse, pulse);
    if (mat) mat.emissiveColor = Color3.FromHexString("#a0ffff").scale(0.4 + Math.sin(u * Math.PI) * 0.55);
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.08 * (1 - u);
  } else {
    refs.cage.rotation.y = t * 0.0008;
    const flicker = 1 + Math.sin(t * 0.008) * 0.12;
    refs.flame.scaling.set(flicker, 1.3 * flicker, flicker);
    if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.55 + Math.sin(t * 0.005) * 0.2);
    refs.root.rotation.z = Math.sin(t * 0.0007) * 0.03;
  }

  return cue;
}
