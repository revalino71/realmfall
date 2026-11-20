import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Parked scout sled that occasionally slides a short run — distinct from static tracks. */
const SLED = { x: -22, z: 54 };

export function outskirtsSledRunProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SLED.x, playerZ - SLED.z);
}

export interface OutskirtsSledRunRefs {
  root: TransformNode;
  runners: Mesh[];
  nextSlideAt: number;
  slidingUntil: number;
  homeX: number;
  homeZ: number;
}

/** Wooden sled with runners — short wind-pushed slide + squeak. */
export function createOutskirtsSledRun(scene: Scene): OutskirtsSledRunRefs {
  const wood = new StandardMaterial("outskirtsSledRunWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const steel = new StandardMaterial("outskirtsSledRunSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#7a8490");
  steel.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#d0d8e0").scale(0.4);

  const leather = new StandardMaterial("outskirtsSledRunLeatherMat", scene);
  leather.diffuseColor = Color3.FromHexString("#4a3020");
  leather.emissiveColor = Color3.FromHexString("#2a1810").scale(0.1);

  const root = new TransformNode("outskirtsSledRunRoot", scene);
  root.position = new Vector3(SLED.x, 0.08, SLED.z);
  root.rotation.y = -0.4;

  const bed = MeshBuilder.CreateBox("outskirtsSledRunBed", {
    width: 0.7, height: 0.12, depth: 1.4,
  }, scene);
  bed.position.y = 0.25;
  bed.parent = root;
  bed.material = wood;
  bed.isPickable = false;

  const railL = MeshBuilder.CreateBox("outskirtsSledRunRailL", {
    width: 0.06, height: 0.2, depth: 1.3,
  }, scene);
  railL.position.set(0.32, 0.35, 0);
  railL.parent = root;
  railL.material = wood;
  railL.isPickable = false;

  const railR = MeshBuilder.CreateBox("outskirtsSledRunRailR", {
    width: 0.06, height: 0.2, depth: 1.3,
  }, scene);
  railR.position.set(-0.32, 0.35, 0);
  railR.parent = root;
  railR.material = wood;
  railR.isPickable = false;

  const runners: Mesh[] = [];
  for (const ox of [-0.28, 0.28]) {
    const runner = MeshBuilder.CreateBox(`outskirtsSledRunRunner_${ox}`, {
      width: 0.06, height: 0.05, depth: 1.5,
    }, scene);
    runner.position.set(ox, 0.05, 0);
    runner.parent = root;
    runner.material = steel;
    runner.isPickable = false;
    runners.push(runner);
  }

  // Harness strap
  const strap = MeshBuilder.CreateBox("outskirtsSledRunStrap", {
    width: 0.08, height: 0.04, depth: 0.6,
  }, scene);
  strap.position.set(0, 0.4, 0.7);
  strap.parent = root;
  strap.material = leather;
  strap.isPickable = false;

  return {
    root,
    runners,
    nextSlideAt: performance.now() + 4000 + Math.random() * 5000,
    slidingUntil: 0,
    homeX: SLED.x,
    homeZ: SLED.z,
  };
}

/** Returns true when a nearby sled slide just started (for SFX). */
export function updateOutskirtsSledRun(
  refs: OutskirtsSledRunRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsSledRunProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.root.position.x = refs.homeX;
    refs.root.position.z = refs.homeZ;
    return false;
  }

  if (now >= refs.nextSlideAt) {
    refs.slidingUntil = now + 1100;
    refs.nextSlideAt = now + 9000 + Math.random() * 15000;
    if (dist < 16) cue = true;
  }

  if (now < refs.slidingUntil) {
    const u = 1 - (refs.slidingUntil - now) / 1100;
    const slide = Math.sin(u * Math.PI) * 1.2;
    refs.root.position.x = refs.homeX + Math.sin(-0.4) * slide;
    refs.root.position.z = refs.homeZ + Math.cos(-0.4) * slide;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    refs.runners.forEach((r, i) => {
      const mat = r.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#c0d0e0").scale(0.15 + Math.sin(u * Math.PI) * 0.25);
    });
  } else {
    // Ease home
    refs.root.position.x += (refs.homeX - refs.root.position.x) * 0.06;
    refs.root.position.z += (refs.homeZ - refs.root.position.z) * 0.06;
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
    refs.runners.forEach((r) => {
      const mat = r.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.18);
    });
  }

  return cue;
}
