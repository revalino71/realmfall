import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

/** Soft snow blankets on ruin roofs, arch lintels, and shed tops. */
export function createRooftopSnow(scene: Scene, snowMat?: StandardMaterial) {
  const mat = snowMat?.clone("rooftopSnowMat") ?? new StandardMaterial("rooftopSnowMat", scene);
  mat.diffuseColor = Color3.FromHexString("#eef4f8");
  mat.emissiveColor = Color3.FromHexString("#c8d8e8").scale(0.1);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.18);

  const blankets: { x: number; y: number; z: number; rotY: number; rotX: number; rotZ: number; sx: number; sy: number; sz: number }[] = [
    // Frostmere ruin roof slab
    { x: 21, y: 0.85, z: 63, rotY: 0.4, rotX: 0.15, rotZ: 0.25, sx: 3.6, sy: 0.28, sz: 2.5 },
    // North arch lintel
    { x: 0, y: 5.45, z: 42, rotY: 0, rotX: 0, rotZ: 0, sx: 6.2, sy: 0.35, sz: 1.0 },
    // Arch pillar caps
    { x: -3, y: 5.15, z: 42, rotY: 0, rotX: 0, rotZ: 0, sx: 1.0, sy: 0.25, sz: 1.0 },
    { x: 3, y: 5.15, z: 42, rotY: 0, rotX: 0, rotZ: 0, sx: 1.0, sy: 0.25, sz: 1.0 },
    // Ruin wall top edge
    { x: 20, y: 2.35, z: 60, rotY: 0.35, rotX: 0, rotZ: 0, sx: 4.0, sy: 0.22, sz: 0.7 },
    // Tower stub
    { x: -26, y: 2.95, z: 68, rotY: 0, rotX: 0, rotZ: 0, sx: 2.0, sy: 0.3, sz: 2.0 },
    // Hub crate stack "roof"
    { x: -2.2, y: 0.85, z: 6.4, rotY: 0.2, rotX: 0, rotZ: 0, sx: 1.6, sy: 0.18, sz: 1.2 },
    // Rift warn sign top already has cap; add lean-to near south path
    { x: 4.8, y: 3.2, z: -28, rotY: -0.25, rotX: 0, rotZ: 0, sx: 2.0, sy: 0.2, sz: 0.4 },
  ];

  const meshes: Mesh[] = [];
  blankets.forEach((b, i) => {
    const snow = MeshBuilder.CreateSphere(`rooftopSnow_${i}`, { diameter: 1, segments: 8 }, scene);
    snow.scaling.set(b.sx, b.sy, b.sz);
    snow.position = new Vector3(b.x, b.y, b.z);
    snow.rotation.set(b.rotX, b.rotY, b.rotZ);
    snow.material = mat;
    snow.isPickable = false;
    meshes.push(snow);

    // Overhang drip tip
    if (i % 2 === 0) {
      const drip = MeshBuilder.CreateCylinder(`rooftopDrip_${i}`, {
        height: 0.3 + Math.random() * 0.25,
        diameterTop: 0.02,
        diameterBottom: 0.09,
        tessellation: 5,
      }, scene);
      drip.position = new Vector3(b.x + b.sx * 0.25, b.y - 0.25, b.z);
      drip.material = mat;
      drip.isPickable = false;
      meshes.push(drip);
    }
  });

  return meshes;
}
