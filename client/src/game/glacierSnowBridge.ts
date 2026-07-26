import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const BRIDGE = { x: -58, z: 70 };

export function glacierSnowBridgeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BRIDGE.x, playerZ - BRIDGE.z);
}

export interface GlacierSnowBridgeRefs {
  root: TransformNode;
  deck: Mesh;
  nextCreakAt: number;
  creakUntil: number;
}

/** Narrow packed-snow bridge over a glacier crack — creaks under wind load. */
export function createGlacierSnowBridge(scene: Scene): GlacierSnowBridgeRefs {
  const snow = new StandardMaterial("glacierSnowBridgeMat", scene);
  snow.diffuseColor = Color3.FromHexString("#c8d8e8");
  snow.emissiveColor = Color3.FromHexString("#8ab0c8").scale(0.12);
  snow.specularColor = Color3.FromHexString("#e8f4ff").scale(0.35);

  const ice = new StandardMaterial("glacierSnowBridgeIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#7aa8c8");
  ice.emissiveColor = Color3.FromHexString("#4a80a0").scale(0.2);
  ice.alpha = 0.85;

  const root = new TransformNode("glacierSnowBridgeRoot", scene);
  root.position = new Vector3(BRIDGE.x, 0.4, BRIDGE.z);
  root.rotation.y = 0.55;

  // Crack under the bridge
  const crack = MeshBuilder.CreateBox("glacierSnowBridgeCrack", {
    width: 1.2, height: 0.8, depth: 3.5,
  }, scene);
  crack.position.y = -0.5;
  crack.parent = root;
  crack.material = ice;
  crack.isPickable = false;

  const deck = MeshBuilder.CreateBox("glacierSnowBridgeDeck", {
    width: 1.8, height: 0.35, depth: 4.2,
  }, scene);
  deck.position.y = 0.15;
  deck.parent = root;
  deck.material = snow;
  deck.isPickable = false;

  // Side lips / rail snow
  for (const side of [-1, 1]) {
    const rail = MeshBuilder.CreateBox(`glacierSnowBridgeRail_${side}`, {
      width: 0.2, height: 0.25, depth: 4.0,
    }, scene);
    rail.position.set(side * 0.85, 0.4, 0);
    rail.parent = root;
    rail.material = snow;
    rail.isPickable = false;
  }

  // Support pillars of ice
  for (const oz of [-1.4, 1.4]) {
    const pillar = MeshBuilder.CreateCylinder(`glacierSnowBridgePillar_${oz}`, {
      height: 1.2, diameterTop: 0.25, diameterBottom: 0.4, tessellation: 6,
    }, scene);
    pillar.position.set(0, -0.4, oz);
    pillar.parent = root;
    pillar.material = ice;
    pillar.isPickable = false;
  }

  return {
    root,
    deck,
    nextCreakAt: performance.now() + 3500 + Math.random() * 5000,
    creakUntil: 0,
  };
}

/** Returns true when a nearby bridge creak just started (for SFX). */
export function updateGlacierSnowBridge(
  refs: GlacierSnowBridgeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierSnowBridgeProximity(playerX, playerZ);
  const onGlacier = playerX < -38 && playerZ > 48;
  const near = onGlacier && dist < 38;

  if (!near) {
    refs.deck.rotation.x = 0;
    refs.root.rotation.z = 0;
    return false;
  }

  if (now >= refs.nextCreakAt) {
    refs.creakUntil = now + 1100;
    refs.nextCreakAt = now + 7000 + Math.random() * 12000;
    if (dist < 16) cue = true;
  }

  if (now < refs.creakUntil) {
    const u = 1 - (refs.creakUntil - now) / 1100;
    // Slow settle groan
    const sag = Math.sin(u * Math.PI) * 0.04;
    refs.deck.position.y = 0.15 - sag;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.02 * (1 - u);
    refs.deck.rotation.x = Math.sin(u * Math.PI * 2) * 0.015 * (1 - u);
  } else {
    const idle = Math.sin(t * 0.0006) * 0.008;
    refs.deck.position.y = 0.15 + idle;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.006;
    refs.deck.rotation.x = Math.cos(t * 0.0004) * 0.005;
  }

  return cue;
}
