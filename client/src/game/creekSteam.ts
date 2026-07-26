import {
  Scene, ParticleSystem, Texture, Color4, Vector3, MeshBuilder, StandardMaterial, Color3,
} from "@babylonjs/core";
import { HUB_CAMPFIRE, FROST_OIL_FORGE } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface CreekSteamRefs {
  vents: ParticleSystem[];
}

/** Warm vapor rising from creek mouths / hot forge runoff / camp melt. */
export function createCreekSteam(scene: Scene): CreekSteamRefs {
  // Thin dark creek bed ribbons (visual cue under steam)
  const bedMat = new StandardMaterial("creekBedMat", scene);
  bedMat.diffuseColor = Color3.FromHexString("#2a3540");
  bedMat.emissiveColor = Color3.FromHexString("#3a5060").scale(0.15);
  bedMat.alpha = 0.75;

  const beds: { x: number; z: number; rotY: number; len: number; w: number }[] = [
    { x: 4, z: 8, rotY: 0.6, len: 5, w: 0.9 },       // hub melt runoff near campfire
    { x: FROST_OIL_FORGE.x + 1.5, z: FROST_OIL_FORGE.z - 1, rotY: -0.4, len: 4, w: 0.7 },
    { x: 52, z: 58, rotY: 0.2, len: 6, w: 1.1 },      // lake shore seep
    { x: -8, z: 44, rotY: 0.9, len: 4.5, w: 0.8 },    // outskirts trickle
  ];
  beds.forEach((b, i) => {
    const bed = MeshBuilder.CreateGround(`creekBed_${i}`, { width: b.w, height: b.len, subdivisions: 2 }, scene);
    bed.position = new Vector3(b.x, 0.04, b.z);
    bed.rotation.y = b.rotY;
    bed.material = bedMat;
    bed.isPickable = false;
  });

  const mouths: { x: number; y: number; z: number; rate: number }[] = [
    { x: HUB_CAMPFIRE.x + 1.2, y: 0.15, z: HUB_CAMPFIRE.z + 1.5, rate: 10 },
    { x: 4, y: 0.12, z: 8, rate: 8 },
    { x: FROST_OIL_FORGE.x + 1.2, y: 0.2, z: FROST_OIL_FORGE.z - 0.8, rate: 12 },
    { x: 52, y: 0.12, z: 58, rate: 9 },
    { x: 54, y: 0.12, z: 61, rate: 6 },
    { x: -8, y: 0.12, z: 44, rate: 7 },
  ];

  const vents: ParticleSystem[] = [];
  mouths.forEach((m, i) => {
    const ps = new ParticleSystem(`creekSteam_${i}`, 100, scene);
    ps.particleTexture = new Texture(FLARE, scene);
    ps.emitter = new Vector3(m.x, m.y, m.z);
    ps.minEmitBox = new Vector3(-0.35, 0, -0.2);
    ps.maxEmitBox = new Vector3(0.35, 0.08, 0.2);
    ps.color1 = new Color4(0.85, 0.9, 0.95, 0.28);
    ps.color2 = new Color4(0.7, 0.78, 0.88, 0);
    ps.minSize = 0.35;
    ps.maxSize = 1.1;
    ps.minLifeTime = 1.8;
    ps.maxLifeTime = 3.8;
    ps.emitRate = m.rate;
    ps.gravity = new Vector3(0.04, 0.45, 0.02);
    ps.direction1 = new Vector3(-0.1, 0.4, -0.08);
    ps.direction2 = new Vector3(0.2, 0.9, 0.15);
    ps.minEmitPower = 0.15;
    ps.maxEmitPower = 0.45;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.start();
    vents.push(ps);
  });

  return { vents };
}

export function updateCreekSteam(refs: CreekSteamRefs, t: number, playerX: number, playerZ: number) {
  for (const ps of refs.vents) {
    const e = ps.emitter as Vector3;
    const dist = Math.hypot(e.x - playerX, e.z - playerZ);
    if (dist > 65) {
      ps.emitRate = 0;
      continue;
    }
    const pulse = 0.8 + 0.25 * Math.sin(t * 0.0012 + e.x);
    ps.emitRate = (6 + (1 - dist / 65) * 10) * pulse;
    ps.gravity = new Vector3(0.03 + Math.sin(t * 0.0008) * 0.03, 0.4, 0.02);
  }
}
