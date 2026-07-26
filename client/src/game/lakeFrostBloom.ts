import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";
import { FROZEN_LAKE_BOUNDS, inFrozenLake } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface LakeFrostBloomRefs {
  bloom: ParticleSystem;
  nextBloomAt: number;
  bloomingUntil: number;
}

/** Radial frost crystal bloom that flashes across the lake ice. */
export function createLakeFrostBloom(scene: Scene): LakeFrostBloomRefs {
  const cx = (FROZEN_LAKE_BOUNDS.minX + FROZEN_LAKE_BOUNDS.maxX) / 2;
  const cz = (FROZEN_LAKE_BOUNDS.minZ + FROZEN_LAKE_BOUNDS.maxZ) / 2;

  const bloom = new ParticleSystem("lakeFrostBloom", 160, scene);
  bloom.particleTexture = new Texture(FLARE, scene);
  bloom.emitter = new Vector3(cx, 0.08, cz);
  bloom.minEmitBox = new Vector3(-0.3, 0, -0.3);
  bloom.maxEmitBox = new Vector3(0.3, 0.02, 0.3);
  bloom.color1 = new Color4(0.85, 0.95, 1, 0.7);
  bloom.color2 = new Color4(0.55, 0.75, 0.95, 0);
  bloom.minSize = 0.08;
  bloom.maxSize = 0.28;
  bloom.minLifeTime = 0.6;
  bloom.maxLifeTime = 1.4;
  bloom.emitRate = 0;
  bloom.gravity = new Vector3(0, -0.05, 0);
  bloom.direction1 = new Vector3(-1.2, 0.02, -1.2);
  bloom.direction2 = new Vector3(1.2, 0.08, 1.2);
  bloom.minEmitPower = 0.8;
  bloom.maxEmitPower = 2.4;
  bloom.blendMode = ParticleSystem.BLENDMODE_ADD;
  bloom.start();

  return {
    bloom,
    nextBloomAt: performance.now() + 4000 + Math.random() * 6000,
    bloomingUntil: 0,
  };
}

/** Returns true when a bloom just fired near the player (for SFX). */
export function updateLakeFrostBloom(
  refs: LakeFrostBloomRefs,
  playerX: number,
  playerZ: number,
  lakeSheenAlpha?: { alpha: number },
): boolean {
  const now = performance.now();
  const onLake = inFrozenLake(playerX, playerZ);
  let cue = false;

  if (now < refs.bloomingUntil) {
    const u = 1 - (refs.bloomingUntil - now) / 900;
    refs.bloom.emitRate = Math.max(0, 40 * (1 - u));
    if (lakeSheenAlpha) {
      lakeSheenAlpha.alpha = Math.min(0.45, lakeSheenAlpha.alpha + 0.12 * (1 - u));
    }
  } else {
    refs.bloom.emitRate = 0;
  }

  if (onLake && now >= refs.nextBloomAt) {
    // Bloom near the player on the ice
    const ox = (Math.random() - 0.5) * 6;
    const oz = (Math.random() - 0.5) * 6;
    (refs.bloom.emitter as Vector3).set(playerX + ox, 0.08, playerZ + oz);
    refs.bloom.manualEmitCount = 50 + Math.floor(Math.random() * 40);
    refs.bloomingUntil = now + 900;
    refs.nextBloomAt = now + 7000 + Math.random() * 12000;
    cue = true;
  } else if (!onLake && refs.nextBloomAt < now) {
    refs.nextBloomAt = now + 3000 + Math.random() * 5000;
  }

  return cue;
}
