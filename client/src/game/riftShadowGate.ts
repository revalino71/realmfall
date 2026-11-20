import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Shadow gate on the deep rift — arch hums when the veil thins. */
const GATE = { x: 3.0, z: -76 };

export function riftShadowGateProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - GATE.x, playerZ - GATE.z);
}

/** 0–1 for soft HUD wash near shadow gate. */
export function riftShadowGateStrength(playerX: number, playerZ: number): number {
  const d = riftShadowGateProximity(playerX, playerZ);
  return d < 20 ? 1 - d / 20 : 0;
}

export interface RiftShadowGateRefs {
  root: TransformNode;
  veil: Mesh;
  nextHumAt: number;
  hummingUntil: number;
}

/** Dark stone arch with swirling void veil — distinct from frostmere gate. */
export function createRiftShadowGate(scene: Scene): RiftShadowGateRefs {
  const stone = new StandardMaterial("riftShadowStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#1a1c28");
  stone.emissiveColor = Color3.FromHexString("#101828").scale(0.2);
  stone.specularColor = Color3.FromHexString("#406080").scale(0.2);

  const voidMat = new StandardMaterial("riftShadowVeilMat", scene);
  voidMat.diffuseColor = Color3.FromHexString("#080818");
  voidMat.emissiveColor = Color3.FromHexString("#4020a0").scale(0.35);
  voidMat.alpha = 0.65;

  const glow = new StandardMaterial("riftShadowGlowMat", scene);
  glow.diffuseColor = Color3.FromHexString("#60e0ff");
  glow.emissiveColor = Color3.FromHexString("#40c0ff").scale(0.5);
  glow.disableLighting = true;

  const root = new TransformNode("riftShadowGateRoot", scene);
  root.position = new Vector3(GATE.x, 0, GATE.z);
  root.rotation.y = Math.PI;

  // Pillars
  for (const ox of [-0.9, 0.9]) {
    const pillar = MeshBuilder.CreateBox(`riftShadowPillar_${ox}`, {
      width: 0.35, height: 2.8, depth: 0.35,
    }, scene);
    pillar.position.set(ox, 1.4, 0);
    pillar.parent = root;
    pillar.material = stone;
    pillar.isPickable = false;

    const tip = MeshBuilder.CreateCylinder(`riftShadowTip_${ox}`, {
      height: 0.4, diameterTop: 0.02, diameterBottom: 0.2, tessellation: 5,
    }, scene);
    tip.position.set(ox, 3.0, 0);
    tip.parent = root;
    tip.material = glow;
    tip.isPickable = false;
  }

  // Arch lintel
  const lintel = MeshBuilder.CreateBox("riftShadowLintel", {
    width: 2.2, height: 0.3, depth: 0.4,
  }, scene);
  lintel.position.y = 2.7;
  lintel.parent = root;
  lintel.material = stone;
  lintel.isPickable = false;

  // Keystone
  const key = MeshBuilder.CreateBox("riftShadowKey", {
    width: 0.35, height: 0.4, depth: 0.45,
  }, scene);
  key.position.y = 2.9;
  key.parent = root;
  key.material = glow;
  key.isPickable = false;

  const veil = MeshBuilder.CreatePlane("riftShadowVeil", {
    width: 1.6, height: 2.4,
  }, scene);
  veil.position.set(0, 1.3, 0.05);
  veil.parent = root;
  veil.material = voidMat;
  veil.isPickable = false;

  // Base steps
  const step = MeshBuilder.CreateBox("riftShadowStep", {
    width: 2.4, height: 0.15, depth: 0.8,
  }, scene);
  step.position.y = 0.08;
  step.parent = root;
  step.material = stone;
  step.isPickable = false;

  return {
    root,
    veil,
    nextHumAt: performance.now() + 4000 + Math.random() * 5000,
    hummingUntil: 0,
  };
}

/** Returns true when a nearby gate hum just started (for SFX). */
export function updateRiftShadowGate(
  refs: RiftShadowGateRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftShadowGateProximity(playerX, playerZ);
  const near = dist < 28;
  const mat = refs.veil.material as StandardMaterial;

  if (!near) {
    refs.veil.scaling.x = 1 + Math.sin(t * 0.001) * 0.03;
    if (mat) mat.emissiveColor = Color3.FromHexString("#4020a0").scale(0.3);
    return false;
  }

  if (now >= refs.nextHumAt) {
    refs.hummingUntil = now + 1100;
    refs.nextHumAt = now + 9000 + Math.random() * 15000;
    if (dist < 15) cue = true;
  }

  if (now < refs.hummingUntil) {
    const u = 1 - (refs.hummingUntil - now) / 1100;
    refs.veil.scaling.x = 1 + Math.sin(u * Math.PI * 5) * 0.12 * (1 - u);
    refs.veil.scaling.y = 1 + Math.sin(u * Math.PI * 4) * 0.08 * (1 - u);
    refs.veil.rotation.z = Math.sin(u * Math.PI * 3) * 0.05 * (1 - u);
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#80a0ff").scale(0.3 + Math.sin(u * Math.PI) * 0.45);
      mat.alpha = 0.5 + Math.sin(u * Math.PI) * 0.3;
    }
  } else {
    refs.veil.scaling.x = 1 + Math.sin(t * 0.002) * 0.05;
    refs.veil.scaling.y = 1 + Math.sin(t * 0.0015 + 1) * 0.03;
    refs.veil.rotation.z = Math.sin(t * 0.0008) * 0.02;
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#4020a0").scale(0.35 + Math.sin(t * 0.003) * 0.15);
      mat.alpha = 0.65;
    }
  }

  return cue;
}
