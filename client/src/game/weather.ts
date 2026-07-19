import { Scene, ParticleSystem, Texture, Color4, Vector3, Color3 } from "@babylonjs/core";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface WeatherRefs {
  snow: ParticleSystem;
  blizzard: ParticleSystem;
  windStreaks: ParticleSystem;
  baseFog: number;
}

function smooth01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function zoneAtmosphere(playerZ: number) {
  const rift = smooth01((-playerZ - 18) / 28);
  const outskirts = smooth01((playerZ - (OUTSKIRTS_MIN_Z - 8)) / 22);
  const hub = Math.max(0, 1 - rift * 0.85 - outskirts * 0.85);
  return { hub, rift, outskirts };
}

export function createWeatherSystems(scene: Scene): WeatherRefs {
  const tex = new Texture(FLARE, scene);

  const snow = new ParticleSystem("weatherSnow", 3000, scene);
  snow.particleTexture = tex;
  snow.emitter = new Vector3(0, 55, 0);
  snow.minEmitBox = new Vector3(-95, 0, -95);
  snow.maxEmitBox = new Vector3(95, 0, 95);
  snow.color1 = new Color4(0.92, 0.96, 1, 0.45);
  snow.color2 = new Color4(0.75, 0.85, 0.95, 0.15);
  snow.minSize = 0.08;
  snow.maxSize = 0.35;
  snow.minLifeTime = 4;
  snow.maxLifeTime = 11;
  snow.emitRate = 380;
  snow.gravity = new Vector3(0, -0.55, 0);
  snow.direction1 = new Vector3(-0.4, -2, 0.3);
  snow.direction2 = new Vector3(0.4, -2.2, -0.3);
  snow.start();

  const blizzard = new ParticleSystem("weatherBlizzard", 1800, scene);
  blizzard.particleTexture = tex;
  blizzard.emitter = new Vector3(0, 35, 65);
  blizzard.minEmitBox = new Vector3(-45, 0, -18);
  blizzard.maxEmitBox = new Vector3(45, 8, 18);
  blizzard.color1 = new Color4(0.95, 0.97, 1, 0.55);
  blizzard.color2 = new Color4(0.7, 0.8, 0.9, 0.1);
  blizzard.minSize = 0.15;
  blizzard.maxSize = 0.55;
  blizzard.minLifeTime = 1.2;
  blizzard.maxLifeTime = 3.5;
  blizzard.emitRate = 0;
  blizzard.gravity = new Vector3(-1.2, -0.35, 0);
  blizzard.direction1 = new Vector3(-3, -1.5, 0.5);
  blizzard.direction2 = new Vector3(-1.5, -0.5, 1.5);
  blizzard.start();

  // Horizontal ice-dust streaks — strong on Glacier Pass
  const windStreaks = new ParticleSystem("weatherWindStreaks", 900, scene);
  windStreaks.particleTexture = tex;
  windStreaks.emitter = new Vector3(0, 4, 0);
  windStreaks.minEmitBox = new Vector3(-18, 0, -12);
  windStreaks.maxEmitBox = new Vector3(18, 6, 12);
  windStreaks.color1 = new Color4(0.85, 0.92, 1, 0.35);
  windStreaks.color2 = new Color4(0.7, 0.82, 0.95, 0.05);
  windStreaks.minSize = 0.4;
  windStreaks.maxSize = 1.8;
  windStreaks.minScaleX = 2.5;
  windStreaks.maxScaleX = 5.5;
  windStreaks.minScaleY = 0.08;
  windStreaks.maxScaleY = 0.2;
  windStreaks.minLifeTime = 0.45;
  windStreaks.maxLifeTime = 1.1;
  windStreaks.emitRate = 0;
  windStreaks.gravity = new Vector3(-4.5, -0.05, 0.4);
  windStreaks.direction1 = new Vector3(-6, -0.2, -0.5);
  windStreaks.direction2 = new Vector3(-3.5, 0.3, 0.8);
  windStreaks.minEmitPower = 2;
  windStreaks.maxEmitPower = 5;
  windStreaks.blendMode = ParticleSystem.BLENDMODE_ADD;
  windStreaks.start();

  return { snow, blizzard, windStreaks, baseFog: scene.fogDensity };
}

