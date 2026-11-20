import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Short pier over thin ice — planks creak when the ice shifts. */
const PIER = { x: 46, z: 44 };

export function lakeIcePierProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PIER.x, playerZ - PIER.z);
}

/** 0–1 for soft HUD flash near pier creak. */
export function lakeIcePierStrength(playerX: number, playerZ: number): number {
  const d = lakeIcePierProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIcePierRefs {
  root: TransformNode;
  planks: Mesh[];
  nextCreakAt: number;
  creakingUntil: number;
}

/** Timber pier with posts sunk in ice — boards flex on creak. */
export function createLakeIcePier(scene: Scene): LakeIcePierRefs {
  const wood = new StandardMaterial("lakePierWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.12);

  const ice = new StandardMaterial("lakePierIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.7;

  const root = new TransformNode("lakeIcePierRoot", scene);
  root.position = new Vector3(PIER.x, 0.08, PIER.z);
  root.rotation.y = -0.5;

  // Posts
  for (const [ox, oz] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 1.2], [0.4, 1.2], [-0.4, 2.4], [0.4, 2.4]] as const) {
    const post = MeshBuilder.CreateCylinder(`lakePierPost_${ox}_${oz}`, {
      height: 0.7, diameter: 0.1, tessellation: 6,
    }, scene);
    post.position.set(ox, 0.2, oz);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;

    const collar = MeshBuilder.CreateCylinder(`lakePierCollar_${ox}_${oz}`, {
      height: 0.08, diameter: 0.25, tessellation: 8,
    }, scene);
    collar.position.set(ox, 0.02, oz);
    collar.parent = root;
    collar.material = ice;
    collar.isPickable = false;
  }

  const planks: Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const plank = MeshBuilder.CreateBox(`lakePierPlank_${i}`, {
      width: 1.0, height: 0.06, depth: 0.35,
    }, scene);
    plank.position.set(0, 0.55, i * 0.45);
    plank.parent = root;
    plank.material = wood;
    plank.isPickable = false;
    planks.push(plank);
  }

  // Rail posts + rope
  for (const ox of [-0.5, 0.5]) {
    for (const oz of [0.2, 1.4, 2.5]) {
      const rail = MeshBuilder.CreateCylinder(`lakePierRail_${ox}_${oz}`, {
        height: 0.45, diameter: 0.05, tessellation: 5,
      }, scene);
      rail.position.set(ox, 0.75, oz);
      rail.parent = root;
      rail.material = wood;
      rail.isPickable = false;
    }
  }

  return {
    root,
    planks,
    nextCreakAt: performance.now() + 3500 + Math.random() * 4500,
    creakingUntil: 0,
  };
}

/** Returns true when a nearby pier creak just started (for SFX). */
export function updateLakeIcePier(
  refs: LakeIcePierRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIcePierProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.planks.forEach((p, i) => {
      p.position.y = 0.55 + Math.sin(t * 0.0004 + i) * 0.005;
    });
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakingUntil = now + 650;
    refs.nextCreakAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.creakingUntil) {
    const u = 1 - (refs.creakingUntil - now) / 650;
    refs.planks.forEach((p, i) => {
      p.position.y = 0.55 + Math.sin(u * Math.PI * 4 + i * 0.8) * 0.04 * (1 - u);
      p.rotation.z = Math.sin(u * Math.PI * 3 + i) * 0.03 * (1 - u);
    });
    refs.root.rotation.z = Math.sin(u * Math.PI * 2) * 0.025 * (1 - u);
  } else {
    refs.planks.forEach((p, i) => {
      p.position.y = 0.55 + Math.sin(t * 0.0009 + i) * 0.01;
      p.rotation.z = 0;
    });
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.01;
  }

  return cue;
}
