import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const HUB_CART = { x: 4.2, z: 7.5 };

export function hubCartProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HUB_CART.x, playerZ - HUB_CART.z);
}

export interface HubCartRefs {
  root: TransformNode;
  wheels: Mesh[];
  bed: Mesh;
  nextGroanAt: number;
  groanUntil: number;
}

/** Supply cart parked at the hub crates — wheels groan when the wind shifts. */
export function createHubCart(scene: Scene): HubCartRefs {
  const wood = new StandardMaterial("hubCartWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a4a30");
  wood.emissiveColor = Color3.FromHexString("#3a2818").scale(0.12);
  wood.specularColor = Color3.FromHexString("#8a6848").scale(0.2);

  const iron = new StandardMaterial("hubCartIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a4550");
  iron.emissiveColor = Color3.FromHexString("#2a2830").scale(0.1);
  iron.specularColor = Color3.FromHexString("#aab0c0").scale(0.4);

  const root = new TransformNode("hubCartRoot", scene);
  root.position = new Vector3(HUB_CART.x, 0, HUB_CART.z);
  root.rotation.y = -0.35;

  const bed = MeshBuilder.CreateBox("hubCartBed", { width: 1.5, height: 0.35, depth: 0.95 }, scene);
  bed.position.y = 0.55;
  bed.parent = root;
  bed.material = wood;
  bed.isPickable = false;

  const sideL = MeshBuilder.CreateBox("hubCartSideL", { width: 1.45, height: 0.35, depth: 0.08 }, scene);
  sideL.position.set(0, 0.85, 0.42);
  sideL.parent = root;
  sideL.material = wood;
  sideL.isPickable = false;

  const sideR = MeshBuilder.CreateBox("hubCartSideR", { width: 1.45, height: 0.35, depth: 0.08 }, scene);
  sideR.position.set(0, 0.85, -0.42);
  sideR.parent = root;
  sideR.material = wood;
  sideR.isPickable = false;

  const tongue = MeshBuilder.CreateBox("hubCartTongue", { width: 0.9, height: 0.08, depth: 0.1 }, scene);
  tongue.position.set(0.95, 0.55, 0);
  tongue.parent = root;
  tongue.material = wood;
  tongue.isPickable = false;

  const wheels: Mesh[] = [];
  const wheelSpots: [number, number][] = [
    [-0.45, 0.48], [0.45, 0.48], [-0.45, -0.48], [0.45, -0.48],
  ];
  wheelSpots.forEach(([ox, oz], i) => {
    const wheel = MeshBuilder.CreateCylinder(`hubCartWheel_${i}`, {
      height: 0.1, diameter: 0.58, tessellation: 10,
    }, scene);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(ox, 0.29, oz);
    wheel.parent = root;
    wheel.material = iron;
    wheel.isPickable = false;
    wheels.push(wheel);
  });

  return {
    root,
    wheels,
    bed,
    nextGroanAt: performance.now() + 3000 + Math.random() * 4000,
    groanUntil: 0,
  };
}

/** Returns true when a nearby wheel groan just started (for SFX). */
export function updateHubCart(
  refs: HubCartRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubCartProximity(playerX, playerZ);
  const near = dist < 32;

  if (!near) {
    refs.wheels.forEach((w, i) => {
      w.rotation.x = Math.sin(t * 0.0005 + i) * 0.015;
    });
    refs.root.rotation.z = 0;
    return false;
  }

  if (now >= refs.nextGroanAt) {
    refs.groanUntil = now + 900;
    refs.nextGroanAt = now + 5000 + Math.random() * 9000;
    if (dist < 14) cue = true;
  }

  if (now < refs.groanUntil) {
    const u = 1 - (refs.groanUntil - now) / 900;
    // Slow half-turn groan then settle
    const spin = Math.sin(u * Math.PI) * 0.55 * (1 - u * 0.2);
    refs.wheels.forEach((w, i) => {
      w.rotation.x = spin * (i % 2 === 0 ? 1 : -0.85) + i * 0.05;
    });
    refs.root.rotation.z = Math.sin(u * Math.PI * 2) * 0.02 * (1 - u);
    refs.bed.position.y = 0.55 + Math.abs(Math.sin(u * Math.PI)) * 0.02;
  } else {
    refs.wheels.forEach((w, i) => {
      w.rotation.x = Math.sin(t * 0.0007 + i * 1.3) * 0.03;
    });
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.006;
    refs.bed.position.y = 0.55;
  }

  return cue;
}
