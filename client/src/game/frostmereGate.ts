import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Frostmere approach — ruined timber gate on the east path. */
const GATE = { x: 8.5, z: 50.5 };

export function frostmereGateProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - GATE.x, playerZ - GATE.z);
}

export interface FrostmereGateRefs {
  hinge: TransformNode;
  door: Mesh;
  nextSwingAt: number;
  swingUntil: number;
  restAngle: number;
}

/** Half-open frostmere gate — hinges groan when the wind catches the door. */
export function createFrostmereGate(scene: Scene): FrostmereGateRefs {
  const wood = new StandardMaterial("frostmereGateWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3828");
  wood.emissiveColor = Color3.FromHexString("#2a2018").scale(0.12);
  wood.specularColor = Color3.FromHexString("#6a5038").scale(0.18);

  const iron = new StandardMaterial("frostmereGateIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#3a3a42");
  iron.emissiveColor = Color3.FromHexString("#1a1a22").scale(0.1);
  iron.specularColor = Color3.FromHexString("#8890a0").scale(0.4);

  const post = MeshBuilder.CreateBox("frostmereGatePost", {
    width: 0.22, height: 2.4, depth: 0.22,
  }, scene);
  post.position = new Vector3(GATE.x - 0.05, 1.2, GATE.z);
  post.material = wood;
  post.isPickable = false;

  const hinge = new TransformNode("frostmereGateHinge", scene);
  hinge.position = new Vector3(GATE.x, 0.15, GATE.z);
  hinge.rotation.y = -0.55;

  const door = MeshBuilder.CreateBox("frostmereGateDoor", {
    width: 1.55, height: 2.15, depth: 0.08,
  }, scene);
  door.parent = hinge;
  door.position.set(0.78, 1.1, 0);
  door.material = wood;
  door.isPickable = false;

  // Cross braces
  for (const [oy, name] of [[0.35, "lo"], [0.0, "mid"], [-0.4, "hi"]] as const) {
    const brace = MeshBuilder.CreateBox(`frostmereGateBrace_${name}`, {
      width: 1.4, height: 0.08, depth: 0.04,
    }, scene);
    brace.parent = door;
    brace.position.set(0, oy, 0.05);
    brace.material = wood;
    brace.isPickable = false;
  }

  // Diagonal brace
  const diag = MeshBuilder.CreateBox("frostmereGateDiag", {
    width: 1.5, height: 0.07, depth: 0.035,
  }, scene);
  diag.parent = door;
  diag.position.set(0, 0, 0.06);
  diag.rotation.z = 0.55;
  diag.material = wood;
  diag.isPickable = false;

  // Hinge straps
  for (let i = 0; i < 3; i++) {
    const strap = MeshBuilder.CreateBox(`frostmereGateStrap_${i}`, {
      width: 0.12, height: 0.18, depth: 0.06,
    }, scene);
    strap.parent = hinge;
    strap.position.set(0.06, 0.45 + i * 0.7, 0);
    strap.material = iron;
    strap.isPickable = false;
  }

  // Broken twin post (collapsed)
  const stump = MeshBuilder.CreateBox("frostmereGateStump", {
    width: 0.2, height: 0.7, depth: 0.2,
  }, scene);
  stump.position = new Vector3(GATE.x + 1.9, 0.35, GATE.z + 0.15);
  stump.rotation.z = 0.35;
  stump.material = wood;
  stump.isPickable = false;

  const restAngle = -0.55;

  return {
    hinge,
    door,
    nextSwingAt: performance.now() + 4000 + Math.random() * 5000,
    swingUntil: 0,
    restAngle,
  };
}

/** Returns true when a nearby hinge creak just started (for SFX). */
export function updateFrostmereGate(
  refs: FrostmereGateRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = frostmereGateProximity(playerX, playerZ);
  const near = dist < 36;

  if (!near) {
    refs.hinge.rotation.y = refs.restAngle + Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextSwingAt) {
    refs.swingUntil = now + 1400;
    refs.nextSwingAt = now + (gust > 1.25 ? 5000 : 9000) + Math.random() * 12000;
    if (dist < 16) cue = true;
  }

  if (now < refs.swingUntil) {
    const u = 1 - (refs.swingUntil - now) / 1400;
    // Wind pushes open, then settles with a hinge bounce
    const push = Math.sin(u * Math.PI) * 0.55 * gust;
    const bounce = u > 0.65 ? Math.sin((u - 0.65) / 0.35 * Math.PI * 2) * 0.08 * (1 - u) : 0;
    refs.hinge.rotation.y = refs.restAngle - push + bounce;
    refs.door.rotation.z = Math.sin(u * Math.PI * 2) * 0.015 * (1 - u);
  } else {
    const flutter = Math.sin(t * 0.0011) * 0.05 * gust + Math.sin(t * 0.0023) * 0.02;
    refs.hinge.rotation.y = refs.restAngle + flutter;
    refs.door.rotation.z = Math.sin(t * 0.0008) * 0.008;
  }

  return cue;
}
