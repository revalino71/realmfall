import { Scene, ParticleSystem, Texture, Color4, Vector3 } from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export function createBreathFog(scene: Scene): ParticleSystem {
  const ps = new ParticleSystem("breathFog", 48, scene);
  ps.particleTexture = new Texture(FLARE, scene);
  ps.emitter = new Vector3(0, 1.6, 0);
  ps.minEmitBox = new Vector3(-0.05, 0, -0.05);
  ps.maxEmitBox = new Vector3(0.05, 0.05, 0.05);
  ps.color1 = new Color4(0.85, 0.92, 1, 0.35);
  ps.color2 = new Color4(0.7, 0.8, 0.9, 0);
  ps.minSize = 0.12;
  ps.maxSize = 0.35;
  ps.minLifeTime = 0.35;
  ps.maxLifeTime = 0.75;
  ps.emitRate = 0;
  ps.gravity = new Vector3(0, 0.15, 0);
  ps.direction1 = new Vector3(-0.15, 0.1, 0.2);
  ps.direction2 = new Vector3(0.15, 0.35, 0.55);
  ps.minEmitPower = 0.2;
  ps.maxEmitPower = 0.55;
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  return ps;
}

/** 0–1 cold intensity from zone. */
export function coldIntensity(x: number, z: number): number {
  const glacier = x < -40 && z > 45 ? 1 : 0;
  const lake = x > 48 && z > 40 && z < 78 ? 0.85 : 0;
  const rift = z < -32 ? Math.min(1, (-z - 32) / 28) : 0;
  const outskirts = z > 42 && !glacier && !lake ? 0.35 : 0;
  return Math.max(glacier, lake, rift, outskirts);
}

export function updateBreathFog(
  ps: ParticleSystem,
  x: number,
  y: number,
  z: number,
  rotY: number,
  t: number,
  moving: boolean,
) {
  const cold = coldIntensity(x, z);
  if (cold < 0.05) {
    ps.emitRate = 0;
    return;
  }
  // Emit in front of the face
  const fwdX = Math.sin(rotY) * 0.35;
  const fwdZ = Math.cos(rotY) * 0.35;
  ps.emitter = new Vector3(x + fwdX, y + 1.55, z + fwdZ);
  const breathPulse = 0.55 + 0.45 * Math.sin(t * 0.0035);
  const base = cold * (moving ? 10 : 6) * breathPulse;
  ps.emitRate = base;
  ps.minSize = 0.1 + cold * 0.05;
  ps.maxSize = 0.28 + cold * 0.2;
  ps.direction1 = new Vector3(fwdX * 0.5 - 0.1, 0.08, fwdZ * 0.5 - 0.05);
  ps.direction2 = new Vector3(fwdX + 0.15, 0.4, fwdZ + 0.2);
}
