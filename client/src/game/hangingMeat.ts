import {
  Scene, MeshBuilder, StandardMaterial, Color3, TransformNode,
} from "@babylonjs/core";

export interface HangingMeatRefs {
  hooks: { pivot: TransformNode; phase: number; amp: number }[];
}

/** Haunches / game hanging from hub poles and ruin beams. */
export function createHangingMeat(scene: Scene): HangingMeatRefs {
  const meatMat = new StandardMaterial("hangingMeatMat", scene);
  meatMat.diffuseColor = Color3.FromHexString("#6a3030");
  meatMat.emissiveColor = Color3.FromHexString("#4a2020").scale(0.15);
  meatMat.specularColor = Color3.FromHexString("#8a4040").scale(0.2);

  const frostMat = new StandardMaterial("hangingMeatFrostMat", scene);
  frostMat.diffuseColor = Color3.FromHexString("#8a6060");
  frostMat.emissiveColor = Color3.FromHexString("#c8d8e8").scale(0.08);
  frostMat.alpha = 0.85;

  const hookMat = new StandardMaterial("meatHookMat", scene);
  hookMat.diffuseColor = Color3.FromHexString("#4a4550");
  hookMat.emissiveColor = Color3.FromHexString("#6a7080").scale(0.1);

  const spots: { x: number; y: number; z: number; scale: number }[] = [
    { x: -3.2, y: 2.1, z: 6.6, scale: 1 },
    { x: -2.4, y: 2.0, z: 7.0, scale: 0.85 },
    { x: 20.5, y: 1.9, z: 60.2, scale: 1.1 },
    { x: 21.4, y: 1.75, z: 61.0, scale: 0.9 },
    { x: -5.8, y: 3.6, z: 4.2, scale: 0.75 }, // banner pole side
  ];

  const hooks: HangingMeatRefs["hooks"] = [];
  spots.forEach((s, i) => {
    const pivot = new TransformNode(`meatPivot_${i}`, scene);
    pivot.position.set(s.x, s.y, s.z);

    const hook = MeshBuilder.CreateTorus(`meatHook_${i}`, {
      diameter: 0.18 * s.scale,
      thickness: 0.035,
      tessellation: 10,
    }, scene);
    hook.parent = pivot;
    hook.rotation.x = Math.PI / 2;
    hook.material = hookMat;
    hook.isPickable = false;

    const haunch = MeshBuilder.CreateCapsule(`meatHaunch_${i}`, {
      height: 0.55 * s.scale,
      radius: 0.14 * s.scale,
    }, scene);
    haunch.parent = pivot;
    haunch.position.y = -0.4 * s.scale;
    haunch.rotation.z = 0.25;
    haunch.material = i % 2 === 0 ? meatMat : frostMat;
    haunch.isPickable = false;

    // Small bone tip
    const bone = MeshBuilder.CreateCylinder(`meatBone_${i}`, {
      height: 0.18 * s.scale,
      diameter: 0.04,
      tessellation: 5,
    }, scene);
    bone.parent = pivot;
    bone.position.y = -0.12 * s.scale;
    bone.material = hookMat;
    bone.isPickable = false;

    hooks.push({
      pivot,
      phase: Math.random() * Math.PI * 2,
      amp: 0.05 + Math.random() * 0.04,
    });
  });

  return { hooks };
}

export function updateHangingMeat(refs: HangingMeatRefs, t: number, gust = 1) {
  for (const h of refs.hooks) {
    h.pivot.rotation.z = Math.sin(t * 0.0012 + h.phase) * h.amp * gust;
    h.pivot.rotation.x = Math.cos(t * 0.0009 + h.phase * 1.4) * h.amp * 0.55 * gust;
  }
}
