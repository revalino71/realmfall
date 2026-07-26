import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";

export interface WildlifeRefs {
  birds: { mesh: Mesh; phase: number; radius: number; speed: number; cx: number; cz: number; y: number }[];
  critters: { mesh: Mesh; phase: number; ox: number; oz: number; amp: number }[];
}

/** Lightweight ambient birds + snow-hares — no AI, just motion. */
export function createWildlife(scene: Scene): WildlifeRefs {
  const birdMat = new StandardMaterial("wildlifeBirdMat", scene);
  birdMat.diffuseColor = Color3.FromHexString("#2a3038");
  birdMat.emissiveColor = Color3.FromHexString("#4a5568").scale(0.25);

  const birds: WildlifeRefs["birds"] = [];
  const flocks = [
    { cx: -18, cz: 28, y: 14, n: 5 },
    { cx: 22, cz: 55, y: 16, n: 4 },
    { cx: -35, cz: 70, y: 18, n: 4 },
    { cx: 8, cz: -22, y: 12, n: 3 },
  ];
  flocks.forEach((f, fi) => {
    for (let i = 0; i < f.n; i++) {
      const mesh = MeshBuilder.CreateSphere(`bird_${fi}_${i}`, { diameter: 0.35, segments: 5 }, scene);
      mesh.scaling.set(1.4, 0.45, 0.7);
      mesh.material = birdMat;
      birds.push({
        mesh,
        phase: Math.random() * Math.PI * 2,
        radius: 6 + Math.random() * 10,
        speed: 0.00035 + Math.random() * 0.00025,
        cx: f.cx + (Math.random() - 0.5) * 8,
        cz: f.cz + (Math.random() - 0.5) * 8,
        y: f.y + Math.random() * 4,
      });
    }
  });

  const hareMat = new StandardMaterial("wildlifeHareMat", scene);
  hareMat.diffuseColor = Color3.FromHexString("#d8e0e8");
  hareMat.emissiveColor = Color3.FromHexString("#ffffff").scale(0.04);

  const critters: WildlifeRefs["critters"] = [];
  const dens = [
    { x: -12, z: 18 },
    { x: 16, z: 48 },
    { x: -28, z: 58 },
    { x: 4, z: 72 },
    { x: 30, z: 35 },
  ];
  dens.forEach((d, i) => {
    const mesh = MeshBuilder.CreateSphere(`hare_${i}`, { diameter: 0.45, segments: 6 }, scene);
    mesh.scaling.set(1.1, 0.7, 1.3);
    mesh.material = hareMat;
    critters.push({
      mesh,
      phase: Math.random() * Math.PI * 2,
      ox: d.x,
      oz: d.z,
      amp: 2.5 + Math.random() * 2,
    });
  });

  return { birds, critters };
}

export function updateWildlife(refs: WildlifeRefs, t: number, playerX: number, playerZ: number) {
  for (const b of refs.birds) {
    const ang = t * b.speed + b.phase;
    const x = b.cx + Math.cos(ang) * b.radius;
    const z = b.cz + Math.sin(ang) * b.radius;
    const y = b.y + Math.sin(ang * 2.2) * 0.8;
    b.mesh.position.set(x, y, z);
    b.mesh.rotation.y = -ang + Math.PI / 2;
    // Hide far flocks for cheap culling
    const near = Math.hypot(x - playerX, z - playerZ) < 95;
    b.mesh.setEnabled(near);
  }

  for (const c of refs.critters) {
    const hop = Math.sin(t * 0.0018 + c.phase);
    const wander = Math.sin(t * 0.0007 + c.phase * 1.3);
    const x = c.ox + wander * c.amp;
    const z = c.oz + Math.cos(t * 0.00055 + c.phase) * c.amp * 0.7;
    const y = 0.22 + Math.max(0, hop) * 0.35;
    c.mesh.position.set(x, y, z);
    c.mesh.rotation.y = wander * 0.8;
    const near = Math.hypot(x - playerX, z - playerZ) < 70;
    c.mesh.setEnabled(near);
  }
}
