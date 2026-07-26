import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Bioluminescent rift spore clouds — float and drift, not fall. */
const SPORE_ANCHORS: { x: number; y: number; z: number; r: number }[] = [
  { x: -3, y: 1.4, z: -36, r: 4 },
  { x: 5, y: 1.8, z: -48, r: 5 },
  { x: -8, y: 2.2, z: -58, r: 4.5 },
  { x: 2, y: 2.6, z: -68, r: 5.5 },
  { x: -1, y: 1.6, z: -42, r: 3.5 },
];

export interface RiftSporeRefs {
  systems: ParticleSystem[];
}

export function createRiftSpores(scene: Scene): RiftSporeRefs {
  const systems: ParticleSystem[] = [];

  SPORE_ANCHORS.forEach((a, i) => {
    const ps = new ParticleSystem(`riftSpore_${i}`, 80, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(a.x, a.y, a.z);
    ps.minEmitBox = new Vector3(-a.r * 0.5, 0, -a.r * 0.5);
    ps.maxEmitBox = new Vector3(a.r * 0.5, a.r * 0.4, a.r * 0.5);
    const cyan = i % 2 === 0;
    ps.color1 = cyan
      ? new Color4(0.35, 0.85, 0.95, 0.45)
      : new Color4(0.65, 0.4, 0.95, 0.4);
    ps.color2 = cyan
      ? new Color4(0.2, 0.5, 0.7, 0)
      : new Color4(0.35, 0.2, 0.55, 0);
    ps.minSize = 0.06;
    ps.maxSize = 0.18;
    ps.minLifeTime = 2.5;
    ps.maxLifeTime = 5.5;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, 0.15, 0);
    ps.direction1 = new Vector3(-0.25, 0.1, -0.2);
    ps.direction2 = new Vector3(0.25, 0.45, 0.2);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.25;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    systems.push(ps);
  });

  return { systems };
}

export function updateRiftSpores(
  refs: RiftSporeRefs,
  playerX: number,
  playerZ: number,
  t: number,
) {
  const inRift = playerZ < -28;
  refs.systems.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    // Slow lateral drift of the spore cloud itself
    const drift = Math.sin(t * 0.0004 + i * 1.7) * 0.8;
    e.x = SPORE_ANCHORS[i]!.x + drift;
    e.z = SPORE_ANCHORS[i]!.z + Math.cos(t * 0.00035 + i) * 0.6;

    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    if (!inRift || dist > 55) {
      ps.emitRate = 0;
      return;
    }
    const depth = Math.min(1, Math.max(0, (-playerZ - 28) / 40));
    const prox = 1 - dist / 55;
    ps.emitRate = 4 + prox * 10 + depth * 8;
    ps.gravity.y = 0.12 + Math.sin(t * 0.001 + i) * 0.06;
  });
}
