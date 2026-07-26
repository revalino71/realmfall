import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

const BLOCK = { x: 3.8, z: 5.5 };

export function hubChoppingBlockProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BLOCK.x, playerZ - BLOCK.z);
}

export interface HubChoppingBlockRefs {
  root: TransformNode;
  cleaverPivot: TransformNode;
  nextChopAt: number;
  chopUntil: number;
}

/** Butcher block by the hub crates — cleaver thuds occasionally. */
export function createHubChoppingBlock(scene: Scene): HubChoppingBlockRefs {
  const wood = new StandardMaterial("hubChopBlockWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const steel = new StandardMaterial("hubChopCleaverSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#8a9098");
  steel.emissiveColor = Color3.FromHexString("#aab0b8").scale(0.15);
  steel.specularColor = Color3.FromHexString("#e0e8f0").scale(0.5);

  const root = new TransformNode("hubChopBlockRoot", scene);
  root.position = new Vector3(BLOCK.x, 0, BLOCK.z);
  root.rotation.y = -0.7;

  const stump = MeshBuilder.CreateCylinder("hubChopBlock", {
    height: 0.55, diameter: 0.7, tessellation: 10,
  }, scene);
  stump.position.y = 0.28;
  stump.parent = root;
  stump.material = wood;
  stump.isPickable = false;

  const cleaverPivot = new TransformNode("hubCleaverPivot", scene);
  cleaverPivot.parent = root;
  cleaverPivot.position.set(0.15, 0.6, 0.1);
  cleaverPivot.rotation.z = 0.4;

  const handle = MeshBuilder.CreateBox("hubCleaverHandle", {
    width: 0.08, height: 0.35, depth: 0.06,
  }, scene);
  handle.position.set(0, 0.1, 0);
  handle.parent = cleaverPivot;
  handle.material = wood;
  handle.isPickable = false;

  const blade = MeshBuilder.CreateBox("hubCleaverBlade", {
    width: 0.28, height: 0.18, depth: 0.04,
  }, scene);
  blade.position.set(0.12, -0.05, 0);
  blade.parent = cleaverPivot;
  blade.material = steel;
  blade.isPickable = false;

  return {
    root,
    cleaverPivot,
    nextChopAt: performance.now() + 3000 + Math.random() * 4000,
    chopUntil: 0,
  };
}

/** Returns true when a nearby chop thud just started (for SFX). */
export function updateHubChoppingBlock(
  refs: HubChoppingBlockRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubChoppingBlockProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.cleaverPivot.rotation.z = 0.4;
    return false;
  }

  if (now >= refs.nextChopAt) {
    refs.chopUntil = now + 450;
    refs.nextChopAt = now + 5000 + Math.random() * 9000;
    if (dist < 11) cue = true;
  }

  if (now < refs.chopUntil) {
    const u = 1 - (refs.chopUntil - now) / 450;
    if (u < 0.4) {
      const up = u / 0.4;
      refs.cleaverPivot.rotation.z = 0.4 - up * 1.1;
    } else {
      const down = (u - 0.4) / 0.6;
      refs.cleaverPivot.rotation.z = -0.7 + down * 1.1;
      refs.root.position.y = down > 0.85
        ? Math.sin((down - 0.85) / 0.15 * Math.PI) * 0.02
        : 0;
    }
  } else {
    refs.cleaverPivot.rotation.z = 0.4 + Math.sin(t * 0.0008) * 0.03;
    refs.root.position.y = 0;
  }

  return cue;
}
