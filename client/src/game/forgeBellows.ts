import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";
import { FROST_OIL_FORGE } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export function forgeBellowsProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - FROST_OIL_FORGE.x, playerZ - FROST_OIL_FORGE.z);
}

export interface ForgeBellowsRefs {
  bag: Mesh;
  pivot: TransformNode;
  puff: ParticleSystem;
  nextPumpAt: number;
  pumpingUntil: number;
  pumpPhase: number;
}

/** Leather bellows by the frost-oil forge — pumps and puffs warm air. */
export function createForgeBellows(scene: Scene): ForgeBellowsRefs {
  const pivot = new TransformNode("forgeBellowsPivot", scene);
  pivot.position = new Vector3(FROST_OIL_FORGE.x + 0.85, 0.35, FROST_OIL_FORGE.z - 0.55);

  const leather = new StandardMaterial("forgeBellowsMat", scene);
  leather.diffuseColor = Color3.FromHexString("#5a3828");
  leather.emissiveColor = Color3.FromHexString("#3a2018").scale(0.15);
  leather.specularColor = Color3.FromHexString("#8a6040").scale(0.2);

  const bag = MeshBuilder.CreateSphere("forgeBellowsBag", { diameter: 0.55, segments: 8 }, scene);
  bag.scaling.set(1.2, 0.7, 0.9);
  bag.parent = pivot;
  bag.material = leather;
  bag.isPickable = false;

  const nozzle = MeshBuilder.CreateCylinder("forgeBellowsNozzle", {
    height: 0.35, diameterTop: 0.06, diameterBottom: 0.12, tessellation: 6,
  }, scene);
  nozzle.parent = pivot;
  nozzle.position.set(-0.35, 0.05, 0.15);
  nozzle.rotation.z = Math.PI / 2.4;
  nozzle.material = leather;
  nozzle.isPickable = false;

  const handle = MeshBuilder.CreateBox("forgeBellowsHandle", {
    width: 0.08, height: 0.45, depth: 0.06,
  }, scene);
  handle.parent = pivot;
  handle.position.set(0.22, 0.25, 0);
  handle.material = leather;
  handle.isPickable = false;

  const puff = new ParticleSystem("forgeBellowsPuff", 40, scene);
  puff.particleTexture = new Texture(FLARE, scene);
  puff.emitter = new Vector3(FROST_OIL_FORGE.x + 0.4, 0.7, FROST_OIL_FORGE.z - 0.2);
  puff.minEmitBox = new Vector3(-0.05, 0, -0.05);
  puff.maxEmitBox = new Vector3(0.05, 0.05, 0.05);
  puff.color1 = new Color4(1, 0.55, 0.3, 0.35);
  puff.color2 = new Color4(0.4, 0.7, 0.95, 0);
  puff.minSize = 0.15;
  puff.maxSize = 0.4;
  puff.minLifeTime = 0.4;
  puff.maxLifeTime = 0.9;
  puff.emitRate = 0;
  puff.gravity = new Vector3(0, 0.6, 0);
  puff.direction1 = new Vector3(-0.3, 0.4, -0.1);
  puff.direction2 = new Vector3(0.1, 1.0, 0.2);
  puff.minEmitPower = 0.2;
  puff.maxEmitPower = 0.7;
  puff.blendMode = ParticleSystem.BLENDMODE_ADD;
  puff.start();

  return {
    bag,
    pivot,
    puff,
    nextPumpAt: performance.now() + 2500 + Math.random() * 3000,
    pumpingUntil: 0,
    pumpPhase: 0,
  };
}

/** Returns true when a pump stroke should cue bellows SFX. */
export function updateForgeBellows(
  refs: ForgeBellowsRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  const now = performance.now();
  const dist = forgeBellowsProximity(playerX, playerZ);
  const near = dist < 28;
  let cue = false;

  if (!near) {
    refs.bag.scaling.set(1.2, 0.7, 0.9);
    refs.puff.emitRate = 0;
    return false;
  }

  if (now >= refs.nextPumpAt) {
    refs.pumpingUntil = now + 480;
    refs.pumpPhase = 0;
    refs.nextPumpAt = now + 2800 + Math.random() * 4500;
    cue = dist < 16;
  }

  if (now < refs.pumpingUntil) {
    const u = 1 - (refs.pumpingUntil - now) / 480;
    // Squeeze then expand
    const squeeze = u < 0.45
      ? 1 - (u / 0.45) * 0.45
      : 0.55 + ((u - 0.45) / 0.55) * 0.45;
    refs.bag.scaling.set(1.2 * (0.85 + squeeze * 0.2), 0.7 * squeeze, 0.9);
    refs.pivot.rotation.z = (1 - squeeze) * 0.12;
    refs.puff.emitRate = u < 0.55 ? 28 : 6;
    if (u > 0.2 && u < 0.5) refs.puff.manualEmitCount = 3;
  } else {
    const idle = 0.96 + Math.sin(t * 0.003) * 0.04;
    refs.bag.scaling.set(1.2, 0.7 * idle, 0.9);
    refs.pivot.rotation.z = Math.sin(t * 0.002) * 0.02;
    refs.puff.emitRate = 1.5;
  }

  return cue;
}
