import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Stash of ice picks wedged in a snow bank — metal clinks when the wind shifts. */
const CACHE = { x: -59.5, z: 68.5 };

export function glacierPickCacheProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CACHE.x, playerZ - CACHE.z);
}

/** 0–1 for soft HUD steel flash near pick cache. */
export function glacierPickCacheStrength(playerX: number, playerZ: number): number {
  const d = glacierPickCacheProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierPickCacheRefs {
  root: TransformNode;
  picks: TransformNode[];
  nextClinkAt: number;
  clinkingUntil: number;
}

/** Bundle of ice picks in a snow crate — distinct from lone pickaxe prop. */
export function createGlacierPickCache(scene: Scene): GlacierPickCacheRefs {
  const wood = new StandardMaterial("glacierPickCacheWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const steel = new StandardMaterial("glacierPickCacheSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.45);

  const snow = new StandardMaterial("glacierPickCacheSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.2);

  const root = new TransformNode("glacierPickCacheRoot", scene);
  root.position = new Vector3(CACHE.x, 0.1, CACHE.z);
  root.rotation.y = -0.7;

  // Snow bank / crate
  const crate = MeshBuilder.CreateBox("glacierPickCacheCrate", {
    width: 0.7, height: 0.35, depth: 0.5,
  }, scene);
  crate.position.y = 0.18;
  crate.parent = root;
  crate.material = wood;
  crate.isPickable = false;

  const drift = MeshBuilder.CreateSphere("glacierPickCacheDrift", {
    diameter: 0.9, segments: 6,
  }, scene);
  drift.position.set(0, 0.15, 0.1);
  drift.scaling.set(1, 0.45, 0.8);
  drift.parent = root;
  drift.material = snow;
  drift.isPickable = false;

  const picks: TransformNode[] = [];
  const layouts = [
    { x: -0.15, z: 0.05, rotX: 0.35, rotZ: -0.2 },
    { x: 0.05, z: -0.05, rotX: 0.45, rotZ: 0.1 },
    { x: 0.2, z: 0.08, rotX: 0.3, rotZ: 0.25 },
  ] as const;

  for (let i = 0; i < layouts.length; i++) {
    const L = layouts[i];
    const pick = new TransformNode(`glacierPickCachePick_${i}`, scene);
    pick.parent = root;
    pick.position.set(L.x, 0.35, L.z);
    pick.rotation.x = L.rotX;
    pick.rotation.z = L.rotZ;

    const shaft = MeshBuilder.CreateCylinder(`glacierPickCacheShaft_${i}`, {
      height: 0.85, diameter: 0.05, tessellation: 5,
    }, scene);
    shaft.position.y = 0.3;
    shaft.parent = pick;
    shaft.material = wood;
    shaft.isPickable = false;

    const head = MeshBuilder.CreateBox(`glacierPickCacheHead_${i}`, {
      width: 0.28, height: 0.06, depth: 0.08,
    }, scene);
    head.position.y = 0.75;
    head.parent = pick;
    head.material = steel;
    head.isPickable = false;

    const tip = MeshBuilder.CreateCylinder(`glacierPickCacheTip_${i}`, {
      height: 0.18, diameterTop: 0.01, diameterBottom: 0.05, tessellation: 4,
    }, scene);
    tip.position.set(0.16, 0.75, 0);
    tip.rotation.z = -Math.PI / 2;
    tip.parent = pick;
    tip.material = steel;
    tip.isPickable = false;

    picks.push(pick);
  }

  return {
    root,
    picks,
    nextClinkAt: performance.now() + 3500 + Math.random() * 4500,
    clinkingUntil: 0,
  };
}

/** Returns true when a nearby pick clink just started (for SFX). */
export function updateGlacierPickCache(
  refs: GlacierPickCacheRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierPickCacheProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.picks.forEach((p, i) => {
      p.rotation.x = 0.35 + i * 0.05 + Math.sin(t * 0.0004 + i) * 0.01;
    });
    return false;
  }

  if (now >= refs.nextClinkAt) {
    refs.clinkingUntil = now + 650;
    refs.nextClinkAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.clinkingUntil) {
    const u = 1 - (refs.clinkingUntil - now) / 650;
    refs.picks.forEach((p, i) => {
      p.rotation.z = (i - 1) * 0.15 + Math.sin(u * Math.PI * 6 + i) * 0.12 * (1 - u);
      p.position.y = 0.35 + Math.abs(Math.sin(u * Math.PI * 4 + i)) * 0.04 * (1 - u);
    });
  } else {
    refs.picks.forEach((p, i) => {
      p.rotation.z = (i - 1) * 0.15 + Math.sin(t * 0.001 + i) * 0.03;
      p.position.y = 0.35;
      p.rotation.x = 0.35 + i * 0.05 + Math.sin(t * 0.0008 + i) * 0.02;
    });
  }

  return cue;
}
