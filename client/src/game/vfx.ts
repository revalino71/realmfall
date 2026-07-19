import {
  Scene, Vector3, ParticleSystem, Texture, Color4, MeshBuilder,
  StandardMaterial, Color3, TransformNode,
} from "@babylonjs/core";
import { theme, type Rarity } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

let flareTex: Texture | null = null;

function flare(scene: Scene) {
  if (!flareTex) flareTex = new Texture(FLARE, scene);
  return flareTex;
}

function rarityColor(rarity: Rarity): Color3 {
  return Color3.FromHexString(theme.rarity[rarity]);
}

/** Ice shards burst on mob hit */
export function spawnHitSparks(scene: Scene, pos: Vector3, crit = false) {
  const ps = new ParticleSystem(`hit_${Date.now()}`, crit ? 28 : 16, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 1, 0));
  ps.minLifeTime = 0.15;
  ps.maxLifeTime = 0.45;
  ps.minSize = 0.08;
  ps.maxSize = crit ? 0.35 : 0.22;
  ps.emitRate = crit ? 200 : 120;
  ps.manualEmitCount = crit ? 28 : 16;
  ps.color1 = crit ? new Color4(1, 0.85, 0.3, 1) : new Color4(0.6, 0.9, 1, 1);
  ps.color2 = new Color4(0.2, 0.5, 0.9, 0);
  ps.minEmitPower = 1.5;
  ps.maxEmitPower = crit ? 4.5 : 3;
  ps.gravity = new Vector3(0, -4, 0);
  ps.direction1 = new Vector3(-1, 1, -1);
  ps.direction2 = new Vector3(1, 2, 1);
  ps.start();
  setTimeout(() => ps.stop(), 80);
  setTimeout(() => ps.dispose(), 600);
}

/** Brief slash arc in front of attacker */
export function spawnSlashArc(scene: Scene, pos: Vector3, rotationY: number, colorHex?: string) {
  const root = new TransformNode(`slash_${Date.now()}`, scene);
  root.position = pos.add(new Vector3(0, 1.1, 0));
  root.rotation.y = rotationY;

  const arc = MeshBuilder.CreateDisc("arc", { radius: 0.85, tessellation: 24, arc: 0.55 }, scene);
  arc.rotation.x = Math.PI / 2;
  arc.position.z = 0.55;
  arc.parent = root;
  const mat = new StandardMaterial("slashMat", scene);
  mat.emissiveColor = Color3.FromHexString(colorHex || theme.accent.gold).scale(0.9);
  mat.alpha = 0.85;
  mat.disableLighting = true;
  arc.material = mat;

  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 220;
    if (t >= 1) { root.dispose(); return; }
    mat.alpha = 0.85 * (1 - t);
    arc.scaling.setAll(1 + t * 0.35);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Snow puff when running */
export function spawnFootstep(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`step_${Date.now()}`, 6, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.05, 0));
  ps.minLifeTime = 0.2;
  ps.maxLifeTime = 0.5;
  ps.minSize = 0.12;
  ps.maxSize = 0.28;
  ps.emitRate = 40;
  ps.manualEmitCount = 6;
  ps.color1 = new Color4(0.95, 0.97, 1, 0.7);
  ps.color2 = new Color4(0.8, 0.88, 0.95, 0);
  ps.minEmitPower = 0.3;
  ps.maxEmitPower = 0.8;
  ps.gravity = new Vector3(0, 0.5, 0);
  ps.direction1 = new Vector3(-0.3, 0.5, -0.3);
  ps.direction2 = new Vector3(0.3, 1, 0.3);
  ps.start();
  setTimeout(() => ps.stop(), 30);
  setTimeout(() => ps.dispose(), 500);
}

