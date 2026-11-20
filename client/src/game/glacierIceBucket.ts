import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Wooden ice bucket on the glacier trail — cubes clink when the wind tips it. */
const BUCKET = { x: -51.5, z: 69.5 };

export function glacierIceBucketProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BUCKET.x, playerZ - BUCKET.z);
}

/** 0–1 for soft HUD ice flash near ice bucket. */
export function glacierIceBucketStrength(playerX: number, playerZ: number): number {
  const d = glacierIceBucketProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface GlacierIceBucketRefs {
  root: TransformNode;
  cubes: Mesh[];
  nextClinkAt: number;
  clinkingUntil: number;
}

/** Staved bucket packed with ice chunks. */
export function createGlacierIceBucket(scene: Scene): GlacierIceBucketRefs {
  const wood = new StandardMaterial("glacierIceBucketWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3420");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const iron = new StandardMaterial("glacierIceBucketIronMat", scene);
  iron.diffuseColor = Color3.FromHexString("#5a5848");
  iron.emissiveColor = Color3.FromHexString("#3a3830").scale(0.1);

  const ice = new StandardMaterial("glacierIceBucketIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0d0e8");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.25);
  ice.specularColor = Color3.FromHexString("#e0f0ff").scale(0.5);
  ice.alpha = 0.85;

  const root = new TransformNode("glacierIceBucketRoot", scene);
  root.position = new Vector3(BUCKET.x, 0.05, BUCKET.z);
  root.rotation.y = -0.4;

  const barrel = MeshBuilder.CreateCylinder("glacierIceBucketBarrel", {
    height: 0.5, diameterTop: 0.4, diameterBottom: 0.45, tessellation: 12,
  }, scene);
  barrel.position.y = 0.28;
  barrel.parent = root;
  barrel.material = wood;
  barrel.isPickable = false;

  for (const y of [0.15, 0.4]) {
    const band = MeshBuilder.CreateTorus(`glacierIceBucketBand_${y}`, {
      diameter: 0.42, thickness: 0.03, tessellation: 12,
    }, scene);
    band.position.y = y;
    band.rotation.x = Math.PI / 2;
    band.parent = root;
    band.material = iron;
    band.isPickable = false;
  }

  // Bail handle
  const bail = MeshBuilder.CreateTorus("glacierIceBucketBail", {
    diameter: 0.35, thickness: 0.025, tessellation: 12,
  }, scene);
  bail.position.y = 0.55;
  bail.scaling.y = 0.7;
  bail.parent = root;
  bail.material = iron;
  bail.isPickable = false;

  const cubes: Mesh[] = [];
  const positions = [
    [0, 0.55, 0],
    [0.08, 0.52, 0.06],
    [-0.07, 0.53, -0.05],
    [0.05, 0.58, -0.08],
    [-0.06, 0.56, 0.07],
  ] as const;
  for (let i = 0; i < positions.length; i++) {
    const [x, y, z] = positions[i];
    const cube = MeshBuilder.CreateBox(`glacierIceBucketCube_${i}`, {
      width: 0.1 + (i % 3) * 0.02,
      height: 0.08 + (i % 2) * 0.02,
      depth: 0.09 + (i % 3) * 0.015,
    }, scene);
    cube.position.set(x, y, z);
    cube.rotation.set(i * 0.3, i * 0.5, i * 0.2);
    cube.parent = root;
    cube.material = ice;
    cube.isPickable = false;
    cubes.push(cube);
  }

  return {
    root,
    cubes,
    nextClinkAt: performance.now() + 3500 + Math.random() * 4500,
    clinkingUntil: 0,
  };
}

/** Returns true when a nearby ice clink just started (for SFX). */
export function updateGlacierIceBucket(
  refs: GlacierIceBucketRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierIceBucketProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.01;
    return false;
  }

  if (now >= refs.nextClinkAt) {
    refs.clinkingUntil = now + 650;
    refs.nextClinkAt = now + 7500 + Math.random() * 13000;
    if (dist < 13) cue = true;
  }

  if (now < refs.clinkingUntil) {
    const u = 1 - (refs.clinkingUntil - now) / 650;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
    refs.cubes.forEach((c, i) => {
      c.position.y = 0.52 + Math.abs(Math.sin(u * Math.PI * 4 + i)) * 0.06 * (1 - u);
      c.rotation.y += 0.05 * (1 - u);
      const mat = c.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.25 + Math.sin(u * Math.PI) * 0.3);
    });
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0008) * 0.02;
    refs.cubes.forEach((c, i) => {
      const baseY = [0.55, 0.52, 0.53, 0.58, 0.56][i];
      c.position.y = baseY + Math.sin(t * 0.002 + i) * 0.005;
      const mat = c.material as StandardMaterial;
      if (mat) mat.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.25);
    });
  }

  return cue;
}
