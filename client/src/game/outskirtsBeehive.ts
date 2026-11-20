import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Skep beehive on the pine ridge — soft buzz when the colony stirs. */
const HIVE = { x: 12, z: 46 };

export function outskirtsBeehiveProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HIVE.x, playerZ - HIVE.z);
}

/** 0–1 for soft HUD wash near beehive buzz. */
export function outskirtsBeehiveStrength(playerX: number, playerZ: number): number {
  const d = outskirtsBeehiveProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface OutskirtsBeehiveRefs {
  root: TransformNode;
  hive: Mesh;
  nextBuzzAt: number;
  buzzingUntil: number;
}

/** Straw skep on a stand — vibrates gently during buzz bursts. */
export function createOutskirtsBeehive(scene: Scene): OutskirtsBeehiveRefs {
  const straw = new StandardMaterial("outskirtsHiveStrawMat", scene);
  straw.diffuseColor = Color3.FromHexString("#c8a840");
  straw.emissiveColor = Color3.FromHexString("#806020").scale(0.12);

  const wood = new StandardMaterial("outskirtsHiveWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const dark = new StandardMaterial("outskirtsHiveDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#2a2010");
  dark.emissiveColor = Color3.FromHexString("#100c08").scale(0.08);

  const root = new TransformNode("outskirtsBeehiveRoot", scene);
  root.position = new Vector3(HIVE.x, 0, HIVE.z);
  root.rotation.y = -0.6;

  // Stand legs
  for (const ox of [-0.25, 0.25]) {
    for (const oz of [-0.2, 0.2]) {
      const leg = MeshBuilder.CreateCylinder(`outskirtsHiveLeg_${ox}_${oz}`, {
        height: 0.5, diameter: 0.05, tessellation: 5,
      }, scene);
      leg.position.set(ox, 0.25, oz);
      leg.parent = root;
      leg.material = wood;
      leg.isPickable = false;
    }
  }

  const platform = MeshBuilder.CreateBox("outskirtsHivePlatform", {
    width: 0.65, height: 0.06, depth: 0.55,
  }, scene);
  platform.position.y = 0.52;
  platform.parent = root;
  platform.material = wood;
  platform.isPickable = false;

  const hive = MeshBuilder.CreateSphere("outskirtsHiveBody", {
    diameter: 0.55, segments: 8,
  }, scene);
  hive.scaling.set(1, 1.15, 1);
  hive.position.y = 0.9;
  hive.parent = root;
  hive.material = straw;
  hive.isPickable = false;

  // Band rings
  for (const y of [0.75, 0.95, 1.15]) {
    const band = MeshBuilder.CreateTorus(`outskirtsHiveBand_${y}`, {
      diameter: 0.5, thickness: 0.03, tessellation: 12,
    }, scene);
    band.position.y = y;
    band.rotation.x = Math.PI / 2;
    band.parent = root;
    band.material = wood;
    band.isPickable = false;
  }

  // Entrance
  const entrance = MeshBuilder.CreateBox("outskirtsHiveEntrance", {
    width: 0.12, height: 0.06, depth: 0.04,
  }, scene);
  entrance.position.set(0, 0.72, 0.26);
  entrance.parent = root;
  entrance.material = dark;
  entrance.isPickable = false;

  return {
    root,
    hive,
    nextBuzzAt: performance.now() + 3000 + Math.random() * 4000,
    buzzingUntil: 0,
  };
}

/** Returns true when a nearby hive buzz just started (for SFX). */
export function updateOutskirtsBeehive(
  refs: OutskirtsBeehiveRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsBeehiveProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.hive.scaling.set(1, 1.15, 1);
    return false;
  }

  if (now >= refs.nextBuzzAt) {
    refs.buzzingUntil = now + 1000;
    refs.nextBuzzAt = now + 7000 + Math.random() * 12000;
    if (dist < 12) cue = true;
  }

  if (now < refs.buzzingUntil) {
    const u = 1 - (refs.buzzingUntil - now) / 1000;
    const shake = Math.sin(u * Math.PI * 20) * 0.02 * (1 - u * 0.5);
    refs.hive.position.x = shake;
    refs.hive.position.z = shake * 0.7;
    refs.hive.scaling.set(1 + shake * 2, 1.15 + Math.abs(shake), 1 + shake * 2);
  } else {
    refs.hive.position.x = Math.sin(t * 0.003) * 0.005;
    refs.hive.position.z = 0;
    refs.hive.scaling.set(1, 1.15 + Math.sin(t * 0.002) * 0.02, 1);
  }

  return cue;
}
