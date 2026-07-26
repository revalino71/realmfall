import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";

export interface WindowMoth {
  mesh: Mesh;
  cx: number;
  cy: number;
  cz: number;
  radius: number;
  speed: number;
  phase: number;
  bob: number;
}

export interface WindowMothRefs {
  moths: WindowMoth[];
}

/** Soft moths drawn to warm window glow (not campfire ash-flies). */
export function createWindowMoths(scene: Scene): WindowMothRefs {
  const mat = new StandardMaterial("windowMothMat", scene);
  mat.diffuseColor = Color3.FromHexString("#f4e8c8");
  mat.emissiveColor = Color3.FromHexString("#ffd090").scale(0.5);
  mat.disableLighting = true;

  // Warm panes only — match windowGlow.ts
  const sources: { x: number; y: number; z: number; n: number; r: number }[] = [
    { x: 19.6, y: 1.55, z: 59.85, n: 4, r: 0.7 },
    { x: 20.8, y: 1.5, z: 60.45, n: 3, r: 0.55 },
    { x: -25.3, y: 2.15, z: 68.2, n: 3, r: 0.6 },
    { x: -2.6, y: 1.05, z: 6.5, n: 2, r: 0.45 },
  ];

  const moths: WindowMoth[] = [];
  sources.forEach((src, si) => {
    for (let i = 0; i < src.n; i++) {
      const mesh = MeshBuilder.CreateSphere(`windowMoth_${si}_${i}`, {
        diameter: 0.06, segments: 4,
      }, scene);
      mesh.scaling.set(1.5, 0.5, 1);
      mesh.material = mat;
      moths.push({
        mesh,
        cx: src.x,
        cy: src.y,
        cz: src.z,
        radius: src.r * (0.5 + Math.random() * 0.6),
        speed: 0.0014 + Math.random() * 0.0018,
        phase: Math.random() * Math.PI * 2,
        bob: 0.08 + Math.random() * 0.16,
      });
    }
  });

  return { moths };
}

export function updateWindowMoths(refs: WindowMothRefs, t: number, playerX: number, playerZ: number) {
  for (const m of refs.moths) {
    const ang = t * m.speed + m.phase;
    const x = m.cx + Math.cos(ang) * m.radius;
    const z = m.cz + Math.sin(ang * 1.1) * m.radius * 0.7;
    const y = m.cy + Math.sin(ang * 2.8) * m.bob;
    m.mesh.position.set(x, y, z);
    m.mesh.rotation.y = -ang;
    const flap = 0.65 + Math.abs(Math.sin(t * 0.024 + m.phase)) * 0.95;
    m.mesh.scaling.x = 1.5 * flap;
    const near = Math.hypot(m.cx - playerX, m.cz - playerZ) < 48;
    m.mesh.setEnabled(near);
  }
}
