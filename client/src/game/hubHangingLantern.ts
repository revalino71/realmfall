import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode, PointLight,
} from "@babylonjs/core";

/** Hanging lantern under the hub lean-to eave. */
const LANTERN = { x: -1.8, z: 7.2 };

export function hubHangingLanternProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LANTERN.x, playerZ - LANTERN.z);
}

export interface HubHangingLanternRefs {
  root: TransformNode;
  pivot: TransformNode;
  flame: Mesh;
  light: PointLight;
  nextSwayAt: number;
  swayingUntil: number;
}

/** Brass lantern on a chain — sways and creaks in the hub draft. */
export function createHubHangingLantern(scene: Scene): HubHangingLanternRefs {
  const brass = new StandardMaterial("hubHangLanternBrassMat", scene);
  brass.diffuseColor = Color3.FromHexString("#8a6a30");
  brass.emissiveColor = Color3.FromHexString("#c4a050").scale(0.2);
  brass.specularColor = Color3.FromHexString("#ffd080").scale(0.45);

  const glass = new StandardMaterial("hubHangLanternGlassMat", scene);
  glass.diffuseColor = Color3.FromHexString("#f0d080");
  glass.emissiveColor = Color3.FromHexString("#ffc060").scale(0.45);
  glass.alpha = 0.75;

  const chainMat = new StandardMaterial("hubHangLanternChainMat", scene);
  chainMat.diffuseColor = Color3.FromHexString("#4a5058");
  chainMat.emissiveColor = Color3.FromHexString("#303840").scale(0.12);

  const flameMat = new StandardMaterial("hubHangLanternFlameMat", scene);
  flameMat.diffuseColor = Color3.FromHexString("#ff9020");
  flameMat.emissiveColor = Color3.FromHexString("#ff7020").scale(0.8);
  flameMat.disableLighting = true;

  const root = new TransformNode("hubHangLanternRoot", scene);
  root.position = new Vector3(LANTERN.x, 2.6, LANTERN.z);

  const hook = MeshBuilder.CreateBox("hubHangLanternHook", {
    width: 0.12, height: 0.06, depth: 0.12,
  }, scene);
  hook.parent = root;
  hook.material = brass;
  hook.isPickable = false;

  const chain = MeshBuilder.CreateCylinder("hubHangLanternChain", {
    height: 0.45, diameter: 0.03, tessellation: 5,
  }, scene);
  chain.position.y = -0.22;
  chain.parent = root;
  chain.material = chainMat;
  chain.isPickable = false;

  const pivot = new TransformNode("hubHangLanternPivot", scene);
  pivot.parent = root;
  pivot.position.y = -0.45;

  const body = MeshBuilder.CreateCylinder("hubHangLanternBody", {
    height: 0.35, diameterTop: 0.22, diameterBottom: 0.28, tessellation: 8,
  }, scene);
  body.position.y = -0.1;
  body.parent = pivot;
  body.material = glass;
  body.isPickable = false;

  const cap = MeshBuilder.CreateCylinder("hubHangLanternCap", {
    height: 0.08, diameter: 0.3, tessellation: 8,
  }, scene);
  cap.position.y = 0.1;
  cap.parent = pivot;
  cap.material = brass;
  cap.isPickable = false;

  const base = MeshBuilder.CreateCylinder("hubHangLanternBase", {
    height: 0.06, diameter: 0.26, tessellation: 8,
  }, scene);
  base.position.y = -0.28;
  base.parent = pivot;
  base.material = brass;
  base.isPickable = false;

  const flame = MeshBuilder.CreateSphere("hubHangLanternFlame", {
    diameter: 0.1, segments: 5,
  }, scene);
  flame.position.y = -0.08;
  flame.scaling.set(0.7, 1.3, 0.7);
  flame.parent = pivot;
  flame.material = flameMat;
  flame.isPickable = false;

  const light = new PointLight(
    "hubHangLanternLight",
    new Vector3(LANTERN.x, 2.0, LANTERN.z),
    scene,
  );
  light.diffuse = Color3.FromHexString("#ffb060");
  light.intensity = 0.45;
  light.range = 6;

  return {
    root,
    pivot,
    flame,
    light,
    nextSwayAt: performance.now() + 2000 + Math.random() * 3000,
    swayingUntil: 0,
  };
}

/** Returns true when a nearby sway gust just started (for SFX). */
export function updateHubHangingLantern(
  refs: HubHangingLanternRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubHangingLanternProximity(playerX, playerZ);
  const near = dist < 22;

  refs.flame.scaling.y = 1.2 + 0.25 * Math.sin(t * 0.014);
  refs.light.intensity = near ? 0.4 + 0.12 * Math.sin(t * 0.01) : 0.2;

  if (!near) {
    refs.pivot.rotation.z = Math.sin(t * 0.0008) * 0.06;
    refs.pivot.rotation.x = Math.sin(t * 0.0006) * 0.04;
    return false;
  }

  if (now >= refs.nextSwayAt) {
    refs.swayingUntil = now + 900;
    refs.nextSwayAt = now + 5000 + Math.random() * 9000;
    if (dist < 11) cue = true;
  }

  if (now < refs.swayingUntil) {
    const u = 1 - (refs.swayingUntil - now) / 900;
    refs.pivot.rotation.z = Math.sin(u * Math.PI * 3) * 0.35 * (1 - u * 0.4);
    refs.pivot.rotation.x = Math.sin(u * Math.PI * 2.2) * 0.2 * (1 - u);
  } else {
    refs.pivot.rotation.z = Math.sin(t * 0.0012) * 0.12;
    refs.pivot.rotation.x = Math.sin(t * 0.0009) * 0.08;
  }

  refs.light.position.set(
    LANTERN.x + refs.pivot.rotation.z * 0.15,
    2.0,
    LANTERN.z + refs.pivot.rotation.x * 0.1,
  );

  return cue;
}
