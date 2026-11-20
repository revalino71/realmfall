import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";

/** Frost-rimed prayer wheel on the glacier path — spins with a soft drone. */
const WHEEL = { x: -45, z: 72 };

export function glacierPrayerWheelProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - WHEEL.x, playerZ - WHEEL.z);
}

/** 0–1 for soft HUD wash near spinning wheel. */
export function glacierPrayerWheelStrength(playerX: number, playerZ: number): number {
  const d = glacierPrayerWheelProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface GlacierPrayerWheelRefs {
  root: TransformNode;
  drum: TransformNode;
  nextSpinAt: number;
  spinningUntil: number;
}

/** Vertical drum on a post — wind gust spins it with a low hum. */
export function createGlacierPrayerWheel(scene: Scene): GlacierPrayerWheelRefs {
  const wood = new StandardMaterial("glacierPrayerWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.12);

  const brass = new StandardMaterial("glacierPrayerBrassMat", scene);
  brass.diffuseColor = Color3.FromHexString("#a08040");
  brass.emissiveColor = Color3.FromHexString("#806028").scale(0.2);
  brass.specularColor = Color3.FromHexString("#e0c060").scale(0.4);

  const ice = new StandardMaterial("glacierPrayerIceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.22);
  ice.alpha = 0.75;

  const root = new TransformNode("glacierPrayerWheelRoot", scene);
  root.position = new Vector3(WHEEL.x, 0, WHEEL.z);
  root.rotation.y = 0.6;

  const post = MeshBuilder.CreateCylinder("glacierPrayerPost", {
    height: 1.6, diameter: 0.1, tessellation: 6,
  }, scene);
  post.position.y = 0.8;
  post.parent = root;
  post.material = wood;
  post.isPickable = false;

  const drum = new TransformNode("glacierPrayerDrumPivot", scene);
  drum.parent = root;
  drum.position.set(0, 1.15, 0);

  const cylinder = MeshBuilder.CreateCylinder("glacierPrayerDrum", {
    height: 0.55, diameter: 0.45, tessellation: 14,
  }, scene);
  cylinder.rotation.z = Math.PI / 2;
  cylinder.parent = drum;
  cylinder.material = brass;
  cylinder.isPickable = false;

  // Mantra bands
  for (const oy of [-0.12, 0.12]) {
    const band = MeshBuilder.CreateTorus(`glacierPrayerBand_${oy}`, {
      diameter: 0.48, thickness: 0.03, tessellation: 14,
    }, scene);
    band.position.set(oy, 0, 0);
    band.rotation.y = Math.PI / 2;
    band.parent = drum;
    band.material = ice;
    band.isPickable = false;
  }

  // Cap
  const cap = MeshBuilder.CreateSphere("glacierPrayerCap", {
    diameter: 0.2, segments: 6,
  }, scene);
  cap.position.y = 1.5;
  cap.parent = root;
  cap.material = brass;
  cap.isPickable = false;

  // Base stone
  const base = MeshBuilder.CreateCylinder("glacierPrayerBase", {
    height: 0.15, diameter: 0.5, tessellation: 8,
  }, scene);
  base.position.y = 0.08;
  base.parent = root;
  base.material = ice;
  base.isPickable = false;

  return {
    root,
    drum,
    nextSpinAt: performance.now() + 3500 + Math.random() * 4500,
    spinningUntil: 0,
  };
}

/** Returns true when a nearby prayer-wheel spin just started (for SFX). */
export function updateGlacierPrayerWheel(
  refs: GlacierPrayerWheelRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = glacierPrayerWheelProximity(playerX, playerZ);
  const near = dist < 26;

  if (!near) {
    refs.drum.rotation.x = t * 0.0003;
    return false;
  }

  if (now >= refs.nextSpinAt) {
    refs.spinningUntil = now + 1400;
    refs.nextSpinAt = now + 8000 + Math.random() * 14000;
    if (dist < 14) cue = true;
  }

  if (now < refs.spinningUntil) {
    const u = 1 - (refs.spinningUntil - now) / 1400;
    const speed = 8 + Math.sin(u * Math.PI) * 10;
    refs.drum.rotation.x += speed * 0.016;
    refs.root.rotation.z = Math.sin(u * Math.PI * 4) * 0.03 * (1 - u);
  } else {
    refs.drum.rotation.x += 0.008;
    refs.root.rotation.z = Math.sin(t * 0.0005) * 0.015;
  }

  return cue;
}
