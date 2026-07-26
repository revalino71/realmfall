import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Mesh, Vector3,
  TransformNode, ParticleSystem, Texture, PointLight,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Small scout campfire in the northern outskirts. */
const FIRE = { x: 14, z: 58 };

export function outskirtsCampfireProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - FIRE.x, playerZ - FIRE.z);
}

export interface OutskirtsCampfireRefs {
  root: TransformNode;
  flames: Mesh[];
  spit: ParticleSystem;
  light: PointLight;
  nextSpitAt: number;
  spittingUntil: number;
}

/** Ring of stones + crackling spit sparks — warm pocket in the wilds. */
export function createOutskirtsCampfire(scene: Scene): OutskirtsCampfireRefs {
  const stone = new StandardMaterial("outskirtsCampStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#5a6068");
  stone.emissiveColor = Color3.FromHexString("#3a4048").scale(0.1);

  const wood = new StandardMaterial("outskirtsCampWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.12);

  const flameMat = new StandardMaterial("outskirtsCampFlameMat", scene);
  flameMat.diffuseColor = Color3.FromHexString("#ff8020");
  flameMat.emissiveColor = Color3.FromHexString("#ff6020").scale(0.7);
  flameMat.disableLighting = true;
  flameMat.alpha = 0.85;

  const root = new TransformNode("outskirtsCampfireRoot", scene);
  root.position = new Vector3(FIRE.x, 0, FIRE.z);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const s = MeshBuilder.CreateSphere(`outskirtsCampStone_${i}`, {
      diameter: 0.28 + (i % 2) * 0.08, segments: 4,
    }, scene);
    s.position.set(Math.cos(a) * 0.55, 0.1, Math.sin(a) * 0.55);
    s.scaling.y = 0.6;
    s.parent = root;
    s.material = stone;
    s.isPickable = false;
  }

  for (let i = 0; i < 3; i++) {
    const log = MeshBuilder.CreateCylinder(`outskirtsCampLog_${i}`, {
      height: 0.7, diameter: 0.12, tessellation: 6,
    }, scene);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = i * 1.05;
    log.position.y = 0.12;
    log.parent = root;
    log.material = wood;
    log.isPickable = false;
  }

  const flames: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const f = MeshBuilder.CreateSphere(`outskirtsCampFlame_${i}`, {
      diameter: 0.25 - i * 0.04, segments: 5,
    }, scene);
    f.position.set((i - 1) * 0.06, 0.35 + i * 0.08, (i % 2) * 0.04);
    f.scaling.set(0.7, 1.4, 0.7);
    f.parent = root;
    f.material = flameMat;
    f.isPickable = false;
    flames.push(f);
  }

  const light = new PointLight("outskirtsCampLight", new Vector3(FIRE.x, 1.2, FIRE.z), scene);
  light.diffuse = Color3.FromHexString("#ff9040");
  light.intensity = 0.55;
  light.range = 10;

  const spit = new ParticleSystem("outskirtsCampSpit", 50, scene);
  spit.particleTexture = new Texture(FLARE, scene);
  spit.emitter = new Vector3(FIRE.x, 0.5, FIRE.z);
  spit.minEmitBox = new Vector3(-0.1, 0, -0.1);
  spit.maxEmitBox = new Vector3(0.1, 0.15, 0.1);
  spit.color1 = new Color4(1, 0.7, 0.2, 0.95);
  spit.color2 = new Color4(1, 0.2, 0.05, 0);
  spit.minSize = 0.05;
  spit.maxSize = 0.14;
  spit.minLifeTime = 0.25;
  spit.maxLifeTime = 0.7;
  spit.emitRate = 4;
  spit.gravity = new Vector3(0, -0.5, 0);
  spit.direction1 = new Vector3(-0.3, 1.2, -0.3);
  spit.direction2 = new Vector3(0.3, 2.2, 0.3);
  spit.minEmitPower = 0.3;
  spit.maxEmitPower = 1.0;
  spit.blendMode = ParticleSystem.BLENDMODE_ADD;
  spit.start();

  return {
    root,
    flames,
    spit,
    light,
    nextSpitAt: performance.now() + 2000 + Math.random() * 3000,
    spittingUntil: 0,
  };
}

/** Returns true when a nearby spit pop just started (for SFX). */
export function updateOutskirtsCampfire(
  refs: OutskirtsCampfireRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsCampfireProximity(playerX, playerZ);
  const near = dist < 28;

  refs.flames.forEach((f, i) => {
    const flicker = 0.85 + 0.2 * Math.sin(t * 0.012 + i * 2.1);
    f.scaling.y = 1.2 + flicker * 0.4;
    f.scaling.x = 0.65 + Math.sin(t * 0.018 + i) * 0.1;
  });
  refs.light.intensity = near ? 0.45 + 0.2 * Math.sin(t * 0.015) : 0.15;

  if (!near) {
    refs.spit.emitRate = 2;
    return false;
  }

  if (now >= refs.nextSpitAt) {
    refs.spittingUntil = now + 400;
    refs.nextSpitAt = now + 3500 + Math.random() * 7000;
    if (dist < 12) cue = true;
  }

  if (now < refs.spittingUntil) {
    const u = 1 - (refs.spittingUntil - now) / 400;
    refs.spit.emitRate = 45 * (1 - u);
    refs.light.intensity = 0.7 + Math.sin(u * Math.PI) * 0.4;
    refs.flames.forEach((f) => {
      f.scaling.y = 1.8 + Math.sin(u * Math.PI) * 0.5;
    });
  } else {
    refs.spit.emitRate = 6;
  }

  return cue;
}
