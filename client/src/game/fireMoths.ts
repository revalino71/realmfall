import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";
import { HUB_CAMPFIRE } from "@realmfall/shared";

export interface FireMoth {
  mesh: Mesh;
  cx: number;
  cy: number;
  cz: number;
  radius: number;
  speed: number;
  phase: number;
  bob: number;
}

export interface FireMothRefs {
  moths: FireMoth[];
}

/** Soft moths / ash-flies orbiting warm fires. */
export function createFireMoths(scene: Scene): FireMothRefs {
  const mat = new StandardMaterial("fireMothMat", scene);
  mat.diffuseColor = Color3.FromHexString("#f0e0b8");
  mat.emissiveColor = Color3.FromHexString("#ffc878").scale(0.55);
  mat.disableLighting = true;

  const sources: { x: number; y: number; z: number; n: number; r: number }[] = [
    { x: HUB_CAMPFIRE.x, y: 1.1, z: HUB_CAMPFIRE.z, n: 7, r: 1.4 },
  ];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    sources.push({
      x: Math.cos(angle) * 7,
      y: 5.4,
      z: Math.sin(angle) * 7,
      n: 3,
      r: 0.85,
    });
  }

  const moths: FireMoth[] = [];
  sources.forEach((src, si) => {
    for (let i = 0; i < src.n; i++) {
      const mesh = MeshBuilder.CreateSphere(`fireMoth_${si}_${i}`, { diameter: 0.08, segments: 4 }, scene);
      mesh.scaling.set(1.6, 0.55, 1);
      mesh.material = mat;
      moths.push({
        mesh,
        cx: src.x,
        cy: src.y,
        cz: src.z,
        radius: src.r * (0.55 + Math.random() * 0.55),
        speed: 0.0011 + Math.random() * 0.0014,
        phase: Math.random() * Math.PI * 2,
        bob: 0.12 + Math.random() * 0.22,
      });
    }
  });

  return { moths };
}

export function updateFireMoths(refs: FireMothRefs, t: number, playerX: number, playerZ: number) {
  for (const m of refs.moths) {
    const ang = t * m.speed + m.phase;
    const x = m.cx + Math.cos(ang) * m.radius;
    const z = m.cz + Math.sin(ang * 0.87) * m.radius * 0.85;
    const y = m.cy + Math.sin(ang * 2.4) * m.bob;
    m.mesh.position.set(x, y, z);
    m.mesh.rotation.y = -ang;
    const flap = 0.7 + Math.abs(Math.sin(t * 0.02 + m.phase)) * 0.9;
    m.mesh.scaling.x = 1.6 * flap;
    const near = Math.hypot(m.cx - playerX, m.cz - playerZ) < 55;
    m.mesh.setEnabled(near);
  }
}
