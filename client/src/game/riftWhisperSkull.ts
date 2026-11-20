import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Mesh, Vector3,
  TransformNode, ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Ancient skull on the deep rift path that whispers void syllables. */
const SKULL = { x: 1.5, z: -72 };

export function riftWhisperSkullProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SKULL.x, playerZ - SKULL.z);
}

/** 0–1 for HUD wash near the whispering skull. */
export function riftWhisperSkullStrength(playerX: number, playerZ: number): number {
  const d = riftWhisperSkullProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftWhisperSkullRefs {
  root: TransformNode;
  jaw: Mesh;
  eyes: Mesh[];
  breath: ParticleSystem;
  nextWhisperAt: number;
  whisperingUntil: number;
}

/** Frost-rimed skull — jaw chatters, eyes glow, breath wisps on whisper. */
export function createRiftWhisperSkull(scene: Scene): RiftWhisperSkullRefs {
  const bone = new StandardMaterial("riftSkullBoneMat", scene);
  bone.diffuseColor = Color3.FromHexString("#c8c0b0");
  bone.emissiveColor = Color3.FromHexString("#807860").scale(0.15);
  bone.specularColor = Color3.FromHexString("#e8e0d0").scale(0.3);

  const glow = new StandardMaterial("riftSkullGlowMat", scene);
  glow.diffuseColor = Color3.FromHexString("#40e0ff");
  glow.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.55);
  glow.disableLighting = true;

  const root = new TransformNode("riftWhisperSkullRoot", scene);
  root.position = new Vector3(SKULL.x, 0.35, SKULL.z);
  root.rotation.y = Math.PI;

  const cranium = MeshBuilder.CreateSphere("riftSkullCranium", {
    diameter: 0.45, segments: 8,
  }, scene);
  cranium.scaling.set(1, 1.1, 1.15);
  cranium.position.y = 0.35;
  cranium.parent = root;
  cranium.material = bone;
  cranium.isPickable = false;

  const jaw = MeshBuilder.CreateBox("riftSkullJaw", {
    width: 0.28, height: 0.1, depth: 0.22,
  }, scene);
  jaw.position.set(0, 0.12, 0.08);
  jaw.parent = root;
  jaw.material = bone;
  jaw.isPickable = false;

  const eyes: Mesh[] = [];
  for (const ox of [-0.1, 0.1]) {
    const eye = MeshBuilder.CreateSphere(`riftSkullEye_${ox}`, {
      diameter: 0.08, segments: 5,
    }, scene);
    eye.position.set(ox, 0.4, 0.18);
    eye.parent = root;
    eye.material = glow;
    eye.isPickable = false;
    eyes.push(eye);
  }

  const breath = new ParticleSystem("riftSkullBreath", 40, scene);
  breath.particleTexture = new Texture(FLARE, scene);
  breath.emitter = new Vector3(SKULL.x, 0.55, SKULL.z + 0.2);
  breath.minEmitBox = new Vector3(-0.05, 0, 0);
  breath.maxEmitBox = new Vector3(0.05, 0.05, 0.05);
  breath.color1 = new Color4(0.3, 0.8, 1, 0.4);
  breath.color2 = new Color4(0.5, 0.2, 0.9, 0);
  breath.minSize = 0.05;
  breath.maxSize = 0.14;
  breath.minLifeTime = 0.6;
  breath.maxLifeTime = 1.4;
  breath.emitRate = 0;
  breath.gravity = new Vector3(0, 0.1, 0);
  breath.direction1 = new Vector3(-0.1, 0.2, 0.3);
  breath.direction2 = new Vector3(0.1, 0.5, 0.8);
  breath.minEmitPower = 0.1;
  breath.maxEmitPower = 0.35;
  breath.blendMode = ParticleSystem.BLENDMODE_ADD;
  breath.start();

  return {
    root,
    jaw,
    eyes,
    breath,
    nextWhisperAt: performance.now() + 4000 + Math.random() * 5000,
    whisperingUntil: 0,
  };
}

/** Returns true when a nearby skull whisper just started (for SFX). */
export function updateRiftWhisperSkull(
  refs: RiftWhisperSkullRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftWhisperSkullProximity(playerX, playerZ);
  const near = dist < 24;

  refs.root.rotation.y = Math.PI + Math.sin(t * 0.0004) * 0.1;

  if (!near) {
    refs.breath.emitRate = 0;
    refs.eyes.forEach((e) => {
      const mat = e.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.25);
    });
    return false;
  }

  if (now >= refs.nextWhisperAt) {
    refs.whisperingUntil = now + 1200;
    refs.nextWhisperAt = now + 8000 + Math.random() * 14000;
    if (dist < 14) cue = true;
  }

  if (now < refs.whisperingUntil) {
    const u = 1 - (refs.whisperingUntil - now) / 1200;
    refs.jaw.rotation.x = Math.sin(u * Math.PI * 5) * 0.35 * (1 - u * 0.3);
    refs.breath.emitRate = 20 + Math.sin(u * Math.PI) * 30;
    refs.eyes.forEach((e, i) => {
      const mat = e.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#80f0ff").scale(0.4 + Math.sin(u * Math.PI + i) * 0.45);
      e.scaling.setAll(1 + Math.sin(u * Math.PI) * 0.2);
    });
  } else {
    refs.jaw.rotation.x = Math.sin(t * 0.001) * 0.05;
    refs.breath.emitRate = 3;
    refs.eyes.forEach((e) => {
      const mat = e.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.35 + 0.1 * Math.sin(t * 0.003));
      e.scaling.setAll(1);
    });
  }

  return cue;
}
