import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface ChimneySparkRefs {
  stacks: ParticleSystem[];
}

/** Occasional sparks lofting from ruin chimneys / hearth stacks. */
export function createChimneySparks(scene: Scene): ChimneySparkRefs {
  const mouths: { x: number; y: number; z: number; rate: number }[] = [
    // Frostmere ruin chimney stub
    { x: 21.2, y: 2.6, z: 61.5, rate: 6 },
    // Tower stub top
    { x: -26, y: 3.0, z: 68, rate: 5 },
    // Distant outskirts camp (matches smoke column)
    { x: 38, y: 1.4, z: 48, rate: 4 },
    // West ridge lookout
    { x: -42, y: 1.5, z: 70, rate: 3.5 },
    // Hub lean-to behind crates
    { x: -2.8, y: 1.5, z: 6.8, rate: 3 },
  ];

  const stacks: ParticleSystem[] = [];
  mouths.forEach((m, i) => {
    const ps = new ParticleSystem(`chimneySparks_${i}`, 60, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(m.x, m.y, m.z);
    ps.minEmitBox = new Vector3(-0.08, 0, -0.08);
    ps.maxEmitBox = new Vector3(0.08, 0.1, 0.08);
    ps.color1 = new Color4(1, 0.65, 0.2, 0.9);
    ps.color2 = new Color4(1, 0.25, 0.05, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.12;
    ps.minLifeTime = 0.6;
    ps.maxLifeTime = 1.8;
    ps.emitRate = m.rate;
    ps.gravity = new Vector3(0.1, 0.85, 0.05);
    ps.direction1 = new Vector3(-0.2, 0.8, -0.15);
    ps.direction2 = new Vector3(0.35, 1.8, 0.25);
    ps.minEmitPower = 0.3;
    ps.maxEmitPower = 1.1;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    stacks.push(ps);
  });

  return { stacks };
}

export function updateChimneySparks(
  refs: ChimneySparkRefs,
  t: number,
  playerX: number,
  playerZ: number,
) {
  refs.stacks.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    if (dist > 70) {
      ps.emitRate = 0;
      return;
    }
    const gust = 0.7 + 0.4 * Math.max(0, Math.sin(t * 0.0011 + i));
    const pop = Math.sin(t * 0.0004 + i * 2.1) > 0.75 ? 1.8 : 1;
    ps.emitRate = (3 + i) * gust * pop * (1 - dist / 90);
    ps.gravity = new Vector3(0.08 + Math.sin(t * 0.001 + i) * 0.06, 0.7, 0.04);
  });
}
