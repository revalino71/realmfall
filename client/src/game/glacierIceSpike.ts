import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Jagged ice spike cluster that rings when wind shears the tips. */
const SPIKE = { x: -63, z: 80 };

export function glacierIceSpikeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SPIKE.x, playerZ - SPIKE.z);
}

/** 0–1 for soft HUD glint near ringing spikes. */
export function glacierIceSpikeStrength(playerX: number, playerZ: number): number {
  const d = glacierIceSpikeProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierIceSpikeRefs {
  root: TransformNode;
  spikes: Mesh[];
  nextRingAt: number;
  ringingUntil: number;
}

/** Cluster of translucent ice spikes with wind-shiver animation. */
export function createGlacierIceSpike(scene: Scene): GlacierIceSpikeRefs {
  const ice = new StandardMaterial("glacierIceSpikeMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a8d0e8");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.55);
  ice.alpha = 0.82;

  const deep = new StandardMaterial("glacierIceSpikeDeepMat", scene);
  deep.diffuseColor = Color3.FromHexString("#6890b0");
  deep.emissiveColor = Color3.FromHexString("#306080").scale(0.2);
  deep.alpha = 0.9;

  const root = new TransformNode("glacierIceSpikeRoot", scene);
  root.position = new Vector3(SPIKE.x, 0.05, SPIKE.z);

  const layout: { x: number; z: number; h: number; d: number; deep?: boolean }[] = [
    { x: 0, z: 0, h: 1.8, d: 0.28 },
    { x: 0.45, z: 0.2, h: 1.2, d: 0.18 },
    { x: -0.4, z: 0.15, h: 1.4, d: 0.2 },
    { x: 0.2, z: -0.35, h: 0.9, d: 0.14, deep: true },
    { x: -0.25, z: -0.3, h: 1.05, d: 0.16, deep: true },
  ];

  const spikes: Mesh[] = [];
  for (let i = 0; i < layout.length; i++) {
    const L = layout[i];
    const spike = MeshBuilder.CreateCylinder(`glacierIceSpike_${i}`, {
      height: L.h,
      diameterTop: 0.02,
      diameterBottom: L.d,
      tessellation: 5,
    }, scene);
    spike.position.set(L.x, L.h * 0.5, L.z);
    spike.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    spike.rotation.x = (i % 3 - 1) * 0.06;
    spike.parent = root;
    spike.material = L.deep ? deep : ice;
    spike.isPickable = false;
    spikes.push(spike);
  }

  // Base rime mound
  const base = MeshBuilder.CreateSphere("glacierIceSpikeBase", {
    diameter: 1.1, segments: 6,
  }, scene);
  base.position.y = 0.12;
  base.scaling.y = 0.35;
  base.parent = root;
  base.material = ice;
  base.isPickable = false;

  return {
    root,
    spikes,
    nextRingAt: performance.now() + 3200 + Math.random() * 4500,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby spike ring just started (for SFX). */
export function updateGlacierIceSpike(
  refs: GlacierIceSpikeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceSpikeProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.spikes.forEach((s, i) => {
      s.rotation.z = Math.sin(t * 0.0004 + i) * 0.03;
    });
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 550;
    refs.nextRingAt = now + 7000 + Math.random() * 12000;
    if (dist < 14) cue = true;
  }

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 550;
    refs.spikes.forEach((s, i) => {
      s.rotation.z = Math.sin(u * Math.PI * 6 + i) * 0.1 * (1 - u);
      s.rotation.x = Math.sin(u * Math.PI * 5 + i * 0.7) * 0.06 * (1 - u);
      const mat = s.material as StandardMaterial;
      if (mat) {
        mat.emissiveColor = Color3.FromHexString("#90d0f0").scale(0.2 + Math.sin(u * Math.PI) * 0.35);
      }
    });
  } else {
    refs.spikes.forEach((s, i) => {
      s.rotation.z = Math.sin(t * 0.0009 + i) * 0.04;
      s.rotation.x = Math.sin(t * 0.0007 + i * 0.5) * 0.025;
      const mat = s.material as StandardMaterial;
      if (mat) {
        const base = s.name.includes("Deep") || i >= 3
          ? Color3.FromHexString("#306080").scale(0.2)
          : Color3.FromHexString("#60a0c8").scale(0.22);
        mat.emissiveColor = base;
      }
    });
  }

  return cue;
}
