import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — void orb shroud pin. */
const POS = { x: -5.6, z: -83.0 };

export function riftVoidOrbShroudPinProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function riftVoidOrbShroudPinStrength(playerX: number, playerZ: number): number {
  const d = riftVoidOrbShroudPinProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface RiftVoidOrbShroudPinRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createRiftVoidOrbShroudPin(scene: Scene): RiftVoidOrbShroudPinRefs {
  const wood = new StandardMaterial("riftVoidOrbShroudPinWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("riftVoidOrbShroudPinSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("riftVoidOrbShroudPinIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("riftVoidOrbShroudPinSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("riftVoidOrbShroudPinAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("riftVoidOrbShroudPinRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = 0.48;
  const mover = new TransformNode("riftVoidOrbShroudPinMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("riftVoidOrbShroudPinStake",{height:0.8,diameterTop:0.03,diameterBottom:0.06,tessellation:6},scene);a.position.y=0.4;a.parent=root;a.material=wood;a.isPickable=false;
  const b=MeshBuilder.CreateBox("riftVoidOrbShroudPinFlag",{width:0.12,height:0.08,depth:0.01},scene);b.position.set(0.08,0.7,0);b.parent=mover;b.material=accent;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateRiftVoidOrbShroudPin(
  refs: RiftVoidOrbShroudPinRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftVoidOrbShroudPinProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 660;
    refs.nextCueAt = now + 7210 + Math.random() * 4500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 660;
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
