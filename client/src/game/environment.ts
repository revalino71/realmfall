import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, VertexBuffer,
  ParticleSystem, Texture, Color4, PointLight, Mesh, ShadowGenerator, TransformNode,
} from "@babylonjs/core";
import { theme, OUTSKIRTS_MIN_Z } from "@realmfall/shared";
import { matIce, matMetal, matFabric, createPackedIceTexture } from "./materials.js";
import { FROZEN_LAKE_BOUNDS } from "@realmfall/shared";
import { createWeatherSystems, updateWeather, type WeatherRefs } from "./weather.js";
import { createRiftLightning, updateRiftLightning, type RiftLightningRefs } from "./riftLightning.js";
import { createBreathFog, updateBreathFog } from "./breathFog.js";
import { createLakeRipples, updateLakeRipples, type LakeRippleRefs } from "./lakeRipples.js";

const FLARE =
  "https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png";

/** Same formula as deformGround — used to snap characters/mobs/prints to hills. */
export function groundHeightAt(x: number, z: number): number {
  const distHub = Math.hypot(x, z);
  const hubFlat = distHub < 9 ? 0 : 1;
  const northHill = z > OUTSKIRTS_MIN_Z ? Math.sin(x * 0.04) * 0.35 : 0;
  return (
    hubFlat * (Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.55 + Math.sin(x * 0.15 + z * 0.11) * 0.2)
    + northHill
  );
}

export function deformGround(ground: Mesh) {
  const positions = ground.getVerticesData(VertexBuffer.PositionKind);
  if (!positions) return;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i + 1] = groundHeightAt(positions[i], positions[i + 2]);
  }
  ground.updateVerticesData(VertexBuffer.PositionKind, positions);
  ground.createNormals(true);
}

function buildFrostPine(
  scene: Scene,
  x: number,
  z: number,
  id: string,
  trunkMat: StandardMaterial,
  needleMat: StandardMaterial,
  scale = 1,
): { trunk: Mesh; crowns: Mesh[] } {
  const h = (3.2 + Math.random() * 2.8) * scale;
  const trunk = MeshBuilder.CreateCylinder(`pineTrunk_${id}`, {
    height: h,
    diameterTop: 0.12 * scale,
    diameterBottom: 0.28 * scale,
    tessellation: 7,
  }, scene);
  trunk.position = new Vector3(x, h / 2, z);
  trunk.material = trunkMat;

  const crowns: Mesh[] = [];
  for (let layer = 0; layer < 3; layer++) {
    const frac = 1 - layer * 0.28;
    const cone = MeshBuilder.CreateCylinder(`pineCone_${id}_${layer}`, {
      height: h * 0.38 * frac,
      diameterTop: 0.05,
      diameterBottom: (1.6 + layer * 0.15) * scale * frac,
      tessellation: 8,
    }, scene);
    cone.position = new Vector3(x, h * (0.55 + layer * 0.22), z);
    cone.material = needleMat;
    crowns.push(cone);
  }

  if (Math.random() > 0.55) {
    const snowCap = MeshBuilder.CreateSphere(`pineSnow_${id}`, { diameter: 0.5 * scale, segments: 6 }, scene);
    snowCap.position = new Vector3(x, h + 0.15 * scale, z);
    snowCap.scaling.y = 0.35;
    snowCap.material = needleMat;
    crowns.push(snowCap);
  }

  return { trunk, crowns };
}

function buildDeadTree(scene: Scene, x: number, z: number, id: string, mat: StandardMaterial) {
  const h = 2.5 + Math.random() * 2;
  const trunk = MeshBuilder.CreateCylinder(`deadTree_${id}`, { height: h, diameter: 0.2, tessellation: 6 }, scene);
  trunk.position = new Vector3(x, h / 2, z);
  trunk.rotation.z = (Math.random() - 0.5) * 0.15;
  trunk.material = mat;
  for (let b = 0; b < 4; b++) {
    const branch = MeshBuilder.CreateCylinder(`deadBranch_${id}_${b}`, {
      height: 0.6 + Math.random() * 0.5,
      diameter: 0.06,
    }, scene);
    branch.position = new Vector3(x + (Math.random() - 0.5) * 0.3, h * (0.4 + b * 0.15), z + (Math.random() - 0.5) * 0.3);
    branch.rotation.z = (Math.random() - 0.5) * 1.2;
    branch.rotation.x = (Math.random() - 0.5) * 0.8;
    branch.material = mat;
  }
  return trunk;
}

export function buildForest(scene: Scene, shadowGen: ShadowGenerator | null, refs: WorldAnimRefs) {
  const trunkMat = new StandardMaterial("pineTrunkMat", scene);
  trunkMat.diffuseColor = Color3.FromHexString("#3a4555");
  trunkMat.specularColor = Color3.FromHexString("#556677").scale(0.2);

  const needleMat = new StandardMaterial("pineNeedleMat", scene);
  needleMat.diffuseColor = Color3.FromHexString("#6a8aa8");
  needleMat.emissiveColor = Color3.FromHexString("#8ab0d0").scale(0.08);
  needleMat.specularColor = Color3.White().scale(0.25);

  const deadMat = new StandardMaterial("deadTreeMat", scene);
  deadMat.diffuseColor = Color3.FromHexString("#4a5058");

  const clusters: [number, number, number, number][] = [
    [22, 18, 6, 1], [-28, 12, 5, 0.9], [38, -22, 7, 1.1], [-18, -35, 5, 1],
    [55, 8, 4, 0.85], [-50, -15, 5, 0.95], [8, 58, 8, 1.05], [-25, 68, 6, 1],
    [30, 72, 5, 0.9], [0, -55, 4, 0.8],
  ];

  let idx = 0;
  for (const [cx, cz, count, scale] of clusters) {
    for (let i = 0; i < count; i++) {
      const x = cx + (Math.random() - 0.5) * 14;
      const z = cz + (Math.random() - 0.5) * 14;
      if (Math.hypot(x, z) < 10) continue;
      const { trunk, crowns } = buildFrostPine(scene, x, z, `${idx}`, trunkMat, needleMat, scale);
      refs.pineCrowns.push(...crowns);
      if (shadowGen) shadowGen.addShadowCaster(trunk);
      idx++;
    }
  }

  for (let i = 0; i < 14; i++) {
    const x = -50 + Math.random() * 100;
    const z = OUTSKIRTS_MIN_Z + 5 + Math.random() * 35;
    const trunk = buildDeadTree(scene, x, z, `d${i}`, deadMat);
    if (shadowGen) shadowGen.addShadowCaster(trunk);
  }
}

