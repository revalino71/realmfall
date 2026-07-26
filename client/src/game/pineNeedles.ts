import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface PineNeedleRefs {
  needles: ParticleSystem;
}

/** Sparse falling needles when near pine clusters. */
export function createPineNeedles(scene: Scene): PineNeedleRefs {
  const needles = new ParticleSystem("pineNeedles", 280, scene);
  needles.particleTexture = new Texture(FLARE, scene);
  needles.emitter = new Vector3(0, 8, 0);
  needles.minEmitBox = new Vector3(-10, 0, -10);
  needles.maxEmitBox = new Vector3(10, 4, 10);
  needles.color1 = new Color4(0.35, 0.45, 0.38, 0.55);
  needles.color2 = new Color4(0.25, 0.35, 0.3, 0.05);
  needles.minSize = 0.04;
  needles.maxSize = 0.12;
  needles.minScaleX = 2.5;
  needles.maxScaleX = 4.5;
  needles.minScaleY = 0.15;
  needles.maxScaleY = 0.35;
  needles.minLifeTime = 2.5;
  needles.maxLifeTime = 5.5;
  needles.emitRate = 0;
  needles.gravity = new Vector3(-0.15, -0.55, 0.08);
  needles.direction1 = new Vector3(-0.4, -1.2, -0.3);
  needles.direction2 = new Vector3(0.5, -0.6, 0.4);
  needles.minEmitPower = 0.2;
  needles.maxEmitPower = 0.7;
  needles.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  needles.start();
  return { needles };
}

function forestProximity(x: number, z: number): number {
  // Approximate pine cluster centers from buildForest
  const clusters: [number, number, number][] = [
    [22, 18, 10], [-28, 12, 9], [38, -22, 11], [-18, -35, 9],
    [55, 8, 8], [-50, -15, 9], [8, 58, 12], [-25, 68, 10],
    [30, 72, 9], [0, -55, 8],
  ];
  let best = 0;
  for (const [cx, cz, r] of clusters) {
    const d = Math.hypot(x - cx, z - cz);
    const near = d < r ? 1 - d / r : 0;
    if (near > best) best = near;
  }
  // Soft boost in outskirts treeline
  if (z > OUTSKIRTS_MIN_Z && z < 80) {
    best = Math.max(best, 0.15);
  }
  return best;
}

export function updatePineNeedles(
  refs: PineNeedleRefs,
  playerX: number,
  playerZ: number,
  t: number,
  gust = 1,
) {
  const prox = forestProximity(playerX, playerZ);
  refs.needles.emitter = new Vector3(playerX, 7.5, playerZ);
  const wind = 0.85 + 0.25 * Math.sin(t * 0.0009);
  refs.needles.emitRate = prox * (18 + gust * 22) * wind;
  refs.needles.gravity = new Vector3(-0.2 * gust * wind, -0.5 - prox * 0.15, 0.1);
}
