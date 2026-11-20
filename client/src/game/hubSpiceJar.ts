import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ceramic spice jar on the pantry shelf — cork pops and seeds rattle when shaken. */
const JAR = { x: -2.5, z: 5.5 };

export function hubSpiceJarProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - JAR.x, playerZ - JAR.z);
}

/** 0–1 for soft HUD spice wash near jar. */
export function hubSpiceJarStrength(playerX: number, playerZ: number): number {
  const d = hubSpiceJarProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubSpiceJarRefs {
  root: TransformNode;
  jar: TransformNode;
  nextShakeAt: number;
  shakingUntil: number;
}

/** Glazed jar with cork stopper — distinct from spice rack / mortar. */
export function createHubSpiceJar(scene: Scene): HubSpiceJarRefs {
  const wood = new StandardMaterial("hubSpiceJarWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const glaze = new StandardMaterial("hubSpiceJarGlazeMat", scene);
  glaze.diffuseColor = Color3.FromHexString("#8a5040");
  glaze.emissiveColor = Color3.FromHexString("#603020").scale(0.18);
  glaze.specularColor = Color3.FromHexString("#c08060").scale(0.35);

  const cork = new StandardMaterial("hubSpiceJarCorkMat", scene);
  cork.diffuseColor = Color3.FromHexString("#c0a060");
  cork.emissiveColor = Color3.FromHexString("#806040").scale(0.12);

  const seed = new StandardMaterial("hubSpiceJarSeedMat", scene);
  seed.diffuseColor = Color3.FromHexString("#c07030");
  seed.emissiveColor = Color3.FromHexString("#804018").scale(0.2);

  const root = new TransformNode("hubSpiceJarRoot", scene);
  root.position = new Vector3(JAR.x, 0, JAR.z);
  root.rotation.y = 0.35;

  const shelf = MeshBuilder.CreateBox("hubSpiceJarShelf", {
    width: 0.4, height: 0.05, depth: 0.3,
  }, scene);
  shelf.position.y = 0.65;
  shelf.parent = root;
  shelf.material = wood;
  shelf.isPickable = false;

  const jar = new TransformNode("hubSpiceJarBody", scene);
  jar.parent = root;
  jar.position.y = 0.68;

  const body = MeshBuilder.CreateCylinder("hubSpiceJarPot", {
    height: 0.32, diameterTop: 0.16, diameterBottom: 0.2, tessellation: 10,
  }, scene);
  body.position.y = 0.18;
  body.parent = jar;
  body.material = glaze;
  body.isPickable = false;

  const neck = MeshBuilder.CreateCylinder("hubSpiceJarNeck", {
    height: 0.08, diameter: 0.1, tessellation: 8,
  }, scene);
  neck.position.y = 0.38;
  neck.parent = jar;
  neck.material = glaze;
  neck.isPickable = false;

  const stopper = MeshBuilder.CreateCylinder("hubSpiceJarStopper", {
    height: 0.08, diameterTop: 0.08, diameterBottom: 0.1, tessellation: 8,
  }, scene);
  stopper.position.y = 0.46;
  stopper.parent = jar;
  stopper.material = cork;
  stopper.isPickable = false;

  // Label band
  const band = MeshBuilder.CreateTorus("hubSpiceJarBand", {
    diameter: 0.18, thickness: 0.02, tessellation: 10,
  }, scene);
  band.position.y = 0.2;
  band.rotation.x = Math.PI / 2;
  band.parent = jar;
  band.material = seed;
  band.isPickable = false;

  return {
    root,
    jar,
    nextShakeAt: performance.now() + 3000 + Math.random() * 4000,
    shakingUntil: 0,
  };
}

/** Returns true when a nearby jar shake just started (for SFX). */
export function updateHubSpiceJar(
  refs: HubSpiceJarRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubSpiceJarProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.jar.rotation.z = 0;
    refs.jar.rotation.x = 0;
    return false;
  }

  if (now >= refs.nextShakeAt) {
    refs.shakingUntil = now + 700;
    refs.nextShakeAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.shakingUntil) {
    const u = 1 - (refs.shakingUntil - now) / 700;
    refs.jar.rotation.z = Math.sin(u * Math.PI * 8) * 0.2 * (1 - u);
    refs.jar.rotation.x = Math.sin(u * Math.PI * 6) * 0.1 * (1 - u);
    refs.jar.position.y = 0.68 + Math.abs(Math.sin(u * Math.PI * 4)) * 0.03 * (1 - u);
  } else {
    refs.jar.rotation.z = Math.sin(t * 0.0008) * 0.02;
    refs.jar.rotation.x = 0;
    refs.jar.position.y = 0.68;
  }

  return cue;
}
