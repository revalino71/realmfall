import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

const OWL_PERCHES: Vector3[] = [
  new Vector3(22, 4.2, 56),   // Frostmere pines
  new Vector3(14, 3.8, 62),
  new Vector3(-8, 5.0, 48),   // north approach
  new Vector3(28, 3.5, 70),
];

export function snowOwlProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const p of OWL_PERCHES) {
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    if (d < best) best = d;
  }
  return best;
}

interface Owl {
  body: Mesh;
  wingL: Mesh;
  wingR: Mesh;
  perch: Vector3;
  phase: number;
  nextBeatAt: number;
  beatingUntil: number;
}

export interface SnowOwlRefs {
  owls: Owl[];
}

/** Pale snow owls on Frostmere / north-path perches — quiet wingbeats. */
export function createSnowOwl(scene: Scene): SnowOwlRefs {
  const mat = new StandardMaterial("snowOwlMat", scene);
  mat.diffuseColor = Color3.FromHexString("#e8e4d8");
  mat.emissiveColor = Color3.FromHexString("#c8c4b8").scale(0.12);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.15);

  const dark = new StandardMaterial("snowOwlDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#3a3540");
  dark.emissiveColor = Color3.FromHexString("#2a2830").scale(0.1);

  const owls: Owl[] = [];
  OWL_PERCHES.forEach((p, i) => {
    const body = MeshBuilder.CreateSphere(`snowOwl_${i}`, { diameter: 0.32, segments: 6 }, scene);
    body.scaling.set(1.1, 1.3, 1.0);
    body.position = p.clone();
    body.material = mat;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`snowOwlHead_${i}`, { diameter: 0.22, segments: 6 }, scene);
    head.parent = body;
    head.position.set(0, 0.18, 0.05);
    head.material = mat;

    const wingL = MeshBuilder.CreateBox(`snowOwlWingL_${i}`, {
      width: 0.35, height: 0.06, depth: 0.18,
    }, scene);
    wingL.parent = body;
    wingL.position.set(-0.22, 0.05, 0);
    wingL.material = mat;
    wingL.isPickable = false;

    const wingR = MeshBuilder.CreateBox(`snowOwlWingR_${i}`, {
      width: 0.35, height: 0.06, depth: 0.18,
    }, scene);
    wingR.parent = body;
    wingR.position.set(0.22, 0.05, 0);
    wingR.material = mat;
    wingR.isPickable = false;

    const beak = MeshBuilder.CreateCylinder(`snowOwlBeak_${i}`, {
      height: 0.08, diameterTop: 0.01, diameterBottom: 0.04, tessellation: 4,
    }, scene);
    beak.parent = body;
    beak.position.set(0, 0.16, 0.14);
    beak.rotation.x = Math.PI / 2;
    beak.material = dark;

    owls.push({
      body,
      wingL,
      wingR,
      perch: p.clone(),
      phase: Math.random() * Math.PI * 2,
      nextBeatAt: performance.now() + 4000 + Math.random() * 8000 + i * 1200,
      beatingUntil: 0,
    });
  });

  return { owls };
}

/** Returns true when a nearby owl starts a wingbeat (for SFX). */
export function updateSnowOwl(
  refs: SnowOwlRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const o of refs.owls) {
    const dist = Math.hypot(o.perch.x - playerX, o.perch.z - playerZ);
    const near = dist < 55;
    o.body.setEnabled(near);
    if (!near) continue;

    // Idle perch bob
    o.body.position.x = o.perch.x;
    o.body.position.z = o.perch.z;
    o.body.position.y = o.perch.y + Math.sin(t * 0.0025 + o.phase) * 0.03;
    o.body.rotation.y = o.phase * 0.2 + Math.sin(t * 0.0008 + o.phase) * 0.2;

    if (now >= o.nextBeatAt) {
      o.beatingUntil = now + 700;
      o.nextBeatAt = now + 9000 + Math.random() * 16000;
      if (dist < 22) cue = true;
    }

    if (now < o.beatingUntil) {
      const u = 1 - (o.beatingUntil - now) / 700;
      const flap = Math.sin(u * Math.PI * 4) * (1 - u * 0.3);
      o.wingL.rotation.z = flap * 0.7;
      o.wingR.rotation.z = -flap * 0.7;
      o.body.position.y = o.perch.y + 0.15 + Math.abs(flap) * 0.35;
      o.body.scaling.set(1.2, 1.0, 1.1);
    } else {
      o.wingL.rotation.z = Math.sin(t * 0.003 + o.phase) * 0.05;
      o.wingR.rotation.z = -Math.sin(t * 0.003 + o.phase) * 0.05;
      o.body.scaling.set(1.1, 1.3, 1.0);
    }
  }

  return cue;
}
