import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — fox track marker. */
const POS = { x: -8.0, z: 54.0 };

export function outskirtsFoxTrackProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function outskirtsFoxTrackStrength(playerX: number, playerZ: number): number {
  const d = outskirtsFoxTrackProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsFoxTrackRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createOutskirtsFoxTrack(scene: Scene): OutskirtsFoxTrackRefs {
  const wood = new StandardMaterial("outskirtsFoxTrackWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("outskirtsFoxTrackSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("outskirtsFoxTrackIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("outskirtsFoxTrackSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("outskirtsFoxTrackAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("outskirtsFoxTrackRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = 0.80;
  const mover = new TransformNode("outskirtsFoxTrackMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("outskirtsFoxTrackStake",{height:0.8,diameterTop:0.03,diameterBottom:0.06,tessellation:6},scene);a.position.y=0.4;a.parent=root;a.material=wood;a.isPickable=false;
  const b=MeshBuilder.CreateBox("outskirtsFoxTrackFlag",{width:0.12,height:0.08,depth:0.01},scene);b.position.set(0.08,0.7,0);b.parent=mover;b.material=accent;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateOutskirtsFoxTrack(
  refs: OutskirtsFoxTrackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsFoxTrackProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 691;
    refs.nextCueAt = now + 7941 + Math.random() * 6500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 691;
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
