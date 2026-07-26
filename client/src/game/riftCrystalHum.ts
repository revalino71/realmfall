import {
  Scene, Vector3, Color4, ParticleSystem, Texture,
} from "@babylonjs/core";
import { RIFT_BEACON, RIFT_OBELISK } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

const CRYSTAL_SPOTS: { x: number; y: number; z: number }[] = [
  { x: RIFT_BEACON.x, y: 2.6, z: RIFT_BEACON.z },
  { x: RIFT_OBELISK.x, y: 2.2, z: RIFT_OBELISK.z },
  { x: RIFT_BEACON.x + 4, y: 1.4, z: RIFT_BEACON.z + 3 },
  { x: RIFT_OBELISK.x - 5, y: 1.6, z: RIFT_OBELISK.z - 2 },
];

/** 0–1 proximity to nearest humming rift crystal. */
export function riftCrystalHumStrength(playerX: number, playerZ: number): number {
  let best = 0;
  for (const s of CRYSTAL_SPOTS) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    const near = d < 22 ? 1 - d / 22 : 0;
    if (near > best) best = near;
  }
  // Soft falloff through deep rift
  if (playerZ < -40 && Math.abs(playerX) < 20) {
    best = Math.max(best, Math.min(0.35, (-playerZ - 40) / 50));
  }
  return best;
}

export interface RiftCrystalHumRefs {
  motes: ParticleSystem[];
}

/** Soft glowing motes pulsing around rift crystals / beacon. */
export function createRiftCrystalHum(scene: Scene): RiftCrystalHumRefs {
  const motes: ParticleSystem[] = [];

  CRYSTAL_SPOTS.forEach((s, i) => {
    const ps = new ParticleSystem(`riftCrystalMote_${i}`, 50, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(s.x, s.y, s.z);
    ps.minEmitBox = new Vector3(-0.4, -0.3, -0.4);
    ps.maxEmitBox = new Vector3(0.4, 0.5, 0.4);
    ps.color1 = new Color4(0.3, 0.9, 1, 0.5);
    ps.color2 = new Color4(0.55, 0.35, 0.95, 0);
    ps.minSize = 0.05;
    ps.maxSize = 0.16;
    ps.minLifeTime = 1.2;
    ps.maxLifeTime = 2.8;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, 0.08, 0);
    ps.direction1 = new Vector3(-0.15, 0.05, -0.15);
    ps.direction2 = new Vector3(0.15, 0.35, 0.15);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.2;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    motes.push(ps);
  });

  return { motes };
}

export function updateRiftCrystalHum(
  refs: RiftCrystalHumRefs,
  playerX: number,
  playerZ: number,
  t: number,
) {
  const strength = riftCrystalHumStrength(playerX, playerZ);
  refs.motes.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    if (strength < 0.05 || dist > 40) {
      ps.emitRate = 0;
      return;
    }
    const pulse = 0.6 + 0.4 * Math.sin(t * 0.002 + i * 1.7);
    ps.emitRate = (4 + strength * 12) * pulse * (1 - dist / 40);
    e.y = CRYSTAL_SPOTS[i]!.y + Math.sin(t * 0.0015 + i) * 0.15;
  });
}
