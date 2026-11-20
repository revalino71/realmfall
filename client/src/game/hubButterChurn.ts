import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden butter churn by the chicken yard — dash plunges with a creamy thump. */
const CHURN = { x: 6.5, z: 5.0 };

export function hubButterChurnProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CHURN.x, playerZ - CHURN.z);
}

export interface HubButterChurnRefs {
  root: TransformNode;
  dasher: TransformNode;
  nextChurnAt: number;
  churningUntil: number;
}

/** Barrel churn with vertical dasher that plunges on cue. */
export function createHubButterChurn(scene: Scene): HubButterChurnRefs {
  const wood = new StandardMaterial("hubChurnWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a4a28");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const band = new StandardMaterial("hubChurnBandMat", scene);
  band.diffuseColor = Color3.FromHexString("#5a5848");
  band.emissiveColor = Color3.FromHexString("#3a3830").scale(0.1);
  band.specularColor = Color3.FromHexString("#a0a090").scale(0.3);

  const cream = new StandardMaterial("hubChurnCreamMat", scene);
  cream.diffuseColor = Color3.FromHexString("#e8d8b0");
  cream.emissiveColor = Color3.FromHexString("#c0a870").scale(0.12);

  const root = new TransformNode("hubButterChurnRoot", scene);
  root.position = new Vector3(CHURN.x, 0, CHURN.z);

  const barrel = MeshBuilder.CreateCylinder("hubChurnBarrel", {
    height: 0.85, diameterTop: 0.42, diameterBottom: 0.48, tessellation: 12,
  }, scene);
  barrel.position.y = 0.5;
  barrel.parent = root;
  barrel.material = wood;
  barrel.isPickable = false;

  for (const y of [0.25, 0.55, 0.8]) {
    const ring = MeshBuilder.CreateTorus(`hubChurnBand_${y}`, {
      diameter: 0.46, thickness: 0.035, tessellation: 14,
    }, scene);
    ring.position.y = y;
    ring.rotation.x = Math.PI / 2;
    ring.parent = root;
    ring.material = band;
    ring.isPickable = false;
  }

  const lid = MeshBuilder.CreateCylinder("hubChurnLid", {
    height: 0.08, diameter: 0.4, tessellation: 10,
  }, scene);
  lid.position.y = 0.96;
  lid.parent = root;
  lid.material = wood;
  lid.isPickable = false;

  const dasher = new TransformNode("hubChurnDasherPivot", scene);
  dasher.parent = root;
  dasher.position.set(0, 1.05, 0);

  const pole = MeshBuilder.CreateCylinder("hubChurnPole", {
    height: 0.7, diameter: 0.05, tessellation: 6,
  }, scene);
  pole.position.y = 0.2;
  pole.parent = dasher;
  pole.material = wood;
  pole.isPickable = false;

  const handle = MeshBuilder.CreateBox("hubChurnHandle", {
    width: 0.28, height: 0.04, depth: 0.06,
  }, scene);
  handle.position.y = 0.55;
  handle.parent = dasher;
  handle.material = wood;
  handle.isPickable = false;

  const splash = MeshBuilder.CreateCylinder("hubChurnSplash", {
    height: 0.03, diameter: 0.2, tessellation: 8,
  }, scene);
  splash.position.y = 0.92;
  splash.parent = root;
  splash.material = cream;
  splash.isPickable = false;
  splash.scaling.setAll(0.01);

  return {
    root,
    dasher,
    nextChurnAt: performance.now() + 2800 + Math.random() * 4000,
    churningUntil: 0,
  };
}

/** Returns true when a nearby churn plunge just started (for SFX). */
export function updateHubButterChurn(
  refs: HubButterChurnRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubButterChurnProximity(playerX, playerZ);
  const near = dist < 20;

  const splash = refs.root.getChildMeshes().find((m) => m.name === "hubChurnSplash");

  if (!near) {
    refs.dasher.position.y = 1.05;
    if (splash) splash.scaling.setAll(0.01);
    return false;
  }

  if (now >= refs.nextChurnAt) {
    refs.churningUntil = now + 700;
    refs.nextChurnAt = now + 5500 + Math.random() * 10000;
    if (dist < 10) cue = true;
  }

  if (now < refs.churningUntil) {
    const u = 1 - (refs.churningUntil - now) / 700;
    const plunge = Math.sin(u * Math.PI) * 0.22;
    refs.dasher.position.y = 1.05 - plunge;
    refs.dasher.rotation.y = u * Math.PI * 0.4;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.025 * (1 - u);
    if (splash) {
      const s = Math.sin(u * Math.PI) * 1.4;
      splash.scaling.set(s, 1, s);
    }
  } else {
    refs.dasher.position.y = 1.05 + Math.sin(t * 0.0008) * 0.02;
    refs.dasher.rotation.y = Math.sin(t * 0.0005) * 0.15;
    refs.root.rotation.z = 0;
    if (splash) splash.scaling.setAll(0.01);
  }

  return cue;
}
