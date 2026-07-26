import {
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3,
} from "@babylonjs/core";

export interface Raven {
  body: Mesh;
  perch: Vector3;
  phase: number;
  flyPhase: number;
  flyAmp: number;
}

export interface RavenPerchRefs {
  ravens: Raven[];
}

/** Dark raven silhouettes perched on arches / ruins — occasional hop-off. */
export function createRavenPerch(scene: Scene): RavenPerchRefs {
  const mat = new StandardMaterial("ravenMat", scene);
  mat.diffuseColor = Color3.FromHexString("#1a1e24");
  mat.emissiveColor = Color3.FromHexString("#2a3038").scale(0.2);
  mat.specularColor = Color3.Black();

  const perches: Vector3[] = [
    new Vector3(-2.6, 5.15, 42),   // north arch
    new Vector3(2.8, 5.15, 42),
    new Vector3(20.5, 2.35, 60),   // Frostmere ruin wall
    new Vector3(24, 1.95, 64),
    new Vector3(-5.7, 4.3, 4),     // banner pole top-ish
    new Vector3(5.8, 4.3, 4),
    new Vector3(-58, 6.2, 68),     // glacier fang
    new Vector3(0.5, 3.4, 52),     // watchtower approach
  ];

  const ravens: Raven[] = [];
  perches.forEach((p, i) => {
    const body = MeshBuilder.CreateSphere(`raven_${i}`, { diameter: 0.28, segments: 5 }, scene);
    body.scaling.set(1.5, 0.7, 0.9);
    body.material = mat;
    body.position = p.clone();
    body.isPickable = false;

    // Tiny beak tip
    const beak = MeshBuilder.CreateCylinder(`ravenBeak_${i}`, {
      height: 0.12, diameterTop: 0.01, diameterBottom: 0.05, tessellation: 4,
    }, scene);
    beak.parent = body;
    beak.position = new Vector3(0.18, 0.02, 0);
    beak.rotation.z = Math.PI / 2;
    beak.material = mat;

    ravens.push({
      body,
      perch: p.clone(),
      phase: Math.random() * Math.PI * 2,
      flyPhase: Math.random() * Math.PI * 2,
      flyAmp: 1.5 + Math.random() * 2,
    });
  });

  return { ravens };
}

export function updateRavenPerch(refs: RavenPerchRefs, t: number, playerX: number, playerZ: number) {
  for (const r of refs.ravens) {
    // Slow cycle: mostly perched, brief glide loop
    const cycle = (t * 0.00018 + r.flyPhase) % (Math.PI * 2);
    const flying = cycle > Math.PI * 1.55 && cycle < Math.PI * 1.95;
    if (flying) {
      const u = (cycle - Math.PI * 1.55) / (Math.PI * 0.4);
      const ang = u * Math.PI * 2;
      r.body.position.x = r.perch.x + Math.cos(ang + r.phase) * r.flyAmp;
      r.body.position.z = r.perch.z + Math.sin(ang + r.phase) * r.flyAmp * 0.6;
      r.body.position.y = r.perch.y + 0.4 + Math.sin(u * Math.PI) * 1.8;
      r.body.rotation.y = -ang + Math.PI / 2;
      r.body.scaling.set(1.7, 0.45, 1.1); // wings stretched
    } else {
      // Idle perch bob / head tilt
      r.body.position.x = r.perch.x;
      r.body.position.z = r.perch.z;
      r.body.position.y = r.perch.y + Math.sin(t * 0.003 + r.phase) * 0.02;
      r.body.rotation.y = r.phase * 0.3 + Math.sin(t * 0.001 + r.phase) * 0.15;
      r.body.scaling.set(1.5, 0.7, 0.9);
    }
    const near = Math.hypot(r.perch.x - playerX, r.perch.z - playerZ) < 85;
    r.body.setEnabled(near);
  }
}
