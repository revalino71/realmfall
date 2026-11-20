import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Stone mortar & pestle by the spice rack — grinds with a soft scrape. */
const MORTAR = { x: -2.2, z: 6.0 };

export function hubSpiceMortarProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - MORTAR.x, playerZ - MORTAR.z);
}

export interface HubSpiceMortarRefs {
  root: TransformNode;
  pestle: TransformNode;
  nextGrindAt: number;
  grindingUntil: number;
}

/** Bowl mortar with pestle that circles and grinds. */
export function createHubSpiceMortar(scene: Scene): HubSpiceMortarRefs {
  const stone = new StandardMaterial("hubMortarStoneMat", scene);
  stone.diffuseColor = Color3.FromHexString("#6a6870");
  stone.emissiveColor = Color3.FromHexString("#3a3840").scale(0.12);
  stone.specularColor = Color3.FromHexString("#a0a0a8").scale(0.25);

  const wood = new StandardMaterial("hubMortarWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const spice = new StandardMaterial("hubMortarSpiceMat", scene);
  spice.diffuseColor = Color3.FromHexString("#8a5040");
  spice.emissiveColor = Color3.FromHexString("#5a3020").scale(0.15);

  const root = new TransformNode("hubSpiceMortarRoot", scene);
  root.position = new Vector3(MORTAR.x, 0, MORTAR.z);

  const bowl = MeshBuilder.CreateCylinder("hubMortarBowl", {
    height: 0.22, diameterTop: 0.35, diameterBottom: 0.22, tessellation: 12,
  }, scene);
  bowl.position.y = 0.55;
  bowl.parent = root;
  bowl.material = stone;
  bowl.isPickable = false;

  const powder = MeshBuilder.CreateCylinder("hubMortarPowder", {
    height: 0.04, diameter: 0.26, tessellation: 10,
  }, scene);
  powder.position.y = 0.52;
  powder.parent = root;
  powder.material = spice;
  powder.isPickable = false;

  const pestle = new TransformNode("hubMortarPestlePivot", scene);
  pestle.parent = root;
  pestle.position.set(0.08, 0.62, 0);

  const shaft = MeshBuilder.CreateCylinder("hubMortarPestle", {
    height: 0.35, diameterTop: 0.04, diameterBottom: 0.08, tessellation: 6,
  }, scene);
  shaft.rotation.z = 0.5;
  shaft.position.set(0, 0.1, 0);
  shaft.parent = pestle;
  shaft.material = wood;
  shaft.isPickable = false;

  return {
    root,
    pestle,
    nextGrindAt: performance.now() + 2500 + Math.random() * 3500,
    grindingUntil: 0,
  };
}

/** Returns true when a nearby grind just started (for SFX). */
export function updateHubSpiceMortar(
  refs: HubSpiceMortarRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubSpiceMortarProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.pestle.rotation.y = Math.sin(t * 0.0004) * 0.2;
    return false;
  }

  if (now >= refs.nextGrindAt) {
    refs.grindingUntil = now + 900;
    refs.nextGrindAt = now + 6000 + Math.random() * 11000;
    if (dist < 10) cue = true;
  }

  if (now < refs.grindingUntil) {
    const u = 1 - (refs.grindingUntil - now) / 900;
    refs.pestle.rotation.y = u * Math.PI * 2.5;
    refs.pestle.position.x = 0.08 + Math.sin(u * Math.PI * 4) * 0.06;
    refs.pestle.position.z = Math.cos(u * Math.PI * 4) * 0.06;
    refs.root.rotation.z = Math.sin(u * Math.PI * 6) * 0.02 * (1 - u);
  } else {
    refs.pestle.rotation.y = Math.sin(t * 0.0007) * 0.3;
    refs.pestle.position.x = 0.08;
    refs.pestle.position.z = 0;
    refs.root.rotation.z = 0;
  }

  return cue;
}
