import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  ParticleSystem, Texture,
} from "@babylonjs/core";
import { inDeepRiftZone } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export function deepRiftPulseStrength(playerX: number, playerZ: number): number {
  if (!inDeepRiftZone(playerX, playerZ)) {
    // Soft approach falloff
    if (playerZ < -45 && Math.abs(playerX) < 14) {
      return Math.min(0.45, (-playerZ - 45) / 20);
    }
    return 0;
  }
  return Math.min(1, (-playerZ - 55) / 25 + 0.55);
}

export interface DeepRiftPulseRefs {
  ring: Mesh;
  ringMat: StandardMaterial;
  burst: ParticleSystem;
  nextPulseAt: number;
  pulsingUntil: number;
}

/** Expanding void pulse rings in the deep rift chamber. */
export function createDeepRiftPulse(scene: Scene): DeepRiftPulseRefs {
  const ringMat = new StandardMaterial("deepRiftPulseMat", scene);
  ringMat.emissiveColor = Color3.FromHexString("#4dd0e1").scale(0.55);
  ringMat.diffuseColor = Color3.FromHexString("#2a1848");
  ringMat.alpha = 0;
  ringMat.disableLighting = true;
  ringMat.backFaceCulling = false;

  const ring = MeshBuilder.CreateTorus("deepRiftPulseRing", {
    diameter: 4, thickness: 0.18, tessellation: 32,
  }, scene);
  ring.rotation.x = Math.PI / 2;
  ring.position = new Vector3(0, 0.12, -62);
  ring.material = ringMat;
  ring.isPickable = false;
  ring.setEnabled(false);

  const burst = new ParticleSystem("deepRiftPulseBurst", 100, scene);
  burst.particleTexture = new Texture(FLARE, scene);
  burst.emitter = new Vector3(0, 0.3, -62);
  burst.minEmitBox = new Vector3(-1.5, 0, -1.5);
  burst.maxEmitBox = new Vector3(1.5, 0.2, 1.5);
  burst.color1 = new Color4(0.3, 0.85, 1, 0.55);
  burst.color2 = new Color4(0.45, 0.25, 0.85, 0);
  burst.minSize = 0.15;
  burst.maxSize = 0.5;
  burst.minLifeTime = 0.5;
  burst.maxLifeTime = 1.3;
  burst.emitRate = 0;
  burst.gravity = new Vector3(0, 0.4, 0);
  burst.direction1 = new Vector3(-0.8, 0.2, -0.8);
  burst.direction2 = new Vector3(0.8, 1.0, 0.8);
  burst.minEmitPower = 0.4;
  burst.maxEmitPower = 1.6;
  burst.blendMode = ParticleSystem.BLENDMODE_ADD;
  burst.start();

  return {
    ring,
    ringMat,
    burst,
    nextPulseAt: performance.now() + 4000 + Math.random() * 4000,
    pulsingUntil: 0,
  };
}

/** Returns true when a pulse just fired near the player (for SFX). */
export function updateDeepRiftPulse(
  refs: DeepRiftPulseRefs,
  playerX: number,
  playerZ: number,
  t: number,
): boolean {
  const strength = deepRiftPulseStrength(playerX, playerZ);
  const now = performance.now();
  let cue = false;

  if (strength < 0.08) {
    refs.ring.setEnabled(false);
    refs.ringMat.alpha = 0;
    refs.burst.emitRate = 0;
    return false;
  }

  refs.ring.setEnabled(true);
  // Idle breathing scale
  const breath = 1 + Math.sin(t * 0.0018) * 0.04 * strength;
  refs.ring.scaling.setAll(breath);
  refs.ring.position.set(playerX * 0.15, 0.12, Math.min(-58, playerZ - 2));
  refs.burst.emitter = refs.ring.position.clone();
  (refs.burst.emitter as Vector3).y = 0.3;

  if (now >= refs.nextPulseAt) {
    refs.pulsingUntil = now + 1100;
    refs.nextPulseAt = now + 5500 + Math.random() * 7000;
    refs.burst.manualEmitCount = 20 + Math.floor(strength * 30);
    cue = strength > 0.25;
  }

  if (now < refs.pulsingUntil) {
    const u = 1 - (refs.pulsingUntil - now) / 1100;
    const expand = 1 + u * 2.8;
    refs.ring.scaling.setAll(expand);
    refs.ringMat.alpha = (1 - u) * 0.55 * strength;
    refs.ringMat.emissiveColor = Color3.Lerp(
      Color3.FromHexString("#4dd0e1"),
      Color3.FromHexString("#a78bfa"),
      u,
    ).scale(0.4 + (1 - u) * 0.4);
    refs.burst.emitRate = 30 * (1 - u) * strength;
  } else {
    refs.ringMat.alpha = 0.08 * strength * (0.7 + 0.3 * Math.sin(t * 0.002));
    refs.burst.emitRate = 2 * strength;
  }

  return cue;
}
