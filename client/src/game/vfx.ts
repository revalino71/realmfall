import {
  Scene, Vector3, ParticleSystem, Texture, Color4, MeshBuilder,
  StandardMaterial, Color3, TransformNode, Mesh,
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

/** Thin radial frost cracks when boots break surface crust. */
export function spawnFrostCrack(scene: Scene, pos: Vector3) {
  const id = Date.now();
  const mat = new StandardMaterial(`frostCrackMat_${id}`, scene);
  mat.diffuseColor = Color3.FromHexString("#c8e4f8");
  mat.emissiveColor = Color3.FromHexString("#a8d8f0").scale(0.45);
  mat.alpha = 0.75;
  mat.disableLighting = true;
  mat.backFaceCulling = false;

  const arms = 3 + Math.floor(Math.random() * 2);
  const meshes: Mesh[] = [];
  for (let i = 0; i < arms; i++) {
    const ang = (i / arms) * Math.PI * 2 + Math.random() * 0.4;
    const len = 0.18 + Math.random() * 0.22;
    const arm = MeshBuilder.CreateBox(`frostCrack_${id}_${i}`, {
      width: 0.025, height: 0.02, depth: len,
    }, scene);
    arm.position = pos.add(new Vector3(
      Math.sin(ang) * len * 0.45,
      0.04,
      Math.cos(ang) * len * 0.45,
    ));
    arm.rotation.y = ang;
    arm.material = mat;
    arm.isPickable = false;
    meshes.push(arm);
  }

  const ps = new ParticleSystem(`frostCrackDust_${id}`, 10, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.06, 0));
  ps.minLifeTime = 0.15;
  ps.maxLifeTime = 0.4;
  ps.minSize = 0.04;
  ps.maxSize = 0.12;
  ps.manualEmitCount = 8;
  ps.color1 = new Color4(0.8, 0.92, 1, 0.7);
  ps.color2 = new Color4(0.6, 0.8, 0.95, 0);
  ps.minEmitPower = 0.2;
  ps.maxEmitPower = 0.7;
  ps.gravity = new Vector3(0, -0.3, 0);
  ps.direction1 = new Vector3(-0.4, 0.2, -0.4);
  ps.direction2 = new Vector3(0.4, 0.8, 0.4);
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  setTimeout(() => ps.stop(), 40);
  setTimeout(() => {
    ps.dispose();
    for (const m of meshes) m.dispose();
    mat.dispose();
  }, 480);
}

/** Boot kick-up spray — snow (or ice dust) flung opposite facing while running. */
export function spawnSnowKickup(scene: Scene, pos: Vector3, rotY: number, icy = false) {
  const backX = -Math.sin(rotY);
  const backZ = -Math.cos(rotY);
  const ps = new ParticleSystem(`kick_${Date.now()}_${Math.random()}`, 18, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.08, 0));
  ps.minEmitBox = new Vector3(-0.12, 0, -0.08);
  ps.maxEmitBox = new Vector3(0.12, 0.05, 0.08);
  ps.minLifeTime = 0.25;
  ps.maxLifeTime = 0.65;
  ps.minSize = icy ? 0.06 : 0.1;
  ps.maxSize = icy ? 0.18 : 0.32;
  ps.emitRate = 80;
  ps.manualEmitCount = 14;
  ps.color1 = icy
    ? new Color4(0.75, 0.9, 1, 0.65)
    : new Color4(0.95, 0.97, 1, 0.75);
  ps.color2 = icy
    ? new Color4(0.55, 0.75, 0.9, 0)
    : new Color4(0.85, 0.9, 0.95, 0);
  ps.minEmitPower = 0.6;
  ps.maxEmitPower = 1.6;
  ps.gravity = new Vector3(0, -0.8, 0);
  ps.direction1 = new Vector3(backX * 0.8 - 0.25, 0.6, backZ * 0.8 - 0.25);
  ps.direction2 = new Vector3(backX * 1.6 + 0.25, 1.5, backZ * 1.6 + 0.25);
  ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  ps.start();
  setTimeout(() => ps.stop(), 40);
  setTimeout(() => ps.dispose(), 700);
}

