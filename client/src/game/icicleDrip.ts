import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

const ICICLE_ANCHORS: { x: number; y: number; z: number; n: number; spread: number }[] = [
  // Hub north arch lintel
  { x: 0, y: 4.55, z: 42, n: 7, spread: 2.8 },
  // Frostmere ruin eaves
  { x: 20, y: 2.0, z: 60, n: 5, spread: 1.8 },
  { x: 24, y: 1.7, z: 64, n: 4, spread: 1.4 },
  // Watchtower / north approach ledge
  { x: -2, y: 3.2, z: 52, n: 4, spread: 1.6 },
  // Glacier ice overhang hint
  { x: -58, y: 5.5, z: 68, n: 5, spread: 2.2 },
];

export interface IcicleDripRefs {
  icicles: { mesh: Mesh; baseScaleY: number; baseY: number }[];
  drips: ParticleSystem[];
  snapBurst: ParticleSystem;
  nextSnapAt: number;
  snapUntil: number;
  snapIdx: number;
}

/** Distance to nearest icicle cluster (for snap SFX). */
export function icicleProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const a of ICICLE_ANCHORS) {
    const d = Math.hypot(playerX - a.x, playerZ - a.z);
    if (d < best) best = d;
  }
  return best;
}

/** Hanging ice fangs + occasional melt droplets under eaves / arches. */
export function createIcicleDrip(scene: Scene): IcicleDripRefs {
  const iceMat = new StandardMaterial("icicleMat", scene);
  iceMat.diffuseColor = Color3.FromHexString("#c8e4f4");
  iceMat.emissiveColor = Color3.FromHexString("#a8d4f0").scale(0.18);
  iceMat.specularColor = Color3.FromHexString("#ffffff").scale(0.55);
  iceMat.alpha = 0.82;

  const icicles: IcicleDripRefs["icicles"] = [];
  const drips: ParticleSystem[] = [];

  ICICLE_ANCHORS.forEach((a, ai) => {
    for (let i = 0; i < a.n; i++) {
      const ox = (i / Math.max(1, a.n - 1) - 0.5) * a.spread * 2 + (Math.random() - 0.5) * 0.15;
      const h = 0.35 + Math.random() * 0.55;
      const tip = MeshBuilder.CreateCylinder(`icicle_${ai}_${i}`, {
        height: h,
        diameterTop: 0.02,
        diameterBottom: 0.12 + Math.random() * 0.06,
        tessellation: 5,
      }, scene);
      const y = a.y - h * 0.5;
      tip.position = new Vector3(a.x + ox, y, a.z + (Math.random() - 0.5) * 0.2);
      tip.rotation.z = (Math.random() - 0.5) * 0.12;
      tip.material = iceMat;
      tip.isPickable = false;
      icicles.push({ mesh: tip, baseScaleY: 1, baseY: y });
    }

    // Sparse melt drips from the cluster
    const ps = new ParticleSystem(`icicleDrip_${ai}`, 40, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(a.x, a.y - 0.15, a.z);
    ps.minEmitBox = new Vector3(-a.spread * 0.7, 0, -0.1);
    ps.maxEmitBox = new Vector3(a.spread * 0.7, 0.05, 0.1);
    ps.color1 = new Color4(0.75, 0.9, 1, 0.7);
    ps.color2 = new Color4(0.55, 0.75, 0.9, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.1;
    ps.minLifeTime = 0.8;
    ps.maxLifeTime = 1.6;
    ps.emitRate = 2.5 + Math.random() * 2;
    ps.gravity = new Vector3(0, -3.8, 0);
    ps.direction1 = new Vector3(-0.05, -0.2, -0.05);
    ps.direction2 = new Vector3(0.05, -0.05, 0.05);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.2;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    drips.push(ps);
  });

  const snapBurst = new ParticleSystem("icicleSnapBurst", 60, scene);
  snapBurst.particleTexture = new Texture(FLARE, scene);
  snapBurst.emitter = new Vector3(0, 0, 0);
  snapBurst.minEmitBox = new Vector3(-0.08, -0.1, -0.08);
  snapBurst.maxEmitBox = new Vector3(0.08, 0.1, 0.08);
  snapBurst.color1 = new Color4(0.85, 0.95, 1, 0.9);
  snapBurst.color2 = new Color4(0.6, 0.8, 0.95, 0);
  snapBurst.minSize = 0.05;
  snapBurst.maxSize = 0.18;
  snapBurst.minLifeTime = 0.25;
  snapBurst.maxLifeTime = 0.7;
  snapBurst.emitRate = 0;
  snapBurst.manualEmitCount = 0;
  snapBurst.gravity = new Vector3(0, -4.5, 0);
  snapBurst.direction1 = new Vector3(-0.6, -1.2, -0.6);
  snapBurst.direction2 = new Vector3(0.6, -0.2, 0.6);
  snapBurst.minEmitPower = 0.4;
  snapBurst.maxEmitPower = 1.4;
  snapBurst.blendMode = ParticleSystem.BLENDMODE_ADD;
  snapBurst.start();

  return {
    icicles,
    drips,
    snapBurst,
    nextSnapAt: performance.now() + 4000 + Math.random() * 6000,
    snapUntil: 0,
    snapIdx: 0,
  };
}

export function updateIcicleDrip(
  refs: IcicleDripRefs,
  t: number,
  playerX: number,
  playerZ: number,
) {
  const now = performance.now();
  const nearAny = icicleProximity(playerX, playerZ) < 55;

  if (nearAny && now >= refs.nextSnapAt && refs.icicles.length > 0) {
    refs.snapIdx = Math.floor(Math.random() * refs.icicles.length);
    refs.snapUntil = now + 420;
    refs.nextSnapAt = now + 7000 + Math.random() * 14000;
    const tip = refs.icicles[refs.snapIdx];
    if (tip) {
      refs.snapBurst.emitter = tip.mesh.position.clone();
      refs.snapBurst.manualEmitCount = 18 + Math.floor(Math.random() * 12);
    }
  }

  // Soft shimmer
  const mat = refs.icicles[0]?.mesh.material as StandardMaterial | null;
  if (mat) {
    const shimmer = 0.14 + 0.06 * Math.sin(t * 0.002);
    mat.emissiveColor = Color3.FromHexString("#a8d4f0").scale(shimmer);
  }

  // Animate snapping tip — shrink then regrow
  for (let i = 0; i < refs.icicles.length; i++) {
    const tip = refs.icicles[i]!;
    if (i === refs.snapIdx && now < refs.snapUntil) {
      const u = 1 - (refs.snapUntil - now) / 420;
      if (u < 0.35) {
        tip.mesh.scaling.y = Math.max(0.08, 1 - u * 2.4);
        tip.mesh.position.y = tip.baseY - (1 - tip.mesh.scaling.y) * 0.2;
      } else {
        const grow = (u - 0.35) / 0.65;
        tip.mesh.scaling.y = 0.08 + grow * 0.92;
        tip.mesh.position.y = tip.baseY - (1 - tip.mesh.scaling.y) * 0.2;
      }
      tip.mesh.visibility = 0.55 + Math.abs(Math.sin(u * Math.PI)) * 0.45;
    } else if (tip.mesh.scaling.y !== tip.baseScaleY) {
      tip.mesh.scaling.y += (tip.baseScaleY - tip.mesh.scaling.y) * 0.15;
      tip.mesh.position.y += (tip.baseY - tip.mesh.position.y) * 0.15;
      tip.mesh.visibility = 1;
    }
  }

  refs.drips.forEach((ps, i) => {
    const e = ps.emitter as Vector3;
    const near = Math.hypot(e.x - playerX, e.z - playerZ) < 70;
    ps.emitRate = near ? 2.2 + (i % 3) * 0.6 : 0;
  });
}
