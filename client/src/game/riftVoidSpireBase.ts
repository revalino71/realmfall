import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — void spire base. */
const POS = { x: 2.8, z: -70.0 };

export function riftVoidSpireBaseProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function riftVoidSpireBaseStrength(playerX: number, playerZ: number): number {
  const d = riftVoidSpireBaseProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface RiftVoidSpireBaseRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createRiftVoidSpireBase(scene: Scene): RiftVoidSpireBaseRefs {
  const wood = new StandardMaterial("riftVoidSpireBaseWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("riftVoidSpireBaseSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("riftVoidSpireBaseIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("riftVoidSpireBaseSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("riftVoidSpireBaseAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("riftVoidSpireBaseRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.38;
  const mover = new TransformNode("riftVoidSpireBaseMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("riftVoidSpireBasePost",{height:0.9,diameterTop:0.12,diameterBottom:0.18,tessellation:10},scene);a.position.y=0.45;a.parent=root;a.material=ice;a.isPickable=false;
  const b=MeshBuilder.CreateTorus("riftVoidSpireBaseRope",{diameter:0.28,thickness:0.04,tessellation:10},scene);b.position.y=0.7;b.parent=mover;b.material=soft;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateRiftVoidSpireBase(
  refs: RiftVoidSpireBaseRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftVoidSpireBaseProximity(playerX, playerZ);
  if (dist >= 20) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 725;
    refs.nextCueAt = now + 7225 + Math.random() * 4500;
    if (dist < 12) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 725;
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