/** Green burst on heal */
export function spawnHealBurst(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`heal_${Date.now()}`, 20, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 1.2, 0));
  ps.minLifeTime = 0.3;
  ps.maxLifeTime = 0.7;
  ps.minSize = 0.1;
  ps.maxSize = 0.3;
  ps.manualEmitCount = 20;
  ps.color1 = new Color4(0.2, 0.95, 0.45, 0.9);
  ps.color2 = new Color4(0.1, 0.6, 0.3, 0);
  ps.minEmitPower = 0.5;
  ps.maxEmitPower = 1.5;
  ps.gravity = new Vector3(0, 1, 0);
  ps.direction1 = new Vector3(-0.5, 1, -0.5);
  ps.direction2 = new Vector3(0.5, 2, 0.5);
  ps.start();
  setTimeout(() => ps.stop(), 60);
  setTimeout(() => ps.dispose(), 800);
}

/** Vertical loot beam when rare+ item drops */
export function spawnLootBeam(scene: Scene, pos: Vector3, rarity: Rarity) {
  const c = rarityColor(rarity);
  const col = new Color4(c.r, c.g, c.b, 1);
  const ps = new ParticleSystem(`loot_${Date.now()}`, 40, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.2, 0));
  ps.minEmitBox = new Vector3(-0.2, 0, -0.2);
  ps.maxEmitBox = new Vector3(0.2, 0, 0.2);
  ps.minLifeTime = 0.4;
  ps.maxLifeTime = 1.1;
  ps.minSize = rarity === "epic" ? 0.2 : 0.12;
  ps.maxSize = rarity === "epic" ? 0.45 : 0.28;
  ps.emitRate = 80;
  ps.manualEmitCount = 40;
  ps.color1 = col;
  ps.color2 = new Color4(c.r * 0.5, c.g * 0.5, c.b * 0.5, 0);
  ps.minEmitPower = 1.2;
  ps.maxEmitPower = 3.5;
  ps.gravity = new Vector3(0, -0.2, 0);
  ps.direction1 = new Vector3(-0.2, 3, -0.2);
  ps.direction2 = new Vector3(0.2, 6, 0.2);
  ps.start();
  setTimeout(() => ps.stop(), 100);
  setTimeout(() => ps.dispose(), 1200);

  const pillar = MeshBuilder.CreateCylinder(`lootPillar_${Date.now()}`, { height: 4, diameter: 0.15, tessellation: 8 }, scene);
  pillar.position = pos.add(new Vector3(0, 2, 0));
  const mat = new StandardMaterial("lootPillarMat", scene);
  mat.emissiveColor = c.scale(0.85);
  mat.alpha = 0.55;
  mat.disableLighting = true;
  pillar.material = mat;
  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 900;
    if (t >= 1) { pillar.dispose(); return; }
    mat.alpha = 0.55 * (1 - t);
    pillar.scaling.y = 1 + t * 0.3;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Shatter burst when mob dies */
export function spawnDeathBurst(scene: Scene, pos: Vector3, isBoss = false) {
  const count = isBoss ? 60 : 24;
  const ps = new ParticleSystem(`death_${Date.now()}`, count, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, isBoss ? 2.5 : 0.8, 0));
  ps.minLifeTime = 0.25;
  ps.maxLifeTime = 0.9;
  ps.minSize = isBoss ? 0.15 : 0.1;
  ps.maxSize = isBoss ? 0.55 : 0.35;
  ps.manualEmitCount = count;
  ps.color1 = new Color4(0.7, 0.85, 1, 0.95);
  ps.color2 = new Color4(0.3, 0.5, 0.8, 0);
  ps.minEmitPower = 1;
  ps.maxEmitPower = isBoss ? 5 : 3;
  ps.gravity = new Vector3(0, -3, 0);
  ps.direction1 = new Vector3(-2, 2, -2);
  ps.direction2 = new Vector3(2, 4, 2);
  ps.start();
  setTimeout(() => ps.stop(), 60);
  setTimeout(() => ps.dispose(), 1000);
}

