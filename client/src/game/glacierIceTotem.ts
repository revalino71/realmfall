import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Stacked ice totem on the glacier — glyphs pulse with a deep tone. */
const TOTEM = { x: -47, z: 66 };

export function glacierIceTotemProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - TOTEM.x, playerZ - TOTEM.z);
}

/** 0–1 for soft HUD wash near totem pulse. */
export function glacierIceTotemStrength(playerX: number, playerZ: number): number {
  const d = glacierIceTotemProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierIceTotemRefs {
  root: TransformNode;
  segments: Mesh[];
  nextPulseAt: number;
  pulsingUntil: number;
}

/** Three ice blocks stacked with glowing rune faces. */
export function createGlacierIceTotem(scene: Scene): GlacierIceTotemRefs {
  const ice = new StandardMaterial("glacierTotemIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.45);
  ice.alpha = 0.85;

  const rune = new StandardMaterial("glacierTotemRuneMat", scene);
  rune.diffuseColor = Color3.FromHexString("#40e0ff");
  rune.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.45);
  rune.disableLighting = true;

  const root = new TransformNode("glacierIceTotemRoot", scene);
  root.position = new Vector3(TOTEM.x, 0.05, TOTEM.z);
  root.rotation.y = 0.4;

  const sizes = [
    { y: 0.35, w: 0.7, h: 0.55 },
    { y: 0.95, w: 0.55, h: 0.55 },
    { y: 1.5, w: 0.4, h: 0.5 },
  ];

  const segments: Mesh[] = [];
  for (let i = 0; i < sizes.length; i++) {
    const S = sizes[i];
    const block = MeshBuilder.CreateBox(`glacierTotemBlock_${i}`, {
      width: S.w, height: S.h, depth: S.w * 0.85,
    }, scene);
    block.position.y = S.y;
    block.rotation.y = i * 0.25;
    block.parent = root;
    block.material = ice;
    block.isPickable = false;
    segments.push(block);

    const face = MeshBuilder.CreateBox(`glacierTotemRune_${i}`, {
      width: S.w * 0.35, height: S.h * 0.35, depth: 0.03,
    }, scene);
    face.position.set(0, S.y, S.w * 0.42);
    face.parent = root;
    face.material = rune;
    face.isPickable = false;
  }

  // Cap spike
  const cap = MeshBuilder.CreateCylinder("glacierTotemCap", {
    height: 0.4, diameterTop: 0.02, diameterBottom: 0.2, tessellation: 5,
  }, scene);
  cap.position.y = 1.95;
  cap.parent = root;
  cap.material = ice;
  cap.isPickable = false;

  return {
    root,
    segments,
    nextPulseAt: performance.now() + 3500 + Math.random() * 4500,
    pulsingUntil: 0,
  };
}

/** Returns true when a nearby totem pulse just started (for SFX). */
export function updateGlacierIceTotem(
  refs: GlacierIceTotemRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceTotemProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.015;
    return false;
  }

  if (now >= refs.nextPulseAt) {
    refs.pulsingUntil = now + 800;
    refs.nextPulseAt = now + 8000 + Math.random() * 14000;
    if (dist < 14) cue = true;
  }

  if (now < refs.pulsingUntil) {
    const u = 1 - (refs.pulsingUntil - now) / 800;
    refs.root.scaling.y = 1 + Math.sin(u * Math.PI) * 0.06;
    refs.segments.forEach((s, i) => {
      s.rotation.y = i * 0.25 + Math.sin(u * Math.PI * 3 + i) * 0.08 * (1 - u);
      const mat = s.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#90d0f0").scale(0.2 + Math.sin(u * Math.PI) * 0.4);
    });
  } else {
    refs.root.scaling.y = 1;
    refs.root.rotation.z = Math.sin(t * 0.0007) * 0.02;
    refs.segments.forEach((s, i) => {
      s.rotation.y = i * 0.25 + Math.sin(t * 0.0008 + i) * 0.03;
      const mat = s.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
    });
  }

  return cue;
}