function buildHubProps(scene: Scene, stoneMat: StandardMaterial) {
  const bannerMat = new StandardMaterial("bannerMat", scene);
  bannerMat.diffuseColor = Color3.FromHexString("#2a3548");
  bannerMat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(0.35);

  for (const [x, z, ry] of [[-6, 4, 0.2], [6, 4, -0.15]] as const) {
    const pole = MeshBuilder.CreateCylinder(`bannerPole_${x}`, { height: 4.5, diameter: 0.12 }, scene);
    pole.position = new Vector3(x, 2.25, z);
    pole.material = matMetal(scene, `poleMat_${x}`, "#6a5030", 0.1);
    const cloth = MeshBuilder.CreateBox(`banner_${x}`, { width: 0.08, height: 1.8, depth: 1.1 }, scene);
    cloth.position = new Vector3(x + 0.35, 3.2, z);
    cloth.rotation.y = ry;
    cloth.material = bannerMat;
  }

  for (let i = 0; i < 4; i++) {
    const crate = MeshBuilder.CreateBox(`crate_${i}`, { width: 0.9, height: 0.7, depth: 0.9 }, scene);
    crate.position = new Vector3(-3 + i * 0.5, 0.35, 6 + (i % 2) * 0.8);
    crate.rotation.y = Math.random() * 0.4;
    crate.material = matFabric(scene, `crateMat_${i}`, "#5a4535", 0.04);
  }

  const bench = MeshBuilder.CreateBox("benchSeat", { width: 2.2, height: 0.15, depth: 0.7 }, scene);
  bench.position = new Vector3(-4, 0.45, 2);
  bench.material = stoneMat;
  for (const bx of [-0.9, 0.9]) {
    const leg = MeshBuilder.CreateBox(`benchLeg_${bx}`, { width: 0.15, height: 0.45, depth: 0.6 }, scene);
    leg.position = new Vector3(-4 + bx, 0.22, 2);
    leg.material = stoneMat;
  }
}

function buildRiftFeatures(scene: Scene) {
  for (let i = 0; i < 10; i++) {
    const spire = MeshBuilder.CreateCylinder(`riftSpire_${i}`, {
      height: 1.5 + Math.random() * 2.5,
      diameterTop: 0.05,
      diameterBottom: 0.35 + Math.random() * 0.25,
      tessellation: 5,
    }, scene);
    const side = i % 2 === 0 ? -1 : 1;
    spire.position = new Vector3(side * (10 + Math.random() * 2), 0.6, -40 + (Math.random() - 0.5) * 6);
    spire.material = matIce(scene, `riftSpireMat_${i}`, "#6aacc8", 0.55);
  }

  const crack = MeshBuilder.CreateGround("riftCrackGlow", { width: 18, height: 2, subdivisions: 2 }, scene);
  crack.position = new Vector3(0, 0.08, -40);
  const crackMat = new StandardMaterial("riftCrackMat", scene);
  crackMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.95);
  crackMat.alpha = 0.55;
  crackMat.disableLighting = true;
  crack.material = crackMat;
}

