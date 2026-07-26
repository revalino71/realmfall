import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Mesh, Vector3,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Glowing rift path glyphs that pulse with void energy. */
const GLYPHS: { x: number; z: number }[] = [
  { x: 0, z: -22 },
  { x: -2.5, z: -32 },
  { x: 2.0, z: -42 },
  { x: -1.0, z: -52 },
  { x: 1.5, z: -62 },
];

export function riftGlyphProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const g of GLYPHS) {
    const d = Math.hypot(playerX - g.x, playerZ - g.z);
    if (d < best) best = d;
  }
  return best;
}

/** 0–1 for HUD wash near pulsing glyphs. */
export function riftGlyphStrength(playerX: number, playerZ: number): number {
  const d = riftGlyphProximity(playerX, playerZ);
  return d < 18 ? 1 - d / 18 : 0;
}

export interface RiftGlyphPulseRefs {
  glyphs: {
    mesh: Mesh;
    baseY: number;
    phase: number;
    nextPulseAt: number;
    pulsingUntil: number;
  }[];
  motes: ParticleSystem[];
}

/** Flat rune discs on the south rift path — pulse cyan/violet. */
export function createRiftGlyphPulse(scene: Scene): RiftGlyphPulseRefs {
  const glyphs: RiftGlyphPulseRefs["glyphs"] = [];
  const motes: ParticleSystem[] = [];

  GLYPHS.forEach((g, i) => {
    const mat = new StandardMaterial(`riftGlyphMat_${i}`, scene);
    mat.diffuseColor = Color3.FromHexString("#1a3048");
    mat.emissiveColor = Color3.FromHexString("#30c8e8").scale(0.35);
    mat.specularColor = Color3.FromHexString("#a0e8ff").scale(0.4);
    mat.disableLighting = false;

    const mesh = MeshBuilder.CreateDisc(`riftGlyph_${i}`, {
      radius: 0.55 + (i % 2) * 0.1, tessellation: 6,
    }, scene);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(g.x, 0.08, g.z);
    mesh.material = mat;
    mesh.isPickable = false;

    // Inner rune mark
    const mark = MeshBuilder.CreateDisc(`riftGlyphMark_${i}`, {
      radius: 0.22, tessellation: 3,
    }, scene);
    mark.rotation.x = Math.PI / 2;
    mark.position.set(g.x, 0.1, g.z);
    const markMat = new StandardMaterial(`riftGlyphMarkMat_${i}`, scene);
    markMat.diffuseColor = Color3.FromHexString("#40e0ff");
    markMat.emissiveColor = Color3.FromHexString("#40e0ff").scale(0.55);
    markMat.disableLighting = true;
    mark.material = markMat;
    mark.isPickable = false;

    const ps = new ParticleSystem(`riftGlyphMotes_${i}`, 40, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(g.x, 0.3, g.z);
    ps.minEmitBox = new Vector3(-0.3, 0, -0.3);
    ps.maxEmitBox = new Vector3(0.3, 0.2, 0.3);
    ps.color1 = new Color4(0.3, 0.9, 1, 0.45);
    ps.color2 = new Color4(0.6, 0.35, 0.95, 0);
    ps.minSize = 0.04;
    ps.maxSize = 0.12;
    ps.minLifeTime = 0.8;
    ps.maxLifeTime = 1.8;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0, 0.25, 0);
    ps.direction1 = new Vector3(-0.1, 0.2, -0.1);
    ps.direction2 = new Vector3(0.1, 0.6, 0.1);
    ps.minEmitPower = 0.05;
    ps.maxEmitPower = 0.2;
    ps.blendMode = ParticleSystem.BLENDMODE_ADD;
    ps.start();
    motes.push(ps);

    glyphs.push({
      mesh,
      baseY: 0.08,
      phase: Math.random() * Math.PI * 2,
      nextPulseAt: performance.now() + 2000 + Math.random() * 3000 + i * 600,
      pulsingUntil: 0,
    });
  });

  return { glyphs, motes };
}

/** Returns true when a nearby glyph pulse just started (for SFX). */
export function updateRiftGlyphPulse(
  refs: RiftGlyphPulseRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const nearRift = playerZ < -15;

  refs.glyphs.forEach((g, i) => {
    const dist = Math.hypot(g.mesh.position.x - playerX, g.mesh.position.z - playerZ);
    const near = nearRift && dist < 40;
    const ps = refs.motes[i]!;
    g.mesh.setEnabled(near);
    if (!near) {
      ps.emitRate = 0;
      return;
    }

    if (now >= g.nextPulseAt) {
      g.pulsingUntil = now + 800;
      g.nextPulseAt = now + 5000 + Math.random() * 7000;
      if (dist < 14) cue = true;
    }

    const mat = g.mesh.material as StandardMaterial;
    const idle = 0.25 + 0.1 * Math.sin(t * 0.0015 + g.phase);

    if (now < g.pulsingUntil) {
      const u = 1 - (g.pulsingUntil - now) / 800;
      const pulse = Math.sin(u * Math.PI);
      g.mesh.scaling.setAll(1 + pulse * 0.25);
      g.mesh.position.y = g.baseY + pulse * 0.06;
      g.mesh.rotation.y = t * 0.002 + pulse * 0.5;
      if (mat) {
        const cyan = Color3.FromHexString("#30c8e8");
        const violet = Color3.FromHexString("#a050f0");
        mat.emissiveColor = Color3.Lerp(cyan, violet, pulse).scale(0.35 + pulse * 0.55);
      }
      ps.emitRate = 18 * pulse;
      if (u > 0.2 && u < 0.5) ps.manualEmitCount = 3;
    } else {
      g.mesh.scaling.setAll(1);
      g.mesh.position.y = g.baseY;
      g.mesh.rotation.y = t * 0.0008 + g.phase;
      if (mat) {
        mat.emissiveColor = Color3.FromHexString("#30c8e8").scale(idle);
      }
      ps.emitRate = 2 + idle * 3;
    }
  });

  return cue;
}
