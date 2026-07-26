import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Mesh, Vector3,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Listening stones deeper in the rift — void syllables gather here. */
const STONES: { x: number; z: number }[] = [
  { x: -3.5, z: -58 },
  { x: 2.8, z: -64 },
  { x: -1.2, z: -70 },
];

export function riftVoidWhisperProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of STONES) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 for HUD wash near void whisper stones. */
export function riftVoidWhisperStrength(playerX: number, playerZ: number): number {
  const d = riftVoidWhisperProximity(playerX, playerZ);
  return d < 20 ? 1 - d / 20 : 0;
}

export interface RiftVoidWhisperRefs {
  stones: {
    mesh: Mesh;
    phase: number;
    nextWhisperAt: number;
    whisperingUntil: number;
  }[];
  wisps: ParticleSystem[];
}

/** Dark listening stones with violet void wisps — soft whispered syllables. */
export function createRiftVoidWhisper(scene: Scene): RiftVoidWhisperRefs {
  const stones: RiftVoidWhisperRefs["stones"] = [];
  const wisps: ParticleSystem[] = [];

  STONES.forEach((s, i) => {
    const mat = new StandardMaterial(`riftVoidStoneMat_${i}`, scene);
    mat.diffuseColor = Color3.FromHexString("#1a1428");
    mat.emissiveColor = Color3.FromHexString("#4a2080").scale(0.28);
    mat.specularColor = Color3.FromHexString("#8060c0").scale(0.3);

    const mesh = MeshBuilder.CreatePolyhedron(`riftVoidStone_${i}`, {
      type: 1, size: 0.35 + (i % 2) * 0.08,
    }, scene);
    mesh.position.set(s.x, 0.35, s.z);
    mesh.rotation.y = i * 1.1;
    mesh.material = mat;
    mesh.isPickable = false;

    // Ear / listening notch
    const notch = MeshBuilder.CreateTorus(`riftVoidNotch_${i}`, {
      diameter: 0.28, thickness: 0.04, tessellation: 12,
    }, scene);
    notch.position.set(s.x, 0.55, s.z);
    notch.rotation.x = Math.PI / 2;
    const notchMat = new StandardMaterial(`riftVoidNotchMat_${i}`, scene);
    notchMat.diffuseColor = Color3.FromHexString("#2a1840");
    notchMat.emissiveColor = Color3.FromHexString("#8050e0").scale(0.4);
    notchMat.disableLighting = true;
    notch.material = notchMat;
    notch.isPickable = false;

    const ps = new ParticleSystem(`riftVoidWisps_${i}`, 50, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(s.x, 0.6, s.z);
    ps.minEmitBox = new Vector3(-0.25, 0, -0.25);
    ps.maxEmitBox = new Vector3(0.25, 0.3, 0.25);
    ps.color1 = new Color4(0.45, 0.2, 0.85, 0.4);
    ps.color2 = new Color4(0.15, 0.05, 0.35, 0);
    ps.minSize = 0.05;
    ps.maxSize = 0.16;
    ps.minLifeTime = 1.0;
    ps.maxLifeTime = 2.4;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, 0.15, 0);
    ps.direction1 = new Vector3(-0.15, 0.3, -0.15);
    ps.direction2 = new Vector3(0.15, 0.7, 0.15);
    ps.minEmitPower = 0.04;
    ps.maxEmitPower = 0.18;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    wisps.push(ps);

    stones.push({
      mesh,
      phase: Math.random() * Math.PI * 2,
      nextWhisperAt: performance.now() + 4000 + Math.random() * 6000 + i * 1500,
      whisperingUntil: 0,
    });
  });

  return { stones, wisps };
}

/** Returns true when a nearby void whisper just started (for SFX). */
export function updateRiftVoidWhisper(
  refs: RiftVoidWhisperRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();

  refs.stones.forEach((s, i) => {
    const dist = Math.hypot(playerX - s.mesh.position.x, playerZ - s.mesh.position.z);
    const near = dist < 22;
    const mat = s.mesh.material as StandardMaterial;

    s.mesh.position.y = 0.35 + Math.sin(t * 0.0012 + s.phase) * 0.04;
    s.mesh.rotation.y += 0.0004;

    if (!near) {
      refs.wisps[i]!.emitRate = 2;
      if (mat) mat.emissiveColor = Color3.FromHexString("#4a2080").scale(0.2);
      return;
    }

    if (now >= s.nextWhisperAt) {
      s.whisperingUntil = now + 1400;
      s.nextWhisperAt = now + 7000 + Math.random() * 12000;
      if (dist < 14) cue = true;
    }

    if (now < s.whisperingUntil) {
      const u = 1 - (s.whisperingUntil - now) / 1400;
      const pulse = Math.sin(u * Math.PI);
      refs.wisps[i]!.emitRate = 25 + pulse * 40;
      if (mat) mat.emissiveColor = Color3.FromHexString("#9050ff").scale(0.25 + pulse * 0.45);
      s.mesh.scaling.setAll(1 + pulse * 0.08);
    } else {
      const idle = 0.22 + 0.08 * Math.sin(t * 0.0018 + s.phase);
      refs.wisps[i]!.emitRate = 6 + idle * 10;
      if (mat) mat.emissiveColor = Color3.FromHexString("#4a2080").scale(idle + 0.15);
      s.mesh.scaling.setAll(1);
    }
  });

  return cue;
}
