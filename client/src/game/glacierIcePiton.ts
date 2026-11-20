import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Steel piton driven into the ice wall — rings when the rope tugs. */
const PITON = { x: -62.5, z: 76.5 };

export function glacierIcePitonProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PITON.x, playerZ - PITON.z);
}

/** 0–1 for soft HUD wash near ice piton. */
export function glacierIcePitonStrength(playerX: number, playerZ: number): number {
  const d = glacierIcePitonProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierIcePitonRefs {
  root: TransformNode;
  carabiner: TransformNode;
  nextRingAt: number;
  ringingUntil: number;
}

/** Piton + hanging carabiner — distinct from pickaxe / ice axe / ladder rung. */
export function createGlacierIcePiton(scene: Scene): GlacierIcePitonRefs {
  const steel = new StandardMaterial("glacierIcePitonSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#687078");
  steel.emissiveColor = Color3.FromHexString("#90a8c0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.5);

  const ice = new StandardMaterial("glacierIcePitonIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.alpha = 0.78;

  const rope = new StandardMaterial("glacierIcePitonRopeMat", scene);
  rope.diffuseColor = Color3.FromHexString("#8a6840");
  rope.emissiveColor = Color3.FromHexString("#4a3018").scale(0.1);

  const root = new TransformNode("glacierIcePitonRoot", scene);
  root.position = new Vector3(PITON.x, 1.1, PITON.z);
  root.rotation.y = 0.55;

  // Ice face chunk
  const face = MeshBuilder.CreateBox("glacierIcePitonFace", {
    width: 0.7, height: 0.9, depth: 0.18,
  }, scene);
  face.position.set(0, 0, -0.12);
  face.parent = root;
  face.material = ice;
  face.isPickable = false;

  // Piton body driven into ice
  const spike = MeshBuilder.CreateCylinder("glacierIcePitonSpike", {
    height: 0.28, diameterTop: 0.02, diameterBottom: 0.06, tessellation: 6,
  }, scene);
  spike.rotation.x = Math.PI / 2;
  spike.position.set(0, 0.1, -0.02);
  spike.parent = root;
  spike.material = steel;
  spike.isPickable = false;

  // Eye loop
  const eye = MeshBuilder.CreateTorus("glacierIcePitonEye", {
    diameter: 0.12, thickness: 0.025, tessellation: 10,
  }, scene);
  eye.position.set(0, 0.1, 0.1);
  eye.rotation.y = Math.PI / 2;
  eye.parent = root;
  eye.material = steel;
  eye.isPickable = false;

  const carabiner = new TransformNode("glacierIcePitonCarabiner", scene);
  carabiner.parent = root;
  carabiner.position.set(0, -0.05, 0.14);

  const gate = MeshBuilder.CreateTorus("glacierIcePitonGate", {
    diameter: 0.1, thickness: 0.018, tessellation: 10,
  }, scene);
  gate.rotation.z = Math.PI / 2;
  gate.parent = carabiner;
  gate.material = steel;
  gate.isPickable = false;

  // Short rope tag
  const tag = MeshBuilder.CreateCylinder("glacierIcePitonRope", {
    height: 0.35, diameter: 0.025, tessellation: 6,
  }, scene);
  tag.position.y = -0.2;
  tag.parent = carabiner;
  tag.material = rope;
  tag.isPickable = false;

  // Frost collar where steel entered ice
  const collar = MeshBuilder.CreateTorus("glacierIcePitonCollar", {
    diameter: 0.14, thickness: 0.03, tessellation: 8,
  }, scene);
  collar.position.set(0, 0.1, -0.05);
  collar.rotation.y = Math.PI / 2;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  return {
    root,
    carabiner,
    nextRingAt: performance.now() + 3200 + Math.random() * 4500,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby piton ring just started (for SFX). */
export function updateGlacierIcePiton(
  refs: GlacierIcePitonRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIcePitonProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.carabiner.rotation.z = Math.sin(t * 0.0006) * 0.04;
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 700;
    refs.nextRingAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 700;
    refs.carabiner.rotation.z = Math.sin(u * Math.PI * 8) * 0.35 * (1 - u);
    refs.carabiner.rotation.x = Math.sin(u * Math.PI * 5) * 0.15 * (1 - u);
    refs.carabiner.position.y = -0.05 + Math.sin(u * Math.PI * 4) * 0.03 * (1 - u);
  } else {
    refs.carabiner.rotation.z = Math.sin(t * 0.0012) * 0.08;
    refs.carabiner.rotation.x = Math.sin(t * 0.0009) * 0.03;
    refs.carabiner.position.y = -0.05;
  }

  return cue;
}
