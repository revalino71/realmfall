import { Scene, Mesh } from "@babylonjs/core";

const CART = { x: 18, z: 64 };

export interface WagonCreakRefs {
  wheels: Mesh[];
  cart: Mesh | null;
  nextRockAt: number;
  rockUntil: number;
}

/** Distance to the Frostmere ruin cart. */
export function wagonProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - CART.x, playerZ - CART.z);
}

/** Subtle wind-rock on the abandoned cart wheels. */
export function createWagonCreak(scene: Scene): WagonCreakRefs {
  const wheels = scene.meshes.filter((m) => m.name.startsWith("ruinWheel_")) as Mesh[];
  const cart = (scene.getMeshByName("ruinCart") as Mesh | null) ?? null;
  return {
    wheels,
    cart,
    nextRockAt: performance.now() + 3000 + Math.random() * 5000,
    rockUntil: 0,
  };
}

/** Returns true when a nearby rock just started (for creak SFX). */
export function updateWagonCreak(
  refs: WagonCreakRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let creaked = false;
  const now = performance.now();
  const dist = wagonProximity(playerX, playerZ);
  const near = dist < 45;

  if (near && now >= refs.nextRockAt) {
    refs.rockUntil = now + 700;
    refs.nextRockAt = now + 6000 + Math.random() * 12000;
    if (dist < 16) creaked = true;
  }

  refs.wheels.forEach((w, i) => {
    if (now < refs.rockUntil) {
      const u = 1 - (refs.rockUntil - now) / 700;
      w.rotation.x = Math.sin(u * Math.PI * 3 + i) * 0.12 * (1 - u);
    } else {
      w.rotation.x = Math.sin(t * 0.0008 + i) * 0.02;
    }
  });

  if (refs.cart) {
    if (now < refs.rockUntil) {
      const u = 1 - (refs.rockUntil - now) / 700;
      refs.cart.rotation.z = Math.sin(u * Math.PI * 2) * 0.025 * (1 - u);
    } else {
      refs.cart.rotation.z = Math.sin(t * 0.0006) * 0.008;
    }
  }

  return creaked;
}
