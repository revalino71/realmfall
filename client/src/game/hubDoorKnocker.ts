import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Brass knocker on the hub lean-to door. */
const KNOCKER = { x: -2.8, z: 6.5 };

export function hubDoorKnockerProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - KNOCKER.x, playerZ - KNOCKER.z);
}

export interface HubDoorKnockerRefs {
  root: TransformNode;
  hinge: TransformNode;
  nextKnockAt: number;
  knockingUntil: number;
}

/** Heavy brass ring knocker — swings and clacks on the plate. */
export function createHubDoorKnocker(scene: Scene): HubDoorKnockerRefs {
  const wood = new StandardMaterial("hubKnockerWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a3a22");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const brass = new StandardMaterial("hubKnockerBrassMat", scene);
  brass.diffuseColor = Color3.FromHexString("#9a7a38");
  brass.emissiveColor = Color3.FromHexString("#c4a050").scale(0.25);
  brass.specularColor = Color3.FromHexString("#ffd080").scale(0.55);
  brass.specularPower = 48;

  const root = new TransformNode("hubDoorKnockerRoot", scene);
  root.position = new Vector3(KNOCKER.x, 1.35, KNOCKER.z);
  root.rotation.y = Math.PI;

  const plate = MeshBuilder.CreateBox("hubKnockerPlate", {
    width: 0.28, height: 0.35, depth: 0.04,
  }, scene);
  plate.parent = root;
  plate.material = wood;
  plate.isPickable = false;

  const boss = MeshBuilder.CreateCylinder("hubKnockerBoss", {
    height: 0.05, diameter: 0.12, tessellation: 10,
  }, scene);
  boss.rotation.x = Math.PI / 2;
  boss.position.z = 0.04;
  boss.parent = root;
  boss.material = brass;
  boss.isPickable = false;

  const hinge = new TransformNode("hubKnockerHinge", scene);
  hinge.parent = root;
  hinge.position.set(0, 0.05, 0.06);

  const ring = MeshBuilder.CreateTorus("hubKnockerRing", {
    diameter: 0.16, thickness: 0.025, tessellation: 14,
  }, scene);
  ring.position.y = -0.1;
  ring.parent = hinge;
  ring.material = brass;
  ring.isPickable = false;

  const striker = MeshBuilder.CreateSphere("hubKnockerStriker", {
    diameter: 0.06, segments: 6,
  }, scene);
  striker.position.set(0, -0.18, 0.02);
  striker.parent = hinge;
  striker.material = brass;
  striker.isPickable = false;

  return {
    root,
    hinge,
    nextKnockAt: performance.now() + 3000 + Math.random() * 4000,
    knockingUntil: 0,
  };
}

/** Returns true when a nearby knock just started (for SFX). */
export function updateHubDoorKnocker(
  refs: HubDoorKnockerRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubDoorKnockerProximity(playerX, playerZ);
  const near = dist < 20;

  if (!near) {
    refs.hinge.rotation.x = Math.sin(t * 0.0005) * 0.05;
    return false;
  }

  if (now >= refs.nextKnockAt) {
    refs.knockingUntil = now + 600;
    refs.nextKnockAt = now + 9000 + Math.random() * 14000;
    if (dist < 10) cue = true;
  }

  if (now < refs.knockingUntil) {
    const u = 1 - (refs.knockingUntil - now) / 600;
    refs.hinge.rotation.x = Math.sin(u * Math.PI * 2) * 0.7 * (1 - u * 0.3);
  } else {
    refs.hinge.rotation.x = Math.sin(t * 0.0009) * 0.08;
  }

  return cue;
}
