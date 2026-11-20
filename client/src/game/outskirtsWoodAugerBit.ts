import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — wood auger bit. */
const POS = { x: -7.5, z: 39.0 };

export function outskirtsWoodAugerBitProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function outskirtsWoodAugerBitStrength(playerX: number, playerZ: number): number {
  const d = outskirtsWoodAugerBitProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsWoodAugerBitRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createOutskirtsWoodAugerBit(scene: Scene): OutskirtsWoodAugerBitRefs {
  const wood = new StandardMaterial("outskirtsWoodAugerBitWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("outskirtsWoodAugerBitSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("outskirtsWoodAugerBitIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("outskirtsWoodAugerBitSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("outskirtsWoodAugerBitAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("outskirtsWoodAugerBitRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.52;
  const mover = new TransformNode("outskirtsWoodAugerBitMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateBox("outskirtsWoodAugerBitFace",{width:0.5,height:0.7,depth:0.12},scene);a.position.set(0,0.5,-0.08);a.parent=root;a.material=ice;a.isPickable=false;
  const b=MeshBuilder.CreateCylinder("outskirtsWoodAugerBitTube",{height:0.35,diameter:0.07,tessellation:8},scene);b.rotation.x=Math.PI/2;b.position.set(0,0.45,0.05);b.parent=mover;b.material=steel;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateOutskirtsWoodAugerBit(
  refs: OutskirtsWoodAugerBitRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsWoodAugerBitProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 662;
    refs.nextCueAt = now + 6512 + Math.random() * 6500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 662;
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
