import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ice-block lantern on the frozen lake — flame flutters with a cold hiss. */
const LANTERN = { x: 68, z: 40 };

export function lakeIceLanternProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LANTERN.x, playerZ - LANTERN.z);
}

/** 0–1 for soft HUD glow near ice lantern. */
export function lakeIceLanternStrength(playerX: number, playerZ: number): number {
  const d = lakeIceLanternProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIceLanternRefs {
  root: TransformNode;
  flame: Mesh;
  nextHissAt: number;
  hissingUntil: number;
}

/** Translucent ice cage with warm flame — distinct from hub hanging lantern. */
export function createLakeIceLantern(scene: Scene): LakeIceLanternRefs {
  const ice = new StandardMaterial("lakeIceLanternIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a8d0e8");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.5);
  ice.alpha = 0.55;

  const wood = new StandardMaterial("lakeIceLanternWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const flameMat = new StandardMaterial("lakeIceLanternFlameMat", scene);
  flameMat.diffuseColor = Color3.FromHexString("#ffaa40");
  flameMat.emissiveColor = Color3.FromHexString("#ff8820").scale(0.7);
  flameMat.disableLighting = true;

  const root = new TransformNode("lakeIceLanternRoot", scene);
  root.position = new Vector3(LANTERN.x, 0.15, LANTERN.z);

  const base = MeshBuilder.CreateCylinder("lakeIceLanternBase", {
    height: 0.12, diameter: 0.35, tessellation: 8,
  }, scene);
  base.position.y = 0.06;
  base.parent = root;
  base.material = wood;
  base.isPickable = false;

  // Ice walls
  for (const [ox, oz] of [[0.14, 0], [-0.14, 0], [0, 0.14], [0, -0.14]] as const) {
    const wall = MeshBuilder.CreateBox(`lakeIceLanternWall_${ox}_${oz}`, {
      width: Math.abs(ox) > 0.01 ? 0.04 : 0.28,
      height: 0.45,
      depth: Math.abs(oz) > 0.01 ? 0.04 : 0.28,
    }, scene);
    wall.position.set(ox, 0.35, oz);
    wall.parent = root;
    wall.material = ice;
    wall.isPickable = false;
  }

  const lid = MeshBuilder.CreateBox("lakeIceLanternLid", {
    width: 0.32, height: 0.06, depth: 0.32,
  }, scene);
  lid.position.y = 0.6;
  lid.parent = root;
  lid.material = ice;
  lid.isPickable = false;

  const flame = MeshBuilder.CreateCylinder("lakeIceLanternFlame", {
    height: 0.18, diameterTop: 0.02, diameterBottom: 0.08, tessellation: 5,
  }, scene);
  flame.position.y = 0.32;
  flame.parent = root;
  flame.material = flameMat;
  flame.isPickable = false;

  return {
    root,
    flame,
    nextHissAt: performance.now() + 3000 + Math.random() * 4000,
    hissingUntil: 0,
  };
}

/** Returns true when a nearby cold flame hiss just started (for SFX). */
export function updateLakeIceLantern(
  refs: LakeIceLanternRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceLanternProximity(playerX, playerZ);
  const near = dist < 22;

  const mat = refs.flame.material as StandardMaterial;

  if (!near) {
    refs.flame.scaling.y = 1 + Math.sin(t * 0.004) * 0.1;
    if (mat) mat.emissiveColor = Color3.FromHexString("#ff8820").scale(0.55);
    return false;
  }

  if (now >= refs.nextHissAt) {
    refs.hissingUntil = now + 600;
    refs.nextHissAt = now + 7000 + Math.random() * 12000;
    if (dist < 12) cue = true;
  }

  if (now < refs.hissingUntil) {
    const u = 1 - (refs.hissingUntil - now) / 600;
    refs.flame.scaling.y = 1 + Math.sin(u * Math.PI * 8) * 0.45 * (1 - u);
    refs.flame.scaling.x = 1 + Math.sin(u * Math.PI * 6) * 0.2;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    if (mat) mat.emissiveColor = Color3.FromHexString("#a0e0ff").scale(0.4 + Math.sin(u * Math.PI) * 0.45);
  } else {
    refs.flame.scaling.y = 1 + Math.sin(t * 0.006) * 0.15;
    refs.flame.scaling.x = 1 + Math.sin(t * 0.008) * 0.08;
    refs.root.rotation.z = Math.sin(t * 0.0008) * 0.02;
    if (mat) mat.emissiveColor = Color3.FromHexString("#ff8820").scale(0.65 + Math.sin(t * 0.005) * 0.15);
  }

  return cue;
}
