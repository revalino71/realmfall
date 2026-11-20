import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Rope-and-ice climbing ladder on the glacier face. */
const LADDER = { x: -56, z: 76 };

export function glacierIceLadderProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LADDER.x, playerZ - LADDER.z);
}

export interface GlacierIceLadderRefs {
  root: TransformNode;
  rungs: Mesh[];
  nextCreakAt: number;
  creakingUntil: number;
}

/** Ice-rimed ladder that creaks when the wind loads the ropes. */
export function createGlacierIceLadder(scene: Scene): GlacierIceLadderRefs {
  const rope = new StandardMaterial("glacierLadderRopeMat", scene);
  rope.diffuseColor = Color3.FromHexString("#6a5840");
  rope.emissiveColor = Color3.FromHexString("#3a3020").scale(0.12);

  const ice = new StandardMaterial("glacierLadderIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.alpha = 0.85;

  const wood = new StandardMaterial("glacierLadderWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const root = new TransformNode("glacierIceLadderRoot", scene);
  root.position = new Vector3(LADDER.x, 0.2, LADDER.z);
  root.rotation.x = -0.25;
  root.rotation.y = 0.3;

  // Side ropes
  for (const ox of [-0.25, 0.25]) {
    const side = MeshBuilder.CreateCylinder(`glacierLadderSide_${ox}`, {
      height: 3.2, diameter: 0.05, tessellation: 5,
    }, scene);
    side.position.set(ox, 1.6, 0);
    side.parent = root;
    side.material = rope;
    side.isPickable = false;
  }

  const rungs: Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const rung = MeshBuilder.CreateCylinder(`glacierLadderRung_${i}`, {
      height: 0.55, diameter: 0.06, tessellation: 6,
    }, scene);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.35 + i * 0.42, 0);
    rung.parent = root;
    rung.material = i % 2 === 0 ? wood : ice;
    rung.isPickable = false;
    rungs.push(rung);
  }

  // Top anchors in ice
  for (const ox of [-0.25, 0.25]) {
    const peg = MeshBuilder.CreateCylinder(`glacierLadderPeg_${ox}`, {
      height: 0.25, diameter: 0.08, tessellation: 5,
    }, scene);
    peg.rotation.x = Math.PI / 2;
    peg.position.set(ox, 3.2, -0.1);
    peg.parent = root;
    peg.material = ice;
    peg.isPickable = false;
  }

  return {
    root,
    rungs,
    nextCreakAt: performance.now() + 3000 + Math.random() * 4000,
    creakingUntil: 0,
  };
}

/** Returns true when a nearby ladder creak just started (for SFX). */
export function updateGlacierIceLadder(
  refs: GlacierIceLadderRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceLadderProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakingUntil = now + 600;
    refs.nextCreakAt = now + 6500 + Math.random() * 11000;
    if (dist < 14) cue = true;
  }

  if (now < refs.creakingUntil) {
    const u = 1 - (refs.creakingUntil - now) / 600;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.06 * (1 - u);
    refs.rungs.forEach((r, i) => {
      r.rotation.x = Math.sin(u * Math.PI * 5 + i) * 0.08 * (1 - u);
    });
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0009) * 0.03;
    refs.rungs.forEach((r, i) => {
      r.rotation.x = Math.sin(t * 0.001 + i) * 0.02;
    });
  }

  return cue;
}
