import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, VertexBuffer,
  ParticleSystem, Texture, Color4, PointLight, Mesh,
} from "@babylonjs/core";
import { theme } from "@realmfall/shared";
import { matIce, matMetal } from "./materials.js";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Gentle rolling hills on the snow field */
export function deformGround(ground: Mesh) {
  const positions = ground.getVerticesData(VertexBuffer.PositionKind);
  if (!positions) return;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const z = positions[i + 2];
    const distHub = Math.hypot(x, z);
    const hubFlat = distHub < 9 ? 0 : 1;
    positions[i + 1] =
      hubFlat * (Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.55 + Math.sin(x * 0.15 + z * 0.11) * 0.2);
  }
  ground.updateVerticesData(VertexBuffer.PositionKind, positions);
  ground.createNormals(true);
}

export function buildEnvironmentExtras(scene: Scene, stoneMat: StandardMaterial, snowMat: StandardMaterial) {
  // Path hub → rift
  const path = MeshBuilder.CreateGround("hubPath", { width: 4, height: 55, subdivisions: 8 }, scene);
  path.position = new Vector3(0, 0.06, -22);
  const pathMat = new StandardMaterial("pathMat", scene);
  if (snowMat.diffuseTexture) pathMat.diffuseTexture = snowMat.diffuseTexture;
  pathMat.specularColor = snowMat.specularColor.clone();
  pathMat.emissiveColor = Color3.FromHexString("#8899aa").scale(0.06);
  path.material = pathMat;

  // Snow drifts
  for (let i = 0; i < 25; i++) {
    const drift = MeshBuilder.CreateSphere(`drift_${i}`, { diameter: 1.2 + Math.random() * 2.5, segments: 8 }, scene);
    const angle = Math.random() * Math.PI * 2;
    const dist = 12 + Math.random() * 70;
    drift.position = new Vector3(Math.cos(angle) * dist, 0.15, Math.sin(angle) * dist);
    drift.scaling.y = 0.25 + Math.random() * 0.15;
    drift.material = snowMat;
  }

  // Distant mountain ring
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dist = 88 + Math.random() * 12;
    const h = 8 + Math.random() * 14;
    const peak = MeshBuilder.CreateCylinder(`peak_${i}`, {
      height: h,
      diameterTop: 0,
      diameterBottom: 6 + Math.random() * 8,
      tessellation: 4,
    }, scene);
    peak.position = new Vector3(Math.cos(angle) * dist, h / 2 - 0.5, Math.sin(angle) * dist);
    const peakMat = new StandardMaterial(`peakMat_${i}`, scene);
    peakMat.diffuseColor = Color3.FromHexString("#3a4858");
    peakMat.emissiveColor = Color3.FromHexString("#4a6070").scale(0.15);
    peak.material = peakMat;
  }

  // Ice boulders
  for (let i = 0; i < 18; i++) {
    const b = MeshBuilder.CreatePolyhedron(`boulder_${i}`, { type: 1, size: 0.5 + Math.random() * 0.9 }, scene);
    b.position = new Vector3(-70 + Math.random() * 140, 0.35, -70 + Math.random() * 140);
    b.rotation.set(Math.random(), Math.random() * Math.PI, Math.random());
    b.material = matIce(scene, `boulderMat_${i}`, "#9ab8d0", 0.12);
  }

  // Hub torches on 4 pillars
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(angle) * 7;
    const pz = Math.sin(angle) * 7;
    const torch = MeshBuilder.CreateCylinder(`torch_${i}`, { height: 0.5, diameter: 0.2 }, scene);
    torch.position = new Vector3(px, 4.8, pz);
    torch.material = matMetal(scene, `torchMat_${i}`, "#6a5030", 0.1);

    const flame = MeshBuilder.CreateSphere(`flame_${i}`, { diameter: 0.35, segments: 8 }, scene);
    flame.position = new Vector3(px, 5.15, pz);
    const flameMat = new StandardMaterial(`flameMat_${i}`, scene);
    flameMat.emissiveColor = Color3.FromHexString("#ff9944");
    flameMat.disableLighting = true;
    flame.material = flameMat;

    const light = new PointLight(`torchLight_${i}`, new Vector3(px, 5.2, pz), scene);
    light.diffuse = Color3.FromHexString("#ffaa66");
    light.intensity = 0.55;
    light.range = 14;

    const embers = new ParticleSystem(`torchEmbers_${i}`, 40, scene);
    embers.particleTexture = new Texture(FLARE, scene);
    embers.emitter = new Vector3(px, 5.2, pz);
    embers.minSize = 0.04;
    embers.maxSize = 0.12;
    embers.emitRate = 18;
    embers.color1 = new Color4(1, 0.6, 0.2, 0.8);
    embers.color2 = new Color4(1, 0.3, 0.05, 0);
    embers.gravity = new Vector3(0, 1.2, 0);
    embers.minLifeTime = 0.3;
    embers.maxLifeTime = 0.9;
    embers.direction1 = new Vector3(-0.2, 1, -0.2);
    embers.direction2 = new Vector3(0.2, 2, 0.2);
    embers.start();
  }

  // Rift mist
  const mist = new ParticleSystem("riftMist", 200, scene);
  mist.particleTexture = new Texture(FLARE, scene);
  mist.emitter = new Vector3(0, 0.5, -40);
  mist.minEmitBox = new Vector3(-10, 0, -4);
  mist.maxEmitBox = new Vector3(10, 2, 4);
  mist.color1 = new Color4(0.3, 0.85, 0.95, 0.25);
  mist.color2 = new Color4(0.1, 0.4, 0.6, 0);
  mist.minSize = 0.5;
  mist.maxSize = 2.2;
  mist.emitRate = 30;
  mist.minLifeTime = 2;
  mist.maxLifeTime = 5;
  mist.gravity = new Vector3(0, 0.15, 0);
  mist.direction1 = new Vector3(-0.3, 0.2, -0.2);
  mist.direction2 = new Vector3(0.3, 0.5, 0.2);
  mist.start();

  // Frozen lake patch (reflective ice east side)
  const lake = MeshBuilder.CreateGround("lake", { width: 30, height: 22, subdivisions: 4 }, scene);
  lake.position = new Vector3(55, 0.03, 10);
  const lakeMat = matIce(scene, "lakeMat", "#a8cce8", 0.2);
  lakeMat.specularPower = 128;
  lake.material = lakeMat;

  // Outskirts arch
  const archL = MeshBuilder.CreateBox("archL", { width: 0.8, height: 5, depth: 0.8 }, scene);
  archL.position = new Vector3(-3, 2.5, 42);
  archL.material = stoneMat;
  const archR = archL.clone("archR");
  archR.position.x = 3;
  const archTop = MeshBuilder.CreateBox("archTop", { width: 7, height: 0.8, depth: 0.9 }, scene);
  archTop.position = new Vector3(0, 5, 42);
  archTop.material = stoneMat;
}

export interface WorldAnimRefs {
  auroraMeshes: Mesh[];
}

export function collectWorldAnimRefs(scene: Scene): WorldAnimRefs {
  return {
    auroraMeshes: scene.meshes.filter((m) => m.name.startsWith("aurora_")) as Mesh[],
  };
}

export function updateWorldAmbience(refs: WorldAnimRefs, t: number) {
  refs.auroraMeshes.forEach((mesh, i) => {
    const mat = mesh.material as StandardMaterial;
    if (!mat) return;
    mat.alpha = 0.22 + i * 0.08 + Math.sin(t * 0.0008 + i * 1.2) * 0.08;
    mesh.position.y = 48 + i * 6 + Math.sin(t * 0.0005 + i) * 1.5;
  });
}
