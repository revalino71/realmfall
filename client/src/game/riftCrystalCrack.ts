import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Mesh, Vector3,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Unstable rift crystals that crack and spit shards. */
const CRYSTALS: { x: number; z: number }[] = [
  { x: 4.5, z: -55 },
  { x: -5.5, z: -68 },
  { x: 1.0, z: -74 },
];

export function riftCrystalCrackProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const c of CRYSTALS) {
    const d = Math.hypot(playerX - c.x, playerZ - c.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 for HUD flash near cracking crystals. */
export function riftCrystalCrackStrength(playerX: number, playerZ: number): number {
  const d = riftCrystalCrackProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface RiftCrystalCrackRefs {
  crystals: {
    mesh: Mesh;
    phase: number;
    nextCrackAt: number;
    crackingUntil: number;
  }[];
  sparks: ParticleSystem[];
}

/** Jagged cyan crystals that occasionally fracture with a sharp crack. */
export function createRiftCrystalCrack(scene: Scene): RiftCrystalCrackRefs {
  const crystals: RiftCrystalCrackRefs["crystals"] = [];
  const sparks: ParticleSystem[] = [];

  CRYSTALS.forEach((c, i) => {
    const mat = new StandardMaterial(`riftCrystalCrackMat_${i}`, scene);
    mat.diffuseColor = Color3.FromHexString("#40c8e8");
    mat.emissiveColor = Color3.FromHexString("#20a0d0").scale(0.4);
    mat.specularColor = Color3.FromHexString("#a0f0ff").scale(0.6);
    mat.specularPower = 64;
    mat.alpha = 0.88;

    const mesh = MeshBuilder.CreatePolyhedron(`riftCrystalCrack_${i}`, {
      type: 0, size: 0.4 + (i % 2) * 0.1,
    }, scene);
    mesh.position.set(c.x, 0.55 + (i % 2) * 0.15, c.z);
    mesh.rotation.y = i * 0.9;
    mesh.rotation.z = 0.15;
    mesh.scaling.set(0.7, 1.4, 0.7);
    mesh.material = mat;
    mesh.isPickable = false;

    // Smaller shard cluster at base
    const shard = MeshBuilder.CreatePolyhedron(`riftCrystalShard_${i}`, {
      type: 2, size: 0.18,
    }, scene);
    shard.position.set(c.x + 0.25, 0.2, c.z - 0.1);
    shard.rotation.y = i * 1.3;
    const shardMat = new StandardMaterial(`riftCrystalShardMat_${i}`, scene);
    shardMat.diffuseColor = Color3.FromHexString("#60d0f0");
    shardMat.emissiveColor = Color3.FromHexString("#30b0e0").scale(0.35);
    shardMat.alpha = 0.8;
    shard.material = shardMat;
    shard.isPickable = false;

    const ps = new ParticleSystem(`riftCrystalSparks_${i}`, 40, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(c.x, 0.8, c.z);
    ps.minEmitBox = new Vector3(-0.15, 0, -0.15);
    ps.maxEmitBox = new Vector3(0.15, 0.3, 0.15);
    ps.color1 = new Color4(0.4, 0.9, 1, 0.7);
    ps.color2 = new Color4(0.7, 0.4, 1, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.12;
    ps.minLifeTime = 0.3;
    ps.maxLifeTime = 0.8;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, -1.5, 0);
    ps.direction1 = new Vector3(-0.4, 0.8, -0.4);
    ps.direction2 = new Vector3(0.4, 1.6, 0.4);
    ps.minEmitPower = 0.4;
    ps.maxEmitPower = 1.2;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    sparks.push(ps);

    crystals.push({
      mesh,
      phase: Math.random() * Math.PI * 2,
      nextCrackAt: performance.now() + 4000 + Math.random() * 6000 + i * 2000,
      crackingUntil: 0,
    });
  });

  return { crystals, sparks };
}

/** Returns true when a nearby crystal crack just started (for SFX). */
export function updateRiftCrystalCrack(
  refs: RiftCrystalCrackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  refs.crystals.forEach((c, i) => {
    const dist = Math.hypot(playerX - c.mesh.position.x, playerZ - c.mesh.position.z);
    const near = dist < 24;
    const mat = c.mesh.material as StandardMaterial;

    c.mesh.rotation.y += 0.0003;
    c.mesh.position.y = 0.55 + (i % 2) * 0.15 + Math.sin(t * 0.0015 + c.phase) * 0.03;

    if (!near) {
      refs.sparks[i]!.emitRate = 0;
      if (mat) mat.emissiveColor = Color3.FromHexString("#20a0d0").scale(0.3);
      return;
    }

    if (now >= c.nextCrackAt) {
      c.crackingUntil = now + 500;
      c.nextCrackAt = now + 8000 + Math.random() * 14000;
      if (dist < 14) cue = true;
    }

    if (now < c.crackingUntil) {
      const u = 1 - (c.crackingUntil - now) / 500;
      const shake = Math.sin(u * Math.PI * 12) * 0.04 * (1 - u);
      c.mesh.rotation.z = 0.15 + shake;
      c.mesh.scaling.set(0.7 + shake, 1.4 + Math.sin(u * Math.PI) * 0.15, 0.7 + shake);
      refs.sparks[i]!.emitRate = 60 * (1 - u);
      if (mat) mat.emissiveColor = Color3.FromHexString("#80e8ff").scale(0.35 + Math.sin(u * Math.PI) * 0.5);
    } else {
      c.mesh.rotation.z = 0.15;
      c.mesh.scaling.set(0.7, 1.4, 0.7);
      refs.sparks[i]!.emitRate = 2;
      if (mat) {
        const idle = 0.35 + 0.1 * Math.sin(t * 0.002 + c.phase);
        mat.emissiveColor = Color3.FromHexString("#20a0d0").scale(idle);
      }
    }
  });

  return cue;
}
