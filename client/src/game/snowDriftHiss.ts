import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";
import { SNOW_DRIFT_SPOTS } from "./snowDrifts.js";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface SnowDriftHissRefs {
  systems: { ps: ParticleSystem; emitter: Vector3; x: number; z: number; sy: number }[];
}

/** Fine wind-scoured snow hissing off banked drifts. */
export function createSnowDriftHiss(scene: Scene): SnowDriftHissRefs {
  const systems: SnowDriftHissRefs["systems"] = [];

  SNOW_DRIFT_SPOTS.forEach((s, i) => {
    const emitter = new Vector3(s.x, s.sy * 0.7, s.z);
    const ps = new ParticleSystem(`snowDriftHiss_${i}`, 60, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = emitter;
    ps.minEmitBox = new Vector3(-s.sx * 0.35, 0, -s.sz * 0.3);
    ps.maxEmitBox = new Vector3(s.sx * 0.35, 0.15, s.sz * 0.3);
    ps.color1 = new Color4(0.92, 0.96, 1, 0.5);
    ps.color2 = new Color4(0.75, 0.85, 0.95, 0);
    ps.minSize = 0.03;
    ps.maxSize = 0.09;
    ps.minLifeTime = 0.35;
    ps.maxLifeTime = 0.9;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -0.4, 0);
    const windX = Math.cos(s.rotY + 0.4) * 1.2;
    const windZ = Math.sin(s.rotY + 0.4) * 1.2;
    ps.direction1 = new Vector3(windX * 0.6, 0.15, windZ * 0.6);
    ps.direction2 = new Vector3(windX * 1.4, 0.55, windZ * 1.4);
    ps.minEmitPower = 0.4;
    ps.maxEmitPower = 1.2;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    systems.push({ ps, emitter, x: s.x, z: s.z, sy: s.sy });
  });

  return { systems };
}

export function updateSnowDriftHiss(
  refs: SnowDriftHissRefs,
  playerX: number,
  playerZ: number,
  blizzardSurge = false,
) {
  for (const s of refs.systems) {
    const d = Math.hypot(s.x - playerX, s.z - playerZ);
    if (d > 28) {
      s.ps.emitRate = 0;
      continue;
    }
    const prox = 1 - d / 28;
    const base = 4 + prox * 18 + s.sy * 6;
    s.ps.emitRate = blizzardSurge ? base * 2.4 + 10 : base;
    s.ps.maxEmitPower = blizzardSurge ? 2.0 : 1.2;
  }
}
