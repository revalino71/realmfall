import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Cold vapor vents along glacier crevasse lips. */
const CREVASSE_VENTS: { x: number; y: number; z: number; r: number }[] = [
  { x: -46, y: 0.15, z: 56, r: 1.8 },
  { x: -54, y: 0.25, z: 62, r: 2.2 },
  { x: -61, y: 0.35, z: 68, r: 2.0 },
  { x: -50, y: 0.2, z: 72, r: 1.6 },
  { x: -68, y: 0.4, z: 60, r: 1.9 },
];

export function crevasseProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const v of CREVASSE_VENTS) {
    const d = Math.hypot(playerX - v.x, playerZ - v.z);
    if (d < best) best = d;
  }
  return best;
}

export interface CrevasseBreathRefs {
  systems: ParticleSystem[];
  nextSighAt: number[];
}

/** Slow glacial breath rising from crevasse cracks. */
export function createCrevasseBreath(scene: Scene): CrevasseBreathRefs {
  const systems: ParticleSystem[] = [];
  const nextSighAt: number[] = [];

  CREVASSE_VENTS.forEach((v, i) => {
    const ps = new ParticleSystem(`crevasseBreath_${i}`, 70, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(v.x, v.y, v.z);
    ps.minEmitBox = new Vector3(-v.r * 0.4, 0, -v.r * 0.15);
    ps.maxEmitBox = new Vector3(v.r * 0.4, 0.1, v.r * 0.15);
    ps.color1 = new Color4(0.75, 0.88, 1, 0.4);
    ps.color2 = new Color4(0.5, 0.7, 0.9, 0);
    ps.minSize = 0.25;
    ps.maxSize = 0.7;
    ps.minLifeTime = 1.4;
    ps.maxLifeTime = 3.2;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0.05, 0.35, 0.02);
    ps.direction1 = new Vector3(-0.1, 0.4, -0.05);
    ps.direction2 = new Vector3(0.15, 1.1, 0.1);
    ps.minEmitPower = 0.15;
    ps.maxEmitPower = 0.45;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    systems.push(ps);
    nextSighAt.push(performance.now() + 3000 + Math.random() * 5000 + i * 700);
  });

  return { systems, nextSighAt };
}

/** Returns true when a nearby crevasse sigh should cue SFX. */
export function updateCrevasseBreath(
  refs: CrevasseBreathRefs,
  playerX: number,
  playerZ: number,
  t: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const onGlacier = playerX < -38 && playerZ > 48;

  refs.systems.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    const near = onGlacier && dist < 40;
    const pulse = 0.6 + 0.4 * Math.sin(t * 0.0012 + i * 1.5);
    ps.emitRate = near ? (3 + pulse * 5) * (1 - dist / 40) : 0;
    ps.gravity.y = 0.3 + Math.sin(t * 0.0008 + i) * 0.12;

    if (near && now >= refs.nextSighAt[i]!) {
      ps.manualEmitCount = 8 + Math.floor(Math.random() * 8);
      refs.nextSighAt[i] = now + 5000 + Math.random() * 9000;
      if (dist < 18) cue = true;
    }
  });

  return cue;
}