function buildRuins(
  scene: Scene,
  stoneMat: StandardMaterial,
  snowMat: StandardMaterial,
  shadowGen?: ShadowGenerator,
) {
  const ruinMat = new StandardMaterial("ruinMat", scene);
  ruinMat.diffuseColor = Color3.FromHexString("#5a6578");
  ruinMat.emissiveColor = Color3.FromHexString("#6a7588").scale(0.06);

  const glowMat = new StandardMaterial("ruinGlowMat", scene);
  glowMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.45);
  glowMat.alpha = 0.7;

  const woodMat = matFabric(scene, "ruinWoodMat", "#4a4038", 0.04);

  const wallA = MeshBuilder.CreateBox("ruinWallA", { width: 4.5, height: 2.2, depth: 0.5 }, scene);
  wallA.position = new Vector3(20, 1.1, 60);
  wallA.rotation.y = 0.35;
  wallA.material = ruinMat;

  const wallB = MeshBuilder.CreateBox("ruinWallB", { width: 0.5, height: 1.8, depth: 3.8 }, scene);
  wallB.position = new Vector3(22.5, 0.9, 62.5);
  wallB.rotation.y = -0.2;
  wallB.material = ruinMat;

  const roofSlab = MeshBuilder.CreateBox("ruinRoof", { width: 3.8, height: 0.35, depth: 2.8 }, scene);
  roofSlab.position = new Vector3(21, 0.55, 63);
  roofSlab.rotation.set(0.15, 0.4, 0.25);
  roofSlab.material = ruinMat;

  const fallenCol = MeshBuilder.CreateCylinder("ruinColumn", { height: 3.2, diameter: 0.55, tessellation: 8 }, scene);
  fallenCol.position = new Vector3(24, 0.5, 58);
  fallenCol.rotation.z = Math.PI / 2.2;
  fallenCol.material = stoneMat;

  const cartBody = MeshBuilder.CreateBox("ruinCart", { width: 1.6, height: 0.5, depth: 1.1 }, scene);
  cartBody.position = new Vector3(18, 0.35, 64);
  cartBody.rotation.y = -0.6;
  cartBody.material = woodMat;
  const wheels: Mesh[] = [];
  for (const [i, ox, oz] of [[0, -0.55, 0.35], [1, 0.55, -0.35]] as const) {
    const wheel = MeshBuilder.CreateCylinder(`ruinWheel_${i}`, { height: 0.12, diameter: 0.55, tessellation: 10 }, scene);
    wheel.position = new Vector3(18 + ox, 0.28, 64 + oz);
    wheel.rotation.z = Math.PI / 2;
    wheel.material = woodMat;
    wheels.push(wheel);
  }

  for (let i = 0; i < 5; i++) {
    const chunk = MeshBuilder.CreatePolyhedron(`ruinChunk_${i}`, { type: 1, size: 0.4 + Math.random() * 0.5 }, scene);
    chunk.position = new Vector3(-28 + Math.random() * 4, 0.25 + Math.random() * 0.3, 66 + i * 1.2);
    chunk.rotation.set(Math.random(), Math.random() * Math.PI, Math.random());
    chunk.material = i % 2 === 0 ? ruinMat : stoneMat;
  }

  const towerStub = MeshBuilder.CreateCylinder("ruinTowerStub", { height: 2.8, diameter: 2.4, tessellation: 10 }, scene);
  towerStub.position = new Vector3(-26, 1.4, 68);
  towerStub.material = stoneMat;
  const towerBroken = MeshBuilder.CreateCylinder("ruinTowerTop", { height: 1.2, diameter: 2.1, tessellation: 10 }, scene);
  towerBroken.position = new Vector3(-25.2, 0.5, 69.5);
  towerBroken.rotation.z = 0.4;
  towerBroken.material = stoneMat;

  for (let i = 0; i < 6; i++) {
    const rubble = MeshBuilder.CreatePolyhedron(`ruinGlow_${i}`, { type: 1, size: 0.25 + Math.random() * 0.2 }, scene);
    rubble.position = new Vector3(19 + Math.random() * 6, 0.12, 59 + Math.random() * 5);
    rubble.material = glowMat;
  }

  for (let i = 0; i < 8; i++) {
    const drift = MeshBuilder.CreateSphere(`ruinDrift_${i}`, { diameter: 1.2 + Math.random(), segments: 6 }, scene);
    drift.position = new Vector3(-30 + Math.random() * 55, 0.12, 57 + Math.random() * 14);
    drift.scaling.y = 0.2;
    drift.material = snowMat;
  }

  const post = MeshBuilder.CreateBox("ruinSignPost", { width: 0.2, height: 2.4, depth: 0.2 }, scene);
  post.position = new Vector3(14, 1.2, 58);
  post.rotation.z = 0.25;
  post.material = woodMat;
  const sign = MeshBuilder.CreateBox("ruinSign", { width: 1.4, height: 0.5, depth: 0.08 }, scene);
  sign.position = new Vector3(14.4, 1.8, 58.2);
  sign.rotation.set(0.1, 0.3, -0.5);
  sign.material = woodMat;

  const casters = [wallA, wallB, roofSlab, fallenCol, cartBody, ...wheels, towerStub, towerBroken, post, sign];
  if (shadowGen) casters.forEach((m) => shadowGen.addShadowCaster(m));
}

function buildOutskirtsProps(scene: Scene, stoneMat: StandardMaterial, snowMat: StandardMaterial) {
  for (let i = 0; i < 12; i++) {
    const post = MeshBuilder.CreateBox(`fencePost_${i}`, { width: 0.25, height: 1.2, depth: 0.25 }, scene);
    post.position = new Vector3(-2 + (i % 2) * 4, 0.6, 46 + i * 2.5);
    post.material = stoneMat;
    if (i > 0) {
      const rail = MeshBuilder.CreateBox(`fenceRail_${i}`, { width: 0.12, height: 0.12, depth: 2.3 }, scene);
      rail.position = new Vector3(-2 + (i % 2) * 4, 0.85, 46 + (i - 0.5) * 2.5);
      rail.material = stoneMat;
    }
  }

  const warn = MeshBuilder.CreateBox("outskirtsWarn", { width: 3.5, height: 1, depth: 0.15 }, scene);
  warn.position = new Vector3(4.5, 3.2, 43);
  const warnMat = new StandardMaterial("warnMat", scene);
  warnMat.emissiveColor = Color3.FromHexString("#fbbf24").scale(0.4);
  warnMat.diffuseColor = Color3.FromHexString("#4a5568");
  warn.material = warnMat;

  for (let i = 0; i < 6; i++) {
    const mound = MeshBuilder.CreateSphere(`outMound_${i}`, { diameter: 2 + Math.random() * 2, segments: 8 }, scene);
    mound.position = new Vector3(-35 + Math.random() * 70, 0.2, 52 + Math.random() * 25);
    mound.scaling.y = 0.22;
    mound.material = snowMat;
  }
}

