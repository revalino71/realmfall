import { Scene, ParticleSystem, Texture, Color4, Vector3 } from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Rising translucent shimmer — reads as heat above fire without a custom shader. */
export function createHeatHaze(
  scene: Scene,
  name: string,
  emitter: Vector3,
  opts: { intensity?: number; range?: number; tint?: "warm" | "frost" } = {},
): ParticleSystem {
  const intensity = opts.intensity ?? 1;
  const range = opts.range ?? 0.35;
  const frost = opts.tint === "frost";

  const haze = new ParticleSystem(name, Math.floor(120 * intensity), scene);
  haze.particleTexture = new Texture(FLARE, scene);
  haze.emitter = emitter;
  haze.minEmitBox = new Vector3(-range, 0, -range);
  haze.maxEmitBox = new Vector3(range, 0.2, range);
  if (frost) {
    // Frost-oil forge: cool cyan heat with a warm amber core
    haze.color1 = new Color4(0.55, 0.85, 1, 0.16 * intensity);
    haze.color2 = new Color4(1, 0.55, 0.28, 0);
  } else {
    haze.color1 = new Color4(1, 0.55, 0.25, 0.18 * intensity);
    haze.color2 = new Color4(0.9, 0.4, 0.15, 0);
  }
  haze.minSize = 0.35;
  haze.maxSize = 0.95;
  haze.minScaleX = 0.6;
  haze.maxScaleX = 1.4;
  haze.minScaleY = 1.4;
  haze.maxScaleY = 2.8;
  haze.minLifeTime = 0.5;
  haze.maxLifeTime = 1.35;
  haze.emitRate = 28 * intensity;
  haze.gravity = new Vector3(0.08, frost ? 0.95 : 1.1, 0.04);
  haze.direction1 = new Vector3(-0.15, 0.8, -0.1);
  haze.direction2 = new Vector3(0.2, 1.6, 0.15);
  haze.blendMode = ParticleSystem.BLENDMODE_ADD;
  haze.start();
  return haze;
}