export function updateWeather(
  scene: Scene,
  refs: WeatherRefs,
  playerX: number,
  playerZ: number,
  t: number,
  blizzardSurge = false,
) {
  const { hub, rift, outskirts } = zoneAtmosphere(playerZ);
  const surge = blizzardSurge ? 1.65 : 1;
  const gust = 0.85 + Math.max(0, Math.sin(t * 0.0009)) ** 2 * 0.55 + Math.sin(t * 0.0023) * 0.12;
  const wind = (0.35 + outskirts * 1.4 + Math.sin(t * 0.0007) * 0.15) * gust;

  refs.snow.emitter = new Vector3(playerX, 55, playerZ);
  refs.blizzard.emitter = new Vector3(playerX, 35, playerZ + 8);
  refs.windStreaks.emitter = new Vector3(playerX - 6, 3.5 + groundWave(t), playerZ);

  const glacier = playerX < -40 && playerZ > 45 ? 1 : 0;
  const lake = playerX > 48 && playerZ > 40 && playerZ < 78 ? 1 : 0;

  refs.snow.emitRate = 220 + hub * 280 + rift * 120 + outskirts * gust * 80 + glacier * 90 + lake * 40;
  refs.snow.minSize = 0.07 + outskirts * 0.04;
  refs.snow.maxSize = 0.32 + outskirts * (0.22 + gust * 0.08);
  refs.snow.gravity = new Vector3(-wind * 0.25 - glacier * 0.35, -0.5 - outskirts * 0.15, wind * 0.1);
  refs.snow.direction1 = new Vector3(-wind - glacier * 0.8, -2.2, 0.2);
  refs.snow.direction2 = new Vector3(wind * 0.5, -1.8, -0.4);

  refs.blizzard.emitRate = (outskirts * (620 + gust * 180) + glacier * 280) * surge;
  refs.blizzard.gravity = new Vector3(-1.8 - wind - glacier * 0.6, -0.25 - gust * 0.08, 0.15);
  refs.blizzard.minSize = 0.15 + gust * 0.04;
  refs.blizzard.maxSize = 0.55 + gust * 0.12;

  // Wind streaks peak on the west ridge; light streaks on lake shore
  const streakRate = glacier * (420 + gust * 220) * surge + lake * 80 + (blizzardSurge ? outskirts * 120 : 0);
  refs.windStreaks.emitRate = streakRate;
  refs.windStreaks.gravity = new Vector3(-4.2 - glacier * 2.5 - gust, -0.04, 0.3 + Math.sin(t * 0.002) * 0.2);
  refs.windStreaks.minSize = 0.35 + glacier * 0.15;
  refs.windStreaks.maxSize = 1.6 + glacier * 0.5 + gust * 0.2;

  scene.fogDensity = refs.baseFog * (1 + rift * 0.45 + outskirts * (0.65 + gust * 0.12) + glacier * 0.35 + lake * 0.2)
    + Math.sin(t * 0.0004) * 0.0004;

  const riftTint = rift * 0.08;
  const outTint = outskirts * 0.04;
  const coldTint = glacier * 0.06 + lake * 0.05;
  scene.ambientColor = new Color3(
    0.42 + riftTint - coldTint * 0.4,
    0.48 + riftTint * 1.2 + outTint + coldTint * 0.3,
    0.58 + riftTint * 1.8 + outTint + coldTint * 0.8,
  );
  const fogWarm = new Color3(0.72, 0.78, 0.85);
  const fogCold = new Color3(0.82, 0.9, 0.96);
  scene.fogColor = Color3.Lerp(fogWarm, fogCold, Math.min(1, coldTint * 3 + rift * 0.35));
}

function groundWave(t: number): number {
  return Math.sin(t * 0.0015) * 0.4;
}
