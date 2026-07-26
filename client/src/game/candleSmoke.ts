import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface CandleSmokeRefs {
  wisps: ParticleSystem[];
}

/** Thin candle / lantern smoke wisps above warm lights. */
export function createCandleSmoke(scene: Scene): CandleSmokeRefs {
  // Watchtower lantern world positions (from GameEngine lanternOffsets on overhang)
  const mouths: { x: number; y: number; z: number; rate: number }[] = [
    { x: -5, y: 11.5, z: 35, rate: 5 },
    { x: -3.5, y: 11.5, z: 36.5, rate: 4 },
    { x: -6.5, y: 11.5, z: 36.2, rate: 4 },
    // Window "candle" vents (match windowGlow panes)
    { x: 19.6, y: 1.85, z: 59.85, rate: 3.5 },
    { x: 20.8, y: 1.75, z: 60.45, rate: 3 },
    { x: -25.3, y: 2.4, z: 68.2, rate: 3 },
    // Hub lean-to candle
    { x: -2.6, y: 1.15, z: 6.5, rate: 4 },
  ];

  const wisps: ParticleSystem[] = [];
  mouths.forEach((m, i) => {
    const ps = new ParticleSystem(`candleSmoke_${i}`, 50, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(m.x, m.y, m.z);
    ps.minEmitBox = new Vector3(-0.04, 0, -0.04);
    ps.maxEmitBox = new Vector3(0.04, 0.05, 0.04);
    ps.color1 = new Color4(0.45, 0.42, 0.4, 0.22);
    ps.color2 = new Color4(0.25, 0.24, 0.28, 0);
    ps.minSize = 0.12;
    ps.maxSize = 0.4;
    ps.minLifeTime = 1.2;
    ps.maxLifeTime = 2.8;
    ps.emitRate = m.rate;
    ps.gravity = new Vector3(0.03, 0.35, 0.02);
    ps.direction1 = new Vector3(-0.05, 0.3, -0.04);
    ps.direction2 = new Vector3(0.08, 0.7, 0.06);
    ps.minEmitPower = 0.1;
    ps.maxEmitPower = 0.35;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    wisps.push(ps);
  });

  return { wisps };
}

export function updateCandleSmoke(refs: CandleSmokeRefs, t: number, playerX: number, playerZ: number) {
  for (const ps of refs.wisps) {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    if (dist > 55) {
      ps.emitRate = 0;
      continue;
    }
    const flicker = 0.75 + 0.35 * Math.sin(t * 0.004 + e.x);
    ps.emitRate = (2.5 + (1 - dist / 55) * 4) * flicker;
    ps.gravity = new Vector3(0.02 + Math.sin(t * 0.001) * 0.02, 0.3, 0.015);
  }
}
