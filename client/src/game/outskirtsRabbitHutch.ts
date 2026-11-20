import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden rabbit hutch on the pine ridge — soft thumps and rustles inside. */
const HUTCH = { x: 10, z: 50 };

export function outskirtsRabbitHutchProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HUTCH.x, playerZ - HUTCH.z);
}

/** 0–1 for soft HUD wash near hutch thumps. */
export function outskirtsRabbitHutchStrength(playerX: number, playerZ: number): number {
  const d = outskirtsRabbitHutchProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsRabbitHutchRefs {
  root: TransformNode;
  door: TransformNode;
  nextThumpAt: number;
  thumpingUntil: number;
}

/** Raised cage with wire front — door rattles when rabbits thump. */
export function createOutskirtsRabbitHutch(scene: Scene): OutskirtsRabbitHutchRefs {
  const wood = new StandardMaterial("outskirtsHutchWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const wire = new StandardMaterial("outskirtsHutchWireMat", scene);
  wire.diffuseColor = Color3.FromHexString("#7a8490");
  wire.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.15);
  wire.alpha = 0.55;

  const straw = new StandardMaterial("outskirtsHutchStrawMat", scene);
  straw.diffuseColor = Color3.FromHexString("#c8a840");
  straw.emissiveColor = Color3.FromHexString("#806020").scale(0.1);

  const fur = new StandardMaterial("outskirtsHutchFurMat", scene);
  fur.diffuseColor = Color3.FromHexString("#c0a890");
  fur.emissiveColor = Color3.FromHexString("#806850").scale(0.12);

  const root = new TransformNode("outskirtsRabbitHutchRoot", scene);
  root.position = new Vector3(HUTCH.x, 0, HUTCH.z);
  root.rotation.y = 0.3;

  // Legs
  for (const [ox, oz] of [[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]] as const) {
    const leg = MeshBuilder.CreateCylinder(`outskirtsHutchLeg_${ox}_${oz}`, {
      height: 0.45, diameter: 0.06, tessellation: 5,
    }, scene);
    leg.position.set(ox, 0.22, oz);
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;
  }

  const floor = MeshBuilder.CreateBox("outskirtsHutchFloor", {
    width: 0.85, height: 0.06, depth: 0.6,
  }, scene);
  floor.position.y = 0.48;
  floor.parent = root;
  floor.material = wood;
  floor.isPickable = false;

  const roof = MeshBuilder.CreateBox("outskirtsHutchRoof", {
    width: 0.95, height: 0.08, depth: 0.7,
  }, scene);
  roof.position.y = 0.95;
  roof.rotation.x = -0.15;
  roof.parent = root;
  roof.material = wood;
  roof.isPickable = false;

  // Back / sides
  for (const [ox, w, d] of [[0, 0.85, 0.04], [-0.42, 0.04, 0.55], [0.42, 0.04, 0.55]] as const) {
    const wall = MeshBuilder.CreateBox(`outskirtsHutchWall_${ox}`, {
      width: w, height: 0.4, depth: d,
    }, scene);
    wall.position.set(ox, 0.7, ox === 0 ? -0.28 : 0);
    wall.parent = root;
    wall.material = wood;
    wall.isPickable = false;
  }

  const door = new TransformNode("outskirtsHutchDoorPivot", scene);
  door.parent = root;
  door.position.set(-0.4, 0.7, 0.28);

  const mesh = MeshBuilder.CreateBox("outskirtsHutchDoor", {
    width: 0.8, height: 0.38, depth: 0.03,
  }, scene);
  mesh.position.x = 0.4;
  mesh.parent = door;
  mesh.material = wire;
  mesh.isPickable = false;

  const bedding = MeshBuilder.CreateBox("outskirtsHutchStraw", {
    width: 0.7, height: 0.05, depth: 0.45,
  }, scene);
  bedding.position.y = 0.52;
  bedding.parent = root;
  bedding.material = straw;
  bedding.isPickable = false;

  // Peeking rabbit
  const bunny = MeshBuilder.CreateSphere("outskirtsHutchBunny", {
    diameter: 0.16, segments: 5,
  }, scene);
  bunny.position.set(0.1, 0.62, 0.15);
  bunny.parent = root;
  bunny.material = fur;
  bunny.isPickable = false;

  for (const side of [-1, 1]) {
    const ear = MeshBuilder.CreateCylinder(`outskirtsHutchEar_${side}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.04, tessellation: 4,
    }, scene);
    ear.position.set(0.1 + side * 0.04, 0.72, 0.15);
    ear.rotation.z = side * 0.2;
    ear.parent = root;
    ear.material = fur;
    ear.isPickable = false;
  }

  return {
    root,
    door,
    nextThumpAt: performance.now() + 3500 + Math.random() * 4500,
    thumpingUntil: 0,
  };
}

/** Returns true when a nearby hutch thump just started (for SFX). */
export function updateOutskirtsRabbitHutch(
  refs: OutskirtsRabbitHutchRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsRabbitHutchProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.door.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }

  if (now >= refs.nextThumpAt) {
    refs.thumpingUntil = now + 550;
    refs.nextThumpAt = now + 7500 + Math.random() * 13000;
    if (dist < 14) cue = true;
  }

  if (now < refs.thumpingUntil) {
    const u = 1 - (refs.thumpingUntil - now) / 550;
    refs.door.rotation.y = Math.sin(u * Math.PI * 5) * 0.15 * (1 - u);
    refs.root.position.y = Math.sin(u * Math.PI * 4) * 0.04 * (1 - u);
  } else {
    refs.door.rotation.y = Math.sin(t * 0.001) * 0.04;
    refs.root.position.y = 0;
  }

  return cue;
}
