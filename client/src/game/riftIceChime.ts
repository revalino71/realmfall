import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Hanging ice-shard wind chimes near the rift approach. */
const CHIMES: { x: number; y: number; z: number }[] = [
  { x: -3.5, y: 2.8, z: -28 },
  { x: 2.0, y: 3.1, z: -34 },
  { x: -6.0, y: 2.5, z: -40 },
  { x: 5.5, y: 2.9, z: -46 },
];

export function riftIceChimeProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const c of CHIMES) {
    const d = Math.hypot(playerX - c.x, playerZ - c.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 strength for HUD shimmer near rift ice chimes. */
export function riftIceChimeStrength(playerX: number, playerZ: number): number {
  const d = riftIceChimeProximity(playerX, playerZ);
  return d < 20 ? 1 - d / 20 : 0;
}

export interface RiftIceChimeRefs {
  clusters: {
    root: TransformNode;
    shards: Mesh[];
    phase: number;
    nextRingAt: number;
    ringingUntil: number;
  }[];
}

/** Crystal ice shards that tinkle in the rift wind. */
export function createRiftIceChime(scene: Scene): RiftIceChimeRefs {
  const ice = new StandardMaterial("riftIceChimeMat", scene);
  ice.diffuseColor = Color3.FromHexString("#80c8e8");
  ice.emissiveColor = Color3.FromHexString("#40a0d0").scale(0.35);
  ice.specularColor = Color3.FromHexString("#e0f8ff").scale(0.65);
  ice.specularPower = 72;
  ice.alpha = 0.82;

  const cord = new StandardMaterial("riftIceChimeCordMat", scene);
  cord.diffuseColor = Color3.FromHexString("#6a8090");
  cord.emissiveColor = Color3.FromHexString("#3a5060").scale(0.15);

  const clusters: RiftIceChimeRefs["clusters"] = [];

  CHIMES.forEach((c, i) => {
    const root = new TransformNode(`riftIceChimeRoot_${i}`, scene);
    root.position = new Vector3(c.x, c.y, c.z);

    const bar = MeshBuilder.CreateBox(`riftIceChimeBar_${i}`, {
      width: 0.55, height: 0.05, depth: 0.05,
    }, scene);
    bar.parent = root;
    bar.material = cord;
    bar.isPickable = false;

    const shards: Mesh[] = [];
    for (let s = 0; s < 4; s++) {
      const string = MeshBuilder.CreateCylinder(`riftIceChimeString_${i}_${s}`, {
        height: 0.25 + s * 0.08, diameter: 0.015, tessellation: 4,
      }, scene);
      string.position.set(-0.2 + s * 0.13, -0.15 - s * 0.04, 0);
      string.parent = root;
      string.material = cord;
      string.isPickable = false;

      const shard = MeshBuilder.CreateCylinder(`riftIceChimeShard_${i}_${s}`, {
        height: 0.22 + (s % 2) * 0.08,
        diameterTop: 0.02,
        diameterBottom: 0.09,
        tessellation: 5,
      }, scene);
      shard.position.set(-0.2 + s * 0.13, -0.35 - s * 0.06, 0);
      shard.parent = root;
      shard.material = ice;
      shard.isPickable = false;
      shards.push(shard);
    }

    clusters.push({
      root,
      shards,
      phase: Math.random() * Math.PI * 2,
      nextRingAt: performance.now() + 2500 + Math.random() * 4000 + i * 900,
      ringingUntil: 0,
    });
  });

  return { clusters };
}

/** Returns true when a nearby chime ring just started (for SFX). */
export function updateRiftIceChime(
  refs: RiftIceChimeRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let cue = false;
  const now = performance.now();
  const nearRift = playerZ < -18;

  for (const c of refs.clusters) {
    const dist = Math.hypot(c.root.position.x - playerX, c.root.position.z - playerZ);
    const near = nearRift && dist < 38;
    c.root.setEnabled(near);
    if (!near) continue;

    if (now >= c.nextRingAt) {
      c.ringingUntil = now + 900;
      c.nextRingAt = now + (gust > 1.2 ? 3500 : 7000) + Math.random() * 9000;
      if (dist < 16) cue = true;
    }

    const sway = Math.sin(t * 0.0018 + c.phase) * 0.12 * gust;
    c.root.rotation.z = sway;
    c.root.rotation.x = Math.cos(t * 0.0014 + c.phase) * 0.06 * gust;

    if (now < c.ringingUntil) {
      const u = 1 - (c.ringingUntil - now) / 900;
      c.shards.forEach((shard, si) => {
        shard.rotation.y = Math.sin(u * Math.PI * 4 + si) * 0.35 * (1 - u);
        shard.rotation.z = Math.sin(u * Math.PI * 5 + si * 0.7) * 0.2 * (1 - u);
        const mat = shard.material as StandardMaterial;
        if (mat) {
          mat.emissiveColor = Color3.FromHexString("#40a0d0").scale(0.35 + (1 - u) * 0.35);
        }
      });
    } else {
      c.shards.forEach((shard, si) => {
        shard.rotation.y = Math.sin(t * 0.002 + c.phase + si) * 0.08;
        shard.rotation.z = Math.cos(t * 0.0015 + si) * 0.05;
        const mat = shard.material as StandardMaterial;
        if (mat) {
          mat.emissiveColor = Color3.FromHexString("#40a0d0").scale(0.35);
        }
      });
    }
  }

  return cue;
}
