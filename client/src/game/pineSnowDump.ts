import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";
import { PINE_CLUSTERS, pineForestProximity } from "./pineConeDrop.js";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export { pineForestProximity };

export interface PineSnowDumpRefs {
  dumps: {
    ps: ParticleSystem;
    x: number;
    z: number;
    y: number;
    nextAt: number;
    dumpingUntil: number;
  }[];
}

/** Heavy snow dumps from pine canopies (distinct from needles / cones). */
export function createPineSnowDump(scene: Scene): PineSnowDumpRefs {
  const dumps: PineSnowDumpRefs["dumps"] = [];

  // Use a subset of denser northern/outskirt clusters
  const spots = PINE_CLUSTERS.filter((_, i) => i % 2 === 0).slice(0, 6);

  spots.forEach(([cx, cz], i) => {
    const y = 6.5 + (i % 3) * 0.4;
    const ps = new ParticleSystem(`pineSnowDump_${i}`, 140, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(cx, y, cz);
    ps.minEmitBox = new Vector3(-1.2, 0, -1.2);
    ps.maxEmitBox = new Vector3(1.2, 0.4, 1.2);
    ps.color1 = new Color4(0.95, 0.97, 1, 0.85);
    ps.color2 = new Color4(0.75, 0.85, 0.95, 0);
    ps.minSize = 0.1;
    ps.maxSize = 0.35;
    ps.minLifeTime = 0.8;
    ps.maxLifeTime = 1.8;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0.1, -4.5, 0.05);
    ps.direction1 = new Vector3(-0.3, -1.5, -0.3);
    ps.direction2 = new Vector3(0.4, -0.4, 0.4);
    ps.minEmitPower = 0.5;
    ps.maxEmitPower = 1.8;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    dumps.push({
      ps,
      x: cx,
      z: cz,
      y,
      nextAt: performance.now() + 6000 + Math.random() * 10000 + i * 2000,
      dumpingUntil: 0,
    });
  });

  return { dumps };
}

/** Returns true when a nearby dump just started (for soft thud SFX). */
export function updatePineSnowDump(
  refs: PineSnowDumpRefs,
  playerX: number,
  playerZ: number,
  blizzardSurge = false,
): boolean {
  let cue = false;
  const now = performance.now();
  const forest = pineForestProximity(playerX, playerZ);

  for (const d of refs.dumps) {
    const dist = Math.hypot(d.x - playerX, d.z - playerZ);
    if (dist > 50 || forest < 0.05) {
      d.ps.emitRate = 0;
      continue;
    }

    const interval = blizzardSurge ? 4000 : 9000;
    if (now >= d.nextAt) {
      d.dumpingUntil = now + 700;
      d.nextAt = now + interval + Math.random() * interval;
      d.ps.manualEmitCount = 35 + Math.floor(Math.random() * 40);
      if (dist < 18) cue = true;
    }

    if (now < d.dumpingUntil) {
      const u = 1 - (d.dumpingUntil - now) / 700;
      d.ps.emitRate = 50 * (1 - u) + (blizzardSurge ? 20 : 0);
    } else {
      d.ps.emitRate = blizzardSurge && dist < 30 ? 3 : 0;
    }
  }

  return cue;
}
