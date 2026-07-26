import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";

export const SLED_DOG_DENS: { x: number; z: number }[] = [
  { x: 0.8, z: 49 },
  { x: -2.2, z: 57 },
  { x: -29, z: 53 },
  { x: 14, z: 61 },
  { x: -1.5, z: 26 },
];

export interface SledDogRefs {
  dogs: {
    body: Mesh;
    head: Mesh;
    densX: number;
    densZ: number;
    phase: number;
    amp: number;
  }[];
}

/** Distance to nearest sled-dog dens. */
export function sledDogProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const d of SLED_DOG_DENS) {
    const dist = Math.hypot(playerX - d.x, playerZ - d.z);
    if (dist < best) best = dist;
  }
  return best;
}

/** Small husky-like silhouettes lounging along the sled routes. */
export function createSledDogs(scene: Scene): SledDogRefs {
  const fur = new StandardMaterial("sledDogFur", scene);
  fur.diffuseColor = Color3.FromHexString("#c8d0d8");
  fur.emissiveColor = Color3.FromHexString("#e8f0f8").scale(0.06);

  const dark = new StandardMaterial("sledDogDark", scene);
  dark.diffuseColor = Color3.FromHexString("#3a4048");
  dark.emissiveColor = Color3.FromHexString("#2a3038").scale(0.08);

  const dogs: SledDogRefs["dogs"] = [];
  SLED_DOG_DENS.forEach((d, i) => {
    const body = MeshBuilder.CreateSphere(`sledDogBody_${i}`, {
      diameter: 0.55, segments: 6,
    }, scene);
    body.scaling.set(1.4, 0.7, 1.1);
    body.position.set(d.x, 0.28, d.z);
    body.material = i % 2 === 0 ? fur : dark;
    body.isPickable = false;

    const head = MeshBuilder.CreateSphere(`sledDogHead_${i}`, {
      diameter: 0.28, segments: 5,
    }, scene);
    head.position.set(d.x + 0.28, 0.42, d.z + 0.05);
    head.material = body.material;
    head.isPickable = false;

    // Ear tips
    for (const side of [-1, 1]) {
      const ear = MeshBuilder.CreateCylinder(`sledDogEar_${i}_${side}`, {
        height: 0.14, diameterTop: 0.02, diameterBottom: 0.08, tessellation: 4,
      }, scene);
      ear.position.set(d.x + 0.32, 0.58, d.z + side * 0.08);
      ear.rotation.z = side * 0.25;
      ear.material = body.material;
      ear.isPickable = false;
    }

    dogs.push({
      body,
      head,
      densX: d.x,
      densZ: d.z,
      phase: Math.random() * Math.PI * 2,
      amp: 0.6 + Math.random() * 0.8,
    });
  });

  return { dogs };
}

export function updateSledDogs(refs: SledDogRefs, t: number, playerX: number, playerZ: number) {
  for (const d of refs.dogs) {
    const near = Math.hypot(d.densX - playerX, d.densZ - playerZ) < 55;
    d.body.setEnabled(near);
    d.head.setEnabled(near);
    if (!near) continue;
    // Soft shift / look-around
    const look = Math.sin(t * 0.0011 + d.phase) * d.amp * 0.15;
    d.head.position.x = d.densX + 0.28 + look;
    d.head.position.y = 0.42 + Math.abs(Math.sin(t * 0.002 + d.phase)) * 0.03;
    d.body.rotation.y = look * 0.8;
  }
}
