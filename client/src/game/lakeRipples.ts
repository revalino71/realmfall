import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";
import { inFrozenLake, FROZEN_LAKE_BOUNDS } from "@realmfall/shared";

interface Ripple {
  mesh: Mesh;
  mat: StandardMaterial;
  born: number;
  life: number;
  maxScale: number;
}

const POOL = 10;
const STEP_DIST = 1.35;
const AMBIENT_MS = 2800;

export interface LakeRippleRefs {
  ripples: Ripple[];
  lastX: number;
  lastZ: number;
  lastAmbient: number;
}

export function createLakeRipples(scene: Scene): LakeRippleRefs {
  const ripples: Ripple[] = [];
  for (let i = 0; i < POOL; i++) {
    const mat = new StandardMaterial(`lakeRippleMat_${i}`, scene);
    mat.disableLighting = true;
    mat.emissiveColor = Color3.FromHexString("#b8e0f8").scale(0.55);
    mat.alpha = 0.35;
    mat.backFaceCulling = false;

    const ring = MeshBuilder.CreateTorus(`lakeRipple_${i}`, {
      diameter: 1,
      thickness: 0.04,
      tessellation: 32,
    }, scene);
    ring.rotation.x = Math.PI / 2;
    ring.setEnabled(false);
    ring.material = mat;
    ripples.push({ mesh: ring, mat, born: 0, life: 1, maxScale: 1 });
  }

  return { ripples, lastX: 0, lastZ: 0, lastAmbient: 0 };
}

function spawn(
  refs: LakeRippleRefs,
  x: number,
  z: number,
  now: number,
  life: number,
  maxScale: number,
) {
  let slot = 0;
  let oldest = Infinity;
  for (let i = 0; i < refs.ripples.length; i++) {
    if (!refs.ripples[i].mesh.isEnabled()) {
      slot = i;
      break;
    }
    if (refs.ripples[i].born < oldest) {
      oldest = refs.ripples[i].born;
      slot = i;
    }
  }

  const r = refs.ripples[slot];
  const cx = Math.max(FROZEN_LAKE_BOUNDS.minX + 1.5, Math.min(FROZEN_LAKE_BOUNDS.maxX - 1.5, x));
  const cz = Math.max(FROZEN_LAKE_BOUNDS.minZ + 1.5, Math.min(FROZEN_LAKE_BOUNDS.maxZ - 1.5, z));
  r.mesh.position = new Vector3(cx, 0.08, cz);
  r.mesh.scaling.setAll(0.15);
  r.mesh.setEnabled(true);
  r.mat.alpha = 0.4;
  r.born = now;
  r.life = life;
  r.maxScale = maxScale;
}

export function updateLakeRipples(
  refs: LakeRippleRefs,
  playerX: number,
  playerZ: number,
  moving: boolean,
  now: number,
) {
  const onLake = inFrozenLake(playerX, playerZ);

  if (onLake && moving) {
    const dist = Math.hypot(playerX - refs.lastX, playerZ - refs.lastZ);
    if (dist >= STEP_DIST) {
      spawn(refs, playerX, playerZ, now, 1600, 2.8);
      refs.lastX = playerX;
      refs.lastZ = playerZ;
    }
  } else if (onLake && now - refs.lastAmbient > AMBIENT_MS) {
    const jx = playerX + (Math.random() - 0.5) * 6;
    const jz = playerZ + (Math.random() - 0.5) * 6;
    spawn(refs, jx, jz, now, 2200, 3.4);
    refs.lastAmbient = now;
  }

  for (const r of refs.ripples) {
    if (!r.mesh.isEnabled()) continue;
    const age = now - r.born;
    if (age >= r.life) {
      r.mesh.setEnabled(false);
      continue;
    }
    const u = age / r.life;
    const s = 0.2 + u * r.maxScale;
    r.mesh.scaling.set(s, 1, s);
    r.mat.alpha = 0.4 * (1 - u) * (1 - u);
  }
}
