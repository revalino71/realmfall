import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Bone-and-ice wind chimes on the glacier ridge. */
const CHIME = { x: -48, z: 78 };

export function glacierWindChimeProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CHIME.x, playerZ - CHIME.z);
}

/** 0–1 for soft HUD shimmer near glacier wind chimes. */
export function glacierWindChimeStrength(playerX: number, playerZ: number): number {
  const d = glacierWindChimeProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierWindChimeRefs {
  root: TransformNode;
  tubes: Mesh[];
  nextRingAt: number;
  ringingUntil: number;
}

/** Hanging ice tubes from a pine spar — cold hollow clinks. */
export function createGlacierWindChime(scene: Scene): GlacierWindChimeRefs {
  const wood = new StandardMaterial("glacierWindChimeWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const ice = new StandardMaterial("glacierWindChimeIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.28);
  ice.specularColor = Color3.FromHexString("#e0f4ff").scale(0.6);
  ice.specularPower = 64;
  ice.alpha = 0.8;

  const bone = new StandardMaterial("glacierWindChimeBoneMat", scene);
  bone.diffuseColor = Color3.FromHexString("#c8b8a0");
  bone.emissiveColor = Color3.FromHexString("#807060").scale(0.12);

  const root = new TransformNode("glacierWindChimeRoot", scene);
  root.position = new Vector3(CHIME.x, 2.4, CHIME.z);

  const spar = MeshBuilder.CreateCylinder("glacierWindChimeSpar", {
    height: 1.1, diameter: 0.08, tessellation: 6,
  }, scene);
  spar.rotation.z = Math.PI / 2;
  spar.parent = root;
  spar.material = wood;
  spar.isPickable = false;

  const tubes: Mesh[] = [];
  const lengths = [0.45, 0.55, 0.38, 0.62, 0.42];
  lengths.forEach((len, i) => {
    const cord = MeshBuilder.CreateCylinder(`glacierWindChimeCord_${i}`, {
      height: 0.25 + i * 0.04, diameter: 0.015, tessellation: 4,
    }, scene);
    cord.position.set(-0.4 + i * 0.2, -0.15 - i * 0.02, 0);
    cord.parent = root;
    cord.material = bone;
    cord.isPickable = false;

    const tube = MeshBuilder.CreateCylinder(`glacierWindChimeTube_${i}`, {
      height: len, diameter: 0.07 + (i % 2) * 0.015, tessellation: 7,
    }, scene);
    tube.position.set(
      -0.4 + i * 0.2,
      -0.35 - i * 0.02 - len * 0.5,
      0,
    );
    tube.parent = root;
    tube.material = i % 2 === 0 ? ice : bone;
    tube.isPickable = false;
    tubes.push(tube);
  });

  return {
    root,
    tubes,
    nextRingAt: performance.now() + 3000 + Math.random() * 4000,
    ringingUntil: 0,
  };
}

/** Returns true when a nearby chime ring just started (for SFX). */
export function updateGlacierWindChime(
  refs: GlacierWindChimeRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierWindChimeProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.04;
    return false;
  }

  if (now >= refs.nextRingAt) {
    refs.ringingUntil = now + 900;
    refs.nextRingAt = now + 6000 + Math.random() * 11000;
    if (dist < 15) cue = true;
  }

  const sway = Math.sin(t * 0.0018) * 0.08;
  refs.root.rotation.z = sway;
  refs.root.rotation.x = Math.sin(t * 0.0011) * 0.03;

  if (now < refs.ringingUntil) {
    const u = 1 - (refs.ringingUntil - now) / 900;
    refs.tubes.forEach((tube, i) => {
      tube.rotation.z = Math.sin(u * Math.PI * 6 + i * 1.2) * 0.25 * (1 - u);
      tube.rotation.x = Math.sin(u * Math.PI * 5 + i) * 0.15 * (1 - u);
      const mat = tube.material as StandardMaterial;
      if (mat) {
        mat.emissiveColor = Color3.FromHexString("#80c0e8").scale(0.2 + Math.sin(u * Math.PI + i) * 0.25);
      }
    });
  } else {
    refs.tubes.forEach((tube, i) => {
      tube.rotation.z = Math.sin(t * 0.002 + i) * 0.06;
      tube.rotation.x = Math.sin(t * 0.0015 + i * 0.7) * 0.04;
    });
  }

  return cue;
}
