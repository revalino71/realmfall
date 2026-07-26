import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Friendly snowman on the frozen lake shore. */
const SNOWMAN = { x: 48, z: 38 };

export function lakeSnowmanProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SNOWMAN.x, playerZ - SNOWMAN.z);
}

export interface LakeSnowmanRefs {
  root: TransformNode;
  head: Mesh;
  carrot: Mesh;
  nextSwayAt: number;
  swayingUntil: number;
}

/** Three-ball snowman with stick arms — soft thump when wind tips it. */
export function createLakeSnowman(scene: Scene): LakeSnowmanRefs {
  const snow = new StandardMaterial("lakeSnowmanSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#a8c0d8").scale(0.12);
  snow.specularColor = Color3.FromHexString("#ffffff").scale(0.35);

  const coal = new StandardMaterial("lakeSnowmanCoalMat", scene);
  coal.diffuseColor = Color3.FromHexString("#1a1e24");
  coal.emissiveColor = Color3.FromHexString("#0a0e14").scale(0.1);

  const carrot = new StandardMaterial("lakeSnowmanCarrotMat", scene);
  carrot.diffuseColor = Color3.FromHexString("#d06020");
  carrot.emissiveColor = Color3.FromHexString("#a04010").scale(0.15);

  const stick = new StandardMaterial("lakeSnowmanStickMat", scene);
  stick.diffuseColor = Color3.FromHexString("#5a3a20");
  stick.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const scarf = new StandardMaterial("lakeSnowmanScarfMat", scene);
  scarf.diffuseColor = Color3.FromHexString("#8a2030");
  scarf.emissiveColor = Color3.FromHexString("#501018").scale(0.12);

  const root = new TransformNode("lakeSnowmanRoot", scene);
  root.position = new Vector3(SNOWMAN.x, 0, SNOWMAN.z);
  root.rotation.y = -0.5;

  const base = MeshBuilder.CreateSphere("lakeSnowmanBase", {
    diameter: 0.85, segments: 8,
  }, scene);
  base.position.y = 0.4;
  base.scaling.y = 0.85;
  base.parent = root;
  base.material = snow;
  base.isPickable = false;

  const mid = MeshBuilder.CreateSphere("lakeSnowmanMid", {
    diameter: 0.6, segments: 7,
  }, scene);
  mid.position.y = 1.0;
  mid.parent = root;
  mid.material = snow;
  mid.isPickable = false;

  const head = MeshBuilder.CreateSphere("lakeSnowmanHead", {
    diameter: 0.42, segments: 6,
  }, scene);
  head.position.y = 1.5;
  head.parent = root;
  head.material = snow;
  head.isPickable = false;

  // Eyes
  for (const ox of [-0.08, 0.08]) {
    const eye = MeshBuilder.CreateSphere(`lakeSnowmanEye_${ox}`, {
      diameter: 0.06, segments: 4,
    }, scene);
    eye.position.set(ox, 1.55, 0.18);
    eye.parent = root;
    eye.material = coal;
    eye.isPickable = false;
  }

  // Buttons
  for (const oy of [0.9, 1.05, 1.2]) {
    const btn = MeshBuilder.CreateSphere(`lakeSnowmanBtn_${oy}`, {
      diameter: 0.07, segments: 4,
    }, scene);
    btn.position.set(0, oy, 0.28);
    btn.parent = root;
    btn.material = coal;
    btn.isPickable = false;
  }

  const nose = MeshBuilder.CreateCylinder("lakeSnowmanNose", {
    height: 0.2, diameterTop: 0.02, diameterBottom: 0.08, tessellation: 5,
  }, scene);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.48, 0.28);
  nose.parent = root;
  nose.material = carrot;
  nose.isPickable = false;

  // Arms
  for (const [sx, sy] of [[-1, 1], [1, -1]] as const) {
    const arm = MeshBuilder.CreateCylinder(`lakeSnowmanArm_${sx}`, {
      height: 0.55, diameter: 0.05, tessellation: 4,
    }, scene);
    arm.rotation.z = sx * 0.9;
    arm.rotation.y = sy * 0.2;
    arm.position.set(sx * 0.35, 1.05, 0);
    arm.parent = root;
    arm.material = stick;
    arm.isPickable = false;
  }

  const scarfMesh = MeshBuilder.CreateTorus("lakeSnowmanScarf", {
    diameter: 0.38, thickness: 0.06, tessellation: 10,
  }, scene);
  scarfMesh.position.y = 1.28;
  scarfMesh.rotation.x = Math.PI / 2;
  scarfMesh.parent = root;
  scarfMesh.material = scarf;
  scarfMesh.isPickable = false;

  return {
    root,
    head,
    carrot: nose,
    nextSwayAt: performance.now() + 4000 + Math.random() * 5000,
    swayingUntil: 0,
  };
}

/** Returns true when a nearby snowman tip just started (for SFX). */
export function updateLakeSnowman(
  refs: LakeSnowmanRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeSnowmanProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.02;
    return false;
  }

  if (now >= refs.nextSwayAt) {
    refs.swayingUntil = now + 800;
    refs.nextSwayAt = now + 8000 + Math.random() * 14000;
    if (dist < 14) cue = true;
  }

  if (now < refs.swayingUntil) {
    const u = 1 - (refs.swayingUntil - now) / 800;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.12 * (1 - u);
    refs.head.rotation.y = Math.sin(u * Math.PI * 4) * 0.2;
    refs.carrot.rotation.x = Math.PI / 2 + Math.sin(u * Math.PI) * 0.15;
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0009) * 0.035;
    refs.head.rotation.y = Math.sin(t * 0.0007) * 0.08;
    refs.carrot.rotation.x = Math.PI / 2;
  }

  return cue;
}
