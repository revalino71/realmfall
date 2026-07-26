import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Hub lean-to hearth kettle. */
const KETTLE = { x: -2.35, z: 5.8 };

export function tavernKettleProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - KETTLE.x, playerZ - KETTLE.z);
}

export interface TavernKettleRefs {
  pot: Mesh;
  lid: Mesh;
  steam: ParticleSystem;
  nextHissAt: number;
  hissUntil: number;
}

/** Iron kettle on the lean-to fire — steams and soft-hisses. */
export function createTavernKettle(scene: Scene): TavernKettleRefs {
  const iron = new StandardMaterial("tavernKettleIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#3a3a42");
  iron.emissiveColor = Color3.FromHexString("#5a3020").scale(0.22);
  iron.specularColor = Color3.FromHexString("#aab0c0").scale(0.45);

  const wood = new StandardMaterial("tavernKettleWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const root = new TransformNode("tavernKettleRoot", scene);
  root.position = new Vector3(KETTLE.x, 0, KETTLE.z);

  // Simple stone ring / stand
  const stand = MeshBuilder.CreateTorus("tavernKettleStand", {
    diameter: 0.55, thickness: 0.08, tessellation: 10,
  }, scene);
  stand.position.y = 0.22;
  stand.parent = root;
  stand.material = wood;
  stand.isPickable = false;

  const pot = MeshBuilder.CreateSphere("tavernKettlePot", {
    diameter: 0.42, segments: 8,
  }, scene);
  pot.scaling.set(1.05, 0.85, 1.05);
  pot.position.y = 0.42;
  pot.parent = root;
  pot.material = iron;
  pot.isPickable = false;

  const lid = MeshBuilder.CreateCylinder("tavernKettleLid", {
    height: 0.06, diameter: 0.36, tessellation: 8,
  }, scene);
  lid.position.y = 0.62;
  lid.parent = root;
  lid.material = iron;
  lid.isPickable = false;

  const knob = MeshBuilder.CreateSphere("tavernKettleKnob", {
    diameter: 0.08, segments: 4,
  }, scene);
  knob.position.y = 0.68;
  knob.parent = root;
  knob.material = iron;
  knob.isPickable = false;

  const handle = MeshBuilder.CreateTorus("tavernKettleHandle", {
    diameter: 0.38, thickness: 0.03, tessellation: 10,
  }, scene);
  handle.position.y = 0.55;
  handle.rotation.x = Math.PI / 2.2;
  handle.parent = root;
  handle.material = iron;
  handle.isPickable = false;

  const steam = new ParticleSystem("tavernKettleSteam", 80, scene);
  steam.particleTexture = new Texture(FLARE, scene);
  steam.emitter = new Vector3(KETTLE.x, 0.72, KETTLE.z);
  steam.minEmitBox = new Vector3(-0.06, 0, -0.06);
  steam.maxEmitBox = new Vector3(0.06, 0.04, 0.06);
  steam.color1 = new Color4(0.92, 0.94, 0.98, 0.35);
  steam.color2 = new Color4(0.7, 0.78, 0.88, 0);
  steam.minSize = 0.12;
  steam.maxSize = 0.45;
  steam.minLifeTime = 1.0;
  steam.maxLifeTime = 2.4;
  steam.emitRate = 8;
  steam.gravity = new Vector3(0.02, 0.55, 0.01);
  steam.direction1 = new Vector3(-0.08, 0.4, -0.05);
  steam.direction2 = new Vector3(0.1, 0.95, 0.08);
  steam.minEmitPower = 0.12;
  steam.maxEmitPower = 0.4;
  steam.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  steam.start();

  return {
    pot,
    lid,
    steam,
    nextHissAt: performance.now() + 2000 + Math.random() * 3000,
    hissUntil: 0,
  };
}

/** Returns true when a nearby kettle hiss should cue SFX. */
export function updateTavernKettle(
  refs: TavernKettleRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  const now = performance.now();
  const dist = tavernKettleProximity(playerX, playerZ);
  const near = dist < 26;
  let cue = false;

  if (!near) {
    refs.steam.emitRate = 0;
    refs.lid.position.y = 0.62;
    return false;
  }

  if (now >= refs.nextHissAt) {
    refs.hissUntil = now + 700;
    refs.nextHissAt = now + 3500 + Math.random() * 6000;
    if (dist < 12) cue = true;
  }

  const simmer = 0.7 + 0.3 * Math.sin(t * 0.003);
  if (now < refs.hissUntil) {
    const u = 1 - (refs.hissUntil - now) / 700;
    refs.steam.emitRate = 22 + simmer * 10;
    refs.lid.position.y = 0.62 + Math.sin(u * Math.PI) * 0.04;
    refs.lid.rotation.z = Math.sin(u * Math.PI * 4) * 0.05 * (1 - u);
    refs.pot.scaling.y = 0.85 + Math.sin(u * Math.PI) * 0.03;
  } else {
    refs.steam.emitRate = 6 + simmer * 5;
    refs.lid.position.y = 0.62 + Math.sin(t * 0.004) * 0.008;
    refs.lid.rotation.z = Math.sin(t * 0.002) * 0.015;
    refs.pot.scaling.y = 0.85;
  }

  return cue;
}
