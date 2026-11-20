import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Clay honey pot by the kitchen — lid lifts with a sticky drip. */
const POT = { x: -0.5, z: 5.8 };

export function hubHoneyPotProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - POT.x, playerZ - POT.z);
}

export interface HubHoneyPotRefs {
  root: TransformNode;
  lid: TransformNode;
  drip: Mesh;
  nextDripAt: number;
  drippingUntil: number;
}

/** Round pot with wooden lid that peeks open and drips. */
export function createHubHoneyPot(scene: Scene): HubHoneyPotRefs {
  const clay = new StandardMaterial("hubHoneyClayMat", scene);
  clay.diffuseColor = Color3.FromHexString("#8a6038");
  clay.emissiveColor = Color3.FromHexString("#4a3018").scale(0.12);

  const wood = new StandardMaterial("hubHoneyWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const honey = new StandardMaterial("hubHoneyMat", scene);
  honey.diffuseColor = Color3.FromHexString("#d09020");
  honey.emissiveColor = Color3.FromHexString("#a06810").scale(0.25);
  honey.alpha = 0.9;

  const root = new TransformNode("hubHoneyPotRoot", scene);
  root.position = new Vector3(POT.x, 0.5, POT.z);

  const body = MeshBuilder.CreateSphere("hubHoneyBody", {
    diameter: 0.32, segments: 8,
  }, scene);
  body.scaling.y = 0.9;
  body.position.y = 0.12;
  body.parent = root;
  body.material = clay;
  body.isPickable = false;

  const neck = MeshBuilder.CreateCylinder("hubHoneyNeck", {
    height: 0.08, diameter: 0.18, tessellation: 8,
  }, scene);
  neck.position.y = 0.28;
  neck.parent = root;
  neck.material = clay;
  neck.isPickable = false;

  const lid = new TransformNode("hubHoneyLidPivot", scene);
  lid.parent = root;
  lid.position.set(0, 0.34, 0);

  const lidMesh = MeshBuilder.CreateCylinder("hubHoneyLid", {
    height: 0.06, diameter: 0.22, tessellation: 8,
  }, scene);
  lidMesh.parent = lid;
  lidMesh.material = wood;
  lidMesh.isPickable = false;

  const knob = MeshBuilder.CreateSphere("hubHoneyKnob", {
    diameter: 0.06, segments: 5,
  }, scene);
  knob.position.y = 0.05;
  knob.parent = lid;
  knob.material = wood;
  knob.isPickable = false;

  const surface = MeshBuilder.CreateCylinder("hubHoneySurface", {
    height: 0.03, diameter: 0.14, tessellation: 8,
  }, scene);
  surface.position.y = 0.26;
  surface.parent = root;
  surface.material = honey;
  surface.isPickable = false;

  const drip = MeshBuilder.CreateSphere("hubHoneyDrip", {
    diameter: 0.04, segments: 4,
  }, scene);
  drip.position.set(0.1, 0.22, 0);
  drip.parent = root;
  drip.material = honey;
  drip.isPickable = false;
  drip.scaling.setAll(0.01);

  return {
    root,
    lid,
    drip,
    nextDripAt: performance.now() + 2800 + Math.random() * 4000,
    drippingUntil: 0,
  };
}

/** Returns true when a nearby honey drip just started (for SFX). */
export function updateHubHoneyPot(
  refs: HubHoneyPotRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubHoneyPotProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.lid.rotation.z = Math.sin(t * 0.0004) * 0.05;
    refs.drip.scaling.setAll(0.01);
    return false;
  }

  if (now >= refs.nextDripAt) {
    refs.drippingUntil = now + 700;
    refs.nextDripAt = now + 6500 + Math.random() * 11000;
    if (dist < 9) cue = true;
  }

  if (now < refs.drippingUntil) {
    const u = 1 - (refs.drippingUntil - now) / 700;
    refs.lid.rotation.z = Math.sin(u * Math.PI) * 0.45;
    refs.lid.position.y = 0.34 + Math.sin(u * Math.PI) * 0.04;
    refs.drip.scaling.setAll(0.4 + Math.sin(u * Math.PI) * 1.2);
    refs.drip.position.y = 0.22 - u * 0.2;
  } else {
    refs.lid.rotation.z = Math.sin(t * 0.0007) * 0.08;
    refs.lid.position.y = 0.34;
    refs.drip.scaling.setAll(0.01);
    refs.drip.position.y = 0.22;
  }

  return cue;
}
