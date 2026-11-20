import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Frosted bench on the lake shore — wood groans when ice shifts under it. */
const BENCH = { x: 58, z: 46 };

export function lakeIceBenchProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - BENCH.x, playerZ - BENCH.z);
}

/** 0–1 for soft HUD flash near bench groan. */
export function lakeIceBenchStrength(playerX: number, playerZ: number): number {
  const d = lakeIceBenchProximity(playerX, playerZ);
  return d < 16 ? 1 - d / 16 : 0;
}

export interface LakeIceBenchRefs {
  root: TransformNode;
  seat: Mesh;
  nextGroanAt: number;
  groaningUntil: number;
}

/** Simple plank bench rimed with ice, rocking slightly on groan. */
export function createLakeIceBench(scene: Scene): LakeIceBenchRefs {
  const wood = new StandardMaterial("lakeIceBenchWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#4a3020");
  wood.emissiveColor = Color3.FromHexString("#2a1810").scale(0.1);

  const ice = new StandardMaterial("lakeIceBenchIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.7;

  const root = new TransformNode("lakeIceBenchRoot", scene);
  root.position = new Vector3(BENCH.x, 0.05, BENCH.z);
  root.rotation.y = -0.6;

  // Legs
  for (const ox of [-0.45, 0.45]) {
    for (const oz of [-0.15, 0.15]) {
      const leg = MeshBuilder.CreateBox(`lakeIceBenchLeg_${ox}_${oz}`, {
        width: 0.08, height: 0.4, depth: 0.08,
      }, scene);
      leg.position.set(ox, 0.2, oz);
      leg.parent = root;
      leg.material = wood;
      leg.isPickable = false;
    }
  }

  const seat = MeshBuilder.CreateBox("lakeIceBenchSeat", {
    width: 1.1, height: 0.08, depth: 0.4,
  }, scene);
  seat.position.y = 0.42;
  seat.parent = root;
  seat.material = wood;
  seat.isPickable = false;

  const back = MeshBuilder.CreateBox("lakeIceBenchBack", {
    width: 1.1, height: 0.35, depth: 0.06,
  }, scene);
  back.position.set(0, 0.6, -0.18);
  back.parent = root;
  back.material = wood;
  back.isPickable = false;

  // Frost rime on seat
  const rime = MeshBuilder.CreateBox("lakeIceBenchRime", {
    width: 1.05, height: 0.03, depth: 0.35,
  }, scene);
  rime.position.y = 0.47;
  rime.parent = root;
  rime.material = ice;
  rime.isPickable = false;

  // Icicles under seat
  for (let i = 0; i < 4; i++) {
    const tip = MeshBuilder.CreateCylinder(`lakeIceBenchIcicle_${i}`, {
      height: 0.15 + i * 0.03, diameterTop: 0.01, diameterBottom: 0.04, tessellation: 4,
    }, scene);
    tip.position.set(-0.35 + i * 0.22, 0.28, 0.1);
    tip.parent = root;
    tip.material = ice;
    tip.isPickable = false;
  }

  return {
    root,
    seat,
    nextGroanAt: performance.now() + 3500 + Math.random() * 4500,
    groaningUntil: 0,
  };
}

/** Returns true when a nearby bench groan just started (for SFX). */
export function updateLakeIceBench(
  refs: LakeIceBenchRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = lakeIceBenchProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.root.rotation.z = Math.sin(t * 0.0004) * 0.015;
    return false;
  }

  if (now >= refs.nextGroanAt) {
    refs.groaningUntil = now + 700;
    refs.nextGroanAt = now + 7500 + Math.random() * 13000;
    if (dist < 12) cue = true;
  }

  if (now < refs.groaningUntil) {
    const u = 1 - (refs.groaningUntil - now) / 700;
    refs.root.rotation.z = Math.sin(u * Math.PI * 3) * 0.06 * (1 - u);
    refs.root.position.y = 0.05 + Math.sin(u * Math.PI) * 0.03;
    refs.seat.rotation.x = Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
  } else {
    refs.root.rotation.z = Math.sin(t * 0.0008) * 0.02;
    refs.root.position.y = 0.05;
    refs.seat.rotation.x = 0;
  }

  return cue;
}
