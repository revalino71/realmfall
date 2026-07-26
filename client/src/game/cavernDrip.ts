import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface CavernDripRefs {
  drips: ParticleSystem[];
  nextBurstAt: number[];
}

/** Sparse ceiling drips in the deep rift cavern mouth. */
export function createCavernDrip(scene: Scene): CavernDripRefs {
  const anchors: { x: number; y: number; z: number; spread: number }[] = [
    { x: -4, y: 7.5, z: -48, spread: 3 },
    { x: 6, y: 8.2, z: -55, spread: 2.5 },
    { x: -10, y: 6.8, z: -62, spread: 3.5 },
    { x: 2, y: 9.0, z: -70, spread: 2.8 },
  ];

  const drips: ParticleSystem[] = [];
  const nextBurstAt: number[] = [];

  anchors.forEach((a, i) => {
    const ps = new ParticleSystem(`cavernDrip_${i}`, 60, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(a.x, a.y, a.z);
    ps.minEmitBox = new Vector3(-a.spread, 0, -a.spread * 0.4);
    ps.maxEmitBox = new Vector3(a.spread, 0.1, a.spread * 0.4);
    ps.color1 = new Color4(0.55, 0.7, 0.85, 0.55);
    ps.color2 = new Color4(0.3, 0.45, 0.6, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.1;
    ps.minLifeTime = 1.2;
    ps.maxLifeTime = 2.4;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -5.5, 0);
    ps.direction1 = new Vector3(-0.02, -0.2, -0.02);
    ps.direction2 = new Vector3(0.02, -0.05, 0.02);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.2;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    drips.push(ps);
    nextBurstAt.push(performance.now() + 2000 + Math.random() * 5000 + i * 800);
  });

  return { drips, nextBurstAt };
}

/** True when standing in the deep rift cavern approach. */
export function inCavernDripZone(playerX: number, playerZ: number): boolean {
  return playerZ < -38 && Math.abs(playerX) < 28;
}

/** Returns true when a nearby drip burst should cue echo SFX. */
export function updateCavernDrip(
  refs: CavernDripRefs,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const inZone = inCavernDripZone(playerX, playerZ);

  refs.drips.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    const near = inZone && dist < 55;
    ps.emitRate = near ? 1.5 + (i % 3) * 0.5 : 0;

    if (near && now >= refs.nextBurstAt[i]!) {
      ps.manualEmitCount = 4 + Math.floor(Math.random() * 5);
      refs.nextBurstAt[i] = now + 3500 + Math.random() * 7000;
      if (dist < 20) cue = true;
    }
  });

  return cue;
}
