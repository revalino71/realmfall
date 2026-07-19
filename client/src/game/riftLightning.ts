import {
  Scene, DirectionalLight, Color3, Vector3, MeshBuilder, StandardMaterial, Mesh,
  ParticleSystem, Texture, Color4,
} from "@babylonjs/core";
import { theme } from "@realmfall/shared";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

export interface RiftLightningRefs {
  flash: DirectionalLight;
  nextFlashAt: number;
  flashUntil: number;
  bolt: Mesh | null;
  boltUntil: number;
}

export function createRiftLightning(scene: Scene): RiftLightningRefs {
  const flash = new DirectionalLight("riftFlash", new Vector3(-0.2, -1, 0.35), scene);
  flash.intensity = 0;
  flash.diffuse = Color3.FromHexString("#b8f0ff");
  flash.specular = Color3.FromHexString("#ffffff");

  return {
    flash,
    nextFlashAt: performance.now() + 3000 + Math.random() * 5000,
    flashUntil: 0,
    bolt: null,
    boltUntil: 0,
  };
}

function spawnBolt(scene: Scene, refs: RiftLightningRefs) {
  refs.bolt?.dispose();
  const x = (Math.random() - 0.5) * 14;
  const bolt = MeshBuilder.CreateCylinder("riftBolt", {
    height: 28,
    diameterTop: 0.02,
    diameterBottom: 0.12,
    tessellation: 4,
  }, scene);
  bolt.position = new Vector3(x, 14, -40 + (Math.random() - 0.5) * 4);
  const mat = new StandardMaterial("riftBoltMat", scene);
  mat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(1.4);
  mat.disableLighting = true;
  mat.alpha = 0.92;
  bolt.material = mat;
  refs.bolt = bolt;
  refs.boltUntil = performance.now() + 120;

  const ps = new ParticleSystem(`riftStrike_${Date.now()}`, 60, scene);
  ps.particleTexture = new Texture(FLARE, scene);
  ps.emitter = new Vector3(x, 0.4, -40);
  ps.minLifeTime = 0.15;
  ps.maxLifeTime = 0.45;
  ps.minSize = 0.2;
  ps.maxSize = 0.9;
  ps.emitRate = 200;
  ps.manualEmitCount = 40;
  ps.color1 = new Color4(0.4, 0.95, 1, 0.9);
  ps.color2 = new Color4(0.1, 0.4, 0.8, 0);
  ps.minEmitPower = 2;
  ps.maxEmitPower = 5;
  ps.gravity = new Vector3(0, -2, 0);
  ps.direction1 = new Vector3(-1, 0.5, -1);
  ps.direction2 = new Vector3(1, 1.5, 1);
  ps.start();
  setTimeout(() => { ps.stop(); setTimeout(() => ps.dispose(), 500); }, 60);
}

/** Rift-crack lightning when the player is near the tear */
export function updateRiftLightning(scene: Scene, refs: RiftLightningRefs, playerZ: number, t: number) {
  const nearRift = playerZ < -18;
  const now = t;

  if (refs.bolt && now > refs.boltUntil) {
    refs.bolt.dispose();
    refs.bolt = null;
  }

  if (now < refs.flashUntil) {
    const fade = (refs.flashUntil - now) / 180;
    refs.flash.intensity = 2.2 * fade * fade;
  } else {
    refs.flash.intensity = 0;
  }

  if (!nearRift) {
    refs.nextFlashAt = now + 4000 + Math.random() * 6000;
    return;
  }

  if (now < refs.nextFlashAt) return;

  refs.nextFlashAt = now + 3500 + Math.random() * 7000;
  refs.flashUntil = now + 180;
  spawnBolt(scene, refs);
}
