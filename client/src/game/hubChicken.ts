import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const CHICKEN_SPOTS: { x: number; z: number }[] = [
  { x: 2.8, z: 4.2 },
  { x: 5.5, z: 5.8 },
  { x: 1.2, z: 7.0 },
];

export function hubChickenProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const c of CHICKEN_SPOTS) {
    const d = Math.hypot(playerX - c.x, playerZ - c.z);
    if (d < best) best = d;
  }
  return best;
}

export interface HubChickenRefs {
  flock: {
    root: TransformNode;
    body: Mesh;
    head: Mesh;
    homeX: number;
    homeZ: number;
    phase: number;
    nextScratchAt: number;
    scratchUntil: number;
    wanderAngle: number;
  }[];
}

/** Scrappy hub chickens pecking near the supply crates. */
export function createHubChickens(scene: Scene): HubChickenRefs {
  const feather = new StandardMaterial("hubChickenFeatherMat", scene);
  feather.diffuseColor = Color3.FromHexString("#c8a060");
  feather.emissiveColor = Color3.FromHexString("#8a6030").scale(0.12);

  const comb = new StandardMaterial("hubChickenCombMat", scene);
  comb.diffuseColor = Color3.FromHexString("#c04040");
  comb.emissiveColor = Color3.FromHexString("#801818").scale(0.2);

  const flock: HubChickenRefs["flock"] = [];

  CHICKEN_SPOTS.forEach((spot, i) => {
    const root = new TransformNode(`hubChickenRoot_${i}`, scene);
    root.position = new Vector3(spot.x, 0, spot.z);
    root.rotation.y = Math.random() * Math.PI * 2;

    const body = MeshBuilder.CreateSphere(`hubChickenBody_${i}`, {
      diameter: 0.28, segments: 5,
    }, scene);
    body.scaling.set(1.15, 0.85, 1.3);
    body.position.y = 0.2;
    body.parent = root;
    body.material = feather;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`hubChickenHead_${i}`, {
      diameter: 0.14, segments: 4,
    }, scene);
    head.position.set(0.12, 0.32, 0.08);
    head.parent = root;
    head.material = feather;
    head.isPickable = false;

    const beak = MeshBuilder.CreateCylinder(`hubChickenBeak_${i}`, {
      height: 0.08, diameterTop: 0.01, diameterBottom: 0.05, tessellation: 4,
    }, scene);
    beak.rotation.z = Math.PI / 2;
    beak.position.set(0.2, 0.3, 0.1);
    beak.parent = root;
    beak.material = comb;
    beak.isPickable = false;

    const crest = MeshBuilder.CreateBox(`hubChickenCrest_${i}`, {
      width: 0.04, height: 0.08, depth: 0.06,
    }, scene);
    crest.position.set(0.1, 0.4, 0.08);
    crest.parent = root;
    crest.material = comb;
    crest.isPickable = false;

    // Tiny legs
    for (const side of [-1, 1]) {
      const leg = MeshBuilder.CreateBox(`hubChickenLeg_${i}_${side}`, {
        width: 0.03, height: 0.12, depth: 0.03,
      }, scene);
      leg.position.set(side * 0.06, 0.06, 0);
      leg.parent = root;
      leg.material = comb;
      leg.isPickable = false;
    }

    flock.push({
      root,
      body,
      head,
      homeX: spot.x,
      homeZ: spot.z,
      phase: Math.random() * Math.PI * 2,
      nextScratchAt: performance.now() + 1500 + Math.random() * 2500 + i * 800,
      scratchUntil: 0,
      wanderAngle: Math.random() * Math.PI * 2,
    });
  });

  return { flock };
}

/** Returns true when a nearby chicken just started scratching (for SFX). */
export function updateHubChickens(
  refs: HubChickenRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  for (const c of refs.flock) {
    const dist = Math.hypot(c.root.position.x - playerX, c.root.position.z - playerZ);
    const near = dist < 32;
    c.root.setEnabled(near);
    if (!near) continue;

    if (now >= c.nextScratchAt) {
      c.scratchUntil = now + 650;
      c.nextScratchAt = now + 2800 + Math.random() * 5000;
      c.wanderAngle += (Math.random() - 0.5) * 1.2;
      if (dist < 10) cue = true;
    }

    // Slow wander around home
    const wanderR = 0.55 + Math.sin(t * 0.0004 + c.phase) * 0.2;
    const tx = c.homeX + Math.cos(c.wanderAngle) * wanderR;
    const tz = c.homeZ + Math.sin(c.wanderAngle) * wanderR;
    c.root.position.x += (tx - c.root.position.x) * 0.02;
    c.root.position.z += (tz - c.root.position.z) * 0.02;
    c.root.rotation.y += (
      Math.atan2(tz - c.root.position.z, tx - c.root.position.x) - c.root.rotation.y
    ) * 0.08;

    if (now < c.scratchUntil) {
      const u = 1 - (c.scratchUntil - now) / 650;
      // Peck bob
      c.head.rotation.x = Math.sin(u * Math.PI * 4) * 0.55;
      c.head.position.y = 0.32 - Math.abs(Math.sin(u * Math.PI * 4)) * 0.06;
      c.body.rotation.x = Math.sin(u * Math.PI * 3) * 0.12;
      c.root.position.y = Math.abs(Math.sin(u * Math.PI * 5)) * 0.02;
    } else {
      c.head.rotation.x = Math.sin(t * 0.002 + c.phase) * 0.08;
      c.head.position.y = 0.32;
      c.body.rotation.x = 0;
      c.root.position.y = 0;
    }
  }

  return cue;
}