/** Expanding frost ring for mage Frost Nova */
export function spawnFrostNova(scene: Scene, pos: Vector3) {
  const root = new TransformNode(`nova_${Date.now()}`, scene);
  root.position = pos.add(new Vector3(0, 0.15, 0));
  const ring = MeshBuilder.CreateTorus("novaRing", { diameter: 1.2, thickness: 0.12, tessellation: 32 }, scene);
  ring.rotation.x = Math.PI / 2;
  ring.parent = root;
  const mat = new StandardMaterial("novaMat", scene);
  mat.emissiveColor = Color3.FromHexString("#7dd3fc").scale(0.95);
  mat.alpha = 0.75;
  mat.disableLighting = true;
  ring.material = mat;

  const ps = new ParticleSystem(`novaPs_${Date.now()}`, 36, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.4, 0));
  ps.minLifeTime = 0.25;
  ps.maxLifeTime = 0.65;
  ps.minSize = 0.08;
  ps.maxSize = 0.28;
  ps.manualEmitCount = 36;
  ps.color1 = new Color4(0.5, 0.9, 1, 0.95);
  ps.color2 = new Color4(0.2, 0.5, 0.9, 0);
  ps.minEmitPower = 1.2;
  ps.maxEmitPower = 3.5;
  ps.gravity = new Vector3(0, 0.3, 0);
  ps.direction1 = new Vector3(-2, 0.5, -2);
  ps.direction2 = new Vector3(2, 1, 2);
  ps.start();
  setTimeout(() => ps.stop(), 80);
  setTimeout(() => ps.dispose(), 700);

  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 450;
    if (t >= 1) { root.dispose(); return; }
    const s = 1 + t * 4.5;
    ring.scaling.set(s, s, s);
    mat.alpha = 0.75 * (1 - t);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Purple blink for rogue Shadow Strike */
export function spawnShadowStrike(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`shadow_${Date.now()}`, 24, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 1, 0));
  ps.minLifeTime = 0.15;
  ps.maxLifeTime = 0.45;
  ps.minSize = 0.1;
  ps.maxSize = 0.35;
  ps.manualEmitCount = 24;
  ps.color1 = new Color4(0.55, 0.35, 0.95, 0.95);
  ps.color2 = new Color4(0.2, 0.1, 0.4, 0);
  ps.minEmitPower = 2;
  ps.maxEmitPower = 5;
  ps.gravity = new Vector3(0, -2, 0);
  ps.direction1 = new Vector3(-1.5, 0.5, -1.5);
  ps.direction2 = new Vector3(1.5, 1.5, 1.5);
  ps.start();
  setTimeout(() => ps.stop(), 60);
  setTimeout(() => ps.dispose(), 500);
}

/** Gold arrow trail for ranger Power Shot */
export function spawnPowerShot(scene: Scene, from: Vector3, to: Vector3) {
  const dir = to.subtract(from);
  const len = dir.length();
  if (len < 0.01) return;
  dir.normalize();
  const ps = new ParticleSystem(`shot_${Date.now()}`, 18, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = from.add(new Vector3(0, 1.2, 0));
  ps.minLifeTime = 0.12;
  ps.maxLifeTime = 0.35;
  ps.minSize = 0.06;
  ps.maxSize = 0.2;
  ps.manualEmitCount = 18;
  ps.color1 = new Color4(0.95, 0.75, 0.25, 1);
  ps.color2 = new Color4(0.6, 0.4, 0.1, 0);
  ps.minEmitPower = len * 0.8;
  ps.maxEmitPower = len * 1.2;
  ps.createPointEmitter(dir.scale(-0.3), dir.scale(0.3));
  ps.start();
  setTimeout(() => ps.stop(), 40);
  setTimeout(() => ps.dispose(), 400);
}

/** Heavy impact flash for warrior Shield Bash */
export function spawnShieldBash(scene: Scene, pos: Vector3) {
  spawnSlashArc(scene, pos, 0, theme.class.warrior);
  const ps = new ParticleSystem(`bash_${Date.now()}`, 16, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 1, 0));
  ps.minLifeTime = 0.1;
  ps.maxLifeTime = 0.35;
  ps.minSize = 0.12;
  ps.maxSize = 0.4;
  ps.manualEmitCount = 16;
  ps.color1 = new Color4(0.95, 0.55, 0.35, 1);
  ps.color2 = new Color4(0.5, 0.2, 0.1, 0);
  ps.minEmitPower = 1.5;
  ps.maxEmitPower = 4;
  ps.gravity = new Vector3(0, -3, 0);
  ps.direction1 = new Vector3(-1, 0.5, -1);
  ps.direction2 = new Vector3(1, 1.5, 1);
  ps.start();
  setTimeout(() => ps.stop(), 50);
  setTimeout(() => ps.dispose(), 450);
}

