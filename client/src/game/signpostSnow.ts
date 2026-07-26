import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

/** Soft snow caps perched on signboards and post tops. */
export function createSignpostSnowCaps(scene: Scene, snowMat?: StandardMaterial) {
  const mat = snowMat?.clone("signSnowCapMat") ?? new StandardMaterial("signSnowCapMat", scene);
  mat.diffuseColor = Color3.FromHexString("#eef4f8");
  mat.emissiveColor = Color3.FromHexString("#c8d8e8").scale(0.1);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.2);

  // [x, y, z, rotY, sx, sy, sz]
  const caps: [number, number, number, number, number, number, number][] = [
    // Frostmere branch sign top
    [3.5, 2.95, 52, -0.4, 1.7, 0.22, 0.35],
    // Frostmere post crown
    [3.2, 2.45, 51.8, 0, 0.28, 0.18, 0.28],
    // Rift warn sign
    [5.0, 3.2, -28, -0.25, 2.0, 0.2, 0.35],
    // Rift post
    [4.7, 2.7, -28.2, 0, 0.3, 0.16, 0.3],
    // Ruin sign
    [14.4, 2.15, 58.2, 0.3, 1.3, 0.18, 0.28],
    // Ruin post
    [14.0, 2.5, 58.0, 0.25, 0.28, 0.15, 0.28],
  ];

  const meshes: Mesh[] = [];
  caps.forEach((c, i) => {
    const [x, y, z, rotY, sx, sy, sz] = c;
    const cap = MeshBuilder.CreateSphere(`signSnowCap_${i}`, { diameter: 1, segments: 7 }, scene);
    cap.scaling.set(sx, sy, sz);
    cap.position = new Vector3(x, y, z);
    cap.rotation.y = rotY;
    cap.material = mat;
    cap.isPickable = false;
    meshes.push(cap);

    // Drip icicle under the board edge
    if (i % 2 === 0) {
      const drip = MeshBuilder.CreateCylinder(`signSnowDrip_${i}`, {
        height: 0.25 + Math.random() * 0.2,
        diameterTop: 0.02,
        diameterBottom: 0.08,
        tessellation: 5,
      }, scene);
      drip.position = new Vector3(x + 0.4, y - 0.35, z);
      drip.rotation.y = rotY;
      drip.material = mat;
      drip.isPickable = false;
      meshes.push(drip);
    }
  });

  return meshes;
}
