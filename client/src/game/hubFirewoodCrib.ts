import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — firewood crib. */
const POS = { x: 5.0, z: 7.0 };

export function hubFirewoodCribProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function hubFirewoodCribStrength(playerX: number, playerZ: number): number {
  const d = hubFirewoodCribProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubFirewoodCribRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createHubFirewoodCrib(scene: Scene): HubFirewoodCribRefs {
  const wood = new StandardMaterial("hubFirewoodCribWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("hubFirewoodCribSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("hubFirewoodCribIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("hubFirewoodCribSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("hubFirewoodCribAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("hubFirewoodCribRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = -0.20;
  const mover = new TransformNode("hubFirewoodCribMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateBox("hubFirewoodCribCrate",{width:0.4,height:0.28,depth:0.35},scene);a.position.y=0.18;a.parent=root;a.material=wood;a.isPickable=false;
  const b=MeshBuilder.CreateBox("hubFirewoodCribLid",{width:0.42,height:0.03,depth:0.37},scene);b.position.y=0.34;b.parent=mover;b.material=wood;b.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateHubFirewoodCrib(
  refs: HubFirewoodCribRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubFirewoodCribProximity(playerX, playerZ);
  if (dist >= 18) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 700;
    refs.nextCueAt = now + 7500 + Math.random() * 5500;
    if (dist < 10) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 700;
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
