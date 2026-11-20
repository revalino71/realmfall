import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Stacked grain sacks by the cart — settle with a soft thump of grain. */
const SACK = { x: 6.8, z: 7.0 };

export function hubGrainSackProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SACK.x, playerZ - SACK.z);
}

export interface HubGrainSackRefs {
  root: TransformNode;
  top: TransformNode;
  nextSettleAt: number;
  settlingUntil: number;
}

/** Burlap sacks that occasionally settle / tip with a grain rush. */
export function createHubGrainSack(scene: Scene): HubGrainSackRefs {
  const burlap = new StandardMaterial("hubGrainSackMat", scene);
  burlap.diffuseColor = Color3.FromHexString("#8a7048");
  burlap.emissiveColor = Color3.FromHexString("#4a3820").scale(0.12);

  const twine = new StandardMaterial("hubGrainSackTwineMat", scene);
  twine.diffuseColor = Color3.FromHexString("#5a4028");
  twine.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const grain = new StandardMaterial("hubGrainSackGrainMat", scene);
  grain.diffuseColor = Color3.FromHexString("#c8a860");
  grain.emissiveColor = Color3.FromHexString("#806030").scale(0.1);

  const root = new TransformNode("hubGrainSackRoot", scene);
  root.position = new Vector3(SACK.x, 0, SACK.z);
  root.rotation.y = 0.4;

  // Base sack
  const base = MeshBuilder.CreateSphere("hubGrainSackBase", {
    diameter: 0.55, segments: 7,
  }, scene);
  base.scaling.set(1.1, 0.75, 0.9);
  base.position.y = 0.28;
  base.parent = root;
  base.material = burlap;
  base.isPickable = false;

  const top = new TransformNode("hubGrainSackTopPivot", scene);
  top.parent = root;
  top.position.set(0.05, 0.55, 0.02);

  const topSack = MeshBuilder.CreateSphere("hubGrainSackTop", {
    diameter: 0.48, segments: 7,
  }, scene);
  topSack.scaling.set(1.05, 0.7, 0.85);
  topSack.parent = top;
  topSack.material = burlap;
  topSack.isPickable = false;

  for (const [ox, oy, oz] of [[0, 0.35, 0], [0.05, 0.62, 0.02]] as const) {
    const tie = MeshBuilder.CreateTorus(`hubGrainSackTie_${oy}`, {
      diameter: 0.22, thickness: 0.025, tessellation: 8,
    }, scene);
    tie.position.set(ox, oy, oz);
    tie.rotation.x = Math.PI / 2;
    tie.parent = root;
    tie.material = twine;
    tie.isPickable = false;
  }

  // Spill of grain
  const spill = MeshBuilder.CreateCylinder("hubGrainSackSpill", {
    height: 0.03, diameter: 0.35, tessellation: 8,
  }, scene);
  spill.position.set(0.2, 0.02, -0.15);
  spill.parent = root;
  spill.material = grain;
  spill.isPickable = false;

  return {
    root,
    top,
    nextSettleAt: performance.now() + 3200 + Math.random() * 4500,
    settlingUntil: 0,
  };
}

/** Returns true when a nearby sack settle just started (for SFX). */
export function updateHubGrainSack(
  refs: HubGrainSackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubGrainSackProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.top.rotation.z = Math.sin(t * 0.0004) * 0.02;
    return false;
  }

  if (now >= refs.nextSettleAt) {
    refs.settlingUntil = now + 600;
    refs.nextSettleAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.settlingUntil) {
    const u = 1 - (refs.settlingUntil - now) / 600;
    refs.top.rotation.z = Math.sin(u * Math.PI) * 0.22 * (1 - u * 0.3);
    refs.top.rotation.x = Math.sin(u * Math.PI * 2) * 0.08 * (1 - u);
    refs.root.position.y = Math.sin(u * Math.PI) * 0.03;
  } else {
    refs.top.rotation.z = Math.sin(t * 0.0007) * 0.03;
    refs.top.rotation.x = 0;
    refs.root.position.y = 0;
  }

  return cue;
}
