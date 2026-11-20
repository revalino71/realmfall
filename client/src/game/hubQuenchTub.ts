import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Quench tub by the anvil — hot steel hisses when dunked. */
const TUB = { x: -4.9, z: 2.8 };

export function hubQuenchTubProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - TUB.x, playerZ - TUB.z);
}

/** 0–1 for soft HUD steam wash near quench. */
export function hubQuenchTubStrength(playerX: number, playerZ: number): number {
  const d = hubQuenchTubProximity(playerX, playerZ);
  return d < 14 ? 1 - d / 14 : 0;
}

export interface HubQuenchTubRefs {
  root: TransformNode;
  blade: TransformNode;
  steam: Mesh;
  nextQuenchAt: number;
  quenchingUntil: number;
}

/** Iron-bound water barrel with a blade that dunks and steams. */
export function createHubQuenchTub(scene: Scene): HubQuenchTubRefs {
  const wood = new StandardMaterial("hubQuenchWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.12);

  const iron = new StandardMaterial("hubQuenchIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#5a5848");
  iron.emissiveColor = Color3.FromHexString("#3a3830").scale(0.1);
  iron.specularColor = Color3.FromHexString("#a0a090").scale(0.3);

  const water = new StandardMaterial("hubQuenchWaterMat", scene);
  water.diffuseColor = Color3.FromHexString("#406080");
  water.emissiveColor = Color3.FromHexString("#204060").scale(0.15);
  water.alpha = 0.75;

  const steel = new StandardMaterial("hubQuenchSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#808890");
  steel.emissiveColor = Color3.FromHexString("#c04020").scale(0.35);
  steel.specularColor = Color3.FromHexString("#d0d8e0").scale(0.5);

  const steamMat = new StandardMaterial("hubQuenchSteamMat", scene);
  steamMat.diffuseColor = Color3.FromHexString("#c0c8d0");
  steamMat.emissiveColor = Color3.FromHexString("#a0a8b0").scale(0.2);
  steamMat.alpha = 0.35;

  const root = new TransformNode("hubQuenchTubRoot", scene);
  root.position = new Vector3(TUB.x, 0, TUB.z);
  root.rotation.y = 0.4;

  const barrel = MeshBuilder.CreateCylinder("hubQuenchBarrel", {
    height: 0.55, diameterTop: 0.55, diameterBottom: 0.6, tessellation: 12,
  }, scene);
  barrel.position.y = 0.3;
  barrel.parent = root;
  barrel.material = wood;
  barrel.isPickable = false;

  for (const y of [0.15, 0.35, 0.5]) {
    const band = MeshBuilder.CreateTorus(`hubQuenchBand_${y}`, {
      diameter: 0.58, thickness: 0.035, tessellation: 14,
    }, scene);
    band.position.y = y;
    band.rotation.x = Math.PI / 2;
    band.parent = root;
    band.material = iron;
    band.isPickable = false;
  }

  const surface = MeshBuilder.CreateCylinder("hubQuenchSurface", {
    height: 0.04, diameter: 0.48, tessellation: 12,
  }, scene);
  surface.position.y = 0.52;
  surface.parent = root;
  surface.material = water;
  surface.isPickable = false;

  const blade = new TransformNode("hubQuenchBladePivot", scene);
  blade.parent = root;
  blade.position.set(0.15, 0.85, 0);

  const bladeMesh = MeshBuilder.CreateBox("hubQuenchBlade", {
    width: 0.08, height: 0.55, depth: 0.04,
  }, scene);
  bladeMesh.position.y = -0.15;
  bladeMesh.parent = blade;
  bladeMesh.material = steel;
  bladeMesh.isPickable = false;

  const hilt = MeshBuilder.CreateBox("hubQuenchHilt", {
    width: 0.06, height: 0.12, depth: 0.12,
  }, scene);
  hilt.position.y = 0.2;
  hilt.parent = blade;
  hilt.material = wood;
  hilt.isPickable = false;

  const steam = MeshBuilder.CreateSphere("hubQuenchSteam", {
    diameter: 0.3, segments: 5,
  }, scene);
  steam.position.set(0, 0.7, 0);
  steam.parent = root;
  steam.material = steamMat;
  steam.isPickable = false;
  steam.scaling.setAll(0.1);

  return {
    root,
    blade,
    steam,
    nextQuenchAt: performance.now() + 3000 + Math.random() * 4000,
    quenchingUntil: 0,
  };
}

/** Returns true when a nearby quench hiss just started (for SFX). */
export function updateHubQuenchTub(
  refs: HubQuenchTubRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubQuenchTubProximity(playerX, playerZ);
  const near = dist < 18;
  const steamMat = refs.steam.material as StandardMaterial;
  const bladeMesh = refs.blade.getChildMeshes().find((m) => m.name === "hubQuenchBlade");
  const steelMat = bladeMesh?.material as StandardMaterial | undefined;

  if (!near) {
    refs.blade.position.y = 0.85;
    refs.steam.scaling.setAll(0.1);
    if (steamMat) steamMat.alpha = 0.1;
    return false;
  }

  if (now >= refs.nextQuenchAt) {
    refs.quenchingUntil = now + 900;
    refs.nextQuenchAt = now + 7000 + Math.random() * 12000;
    if (dist < 10) cue = true;
  }

  if (now < refs.quenchingUntil) {
    const u = 1 - (refs.quenchingUntil - now) / 900;
    refs.blade.position.y = 0.85 - Math.sin(u * Math.PI) * 0.45;
    refs.blade.rotation.z = Math.sin(u * Math.PI * 2) * 0.15 * (1 - u);
    const s = Math.sin(u * Math.PI) * 1.8;
    refs.steam.scaling.set(s, s * 1.4, s);
    refs.steam.position.y = 0.7 + u * 0.35;
    if (steamMat) steamMat.alpha = 0.45 * (1 - u * 0.5);
    if (steelMat) steelMat.emissiveColor = Color3.FromHexString("#c04020").scale(0.35 * (1 - u));
  } else {
    refs.blade.position.y = 0.85 + Math.sin(t * 0.0006) * 0.02;
    refs.blade.rotation.z = 0;
    refs.steam.scaling.setAll(0.1);
    refs.steam.position.y = 0.7;
    if (steamMat) steamMat.alpha = 0.1;
    if (steelMat) steelMat.emissiveColor = Color3.FromHexString("#c04020").scale(0.35);
  }

  return cue;
}
