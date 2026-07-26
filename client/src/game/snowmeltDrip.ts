import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Warm eaves / lean-to lips where snowmelt drips (distinct from icicles/cornice). */
export const MELT_EAVES: { x: number; y: number; z: number; spread: number }[] = [
  // Hub lean-to / campfire-side roof
  { x: -2.4, y: 2.55, z: 6.2, spread: 1.1 },
  { x: 1.8, y: 2.4, z: 5.4, spread: 0.9 },
  // North arch sunward face
  { x: 1.2, y: 4.35, z: 41.6, spread: 1.6 },
  // Frostmere porch eave (melt edge)
  { x: 18.5, y: 1.85, z: 58.4, spread: 1.3 },
  // Watchtower lower overhang drip line
  { x: -6.5, y: 11.6, z: 36.5, spread: 1.4 },
];

export function snowmeltProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const e of MELT_EAVES) {
    const d = Math.hypot(playerX - e.x, playerZ - e.z);
    if (d < best) best = d;
  }
  return best;
}

export interface SnowmeltDripRefs {
  drips: ParticleSystem[];
  nextPlopAt: number[];
}

/** Slow thaw drips from sunlit / fire-warmed eaves. */
export function createSnowmeltDrip(scene: Scene): SnowmeltDripRefs {
  const drips: ParticleSystem[] = [];
  const nextPlopAt: number[] = [];

  MELT_EAVES.forEach((e, i) => {
    const ps = new ParticleSystem(`snowmeltDrip_${i}`, 45, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(e.x, e.y, e.z);
    ps.minEmitBox = new Vector3(-e.spread * 0.55, 0, -0.06);
    ps.maxEmitBox = new Vector3(e.spread * 0.55, 0.04, 0.06);
    // Warmer/clearer than ice drips
    ps.color1 = new Color4(0.78, 0.88, 0.95, 0.55);
    ps.color2 = new Color4(0.55, 0.7, 0.82, 0);
    ps.minSize = 0.035;
    ps.maxSize = 0.09;
    ps.minLifeTime = 0.9;
    ps.maxLifeTime = 1.8;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -4.2, 0);
    ps.direction1 = new Vector3(-0.04, -0.15, -0.03);
    ps.direction2 = new Vector3(0.04, -0.02, 0.03);
    ps.minEmitPower = 0.04;
    ps.maxEmitPower = 0.18;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    drips.push(ps);
    nextPlopAt.push(performance.now() + 2000 + Math.random() * 4000 + i * 600);
  });

  return { drips, nextPlopAt };
}

/** Returns true when a nearby melt drop should cue a soft plop SFX. */
export function updateSnowmeltDrip(
  refs: SnowmeltDripRefs,
  playerX: number,
  playerZ: number,
  nearWarmth = false,
): boolean {
  let cue = false;
  const now = performance.now();

  refs.drips.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    const near = dist < 28;
    const base = near ? 1.8 + (i % 3) * 0.6 : 0;
    ps.emitRate = nearWarmth && near ? base * 1.7 + 1.5 : base;

    if (near && now >= refs.nextPlopAt[i]!) {
      ps.manualEmitCount = 2 + Math.floor(Math.random() * 3);
      refs.nextPlopAt[i] = now + 2200 + Math.random() * 5000;
      if (dist < 14) cue = true;
    }
  });

  return cue;
}
