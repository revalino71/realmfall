import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Copper kettle lid on the hearth shelf — rattles when steam lifts it. */
const LID = { x: -1.4, z: 6.1 };

export function hubKettleLidProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LID.x, playerZ - LID.z);
}

/** 0–1 for soft HUD copper wash near kettle lid. */
export function hubKettleLidStrength(playerX: number, playerZ: number): number {
  const d = hubKettleLidProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubKettleLidRefs {
  root: TransformNode;
  lid: TransformNode;
  nextRattleAt: number;
  rattlingUntil: number;
}

/** Small copper pot with a bouncing lid — distinct from tavern kettle steam. */
export function createHubKettleLid(scene: Scene): HubKettleLidRefs {
  const copper = new StandardMaterial("hubKettleLidCopperMat", scene);
  copper.diffuseColor = Color3.FromHexString("#b06840");
  copper.emissiveColor = Color3.FromHexString("#804020").scale(0.2);
  copper.specularColor = Color3.FromHexString("#e0a060").scale(0.45);

  const wood = new StandardMaterial("hubKettleLidWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const steamMat = new StandardMaterial("hubKettleLidSteamMat", scene);
  steamMat.diffuseColor = Color3.FromHexString("#c0c8d0");
  steamMat.emissiveColor = Color3.FromHexString("#a0a8b0").scale(0.15);
  steamMat.alpha = 0.3;

  const root = new TransformNode("hubKettleLidRoot", scene);
  root.position = new Vector3(LID.x, 0, LID.z);
  root.rotation.y = 0.25;

  const shelf = MeshBuilder.CreateBox("hubKettleLidShelf", {
    width: 0.45, height: 0.05, depth: 0.35,
  }, scene);
  shelf.position.y = 0.7;
  shelf.parent = root;
  shelf.material = wood;
  shelf.isPickable = false;

  const pot = MeshBuilder.CreateCylinder("hubKettleLidPot", {
    height: 0.28, diameterTop: 0.28, diameterBottom: 0.32, tessellation: 12,
  }, scene);
  pot.position.y = 0.88;
  pot.parent = root;
  pot.material = copper;
  pot.isPickable = false;

  const handle = MeshBuilder.CreateTorus("hubKettleLidHandle", {
    diameter: 0.22, thickness: 0.025, tessellation: 10,
  }, scene);
  handle.position.y = 1.05;
  handle.rotation.x = Math.PI / 2;
  handle.parent = root;
  handle.material = copper;
  handle.isPickable = false;

  const lid = new TransformNode("hubKettleLidPivot", scene);
  lid.parent = root;
  lid.position.set(0, 1.02, 0);

  const lidMesh = MeshBuilder.CreateCylinder("hubKettleLidDisk", {
    height: 0.04, diameter: 0.3, tessellation: 12,
  }, scene);
  lidMesh.parent = lid;
  lidMesh.material = copper;
  lidMesh.isPickable = false;

  const knob = MeshBuilder.CreateSphere("hubKettleLidKnob", {
    diameter: 0.06, segments: 6,
  }, scene);
  knob.position.y = 0.05;
  knob.parent = lid;
  knob.material = wood;
  knob.isPickable = false;

  const steam = MeshBuilder.CreateSphere("hubKettleLidSteam", {
    diameter: 0.15, segments: 4,
  }, scene);
  steam.position.y = 1.15;
  steam.parent = root;
  steam.material = steamMat;
  steam.isPickable = false;
  steam.scaling.setAll(0.2);

  return {
    root,
    lid,
    nextRattleAt: performance.now() + 3000 + Math.random() * 4000,
    rattlingUntil: 0,
  };
}

/** Returns true when a nearby lid rattle just started (for SFX). */
export function updateHubKettleLid(
  refs: HubKettleLidRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubKettleLidProximity(playerX, playerZ);
  const near = dist < 18;
  const steam = refs.root.getChildMeshes().find((m) => m.name === "hubKettleLidSteam");
  const steamMat = steam?.material as StandardMaterial | undefined;

  if (!near) {
    refs.lid.position.y = 1.02;
    refs.lid.rotation.z = 0;
    if (steam) steam.scaling.setAll(0.2);
    return false;
  }

  if (now >= refs.nextRattleAt) {
    refs.rattlingUntil = now + 750;
    refs.nextRattleAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.rattlingUntil) {
    const u = 1 - (refs.rattlingUntil - now) / 750;
    refs.lid.position.y = 1.02 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.08 * (1 - u * 0.3);
    refs.lid.rotation.z = Math.sin(u * Math.PI * 6) * 0.12 * (1 - u);
    refs.lid.rotation.x = Math.sin(u * Math.PI * 4) * 0.06 * (1 - u);
    if (steam) {
      const s = 0.2 + Math.sin(u * Math.PI) * 1.5;
      steam.scaling.set(s, s * 1.3, s);
      steam.position.y = 1.15 + u * 0.2;
    }
    if (steamMat) steamMat.alpha = 0.4 * (1 - u * 0.5);
  } else {
    refs.lid.position.y = 1.02 + Math.sin(t * 0.003) * 0.01;
    refs.lid.rotation.z = Math.sin(t * 0.001) * 0.02;
    refs.lid.rotation.x = 0;
    if (steam) {
      steam.scaling.setAll(0.2 + Math.sin(t * 0.004) * 0.05);
      steam.position.y = 1.15;
    }
    if (steamMat) steamMat.alpha = 0.25;
  }

  return cue;
}
