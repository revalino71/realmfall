import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Trail marker cairn of stacked stones — wind knocks a pebble free. */
const CAIRN = { x: -50, z: 68 };

export function glacierSnowCairnProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CAIRN.x, playerZ - CAIRN.z);
}

/** 0–1 for soft HUD wash near cairn clack. */
export function glacierSnowCairnStrength(playerX: number, playerZ: number): number {
  const d = glacierSnowCairnProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierSnowCairnRefs {
  root: TransformNode;
  top: Mesh;
  nextClackAt: number;
  clackingUntil: number;
}

/** Frosted stone stack with a loose top pebble that shifts. */
export function createGlacierSnowCairn(scene: Scene): GlacierSnowCairnRefs {
  const stone = new StandardMaterial("glacierCairnStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#6a6870");
  stone.emissiveColor = Color3.FromHexString("#3a3840").scale(0.12);

  const ice = new StandardMaterial("glacierCairnIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.18);
  ice.alpha = 0.75;

  const root = new TransformNode("glacierSnowCairnRoot", scene);
  root.position = new Vector3(CAIRN.x, 0, CAIRN.z);

  const sizes = [
    { y: 0.15, d: 0.7, deep: false },
    { y: 0.4, d: 0.55, deep: false },
    { y: 0.62, d: 0.4, deep: true },
    { y: 0.8, d: 0.28, deep: false },
  ];

  for (let i = 0; i < sizes.length; i++) {
    const S = sizes[i];
    const rock = MeshBuilder.CreateSphere(`glacierCairnRock_${i}`, {
      diameter: S.d, segments: 6,
    }, scene);
    rock.scaling.y = 0.55;
    rock.position.y = S.y;
    rock.rotation.y = i * 0.7;
    rock.parent = root;
    rock.material = S.deep ? ice : stone;
    rock.isPickable = false;
  }

  const top = MeshBuilder.CreateSphere("glacierCairnTop", {
    diameter: 0.18, segments: 5,
  }, scene);
  top.position.y = 0.98;
  top.parent = root;
  top.material = ice;
  top.isPickable = false;

  // Snow collar
  const collar = MeshBuilder.CreateCylinder("glacierCairnCollar", {
    height: 0.08, diameter: 0.9, tessellation: 10,
  }, scene);
  collar.position.y = 0.04;
  collar.parent = root;
  collar.material = ice;
  collar.isPickable = false;

  return {
    root,
    top,
    nextClackAt: performance.now() + 3500 + Math.random() * 4500,
    clackingUntil: 0,
  };
}

/** Returns true when a nearby cairn pebble clack just started (for SFX). */
export function updateGlacierSnowCairn(
  refs: GlacierSnowCairnRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierSnowCairnProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.top.position.x = 0;
    refs.top.rotation.z = Math.sin(t * 0.0004) * 0.05;
    return false;
  }

  if (now >= refs.nextClackAt) {
    refs.clackingUntil = now + 500;
    refs.nextClackAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.clackingUntil) {
    const u = 1 - (refs.clackingUntil - now) / 500;
    refs.top.position.x = Math.sin(u * Math.PI) * 0.12;
    refs.top.position.y = 0.98 + Math.sin(u * Math.PI) * 0.08;
    refs.top.rotation.z = Math.sin(u * Math.PI * 4) * 0.4 * (1 - u);
    refs.root.rotation.z = Math.sin(u * Math.PI * 2) * 0.03 * (1 - u);
  } else {
    refs.top.position.x += (0 - refs.top.position.x) * 0.08;
    refs.top.position.y = 0.98;
    refs.top.rotation.z = Math.sin(t * 0.0008) * 0.06;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.015;
  }

  return cue;
}
