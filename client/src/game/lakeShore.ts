import {
  Scene, ParticleSystem, Texture, Color4, Vector3,
} from "@babylonjs/core";
import { FROZEN_LAKE_BOUNDS } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface LakeShoreRefs {
  foam: ParticleSystem[];
}

/** Signed distance to frozen-lake shoreline (0 on the edge, + inside, − outside). */
export function lakeShoreSignedDist(x: number, z: number): number {
  const b = FROZEN_LAKE_BOUNDS;
  const insideX = x >= b.minX && x <= b.maxX;
  const insideZ = z >= b.minZ && z <= b.maxZ;
  if (insideX && insideZ) {
    return Math.min(x - b.minX, b.maxX - x, z - b.minZ, b.maxZ - z);
  }
  const dx = x < b.minX ? b.minX - x : x > b.maxX ? x - b.maxX : 0;
  const dz = z < b.minZ ? b.minZ - z : z > b.maxZ ? z - b.maxZ : 0;
  return -Math.hypot(dx, dz);
}

/** True when standing on the ice rim / just off the shore. */
export function nearLakeShore(x: number, z: number, band = 6): boolean {
  const d = lakeShoreSignedDist(x, z);
  return d > -band && d < band;
}

/** Soft foam / mist along the frozen lake shoreline. */
export function createLakeShore(scene: Scene): LakeShoreRefs {
  const b = FROZEN_LAKE_BOUNDS;
  const edges: { x: number; z: number; rot: number; len: number }[] = [
    { x: b.minX, z: (b.minZ + b.maxZ) / 2, rot: 0, len: (b.maxZ - b.minZ) * 0.4 },
    { x: b.maxX, z: (b.minZ + b.maxZ) / 2, rot: 0, len: (b.maxZ - b.minZ) * 0.35 },
    { x: (b.minX + b.maxX) / 2, z: b.minZ, rot: 1, len: (b.maxX - b.minX) * 0.4 },
    { x: (b.minX + b.maxX) / 2 + 4, z: b.maxZ, rot: 1, len: (b.maxX - b.minX) * 0.3 },
    // Inner rim accents
    { x: b.minX + 2, z: b.minZ + 3, rot: 0.4, len: 4 },
    { x: b.maxX - 3, z: b.maxZ - 4, rot: -0.3, len: 3.5 },
  ];

  const foam: ParticleSystem[] = [];
  edges.forEach((e, i) => {
    const ps = new ParticleSystem(`lakeShoreFoam_${i}`, 80, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(e.x, 0.12, e.z);
    if (e.rot < 0.5) {
      ps.minEmitBox = new Vector3(-0.3, 0, -e.len);
      ps.maxEmitBox = new Vector3(0.3, 0.08, e.len);
    } else {
      ps.minEmitBox = new Vector3(-e.len, 0, -0.3);
      ps.maxEmitBox = new Vector3(e.len, 0.08, 0.3);
    }
    ps.color1 = new Color4(0.85, 0.93, 1, 0.45);
    ps.color2 = new Color4(0.65, 0.8, 0.95, 0);
    ps.minSize = 0.15;
    ps.maxSize = 0.55;
    ps.minLifeTime = 0.8;
    ps.maxLifeTime = 2.0;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -0.15, 0);
    ps.direction1 = new Vector3(-0.15, 0.05, -0.15);
    ps.direction2 = new Vector3(0.15, 0.35, 0.15);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.25;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    foam.push(ps);
  });

  return { foam };
}

export function updateLakeShore(
  refs: LakeShoreRefs,
  playerX: number,
  playerZ: number,
  t: number,
) {
  const near = nearLakeShore(playerX, playerZ, 28);
  refs.foam.forEach((ps, i) => {
    if (!near) {
      ps.emitRate = 0;
      return;
    }
    const pulse = 0.65 + 0.35 * Math.sin(t * 0.0011 + i * 1.3);
    ps.emitRate = 4 + pulse * 5 + (i % 2) * 2;
  });
}
