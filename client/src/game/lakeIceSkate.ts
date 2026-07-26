import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Skate-scrape marks on the frozen lake — someone recently cut figure-eights. */
const RINK = { x: 55, z: 42 };
const MARKS: { x: number; z: number; rot: number; len: number }[] = [
  { x: 0, z: 0, rot: 0.4, len: 2.8 },
  { x: 1.2, z: 1.5, rot: -0.8, len: 2.2 },
  { x: -1.4, z: 0.8, rot: 1.2, len: 1.8 },
  { x: 0.6, z: -1.6, rot: 0.1, len: 2.4 },
];

export function lakeIceSkateProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - RINK.x, playerZ - RINK.z);
}

export interface LakeIceSkateRefs {
  root: TransformNode;
  blades: Mesh[];
  nextScrapeAt: number;
  scrapingUntil: number;
}

/** Ice skate grooves + a discarded skate — scrape SFX when nearby. */
export function createLakeIceSkate(scene: Scene): LakeIceSkateRefs {
  const iceScar = new StandardMaterial("lakeSkateScarMat", scene);
  iceScar.diffuseColor = Color3.FromHexString("#b8d0e4");
  iceScar.emissiveColor = Color3.FromHexString("#80a8c8").scale(0.18);
  iceScar.alpha = 0.55;
  iceScar.specularColor = Color3.FromHexString("#e8f4ff").scale(0.5);

  const leather = new StandardMaterial("lakeSkateLeatherMat", scene);
  leather.diffuseColor = Color3.FromHexString("#4a3020");
  leather.emissiveColor = Color3.FromHexString("#2a1810").scale(0.1);

  const steel = new StandardMaterial("lakeSkateSteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#9aa0a8");
  steel.emissiveColor = Color3.FromHexString("#c0c8d0").scale(0.2);
  steel.specularColor = Color3.FromHexString("#e8f0f8").scale(0.55);

  const root = new TransformNode("lakeIceSkateRoot", scene);
  root.position = new Vector3(RINK.x, 0.04, RINK.z);

  const blades: Mesh[] = [];
  MARKS.forEach((m, i) => {
    const groove = MeshBuilder.CreateBox(`lakeSkateGroove_${i}`, {
      width: 0.06, height: 0.02, depth: m.len,
    }, scene);
    groove.position.set(m.x, 0.01, m.z);
    groove.rotation.y = m.rot;
    groove.parent = root;
    groove.material = iceScar;
    groove.isPickable = false;
    blades.push(groove);
  });

  // Discarded skate boot
  const boot = MeshBuilder.CreateBox("lakeSkateBoot", {
    width: 0.22, height: 0.14, depth: 0.38,
  }, scene);
  boot.position.set(-1.8, 0.1, 1.2);
  boot.rotation.y = -0.6;
  boot.rotation.z = 0.15;
  boot.parent = root;
  boot.material = leather;
  boot.isPickable = false;

  const blade = MeshBuilder.CreateBox("lakeSkateBlade", {
    width: 0.04, height: 0.04, depth: 0.42,
  }, scene);
  blade.position.set(-1.8, 0.02, 1.2);
  blade.rotation.y = -0.6;
  blade.parent = root;
  blade.material = steel;
  blade.isPickable = false;

  return {
    root,
    blades,
    nextScrapeAt: performance.now() + 3000 + Math.random() * 4000,
    scrapingUntil: 0,
  };
}

/** Returns true when a nearby skate scrape just started (for SFX). */
export function updateLakeIceSkate(
  refs: LakeIceSkateRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceSkateProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.blades.forEach((b, i) => {
      b.scaling.y = 1;
      const mat = b.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#80a8c8").scale(0.12);
    });
    return false;
  }

  if (now >= refs.nextScrapeAt) {
    refs.scrapingUntil = now + 700;
    refs.nextScrapeAt = now + 6000 + Math.random() * 10000;
    if (dist < 14) cue = true;
  }

  if (now < refs.scrapingUntil) {
    const u = 1 - (refs.scrapingUntil - now) / 700;
    refs.blades.forEach((b, i) => {
      const flash = Math.sin(u * Math.PI + i * 0.4);
      b.scaling.y = 1 + flash * 0.4;
      const mat = b.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#c0e0ff").scale(0.15 + flash * 0.25);
    });
  } else {
    const shimmer = 0.12 + 0.06 * Math.sin(t * 0.0015);
    refs.blades.forEach((b, i) => {
      b.scaling.y = 1;
      const mat = b.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#80a8c8").scale(shimmer + i * 0.01);
    });
  }

  return cue;
}