export function buildStarfield(scene: Scene) {
  const starMat = new StandardMaterial("starMat", scene);
  starMat.disableLighting = true;
  starMat.emissiveColor = Color3.FromHexString("#eef4ff");
  starMat.alpha = 0.85;

  for (let i = 0; i < 120; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45 + 0.05;
    const r = 170;
    const star = MeshBuilder.CreateSphere(`star_${i}`, { diameter: 0.15 + Math.random() * 0.35, segments: 4 }, scene);
    star.position = new Vector3(
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r * 0.85 + 20,
      Math.sin(phi) * Math.sin(theta) * r,
    );
    star.material = starMat;
  }
}

export function buildEnvironmentExtras(
  scene: Scene,
  stoneMat: StandardMaterial,
  snowMat: StandardMaterial,
  shadowGen?: ShadowGenerator,
) {
  const path = MeshBuilder.CreateGround("hubPath", { width: 4, height: 55, subdivisions: 8 }, scene);
  path.position = new Vector3(0, 0.06, -22);
  const pathMat = new StandardMaterial("pathMat", scene);
  if (snowMat.diffuseTexture) pathMat.diffuseTexture = snowMat.diffuseTexture;
  pathMat.specularColor = snowMat.specularColor.clone();
  pathMat.emissiveColor = Color3.FromHexString("#8899aa").scale(0.06);
  path.material = pathMat;

  const northPath = MeshBuilder.CreateGround("northPath", { width: 3.5, height: 28, subdivisions: 6 }, scene);
  northPath.position = new Vector3(0, 0.055, 55);
  northPath.material = pathMat;

  const southPath = MeshBuilder.CreateGround("southPath", { width: 3.5, height: 32, subdivisions: 6 }, scene);
  southPath.position = new Vector3(0, 0.055, -38);
  southPath.material = pathMat;

  const riftWarn = MeshBuilder.CreateBox("riftWarnSign", { width: 2.2, height: 0.6, depth: 0.12 }, scene);
  riftWarn.position = new Vector3(5, 2.8, -28);
  riftWarn.rotation.y = -0.25;
  const riftWarnMat = new StandardMaterial("riftWarnMat", scene);
  riftWarnMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.55);
  riftWarnMat.diffuseColor = Color3.FromHexString("#3a4858");
  riftWarn.material = riftWarnMat;
  const riftPost = MeshBuilder.CreateBox("riftWarnPost", { width: 0.18, height: 2.6, depth: 0.18 }, scene);
  riftPost.position = new Vector3(4.7, 1.3, -28.2);
  riftPost.material = stoneMat;

  for (let i = 0; i < 5; i++) {
    const rune = MeshBuilder.CreatePolyhedron(`riftRune_${i}`, { type: 1, size: 0.25 + Math.random() * 0.15 }, scene);
    rune.position = new Vector3(-1.5 + i * 0.75, 0.1, -36 - (i % 2) * 0.4);
    rune.rotation.y = Math.random() * Math.PI;
    const runeMat = new StandardMaterial(`riftRuneMat_${i}`, scene);
    runeMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.35 + Math.random() * 0.2);
    runeMat.alpha = 0.8;
    rune.material = runeMat;
  }

  const frostmereBranch = MeshBuilder.CreateGround("frostmereBranch", { width: 3, height: 22, subdivisions: 4 }, scene);
  frostmereBranch.position = new Vector3(10.5, 0.057, 59);
  frostmereBranch.rotation.y = 0.55;
  frostmereBranch.material = pathMat;

  const branchSign = MeshBuilder.CreateBox("frostmereSign", { width: 1.8, height: 0.55, depth: 0.1 }, scene);
  branchSign.position = new Vector3(3.5, 2.6, 52);
  branchSign.rotation.y = -0.4;
  const branchSignMat = new StandardMaterial("frostmereSignMat", scene);
  branchSignMat.diffuseColor = Color3.FromHexString("#4a5568");
  branchSignMat.emissiveColor = Color3.FromHexString("#8a9ab0").scale(0.35);
  branchSign.material = branchSignMat;
  const branchPost = MeshBuilder.CreateBox("frostmereSignPost", { width: 0.15, height: 2.4, depth: 0.15 }, scene);
  branchPost.position = new Vector3(3.2, 1.2, 51.8);
  branchPost.material = stoneMat;

  for (let i = 0; i < 30; i++) {
    const drift = MeshBuilder.CreateSphere(`drift_${i}`, { diameter: 1.2 + Math.random() * 2.5, segments: 8 }, scene);
    const angle = Math.random() * Math.PI * 2;
    const dist = 12 + Math.random() * 75;
    drift.position = new Vector3(Math.cos(angle) * dist, 0.15, Math.sin(angle) * dist);
    drift.scaling.y = 0.25 + Math.random() * 0.15;
    drift.material = snowMat;
  }

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 88 + Math.random() * 14;
    const h = 10 + Math.random() * 18;
    const peak = MeshBuilder.CreateCylinder(`peak_${i}`, {
      height: h,
      diameterTop: 0,
      diameterBottom: 7 + Math.random() * 10,
      tessellation: 5,
    }, scene);
    peak.position = new Vector3(Math.cos(angle) * dist, h / 2 - 0.5, Math.sin(angle) * dist);
    const peakMat = new StandardMaterial(`peakMat_${i}`, scene);
    peakMat.diffuseColor = Color3.FromHexString("#3a4858");
    peakMat.emissiveColor = Color3.FromHexString("#4a6070").scale(0.18);
    peak.material = peakMat;

    const snowCap = MeshBuilder.CreateSphere(`peakSnow_${i}`, { diameter: 3 + Math.random() * 2, segments: 6 }, scene);
    snowCap.position = new Vector3(Math.cos(angle) * dist, h - 0.5, Math.sin(angle) * dist);
    snowCap.scaling.y = 0.35;
    snowCap.material = snowMat;
  }

  for (let i = 0; i < 22; i++) {
    const b = MeshBuilder.CreatePolyhedron(`boulder_${i}`, { type: 1, size: 0.5 + Math.random() * 0.9 }, scene);
    b.position = new Vector3(-75 + Math.random() * 150, 0.35, -75 + Math.random() * 150);
    b.rotation.set(Math.random(), Math.random() * Math.PI, Math.random());
    b.material = matIce(scene, `boulderMat_${i}`, "#9ab8d0", 0.12);
  }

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
    light.diffuse = Color3.FromHexString("#ffb070");
    light.intensity = 1.05;
    light.range = 18;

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

    // Soft woodsmoke rising from the hub braziers
    const smoke = new ParticleSystem(`torchSmoke_${i}`, 80, scene);
    smoke.particleTexture = new Texture(FLARE, scene);
    smoke.emitter = new Vector3(px, 5.35, pz);
    smoke.minEmitBox = new Vector3(-0.08, 0, -0.08);
    smoke.maxEmitBox = new Vector3(0.08, 0.15, 0.08);
    smoke.color1 = new Color4(0.35, 0.38, 0.42, 0.28);
    smoke.color2 = new Color4(0.2, 0.22, 0.28, 0);
    smoke.minSize = 0.25;
    smoke.maxSize = 0.85;
    smoke.emitRate = 14;
    smoke.minLifeTime = 1.4;
    smoke.maxLifeTime = 3.2;
    smoke.gravity = new Vector3(0.05, 0.55, 0.02);
    smoke.direction1 = new Vector3(-0.15, 0.6, -0.1);
    smoke.direction2 = new Vector3(0.2, 1.1, 0.15);
    smoke.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    smoke.start();
  }

  const mist = new ParticleSystem("riftMist", 280, scene);
  mist.particleTexture = new Texture(FLARE, scene);
  mist.emitter = new Vector3(0, 0.5, -40);
  mist.minEmitBox = new Vector3(-11, 0, -5);
  mist.maxEmitBox = new Vector3(11, 3, 5);
  mist.color1 = new Color4(0.3, 0.85, 0.95, 0.3);
  mist.color2 = new Color4(0.1, 0.4, 0.6, 0);
  mist.minSize = 0.6;
  mist.maxSize = 2.8;
  mist.emitRate = 38;
  mist.minLifeTime = 2;
  mist.maxLifeTime = 6;
  mist.gravity = new Vector3(0, 0.12, 0);
  mist.direction1 = new Vector3(-0.4, 0.2, -0.2);
  mist.direction2 = new Vector3(0.4, 0.6, 0.2);
  mist.start();

  // Dense low fog in the deep crack — rate scales when the player is near
  const deepMist = new ParticleSystem("riftDeepMist", 520, scene);
  deepMist.particleTexture = new Texture(FLARE, scene);
  deepMist.emitter = new Vector3(0, 0.2, -52);
  deepMist.minEmitBox = new Vector3(-9, 0, -8);
  deepMist.maxEmitBox = new Vector3(9, 1.5, 6);
  deepMist.color1 = new Color4(0.25, 0.7, 0.85, 0.42);
  deepMist.color2 = new Color4(0.05, 0.25, 0.4, 0);
  deepMist.minSize = 1.2;
  deepMist.maxSize = 4.5;
  deepMist.emitRate = 55;
  deepMist.minLifeTime = 2.5;
  deepMist.maxLifeTime = 7;
  deepMist.gravity = new Vector3(0, 0.06, 0);
  deepMist.direction1 = new Vector3(-0.5, 0.05, -0.3);
  deepMist.direction2 = new Vector3(0.5, 0.35, 0.3);
  deepMist.blendMode = ParticleSystem.BLENDMODE_ADD;
  deepMist.start();
  // Stash on scene metadata for ambience updates
  (scene.metadata ??= {}).riftDeepMist = deepMist;

  // Match shared FROZEN_LAKE_BOUNDS so hazards/HUD land on visible ice
  const lakeW = FROZEN_LAKE_BOUNDS.maxX - FROZEN_LAKE_BOUNDS.minX;
  const lakeH = FROZEN_LAKE_BOUNDS.maxZ - FROZEN_LAKE_BOUNDS.minZ;
  const lakeCx = (FROZEN_LAKE_BOUNDS.minX + FROZEN_LAKE_BOUNDS.maxX) / 2;
  const lakeCz = (FROZEN_LAKE_BOUNDS.minZ + FROZEN_LAKE_BOUNDS.maxZ) / 2;
  const lake = MeshBuilder.CreateGround("lake", { width: lakeW, height: lakeH, subdivisions: 12 }, scene);
  lake.position = new Vector3(lakeCx, 0.04, lakeCz);
  const lakeMat = matIce(scene, "lakeMat", "#9ec4e0", 0.14);
  lakeMat.specularPower = 240;
  lakeMat.specularColor = Color3.FromHexString("#e8f4ff");
  lakeMat.alpha = 0.86;
  lakeMat.bumpTexture = createPackedIceTexture(scene);
  lakeMat.invertNormalMapY = true;
  lake.material = lakeMat;
  lake.receiveShadows = true;

  // Wet ice sheen — sharp specular skim that shimmers over the lake surface
  const sheen = MeshBuilder.CreateGround("lakeSheen", { width: lakeW * 0.92, height: lakeH * 0.92, subdivisions: 2 }, scene);
  sheen.position = new Vector3(lakeCx, 0.065, lakeCz);
  const sheenMat = new StandardMaterial("lakeSheenMat", scene);
  sheenMat.diffuseColor = Color3.FromHexString("#c8e0f4");
  sheenMat.specularColor = Color3.White();
  sheenMat.specularPower = 320;
  sheenMat.alpha = 0.22;
  sheenMat.emissiveColor = Color3.FromHexString("#a8d4f0").scale(0.08);
  sheenMat.backFaceCulling = false;
  sheen.material = sheenMat;
  (scene.metadata ??= {}).lakeSheenMat = sheenMat;
  (scene.metadata ??= {}).lakeMat = lakeMat;

  // Shore ring — packed snow rim so the lake edge reads against the ground
  const shore = MeshBuilder.CreateTorus("lakeShore", {
    diameter: Math.max(lakeW, lakeH) * 0.92,
    thickness: 1.4,
    tessellation: 48,
  }, scene);
  shore.position = new Vector3(lakeCx, 0.06, lakeCz);
  shore.rotation.x = Math.PI / 2;
  shore.scaling.x = lakeW / Math.max(lakeW, lakeH);
  shore.scaling.z = lakeH / Math.max(lakeW, lakeH);
  const shoreMat = new StandardMaterial("lakeShoreMat", scene);
  shoreMat.diffuseColor = Color3.FromHexString("#d0dce8");
  shoreMat.specularColor = Color3.FromHexString("#ffffff").scale(0.25);
  shoreMat.emissiveColor = Color3.FromHexString("#a8c4d8").scale(0.08);
  shore.material = shoreMat;

  buildFrozenLakeShore(scene, lakeCx, lakeCz, lakeW, lakeH, stoneMat, snowMat, lakeMat, shadowGen);

  const archL = MeshBuilder.CreateBox("archL", { width: 0.8, height: 5, depth: 0.8 }, scene);
  archL.position = new Vector3(-3, 2.5, 42);
  archL.material = stoneMat;
  const archR = archL.clone("archR");
  archR.position.x = 3;
  const archTop = MeshBuilder.CreateBox("archTop", { width: 7, height: 0.8, depth: 0.9 }, scene);
  archTop.position = new Vector3(0, 5, 42);
  archTop.material = stoneMat;

  buildHubProps(scene, stoneMat);
  buildRiftFeatures(scene);
  buildOutskirtsProps(scene, stoneMat, snowMat);
  buildRuins(scene, stoneMat, snowMat, shadowGen);
  buildGlacierRidge(scene, stoneMat, snowMat, shadowGen);
  buildParallaxMountains(scene);
}

