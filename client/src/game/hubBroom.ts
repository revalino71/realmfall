import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const BROOM = { x: 3.4, z: 6.2 };

export function hubBroomProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BROOM.x, playerZ - BROOM.z);
}

export interface HubBroomRefs {
  pivot: TransformNode;
  shaft: Mesh;
  head: Mesh;
  nextSweepAt: number;
  sweepUntil: number;
}

/** Straw broom by the hub crates — occasionally sweeps the packed snow. */
export function createHubBroom(scene: Scene): HubBroomRefs {
  const wood = new StandardMaterial("hubBroomWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a4a28");
  wood.emissiveColor = Color3.FromHexString("#3a2810").scale(0.1);

  const straw = new StandardMaterial("hubBroomStrawMat", scene);
  straw.diffuseColor = Color3.FromHexString("#c4a050");
  straw.emissiveColor = Color3.FromHexString("#8a6828").scale(0.12);

  const pivot = new TransformNode("hubBroomPivot", scene);
  pivot.position = new Vector3(BROOM.x, 0.05, BROOM.z);
  pivot.rotation.y = 0.6;

  const shaft = MeshBuilder.CreateCylinder("hubBroomShaft", {
    height: 1.15, diameter: 0.05, tessellation: 6,
  }, scene);
  shaft.position.y = 0.7;
  shaft.parent = pivot;
  shaft.material = wood;
  shaft.isPickable = false;

  const head = MeshBuilder.CreateCylinder("hubBroomHead", {
    height: 0.35, diameterTop: 0.08, diameterBottom: 0.28, tessellation: 8,
  }, scene);
  head.position.y = 0.12;
  head.parent = pivot;
  head.material = straw;
  head.isPickable = false;

  // Resting lean
  pivot.rotation.z = 0.35;
  pivot.rotation.x = -0.15;

  return {
    pivot,
    shaft,
    head,
    nextSweepAt: performance.now() + 3000 + Math.random() * 4000,
    sweepUntil: 0,
  };
}

/** Returns true when a nearby sweep just started (for SFX). */
export function updateHubBroom(
  refs: HubBroomRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBroomProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.pivot.rotation.z = 0.35;
    refs.pivot.rotation.x = -0.15;
    return false;
  }

  if (now >= refs.nextSweepAt) {
    refs.sweepUntil = now + 1200;
    refs.nextSweepAt = now + 5000 + Math.random() * 9000;
    if (dist < 11) cue = true;
  }

  if (now < refs.sweepUntil) {
    const u = 1 - (refs.sweepUntil - now) / 1200;
    // Pick up, sweep arcs, settle
    const lift = Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.25;
    const swing = Math.sin(u * Math.PI * 3) * 0.55 * (1 - u * 0.3);
    refs.pivot.rotation.z = 0.1 + lift;
    refs.pivot.rotation.y = 0.6 + swing;
    refs.pivot.rotation.x = -0.05 + Math.sin(u * Math.PI * 2) * 0.2;
    refs.head.scaling.x = 1 + Math.abs(Math.sin(u * Math.PI * 4)) * 0.08;
  } else {
    const idle = Math.sin(t * 0.0008) * 0.03;
    refs.pivot.rotation.z = 0.35 + idle;
    refs.pivot.rotation.x = -0.15 + Math.cos(t * 0.0006) * 0.02;
    refs.pivot.rotation.y = 0.6 + Math.sin(t * 0.0004) * 0.04;
    refs.head.scaling.x = 1;
  }

  return cue;
}
