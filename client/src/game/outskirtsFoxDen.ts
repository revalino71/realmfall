import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

/** Snow-bank fox den on the pine ridge — soft yips from inside. */
const DEN = { x: -10, z: 52 };

export function outskirtsFoxDenProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - DEN.x, playerZ - DEN.z);
}

/** 0–1 for soft HUD wash near den yips. */
export function outskirtsFoxDenStrength(playerX: number, playerZ: number): number {
  const d = outskirtsFoxDenProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface OutskirtsFoxDenRefs {
  root: TransformNode;
  ears: Mesh[];
  nextYipAt: number;
  yippingUntil: number;
}

/** Snow mound with dark burrow mouth — fox ears peek and twitch on yip. */
export function createOutskirtsFoxDen(scene: Scene): OutskirtsFoxDenRefs {
  const snow = new StandardMaterial("outskirtsFoxDenSnowMat", scene);
  snow.diffuseColor = Color3.FromHexString("#d8e4f0");
  snow.emissiveColor = Color3.FromHexString("#a0b0c0").scale(0.12);

  const dark = new StandardMaterial("outskirtsFoxDenDarkMat", scene);
  dark.diffuseColor = Color3.FromHexString("#2a2418");
  dark.emissiveColor = Color3.FromHexString("#100c08").scale(0.08);

  const fur = new StandardMaterial("outskirtsFoxDenFurMat", scene);
  fur.diffuseColor = Color3.FromHexString("#b06830");
  fur.emissiveColor = Color3.FromHexString("#603018").scale(0.15);

  const root = new TransformNode("outskirtsFoxDenRoot", scene);
  root.position = new Vector3(DEN.x, 0, DEN.z);
  root.rotation.y = -0.8;

  const mound = MeshBuilder.CreateSphere("outskirtsFoxDenMound", {
    diameter: 1.4, segments: 8,
  }, scene);
  mound.scaling.set(1.2, 0.55, 1.0);
  mound.position.y = 0.3;
  mound.parent = root;
  mound.material = snow;
  mound.isPickable = false;

  const mouth = MeshBuilder.CreateSphere("outskirtsFoxDenMouth", {
    diameter: 0.45, segments: 6,
  }, scene);
  mouth.scaling.set(1, 0.7, 0.5);
  mouth.position.set(0, 0.25, 0.55);
  mouth.parent = root;
  mouth.material = dark;
  mouth.isPickable = false;

  // Peeking fox head
  const head = MeshBuilder.CreateSphere("outskirtsFoxDenHead", {
    diameter: 0.22, segments: 6,
  }, scene);
  head.position.set(0.05, 0.32, 0.48);
  head.parent = root;
  head.material = fur;
  head.isPickable = false;

  const ears: Mesh[] = [];
  for (const side of [-1, 1]) {
    const ear = MeshBuilder.CreateCylinder(`outskirtsFoxDenEar_${side}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.07, tessellation: 4,
    }, scene);
    ear.position.set(side * 0.07, 0.44, 0.48);
    ear.rotation.z = side * 0.25;
    ear.parent = root;
    ear.material = fur;
    ear.isPickable = false;
    ears.push(ear);
  }

  // Scattered prints
  for (let i = 0; i < 3; i++) {
    const print = MeshBuilder.CreateSphere(`outskirtsFoxDenPrint_${i}`, {
      diameter: 0.1, segments: 4,
    }, scene);
    print.scaling.y = 0.15;
    print.position.set(0.3 + i * 0.25, 0.02, 0.7 + i * 0.15);
    print.parent = root;
    print.material = dark;
    print.isPickable = false;
  }

  return {
    root,
    ears,
    nextYipAt: performance.now() + 4000 + Math.random() * 5000,
    yippingUntil: 0,
  };
}

/** Returns true when a nearby fox yip just started (for SFX). */
export function updateOutskirtsFoxDen(
  refs: OutskirtsFoxDenRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = outskirtsFoxDenProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.ears.forEach((e, i) => {
      e.rotation.z = (i === 0 ? -1 : 1) * 0.25;
    });
    return false;
  }

  if (now >= refs.nextYipAt) {
    refs.yippingUntil = now + 500;
    refs.nextYipAt = now + 9000 + Math.random() * 16000;
    if (dist < 15) cue = true;
  }

  if (now < refs.yippingUntil) {
    const u = 1 - (refs.yippingUntil - now) / 500;
    refs.ears.forEach((e, i) => {
      const side = i === 0 ? -1 : 1;
      e.rotation.z = side * (0.25 + Math.sin(u * Math.PI * 5) * 0.35 * (1 - u));
    });
    refs.root.scaling.y = 1 + Math.sin(u * Math.PI) * 0.04;
  } else {
    refs.ears.forEach((e, i) => {
      const side = i === 0 ? -1 : 1;
      e.rotation.z = side * (0.25 + Math.sin(t * 0.001 + i) * 0.05);
    });
    refs.root.scaling.y = 1;
  }

  return cue;
}
