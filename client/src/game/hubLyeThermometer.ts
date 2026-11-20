import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ambient feel prop — lye thermometer. */
const POS = { x: 4.1, z: 1.7 };

export function hubLyeThermometerProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}

export function hubLyeThermometerStrength(playerX: number, playerZ: number): number {
  const d = hubLyeThermometerProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubLyeThermometerRefs {
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}

export function createHubLyeThermometer(scene: Scene): HubLyeThermometerRefs {
  const wood = new StandardMaterial("hubLyeThermometerWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("hubLyeThermometerSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("hubLyeThermometerIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("hubLyeThermometerSoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("hubLyeThermometerAccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("hubLyeThermometerRoot", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = 0.58;
  const mover = new TransformNode("hubLyeThermometerMover", scene);
  mover.parent = root;
  const a=MeshBuilder.CreateCylinder("hubLyeThermometerShaft",{height:1.4,diameter:0.03,tessellation:6},scene);a.position.y=0.7;a.rotation.z=0.15;a.parent=mover;a.material=steel;a.isPickable=false;
  return {
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

export function updateHubLyeThermometer(
  refs: HubLyeThermometerRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubLyeThermometerProximity(playerX, playerZ);
  if (dist >= 18) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + 713;
    refs.nextCueAt = now + 8013 + Math.random() * 6500;
    if (dist < 10) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / 713;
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
