import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — wash line. */
const POS = { x: 11.0, z: 48.0 };

export function outskirtsWashLineProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function outskirtsWashLineStrength(playerX: number, playerZ: number): number {
  const d = outskirtsWashLineProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsWashLineRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createOutskirtsWashLine(scene: Scene): OutskirtsWashLineRefs {
  const wood = new StandardMaterial("outskirtsWashLineWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("outskirtsWashLineSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("outskirtsWashLineIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("outskirtsWashLineSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("outskirtsWashLineAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("outskirtsWashLineRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = 0.94;
  const mover = new TransformNode("outskirtsWashLineMover", scene);
  mover.parent = root;
  for(let i=0;i<3;i++){const l=MeshBuilder.CreateTorus(`outskirtsWashLineLoop_${i}`,{diameter:0.35-i*0.04,thickness:0.05,tessellation:12},scene);l.position.y=0.08+i*0.06;l.rotation.x=Math.PI/2;l.parent=root;l.material=soft;l.isPickable=false;}
  const e=MeshBuilder.CreateCylinder("outskirtsWashLineEnd",{height:0.25,diameter:0.03,tessellation:6},scene);e.position.set(0.2,0.2,0);e.parent=mover;e.material=soft;e.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateOutskirtsWashLine(
  refs: OutskirtsWashLineRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsWashLineProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 787;
    refs.nextCueAt = now + 8087 + Math.random() * 4500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 787;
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
