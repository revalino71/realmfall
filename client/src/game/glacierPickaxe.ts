import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Pickaxe chipping into glacier ice — distinct from the abandoned ice axe. */
const PICK = { x: -61, z: 72 };

export function glacierPickaxeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PICK.x, playerZ - PICK.z);
}

export interface GlacierPickaxeRefs {
  root: TransformNode;
  head: Mesh;
  nextChipAt: number;
  chippingUntil: number;
}

/** Steel pick buried in a blue ice face — chips when the wind jerks it. */
export function createGlacierPickaxe(scene: Scene): GlacierPickaxeRefs {
  const wood = new StandardMaterial("glacierPickWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a20");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const steel = new StandardMaterial("glacierPickSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#7a8490");
  steel.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.55);
  steel.specularPower = 64;

  const ice = new StandardMaterial("glacierPickIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#70b0d0");
  ice.emissiveColor = Color3.FromHexString("#4090b8").scale(0.25);
  ice.alpha = 0.85;

  const root = new TransformNode("glacierPickaxeRoot", scene);
  root.position = new Vector3(PICK.x, 0.3, PICK.z);
  root.rotation.z = -0.55;
  root.rotation.y = 0.4;

  const face = MeshBuilder.CreateBox("glacierPickIceFace", {
    width: 1.2, height: 1.0, depth: 0.5,
  }, scene);
  face.position.set(0.2, 0.2, 0);
  face.rotation.z = 0.55;
  face.parent = root;
  face.material = ice;
  face.isPickable = false;

  const shaft = MeshBuilder.CreateCylinder("glacierPickShaft", {
    height: 1.1, diameter: 0.07, tessellation: 6,
  }, scene);
  shaft.position.set(0, 0.4, 0);
  shaft.parent = root;
  shaft.material = wood;
  shaft.isPickable = false;

  const head = MeshBuilder.CreateBox("glacierPickHead", {
    width: 0.55, height: 0.12, depth: 0.1,
  }, scene);
  head.position.set(0, 0.95, 0);
  head.parent = root;
  head.material = steel;
  head.isPickable = false;

  // Pointed tip
  const tip = MeshBuilder.CreateCylinder("glacierPickTip", {
    height: 0.25, diameterTop: 0.02, diameterBottom: 0.1, tessellation: 5,
  }, scene);
  tip.rotation.z = Math.PI / 2;
  tip.position.set(0.35, 0.95, 0);
  tip.parent = root;
  tip.material = steel;
  tip.isPickable = false;

  // Chip scars on ice
  for (let i = 0; i < 4; i++) {
    const scar = MeshBuilder.CreateBox(`glacierPickScar_${i}`, {
      width: 0.08, height: 0.15, depth: 0.04,
    }, scene);
    scar.position.set(0.1 + i * 0.12, 0.35 + (i % 2) * 0.15, 0.22);
    scar.rotation.z = 0.55 + i * 0.1;
    scar.parent = root;
    const scarMat = new StandardMaterial(`glacierPickScarMat_${i}`, scene);
    scarMat.diffuseColor = Color3.FromHexString("#a0d0e8");
    scarMat.emissiveColor = Color3.FromHexString("#60b0d8").scale(0.3);
    scarMat.alpha = 0.7;
    scar.material = scarMat;
    scar.isPickable = false;
  }

  return {
    root,
    head,
    nextChipAt: performance.now() + 3000 + Math.random() * 4000,
    chippingUntil: 0,
  };
}

/** Returns true when a nearby chip just started (for SFX). */
export function updateGlacierPickaxe(
  refs: GlacierPickaxeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierPickaxeProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.root.rotation.z = -0.55 + Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextChipAt) {
    refs.chippingUntil = now + 350;
    refs.nextChipAt = now + 5500 + Math.random() * 10000;
    if (dist < 14) cue = true;
  }

  if (now < refs.chippingUntil) {
    const u = 1 - (refs.chippingUntil - now) / 350;
    refs.root.rotation.z = -0.55 + Math.sin(u * Math.PI) * 0.12;
    refs.head.position.y = 0.95 + Math.sin(u * Math.PI) * 0.04;
    const mat = refs.head.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#c0d8f0").scale(0.2 + Math.sin(u * Math.PI) * 0.35);
  } else {
    refs.root.rotation.z = -0.55 + Math.sin(t * 0.0009) * 0.03;
    refs.head.position.y = 0.95;
    const mat = refs.head.material as StandardMaterial;
    if (mat) mat.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.2);
  }

  return cue;
}
