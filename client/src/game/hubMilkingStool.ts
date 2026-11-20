import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Three-legged milking stool by the chicken yard — scoots with a wood scrape. */
const STOOL = { x: 7.0, z: 4.0 };

export function hubMilkingStoolProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STOOL.x, playerZ - STOOL.z);
}

export interface HubMilkingStoolRefs {
  root: TransformNode;
  nextScootAt: number;
  scootingUntil: number;
  homeX: number;
  homeZ: number;
}

/** Low wooden stool that occasionally scrapes a short scoot. */
export function createHubMilkingStool(scene: Scene): HubMilkingStoolRefs {
  const wood = new StandardMaterial("hubMilkingStoolWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const worn = new StandardMaterial("hubMilkingStoolWornMat", scene);
  worn.diffuseColor = Color3.FromHexString("#7a5a38");
  worn.emissiveColor = Color3.FromHexString("#3a2818").scale(0.1);

  const root = new TransformNode("hubMilkingStoolRoot", scene);
  root.position = new Vector3(STOOL.x, 0.02, STOOL.z);
  root.rotation.y = -0.3;

  const seat = MeshBuilder.CreateCylinder("hubMilkingStoolSeat", {
    height: 0.08, diameter: 0.42, tessellation: 10,
  }, scene);
  seat.position.y = 0.38;
  seat.parent = root;
  seat.material = worn;
  seat.isPickable = false;

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = MeshBuilder.CreateCylinder(`hubMilkingStoolLeg_${i}`, {
      height: 0.4, diameterTop: 0.04, diameterBottom: 0.06, tessellation: 5,
    }, scene);
    leg.position.set(Math.cos(a) * 0.14, 0.18, Math.sin(a) * 0.14);
    leg.rotation.z = Math.cos(a) * 0.12;
    leg.rotation.x = Math.sin(a) * 0.12;
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;
  }

  // Pail beside stool
  const pail = MeshBuilder.CreateCylinder("hubMilkingStoolPail", {
    height: 0.28, diameterTop: 0.22, diameterBottom: 0.18, tessellation: 8,
  }, scene);
  pail.position.set(0.35, 0.16, 0.1);
  pail.parent = root;
  pail.material = wood;
  pail.isPickable = false;

  const handle = MeshBuilder.CreateTorus("hubMilkingStoolPailHandle", {
    diameter: 0.18, thickness: 0.02, tessellation: 10,
  }, scene);
  handle.position.set(0.35, 0.32, 0.1);
  handle.rotation.x = Math.PI / 2;
  handle.parent = root;
  handle.material = wood;
  handle.isPickable = false;

  return {
    root,
    nextScootAt: performance.now() + 3000 + Math.random() * 4000,
    scootingUntil: 0,
    homeX: STOOL.x,
    homeZ: STOOL.z,
  };
}

/** Returns true when a nearby stool scoot just started (for SFX). */
export function updateHubMilkingStool(
  refs: HubMilkingStoolRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubMilkingStoolProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.root.position.x = refs.homeX;
    refs.root.position.z = refs.homeZ;
    refs.root.rotation.z = 0;
    return false;
  }

  if (now >= refs.nextScootAt) {
    refs.scootingUntil = now + 550;
    refs.nextScootAt = now + 6500 + Math.random() * 11000;
    if (dist < 10) cue = true;
  }

  if (now < refs.scootingUntil) {
    const u = 1 - (refs.scootingUntil - now) / 550;
    const scoot = Math.sin(u * Math.PI) * 0.18;
    refs.root.position.x = refs.homeX + scoot;
    refs.root.position.z = refs.homeZ + scoot * 0.4;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
    refs.root.rotation.y = -0.3 + Math.sin(u * Math.PI) * 0.15;
  } else {
    refs.root.position.x += (refs.homeX - refs.root.position.x) * 0.08;
    refs.root.position.z += (refs.homeZ - refs.root.position.z) * 0.08;
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
    refs.root.rotation.y = -0.3 + Math.sin(t * 0.0004) * 0.03;
  }

  return cue;
}
