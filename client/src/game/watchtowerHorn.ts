import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Brass signal horn on the Vale Watchtower overhang. */
const HORN = { x: -4.2, y: 11.8, z: 34.6 };

export function watchtowerHornProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - HORN.x, playerZ - HORN.z);
}

export interface WatchtowerHornRefs {
  root: TransformNode;
  bell: Mesh;
  nextCallAt: number;
  callUntil: number;
}

/** Curved watchtower horn — tips and “sounds” when a call starts. */
export function createWatchtowerHorn(scene: Scene): WatchtowerHornRefs {
  const brass = new StandardMaterial("watchtowerHornBrassMat", scene);
  brass.diffuseColor = Color3.FromHexString("#8a6a30");
  brass.emissiveColor = Color3.FromHexString("#c4a050").scale(0.18);
  brass.specularColor = Color3.FromHexString("#ffd080").scale(0.55);
  brass.specularPower = 48;

  const root = new TransformNode("watchtowerHornRoot", scene);
  root.position = new Vector3(HORN.x, HORN.y, HORN.z);
  root.rotation.y = 0.85;
  root.rotation.z = -0.25;

  const mouth = MeshBuilder.CreateCylinder("watchtowerHornMouth", {
    height: 0.22, diameterTop: 0.08, diameterBottom: 0.14, tessellation: 8,
  }, scene);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.x = -0.15;
  mouth.parent = root;
  mouth.material = brass;
  mouth.isPickable = false;

  const tube = MeshBuilder.CreateCylinder("watchtowerHornTube", {
    height: 0.7, diameterTop: 0.1, diameterBottom: 0.2, tessellation: 8,
  }, scene);
  tube.rotation.z = Math.PI / 2.4;
  tube.position.set(0.25, -0.05, 0);
  tube.parent = root;
  tube.material = brass;
  tube.isPickable = false;

  const bell = MeshBuilder.CreateCylinder("watchtowerHornBell", {
    height: 0.35, diameterTop: 0.18, diameterBottom: 0.42, tessellation: 10,
  }, scene);
  bell.rotation.z = Math.PI / 2.6;
  bell.position.set(0.65, -0.12, 0);
  bell.parent = root;
  bell.material = brass;
  bell.isPickable = false;

  // Mount bracket
  const bracket = MeshBuilder.CreateBox("watchtowerHornBracket", {
    width: 0.12, height: 0.18, depth: 0.08,
  }, scene);
  bracket.position.set(-0.05, 0.05, 0);
  bracket.parent = root;
  bracket.material = brass;
  bracket.isPickable = false;

  return {
    root,
    bell,
    nextCallAt: performance.now() + 8000 + Math.random() * 12000,
    callUntil: 0,
  };
}

/** Returns true when a nearby horn call just started (for SFX / echo). */
export function updateWatchtowerHorn(
  refs: WatchtowerHornRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = watchtowerHornProximity(playerX, playerZ);
  const near = dist < 55;

  if (!near) {
    refs.root.rotation.x = 0;
    return false;
  }

  // Calls are rarer — matches distant-horn cadence
  if (now >= refs.nextCallAt) {
    refs.callUntil = now + 2200;
    refs.nextCallAt = now + 28_000 + Math.random() * 45_000;
    if (dist < 32) cue = true;
  }

  const mat = refs.bell.material as StandardMaterial;

  if (now < refs.callUntil) {
    const u = 1 - (refs.callUntil - now) / 2200;
    // Tip up while sounding
    refs.root.rotation.x = -Math.sin(Math.min(1, u * 1.5) * Math.PI) * 0.18;
    refs.root.rotation.z = -0.25 + Math.sin(u * Math.PI * 2) * 0.04 * (1 - u);
    refs.bell.scaling.set(
      1 + Math.sin(u * Math.PI) * 0.06,
      1 + Math.sin(u * Math.PI) * 0.04,
      1 + Math.sin(u * Math.PI) * 0.06,
    );
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#c4a050").scale(0.18 + (1 - u) * 0.25);
    }
  } else {
    refs.root.rotation.x = Math.sin(t * 0.0005) * 0.02;
    refs.root.rotation.z = -0.25 + Math.cos(t * 0.0004) * 0.015;
    refs.bell.scaling.set(1, 1, 1);
    if (mat) {
      mat.emissiveColor = Color3.FromHexString("#c4a050").scale(0.18);
    }
  }

  return cue;
}
