import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const HUB_WELL = { x: -3.6, z: -2.8 };

export function hubWellProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HUB_WELL.x, playerZ - HUB_WELL.z);
}

export interface HubWellRefs {
  root: TransformNode;
  crank: Mesh;
  rope: Mesh;
  bucket: Mesh;
  nextCreakAt: number;
  creakUntil: number;
}

/** Stone well by the hub — bucket creaks as the crank turns in the wind. */
export function createHubWell(scene: Scene): HubWellRefs {
  const stone = new StandardMaterial("hubWellStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#7a8a9a");
  stone.emissiveColor = Color3.FromHexString("#3a4a5a").scale(0.12);
  stone.specularColor = Color3.FromHexString("#a8b8c8").scale(0.35);

  const wood = new StandardMaterial("hubWellWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);
  wood.specularColor = Color3.FromHexString("#8a6848").scale(0.2);

  const iron = new StandardMaterial("hubWellIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#4a4550");
  iron.emissiveColor = Color3.FromHexString("#2a2830").scale(0.1);
  iron.specularColor = Color3.FromHexString("#aab0c0").scale(0.45);

  const root = new TransformNode("hubWellRoot", scene);
  root.position = new Vector3(HUB_WELL.x, 0, HUB_WELL.z);

  const rim = MeshBuilder.CreateCylinder("hubWellRim", {
    height: 0.55, diameter: 1.15, tessellation: 12,
  }, scene);
  rim.position.y = 0.28;
  rim.parent = root;
  rim.material = stone;
  rim.isPickable = false;

  const water = MeshBuilder.CreateCylinder("hubWellWater", {
    height: 0.08, diameter: 0.85, tessellation: 10,
  }, scene);
  water.position.y = 0.12;
  water.parent = root;
  const waterMat = new StandardMaterial("hubWellWaterMat", scene);
  waterMat.diffuseColor = Color3.FromHexString("#3a6080");
  waterMat.emissiveColor = Color3.FromHexString("#1a3048").scale(0.25);
  waterMat.alpha = 0.75;
  water.material = waterMat;
  water.isPickable = false;

  // Crossbeam + uprights
  for (const [ox, name] of [[-0.55, "L"], [0.55, "R"]] as const) {
    const post = MeshBuilder.CreateBox(`hubWellPost_${name}`, {
      width: 0.1, height: 1.35, depth: 0.1,
    }, scene);
    post.position.set(ox, 0.95, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const beam = MeshBuilder.CreateBox("hubWellBeam", {
    width: 1.25, height: 0.1, depth: 0.1,
  }, scene);
  beam.position.y = 1.6;
  beam.parent = root;
  beam.material = wood;
  beam.isPickable = false;

  const crank = MeshBuilder.CreateCylinder("hubWellCrank", {
    height: 0.9, diameter: 0.12, tessellation: 8,
  }, scene);
  crank.rotation.z = Math.PI / 2;
  crank.position.y = 1.55;
  crank.parent = root;
  crank.material = iron;
  crank.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubWellHandle", {
    width: 0.08, height: 0.35, depth: 0.06,
  }, scene);
  handle.position.set(0.5, 1.55, 0);
  handle.parent = root;
  handle.material = wood;
  handle.isPickable = false;

  const rope = MeshBuilder.CreateCylinder("hubWellRope", {
    height: 0.7, diameter: 0.04, tessellation: 5,
  }, scene);
  rope.position.y = 1.2;
  rope.parent = root;
  rope.material = wood;
  rope.isPickable = false;

  const bucket = MeshBuilder.CreateCylinder("hubWellBucket", {
    height: 0.28, diameterTop: 0.22, diameterBottom: 0.18, tessellation: 8,
  }, scene);
  bucket.position.y = 0.75;
  bucket.parent = root;
  bucket.material = wood;
  bucket.isPickable = false;

  return {
    root,
    crank,
    rope,
    bucket,
    nextCreakAt: performance.now() + 2500 + Math.random() * 3500,
    creakUntil: 0,
  };
}

/** Returns true when a nearby bucket creak just started (for SFX). */
export function updateHubWell(
  refs: HubWellRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubWellProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.crank.rotation.x = Math.sin(t * 0.0004) * 0.04;
    refs.bucket.position.y = 0.75;
    refs.rope.scaling.y = 1;
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakUntil = now + 1100;
    refs.nextCreakAt = now + 4500 + Math.random() * 8000;
    if (dist < 12) cue = true;
  }

  if (now < refs.creakUntil) {
    const u = 1 - (refs.creakUntil - now) / 1100;
    const turn = Math.sin(u * Math.PI) * 1.8;
    refs.crank.rotation.x = turn;
    // Bucket lowers then rises
    const drop = Math.sin(u * Math.PI) * 0.35;
    refs.bucket.position.y = 0.75 - drop;
    refs.bucket.rotation.z = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
    refs.rope.scaling.y = 1 + drop * 1.4;
    refs.rope.position.y = 1.2 - drop * 0.35;
  } else {
    const idle = Math.sin(t * 0.0009) * 0.06;
    refs.crank.rotation.x = idle;
    refs.bucket.position.y = 0.75 + Math.sin(t * 0.0012) * 0.02;
    refs.bucket.rotation.z = Math.sin(t * 0.0015) * 0.03;
    refs.rope.scaling.y = 1;
    refs.rope.position.y = 1.2;
  }

  return cue;
}
