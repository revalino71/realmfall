import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

/** Ridge wolves on the northern outskirts — silhouette howls. */
const WOLVES: { x: number; y: number; z: number }[] = [
  { x: 8, y: 1.4, z: 72 },
  { x: 12.5, y: 1.6, z: 76 },
  { x: 5.5, y: 1.2, z: 78.5 },
];

export function outskirtsWolfProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const w of WOLVES) {
    const d = Math.hypot(playerX - w.x, playerZ - w.z);
    if (d < best) best = d;
  }
  return best;
}

export interface OutskirtsWolfHowlRefs {
  wolves: {
    body: Mesh;
    head: Mesh;
    perch: { x: number; y: number; z: number };
    phase: number;
    nextHowlAt: number;
    howlingUntil: number;
  }[];
}

/** Distant ridge wolves that tip their heads and howl. */
export function createOutskirtsWolfHowl(scene: Scene): OutskirtsWolfHowlRefs {
  const fur = new StandardMaterial("outskirtsWolfFurMat", scene);
  fur.diffuseColor = Color3.FromHexString("#3a4048");
  fur.emissiveColor = Color3.FromHexString("#1a2028").scale(0.15);

  const dark = new StandardMaterial("outskirtsWolfDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#1a1e24");
  dark.emissiveColor = Color3.FromHexString("#0a0e14").scale(0.1);

  const wolves: OutskirtsWolfHowlRefs["wolves"] = [];

  WOLVES.forEach((w, i) => {
    const body = MeshBuilder.CreateSphere(`outskirtsWolfBody_${i}`, {
      diameter: 0.45, segments: 6,
    }, scene);
    body.scaling.set(1.5, 0.75, 0.9);
    body.position.set(w.x, w.y, w.z);
    body.material = fur;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`outskirtsWolfHead_${i}`, {
      diameter: 0.22, segments: 5,
    }, scene);
    head.position.set(w.x + 0.28, w.y + 0.08, w.z);
    head.material = fur;
    head.isPickable = false;

    const snout = MeshBuilder.CreateCylinder(`outskirtsWolfSnout_${i}`, {
      height: 0.16, diameterTop: 0.04, diameterBottom: 0.1, tessellation: 5,
    }, scene);
    snout.rotation.z = Math.PI / 2;
    snout.position.set(w.x + 0.42, w.y + 0.06, w.z);
    snout.material = dark;
    snout.isPickable = false;

    const earL = MeshBuilder.CreateCylinder(`outskirtsWolfEarL_${i}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.08, tessellation: 4,
    }, scene);
    earL.position.set(w.x + 0.22, w.y + 0.22, w.z + 0.06);
    earL.material = fur;
    earL.isPickable = false;

    const earR = MeshBuilder.CreateCylinder(`outskirtsWolfEarR_${i}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.08, tessellation: 4,
    }, scene);
    earR.position.set(w.x + 0.22, w.y + 0.22, w.z - 0.06);
    earR.material = fur;
    earR.isPickable = false;

    // Tail
    const tail = MeshBuilder.CreateCylinder(`outskirtsWolfTail_${i}`, {
      height: 0.35, diameterTop: 0.03, diameterBottom: 0.1, tessellation: 5,
    }, scene);
    tail.rotation.z = -0.8;
    tail.position.set(w.x - 0.35, w.y + 0.05, w.z);
    tail.material = fur;
    tail.isPickable = false;

    wolves.push({
      body,
      head,
      perch: { ...w },
      phase: Math.random() * Math.PI * 2,
      nextHowlAt: performance.now() + 5000 + Math.random() * 8000 + i * 2500,
      howlingUntil: 0,
    });
  });

  return { wolves };
}

/** Returns true when a nearby howl just started (for SFX). */
export function updateOutskirtsWolfHowl(
  refs: OutskirtsWolfHowlRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const w of refs.wolves) {
    const dist = Math.hypot(w.perch.x - playerX, w.perch.z - playerZ);
    const near = dist < 45;
    w.body.setEnabled(near);
    w.head.setEnabled(near);
    if (!near) continue;

    if (now >= w.nextHowlAt) {
      w.howlingUntil = now + 1600;
      w.nextHowlAt = now + 12000 + Math.random() * 18000;
      if (dist < 22) cue = true;
    }

    if (now < w.howlingUntil) {
      const u = 1 - (w.howlingUntil - now) / 1600;
      // Tip head back to howl
      w.head.position.y = w.perch.y + 0.08 + Math.sin(u * Math.PI) * 0.18;
      w.head.rotation.x = -Math.sin(u * Math.PI) * 0.7;
      w.body.rotation.x = -Math.sin(u * Math.PI) * 0.12;
      w.body.scaling.set(1.5, 0.75 + Math.sin(u * Math.PI) * 0.08, 0.9);
    } else {
      const bob = Math.sin(t * 0.0015 + w.phase) * 0.02;
      w.head.position.y = w.perch.y + 0.08 + bob;
      w.head.rotation.x = Math.sin(t * 0.001 + w.phase) * 0.08;
      w.body.rotation.x = 0;
      w.body.rotation.y = w.phase * 0.15 + Math.sin(t * 0.0006 + w.phase) * 0.15;
      w.body.scaling.set(1.5, 0.75, 0.9);
      w.body.position.y = w.perch.y + bob * 0.4;
    }
  }

  return cue;
}