interface ParallaxPeak {
  mesh: Mesh;
  baseX: number;
  baseZ: number;
  factor: number;
}

/** Far/mid silhouette ranges that lag behind the player for depth. */
function buildParallaxMountains(scene: Scene) {
  const peaks: ParallaxPeak[] = [];
  const layers: { count: number; dist: number; factor: number; hBase: number; alpha: number; tint: string }[] = [
    { count: 14, dist: 155, factor: 0.12, hBase: 28, alpha: 0.55, tint: "#1e2a38" },
    { count: 10, dist: 118, factor: 0.28, hBase: 18, alpha: 0.7, tint: "#2a3a4c" },
  ];
  layers.forEach((layer, li) => {
    for (let i = 0; i < layer.count; i++) {
      const ang = (i / layer.count) * Math.PI * 2 + li * 0.35;
      const jitter = 1 + (Math.random() - 0.5) * 0.12;
      const dist = layer.dist * jitter;
      const h = layer.hBase + Math.random() * 14;
      const baseX = Math.cos(ang) * dist;
      const baseZ = Math.sin(ang) * dist;
      const peak = MeshBuilder.CreateCylinder(`parallaxPeak_${li}_${i}`, {
        height: h,
        diameterTop: 0,
        diameterBottom: 10 + Math.random() * 14,
        tessellation: 4,
      }, scene);
      peak.position = new Vector3(baseX, h / 2 - 2, baseZ);
      const mat = new StandardMaterial(`parallaxPeakMat_${li}_${i}`, scene);
      mat.disableLighting = true;
      mat.emissiveColor = Color3.FromHexString(layer.tint);
      mat.alpha = layer.alpha;
      mat.backFaceCulling = false;
      peak.material = mat;
      peak.isPickable = false;
      peaks.push({ mesh: peak, baseX, baseZ, factor: layer.factor });
    }
  });
  (scene.metadata ??= {}).parallaxPeaks = peaks;
}

