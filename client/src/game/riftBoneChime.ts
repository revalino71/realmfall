import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Bone wind-chime on the rift path — dry clacks, distinct from ice chimes. */
const CHIME = { x: -3.5, z: -68 };

export function riftBoneChimeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CHIME.x, playerZ - CHIME.z);
}

/** 0–1 for soft HUD wash near clacking bones. */
export function riftBoneChimeStrength(playerX: number, playerZ: number): number {
  const d = riftBoneChimeProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface RiftBoneChimeRefs {
  root: TransformNode;
  bones: Mesh[];
  nextClackAt: number;
  clackingUntil: number;
}

/** Hanging vertebrae & femurs that clack when the void wind hits. */
export function createRiftBoneChime(scene: Scene): RiftBoneChimeRefs {
  const bone = new StandardMaterial("riftBoneChimeBoneMat", scene);
  bone.diffuseColor = Color3.FromHexString("#c8c0b0");
  bone.emissiveColor = Color3.FromHexString("#807860").scale(0.14);
  bone.specularColor = Color3.FromHexString("#e8e0d0").scale(0.25);

  const cord = new StandardMaterial("riftBoneChimeCordMat", scene);
  cord.diffuseColor = Color3.FromHexString("#4a3830");
  cord.emissiveColor = Color3.FromHexString("#2a1c18").scale(0.1);

  const glow = new StandardMaterial("riftBoneChimeGlowMat", scene);
  glow.diffuseColor = Color3.FromHexString("#40c0d0");
  glow.emissiveColor = Color3.FromHexString("#40c0d0").scale(0.35);
  glow.disableLighting = true;

  const root = new TransformNode("riftBoneChimeRoot", scene);
  root.position = new Vector3(CHIME.x, 1.6, CHIME.z);

  // Crossbar
  const bar = MeshBuilder.CreateCylinder("riftBoneChimeBar", {
    height: 0.7, diameter: 0.05, tessellation: 5,
  }, scene);
  bar.rotation.z = Math.PI / 2;
  bar.parent = root;
  bar.material = cord;
  bar.isPickable = false;

  const bones: Mesh[] = [];
  const offsets = [-0.25, -0.08, 0.08, 0.25];
  for (let i = 0; i < offsets.length; i++) {
    const ox = offsets[i];
    const string = MeshBuilder.CreateCylinder(`riftBoneChimeString_${i}`, {
      height: 0.35 + i * 0.08, diameter: 0.015, tessellation: 4,
    }, scene);
    string.position.set(ox, -0.2 - i * 0.04, 0);
    string.parent = root;
    string.material = cord;
    string.isPickable = false;

    const piece = MeshBuilder.CreateCylinder(`riftBoneChimeBone_${i}`, {
      height: 0.28 + (i % 2) * 0.1,
      diameterTop: 0.04,
      diameterBottom: 0.07,
      tessellation: 5,
    }, scene);
    piece.position.set(ox, -0.45 - i * 0.1, 0);
    piece.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.15;
    piece.parent = root;
    piece.material = i === 1 ? glow : bone;
    piece.isPickable = false;
    bones.push(piece);

    // Small knuckle
    const knuckle = MeshBuilder.CreateSphere(`riftBoneChimeKnuckle_${i}`, {
      diameter: 0.08, segments: 4,
    }, scene);
    knuckle.position.set(ox, -0.62 - i * 0.1, 0);
    knuckle.parent = root;
    knuckle.material = bone;
    knuckle.isPickable = false;
  }

  return {
    root,
    bones,
    nextClackAt: performance.now() + 2800 + Math.random() * 4000,
    clackingUntil: 0,
  };
}

/** Returns true when a nearby bone clack just started (for SFX). */
export function updateRiftBoneChime(
  refs: RiftBoneChimeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = riftBoneChimeProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.04;
    refs.bones.forEach((b, i) => {
      b.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.15 + Math.sin(t * 0.0006 + i) * 0.05;
    });
    return false;
  }

  if (now >= refs.nextClackAt) {
    refs.clackingUntil = now + 650;
    refs.nextClackAt = now + 6000 + Math.random() * 11000;
    if (dist < 12) cue = true;
  }

  if (now < refs.clackingUntil) {
    const u = 1 - (refs.clackingUntil - now) / 650;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u);
    refs.root.rotation.x = Math.sin(u * Math.PI * 3) * 0.06 * (1 - u);
    refs.bones.forEach((b, i) => {
      b.rotation.z = Math.sin(u * Math.PI * 6 + i * 1.2) * 0.35 * (1 - u);
      b.rotation.x = Math.sin(u * Math.PI * 5 + i) * 0.2 * (1 - u);
      const mat = b.material as StandardMaterial;
      if (mat && mat.disableLighting) {
        mat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.3 + Math.sin(u * Math.PI) * 0.4);
      }
    });
  } else {
    refs.root.rotation.z = Math.sin(t * 0.001) * 0.06;
    refs.root.rotation.x = Math.sin(t * 0.0008) * 0.03;
    refs.bones.forEach((b, i) => {
      b.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.15 + Math.sin(t * 0.0012 + i) * 0.1;
      b.rotation.x = Math.sin(t * 0.0009 + i * 0.5) * 0.06;
      const mat = b.material as StandardMaterial;
      if (mat && mat.disableLighting) {
        mat.emissiveColor = Color3.FromHexString("#40c0d0").scale(0.35);
      }
    });
  }

  return cue;
}
