import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Thin ice plate on the frozen lake that groans and cracks. */
const PLATE = { x: 70, z: 45 };

export function lakeIceCrackPlateProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PLATE.x, playerZ - PLATE.z);
}

/** 0–1 for soft HUD flash near cracking plate. */
export function lakeIceCrackPlateStrength(playerX: number, playerZ: number): number {
  const d = lakeIceCrackPlateProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIceCrackPlateRefs {
  root: TransformNode;
  plate: Mesh;
  seams: Mesh[];
  nextCrackAt: number;
  crackingUntil: number;
}

/** Fractured ice sheet with glowing seams that pulse on crack. */
export function createLakeIceCrackPlate(scene: Scene): LakeIceCrackPlateRefs {
  const ice = new StandardMaterial("lakeCrackPlateMat", scene);
  ice.diffuseColor = Color3.FromHexString("#b0d0e8");
  ice.emissiveColor = Color3.FromHexString("#70a0c0").scale(0.18);
  ice.specularColor = Color3.FromHexString("#e8f4ff").scale(0.5);
  ice.alpha = 0.75;

  const seamMat = new StandardMaterial("lakeCrackSeamMat", scene);
  seamMat.diffuseColor = Color3.FromHexString("#80c0e0");
  seamMat.emissiveColor = Color3.FromHexString("#40a0d0").scale(0.25);
  seamMat.alpha = 0.6;

  const root = new TransformNode("lakeIceCrackPlateRoot", scene);
  root.position = new Vector3(PLATE.x, 0.06, PLATE.z);

  const plate = MeshBuilder.CreateDisc("lakeCrackPlate", {
    radius: 1.8, tessellation: 8,
  }, scene);
  plate.rotation.x = Math.PI / 2;
  plate.parent = root;
  plate.material = ice;
  plate.isPickable = false;

  const seams: Mesh[] = [];
  const angles = [0.2, 1.1, 2.0, 2.8, 4.0];
  angles.forEach((a, i) => {
    const seam = MeshBuilder.CreateBox(`lakeCrackSeam_${i}`, {
      width: 0.04, height: 0.02, depth: 1.4 + (i % 2) * 0.4,
    }, scene);
    seam.rotation.y = a;
    seam.position.y = 0.02;
    seam.parent = root;
    seam.material = seamMat;
    seam.isPickable = false;
    seams.push(seam);
  });

  return {
    root,
    plate,
    seams,
    nextCrackAt: performance.now() + 3000 + Math.random() * 4000,
    crackingUntil: 0,
  };
}

/** Returns true when a nearby crack just started (for SFX). */
export function updateLakeIceCrackPlate(
  refs: LakeIceCrackPlateRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceCrackPlateProximity(playerX, playerZ);
  const near = dist < 24;
  const plateMat = refs.plate.material as StandardMaterial;

  if (!near) {
    if (plateMat) plateMat.emissiveColor = Color3.FromHexString("#70a0c0").scale(0.14);
    return false;
  }

  if (now >= refs.nextCrackAt) {
    refs.crackingUntil = now + 500;
    refs.nextCrackAt = now + 7000 + Math.random() * 12000;
    if (dist < 13) cue = true;
  }

  if (now < refs.crackingUntil) {
    const u = 1 - (refs.crackingUntil - now) / 500;
    const shake = Math.sin(u * Math.PI * 10) * 0.015 * (1 - u);
    refs.root.position.y = 0.06 + shake;
    refs.seams.forEach((s, i) => {
      const mat = s.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#80e0ff").scale(0.25 + Math.sin(u * Math.PI + i) * 0.4);
      s.scaling.y = 1 + Math.sin(u * Math.PI) * 0.5;
    });
    if (plateMat) plateMat.emissiveColor = Color3.FromHexString("#a0d0f0").scale(0.2 + Math.sin(u * Math.PI) * 0.3);
  } else {
    refs.root.position.y = 0.06;
    const idle = 0.16 + 0.06 * Math.sin(t * 0.0015);
    if (plateMat) plateMat.emissiveColor = Color3.FromHexString("#70a0c0").scale(idle);
    refs.seams.forEach((s, i) => {
      const mat = s.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#40a0d0").scale(0.2 + 0.05 * Math.sin(t * 0.002 + i));
      s.scaling.y = 1;
    });
  }

  return cue;
}
