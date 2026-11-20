import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Small smokehouse by the kitchen — door vents with a smoky whoosh. */
const HOUSE = { x: 3.2, z: 4.2 };

export function hubSmokehouseProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HOUSE.x, playerZ - HOUSE.z);
}

/** 0–1 for soft HUD haze near smokehouse vent. */
export function hubSmokehouseStrength(playerX: number, playerZ: number): number {
  const d = hubSmokehouseProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubSmokehouseRefs {
  root: TransformNode;
  door: TransformNode;
  smokePuff: Mesh;
  nextVentAt: number;
  ventingUntil: number;
}

/** Timber shed with vented door and chimney puff. */
export function createHubSmokehouse(scene: Scene): HubSmokehouseRefs {
  const wood = new StandardMaterial("hubSmokeWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.12);

  const dark = new StandardMaterial("hubSmokeDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#2a2018");
  dark.emissiveColor = Color3.FromHexString("#100c08").scale(0.1);

  const smoke = new StandardMaterial("hubSmokePuffMat", scene);
  smoke.diffuseColor = Color3.FromHexString("#808080");
  smoke.emissiveColor = Color3.FromHexString("#505050").scale(0.15);
  smoke.alpha = 0.45;

  const root = new TransformNode("hubSmokehouseRoot", scene);
  root.position = new Vector3(HOUSE.x, 0, HOUSE.z);
  root.rotation.y = -0.3;

  const body = MeshBuilder.CreateBox("hubSmokeBody", {
    width: 0.9, height: 1.1, depth: 0.7,
  }, scene);
  body.position.y = 0.55;
  body.parent = root;
  body.material = wood;
  body.isPickable = false;

  const roof = MeshBuilder.CreateBox("hubSmokeRoof", {
    width: 1.05, height: 0.12, depth: 0.85,
  }, scene);
  roof.position.y = 1.2;
  roof.rotation.x = -0.12;
  roof.parent = root;
  roof.material = dark;
  roof.isPickable = false;

  const chimney = MeshBuilder.CreateCylinder("hubSmokeChimney", {
    height: 0.4, diameter: 0.14, tessellation: 6,
  }, scene);
  chimney.position.set(-0.2, 1.45, -0.1);
  chimney.parent = root;
  chimney.material = dark;
  chimney.isPickable = false;

  const door = new TransformNode("hubSmokeDoorPivot", scene);
  door.parent = root;
  door.position.set(0.45, 0.5, 0.36);

  const doorMesh = MeshBuilder.CreateBox("hubSmokeDoor", {
    width: 0.06, height: 0.7, depth: 0.35,
  }, scene);
  doorMesh.position.x = 0.03;
  doorMesh.parent = door;
  doorMesh.material = dark;
  doorMesh.isPickable = false;

  // Hanging meat silhouettes inside (visible when door opens)
  for (let i = 0; i < 2; i++) {
    const meat = MeshBuilder.CreateSphere(`hubSmokeMeat_${i}`, {
      diameter: 0.12, segments: 5,
    }, scene);
    meat.scaling.set(0.7, 1.4, 0.6);
    meat.position.set(-0.15 + i * 0.25, 0.7, 0.1);
    meat.parent = root;
    meat.material = dark;
    meat.isPickable = false;
  }

  const smokePuff = MeshBuilder.CreateSphere("hubSmokePuff", {
    diameter: 0.25, segments: 5,
  }, scene);
  smokePuff.position.set(-0.2, 1.7, -0.1);
  smokePuff.parent = root;
  smokePuff.material = smoke;
  smokePuff.isPickable = false;
  smokePuff.scaling.setAll(0.2);

  return {
    root,
    door,
    smokePuff,
    nextVentAt: performance.now() + 3000 + Math.random() * 4000,
    ventingUntil: 0,
  };
}

/** Returns true when a nearby smoke vent just started (for SFX). */
export function updateHubSmokehouse(
  refs: HubSmokehouseRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubSmokehouseProximity(playerX, playerZ);
  const near = dist < 18;
  const mat = refs.smokePuff.material as StandardMaterial;

  if (!near) {
    refs.door.rotation.y = 0;
    refs.smokePuff.scaling.setAll(0.2 + Math.sin(t * 0.002) * 0.05);
    if (mat) mat.alpha = 0.25;
    return false;
  }

  if (now >= refs.nextVentAt) {
    refs.ventingUntil = now + 900;
    refs.nextVentAt = now + 7500 + Math.random() * 13000;
    if (dist < 10) cue = true;
  }

  if (now < refs.ventingUntil) {
    const u = 1 - (refs.ventingUntil - now) / 900;
    refs.door.rotation.y = Math.sin(u * Math.PI) * 0.9;
    const s = 0.3 + Math.sin(u * Math.PI) * 1.4;
    refs.smokePuff.scaling.set(s, s * 1.3, s);
    refs.smokePuff.position.y = 1.7 + u * 0.4;
    if (mat) mat.alpha = 0.55 * (1 - u * 0.6);
  } else {
    refs.door.rotation.y = Math.sin(t * 0.0005) * 0.05;
    refs.smokePuff.position.y = 1.7 + Math.sin(t * 0.0015) * 0.05;
    refs.smokePuff.scaling.setAll(0.25 + Math.sin(t * 0.003) * 0.08);
    if (mat) mat.alpha = 0.35;
  }

  return cue;
}
