import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Cornice lip positions — match rooftop snow blanket edges. */
export const CORNICE_EDGES: { x: number; y: number; z: number; spread: number }[] = [
  { x: 21, y: 0.7, z: 64.2, spread: 1.4 },
  { x: 0, y: 5.2, z: 42.55, spread: 2.4 },
  { x: 20, y: 2.15, z: 60.45, spread: 1.6 },
  { x: -26, y: 2.75, z: 69.1, spread: 0.9 },
  { x: -2.2, y: 0.7, z: 7.0, spread: 0.7 },
];

export interface CorniceDripRefs {
  lips: Mesh[];
  drips: ParticleSystem[];
  nextPlopAt: number[];
}

/** Distance to nearest snow cornice lip. */
export function corniceProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const e of CORNICE_EDGES) {
    const d = Math.hypot(playerX - e.x, playerZ - e.z);
    if (d < best) best = d;
  }
  return best;
}

/** Soft overhang snow lips with slow melt drips (distinct from icicles / slides). */
export function createCorniceDrip(scene: Scene): CorniceDripRefs {
  const mat = new StandardMaterial("corniceLipMat", scene);
  mat.diffuseColor = Color3.FromHexString("#e8f0f6");
  mat.emissiveColor = Color3.FromHexString("#c8d8e8").scale(0.12);
  mat.specularColor = Color3.FromHexString("#ffffff").scale(0.2);
  mat.alpha = 0.9;

  const lips: Mesh[] = [];
  const drips: ParticleSystem[] = [];
  const nextPlopAt: number[] = [];

  CORNICE_EDGES.forEach((e, i) => {
    const lip = MeshBuilder.CreateBox(`corniceLip_${i}`, {
      width: e.spread * 1.6, height: 0.12, depth: 0.28,
    }, scene);
    lip.position.set(e.x, e.y, e.z);
    lip.scaling.y = 0.7;
    lip.material = mat;
    lip.isPickable = false;
    lips.push(lip);

    // Soft rounded underside clumps
    for (let c = 0; c < 3; c++) {
      const clump = MeshBuilder.CreateSphere(`corniceClump_${i}_${c}`, {
        diameter: 0.18 + Math.random() * 0.12, segments: 5,
      }, scene);
      clump.scaling.set(1.4, 0.55, 1);
      clump.position.set(
        e.x + (c - 1) * e.spread * 0.45,
        e.y - 0.08,
        e.z + 0.05,
      );
      clump.material = mat;
      clump.isPickable = false;
      lips.push(clump);
    }

    const ps = new ParticleSystem(`corniceDrip_${i}`, 50, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(e.x, e.y - 0.12, e.z);
    ps.minEmitBox = new Vector3(-e.spread * 0.6, 0, -0.05);
    ps.maxEmitBox = new Vector3(e.spread * 0.6, 0.02, 0.05);
    ps.color1 = new Color4(0.85, 0.92, 1, 0.65);
    ps.color2 = new Color4(0.65, 0.8, 0.95, 0);
    ps.minSize = 0.03;
    ps.maxSize = 0.08;
    ps.minLifeTime = 0.9;
    ps.maxLifeTime = 1.8;
    ps.emitRate = 1.2 + Math.random();
    ps.gravity = new Vector3(0, -4.2, 0);
    ps.direction1 = new Vector3(-0.02, -0.15, -0.02);
    ps.direction2 = new Vector3(0.02, -0.02, 0.02);
    ps.minEmitPower = 0.02;
    ps.maxEmitPower = 0.12;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    drips.push(ps);
    nextPlopAt.push(performance.now() + 3000 + Math.random() * 8000 + i * 1200);
  });

  return { lips, drips, nextPlopAt };
}

/** Returns true when a nearby cornice should play a soft melt-plop. */
export function updateCorniceDrip(
  refs: CorniceDripRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let plop = false;
  const now = performance.now();
  const mat = refs.lips[0]?.material as StandardMaterial | null;
  if (mat) {
    mat.emissiveColor = Color3.FromHexString("#c8d8e8")
      .scale(0.1 + 0.04 * Math.sin(t * 0.0012));
  }

  refs.drips.forEach((ps, i) => {
    const e = CORNICE_EDGES[i]!;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    const near = dist < 55;
    ps.emitRate = near ? 1.1 + (i % 3) * 0.4 : 0;

    if (near && dist < 14 && now >= refs.nextPlopAt[i]!) {
      // Brief denser drip burst = melt plop cue
      ps.manualEmitCount = 6 + Math.floor(Math.random() * 5);
      refs.nextPlopAt[i] = now + 5000 + Math.random() * 10000;
      if (dist < 12) plop = true;
    }
  });

  return plop;
}
