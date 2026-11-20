import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Short fishing stool by the ice hut — wood creaks when the ice shifts under it. */
const STOOL = { x: 70.5, z: 53.5 };

export function lakeFishingStoolProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STOOL.x, playerZ - STOOL.z);
}

/** 0–1 for soft HUD wash near fishing stool. */
export function lakeFishingStoolStrength(playerX: number, playerZ: number): number {
  const d = lakeFishingStoolProximity(playerX, playerZ);
  return d < 15 ? 1 - d / 15 : 0;
}

export interface LakeFishingStoolRefs {
  root: TransformNode;
  seat: Mesh;
  nextCreakAt: number;
  creakingUntil: number;
}

/** Three-legged fishing stool with a hole in the seat — distinct from milking stool. */
export function createLakeFishingStool(scene: Scene): LakeFishingStoolRefs {
  const wood = new StandardMaterial("lakeFishingStoolWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const ice = new StandardMaterial("lakeFishingStoolIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.15);
  ice.alpha = 0.6;

  const root = new TransformNode("lakeFishingStoolRoot", scene);
  root.position = new Vector3(STOOL.x, 0.08, STOOL.z);
  root.rotation.y = 0.8;

  // Three splayed legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = MeshBuilder.CreateCylinder(`lakeFishingStoolLeg_${i}`, {
      height: 0.45, diameter: 0.05, tessellation: 5,
    }, scene);
    leg.position.set(Math.cos(a) * 0.18, 0.2, Math.sin(a) * 0.18);
    leg.rotation.z = Math.cos(a) * 0.25;
    leg.rotation.x = Math.sin(a) * 0.25;
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;

    const foot = MeshBuilder.CreateCylinder(`lakeFishingStoolFoot_${i}`, {
      height: 0.04, diameter: 0.12, tessellation: 6,
    }, scene);
    foot.position.set(Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.22);
    foot.parent = root;
    foot.material = ice;
    foot.isPickable = false;
  }

  const seat = MeshBuilder.CreateCylinder("lakeFishingStoolSeat", {
    height: 0.06, diameter: 0.4, tessellation: 12,
  }, scene);
  seat.position.y = 0.42;
  seat.parent = root;
  seat.material = wood;
  seat.isPickable = false;

  // Center hole ring (fishing hole seat)
  const ring = MeshBuilder.CreateTorus("lakeFishingStoolHole", {
    diameter: 0.14, thickness: 0.03, tessellation: 10,
  }, scene);
  ring.position.y = 0.46;
  ring.rotation.x = Math.PI / 2;
  ring.parent = root;
  ring.material = wood;
  ring.isPickable = false;

  // Tackle box under seat
  const box = MeshBuilder.CreateBox("lakeFishingStoolTackle", {
    width: 0.2, height: 0.1, depth: 0.14,
  }, scene);
  box.position.set(0.12, 0.2, 0);
  box.parent = root;
  box.material = wood;
  box.isPickable = false;

  return {
    root,
    seat,
    nextCreakAt: performance.now() + 3500 + Math.random() * 4500,
    creakingUntil: 0,
  };
}

/** Returns true when a nearby stool creak just started (for SFX). */
export function updateLakeFishingStool(
  refs: LakeFishingStoolRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeFishingStoolProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.seat.position.y = 0.42 + Math.sin(t * 0.0004) * 0.005;
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakingUntil = now + 700;
    refs.nextCreakAt = now + 8000 + Math.random() * 14000;
    if (dist < 12) cue = true;
  }

  if (now < refs.creakingUntil) {
    const u = 1 - (refs.creakingUntil - now) / 700;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.05 * (1 - u);
    refs.root.rotation.x = Math.sin(u * Math.PI * 2) * 0.03 * (1 - u);
    refs.seat.position.y = 0.42 + Math.sin(u * Math.PI * 4) * 0.025 * (1 - u);
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0007) * 0.015;
    refs.root.rotation.x = Math.sin(t * 0.0005) * 0.01;
    refs.seat.position.y = 0.42 + Math.sin(t * 0.001) * 0.008;
  }

  return cue;
}
