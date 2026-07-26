import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Supply barrels by the hub cart — occasionally tip and thud. */
const STACK = { x: 5.6, z: 6.2 };

export function hubBarrelProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - STACK.x, playerZ - STACK.z);
}

export interface HubBarrelRefs {
  root: TransformNode;
  barrels: { mesh: Mesh; baseX: number; baseY: number; baseZ: number; phase: number }[];
  nextRollAt: number;
  rollingUntil: number;
  rollingIndex: number;
}

/** Stacked oak barrels — one rolls a short distance when nudged. */
export function createHubBarrel(scene: Scene): HubBarrelRefs {
  const wood = new StandardMaterial("hubBarrelWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#6a4a28");
  wood.emissiveColor = Color3.FromHexString("#3a2814").scale(0.12);

  const band = new StandardMaterial("hubBarrelBandMat", scene);
  band.diffuseColor = Color3.FromHexString("#4a5058");
  band.emissiveColor = Color3.FromHexString("#303840").scale(0.12);
  band.specularColor = Color3.FromHexString("#a0a8b0").scale(0.4);

  const root = new TransformNode("hubBarrelRoot", scene);
  root.position = new Vector3(STACK.x, 0, STACK.z);
  root.rotation.y = 0.3;

  const barrels: HubBarrelRefs["barrels"] = [];
  const spots = [
    { x: 0, y: 0.35, z: 0 },
    { x: 0.55, y: 0.35, z: 0.15 },
    { x: 0.25, y: 0.95, z: 0.05 },
  ];

  spots.forEach((s, i) => {
    const barrel = MeshBuilder.CreateCylinder(`hubBarrel_${i}`, {
      height: 0.7, diameter: 0.5, tessellation: 10,
    }, scene);
    barrel.position.set(s.x, s.y, s.z);
    barrel.parent = root;
    barrel.material = wood;
    barrel.isPickable = false;

    for (const oy of [-0.18, 0.18]) {
      const hoop = MeshBuilder.CreateTorus(`hubBarrelHoop_${i}_${oy}`, {
        diameter: 0.52, thickness: 0.03, tessellation: 12,
      }, scene);
      hoop.position.set(s.x, s.y + oy, s.z);
      hoop.rotation.x = Math.PI / 2;
      hoop.parent = root;
      hoop.material = band;
      hoop.isPickable = false;
    }

    barrels.push({
      mesh: barrel,
      baseX: s.x,
      baseY: s.y,
      baseZ: s.z,
      phase: Math.random() * Math.PI * 2,
    });
  });

  return {
    root,
    barrels,
    nextRollAt: performance.now() + 3000 + Math.random() * 4000,
    rollingUntil: 0,
    rollingIndex: 0,
  };
}

/** Returns true when a nearby barrel roll just started (for SFX). */
export function updateHubBarrel(
  refs: HubBarrelRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubBarrelProximity(playerX, playerZ);
  const near = dist < 22;

  if (!near) {
    refs.barrels.forEach((b) => {
      b.mesh.rotation.z = Math.sin(t * 0.0004 + b.phase) * 0.02;
    });
    return false;
  }

  if (now >= refs.nextRollAt) {
    refs.rollingUntil = now + 900;
    refs.rollingIndex = Math.floor(Math.random() * refs.barrels.length);
    refs.nextRollAt = now + 7000 + Math.random() * 12000;
    if (dist < 12) cue = true;
  }

  refs.barrels.forEach((b, i) => {
    if (now < refs.rollingUntil && i === refs.rollingIndex) {
      const u = 1 - (refs.rollingUntil - now) / 900;
      b.mesh.rotation.z = u * Math.PI * 1.6;
      b.mesh.position.x = b.baseX + Math.sin(u * Math.PI) * 0.55;
      b.mesh.position.y = b.baseY + Math.sin(u * Math.PI) * 0.12;
      b.mesh.position.z = b.baseZ + u * 0.2;
    } else if (now >= refs.rollingUntil) {
      // Ease back toward base
      b.mesh.position.x += (b.baseX - b.mesh.position.x) * 0.08;
      b.mesh.position.y += (b.baseY - b.mesh.position.y) * 0.08;
      b.mesh.position.z += (b.baseZ - b.mesh.position.z) * 0.08;
      b.mesh.rotation.z += (Math.sin(t * 0.0006 + b.phase) * 0.03 - b.mesh.rotation.z) * 0.1;
    }
  });

  return cue;
}