/** Shore rocks, reed clumps, and thin-ice crack plates around Frozen Lake */
function buildFrozenLakeShore(
  scene: Scene,
  cx: number,
  cz: number,
  w: number,
  h: number,
  stoneMat: StandardMaterial,
  snowMat: StandardMaterial,
  iceMat: StandardMaterial,
  shadowGen?: ShadowGenerator,
) {
  const rockSpots: [number, number, number][] = [
    [cx - w * 0.42, cz - h * 0.1, 1.1],
    [cx - w * 0.38, cz + h * 0.28, 0.85],
    [cx + w * 0.4, cz - h * 0.22, 1.0],
    [cx + w * 0.36, cz + h * 0.32, 0.75],
    [cx - w * 0.15, cz - h * 0.42, 0.9],
    [cx + w * 0.12, cz + h * 0.4, 0.7],
    [cx - w * 0.48, cz + h * 0.05, 1.2],
  ];
  rockSpots.forEach(([x, z, s], i) => {
    const y = groundHeightAt(x, z);
    const rock = MeshBuilder.CreateSphere(`lakeRock_${i}`, { diameter: 1.4 * s, segments: 5 }, scene);
    rock.position = new Vector3(x, y + 0.35 * s, z);
    rock.scaling.set(1.1, 0.55, 0.9);
    rock.rotation.y = i * 0.7;
    rock.material = i % 2 === 0 ? stoneMat : snowMat;
    shadowGen?.addShadowCaster(rock);
  });

  // Reed / frost grass clumps on the west shore approach
  const reedMat = new StandardMaterial("lakeReedMat", scene);
  reedMat.diffuseColor = Color3.FromHexString("#6a7a68");
  reedMat.emissiveColor = Color3.FromHexString("#3a4838").scale(0.15);
  reedMat.specularColor = Color3.Black();
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const rx = cx + Math.cos(ang) * (w * 0.48);
    const rz = cz + Math.sin(ang) * (h * 0.48);
    if (Math.cos(ang) > 0.2 && Math.sin(ang) < 0.5) continue; // skip open east ice
    const reed = MeshBuilder.CreateCylinder(`lakeReed_${i}`, {
      height: 0.9 + (i % 3) * 0.25,
      diameterTop: 0.04,
      diameterBottom: 0.08,
      tessellation: 4,
    }, scene);
    reed.position = new Vector3(rx, groundHeightAt(rx, rz) + 0.5, rz);
    reed.rotation.z = (Math.random() - 0.5) * 0.35;
    reed.material = reedMat;
  }

  // Thin-ice crack plates near the hazard center (x>=58, z>=52)
  const crackMat = iceMat.clone("lakeCrackMat");
  crackMat.alpha = 0.55;
  crackMat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.12);
  const cracks: [number, number, number][] = [
    [62, 56, 2.2], [66, 58, 1.6], [64, 60, 2.8], [68, 54, 1.4], [60, 58, 1.9],
  ];
  cracks.forEach(([x, z, r], i) => {
    const plate = MeshBuilder.CreateDisc(`lakeCrack_${i}`, { radius: r, tessellation: 8 }, scene);
    plate.rotation.x = Math.PI / 2;
    plate.position = new Vector3(x, 0.055, z);
    plate.material = crackMat;
  });
}

