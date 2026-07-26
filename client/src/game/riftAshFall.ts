import {
  Scene, Color4, Vector3, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Dark rift ash drifting down the south path — distinct from spore motes. */
const ASH_SPOTS: { x: number; z: number }[] = [
  { x: 0, z: -30 },
  { x: -3, z: -48 },
  { x: 2, z: -60 },
];

export function riftAshFallProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of ASH_SPOTS) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 for soft HUD wash near ash fall. */
export function riftAshFallStrength(playerX: number, playerZ: number): number {
  const d = riftAshFallProximity(playerX, playerZ);
  return d < 20 ? 1 - d / 20 : 0;
}

export interface RiftAshFallRefs {
  systems: ParticleSystem[];
  nextHissAt: number;
  hissingUntil: number;
}

/** Slow-falling charcoal ash with occasional hiss surge. */
export function createRiftAshFall(scene: Scene): RiftAshFallRefs {
  const systems: ParticleSystem[] = [];

  ASH_SPOTS.forEach((s, i) => {
    const ps = new ParticleSystem(`riftAshFall_${i}`, 80, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(s.x, 4.5, s.z);
    ps.minEmitBox = new Vector3(-2.5, 0, -2.5);
    ps.maxEmitBox = new Vector3(2.5, 0.5, 2.5);
    ps.color1 = new Color4(0.25, 0.22, 0.28, 0.55);
    ps.color2 = new Color4(0.1, 0.08, 0.12, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.12;
    ps.minLifeTime = 2.5;
    ps.maxLifeTime = 5.0;
    ps.emitRate = 8;
    ps.gravity = new Vector3(0, -0.35, 0);
    ps.direction1 = new Vector3(-0.15, -0.4, -0.15);
    ps.direction2 = new Vector3(0.15, -0.1, 0.15);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.2;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    systems.push(ps);
  });

  return {
    systems,
    nextHissAt: performance.now() + 4000 + Math.random() * 5000,
    hissingUntil: 0,
  };
}

/** Returns true when a nearby ash hiss surge just started (for SFX). */
export function updateRiftAshFall(
  refs: RiftAshFallRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftAshFallProximity(playerX, playerZ);
  const near = dist < 28;

  // Follow player lightly along rift path
  refs.systems.forEach((ps, i) => {
    const spot = ASH_SPOTS[i]!;
    const blend = near ? 0.15 : 0;
    ps.emitter = new Vector3(
      spot.x * (1 - blend) + playerX * blend,
      4.5,
      spot.z * (1 - blend) + playerZ * blend * 0.3,
    );
  });

  if (!near) {
    refs.systems.forEach((ps) => { ps.emitRate = 4; });
    return false;
  }

  if (now >= refs.nextHissAt) {
    refs.hissingUntil = now + 900;
    refs.nextHissAt = now + 7000 + Math.random() * 12000;
    if (dist < 15) cue = true;
  }

  if (now < refs.hissingUntil) {
    const u = 1 - (refs.hissingUntil - now) / 900;
    refs.systems.forEach((ps) => {
      ps.emitRate = 8 + 40 * Math.sin(u * Math.PI);
    });
  } else {
    const idle = 8 + 4 * Math.sin(t * 0.001);
    refs.systems.forEach((ps) => { ps.emitRate = idle; });
  }

  return cue;
}
