import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Ice fishing hole on the frozen lake. */
const HOLE = { x: 62, z: 56 };

export function lakeFishHoleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HOLE.x, playerZ - HOLE.z);
}

export interface LakeFishHoleRefs {
  water: Mesh;
  rim: Mesh;
  bobber: Mesh;
  line: Mesh;
  mist: ParticleSystem;
  nextNibbleAt: number;
  nibbleUntil: number;
}

/** Cut fishing hole with bobber — cold mist and occasional nibble. */
export function createLakeFishHole(scene: Scene): LakeFishHoleRefs {
  const ice = new StandardMaterial("lakeFishHoleIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a8c8e0");
  ice.emissiveColor = Color3.FromHexString("#6a90b0").scale(0.15);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.5);

  const darkWater = new StandardMaterial("lakeFishHoleWaterMat", scene);
  darkWater.diffuseColor = Color3.FromHexString("#1a3048");
  darkWater.emissiveColor = Color3.FromHexString("#0a1828").scale(0.35);
  darkWater.alpha = 0.92;

  const wood = new StandardMaterial("lakeFishHoleWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const cork = new StandardMaterial("lakeFishHoleCorkMat", scene);
  cork.diffuseColor = Color3.FromHexString("#c05040");
  cork.emissiveColor = Color3.FromHexString("#802018").scale(0.2);

  const root = new TransformNode("lakeFishHoleRoot", scene);
  root.position = new Vector3(HOLE.x, 0.06, HOLE.z);

  const rim = MeshBuilder.CreateTorus("lakeFishHoleRim", {
    diameter: 1.05, thickness: 0.12, tessellation: 16,
  }, scene);
  rim.position.y = 0.02;
  rim.parent = root;
  rim.material = ice;
  rim.isPickable = false;

  const water = MeshBuilder.CreateCylinder("lakeFishHoleWater", {
    height: 0.06, diameter: 0.9, tessellation: 16,
  }, scene);
  water.position.y = -0.01;
  water.parent = root;
  water.material = darkWater;
  water.isPickable = false;

  // Short rod stuck in ice
  const rod = MeshBuilder.CreateCylinder("lakeFishHoleRod", {
    height: 1.1, diameter: 0.04, tessellation: 5,
  }, scene);
  rod.position.set(0.55, 0.55, 0.15);
  rod.rotation.z = -0.55;
  rod.parent = root;
  rod.material = wood;
  rod.isPickable = false;

  const line = MeshBuilder.CreateCylinder("lakeFishHoleLine", {
    height: 0.55, diameter: 0.015, tessellation: 4,
  }, scene);
  line.position.set(0.15, 0.35, 0.05);
  line.parent = root;
  line.material = wood;
  line.isPickable = false;

  const bobber = MeshBuilder.CreateSphere("lakeFishHoleBobber", {
    diameter: 0.1, segments: 5,
  }, scene);
  bobber.position.set(0.05, 0.08, 0);
  bobber.parent = root;
  bobber.material = cork;
  bobber.isPickable = false;

  const mist = new ParticleSystem("lakeFishHoleMist", 60, scene);
  mist.particleTexture = new Texture(FLARE, scene);
  mist.emitter = new Vector3(HOLE.x, 0.1, HOLE.z);
  mist.minEmitBox = new Vector3(-0.3, 0, -0.3);
  mist.maxEmitBox = new Vector3(0.3, 0.05, 0.3);
  mist.color1 = new Color4(0.75, 0.88, 1, 0.3);
  mist.color2 = new Color4(0.5, 0.68, 0.85, 0);
  mist.minSize = 0.15;
  mist.maxSize = 0.5;
  mist.minLifeTime = 1.2;
  mist.maxLifeTime = 2.8;
  mist.emitRate = 6;
  mist.gravity = new Vector3(0.02, 0.25, 0.01);
  mist.direction1 = new Vector3(-0.1, 0.2, -0.08);
  mist.direction2 = new Vector3(0.12, 0.55, 0.1);
  mist.minEmitPower = 0.08;
  mist.maxEmitPower = 0.25;
  mist.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  mist.start();

  return {
    water,
    rim,
    bobber,
    line,
    mist,
    nextNibbleAt: performance.now() + 2500 + Math.random() * 3500,
    nibbleUntil: 0,
  };
}

/** Returns true when a nearby nibble just started (for SFX). */
export function updateLakeFishHole(
  refs: LakeFishHoleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeFishHoleProximity(playerX, playerZ);
  const near = dist < 36;

  if (!near) {
    refs.mist.emitRate = 0;
    refs.bobber.position.y = 0.08;
    return false;
  }

  refs.mist.emitRate = 4 + (1 - dist / 36) * 6;

  if (now >= refs.nextNibbleAt) {
    refs.nibbleUntil = now + 800;
    refs.nextNibbleAt = now + 4000 + Math.random() * 8000;
    if (dist < 14) cue = true;
  }

  const waterPulse = 0.88 + Math.sin(t * 0.002) * 0.04;
  const waterMat = refs.water.material as StandardMaterial;
  if (waterMat) waterMat.alpha = waterPulse;

  if (now < refs.nibbleUntil) {
    const u = 1 - (refs.nibbleUntil - now) / 800;
    const dunk = Math.sin(u * Math.PI * 3) * 0.06 * (1 - u * 0.4);
    refs.bobber.position.y = 0.08 - Math.abs(dunk) - (u < 0.4 ? u * 0.08 : 0);
    refs.bobber.rotation.z = dunk * 2;
    refs.line.scaling.y = 1 + Math.abs(dunk) * 2;
    refs.mist.emitRate = 14;
    if (u > 0.15 && u < 0.35) refs.mist.manualEmitCount = 3;
  } else {
    refs.bobber.position.y = 0.08 + Math.sin(t * 0.003) * 0.015;
    refs.bobber.rotation.z = Math.sin(t * 0.002) * 0.08;
    refs.line.scaling.y = 1;
  }

  return cue;
}
