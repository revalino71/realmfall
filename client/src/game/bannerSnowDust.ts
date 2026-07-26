import {
  Scene, Vector3, Color4, TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface BannerSnowDustRefs {
  systems: { ps: ParticleSystem; pivot: TransformNode; emitter: Vector3 }[];
}

/** Fine snow shedding from frozen hub banners as they sway. */
export function createBannerSnowDust(scene: Scene, pivots: TransformNode[]): BannerSnowDustRefs {
  const systems: BannerSnowDustRefs["systems"] = [];

  pivots.forEach((pivot, i) => {
    const emitter = pivot.position.clone();
    const ps = new ParticleSystem(`bannerSnowDust_${i}`, 80, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = emitter;
    ps.minEmitBox = new Vector3(-0.05, -0.4, -0.45);
    ps.maxEmitBox = new Vector3(0.05, -1.5, 0.45);
    ps.color1 = new Color4(0.9, 0.94, 1, 0.55);
    ps.color2 = new Color4(0.7, 0.8, 0.92, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.12;
    ps.minLifeTime = 0.6;
    ps.maxLifeTime = 1.4;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -1.8, 0);
    ps.direction1 = new Vector3(-0.15, -0.4, -0.1);
    ps.direction2 = new Vector3(0.15, -0.1, 0.1);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.35;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    systems.push({ ps, pivot, emitter });
  });

  return { systems };
}

export function updateBannerSnowDust(
  refs: BannerSnowDustRefs,
  playerX: number,
  playerZ: number,
  blizzardSurge = false,
) {
  for (const s of refs.systems) {
    s.emitter.copyFrom(s.pivot.position);
    const p = s.pivot.position;
    const near = Math.hypot(p.x - playerX, p.z - playerZ) < 45;
    if (!near) {
      s.ps.emitRate = 0;
      continue;
    }
    const sway = Math.abs(s.pivot.rotation.z) + Math.abs(s.pivot.rotation.x);
    const base = 2 + sway * 80;
    s.ps.emitRate = blizzardSurge ? base * 2.2 + 8 : base;
    s.ps.direction1.x = -0.15 - sway * 2;
    s.ps.direction2.x = 0.15 + sway * 2;
  }
}