/** West ridge identity — ice fangs + wind-carved stone along Glacier Pass */
function buildGlacierRidge(
  scene: Scene,
  stoneMat: StandardMaterial,
  snowMat: StandardMaterial,
  shadowGen?: ShadowGenerator,
) {
  const iceMat = matIce(scene, "glacierIceMat", "#b8d8f0", 0.22);
  iceMat.alpha = 0.9;
  const spots: [number, number, number][] = [
    [-62, 58, 1.1], [-68, 66, 0.9], [-55, 72, 1.25], [-72, 54, 0.85],
    [-58, 78, 1.0], [-48, 70, 0.75], [-66, 48, 0.95],
  ];
  spots.forEach(([x, z, s], i) => {
    const fang = MeshBuilder.CreateCylinder(`glacierRidge_${i}`, {
      height: 4.2 * s,
      diameterTop: 0.05,
      diameterBottom: 1.1 * s,
      tessellation: 5,
    }, scene);
    fang.position = new Vector3(x, 2.1 * s + groundHeightAt(x, z), z);
    fang.rotation.z = (Math.random() - 0.5) * 0.25;
    fang.rotation.x = (Math.random() - 0.5) * 0.12;
    fang.material = i % 2 === 0 ? iceMat : stoneMat;
    shadowGen?.addShadowCaster(fang);
    if (i % 3 === 0) {
      const drift = MeshBuilder.CreateSphere(`glacierDrift_${i}`, { diameter: 1.6 * s, segments: 6 }, scene);
      drift.position = new Vector3(x + 1.2, 0.35 + groundHeightAt(x, z), z - 0.8);
      drift.scaling.y = 0.35;
      drift.material = snowMat;
    }
  });
}

export interface WorldAnimRefs {
  auroraMeshes: Mesh[];
  pineCrowns: Mesh[];
  torchFlames: Mesh[];
  lanternPivots: TransformNode[];
  weather: WeatherRefs;
  riftLightning: RiftLightningRefs;
  riftDeepMist: ParticleSystem | null;
  breathFog: ParticleSystem | null;
  parallaxPeaks: ParallaxPeak[];
  lakeSheenMat: StandardMaterial | null;
  lakeMat: StandardMaterial | null;
  lakeRipples: LakeRippleRefs | null;
  playerX: number;
  playerZ: number;
  playerY: number;
  playerRotY: number;
  playerMoving: boolean;
}

export function createWorldRefs(scene: Scene): WorldAnimRefs {
  return {
    auroraMeshes: [],
    pineCrowns: [],
    torchFlames: [],
    lanternPivots: [],
    weather: createWeatherSystems(scene),
    riftLightning: createRiftLightning(scene),
    riftDeepMist: null,
    breathFog: null,
    parallaxPeaks: [],
    lakeSheenMat: null,
    lakeMat: null,
    lakeRipples: null,
    playerX: 0,
    playerZ: 0,
    playerY: 0,
    playerRotY: 0,
    playerMoving: false,
  };
}

