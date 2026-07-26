import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Animal water trough by the hub stables crates. */
const TROUGH = { x: 4.8, z: 3.8 };

export function hubWaterTroughProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - TROUGH.x, playerZ - TROUGH.z);
}

export interface HubWaterTroughRefs {
  root: TransformNode;
  water: Mesh;
  nextLapAt: number;
  lappingUntil: number;
}

/** Long wooden trough with icy meltwater — occasional lap/slosh. */
export function createHubWaterTrough(scene: Scene): HubWaterTroughRefs {
  const wood = new StandardMaterial("hubTroughWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const waterMat = new StandardMaterial("hubTroughWaterMat", scene);
  waterMat.diffuseColor = Color3.FromHexString("#5a8098");
  waterMat.emissiveColor = Color3.FromHexString("#3a6080").scale(0.22);
  waterMat.alpha = 0.72;
  waterMat.specularColor = Color3.FromHexString("#c0e0ff").scale(0.45);

  const ice = new StandardMaterial("hubTroughIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#c0d8e8");
  ice.emissiveColor = Color3.FromHexString("#80a8c8").scale(0.15);
  ice.alpha = 0.8;

  const root = new TransformNode("hubWaterTroughRoot", scene);
  root.position = new Vector3(TROUGH.x, 0, TROUGH.z);
  root.rotation.y = 0.3;

  const body = MeshBuilder.CreateBox("hubTroughBody", {
    width: 1.6, height: 0.45, depth: 0.55,
  }, scene);
  body.position.y = 0.28;
  body.parent = root;
  body.material = wood;
  body.isPickable = false;

  // Hollow: water surface
  const water = MeshBuilder.CreateBox("hubTroughWater", {
    width: 1.4, height: 0.08, depth: 0.4,
  }, scene);
  water.position.y = 0.38;
  water.parent = root;
  water.material = waterMat;
  water.isPickable = false;

  // Ice rim chips
  for (const ox of [-0.5, 0.2, 0.55]) {
    const chip = MeshBuilder.CreateBox(`hubTroughIce_${ox}`, {
      width: 0.2, height: 0.06, depth: 0.12,
    }, scene);
    chip.position.set(ox, 0.48, 0.18);
    chip.rotation.y = ox * 0.4;
    chip.parent = root;
    chip.material = ice;
    chip.isPickable = false;
  }

  // Legs
  for (const [lx, lz] of [[-0.65, 0.2], [0.65, 0.2], [-0.65, -0.2], [0.65, -0.2]] as const) {
    const leg = MeshBuilder.CreateBox(`hubTroughLeg_${lx}_${lz}`, {
      width: 0.1, height: 0.25, depth: 0.1,
    }, scene);
    leg.position.set(lx, 0.12, lz);
    leg.parent = root;
    leg.material = wood;
    leg.isPickable = false;
  }

  return {
    root,
    water,
    nextLapAt: performance.now() + 2500 + Math.random() * 3500,
    lappingUntil: 0,
  };
}

/** Returns true when a nearby water lap just started (for SFX). */
export function updateHubWaterTrough(
  refs: HubWaterTroughRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubWaterTroughProximity(playerX, playerZ);
  const near = dist < 22;

  const mat = refs.water.material as StandardMaterial;

  if (!near) {
    refs.water.position.y = 0.38 + Math.sin(t * 0.001) * 0.005;
    if (mat) mat.emissiveColor = Color3.FromHexString("#3a6080").scale(0.18);
    return false;
  }

  if (now >= refs.nextLapAt) {
    refs.lappingUntil = now + 650;
    refs.nextLapAt = now + 6000 + Math.random() * 11000;
    if (dist < 11) cue = true;
  }

  if (now < refs.lappingUntil) {
    const u = 1 - (refs.lappingUntil - now) / 650;
    refs.water.position.y = 0.38 + Math.sin(u * Math.PI * 5) * 0.025 * (1 - u);
    refs.water.scaling.y = 1 + Math.sin(u * Math.PI * 4) * 0.3;
    if (mat) mat.emissiveColor = Color3.FromHexString("#50a0c8").scale(0.2 + Math.sin(u * Math.PI) * 0.25);
  } else {
    refs.water.position.y = 0.38 + Math.sin(t * 0.0015) * 0.008;
    refs.water.scaling.y = 1;
    if (mat) mat.emissiveColor = Color3.FromHexString("#3a6080").scale(0.2 + 0.05 * Math.sin(t * 0.002));
  }

  return cue;
}
