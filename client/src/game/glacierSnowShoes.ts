import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Pair of snowshoes hung on a glacier peg — frames clack when the wind swings them. */
const SHOES = { x: -55.2, z: 67.0 };

export function glacierSnowShoesProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - SHOES.x, playerZ - SHOES.z);
}

/** 0–1 for soft HUD wash near snowshoes. */
export function glacierSnowShoesStrength(playerX: number, playerZ: number): number {
  const d = glacierSnowShoesProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierSnowShoesRefs {
  root: TransformNode;
  left: TransformNode;
  right: TransformNode;
  nextClackAt: number;
  clackingUntil: number;
}

/** Teardrop snowshoe pair on a post — distinct from snow shovel / sled. */
export function createGlacierSnowShoes(scene: Scene): GlacierSnowShoesRefs {
  const wood = new StandardMaterial("glacierSnowShoesWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);

  const rawhide = new StandardMaterial("glacierSnowShoesHideMat", scene);
  rawhide.diffuseColor = Color3.FromHexString("#c0a878");
  rawhide.emissiveColor = Color3.FromHexString("#806040").scale(0.12);

  const snow = new StandardMaterial("glacierSnowShoesSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#e8f0f8");
  snow.emissiveColor = Color3.FromHexString("#c0d8e8").scale(0.18);

  const root = new TransformNode("glacierSnowShoesRoot", scene);
  root.position = new Vector3(SHOES.x, 0.05, SHOES.z);
  root.rotation.y = 0.5;

  const post = MeshBuilder.CreateCylinder("glacierSnowShoesPost", {
    height: 1.5, diameter: 0.09, tessellation: 6,
  }, scene);
  post.position.y = 0.75;
  post.parent = root;
  post.material = wood;
  post.isPickable = false;

  const peg = MeshBuilder.CreateBox("glacierSnowShoesPeg", {
    width: 0.35, height: 0.05, depth: 0.05,
  }, scene);
  peg.position.set(0.12, 1.25, 0);
  peg.parent = root;
  peg.material = wood;
  peg.isPickable = false;

  function makeShoe(name: string, ox: number): TransformNode {
    const shoe = new TransformNode(name, scene);
    shoe.parent = root;
    shoe.position.set(ox, 1.05, 0.05);
    shoe.rotation.z = ox > 0 ? 0.15 : -0.15;

    const frame = MeshBuilder.CreateTorus(`${name}_frame`, {
      diameter: 0.45, thickness: 0.035, tessellation: 14,
    }, scene);
    frame.scaling.set(0.7, 1.2, 1);
    frame.rotation.x = Math.PI / 2;
    frame.parent = shoe;
    frame.material = wood;
    frame.isPickable = false;

    // Cross webbing
    for (let i = 0; i < 3; i++) {
      const web = MeshBuilder.CreateBox(`${name}_web_${i}`, {
        width: 0.28, height: 0.015, depth: 0.015,
      }, scene);
      web.position.set(0, -0.08 + i * 0.08, 0);
      web.parent = shoe;
      web.material = rawhide;
      web.isPickable = false;
    }

    const frost = MeshBuilder.CreateBox(`${name}_frost`, {
      width: 0.2, height: 0.02, depth: 0.12,
    }, scene);
    frost.position.y = -0.02;
    frost.parent = shoe;
    frost.material = snow;
    frost.isPickable = false;

    return shoe;
  }

  const left = makeShoe("glacierSnowShoeL", -0.12);
  const right = makeShoe("glacierSnowShoeR", 0.22);

  return {
    root,
    left,
    right,
    nextClackAt: performance.now() + 3500 + Math.random() * 4500,
    clackingUntil: 0,
  };
}

/** Returns true when a nearby snowshoe clack just started (for SFX). */
export function updateGlacierSnowShoes(
  refs: GlacierSnowShoesRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierSnowShoesProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.left.rotation.y = Math.sin(t * 0.0005) * 0.05;
    refs.right.rotation.y = Math.sin(t * 0.0005 + 1) * 0.05;
    return false;
  }

  if (now >= refs.nextClackAt) {
    refs.clackingUntil = now + 650;
    refs.nextClackAt = now + 8000 + Math.random() * 14000;
    if (dist < 13) cue = true;
  }

  if (now < refs.clackingUntil) {
    const u = 1 - (refs.clackingUntil - now) / 650;
    refs.left.rotation.y = Math.sin(u * Math.PI * 5) * 0.4 * (1 - u);
    refs.right.rotation.y = -Math.sin(u * Math.PI * 5 + 0.5) * 0.4 * (1 - u);
    refs.left.rotation.z = -0.15 + Math.sin(u * Math.PI * 3) * 0.1 * (1 - u);
    refs.right.rotation.z = 0.15 - Math.sin(u * Math.PI * 3) * 0.1 * (1 - u);
  } else {
    refs.left.rotation.y = Math.sin(t * 0.002) * 0.12;
    refs.right.rotation.y = Math.sin(t * 0.002 + 1.2) * 0.12;
    refs.left.rotation.z = -0.15;
    refs.right.rotation.z = 0.15;
  }

  return cue;
}
