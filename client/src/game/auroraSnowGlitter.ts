import {
  Scene, ParticleSystem, Texture, Color4, Vector3, Color3,
} from "@babylonjs/core";
import { OUTSKIRTS_MIN_Z, inFrozenLake, inGlacierPass } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface AuroraSnowGlitterRefs {
  glitter: ParticleSystem;
}

/** 0..1 — open cold sky under the aurora curtains (not deep rift). */
export function auroraGlitterStrength(playerX: number, playerZ: number): number {
  const lake = inFrozenLake(playerX, playerZ) ? 1 : 0;
  const glacier = inGlacierPass(playerX, playerZ) ? 1 : 0;
  const outskirts = playerZ > OUTSKIRTS_MIN_Z - 4
    ? Math.min(1, (playerZ - (OUTSKIRTS_MIN_Z - 4)) / 20)
    : 0;
  const hubNorth = playerZ > 18 && Math.hypot(playerX, playerZ) < 28
    ? Math.min(1, (playerZ - 18) / 16)
    : 0;
  const riftMute = playerZ < -28 ? Math.max(0, 1 - (-playerZ - 28) / 22) : 1;
  return Math.min(1, lake * 0.95 + glacier * 0.85 + outskirts * 0.7 + hubNorth * 0.45) * riftMute;
}

/** Fine ice glitter drifting under the aurora — tiny cyan/violet sparkles. */
export function createAuroraSnowGlitter(scene: Scene): AuroraSnowGlitterRefs {
  const glitter = new ParticleSystem("auroraSnowGlitter", 280, scene);
  glitter.particleTexture = new Texture(FLARE, scene);
  glitter.emitter = new Vector3(0, 12, 0);
  glitter.minEmitBox = new Vector3(-18, 0, -14);
  glitter.maxEmitBox = new Vector3(18, 10, 14);
  glitter.color1 = new Color4(0.55, 0.95, 1.0, 0.55);
  glitter.color2 = new Color4(0.7, 0.55, 1.0, 0.05);
  glitter.colorDead = new Color4(0.4, 0.7, 0.95, 0);
  glitter.minSize = 0.03;
  glitter.maxSize = 0.12;
  glitter.minLifeTime = 1.2;
  glitter.maxLifeTime = 3.2;
  glitter.emitRate = 0;
  glitter.gravity = new Vector3(0, -0.08, 0);
  glitter.direction1 = new Vector3(-0.15, -0.4, -0.1);
  glitter.direction2 = new Vector3(0.15, -0.15, 0.1);
  glitter.minEmitPower = 0.05;
  glitter.maxEmitPower = 0.25;
  glitter.blendMode = ParticleSystem.BLENDMODE_ADD;
  glitter.start();

  return { glitter };
}

export function updateAuroraSnowGlitter(
  refs: AuroraSnowGlitterRefs,
  playerX: number,
  playerZ: number,
  t: number,
  auroraEvent = false,
) {
  const strength = auroraGlitterStrength(playerX, playerZ);
  const eventBoost = auroraEvent ? 1.55 : 1;
  const rate = strength * eventBoost * 55;
  refs.glitter.emitter = new Vector3(playerX, 10 + Math.sin(t * 0.0006) * 1.5, playerZ - 4);
  refs.glitter.emitRate = Math.min(rate, 90);

  // Soft cyan↔violet shift with curtain sway timing
  const shift = 0.5 + 0.5 * Math.sin(t * 0.00045);
  const cyan = new Color3(0.45, 0.95, 1);
  const violet = new Color3(0.75, 0.5, 1);
  const c = Color3.Lerp(cyan, violet, shift);
  refs.glitter.color1 = new Color4(c.r, c.g, c.b, 0.45 + strength * 0.2);
  refs.glitter.color2 = new Color4(
    c.r * 0.7 + 0.15,
    c.g * 0.55 + 0.2,
    c.b * 0.85,
    0.04 + strength * 0.06,
  );
}
