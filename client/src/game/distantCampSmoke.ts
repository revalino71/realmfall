import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface DistantCampSmokeRefs {
  columns: ParticleSystem[];
}

/** Thin smoke columns marking distant camps / ruin hearths. */
export function createDistantCampSmoke(scene: Scene): DistantCampSmokeRefs {
  const camps: { x: number; y: number; z: number; rate: number; tint: [number, number, number] }[] = [
    // Frostmere ruin hearth
    { x: 22, y: 0.4, z: 62, rate: 10, tint: [0.4, 0.42, 0.48] },
    // Outskirts east camp
    { x: 38, y: 0.5, z: 48, rate: 8, tint: [0.38, 0.4, 0.46] },
    // West ridge lookout
    { x: -42, y: 0.6, z: 70, rate: 7, tint: [0.42, 0.45, 0.5] },
    // Far north scout fire
    { x: 8, y: 0.45, z: 78, rate: 6, tint: [0.36, 0.38, 0.44] },
    // South path ember (faint)
    { x: -6, y: 0.35, z: -22, rate: 5, tint: [0.4, 0.38, 0.36] },
  ];

  const columns: ParticleSystem[] = [];
  camps.forEach((c, i) => {
    const ps = new ParticleSystem(`distantCampSmoke_${i}`, 120, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(c.x, c.y, c.z);
    ps.minEmitBox = new Vector3(-0.2, 0, -0.2);
    ps.maxEmitBox = new Vector3(0.2, 0.3, 0.2);
    const [r, g, b] = c.tint;
    ps.color1 = new Color4(r, g, b, 0.32);
    ps.color2 = new Color4(r * 0.7, g * 0.7, b * 0.75, 0);
    ps.minSize = 0.6;
    ps.maxSize = 2.2;
    ps.minLifeTime = 3.5;
    ps.maxLifeTime = 7;
    ps.emitRate = c.rate;
    ps.gravity = new Vector3(0.08, 0.35, 0.04);
    ps.direction1 = new Vector3(-0.15, 0.5, -0.1);
    ps.direction2 = new Vector3(0.25, 1.0, 0.2);
    ps.minEmitPower = 0.25;
    ps.maxEmitPower = 0.7;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    columns.push(ps);
  });

  return { columns };
}

export function updateDistantCampSmoke(
  refs: DistantCampSmokeRefs,
  t: number,
  playerX: number,
  playerZ: number,
) {
  for (const ps of refs.columns) {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    // Visible from afar; fade emission when very close (hub campfire owns the near smoke)
    if (dist < 12) {
      ps.emitRate = 2;
    } else if (dist < 90) {
      const gust = 0.85 + 0.25 * Math.sin(t * 0.0008 + e.x);
      ps.emitRate = 5 + (1 - dist / 90) * 8 * gust;
      ps.gravity = new Vector3(0.06 + Math.sin(t * 0.001) * 0.04, 0.32, 0.03);
    } else {
      ps.emitRate = 3;
    }
  }
}
