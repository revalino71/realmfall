import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

interface SlideEdge {
  ps: ParticleSystem;
  nextAt: number;
  burstUntil: number;
  x: number;
  y: number;
  z: number;
  dirX: number;
  dirZ: number;
}

export interface RoofSnowSlideRefs {
  slides: SlideEdge[];
}

/** Occasional snow sheets sliding off rooftops. */
export function createRoofSnowSlide(scene: Scene): RoofSnowSlideRefs {
  const edges: { x: number; y: number; z: number; dirX: number; dirZ: number }[] = [
    { x: 21, y: 0.95, z: 64.2, dirX: 0.3, dirZ: 1 },
    { x: 0, y: 5.5, z: 42.6, dirX: 0, dirZ: 1 },
    { x: 20, y: 2.4, z: 60.6, dirX: 0.4, dirZ: 0.8 },
    { x: -26, y: 3.05, z: 69, dirX: -0.2, dirZ: 0.9 },
    { x: -2.2, y: 0.95, z: 6.9, dirX: 0.1, dirZ: 0.8 },
  ];

  const slides: SlideEdge[] = [];
  edges.forEach((e, i) => {
    const ps = new ParticleSystem(`roofSnowSlide_${i}`, 120, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(e.x, e.y, e.z);
    ps.minEmitBox = new Vector3(-0.6, 0, -0.15);
    ps.maxEmitBox = new Vector3(0.6, 0.1, 0.15);
    ps.color1 = new Color4(0.95, 0.97, 1, 0.75);
    ps.color2 = new Color4(0.8, 0.88, 0.95, 0);
    ps.minSize = 0.12;
    ps.maxSize = 0.4;
    ps.minLifeTime = 0.6;
    ps.maxLifeTime = 1.4;
    ps.emitRate = 0;
    ps.gravity = new Vector3(e.dirX * 0.8, -2.2, e.dirZ * 0.8);
    ps.direction1 = new Vector3(e.dirX * 0.5 - 0.2, -0.4, e.dirZ * 0.5 - 0.2);
    ps.direction2 = new Vector3(e.dirX * 1.5 + 0.2, 0.1, e.dirZ * 1.5 + 0.2);
    ps.minEmitPower = 0.8;
    ps.maxEmitPower = 2.2;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    slides.push({
      ps,
      nextAt: performance.now() + 5000 + Math.random() * 14000 + i * 2500,
      burstUntil: 0,
      x: e.x,
      y: e.y,
      z: e.z,
      dirX: e.dirX,
      dirZ: e.dirZ,
    });
  });

  return { slides };
}

export function updateRoofSnowSlide(
  refs: RoofSnowSlideRefs,
  t: number,
  playerX: number,
  playerZ: number,
  blizzardSurge = false,
) {
  const now = performance.now();
  for (const s of refs.slides) {
    const dist = Math.hypot(s.x - playerX, s.z - playerZ);
    if (dist > 70) {
      s.ps.emitRate = 0;
      continue;
    }

    if (now >= s.nextAt) {
      s.burstUntil = now + 320;
      s.nextAt = now + (blizzardSurge ? 7000 : 16000) + Math.random() * (blizzardSurge ? 12000 : 30000);
      s.ps.manualEmitCount = blizzardSurge ? 42 : 26;
    }

    if (now < s.burstUntil) {
      s.ps.emitRate = blizzardSurge ? 85 : 50;
    } else {
      s.ps.emitRate = 0;
    }

    s.ps.gravity = new Vector3(
      s.dirX * 0.7 + Math.sin(t * 0.001) * 0.15,
      -2.0,
      s.dirZ * 0.7,
    );
  }
}
