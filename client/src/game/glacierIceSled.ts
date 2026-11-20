import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Abandoned ice sled on the glacier shelf — runners scrape when the wind shifts. */
const SLED = { x: -57, z: 63 };

export function glacierIceSledProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SLED.x, playerZ - SLED.z);
}

/** 0–1 for soft HUD ice flash near glacier sled. */
export function glacierIceSledStrength(playerX: number, playerZ: number): number {
  const d = glacierIceSledProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierIceSledRefs {
  root: TransformNode;
  runners: Mesh[];
  nextScrapeAt: number;
  scrapingUntil: number;
}

/** Wooden sled with ice-crusted runners — distinct from outskirts sled run. */
export function createGlacierIceSled(scene: Scene): GlacierIceSledRefs {
  const wood = new StandardMaterial("glacierSledWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const ice = new StandardMaterial("glacierSledIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  ice.alpha = 0.85;

  const rope = new StandardMaterial("glacierSledRopeMat", scene);
  rope.diffuseColor = Color3.FromHexString("#806040");
  rope.emissiveColor = Color3.FromHexString("#403020").scale(0.1);

  const root = new TransformNode("glacierIceSledRoot", scene);
  root.position = new Vector3(SLED.x, 0.05, SLED.z);
  root.rotation.y = 0.9;

  // Deck
  const deck = MeshBuilder.CreateBox("glacierSledDeck", {
    width: 0.7, height: 0.08, depth: 1.4,
  }, scene);
  deck.position.y = 0.28;
  deck.parent = root;
  deck.material = wood;
  deck.isPickable = false;

  // Side rails
  for (const ox of [-0.32, 0.32]) {
    const rail = MeshBuilder.CreateBox(`glacierSledRail_${ox}`, {
      width: 0.06, height: 0.18, depth: 1.35,
    }, scene);
    rail.position.set(ox, 0.38, 0);
    rail.parent = root;
    rail.material = wood;
    rail.isPickable = false;
  }

  // Cross braces
  for (const oz of [-0.4, 0.1, 0.5]) {
    const brace = MeshBuilder.CreateBox(`glacierSledBrace_${oz}`, {
      width: 0.65, height: 0.05, depth: 0.06,
    }, scene);
    brace.position.set(0, 0.22, oz);
    brace.parent = root;
    brace.material = wood;
    brace.isPickable = false;
  }

  const runners: Mesh[] = [];
  for (const ox of [-0.28, 0.28]) {
    const runner = MeshBuilder.CreateBox(`glacierSledRunner_${ox}`, {
      width: 0.08, height: 0.1, depth: 1.5,
    }, scene);
    runner.position.set(ox, 0.08, 0);
    runner.parent = root;
    runner.material = ice;
    runner.isPickable = false;
    runners.push(runner);

    // Tip curl
    const tip = MeshBuilder.CreateBox(`glacierSledTip_${ox}`, {
      width: 0.08, height: 0.18, depth: 0.12,
    }, scene);
    tip.position.set(ox, 0.18, 0.78);
    tip.rotation.x = -0.6;
    tip.parent = root;
    tip.material = ice;
    tip.isPickable = false;
  }

  // Tow rope loop
  const tow = MeshBuilder.CreateTorus("glacierSledTow", {
    diameter: 0.25, thickness: 0.03, tessellation: 10,
  }, scene);
  tow.position.set(0, 0.4, -0.75);
  tow.rotation.x = Math.PI / 2;
  tow.parent = root;
  tow.material = rope;
  tow.isPickable = false;

  // Cargo crate
  const crate = MeshBuilder.CreateBox("glacierSledCrate", {
    width: 0.4, height: 0.3, depth: 0.45,
  }, scene);
  crate.position.set(0, 0.48, -0.1);
  crate.parent = root;
  crate.material = wood;
  crate.isPickable = false;

  return {
    root,
    runners,
    nextScrapeAt: performance.now() + 3500 + Math.random() * 4500,
    scrapingUntil: 0,
  };
}

/** Returns true when a nearby sled scrape just started (for SFX). */
export function updateGlacierIceSled(
  refs: GlacierIceSledRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceSledProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.01;
    return false;
  }

  if (now >= refs.nextScrapeAt) {
    refs.scrapingUntil = now + 700;
    refs.nextScrapeAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.scrapingUntil) {
    const u = 1 - (refs.scrapingUntil - now) / 700;
    refs.root.position.z = SLED.z + Math.sin(u * Math.PI * 3) * 0.06 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.04 * (1 - u);
    refs.runners.forEach((r, i) => {
      const mat = r.material as StandardMaterial;
      if (mat) {
        mat.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22 + Math.sin(u * Math.PI) * 0.25);
      }
      r.position.y = 0.08 + Math.sin(u * Math.PI * 5 + i) * 0.015 * (1 - u);
    });
  } else {
    refs.root.position.z = SLED.z;
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.015;
    refs.runners.forEach((r) => {
      r.position.y = 0.08;
      const mat = r.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
    });
  }

  return cue;
}
