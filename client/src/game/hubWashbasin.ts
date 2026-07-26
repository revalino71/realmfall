import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

const BASIN = { x: -1.8, z: 5.2 };

export function hubWashbasinProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BASIN.x, playerZ - BASIN.z);
}

export interface HubWashbasinRefs {
  basin: Mesh;
  water: Mesh;
  drip: ParticleSystem;
  nextDripAt: number;
  dripUntil: number;
}

/** Wooden washbasin by the lean-to — meltwater drips from a hanging ladle. */
export function createHubWashbasin(scene: Scene): HubWashbasinRefs {
  const wood = new StandardMaterial("hubWashbasinWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const waterMat = new StandardMaterial("hubWashbasinWaterMat", scene);
  waterMat.diffuseColor = Color3.FromHexString("#4a7090");
  waterMat.emissiveColor = Color3.FromHexString("#2a4860").scale(0.2);
  waterMat.alpha = 0.75;
  waterMat.specularColor = Color3.FromHexString("#c0e0ff").scale(0.4);

  const iron = new StandardMaterial("hubWashbasinIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a4550");
  iron.emissiveColor = Color3.FromHexString("#2a2830").scale(0.1);

  const root = new TransformNode("hubWashbasinRoot", scene);
  root.position = new Vector3(BASIN.x, 0, BASIN.z);

  // Stand posts
  for (const ox of [-0.28, 0.28]) {
    const post = MeshBuilder.CreateBox(`hubWashbasinPost_${ox}`, {
      width: 0.08, height: 0.7, depth: 0.08,
    }, scene);
    post.position.set(ox, 0.35, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const basin = MeshBuilder.CreateCylinder("hubWashbasinBowl", {
    height: 0.22, diameterTop: 0.72, diameterBottom: 0.55, tessellation: 12,
  }, scene);
  basin.position.y = 0.72;
  basin.parent = root;
  basin.material = wood;
  basin.isPickable = false;

  const water = MeshBuilder.CreateCylinder("hubWashbasinWater", {
    height: 0.06, diameter: 0.58, tessellation: 12,
  }, scene);
  water.position.y = 0.76;
  water.parent = root;
  water.material = waterMat;
  water.isPickable = false;

  // Ladle hanging above
  const ladle = MeshBuilder.CreateSphere("hubWashbasinLadle", {
    diameter: 0.14, segments: 5,
  }, scene);
  ladle.scaling.set(1.2, 0.5, 1.2);
  ladle.position.set(0.05, 1.15, 0);
  ladle.parent = root;
  ladle.material = iron;
  ladle.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubWashbasinLadleHandle", {
    width: 0.04, height: 0.35, depth: 0.04,
  }, scene);
  handle.position.set(0.05, 1.35, 0);
  handle.parent = root;
  handle.material = wood;
  handle.isPickable = false;

  const drip = new ParticleSystem("hubWashbasinDrip", 40, scene);
  drip.particleTexture = new Texture(FLARE, scene);
  drip.emitter = new Vector3(BASIN.x + 0.05, 1.08, BASIN.z);
  drip.minEmitBox = new Vector3(-0.02, 0, -0.02);
  drip.maxEmitBox = new Vector3(0.02, 0.02, 0.02);
  drip.color1 = new Color4(0.7, 0.85, 0.95, 0.55);
  drip.color2 = new Color4(0.5, 0.7, 0.9, 0);
  drip.minSize = 0.04;
  drip.maxSize = 0.1;
  drip.minLifeTime = 0.35;
  drip.maxLifeTime = 0.7;
  drip.emitRate = 0;
  drip.gravity = new Vector3(0, -4.5, 0);
  drip.direction1 = new Vector3(0, -0.5, 0);
  drip.direction2 = new Vector3(0.02, -0.8, 0.02);
  drip.minEmitPower = 0.3;
  drip.maxEmitPower = 0.6;
  drip.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  drip.start();

  return {
    basin,
    water,
    drip,
    nextDripAt: performance.now() + 1500 + Math.random() * 2000,
    dripUntil: 0,
  };
}

/** Returns true when a nearby drip just started (for SFX). */
export function updateHubWashbasin(
  refs: HubWashbasinRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubWashbasinProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.drip.emitRate = 0;
    return false;
  }

  if (now >= refs.nextDripAt) {
    refs.dripUntil = now + 400;
    refs.nextDripAt = now + 1800 + Math.random() * 3200;
    if (dist < 10) cue = true;
  }

  const ripple = Math.sin(t * 0.004) * 0.015;
  refs.water.scaling.y = 1 + ripple;
  refs.water.position.y = 0.76 + ripple * 0.3;

  if (now < refs.dripUntil) {
    const u = 1 - (refs.dripUntil - now) / 400;
    refs.drip.emitRate = 12;
    if (u < 0.35) refs.drip.manualEmitCount = 2;
    refs.basin.scaling.y = 1 + Math.sin(u * Math.PI) * 0.02;
  } else {
    refs.drip.emitRate = 1.2;
    refs.basin.scaling.y = 1;
  }

  return cue;
}
