import { Scene, ParticleSystem, Texture, Color4, Vector3, Color3 } from "@babylonjs/core";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface WeatherRefs {
  snow: ParticleSystem;
  blizzard: ParticleSystem;
  windStreaks: ParticleSystem;
  /** Near-ground frost dust skimming the snow */
  groundFrost: ParticleSystem;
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

  // Tighter, quieter snow — dense white flakes washed the whole frame
  const snow = new ParticleSystem("weatherSnow", 1600, scene);
  snow.particleTexture = tex;
  snow.emitter = new Vector3(0, 40, 0);
  snow.minEmitBox = new Vector3(-40, 0, -40);
  snow.maxEmitBox = new Vector3(40, 6, 40);
  snow.color1 = new Color4(0.78, 0.86, 0.94, 0.18);
  snow.color2 = new Color4(0.55, 0.68, 0.82, 0.04);
  snow.minSize = 0.06;
  snow.maxSize = 0.22;
  snow.minLifeTime = 2.5;
  snow.maxLifeTime = 6;
  snow.emitRate = 60;
  snow.gravity = new Vector3(0, -0.55, 0);
  snow.direction1 = new Vector3(-0.4, -2, 0.3);
  snow.direction2 = new Vector3(0.4, -2.2, -0.3);
  snow.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  snow.start();

  const blizzard = new ParticleSystem("weatherBlizzard", 900, scene);
  blizzard.particleTexture = tex;
  blizzard.emitter = new Vector3(0, 28, 65);
  blizzard.minEmitBox = new Vector3(-30, 0, -12);
  blizzard.maxEmitBox = new Vector3(30, 6, 12);
  blizzard.color1 = new Color4(0.9, 0.93, 0.98, 0.32);
  blizzard.color2 = new Color4(0.65, 0.75, 0.88, 0.05);
  blizzard.minSize = 0.1;
  blizzard.maxSize = 0.35;
  blizzard.minLifeTime = 1.0;
  blizzard.maxLifeTime = 2.6;
  blizzard.emitRate = 0;
  blizzard.gravity = new Vector3(-1.2, -0.35, 0);
  blizzard.direction1 = new Vector3(-3, -1.5, 0.5);
  blizzard.direction2 = new Vector3(-1.5, -0.5, 1.5);
  blizzard.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  blizzard.start();

  // Horizontal ice-dust streaks — strong on Glacier Pass / blizzard
  const windStreaks = new ParticleSystem("weatherWindStreaks", 600, scene);
  windStreaks.particleTexture = tex;
  windStreaks.emitter = new Vector3(0, 4, 0);
  windStreaks.minEmitBox = new Vector3(-14, 0, -10);
  windStreaks.maxEmitBox = new Vector3(14, 5, 10);
  windStreaks.color1 = new Color4(0.8, 0.88, 0.96, 0.22);
  windStreaks.color2 = new Color4(0.55, 0.68, 0.82, 0.02);
  windStreaks.minSize = 0.3;
  windStreaks.maxSize = 1.1;
  windStreaks.minScaleX = 2.0;
  windStreaks.maxScaleX = 4.0;
  windStreaks.minScaleY = 0.06;
  windStreaks.maxScaleY = 0.16;
  windStreaks.minLifeTime = 0.4;
  windStreaks.maxLifeTime = 0.95;
  windStreaks.emitRate = 0;
  windStreaks.gravity = new Vector3(-4.5, -0.05, 0.4);
  windStreaks.direction1 = new Vector3(-6, -0.2, -0.5);
  windStreaks.direction2 = new Vector3(-3.5, 0.3, 0.8);
  windStreaks.minEmitPower = 2;
  windStreaks.maxEmitPower = 4.5;
  windStreaks.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  windStreaks.start();

  // Low frost skim — reads as wind scraping snowpack
  const groundFrost = new ParticleSystem("weatherGroundFrost", 400, scene);
  groundFrost.particleTexture = tex;
  groundFrost.emitter = new Vector3(0, 0.4, 0);
  groundFrost.minEmitBox = new Vector3(-12, 0, -8);
  groundFrost.maxEmitBox = new Vector3(12, 0.5, 8);
  groundFrost.color1 = new Color4(0.85, 0.9, 0.98, 0.18);
  groundFrost.color2 = new Color4(0.6, 0.72, 0.85, 0.01);
  groundFrost.minSize = 0.2;
  groundFrost.maxSize = 0.75;
  groundFrost.minScaleX = 2.5;
  groundFrost.maxScaleX = 5;
  groundFrost.minScaleY = 0.05;
  groundFrost.maxScaleY = 0.12;
  groundFrost.minLifeTime = 0.3;
  groundFrost.maxLifeTime = 0.8;
  groundFrost.emitRate = 0;
  groundFrost.gravity = new Vector3(-3.2, 0.02, 0.25);
  groundFrost.direction1 = new Vector3(-5, -0.05, -0.4);
  groundFrost.direction2 = new Vector3(-2.5, 0.15, 0.6);
  groundFrost.minEmitPower = 1.5;
  groundFrost.maxEmitPower = 3.2;
  groundFrost.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  groundFrost.start();

  return { snow, blizzard, windStreaks, groundFrost, baseFog: scene.fogDensity };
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
  const surge = blizzardSurge ? 1.35 : 1;
  const gust = 0.85 + Math.max(0, Math.sin(t * 0.0009)) ** 2 * 0.45 + Math.sin(t * 0.0023) * 0.1;
  const wind = (0.35 + outskirts * 1.2 + Math.sin(t * 0.0007) * 0.15) * gust;

  refs.snow.emitter = new Vector3(playerX, 40, playerZ);
  refs.blizzard.emitter = new Vector3(playerX, 28, playerZ + 6);
  refs.windStreaks.emitter = new Vector3(playerX - 6, 3.5 + groundWave(t), playerZ);
  refs.groundFrost.emitter = new Vector3(playerX - 4, 0.35, playerZ);

  const glacier = playerX < -40 && playerZ > 45 ? 1 : 0;
  const lake = playerX > 48 && playerZ > 40 && playerZ < 78 ? 1 : 0;
  const frostmere = playerX > 8 && playerX < 40 && playerZ > 50 && playerZ < 78 ? 1 : 0;

  // Keep hub readable — light flurries, not a white sheet
  const snowRate =
    22
    + hub * 18
    + rift * 45
    + outskirts * gust * 110
    + glacier * 70
    + lake * 28
    + frostmere * 24;
  refs.snow.emitRate = Math.min(snowRate * (blizzardSurge ? 1.2 : 1), blizzardSurge ? 280 : 160);
  refs.snow.minSize = 0.05 + outskirts * 0.03;
  refs.snow.maxSize = 0.2 + outskirts * (0.12 + gust * 0.05);
  refs.snow.gravity = new Vector3(-wind * 0.25 - glacier * 0.35, -0.5 - outskirts * 0.15, wind * 0.1);
  refs.snow.direction1 = new Vector3(-wind - glacier * 0.8, -2.2, 0.2);
  refs.snow.direction2 = new Vector3(wind * 0.5, -1.8, -0.4);

  const blizRate = (outskirts * (140 + gust * 60) + glacier * 80) * surge;
  refs.blizzard.emitRate = Math.min(blizRate, 260);
  refs.blizzard.gravity = new Vector3(-1.8 - wind - glacier * 0.6, -0.25 - gust * 0.08, 0.15);
  refs.blizzard.minSize = 0.1 + gust * 0.03;
  refs.blizzard.maxSize = 0.35 + gust * 0.08;

  const streakRate =
    glacier * (180 + gust * 100) * surge
    + lake * 40
    + frostmere * 35
    + outskirts * (30 + gust * 50)
    + (blizzardSurge ? outskirts * 60 : 0);
  refs.windStreaks.emitRate = Math.min(streakRate, 280);
  refs.windStreaks.gravity = new Vector3(-4.2 - glacier * 2.5 - gust, -0.04, 0.3 + Math.sin(t * 0.002) * 0.2);
  refs.windStreaks.minSize = 0.25 + glacier * 0.1;
  refs.windStreaks.maxSize = 1.0 + glacier * 0.3 + gust * 0.12;

  const groundRate =
    glacier * (120 + gust * 70) * surge
    + outskirts * (40 + gust * 50)
    + frostmere * 45
    + lake * 25
    + (blizzardSurge ? 70 : 0);
  refs.groundFrost.emitRate = Math.min(groundRate, 220);
  refs.groundFrost.gravity = new Vector3(-2.8 - glacier * 1.8 - gust * 0.6, 0.01, 0.2);
  refs.groundFrost.minSize = 0.15 + outskirts * 0.08;
  refs.groundFrost.maxSize = 0.65 + glacier * 0.25 + gust * 0.1;

  // Fog: keep contrast — never near-white wash
  const fogMul =
    1
    + rift * 0.22
    + outskirts * (0.28 + gust * 0.06)
    + glacier * 0.18
    + lake * 0.1
    + (blizzardSurge ? outskirts * 0.12 : 0);
  scene.fogDensity = Math.min(0.0075, refs.baseFog * fogMul + Math.sin(t * 0.0004) * 0.00025);

  const riftTint = rift * 0.06;
  const outTint = outskirts * 0.03;
  const coldTint = glacier * 0.05 + lake * 0.04;
  scene.ambientColor = new Color3(
    0.42 + riftTint - coldTint * 0.2,
    0.5 + riftTint * 0.9 + outTint + coldTint * 0.15,
    0.62 + riftTint * 1.2 + outTint + coldTint * 0.45,
  );
  // Steel-blue ice haze — silhouettes stay readable (never near-white)
  const fogWarm = new Color3(0.32, 0.42, 0.55);
  const fogCold = new Color3(0.42, 0.54, 0.68);
  scene.fogColor = Color3.Lerp(fogWarm, fogCold, Math.min(1, coldTint * 2.5 + rift * 0.4 + outskirts * 0.25));
}

function groundWave(t: number): number {
  return Math.sin(t * 0.0015) * 0.4;
}