/** Route ability VFX by id */
export function spawnAbilityVfx(scene: Scene, abilityId: string, pos: Vector3, targetPos?: Vector3) {
  switch (abilityId) {
    case "frost_nova":
      spawnFrostNova(scene, pos);
      break;
    case "shadow_strike":
      spawnShadowStrike(scene, pos);
      break;
    case "power_shot":
      if (targetPos) spawnPowerShot(scene, pos, targetPos);
      break;
    case "shield_bash":
      spawnShieldBash(scene, pos);
      break;
    default:
      break;
  }
}

/** Gold pillar burst on level-up */
export function spawnLevelUpBurst(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`lvlUp_${Date.now()}`, 50, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 1.2, 0));
  ps.minLifeTime = 0.35;
  ps.maxLifeTime = 1.0;
  ps.minSize = 0.12;
  ps.maxSize = 0.45;
  ps.manualEmitCount = 40;
  ps.color1 = new Color4(1, 0.9, 0.4, 1);
  ps.color2 = new Color4(0.3, 0.85, 1, 0);
  ps.minEmitPower = 1;
  ps.maxEmitPower = 3;
  ps.gravity = new Vector3(0, 1.5, 0);
  ps.direction1 = new Vector3(-0.6, 1.5, -0.6);
  ps.direction2 = new Vector3(0.6, 2.5, 0.6);
  ps.start();
  setTimeout(() => { ps.stop(); setTimeout(() => ps.dispose(), 900); }, 100);

  const ring = MeshBuilder.CreateTorus("lvlRing", { diameter: 1.8, thickness: 0.06, tessellation: 32 }, scene);
  ring.position = pos.add(new Vector3(0, 0.12, 0));
  ring.rotation.x = Math.PI / 2;
  const mat = new StandardMaterial("lvlRingMat", scene);
  mat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(1.2);
  mat.disableLighting = true;
  mat.alpha = 0.85;
  ring.material = mat;
  const start = performance.now();
  const obs = scene.onBeforeRenderObservable.add(() => {
    const t = (performance.now() - start) / 700;
    if (t >= 1) {
      scene.onBeforeRenderObservable.remove(obs);
      ring.dispose();
      return;
    }
    ring.scaling.setAll(1 + t * 2);
    mat.alpha = 0.85 * (1 - t);
  });
}

