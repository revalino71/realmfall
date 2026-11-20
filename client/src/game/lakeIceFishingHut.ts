import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Ice fishing hut on the frozen lake — door bangs and stove ticks. */
const HUT = { x: 72, z: 55 };

export function lakeIceFishingHutProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HUT.x, playerZ - HUT.z);
}

/** 0–1 for soft HUD wash near fishing hut. */
export function lakeIceFishingHutStrength(playerX: number, playerZ: number): number {
  const d = lakeIceFishingHutProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIceFishingHutRefs {
  root: TransformNode;
  door: TransformNode;
  nextBangAt: number;
  bangingUntil: number;
}

/** Small timber hut with frosted roof — door flaps in the lake wind. */
export function createLakeIceFishingHut(scene: Scene): LakeIceFishingHutRefs {
  const wood = new StandardMaterial("lakeHutWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.12);

  const ice = new StandardMaterial("lakeHutIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.75;

  const dark = new StandardMaterial("lakeHutDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#2a2418");
  dark.emissiveColor = Color3.FromHexString("#100c08").scale(0.1);

  const root = new TransformNode("lakeIceFishingHutRoot", scene);
  root.position = new Vector3(HUT.x, 0.05, HUT.z);
  root.rotation.y = 0.7;

  const body = MeshBuilder.CreateBox("lakeHutBody", {
    width: 1.2, height: 1.3, depth: 1.0,
  }, scene);
  body.position.y = 0.65;
  body.parent = root;
  body.material = wood;
  body.isPickable = false;

  const roof = MeshBuilder.CreateBox("lakeHutRoof", {
    width: 1.4, height: 0.12, depth: 1.2,
  }, scene);
  roof.position.y = 1.4;
  roof.rotation.x = -0.1;
  roof.parent = root;
  roof.material = ice;
  roof.isPickable = false;

  const chimney = MeshBuilder.CreateCylinder("lakeHutChimney", {
    height: 0.35, diameter: 0.12, tessellation: 5,
  }, scene);
  chimney.position.set(-0.3, 1.6, -0.2);
  chimney.parent = root;
  chimney.material = dark;
  chimney.isPickable = false;

  const door = new TransformNode("lakeHutDoorPivot", scene);
  door.parent = root;
  door.position.set(0.6, 0.55, 0.5);

  const doorMesh = MeshBuilder.CreateBox("lakeHutDoor", {
    width: 0.06, height: 0.85, depth: 0.4,
  }, scene);
  doorMesh.position.x = 0.03;
  doorMesh.parent = door;
  doorMesh.material = dark;
  doorMesh.isPickable = false;

  // Window glow
  const window = MeshBuilder.CreateBox("lakeHutWindow", {
    width: 0.25, height: 0.25, depth: 0.04,
  }, scene);
  window.position.set(-0.35, 0.8, 0.51);
  window.parent = root;
  const glow = new StandardMaterial("lakeHutGlowMat", scene);
  glow.diffuseColor = Color3.FromHexString("#ffaa40");
  glow.emissiveColor = Color3.FromHexString("#ff8020").scale(0.45);
  glow.disableLighting = true;
  window.material = glow;
  window.isPickable = false;

  // Ice footing
  const footing = MeshBuilder.CreateCylinder("lakeHutFooting", {
    height: 0.1, diameter: 1.5, tessellation: 10,
  }, scene);
  footing.position.y = 0.05;
  footing.parent = root;
  footing.material = ice;
  footing.isPickable = false;

  return {
    root,
    door,
    nextBangAt: performance.now() + 3500 + Math.random() * 4500,
    bangingUntil: 0,
  };
}

/** Returns true when a nearby door bang just started (for SFX). */
export function updateLakeIceFishingHut(
  refs: LakeIceFishingHutRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceFishingHutProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.door.rotation.y = Math.sin(t * 0.0005) * 0.08;
    return false;
  }

  if (now >= refs.nextBangAt) {
    refs.bangingUntil = now + 550;
    refs.nextBangAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.bangingUntil) {
    const u = 1 - (refs.bangingUntil - now) / 550;
    refs.door.rotation.y = Math.sin(u * Math.PI * 4) * 0.7 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.03 * (1 - u);
  } else {
    refs.door.rotation.y = Math.sin(t * 0.0012) * 0.12;
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
  }

  return cue;
}