/** Wider snow/ice plume kicked up behind a mounted runner. */
export function spawnMountTrailDust(scene: Scene, pos: Vector3, rotY: number, icy = false) {
  const backX = -Math.sin(rotY);
  const backZ = -Math.cos(rotY);
  const ps = new ParticleSystem(`mountTrail_${Date.now()}_${Math.random()}`, 40, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(backX * 0.55, 0.1, backZ * 0.55));
  ps.minEmitBox = new Vector3(-0.28, 0, -0.18);
  ps.maxEmitBox = new Vector3(0.28, 0.08, 0.18);
  ps.minLifeTime = 0.35;
  ps.maxLifeTime = 0.95;
  ps.minSize = icy ? 0.1 : 0.16;
  ps.maxSize = icy ? 0.35 : 0.55;
  ps.emitRate = 140;
  ps.manualEmitCount = 26;
  ps.color1 = icy
    ? new Color4(0.7, 0.88, 1, 0.7)
    : new Color4(0.92, 0.95, 1, 0.8);
  ps.color2 = icy
    ? new Color4(0.5, 0.7, 0.85, 0)
    : new Color4(0.8, 0.85, 0.92, 0);
  ps.minEmitPower = 0.8;
  ps.maxEmitPower = 2.2;
  ps.gravity = new Vector3(0, -0.9, 0);
  ps.direction1 = new Vector3(backX * 1.2 - 0.4, 0.5, backZ * 1.2 - 0.4);
  ps.direction2 = new Vector3(backX * 2.4 + 0.4, 1.8, backZ * 2.4 + 0.4);
  ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  ps.start();
  setTimeout(() => ps.stop(), 50);
  setTimeout(() => ps.dispose(), 900);
}

/** Soft snow dust ring when landing from a dodge / run stop. */
export function spawnLandingDust(scene: Scene, pos: Vector3, icy = false) {
  const ps = new ParticleSystem(`land_${Date.now()}_${Math.random()}`, 36, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.06, 0));
  ps.minEmitBox = new Vector3(-0.2, 0, -0.2);
  ps.maxEmitBox = new Vector3(0.2, 0.05, 0.2);
  ps.minLifeTime = 0.3;
  ps.maxLifeTime = 0.8;
  ps.minSize = icy ? 0.08 : 0.14;
  ps.maxSize = icy ? 0.28 : 0.45;
  ps.emitRate = 120;
  ps.manualEmitCount = 28;
  ps.color1 = icy
    ? new Color4(0.7, 0.88, 1, 0.7)
    : new Color4(0.95, 0.97, 1, 0.8);
  ps.color2 = icy
    ? new Color4(0.5, 0.7, 0.9, 0)
    : new Color4(0.85, 0.9, 0.95, 0);
  ps.minEmitPower = 0.5;
  ps.maxEmitPower = 1.8;
  ps.gravity = new Vector3(0, -0.4, 0);
  ps.direction1 = new Vector3(-1.2, 0.4, -1.2);
  ps.direction2 = new Vector3(1.2, 1.2, 1.2);
  ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  ps.start();
  setTimeout(() => ps.stop(), 50);
  setTimeout(() => ps.dispose(), 900);
}