/** Gold burst when turning in quests at the hub NPC */
export function spawnQuestTurnIn(scene: Scene, pos: Vector3) {
  const ring = MeshBuilder.CreateTorus("questRing", { diameter: 2.2, thickness: 0.08, tessellation: 32 }, scene);
  ring.position = pos.clone();
  ring.rotation.x = Math.PI / 2;
  const ringMat = new StandardMaterial("questRingMat", scene);
  ringMat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(1.1);
  ringMat.disableLighting = true;
  ringMat.alpha = 0.9;
  ring.material = ringMat;

  const start = performance.now();
  const obs = scene.onBeforeRenderObservable.add(() => {
    const t = (performance.now() - start) / 900;
    if (t >= 1) {
      scene.onBeforeRenderObservable.remove(obs);
      ring.dispose();
      return;
    }
    ring.scaling.setAll(1 + t * 2.5);
    ringMat.alpha = 0.9 * (1 - t);
  });

  const ps = new ParticleSystem(`questTurnIn_${Date.now()}`, 40, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos;
  ps.minLifeTime = 0.4;
  ps.maxLifeTime = 1.1;
  ps.minSize = 0.1;
  ps.maxSize = 0.35;
  ps.manualEmitCount = 36;
  ps.color1 = new Color4(1, 0.88, 0.35, 1);
  ps.color2 = new Color4(0.4, 0.85, 1, 0);
  ps.minEmitPower = 0.8;
  ps.maxEmitPower = 2.2;
  ps.gravity = new Vector3(0, 1.2, 0);
  ps.direction1 = new Vector3(-0.8, 1.5, -0.8);
  ps.direction2 = new Vector3(0.8, 2.5, 0.8);
  ps.start();
  setTimeout(() => { ps.stop(); setTimeout(() => ps.dispose(), 800); }, 80);
}

/** XP motes rising on kill */
export function spawnXpMotes(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`xp_${Date.now()}`, 14, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.5, 0));
  ps.minLifeTime = 0.5;
  ps.maxLifeTime = 1.2;
  ps.minSize = 0.08;
  ps.maxSize = 0.18;
  ps.manualEmitCount = 14;
  ps.color1 = new Color4(0.95, 0.82, 0.35, 0.9);
  ps.color2 = new Color4(0.8, 0.6, 0.2, 0);
  ps.minEmitPower = 0.6;
  ps.maxEmitPower = 1.4;
  ps.gravity = new Vector3(0, 0.8, 0);
  ps.direction1 = new Vector3(-0.3, 1.5, -0.3);
  ps.direction2 = new Vector3(0.3, 2.5, 0.3);
  ps.start();
  setTimeout(() => ps.stop(), 50);
  setTimeout(() => ps.dispose(), 1300);
}

/** Soft frost burst when player respawns at hub */
export function spawnRespawnBurst(scene: Scene, pos: Vector3) {
  const ps = new ParticleSystem(`respawn_${Date.now()}`, 36, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.6, 0));
  ps.minLifeTime = 0.35;
  ps.maxLifeTime = 0.95;
  ps.minSize = 0.1;
  ps.maxSize = 0.38;
  ps.manualEmitCount = 36;
  ps.color1 = new Color4(0.55, 0.85, 1, 0.95);
  ps.color2 = new Color4(0.2, 0.5, 0.85, 0);
  ps.minEmitPower = 0.8;
  ps.maxEmitPower = 2.4;
  ps.gravity = new Vector3(0, 1.2, 0);
  ps.direction1 = new Vector3(-0.5, 1.2, -0.5);
  ps.direction2 = new Vector3(0.5, 2.2, 0.5);
  ps.start();
  setTimeout(() => { ps.stop(); setTimeout(() => ps.dispose(), 900); }, 90);

  const ring = MeshBuilder.CreateTorus("respawnRing", { diameter: 1.4, thickness: 0.05, tessellation: 24 }, scene);
  ring.position = pos.add(new Vector3(0, 0.1, 0));
  ring.rotation.x = Math.PI / 2;
  const mat = new StandardMaterial("respawnRingMat", scene);
  mat.emissiveColor = Color3.FromHexString("#7dd3fc").scale(1.1);
  mat.disableLighting = true;
  mat.alpha = 0.7;
  ring.material = mat;
  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 500;
    if (t >= 1) { ring.dispose(); return; }
    ring.scaling.set(1 + t * 1.8, 1 + t * 1.8, 1);
    mat.alpha = 0.7 * (1 - t);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
