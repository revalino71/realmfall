import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Crooked farm fence gate on the pine path — latch rattles when it swings. */
const GATE = { x: -20.5, z: 45.5 };

export function outskirtsFenceGateProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - GATE.x, playerZ - GATE.z);
}

/** 0–1 for soft HUD wood wash near fence gate. */
export function outskirtsFenceGateStrength(playerX: number, playerZ: number): number {
  const d = outskirtsFenceGateProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsFenceGateRefs {
  root: TransformNode;
  door: TransformNode;
  nextSwingAt: number;
  swingingUntil: number;
}

/** Timber fence gate with posts — distinct from frostmere / shadow gates. */
export function createOutskirtsFenceGate(scene: Scene): OutskirtsFenceGateRefs {
  const wood = new StandardMaterial("outskirtsFenceGateWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const iron = new StandardMaterial("outskirtsFenceGateIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a4840");
  iron.emissiveColor = Color3.FromHexString("#2a2820").scale(0.1);
  iron.specularColor = Color3.FromHexString("#808070").scale(0.3);

  const root = new TransformNode("outskirtsFenceGateRoot", scene);
  root.position = new Vector3(GATE.x, 0, GATE.z);
  root.rotation.y = 0.3;

  // Posts
  for (const ox of [-0.7, 0.7]) {
    const post = MeshBuilder.CreateBox(`outskirtsFenceGatePost_${ox}`, {
      width: 0.12, height: 1.5, depth: 0.12,
    }, scene);
    post.position.set(ox, 0.75, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;

    // Short fence wings
    for (let i = 0; i < 2; i++) {
      const rail = MeshBuilder.CreateBox(`outskirtsFenceGateWing_${ox}_${i}`, {
        width: 0.6, height: 0.06, depth: 0.05,
      }, scene);
      rail.position.set(ox + Math.sign(ox) * 0.4, 0.45 + i * 0.5, 0);
      rail.parent = root;
      rail.material = wood;
      rail.isPickable = false;
    }
  }

  const door = new TransformNode("outskirtsFenceGateDoor", scene);
  door.parent = root;
  door.position.set(-0.55, 0, 0);

  // Gate planks
  for (let i = 0; i < 4; i++) {
    const plank = MeshBuilder.CreateBox(`outskirtsFenceGatePlank_${i}`, {
      width: 0.12, height: 1.2, depth: 0.05,
    }, scene);
    plank.position.set(0.15 + i * 0.28, 0.65, 0);
    plank.parent = door;
    plank.material = wood;
    plank.isPickable = false;
  }

  // Cross braces
  for (const [y, rot] of [[0.4, 0.35], [0.95, -0.35]] as const) {
    const brace = MeshBuilder.CreateBox(`outskirtsFenceGateBrace_${y}`, {
      width: 1.05, height: 0.05, depth: 0.04,
    }, scene);
    brace.position.set(0.55, y, 0.02);
    brace.rotation.z = rot;
    brace.parent = door;
    brace.material = wood;
    brace.isPickable = false;
  }

  // Latch
  const latch = MeshBuilder.CreateBox("outskirtsFenceGateLatch", {
    width: 0.18, height: 0.06, depth: 0.08,
  }, scene);
  latch.position.set(1.15, 0.7, 0.06);
  latch.parent = door;
  latch.material = iron;
  latch.isPickable = false;

  const hinge = MeshBuilder.CreateCylinder("outskirtsFenceGateHinge", {
    height: 0.15, diameter: 0.06, tessellation: 6,
  }, scene);
  hinge.position.set(0, 0.7, 0);
  hinge.parent = door;
  hinge.material = iron;
  hinge.isPickable = false;

  return {
    root,
    door,
    nextSwingAt: performance.now() + 4000 + Math.random() * 5000,
    swingingUntil: 0,
  };
}

/** Returns true when a nearby gate swing / latch rattle just started (for SFX). */
export function updateOutskirtsFenceGate(
  refs: OutskirtsFenceGateRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsFenceGateProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.door.rotation.y = 0.15 + Math.sin(t * 0.0004) * 0.03;
    return false;
  }

  if (now >= refs.nextSwingAt) {
    refs.swingingUntil = now + 850;
    refs.nextSwingAt = now + 8500 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.swingingUntil) {
    const u = 1 - (refs.swingingUntil - now) / 850;
    refs.door.rotation.y = 0.15 + Math.sin(u * Math.PI) * 0.7;
    refs.door.rotation.z = Math.sin(u * Math.PI * 4) * 0.03 * (1 - u);
  } else {
    refs.door.rotation.y = 0.15 + Math.sin(t * 0.001) * 0.06;
    refs.door.rotation.z = 0;
  }

  return cue;
}