export function finalizeWorldRefs(scene: Scene, refs: WorldAnimRefs): WorldAnimRefs {
  refs.auroraMeshes = scene.meshes.filter((m) => m.name.startsWith("aurora_")) as Mesh[];
  refs.torchFlames = scene.meshes.filter((m) => m.name.startsWith("flame_")) as Mesh[];
  refs.lanternPivots = scene.transformNodes.filter((n) => n.name.startsWith("lanternPivot_"));
  refs.riftDeepMist = (scene.metadata?.riftDeepMist as ParticleSystem | undefined) ?? null;
  refs.parallaxPeaks = (scene.metadata?.parallaxPeaks as ParallaxPeak[] | undefined) ?? [];
  refs.lakeSheenMat = (scene.metadata?.lakeSheenMat as StandardMaterial | undefined) ?? null;
  refs.lakeMat = (scene.metadata?.lakeMat as StandardMaterial | undefined) ?? null;
  refs.breathFog = createBreathFog(scene);
  refs.lakeRipples = createLakeRipples(scene);
  return refs;
}

export function updateWorldAmbience(scene: Scene, refs: WorldAnimRefs, t: number, blizzardSurge = false) {
  updateWeather(scene, refs.weather, refs.playerX, refs.playerZ, t, blizzardSurge);
  updateRiftLightning(scene, refs.riftLightning, refs.playerZ, t);

  if (refs.riftDeepMist) {
    const nearRift = refs.playerZ < -28 ? Math.min(1, (-refs.playerZ - 28) / 30) : 0;
    const deep = refs.playerZ < -48 ? Math.min(1, (-refs.playerZ - 48) / 18) : 0;
    refs.riftDeepMist.emitter = new Vector3(refs.playerX * 0.35, 0.25, Math.min(-40, refs.playerZ - 6));
    refs.riftDeepMist.emitRate = 35 + nearRift * 90 + deep * 160;
    refs.riftDeepMist.maxSize = 3.5 + deep * 2.5;
  }

  if (refs.breathFog) {
    updateBreathFog(
      refs.breathFog,
      refs.playerX,
      refs.playerY,
      refs.playerZ,
      refs.playerRotY,
      t,
      refs.playerMoving,
    );
  }

  // Wet ice shimmer — specular “glint” pulse on the lake
  if (refs.lakeSheenMat) {
    const pulse = 0.16 + 0.1 * Math.sin(t * 0.0018);
    refs.lakeSheenMat.alpha = pulse;
    refs.lakeSheenMat.emissiveColor = Color3.FromHexString("#a8d4f0").scale(0.06 + 0.05 * Math.sin(t * 0.0024));
  }
  if (refs.lakeMat) {
    refs.lakeMat.specularPower = 200 + 60 * (0.5 + 0.5 * Math.sin(t * 0.0011));
  }

  for (const p of refs.parallaxPeaks) {
    p.mesh.position.x = p.baseX + refs.playerX * p.factor;
    p.mesh.position.z = p.baseZ + refs.playerZ * p.factor;
  }

  refs.auroraMeshes.forEach((mesh, i) => {
    const mat = mesh.material as StandardMaterial;
    if (!mat) return;
    const meta = mesh.metadata as {
      baseX: number; baseY: number; baseZ: number; baseRotY: number; tint: string;
    } | undefined;
    const baseY = meta?.baseY ?? 48 + i * 6;
    const baseX = meta?.baseX ?? mesh.position.x;
    const baseZ = meta?.baseZ ?? mesh.position.z;
    const baseRotY = meta?.baseRotY ?? 0;
    const tint = meta?.tint ?? theme.world.rift;

    // Curtain sway — lateral drift, yaw, width pulse, cyan↔violet drift
    const sway = Math.sin(t * 0.00055 + i * 1.1);
    const yaw = Math.sin(t * 0.0004 + i * 0.7) * 0.18;
    mesh.position.x = baseX + sway * (6 + i * 2);
    mesh.position.y = baseY + Math.sin(t * 0.0005 + i) * 2.2;
    mesh.position.z = baseZ + Math.cos(t * 0.00035 + i) * 3;
    mesh.rotation.y = baseRotY + yaw;
    mesh.scaling.x = 1 + Math.sin(t * 0.0007 + i * 0.9) * 0.08;
    mesh.scaling.y = 1 + Math.cos(t * 0.0006 + i) * 0.05;

    const pulse = 0.22 + i * 0.06 + Math.sin(t * 0.0008 + i * 1.2) * 0.1;
    mat.alpha = Math.max(0.12, pulse);
    const shift = 0.5 + 0.5 * Math.sin(t * 0.00045 + i * 2.1);
    const a = Color3.FromHexString(tint);
    const b = Color3.FromHexString(i === 1 ? "#a78bfa" : "#4dd0e1");
    mat.emissiveColor = Color3.Lerp(a, b, shift).scale(0.2 + i * 0.05);
  });

  if (refs.lakeRipples) {
    updateLakeRipples(refs.lakeRipples, refs.playerX, refs.playerZ, refs.playerMoving, t);
  }

  const wind = Math.sin(t * 0.001) * 0.04;
  refs.pineCrowns.forEach((mesh, i) => {
    mesh.rotation.z = wind * (0.5 + (i % 5) * 0.1);
  });

  refs.torchFlames.forEach((flame, i) => {
    const mat = flame.material as StandardMaterial;
    if (!mat) return;
    const pulse = 0.85 + Math.sin(t * 0.008 + i * 1.7) * 0.15;
    mat.emissiveColor = Color3.FromHexString("#ff9944").scale(pulse);
    flame.scaling.setAll(0.9 + Math.sin(t * 0.01 + i) * 0.12);
  });

  refs.lanternPivots.forEach((pivot, i) => {
    const sway = Math.sin(t * 0.0022 + i * 1.9) * 0.14;
    const swayZ = Math.cos(t * 0.0017 + i * 1.3) * 0.08;
    pivot.rotation.z = sway;
    pivot.rotation.x = swayZ;
  });
}
