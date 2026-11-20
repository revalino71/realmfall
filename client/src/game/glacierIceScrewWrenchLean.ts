import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — ice screw wrench lean. */
const POS = { x: -64.5, z: 76.0 };

export function glacierIceScrewWrenchLeanProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function glacierIceScrewWrenchLeanStrength(playerX: number, playerZ: number): number {
  const d = glacierIceScrewWrenchLeanProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierIceScrewWrenchLeanRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createGlacierIceScrewWrenchLean(scene: Scene): GlacierIceScrewWrenchLeanRefs {
  const wood = new StandardMaterial("glacierIceScrewWrenchLeanWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("glacierIceScrewWrenchLeanSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("glacierIceScrewWrenchLeanIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("glacierIceScrewWrenchLeanSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("glacierIceScrewWrenchLeanAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("glacierIceScrewWrenchLeanRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.14;
  const mover = new TransformNode("glacierIceScrewWrenchLeanMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("glacierIceScrewWrenchLeanHandle",{height:0.35,diameter:0.05,tessellation:6},scene);a.position.y=0.35;a.rotation.z=0.4;a.parent=root;a.material=wood;a.isPickable=false;
  const b=MeshBuilder.CreateBox("glacierIceScrewWrenchLeanBlade",{width:0.08,height:0.22,depth:0.02},scene);b.position.set(0.12,0.12,0);b.parent=mover;b.material=steel;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateGlacierIceScrewWrenchLean(
  refs: GlacierIceScrewWrenchLeanRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceScrewWrenchLeanProximity(playerX, playerZ);
  if (dist >= 22) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 668;
    refs.nextCueAt = now + 7018 + Math.random() * 6500;
    if (dist < 13) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 668;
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
