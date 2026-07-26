import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

/** Static staggered hoof / pack-beast tracks along travel paths. */
export function createPackTracks(scene: Scene) {
  const mat = new StandardMaterial("packTrackMat", scene);
  mat.diffuseColor = Color3.FromHexString("#5a6878");
  mat.emissiveColor = Color3.FromHexString("#7a8a9a").scale(0.1);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.05);
  mat.alpha = 0.65;

  // Path polylines — each step along heading
  const trails: { x: number; z: number; rotY: number; steps: number; stride: number }[] = [
    { x: 1.6, z: 20, rotY: 0.05, steps: 10, stride: 1.15 },
    { x: -1.8, z: 32, rotY: -0.02, steps: 8, stride: 1.2 },
    { x: 0.8, z: 48, rotY: 0.08, steps: 9, stride: 1.1 },
    { x: 7, z: 55, rotY: 0.55, steps: 8, stride: 1.15 },
    { x: 14, z: 60, rotY: 0.45, steps: 7, stride: 1.1 },
    { x: -30, z: 54, rotY: -0.85, steps: 9, stride: 1.25 },
    { x: -38, z: 60, rotY: -0.7, steps: 7, stride: 1.2 },
    { x: 2.2, z: -16, rotY: 3.05, steps: 8, stride: 1.15 },
  ];

  const prints: Mesh[] = [];
  trails.forEach((trail, ti) => {
    const fwdX = Math.sin(trail.rotY);
    const fwdZ = Math.cos(trail.rotY);
    const sideX = Math.cos(trail.rotY);
    const sideZ = -Math.sin(trail.rotY);

    for (let s = 0; s < trail.steps; s++) {
      const foot = s % 2 === 0 ? -1 : 1;
      const px = trail.x + fwdX * s * trail.stride + sideX * foot * 0.22;
      const pz = trail.z + fwdZ * s * trail.stride + sideZ * foot * 0.22;

      // Two-toe hoof oval
      const print = MeshBuilder.CreateDisc(`packPrint_${ti}_${s}`, {
        radius: 0.13,
        tessellation: 8,
      }, scene);
      print.rotation.x = Math.PI / 2;
      print.rotation.y = trail.rotY + foot * 0.08;
      print.scaling.set(0.7, 1, 1.15);
      print.position = new Vector3(px, 0.045, pz);
      print.material = mat;
      print.visibility = 0.55 + Math.random() * 0.25;
      print.isPickable = false;
      prints.push(print);

      // Cleat split mark
      if (s % 3 !== 1) {
        const cleat = MeshBuilder.CreateBox(`packCleat_${ti}_${s}`, {
          width: 0.04, height: 0.02, depth: 0.16,
        }, scene);
        cleat.position = new Vector3(px, 0.05, pz);
        cleat.rotation.y = trail.rotY;
        cleat.material = mat;
        cleat.visibility = 0.4;
        cleat.isPickable = false;
        prints.push(cleat);
      }
    }
  });

  return prints;
}
