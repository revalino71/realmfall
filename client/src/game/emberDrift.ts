import { Scene, ParticleSystem, Texture, Color4, Vector3 } from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Long-lived wind-blown ember sparks that drift away from a fire. */
export function createEmberDrift(
  scene: Scene,
  name: string,
  emitter: Vector3,
  opts: { rate?: number; wind?: Vector3 } = {},
): ParticleSystem {
  const rate = opts.rate ?? 14;
  const wind = opts.wind ?? new Vector3(1.2, 0.15, 0.35);

  const ps = new ParticleSystem(name, 180, scene);
  ps.particleTexture = new Texture(FLARE, scene);
  ps.emitter = emitter;
  ps.minEmitBox = new Vector3(-0.15, 0, -0.15);
  ps.maxEmitBox = new Vector3(0.15, 0.25, 0.15);
  ps.color1 = new Color4(1, 0.55, 0.15, 0.85);
  ps.color2 = new Color4(1, 0.2, 0.05, 0);
  ps.minSize = 0.04;
  ps.maxSize = 0.14;
  ps.minLifeTime = 1.2;
  ps.maxLifeTime = 3.5;
  ps.emitRate = rate;
  ps.gravity = new Vector3(wind.x * 0.15, -0.08, wind.z * 0.15);
  ps.direction1 = new Vector3(wind.x * 0.4, 0.4, wind.z * 0.2 - 0.3);
  ps.direction2 = new Vector3(wind.x * 1.2, 1.4, wind.z * 0.9 + 0.3);
  ps.minEmitPower = 0.4;
  ps.maxEmitPower = 1.3;
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  return ps;
}
