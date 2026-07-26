import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
} from "@babylonjs/core";

const LINE = { x: 5.2, z: 3.5 };

export function hubLaundryProximity(playerX: number, playerZ: number): number {
  return Math.hypot(playerX - LINE.x, playerZ - LINE.z);
}

export interface HubLaundryRefs {
  root: TransformNode;
  cloths: Mesh[];
  nextFlapAt: number;
  flapUntil: number;
}

/** Laundry line by the hub crates — cloth flaps in the wind. */
export function createHubLaundry(scene: Scene): HubLaundryRefs {
  const wood = new StandardMaterial("hubLaundryWoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4028");
  wood.emissiveColor = Color3.FromHexString("#2a1c10").scale(0.1);

  const rope = new StandardMaterial("hubLaundryRopeMat", scene);
  rope.diffuseColor = Color3.FromHexString("#6a5a48");
  rope.emissiveColor = Color3.FromHexString("#3a3028").scale(0.08);

  const clothColors = ["#c8d0d8", "#8a9a70", "#a07060"];

  const root = new TransformNode("hubLaundryRoot", scene);
  root.position = new Vector3(LINE.x, 0, LINE.z);
  root.rotation.y = -0.4;

  for (const ox of [-1.1, 1.1]) {
    const post = MeshBuilder.CreateCylinder(`hubLaundryPost_${ox}`, {
      height: 1.8, diameter: 0.08, tessellation: 6,
    }, scene);
    post.position.set(ox, 0.9, 0);
    post.parent = root;
    post.material = wood;
    post.isPickable = false;
  }

  const line = MeshBuilder.CreateCylinder("hubLaundryLine", {
    height: 2.2, diameter: 0.03, tessellation: 5,
  }, scene);
  line.rotation.z = Math.PI / 2;
  line.position.y = 1.7;
  line.parent = root;
  line.material = rope;
  line.isPickable = false;

  const cloths: Mesh[] = [];
  clothColors.forEach((hex, i) => {
    const mat = new StandardMaterial(`hubLaundryClothMat_${i}`, scene);
    mat.diffuseColor = Color3.FromHexString(hex);
    mat.emissiveColor = Color3.FromHexString(hex).scale(0.08);
    mat.backFaceCulling = false;

    const cloth = MeshBuilder.CreatePlane(`hubLaundryCloth_${i}`, {
      width: 0.45, height: 0.55,
    }, scene);
    cloth.position.set(-0.7 + i * 0.7, 1.35, 0.02);
    cloth.parent = root;
    cloth.material = mat;
    cloth.isPickable = false;
    cloths.push(cloth);
  });

  return {
    root,
    cloths,
    nextFlapAt: performance.now() + 2000 + Math.random() * 3000,
    flapUntil: 0,
  };
}

/** Returns true when a nearby flap gust just started (for SFX). */
export function updateHubLaundry(
  refs: HubLaundryRefs,
  t: number,
  playerX: number,
  playerZ: number,
  gust = 1,
): boolean {
  let cue = false;
  const now = performance.now();
  const dist = hubLaundryProximity(playerX, playerZ);
  const near = dist < 28;

  if (!near) {
    refs.cloths.forEach((c, i) => {
      c.rotation.x = Math.sin(t * 0.0005 + i) * 0.05;
    });
    return false;
  }

  if (now >= refs.nextFlapAt) {
    refs.flapUntil = now + 900;
    refs.nextFlapAt = now + (gust > 1.2 ? 3500 : 7000) + Math.random() * 8000;
    if (dist < 12) cue = true;
  }

  if (now < refs.flapUntil) {
    const u = 1 - (refs.flapUntil - now) / 900;
    refs.cloths.forEach((c, i) => {
      const flap = Math.sin(u * Math.PI * 5 + i * 1.2) * 0.55 * (1 - u * 0.3) * gust;
      c.rotation.x = flap;
      c.rotation.y = Math.sin(u * Math.PI * 3 + i) * 0.15 * (1 - u);
      c.scaling.y = 1 + Math.abs(flap) * 0.08;
    });
  } else {
    refs.cloths.forEach((c, i) => {
      const idle = Math.sin(t * 0.0022 + i * 1.4) * 0.12 * gust;
      c.rotation.x = idle;
      c.rotation.y = Math.sin(t * 0.0015 + i) * 0.05;
      c.scaling.y = 1;
    });
  }

  return cue;
}
