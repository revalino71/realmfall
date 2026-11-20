import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — beeswax pot. */
const POS = { x: 1.2, z: 3.8 };

export function hubBeeswaxPotProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function hubBeeswaxPotStrength(playerX: number, playerZ: number): number {
  const d = hubBeeswaxPotProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubBeeswaxPotRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createHubBeeswaxPot(scene: Scene): HubBeeswaxPotRefs {
  const wood = new StandardMaterial("hubBeeswaxPotWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("hubBeeswaxPotSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("hubBeeswaxPotIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("hubBeeswaxPotSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("hubBeeswaxPotAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("hubBeeswaxPotRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.34;
  const mover = new TransformNode("hubBeeswaxPotMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("hubBeeswaxPotBody",{height:0.28,diameterTop:0.22,diameterBottom:0.26,tessellation:12},scene);a.position.y=0.2;a.parent=root;a.material=steel;a.isPickable=false;
  const b=MeshBuilder.CreateCylinder("hubBeeswaxPotLid",{height:0.04,diameter:0.2,tessellation:10},scene);b.position.y=0.36;b.parent=mover;b.material=steel;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateHubBeeswaxPot(
  refs: HubBeeswaxPotRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBeeswaxPotProximity(playerX, playerZ);
  if (dist >= 18) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 748;
    refs.nextCueAt = now + 8148 + Math.random() * 6500;
    if (dist < 10) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 748;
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
