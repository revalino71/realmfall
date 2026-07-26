import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

const SEALS: { x: number; z: number }[] = [
  { x: 58, z: 50 },
  { x: 68, z: 60 },
  { x: 72, z: 48 },
];

export function lakeSealProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SEALS) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

export interface LakeSealRefs {
  seals: {
    body: Mesh;
    head: Mesh;
    homeX: number;
    homeZ: number;
    phase: number;
    nextCallAt: number;
    callingUntil: number;
  }[];
}

/** Ice seals lounging on the frozen lake — occasional bark/call. */
export function createLakeSeal(scene: Scene): LakeSealRefs {
  const fur = new StandardMaterial("lakeSealFurMat", scene);
  fur.diffuseColor = Color3.FromHexString("#6a7080");
  fur.emissiveColor = Color3.FromHexString("#3a4050").scale(0.12);

  const dark = new StandardMaterial("lakeSealDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#2a3038");
  dark.emissiveColor = Color3.FromHexString("#1a2028").scale(0.1);

  const seals: LakeSealRefs["seals"] = [];

  SEALS.forEach((s, i) => {
    const body = MeshBuilder.CreateSphere(`lakeSealBody_${i}`, {
      diameter: 0.55, segments: 6,
    }, scene);
    body.scaling.set(1.6, 0.65, 1.0);
    body.position.set(s.x, 0.18, s.z);
    body.material = fur;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`lakeSealHead_${i}`, {
      diameter: 0.28, segments: 5,
    }, scene);
    head.position.set(s.x + 0.35, 0.28, s.z + 0.05);
    head.material = fur;
    head.isPickable = false;

    const nose = MeshBuilder.CreateSphere(`lakeSealNose_${i}`, {
      diameter: 0.08, segments: 4,
    }, scene);
    nose.position.set(s.x + 0.48, 0.26, s.z + 0.05);
    nose.material = dark;
    nose.isPickable = false;

    // Flipper
    const flip = MeshBuilder.CreateBox(`lakeSealFlip_${i}`, {
      width: 0.35, height: 0.06, depth: 0.18,
    }, scene);
    flip.position.set(s.x - 0.1, 0.12, s.z + 0.25);
    flip.rotation.y = 0.4;
    flip.material = fur;
    flip.isPickable = false;

    seals.push({
      body,
      head,
      homeX: s.x,
      homeZ: s.z,
      phase: Math.random() * Math.PI * 2,
      nextCallAt: performance.now() + 5000 + Math.random() * 8000 + i * 2000,
      callingUntil: 0,
    });
  });

  return { seals };
}

/** Returns true when a nearby seal call just started (for SFX). */
export function updateLakeSeal(
  refs: LakeSealRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const s of refs.seals) {
    const dist = Math.hypot(s.homeX - playerX, s.homeZ - playerZ);
    const near = dist < 42;
    s.body.setEnabled(near);
    s.head.setEnabled(near);
    if (!near) continue;

    if (now >= s.nextCallAt) {
      s.callingUntil = now + 900;
      s.nextCallAt = now + 12000 + Math.random() * 20000;
      if (dist < 20) cue = true;
    }

    // Slow roll / breathe
    const breathe = Math.sin(t * 0.0012 + s.phase) * 0.03;
    s.body.scaling.y = 0.65 + breathe;
    s.head.position.y = 0.28 + Math.abs(breathe);

    if (now < s.callingUntil) {
      const u = 1 - (s.callingUntil - now) / 900;
      // Lift head to call
      s.head.position.y = 0.28 + Math.sin(u * Math.PI) * 0.18;
      s.head.rotation.x = -Math.sin(u * Math.PI) * 0.35;
      s.body.rotation.z = Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
    } else {
      s.head.rotation.x = Math.sin(t * 0.001 + s.phase) * 0.08;
      s.body.rotation.z = Math.sin(t * 0.0007 + s.phase) * 0.03;
      s.body.rotation.y = Math.sin(t * 0.0004 + s.phase) * 0.1;
    }
  }

  return cue;
}
