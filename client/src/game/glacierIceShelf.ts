import {
  Scene, MeshBuilder, StandardMaterial, Color3, Color4, Vector3, Mesh,
  ParticleSystem, Texture,
} from "@babylonjs/core";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Blue ice shelves along Glacier Pass. */
const SHELVES: { x: number; z: number; rotY: number; w: number; d: number }[] = [
  { x: -48, z: 58, rotY: 0.4, w: 3.2, d: 1.4 },
  { x: -56, z: 66, rotY: -0.25, w: 2.8, d: 1.2 },
  { x: -63, z: 54, rotY: 0.7, w: 3.6, d: 1.5 },
  { x: -52, z: 74, rotY: -0.5, w: 2.4, d: 1.1 },
];

export function iceShelfProximity(playerX: number, playerZ: number): number {
  let best = Infinity;
  for (const s of SHELVES) {
    const d = Math.hypot(playerX - s.x, playerZ - s.z);
    if (d < best) best = d;
  }
  return best;
}

export interface GlacierIceShelfRefs {
  shelves: {
    mesh: Mesh;
    baseY: number;
    phase: number;
    nextCrackAt: number;
    crackUntil: number;
  }[];
  dust: ParticleSystem[];
}

/** Overhanging glacier ice that groans and sheds frost dust. */
export function createGlacierIceShelf(scene: Scene): GlacierIceShelfRefs {
  const ice = new StandardMaterial("glacierIceShelfMat", scene);
  ice.diffuseColor = Color3.FromHexString("#8ab8d8");
  ice.emissiveColor = Color3.FromHexString("#4a80a8").scale(0.22);
  ice.specularColor = Color3.FromHexString("#d0e8ff").scale(0.55);
  ice.specularPower = 64;
  ice.alpha = 0.88;

  const shelves: GlacierIceShelfRefs["shelves"] = [];
  const dust: ParticleSystem[] = [];

  SHELVES.forEach((s, i) => {
    const mesh = MeshBuilder.CreateBox(`glacierIceShelf_${i}`, {
      width: s.w, height: 0.55 + (i % 2) * 0.15, depth: s.d,
    }, scene);
    mesh.position = new Vector3(s.x, 1.1 + (i % 3) * 0.25, s.z);
    mesh.rotation.y = s.rotY;
    mesh.rotation.x = -0.08 - (i % 2) * 0.04;
    mesh.material = ice;
    mesh.isPickable = false;

    // Icicle fringe
    for (let tip = 0; tip < 3; tip++) {
      const spike = MeshBuilder.CreateCylinder(`glacierShelfSpike_${i}_${tip}`, {
        height: 0.35 + tip * 0.08,
        diameterTop: 0.02,
        diameterBottom: 0.1,
        tessellation: 5,
      }, scene);
      spike.parent = mesh;
      spike.position.set(-s.w * 0.3 + tip * (s.w * 0.3), -0.45, s.d * 0.35);
      spike.material = ice;
      spike.isPickable = false;
    }

    const ps = new ParticleSystem(`glacierShelfDust_${i}`, 50, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(s.x, mesh.position.y - 0.2, s.z);
    ps.minEmitBox = new Vector3(-s.w * 0.35, 0, -0.2);
    ps.maxEmitBox = new Vector3(s.w * 0.35, 0.1, 0.2);
    ps.color1 = new Color4(0.85, 0.92, 1, 0.4);
    ps.color2 = new Color4(0.55, 0.72, 0.9, 0);
    ps.minSize = 0.08;
    ps.maxSize = 0.28;
    ps.minLifeTime = 0.6;
    ps.maxLifeTime = 1.6;
    ps.emitRate = 0;
    ps.gravity = new Vector3(0.05, -0.8, 0.02);
    ps.direction1 = new Vector3(-0.2, -0.5, -0.1);
    ps.direction2 = new Vector3(0.2, -0.1, 0.15);
    ps.minEmitPower = 0.2;
    ps.maxEmitPower = 0.7;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    dust.push(ps);

    shelves.push({
      mesh,
      baseY: mesh.position.y,
      phase: Math.random() * Math.PI * 2,
      nextCrackAt: performance.now() + 4000 + Math.random() * 6000 + i * 1500,
      crackUntil: 0,
    });
  });

  return { shelves, dust };
}

/** Returns true when a nearby shelf crack should cue SFX. */
export function updateGlacierIceShelf(
  refs: GlacierIceShelfRefs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {
  let cue = false;
  const now = performance.now();
  const onGlacier = playerX < -38 && playerZ > 48;

  refs.shelves.forEach((s, i) => {
    const dist = Math.hypot(s.mesh.position.x - playerX, s.mesh.position.z - playerZ);
    const near = onGlacier && dist < 42;
    const ps = refs.dust[i]!;

    if (!near) {
      s.mesh.position.y = s.baseY;
      s.mesh.rotation.z = 0;
      ps.emitRate = 0;
      return;
    }

    if (now >= s.nextCrackAt) {
      s.crackUntil = now + 900;
      s.nextCrackAt = now + 8000 + Math.random() * 14000;
      if (dist < 18) cue = true;
    }

    if (now < s.crackUntil) {
      const u = 1 - (s.crackUntil - now) / 900;
      // Sharp settle then shiver
      const drop = Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.06;
      s.mesh.position.y = s.baseY - drop;
      s.mesh.rotation.z = Math.sin(u * Math.PI * 5) * 0.025 * (1 - u);
      ps.emitRate = u < 0.55 ? 28 : 6;
      if (u > 0.1 && u < 0.4) ps.manualEmitCount = 4;
    } else {
      const idle = Math.sin(t * 0.0007 + s.phase) * 0.012;
      s.mesh.position.y = s.baseY + idle;
      s.mesh.rotation.z = Math.sin(t * 0.0005 + s.phase) * 0.008;
      ps.emitRate = 1.5;
    }
  });

  return cue;
}
