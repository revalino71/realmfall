import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — prusik spare. */
const POS = { x: -65.0, z: 71.0 };

export function glacierPrusikSpareProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function glacierPrusikSpareStrength(playerX: number, playerZ: number): number {
  const d = glacierPrusikSpareProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierPrusikSpareRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createGlacierPrusikSpare(scene: Scene): GlacierPrusikSpareRefs {
  const wood = new StandardMaterial("glacierPrusikSpareWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("glacierPrusikSpareSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("glacierPrusikSpareIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("glacierPrusikSpareSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("glacierPrusikSpareAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("glacierPrusikSpareRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = 0.56;
  const mover = new TransformNode("glacierPrusikSpareMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateTorus("glacierPrusikSpareCoil",{diameter:0.25,thickness:0.05,tessellation:12},scene);a.position.y=0.15;a.rotation.x=Math.PI/2;a.parent=root;a.material=soft;a.isPickable=false;
  const b=MeshBuilder.CreateTorus("glacierPrusikSpareLoop",{diameter:0.12,thickness:0.025,tessellation:10},scene);b.position.y=0.3;b.parent=mover;b.material=soft;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateGlacierPrusikSpare(
  refs: GlacierPrusikSpareRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierPrusikSpareProximity(playerX, playerZ);
  if (dist >= 22) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 666;
    refs.nextCueAt = now + 7316 + Math.random() * 4500;
    if (dist < 13) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 666;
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