/** Short frost-breath puff from a mob snout/face. */
export function spawnMobFrostBreath(scene: Scene, pos: Vector3, rotY: number, scale = 1) {
  const fwdX = Math.sin(rotY);
  const fwdZ = Math.cos(rotY);
  const ps = new ParticleSystem(`mobBreath_${Date.now()}_${Math.random()}`, 20, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(fwdX * 0.35 * scale, 1.1 * scale, fwdZ * 0.35 * scale));
  ps.minEmitBox = new Vector3(-0.04, -0.02, -0.04);
  ps.maxEmitBox = new Vector3(0.04, 0.04, 0.04);
  ps.minLifeTime = 0.35;
  ps.maxLifeTime = 0.85;
  ps.minSize = 0.12 * scale;
  ps.maxSize = 0.4 * scale;
  ps.emitRate = 60;
  ps.manualEmitCount = 12;
  ps.color1 = new Color4(0.8, 0.92, 1, 0.45);
  ps.color2 = new Color4(0.55, 0.75, 0.9, 0);
  ps.minEmitPower = 0.25;
  ps.maxEmitPower = 0.7;
  ps.gravity = new Vector3(0, 0.12, 0);
  ps.direction1 = new Vector3(fwdX * 0.4 - 0.1, 0.05, fwdZ * 0.4 - 0.1);
  ps.direction2 = new Vector3(fwdX * 1.1 + 0.1, 0.35, fwdZ * 1.1 + 0.1);
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  setTimeout(() => ps.stop(), 80);
  setTimeout(() => ps.dispose(), 1000);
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

/** Vertical loot beam when rare+ item drops — taller pillar + ground ring by rarity. */
export function spawnLootBeam(scene: Scene, pos: Vector3, rarity: Rarity) {
  const c = rarityColor(rarity);
  const col = new Color4(c.r, c.g, c.b, 1);
  const weight = rarity === "epic" ? 3 : rarity === "rare" ? 2 : rarity === "uncommon" ? 1.4 : 1;
  const count = Math.floor(36 * weight);

  const ps = new ParticleSystem(`loot_${Date.now()}_${Math.random()}`, count, scene);
  ps.particleTexture = flare(scene);
  ps.emitter = pos.add(new Vector3(0, 0.15, 0));
  ps.minEmitBox = new Vector3(-0.15, 0, -0.15);
  ps.maxEmitBox = new Vector3(0.15, 0.1, 0.15);
  ps.minLifeTime = 0.5;
  ps.maxLifeTime = 1.4;
  ps.minSize = 0.1 * weight;
  ps.maxSize = 0.28 * weight;
  ps.emitRate = 100 * weight;
  ps.manualEmitCount = count;
  ps.color1 = col;
  ps.color2 = new Color4(c.r * 0.4, c.g * 0.4, c.b * 0.4, 0);
  ps.minEmitPower = 1.4;
  ps.maxEmitPower = 4.2;
  ps.gravity = new Vector3(0, -0.15, 0);
  ps.direction1 = new Vector3(-0.15, 4, -0.15);
  ps.direction2 = new Vector3(0.15, 8, 0.15);
  ps.blendMode = ParticleSystem.BLENDMODE_ADD;
  ps.start();
  setTimeout(() => ps.stop(), 120);
  setTimeout(() => ps.dispose(), 1600);

  const pillarH = 3.5 + weight * 1.2;
  const pillar = MeshBuilder.CreateCylinder(`lootPillar_${Date.now()}`, {
    height: pillarH, diameter: 0.12 + weight * 0.04, tessellation: 10,
  }, scene);
  pillar.position = pos.add(new Vector3(0, pillarH / 2, 0));
  const mat = new StandardMaterial(`lootPillarMat_${Date.now()}`, scene);
  mat.emissiveColor = c.scale(0.95);
  mat.alpha = 0.65;
  mat.disableLighting = true;
  pillar.material = mat;

  const ring = MeshBuilder.CreateTorus(`lootRing_${Date.now()}`, {
    diameter: 0.9 + weight * 0.25, thickness: 0.05, tessellation: 28,
  }, scene);
  ring.position = pos.add(new Vector3(0, 0.08, 0));
  ring.rotation.x = Math.PI / 2;
  const ringMat = new StandardMaterial(`lootRingMat_${Date.now()}`, scene);
  ringMat.emissiveColor = c.scale(0.9);
  ringMat.alpha = 0.7;
  ringMat.disableLighting = true;
  ring.material = ringMat;

  const start = performance.now();
  const life = 1100 + weight * 200;
  const tick = () => {
    const t = (performance.now() - start) / life;
    if (t >= 1) {
      pillar.dispose();
      ring.dispose();
      mat.dispose();
      ringMat.dispose();
      return;
    }
    mat.alpha = 0.65 * (1 - t);
    ringMat.alpha = 0.7 * (1 - t);
    pillar.scaling.y = 1 + t * 0.45;
    ring.scaling.setAll(1 + t * 1.8);
    ring.rotation.z = t * Math.PI * 2;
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

  spawnQuestConfetti(scene, pos);
}

/** Multicolor confetti burst for quest turn-ins. */
export function spawnQuestConfetti(scene: Scene, pos: Vector3) {
  const colors = [
    new Color4(1, 0.85, 0.3, 1),
    new Color4(0.45, 0.85, 1, 1),
    new Color4(1, 0.45, 0.55, 1),
    new Color4(0.55, 1, 0.55, 1),
    new Color4(0.85, 0.55, 1, 1),
  ];
  colors.forEach((col, i) => {
    const ps = new ParticleSystem(`questConfetti_${Date.now()}_${i}`, 28, scene);
    ps.particleTexture = flare(scene);
    ps.emitter = pos.add(new Vector3(0, 0.4, 0));
    ps.minEmitBox = new Vector3(-0.3, 0, -0.3);
    ps.maxEmitBox = new Vector3(0.3, 0.4, 0.3);
    ps.minLifeTime = 0.7;
    ps.maxLifeTime = 1.6;
    ps.minSize = 0.08;
    ps.maxSize = 0.22;
    ps.manualEmitCount = 22;
    ps.color1 = col;
    ps.color2 = new Color4(col.r, col.g, col.b, 0);
    ps.minEmitPower = 1.2;
    ps.maxEmitPower = 3.5;
    ps.gravity = new Vector3(0, -1.8, 0);
    ps.direction1 = new Vector3(-1.5, 2.2, -1.5);
    ps.direction2 = new Vector3(1.5, 4.5, 1.5);
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    setTimeout(() => ps.stop(), 90);
    setTimeout(() => ps.dispose(), 1800);
  });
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
