import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Cord of firewood by the pine path — logs settle with a dry thud. */
const PILE = { x: -12.5, z: 44.5 };

export function outskirtsWoodPileProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - PILE.x, playerZ - PILE.z);
}

/** 0–1 for soft HUD wood wash near wood pile. */
export function outskirtsWoodPileStrength(playerX: number, playerZ: number): number {
  const d = outskirtsWoodPileProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsWoodPileRefs {
  root: TransformNode;
  logs: Mesh[];
  nextSettleAt: number;
  settlingUntil: number;
}

/** Stacked log cord with snow dust — distinct from hub barrel stack. */
export function createOutskirtsWoodPile(scene: Scene): OutskirtsWoodPileRefs {
  const wood = new StandardMaterial("outskirtsWoodPileWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const bark = new StandardMaterial("outskirtsWoodPileBarkMat", scene);
  bark.diffuseColor = Color3.FromHexString("#3a2818");
  bark.emissiveColor = Color3.FromHexString("#1a1008").scale(0.1);

  const snow = new StandardMaterial("outskirtsWoodPileSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.15);

  const root = new TransformNode("outskirtsWoodPileRoot", scene);
  root.position = new Vector3(PILE.x, 0, PILE.z);
  root.rotation.y = -0.5;

  // End stakes
  for (const ox of [-0.7, 0.7]) {
    const stake = MeshBuilder.CreateBox(`outskirtsWoodPileStake_${ox}`, {
      width: 0.08, height: 0.7, depth: 0.08,
    }, scene);
    stake.position.set(ox, 0.35, 0);
    stake.parent = root;
    stake.material = wood;
    stake.isPickable = false;
  }

  const logs: Mesh[] = [];
  const rows = [
    { y: 0.12, count: 4, z: 0 },
    { y: 0.32, count: 3, z: 0.02 },
    { y: 0.5, count: 2, z: -0.01 },
  ];
  let idx = 0;
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const log = MeshBuilder.CreateCylinder(`outskirtsWoodPileLog_${idx}`, {
        height: 1.1, diameter: 0.16 + (idx % 3) * 0.02, tessellation: 7,
      }, scene);
      log.rotation.z = Math.PI / 2;
      const span = (row.count - 1) * 0.2;
      log.position.set(-span / 2 + i * 0.2, row.y, row.z);
      log.rotation.y = (idx % 2) * 0.05;
      log.parent = root;
      log.material = idx % 2 === 0 ? bark : wood;
      log.isPickable = false;
      logs.push(log);
      idx++;
    }
  }

  // Snow dust on top
  const dust = MeshBuilder.CreateBox("outskirtsWoodPileDust", {
    width: 0.9, height: 0.04, depth: 0.35,
  }, scene);
  dust.position.y = 0.62;
  dust.parent = root;
  dust.material = snow;
  dust.isPickable = false;

  return {
    root,
    logs,
    nextSettleAt: performance.now() + 4000 + Math.random() * 5000,
    settlingUntil: 0,
  };
}

/** Returns true when a nearby log settle thud just started (for SFX). */
export function updateOutskirtsWoodPile(
  refs: OutskirtsWoodPileRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsWoodPileProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.logs.forEach((l, i) => {
      l.rotation.x = Math.sin(t * 0.0003 + i) * 0.01;
    });
    return false;
  }

  if (now >= refs.nextSettleAt) {
    refs.settlingUntil = now + 750;
    refs.nextSettleAt = now + 8500 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.settlingUntil) {
    const u = 1 - (refs.settlingUntil - now) / 750;
    refs.logs.forEach((l, i) => {
      l.position.y = l.position.y; // keep base
      const baseY = i < 4 ? 0.12 : i < 7 ? 0.32 : 0.5;
      l.position.y = baseY + Math.sin(u * Math.PI * 3 + i * 0.5) * 0.04 * (1 - u);
      l.rotation.x = Math.sin(u * Math.PI * 4 + i) * 0.06 * (1 - u);
    });
  } else {
    refs.logs.forEach((l, i) => {
      const baseY = i < 4 ? 0.12 : i < 7 ? 0.32 : 0.5;
      l.position.y = baseY + Math.sin(t * 0.0005 + i) * 0.005;
      l.rotation.x = 0;
    });
  }

  return cue;
}
