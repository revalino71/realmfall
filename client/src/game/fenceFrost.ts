import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";

export interface FenceFrostRefs {
  lace: { mesh: Mesh; phase: number; base: number }[];
  /** Shared material — tick flashes bump emissive briefly. */
  mat: StandardMaterial;
  nextTickAt: number;
  tickUntil: number;
  tickIdx: number;
}

/** Hoarfrost lace crystals on outskirts fence rails / posts. */
export function createFenceFrostLace(scene: Scene): FenceFrostRefs {
  const mat = new StandardMaterial("fenceFrostMat", scene);
  mat.diffuseColor = Color3.FromHexString("#d8eaf6");
  mat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(0.22);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.6);
  mat.alpha = 0.78;
  mat.backFaceCulling = false;

  const lace: FenceFrostRefs["lace"] = [];

  for (let i = 0; i < 12; i++) {
    const side = i % 2;
    const px = -2 + side * 4;
    const pz = 46 + i * 2.5;

    // Cap of frost on post top
    const cap = MeshBuilder.CreateSphere(`fenceFrostCap_${i}`, { diameter: 0.35, segments: 6 }, scene);
    cap.scaling.set(1, 0.45, 1);
    cap.position.set(px, 1.25, pz);
    cap.material = mat;
    cap.isPickable = false;
    lace.push({ mesh: cap, phase: i * 0.7, base: 0.2 });

    if (i > 0) {
      const railZ = 46 + (i - 0.5) * 2.5;
      // Icicle drips under rail
      for (let d = 0; d < 3; d++) {
        const tip = MeshBuilder.CreateCylinder(`fenceFrostDrip_${i}_${d}`, {
          height: 0.18 + Math.random() * 0.22,
          diameterTop: 0.015,
          diameterBottom: 0.06,
          tessellation: 4,
        }, scene);
        tip.position.set(px + (d - 1) * 0.15, 0.72, railZ + (d - 1) * 0.35);
        tip.material = mat;
        tip.isPickable = false;
        lace.push({ mesh: tip, phase: i + d * 0.4, base: 0.16 });
      }
      // Frost lace patch on rail top
      const patch = MeshBuilder.CreateBox(`fenceFrostRail_${i}`, {
        width: 0.18, height: 0.06, depth: 1.6,
      }, scene);
      patch.position.set(px, 0.95, railZ);
      patch.material = mat;
      patch.visibility = 0.65;
      patch.isPickable = false;
      lace.push({ mesh: patch, phase: i * 1.1, base: 0.18 });
    }
  }

  return {
    lace,
    mat,
    nextTickAt: performance.now() + 2000 + Math.random() * 3000,
    tickUntil: 0,
    tickIdx: 0,
  };
}

/** True when standing along the outskirts fence corridor. */
export function nearFenceIce(playerX: number, playerZ: number): boolean {
  if (playerZ < 44 || playerZ > 76) return false;
  const dLeft = Math.abs(playerX + 2);
  const dRight = Math.abs(playerX - 2);
  return Math.min(dLeft, dRight) < 3.2;
}

export function updateFenceFrostLace(refs: FenceFrostRefs, t: number) {
  const now = performance.now();
  if (now >= refs.nextTickAt && refs.lace.length > 0) {
    refs.tickIdx = Math.floor(Math.random() * refs.lace.length);
    refs.tickUntil = now + 160 + Math.random() * 140;
    refs.nextTickAt = now + 1600 + Math.random() * 3800;
    // Brief visibility pop on one drip/cap so the tick reads spatially
    const piece = refs.lace[refs.tickIdx];
    if (piece) piece.mesh.visibility = 1;
  }
  if (now < refs.tickUntil) {
    const u = (refs.tickUntil - now) / 300;
    const flash = Math.sin(Math.min(1, Math.max(0, 1 - u)) * Math.PI) * 0.5;
    refs.mat.emissiveColor = Color3.FromHexString("#d0eefc").scale(0.28 + flash);
  } else {
    const shimmer = 0.2 + 0.06 * Math.sin(t * 0.0016);
    refs.mat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(shimmer);
    const piece = refs.lace[refs.tickIdx];
    if (piece && piece.mesh.visibility > 0.7) {
      piece.mesh.visibility = Math.max(0.65, piece.mesh.visibility - 0.02);
    }
  }
}
