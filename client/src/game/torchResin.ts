import {
  Scene, ParticleSystem, Texture, Color4, Vector3, Mesh, PointLight,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface TorchResinRefs {
  spits: {
    ps: ParticleSystem;
    flame: Mesh;
    light: PointLight | null;
    nextAt: number;
    spitUntil: number;
    x: number;
    z: number;
  }[];
}

/** Hub pillar torch positions (match environment torch ring). */
export function hubTorchProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tx = Math.cos(angle) * 7;
    const tz = Math.sin(angle) * 7;
    const d = Math.hypot(playerX - tx, playerZ - tz);
    if (d < best) best = d;
  }
  return best;
}

/** Occasional resin spit sparks from hub pillar torches. */
export function createTorchResin(
  scene: Scene,
  flames: Mesh[],
  lights: PointLight[],
): TorchResinRefs {
  const spits: TorchResinRefs["spits"] = [];

  flames.forEach((flame, i) => {
    const ps = new ParticleSystem(`torchResinSpit_${i}`, 40, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = flame.position.clone();
    ps.minEmitBox = new Vector3(-0.05, 0, -0.05);
    ps.maxEmitBox = new Vector3(0.05, 0.1, 0.05);
    ps.color1 = new Color4(1, 0.75, 0.25, 0.95);
    ps.color2 = new Color4(1, 0.25, 0.05, 0);
    ps.minSize = 0.06;
    ps.maxSize = 0.16;
    ps.minLifeTime = 0.25;
    ps.maxLifeTime = 0.7;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -1.5, 0);
    ps.direction1 = new Vector3(-0.6, 0.8, -0.6);
    ps.direction2 = new Vector3(0.6, 2.2, 0.6);
    ps.minEmitPower = 0.8;
    ps.maxEmitPower = 2.4;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    spits.push({
      ps,
      flame,
      light: lights[i] ?? null,
      nextAt: performance.now() + 2000 + Math.random() * 5000 + i * 800,
      spitUntil: 0,
      x: flame.position.x,
      z: flame.position.z,
    });
  });

  return { spits };
}

/** Returns true when a nearby torch just spat resin (for SFX). */
export function updateTorchResin(
  refs: TorchResinRefs,
  playerX: number,
  playerZ: number,
): boolean {
  let spat = false;
  const now = performance.now();
  for (const s of refs.spits) {
    s.ps.emitter = s.flame.position.clone();
    const dist = Math.hypot(s.x - playerX, s.z - playerZ);
    if (dist > 40) {
      s.ps.emitRate = 0;
      continue;
    }
    if (now >= s.nextAt) {
      s.spitUntil = now + 220;
      s.nextAt = now + 2500 + Math.random() * 5500;
      s.ps.manualEmitCount = 10 + Math.floor(Math.random() * 8);
      if (dist < 16) spat = true;
    }
    if (now < s.spitUntil) {
      const u = 1 - (s.spitUntil - now) / 220;
      s.flame.scaling.setAll(1.05 + (1 - u) * 0.25);
      if (s.light) s.light.intensity = 1.15 + (1 - u) * 0.55;
    }
  }
  return spat;
}
