import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — wood splitting block. */
const POS = { x: -10.5, z: 43.0 };

export function outskirtsWoodSplittingProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function outskirtsWoodSplittingStrength(playerX: number, playerZ: number): number {
  const d = outskirtsWoodSplittingProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsWoodSplittingRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createOutskirtsWoodSplitting(scene: Scene): OutskirtsWoodSplittingRefs {
  const wood = new StandardMaterial("outskirtsWoodSplittingWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("outskirtsWoodSplittingSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("outskirtsWoodSplittingIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("outskirtsWoodSplittingSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("outskirtsWoodSplittingAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("outskirtsWoodSplittingRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.58;
  const mover = new TransformNode("outskirtsWoodSplittingMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateBox("outskirtsWoodSplittingBoard",{width:0.45,height:0.05,depth:0.3},scene);a.position.y=0.35;a.parent=root;a.material=wood;a.isPickable=false;
  const b=MeshBuilder.CreateBox("outskirtsWoodSplittingCleaver",{width:0.2,height:0.12,depth:0.02},scene);b.position.set(0.1,0.48,0);b.parent=mover;b.material=steel;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateOutskirtsWoodSplitting(
  refs: OutskirtsWoodSplittingRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsWoodSplittingProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 777;
    refs.nextCueAt = now + 7477 + Math.random() * 6500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 777;
    refs.mover.rotation.z = Math.sin(u * Math.PI * 5) * 0.25 * (1 - u);
    refs.mover.position.y = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    refs.mover.rotation.y = Math.sin(u * Math.PI * 4) * 0.2 * (1 - u);
  } else {
    refs.mover.rotation.z = Math.sin(t * 0.001) * 0.04;
    refs.mover.position.y = 0;
    refs.mover.rotation.y = Math.sin(t * 0.0008) * 0.05;
  }
  return cue;
}
