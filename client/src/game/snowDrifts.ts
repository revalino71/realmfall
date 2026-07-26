import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

export const SNOW_DRIFT_SPOTS: { x: number; z: number; rotY: number; sx: number; sy: number; sz: number }[] = [
  // Hub north path banks
  { x: -2.4, z: 22, rotY: 0.1, sx: 2.2, sy: 0.55, sz: 1.4 },
  { x: 2.6, z: 30, rotY: -0.08, sx: 2.4, sy: 0.6, sz: 1.5 },
  { x: -2.8, z: 42, rotY: 0.05, sx: 2.6, sy: 0.7, sz: 1.6 },
  { x: 2.4, z: 50, rotY: 0.12, sx: 2.0, sy: 0.5, sz: 1.3 },
  // Frostmere branch
  { x: 5, z: 54, rotY: 0.55, sx: 2.1, sy: 0.55, sz: 1.2 },
  { x: 11, z: 58, rotY: 0.5, sx: 2.3, sy: 0.65, sz: 1.4 },
  { x: 18, z: 62, rotY: 0.35, sx: 2.5, sy: 0.75, sz: 1.5 },
  { x: 23, z: 66, rotY: 0.2, sx: 1.8, sy: 0.5, sz: 1.2 },
  // South path toward rift
  { x: -2.5, z: -18, rotY: 0.05, sx: 2.0, sy: 0.5, sz: 1.3 },
  { x: 2.7, z: -28, rotY: -0.1, sx: 2.2, sy: 0.55, sz: 1.4 },
  { x: -2.2, z: -36, rotY: 0.08, sx: 1.9, sy: 0.45, sz: 1.2 },
  // Glacier approach
  { x: -30, z: 54, rotY: -0.85, sx: 2.8, sy: 0.8, sz: 1.6 },
  { x: -40, z: 60, rotY: -0.7, sx: 2.5, sy: 0.7, sz: 1.5 },
  { x: -50, z: 66, rotY: -0.5, sx: 3.0, sy: 0.9, sz: 1.8 },
  // Hub rim wind piles
  { x: -8, z: 8, rotY: 0.4, sx: 1.6, sy: 0.4, sz: 1.1 },
  { x: 9, z: 6, rotY: -0.5, sx: 1.7, sy: 0.42, sz: 1.15 },
];

/** Distance to nearest banked snowpack. */
export function snowDriftProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SNOW_DRIFT_SPOTS) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

/** Soft snow berms banked along travel paths and ruin edges. */
export function createSnowDrifts(scene: Scene, snowMat?: StandardMaterial) {
  const mat = snowMat?.clone("snowDriftMat") ?? new StandardMaterial("snowDriftMat", scene);
  mat.diffuseColor = Color3.FromHexString("#e8f0f6");
  mat.emissiveColor = Color3.FromHexString("#c8d8e8").scale(0.08);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.12);

  const spots = SNOW_DRIFT_SPOTS;

  const drifts: Mesh[] = [];
  spots.forEach((s, i) => {
    const drift = MeshBuilder.CreateSphere(`snowDrift_${i}`, { diameter: 1, segments: 8 }, scene);
    drift.scaling.set(s.sx, s.sy, s.sz);
    drift.position = new Vector3(s.x, s.sy * 0.35, s.z);
    drift.rotation.y = s.rotY;
    drift.material = mat;
    drift.isPickable = false;
    drifts.push(drift);

    // Smaller satellite berm
    if (i % 2 === 0) {
      const tip = MeshBuilder.CreateSphere(`snowDriftTip_${i}`, { diameter: 1, segments: 6 }, scene);
      tip.scaling.set(s.sx * 0.45, s.sy * 0.55, s.sz * 0.55);
      tip.position = new Vector3(
        s.x + Math.cos(s.rotY) * 1.1,
        s.sy * 0.22,
        s.z + Math.sin(s.rotY) * 1.1,
      );
      tip.rotation.y = s.rotY + 0.3;
      tip.material = mat;
      tip.isPickable = false;
      drifts.push(tip);
    }
  });

  return drifts;
}
