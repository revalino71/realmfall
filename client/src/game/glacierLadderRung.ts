import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Loose ice-wall rung near the glacier ladder — groans when weight shifts. */
const RUNG = { x: -56.8, z: 75.2 };

export function glacierLadderRungProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - RUNG.x, playerZ - RUNG.z);
}

/** 0–1 for soft HUD wash near loose rung. */
export function glacierLadderRungStrength(playerX: number, playerZ: number): number {
  const d = glacierLadderRungProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierLadderRungRefs {
  root: TransformNode;
  rung: Mesh;
  nextGroanAt: number;
  groaningUntil: number;
}

/** Single spiked rung driven into ice — distinct from the full ice ladder. */
export function createGlacierLadderRung(scene: Scene): GlacierLadderRungRefs {
  const wood = new StandardMaterial("glacierLadderRungWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const ice = new StandardMaterial("glacierLadderRungIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.alpha = 0.8;

  const steel = new StandardMaterial("glacierLadderRungSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.15);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);

  const root = new TransformNode("glacierLadderRungRoot", scene);
  root.position = new Vector3(RUNG.x, 0.8, RUNG.z);
  root.rotation.y = -0.3;

  // Ice face stub
  const face = MeshBuilder.CreateBox("glacierLadderRungFace", {
    width: 0.9, height: 1.2, depth: 0.15,
  }, scene);
  face.position.set(0, 0.2, -0.1);
  face.parent = root;
  face.material = ice;
  face.isPickable = false;

  const rung = MeshBuilder.CreateCylinder("glacierLadderRungBar", {
    height: 0.55, diameter: 0.07, tessellation: 8,
  }, scene);
  rung.rotation.z = Math.PI / 2;
  rung.position.set(0, 0.15, 0.12);
  rung.parent = root;
  rung.material = wood;
  rung.isPickable = false;

  // Spikes into ice
  for (const ox of [-0.22, 0.22]) {
    const spike = MeshBuilder.CreateCylinder(`glacierLadderRungSpike_${ox}`, {
      height: 0.2, diameterTop: 0.02, diameterBottom: 0.05, tessellation: 5,
    }, scene);
    spike.rotation.x = Math.PI / 2;
    spike.position.set(ox, 0.15, -0.02);
    spike.parent = root;
    spike.material = steel;
    spike.isPickable = false;
  }

  // Cracked ice collar
  const collar = MeshBuilder.CreateTorus("glacierLadderRungCollar", {
    diameter: 0.2, thickness: 0.04, tessellation: 8,
  }, scene);
  collar.position.set(-0.22, 0.15, -0.05);
  collar.rotation.y = Math.PI / 2;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  return {
    root,
    rung,
    nextGroanAt: performance.now() + 3500 + Math.random() * 4500,
    groaningUntil: 0,
  };
}

/** Returns true when a nearby rung groan just started (for SFX). */
export function updateGlacierLadderRung(
  refs: GlacierLadderRungRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierLadderRungProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.rung.rotation.x = Math.sin(t * 0.0004) * 0.02;
    return false;
  }

  if (now >= refs.nextGroanAt) {
    refs.groaningUntil = now + 700;
    refs.nextGroanAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.groaningUntil) {
    const u = 1 - (refs.groaningUntil - now) / 700;
    refs.rung.rotation.x = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
    refs.rung.position.y = 0.15 + Math.sin(u * Math.PI * 3) * 0.03 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
  } else {
    refs.rung.rotation.x = Math.sin(t * 0.001) * 0.03;
    refs.rung.position.y = 0.15;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.01;
  }

  return cue;
}
