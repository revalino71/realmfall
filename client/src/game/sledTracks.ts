import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

const SLED_SEGMENTS: { x: number; z: number; rotY: number; len: number }[] = [
  // North path toward Frostmere
  { x: -0.35, z: 48, rotY: 0, len: 7 },
  { x: -0.35, z: 56, rotY: 0.05, len: 6 },
  { x: 0.4, z: 62, rotY: 0.12, len: 5 },
  // Frostmere branch
  { x: 6, z: 56, rotY: 0.55, len: 6 },
  { x: 12, z: 60, rotY: 0.5, len: 5.5 },
  { x: 17, z: 63, rotY: 0.4, len: 4.5 },
  // West toward glacier ridge
  { x: -28, z: 52, rotY: -0.9, len: 7 },
  { x: -36, z: 58, rotY: -0.75, len: 6 },
  { x: -44, z: 64, rotY: -0.55, len: 5 },
  // Hub edge outbound
  { x: 1.2, z: 18, rotY: 0.08, len: 5 },
  { x: -1.1, z: 28, rotY: -0.04, len: 5.5 },
];

/** Distance to nearest sled-track centerline (for runner squeak SFX). */
export function sledTrackProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SLED_SEGMENTS) {
    const dx = playerX - s.x;
    const dz = playerZ - s.z;
    const alongX = Math.sin(s.rotY);
    const alongZ = Math.cos(s.rotY);
    const along = dx * alongX + dz * alongZ;
    const half = s.len * 0.5;
    const clamped = Math.max(-half, Math.min(half, along));
    const cx = s.x + alongX * clamped;
    const cz = s.z + alongZ * clamped;
    const d = Math.hypot(playerX - cx, playerZ - cz);
    if (d < best) best = d;
  }
  return best;
}

/** Static dual-runner sled tracks pressed into snow along travel paths. */
export function createSledTracks(scene: Scene) {
  const mat = new StandardMaterial("sledTrackMat", scene);
  mat.diffuseColor = Color3.FromHexString("#6a7888");
  mat.emissiveColor = Color3.FromHexString("#8a9aac").scale(0.12);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.08);
  mat.alpha = 0.72;

  const segments = SLED_SEGMENTS;

  const rails: Mesh[] = [];
  segments.forEach((s, i) => {
    const pair = new Vector3(Math.cos(s.rotY + Math.PI / 2), 0, -Math.sin(s.rotY + Math.PI / 2));
    for (let side = -1; side <= 1; side += 2) {
      const rail = MeshBuilder.CreateBox(`sledRail_${i}_${side}`, {
        width: 0.14,
        height: 0.04,
        depth: s.len,
      }, scene);
      const ox = pair.x * side * 0.38;
      const oz = pair.z * side * 0.38;
      rail.position = new Vector3(s.x + ox, 0.075, s.z + oz);
      rail.rotation.y = s.rotY;
      rail.material = mat;
      rail.isPickable = false;
      rails.push(rail);

      // Soft snow berm along the outer edge
      if (side === 1 || Math.random() > 0.4) {
        const berm = MeshBuilder.CreateBox(`sledBerm_${i}_${side}`, {
          width: 0.28,
          height: 0.07,
          depth: s.len * 0.7,
        }, scene);
        berm.position = new Vector3(
          s.x + pair.x * side * 0.62,
          0.055,
          s.z + pair.z * side * 0.62,
        );
        berm.rotation.y = s.rotY + (Math.random() - 0.5) * 0.08;
        berm.material = mat;
        berm.visibility = 0.45;
        berm.isPickable = false;
        rails.push(berm);
      }
    }
  });

  return rails;
}
