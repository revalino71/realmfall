import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";
import { HUB_CAMPFIRE, FROST_OIL_FORGE, inFrozenLake } from "@realmfall/shared";

export interface PuddleFreezeRefs {
  puddles: { mesh: Mesh; mat: StandardMaterial; phase: number }[];
}

const PUDDLE_SPOTS: { x: number; z: number; r: number; icy: boolean }[] = [
  { x: HUB_CAMPFIRE.x + 1.8, z: HUB_CAMPFIRE.z + 0.6, r: 0.7, icy: false },
  { x: HUB_CAMPFIRE.x - 1.2, z: HUB_CAMPFIRE.z + 1.4, r: 0.45, icy: true },
  { x: 4.2, z: 8.5, r: 0.55, icy: true },
  { x: FROST_OIL_FORGE.x + 0.8, z: FROST_OIL_FORGE.z - 1.4, r: 0.5, icy: false },
  { x: 51.5, z: 57.5, r: 0.85, icy: true },
  { x: 53.5, z: 60.5, r: 0.6, icy: true },
  { x: -7.5, z: 43.5, r: 0.5, icy: true },
  { x: -3.5, z: 5.8, r: 0.4, icy: true },
];

/** Thin frost crust underfoot (icy puddles + packed north path) — not open lake ice. */
export function onFrostCrust(x: number, z: number): boolean {
  if (inFrozenLake(x, z)) return false;
  for (const s of PUDDLE_SPOTS) {
    if (!s.icy) continue;
    if (Math.hypot(x - s.x, z - s.z) <= s.r * 1.45) return true;
  }
  // Packed frost strip on the outbound hub path
  if (z > 36 && z < 52 && Math.abs(x) < 3.2) return true;
  // Sparse crust cells in cold outskirts (deterministic)
  if (z > 48 && z < 76) {
    const cell = Math.floor(x * 0.4) * 19 + Math.floor(z * 0.4) * 37;
    if (cell % 9 === 0) {
      const hx = Math.sin(x * 2.3 + z * 1.1);
      if (hx > 0.72) return true;
    }
  }
  return false;
}

/** Thin freeze-skinned melt puddles near warm spots and creek mouths. */
export function createPuddleFreeze(scene: Scene): PuddleFreezeRefs {
  const spots = PUDDLE_SPOTS;

  const puddles: PuddleFreezeRefs["puddles"] = [];
  spots.forEach((s, i) => {
    const mat = new StandardMaterial(`puddleMat_${i}`, scene);
    if (s.icy) {
      mat.diffuseColor = Color3.FromHexString("#a8c8e0");
      mat.emissiveColor = Color3.FromHexString("#8ec0e0").scale(0.18);
      mat.specularColor = Color3.FromHexString("#ffffff").scale(0.7);
      mat.specularPower = 280;
      mat.alpha = 0.55;
    } else {
      // Warm melt — darker wet with thin ice rim feel
      mat.diffuseColor = Color3.FromHexString("#4a5560");
      mat.emissiveColor = Color3.FromHexString("#6a7888").scale(0.12);
      mat.specularColor = Color3.FromHexString("#c8d8e8").scale(0.45);
      mat.specularPower = 160;
      mat.alpha = 0.5;
    }
    mat.backFaceCulling = false;

    const disc = MeshBuilder.CreateDisc(`puddle_${i}`, {
      radius: s.r,
      tessellation: 14,
    }, scene);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(s.x, 0.055, s.z);
    disc.scaling.set(1 + Math.random() * 0.3, 1, 0.75 + Math.random() * 0.35);
    disc.rotation.y = Math.random() * Math.PI;
    disc.material = mat;
    disc.isPickable = false;
    puddles.push({ mesh: disc, mat, phase: Math.random() * Math.PI * 2 });

    // Frost lace rim for icy puddles
    if (s.icy) {
      const rim = MeshBuilder.CreateTorus(`puddleRim_${i}`, {
        diameter: s.r * 1.7,
        thickness: 0.06,
        tessellation: 16,
      }, scene);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(s.x, 0.06, s.z);
      rim.scaling.y = 0.3;
      const rimMat = new StandardMaterial(`puddleRimMat_${i}`, scene);
      rimMat.diffuseColor = Color3.FromHexString("#d0e4f4");
      rimMat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(0.2);
      rimMat.alpha = 0.65;
      rim.material = rimMat;
      rim.isPickable = false;
      puddles.push({ mesh: rim, mat: rimMat, phase: i * 0.9 });
    }
  });

  return { puddles };
}

export function updatePuddleFreeze(refs: PuddleFreezeRefs, t: number) {
  for (const p of refs.puddles) {
    const shimmer = 0.1 + 0.08 * Math.sin(t * 0.0018 + p.phase);
    p.mat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(shimmer);
    p.mat.specularPower = 180 + 100 * (0.5 + 0.5 * Math.sin(t * 0.0022 + p.phase));
  }
}
