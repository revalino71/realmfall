import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const RACK = { x: -2.9, z: 6.4 };

export function hubSpiceRackProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - RACK.x, playerZ - RACK.z);
}

export interface HubSpiceRackRefs {
  root: TransformNode;
  jars: Mesh[];
  nextRattleAt: number;
  rattleUntil: number;
}

/** Shelf of spice jars by the lean-to — rattles when the wind or footsteps shake it. */
export function createHubSpiceRack(scene: Scene): HubSpiceRackRefs {
  const wood = new StandardMaterial("hubSpiceRackWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const jarColors = ["#8a5040", "#6a7050", "#a07040", "#5a6080", "#906050"];

  const root = new TransformNode("hubSpiceRackRoot", scene);
  root.position = new Vector3(RACK.x, 0, RACK.z);
  root.rotation.y = 0.5;

  const back = MeshBuilder.CreateBox("hubSpiceRackBack", {
    width: 0.9, height: 0.7, depth: 0.08,
  }, scene);
  back.position.set(0, 0.9, -0.12);
  back.parent = root;
  back.material = wood;
  back.isPickable = false;

  for (const oy of [0.65, 1.0]) {
    const shelf = MeshBuilder.CreateBox(`hubSpiceRackShelf_${oy}`, {
      width: 0.85, height: 0.05, depth: 0.28,
    }, scene);
    shelf.position.set(0, oy, 0);
    shelf.parent = root;
    shelf.material = wood;
    shelf.isPickable = false;
  }

  const jars: Mesh[] = [];
  jarColors.forEach((hex, i) => {
    const mat = new StandardMaterial(`hubSpiceJarMat_${i}`, scene);
    mat.diffuseColor = Color3.FromHexString(hex);
    mat.emissiveColor = Color3.FromHexString(hex).scale(0.1);
    mat.specularColor = Color3.FromHexString("#d0c8b0").scale(0.25);

    const row = i < 3 ? 0 : 1;
    const col = i < 3 ? i : i - 3;
    const jar = MeshBuilder.CreateCylinder(`hubSpiceJar_${i}`, {
      height: 0.18, diameter: 0.1, tessellation: 8,
    }, scene);
    jar.position.set(-0.25 + col * 0.25, (row === 0 ? 0.78 : 1.13), 0.02);
    jar.parent = root;
    jar.material = mat;
    jar.isPickable = false;

    const lid = MeshBuilder.CreateCylinder(`hubSpiceLid_${i}`, {
      height: 0.03, diameter: 0.11, tessellation: 8,
    }, scene);
    lid.position.set(jar.position.x, jar.position.y + 0.1, jar.position.z);
    lid.parent = root;
    lid.material = wood;
    lid.isPickable = false;

    jars.push(jar);
  });

  return {
    root,
    jars,
    nextRattleAt: performance.now() + 2500 + Math.random() * 3500,
    rattleUntil: 0,
  };
}

/** Returns true when a nearby rattle just started (for SFX). */
export function updateHubSpiceRack(
  refs: HubSpiceRackRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubSpiceRackProximity(playerX, playerZ);
  const near = dist < 24;

  if (!near) {
    refs.jars.forEach((j, i) => {
      j.rotation.z = Math.sin(t * 0.0004 + i) * 0.02;
    });
    return false;
  }

  if (now >= refs.nextRattleAt) {
    refs.rattleUntil = now + 550;
    refs.nextRattleAt = now + 4000 + Math.random() * 7000;
    if (dist < 10) cue = true;
  }

  if (now < refs.rattleUntil) {
    const u = 1 - (refs.rattleUntil - now) / 550;
    refs.root.rotation.z = Math.sin(u * Math.PI * 8) * 0.025 * (1 - u);
    refs.jars.forEach((j, i) => {
      j.rotation.z = Math.sin(u * Math.PI * 10 + i * 1.3) * 0.12 * (1 - u);
      j.position.y += Math.sin(u * Math.PI * 6 + i) * 0.002 * (1 - u);
    });
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0006) * 0.008;
    refs.jars.forEach((j, i) => {
      j.rotation.z = Math.sin(t * 0.0012 + i * 1.1) * 0.04;
    });
  }

  return cue;
}
