import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Muddy boot rack by the hub lean-to door. */
const RACK = { x: -3.6, z: 5.8 };

export function hubBootRackProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - RACK.x, playerZ - RACK.z);
}

export interface HubBootRackRefs {
  root: TransformNode;
  boots: Mesh[];
  nextThudAt: number;
  thuddingUntil: number;
}

/** Wooden rack with hanging boots — one tips and thuds occasionally. */
export function createHubBootRack(scene: Scene): HubBootRackRefs {
  const wood = new StandardMaterial("hubBootRackWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const leather = new StandardMaterial("hubBootLeatherMat", scene);
  leather.diffuseColor = Color3.FromHexString("#3a2818");
  leather.emissiveColor = Color3.FromHexString("#1a1008").scale(0.1);

  const sole = new StandardMaterial("hubBootSoleMat", scene);
  sole.diffuseColor = Color3.FromHexString("#2a2420");
  sole.emissiveColor = Color3.FromHexString("#0a0808").scale(0.1);

  const root = new TransformNode("hubBootRackRoot", scene);
  root.position = new Vector3(RACK.x, 0, RACK.z);
  root.rotation.y = 0.6;

  const shelf = MeshBuilder.CreateBox("hubBootRackShelf", {
    width: 1.0, height: 0.06, depth: 0.35,
  }, scene);
  shelf.position.y = 0.55;
  shelf.parent = root;
  shelf.material = wood;
  shelf.isPickable = false;

  for (const ox of [-0.4, 0.4]) {
    const post = MeshBuilder.CreateBox(`hubBootRackPost_${ox}`, {
      width: 0.06, height: 0.55, depth: 0.06,
    }, scene);
    post.position.set(ox, 0.28, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const boots: Mesh[] = [];
  const spots = [-0.3, 0, 0.3];
  spots.forEach((ox, i) => {
    const boot = MeshBuilder.CreateBox(`hubBoot_${i}`, {
      width: 0.16, height: 0.28, depth: 0.28,
    }, scene);
    boot.position.set(ox, 0.72, 0.02);
    boot.rotation.x = -0.15;
    boot.parent = root;
    boot.material = leather;
    boot.isPickable = false;

    const toe = MeshBuilder.CreateBox(`hubBootToe_${i}`, {
      width: 0.14, height: 0.1, depth: 0.14,
    }, scene);
    toe.position.set(ox, 0.58, 0.16);
    toe.parent = root;
    toe.material = sole;
    toe.isPickable = false;

    boots.push(boot);
  });

  return {
    root,
    boots,
    nextThudAt: performance.now() + 3000 + Math.random() * 4000,
    thuddingUntil: 0,
  };
}

/** Returns true when a nearby boot tip just started (for SFX). */
export function updateHubBootRack(
  refs: HubBootRackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBootRackProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.boots.forEach((b, i) => {
      b.rotation.z = Math.sin(t * 0.0004 + i) * 0.03;
    });
    return false;
  }

  if (now >= refs.nextThudAt) {
    refs.thuddingUntil = now + 500;
    refs.nextThudAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  const tipIdx = 1;
  refs.boots.forEach((b, i) => {
    if (now < refs.thuddingUntil && i === tipIdx) {
      const u = 1 - (refs.thuddingUntil - now) / 500;
      b.rotation.z = Math.sin(u * Math.PI) * 0.55;
      b.position.y = 0.72 - Math.sin(u * Math.PI) * 0.15;
    } else {
      b.rotation.z = Math.sin(t * 0.0008 + i * 1.2) * 0.05;
      b.position.y = 0.72;
    }
  });

  return cue;
}
