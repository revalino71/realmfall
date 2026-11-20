import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Herb drying rack by the smokehouse — bundles rustle when the breeze hits. */
const RACK = { x: 2.2, z: 3.6 };

export function hubHerbRackProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - RACK.x, playerZ - RACK.z);
}

/** 0–1 for soft HUD green wash near herb rack. */
export function hubHerbRackStrength(playerX: number, playerZ: number): number {
  const d = hubHerbRackProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubHerbRackRefs {
  root: TransformNode;
  bundles: Mesh[];
  nextRustleAt: number;
  rustlingUntil: number;
}

/** Timber A-frame with hanging herb bundles — distinct from spice rack. */
export function createHubHerbRack(scene: Scene): HubHerbRackRefs {
  const wood = new StandardMaterial("hubHerbWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const herb = new StandardMaterial("hubHerbLeafMat", scene);
  herb.diffuseColor = Color3.FromHexString("#3a6840");
  herb.emissiveColor = Color3.FromHexString("#204828").scale(0.18);

  const dried = new StandardMaterial("hubHerbDriedMat", scene);
  dried.diffuseColor = Color3.FromHexString("#6a8048");
  dried.emissiveColor = Color3.FromHexString("#405028").scale(0.14);

  const stringMat = new StandardMaterial("hubHerbStringMat", scene);
  stringMat.diffuseColor = Color3.FromHexString("#c0b090");
  stringMat.emissiveColor = Color3.FromHexString("#806040").scale(0.1);

  const root = new TransformNode("hubHerbRackRoot", scene);
  root.position = new Vector3(RACK.x, 0, RACK.z);
  root.rotation.y = -0.35;

  // A-frame posts
  for (const [ox, rotZ] of [[-0.45, 0.25], [0.45, -0.25]] as const) {
    const post = MeshBuilder.CreateBox(`hubHerbPost_${ox}`, {
      width: 0.08, height: 1.6, depth: 0.08,
    }, scene);
    post.position.set(ox, 0.8, 0);
    post.rotation.z = rotZ;
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  // Cross bars
  for (const y of [1.15, 0.85, 0.55]) {
    const bar = MeshBuilder.CreateCylinder(`hubHerbBar_${y}`, {
      height: 1.0, diameter: 0.05, tessellation: 6,
    }, scene);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = y;
    bar.parent = root;
    bar.material = wood;
    bar.isPickable = false;
  }

  const bundles: Mesh[] = [];
  const mats = [herb, dried, herb, dried, herb, dried];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = -0.3 + col * 0.3;
    const by = 1.05 - row * 0.3;

    const twine = MeshBuilder.CreateCylinder(`hubHerbTwine_${i}`, {
      height: 0.12, diameter: 0.02, tessellation: 4,
    }, scene);
    twine.position.set(bx, by + 0.08, 0);
    twine.parent = root;
    twine.material = stringMat;
    twine.isPickable = false;

    const bundle = MeshBuilder.CreateCylinder(`hubHerbBundle_${i}`, {
      height: 0.35, diameterTop: 0.06, diameterBottom: 0.14, tessellation: 7,
    }, scene);
    bundle.position.set(bx, by - 0.12, 0);
    bundle.parent = root;
    bundle.material = mats[i];
    bundle.isPickable = false;
    bundles.push(bundle);
  }

  return {
    root,
    bundles,
    nextRustleAt: performance.now() + 3000 + Math.random() * 4000,
    rustlingUntil: 0,
  };
}

/** Returns true when a nearby herb rustle just started (for SFX). */
export function updateHubHerbRack(
  refs: HubHerbRackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubHerbRackProximity(playerX, playerZ);
  const near = dist < 18;

  if (!near) {
    refs.bundles.forEach((b, i) => {
      b.rotation.z = Math.sin(t * 0.0005 + i) * 0.03;
    });
    return false;
  }

  if (now >= refs.nextRustleAt) {
    refs.rustlingUntil = now + 800;
    refs.nextRustleAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.rustlingUntil) {
    const u = 1 - (refs.rustlingUntil - now) / 800;
    refs.bundles.forEach((b, i) => {
      b.rotation.z = Math.sin(u * Math.PI * 6 + i * 1.2) * 0.18 * (1 - u);
      b.rotation.x = Math.sin(u * Math.PI * 4 + i) * 0.08 * (1 - u);
      b.position.y = (i < 3 ? 0.93 : 0.63) - 0.12 + Math.sin(u * Math.PI * 3 + i) * 0.02 * (1 - u);
    });
  } else {
    refs.bundles.forEach((b, i) => {
      b.rotation.z = Math.sin(t * 0.0012 + i) * 0.05;
      b.rotation.x = Math.sin(t * 0.0008 + i * 0.5) * 0.02;
      b.position.y = (i < 3 ? 0.93 : 0.63) - 0.12;
    });
  }

  return cue;
}
