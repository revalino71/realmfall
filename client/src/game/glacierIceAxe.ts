import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const AXE = { x: -52, z: 64 };

export function glacierIceAxeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - AXE.x, playerZ - AXE.z);
}

export interface GlacierIceAxeRefs {
  root: TransformNode;
  head: Mesh;
  nextRingAt: number;
  ringUntil: number;
}

/** Abandoned ice axe stuck in glacier ice — ring when wind shifts it. */
export function createGlacierIceAxe(scene: Scene): GlacierIceAxeRefs {
  const wood = new StandardMaterial("glacierIceAxeWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a20");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const steel = new StandardMaterial("glacierIceAxeSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#8a9aac");
  steel.emissiveColor = Color3.FromHexString("#a8c0d8").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.55);
  steel.specularPower = 64;

  const ice = new StandardMaterial("glacierIceAxeIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#9ac8e0");
  ice.emissiveColor = Color3.FromHexString("#5a90b0").scale(0.18);
  ice.alpha = 0.85;

  const root = new TransformNode("glacierIceAxeRoot", scene);
  root.position = new Vector3(AXE.x, 0.15, AXE.z);
  root.rotation.z = 0.35;
  root.rotation.y = -0.6;

  const mound = MeshBuilder.CreateSphere("glacierIceAxeMound", {
    diameter: 0.55, segments: 6,
  }, scene);
  mound.scaling.set(1.3, 0.45, 1.1);
  mound.position.y = 0.05;
  mound.parent = root;
  mound.material = ice;
  mound.isPickable = false;

  const shaft = MeshBuilder.CreateCylinder("glacierIceAxeShaft", {
    height: 1.1, diameter: 0.06, tessellation: 6,
  }, scene);
  shaft.position.y = 0.7;
  shaft.parent = root;
  shaft.material = wood;
  shaft.isPickable = false;

  const head = MeshBuilder.CreateBox("glacierIceAxeHead", {
    width: 0.35, height: 0.12, depth: 0.08,
  }, scene);
  head.position.set(0.12, 1.25, 0);
  head.parent = root;
  head.material = steel;
  head.isPickable = false;

  const pick = MeshBuilder.CreateCylinder("glacierIceAxePick", {
    height: 0.28, diameterTop: 0.02, diameterBottom: 0.08, tessellation: 5,
  }, scene);
  pick.rotation.z = Math.PI / 2;
  pick.position.set(-0.12, 1.25, 0);
  pick.parent = root;
  pick.material = steel;
  pick.isPickable = false;

  return {
    root,
    head,
    nextRingAt: performance.now() + 4000 + Math.random() * 6000,
    ringUntil: 0,
  };
}

/** Returns true when a nearby axe ring just started (for SFX). */
export function updateGlacierIceAxe(
  refs: GlacierIceAxeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceAxeProximity(playerX, playerZ);
  const onGlacier = playerX < -38 && playerZ > 48;
  const near = onGlacier && dist < 36;

  if (!near) {
    refs.root.rotation.z = 0.35;
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringUntil = now + 700;
    refs.nextRingAt = now + 8000 + Math.random() * 14000;
    if (dist < 16) cue = true;
  }

  const mat = refs.head.material as StandardMaterial;

  if (now < refs.ringUntil) {
    const u = 1 - (refs.ringUntil - now) / 700;
    // Sharp vibrate then settle
    refs.root.rotation.z = 0.35 + Math.sin(u * Math.PI * 10) * 0.06 * (1 - u);
    refs.root.rotation.x = Math.sin(u * Math.PI * 8) * 0.03 * (1 - u);
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#a8c0d8").scale(0.2 + (1 - u) * 0.35);
    }
  } else {
    const idle = Math.sin(t * 0.0007) * 0.015;
    refs.root.rotation.z = 0.35 + idle;
    refs.root.rotation.x = Math.cos(t * 0.0005) * 0.01;
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#a8c0d8").scale(0.2);
    }
  }

  return cue;
}
