import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, Mesh,
} from "@babylonjs/core";

export interface FrostRimeRefs {
  crusts: { mesh: Mesh; baseEmissive: number; phase: number }[];
}

/** Frost crust / rime on doorframes and ruin openings. */
export function createFrostRime(scene: Scene): FrostRimeRefs {
  const mat = new StandardMaterial("frostRimeMat", scene);
  mat.diffuseColor = Color3.FromHexString("#d8e8f4");
  mat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(0.2);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.55);
  mat.alpha = 0.72;
  mat.backFaceCulling = false;

  // Doorframe openings: [cx, cy, cz, rotY, w, h]
  const frames: [number, number, number, number, number, number][] = [
    // Frostmere ruin doorway in wallA
    [19.2, 1.15, 59.6, 0.35, 1.1, 1.9],
    // Ruin side opening
    [22.6, 0.95, 61.8, -0.2, 0.9, 1.6],
    // Hub shed-ish crate lean (small iced panel)
    [-3.2, 0.85, 6.2, 0.1, 0.7, 1.1],
    // Watchtower approach door stub
    [-25.5, 1.3, 67.5, 0.15, 1.0, 1.7],
    // Arch threshold ice lip
    [0, 0.35, 42.4, 0, 2.4, 0.25],
  ];

  const crusts: FrostRimeRefs["crusts"] = [];
  frames.forEach((f, i) => {
    const [cx, cy, cz, rotY, w, h] = f;
    // Left jamb
    const left = MeshBuilder.CreateBox(`rimeJambL_${i}`, { width: 0.08, height: h, depth: 0.12 }, scene);
    left.position = new Vector3(cx - Math.cos(rotY) * (w * 0.5), cy, cz + Math.sin(rotY) * (w * 0.5));
    left.rotation.y = rotY;
    left.material = mat;
    left.isPickable = false;
    crusts.push({ mesh: left, baseEmissive: 0.18, phase: i * 1.1 });

    // Right jamb
    const right = MeshBuilder.CreateBox(`rimeJambR_${i}`, { width: 0.08, height: h, depth: 0.12 }, scene);
    right.position = new Vector3(cx + Math.cos(rotY) * (w * 0.5), cy, cz - Math.sin(rotY) * (w * 0.5));
    right.rotation.y = rotY;
    right.material = mat;
    right.isPickable = false;
    crusts.push({ mesh: right, baseEmissive: 0.18, phase: i * 1.1 + 0.5 });

    // Lintels / threshold ice
    const lintel = MeshBuilder.CreateBox(`rimeLintel_${i}`, { width: w + 0.16, height: 0.1, depth: 0.14 }, scene);
    lintel.position = new Vector3(cx, cy + h * 0.5, cz);
    lintel.rotation.y = rotY;
    lintel.material = mat;
    lintel.isPickable = false;
    crusts.push({ mesh: lintel, baseEmissive: 0.22, phase: i * 0.7 });

    // Frost lace patches on the frame
    for (let p = 0; p < 3; p++) {
      const patch = MeshBuilder.CreateDisc(`rimePatch_${i}_${p}`, { radius: 0.12 + Math.random() * 0.1, tessellation: 8 }, scene);
      const side = p % 2 === 0 ? -1 : 1;
      patch.position = new Vector3(
        cx + Math.cos(rotY) * side * (w * 0.48),
        cy - h * 0.2 + p * 0.35,
        cz - Math.sin(rotY) * side * (w * 0.48),
      );
      patch.rotation.y = rotY + Math.PI / 2;
      patch.material = mat;
      patch.visibility = 0.55;
      patch.isPickable = false;
      crusts.push({ mesh: patch, baseEmissive: 0.15, phase: i + p });
    }
  });

  return { crusts };
}

export function updateFrostRime(refs: FrostRimeRefs, t: number) {
  for (const c of refs.crusts) {
    const mat = c.mesh.material as StandardMaterial;
    if (!mat) continue;
    const shimmer = c.baseEmissive + 0.08 * Math.sin(t * 0.0018 + c.phase);
    mat.emissiveColor = Color3.FromHexString("#a8d0e8").scale(shimmer);
  }
}
