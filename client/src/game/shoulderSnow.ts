import { Scene, ParticleSystem, Texture, Color4, Vector3 } from "@babylonjs/core";
import { coldIntensity } from "./breathFog.js";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Soft flakes that settle on the player's shoulders in cold zones. */
export function createShoulderSnow(scene: Scene): ParticleSystem {
  const ps = new ParticleSystem("shoulderSnow", 96, scene);
  ps.particleTexture = new Texture(FLARE, scene);
  ps.emitter = new Vector3(0, 1.7, 0);
  ps.minEmitBox = new Vector3(-0.35, 0.15, -0.2);
  ps.maxEmitBox = new Vector3(0.35, 0.45, 0.2);
  ps.color1 = new Color4(0.95, 0.97, 1, 0.55);
  ps.color2 = new Color4(0.8, 0.88, 0.95, 0);
  ps.minSize = 0.04;
  ps.maxSize = 0.12;
  ps.minLifeTime = 0.8;
  ps.maxLifeTime = 2.2;
  ps.emitRate = 0;
  ps.gravity = new Vector3(0, -0.35, 0);
  ps.direction1 = new Vector3(-0.08, -0.25, -0.08);
  ps.direction2 = new Vector3(0.08, -0.05, 0.08);
  ps.minEmitPower = 0.05;
  ps.maxEmitPower = 0.2;
  ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  ps.start();
  return ps;
}

export function updateShoulderSnow(
  ps: ParticleSystem,
  x: number,
  y: number,
  z: number,
  rotY: number,
  moving: boolean,
) {
  const cold = coldIntensity(x, z);
  if (cold < 0.08) {
    ps.emitRate = 0;
    return;
  }

  // Follow player torso; slight offset into the wind / facing
  const side = Math.cos(rotY) * 0.05;
  const fwd = Math.sin(rotY) * 0.05;
  ps.emitter = new Vector3(x + fwd, y + 1.45, z + side);

  // More flakes while moving (kick-up + settle), still present when idle
  ps.emitRate = cold * (moving ? 22 : 12);
  ps.gravity = new Vector3(
    Math.sin(rotY) * 0.08,
    moving ? -0.45 : -0.28,
    Math.cos(rotY) * 0.08,
  );
}
