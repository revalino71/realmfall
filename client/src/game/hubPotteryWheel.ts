import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Kick wheel by the washbasin — clay hums as the platter spins. */
const WHEEL = { x: 0.5, z: 4.5 };

export function hubPotteryWheelProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - WHEEL.x, playerZ - WHEEL.z);
}

/** 0–1 for soft HUD wash near pottery spin. */
export function hubPotteryWheelStrength(playerX: number, playerZ: number): number {
  const d = hubPotteryWheelProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubPotteryWheelRefs {
  root: TransformNode;
  platter: TransformNode;
  pot: Mesh;
  nextSpinAt: number;
  spinningUntil: number;
}

/** Wooden kick-wheel with clay pot that rises while spinning. */
export function createHubPotteryWheel(scene: Scene): HubPotteryWheelRefs {
  const wood = new StandardMaterial("hubPotteryWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const clay = new StandardMaterial("hubPotteryClayMat", scene);
  clay.diffuseColor = Color3.FromHexString("#8a6048");
  clay.emissiveColor = Color3.FromHexString("#4a3020").scale(0.12);

  const wet = new StandardMaterial("hubPotteryWetMat", scene);
  wet.diffuseColor = Color3.FromHexString("#6a5040");
  wet.emissiveColor = Color3.FromHexString("#3a2820").scale(0.1);
  wet.alpha = 0.9;

  const root = new TransformNode("hubPotteryWheelRoot", scene);
  root.position = new Vector3(WHEEL.x, 0, WHEEL.z);
  root.rotation.y = 0.3;

  const base = MeshBuilder.CreateCylinder("hubPotteryBase", {
    height: 0.2, diameter: 0.7, tessellation: 12,
  }, scene);
  base.position.y = 0.1;
  base.parent = root;
  base.material = wood;
  base.isPickable = false;

  const column = MeshBuilder.CreateCylinder("hubPotteryColumn", {
    height: 0.45, diameter: 0.12, tessellation: 8,
  }, scene);
  column.position.y = 0.4;
  column.parent = root;
  column.material = wood;
  column.isPickable = false;

  const platter = new TransformNode("hubPotteryPlatterPivot", scene);
  platter.parent = root;
  platter.position.set(0, 0.65, 0);

  const disc = MeshBuilder.CreateCylinder("hubPotteryDisc", {
    height: 0.06, diameter: 0.55, tessellation: 14,
  }, scene);
  disc.parent = platter;
  disc.material = wood;
  disc.isPickable = false;

  const pot = MeshBuilder.CreateCylinder("hubPotteryPot", {
    height: 0.25, diameterTop: 0.18, diameterBottom: 0.22, tessellation: 10,
  }, scene);
  pot.position.y = 0.15;
  pot.parent = platter;
  pot.material = clay;
  pot.isPickable = false;

  // Kick pedal
  const pedal = MeshBuilder.CreateBox("hubPotteryPedal", {
    width: 0.25, height: 0.04, depth: 0.35,
  }, scene);
  pedal.position.set(0.25, 0.08, 0.2);
  pedal.rotation.x = 0.2;
  pedal.parent = root;
  pedal.material = wet;
  pedal.isPickable = false;

  // Clay scraps
  const scrap = MeshBuilder.CreateSphere("hubPotteryScrap", {
    diameter: 0.12, segments: 5,
  }, scene);
  scrap.scaling.y = 0.4;
  scrap.position.set(-0.25, 0.04, 0.15);
  scrap.parent = root;
  scrap.material = clay;
  scrap.isPickable = false;

  return {
    root,
    platter,
    pot,
    nextSpinAt: performance.now() + 2800 + Math.random() * 4000,
    spinningUntil: 0,
  };
}

/** Returns true when a nearby pottery spin just started (for SFX). */
export function updateHubPotteryWheel(
  refs: HubPotteryWheelRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubPotteryWheelProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.platter.rotation.y = t * 0.0003;
    refs.pot.scaling.y = 1;
    return false;
  }

  if (now >= refs.nextSpinAt) {
    refs.spinningUntil = now + 1200;
    refs.nextSpinAt = now + 6500 + Math.random() * 11000;
    if (dist < 9) cue = true;
  }

  if (now < refs.spinningUntil) {
    const u = 1 - (refs.spinningUntil - now) / 1200;
    refs.platter.rotation.y += 0.18 + Math.sin(u * Math.PI) * 0.12;
    refs.pot.scaling.y = 1 + Math.sin(u * Math.PI) * 0.35;
    refs.pot.scaling.x = 1 - Math.sin(u * Math.PI) * 0.1;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.02 * (1 - u);
  } else {
    refs.platter.rotation.y += 0.02;
    refs.pot.scaling.y = 1 + Math.sin(t * 0.001) * 0.03;
    refs.pot.scaling.x = 1;
    refs.root.rotation.z = 0;
  }

  return cue;
}
