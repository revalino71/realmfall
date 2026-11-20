import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, VertexBuffer,
  ParticleSystem, Texture, Color4, PointLight, Mesh, ShadowGenerator, TransformNode,
} from "@babylonjs/core";
import { theme, OUTSKIRTS_MIN_Z, HUB_CAMPFIRE } from "@realmfall/shared";
import { matIce, matMetal, matFabric, createPackedIceTexture } from "./materials.js";
import { FROZEN_LAKE_BOUNDS } from "@realmfall/shared";
import { createWeatherSystems, updateWeather, type WeatherRefs } from "./weather.js";
import { createRiftLightning, updateRiftLightning, type RiftLightningRefs } from "./riftLightning.js";
import { createBreathFog, updateBreathFog } from "./breathFog.js";
import { createShoulderSnow, updateShoulderSnow } from "./shoulderSnow.js";
import { createLakeRipples, updateLakeRipples, type LakeRippleRefs } from "./lakeRipples.js";
import { createEmberDrift } from "./emberDrift.js";
import { createWildlife, updateWildlife, type WildlifeRefs } from "./wildlife.js";
import { createFireMoths, updateFireMoths, type FireMothRefs } from "./fireMoths.js";
import { createSledTracks } from "./sledTracks.js";
import { createIcicleDrip, updateIcicleDrip, type IcicleDripRefs } from "./icicleDrip.js";
import { createDistantCampSmoke, updateDistantCampSmoke, type DistantCampSmokeRefs } from "./distantCampSmoke.js";
import { createSnowDrifts } from "./snowDrifts.js";
import { createRavenPerch, updateRavenPerch, type RavenPerchRefs } from "./ravenPerch.js";
import { createFrostRime, updateFrostRime, type FrostRimeRefs } from "./frostRime.js";
import { createWindowGlow, updateWindowGlow, type WindowGlowRefs } from "./windowGlow.js";
import { createPineNeedles, updatePineNeedles, type PineNeedleRefs } from "./pineNeedles.js";
import { createSignpostSnowCaps } from "./signpostSnow.js";
import { createChimneySparks, updateChimneySparks, type ChimneySparkRefs } from "./chimneySparks.js";
import { createFenceFrostLace, updateFenceFrostLace, type FenceFrostRefs } from "./fenceFrost.js";
import { createCreekSteam, updateCreekSteam, type CreekSteamRefs } from "./creekSteam.js";
import { createPackTracks } from "./packTracks.js";
import { createRopeSway, updateRopeSway, type RopeSwayRefs } from "./ropeSway.js";
import { createRooftopSnow } from "./rooftopSnow.js";
import { createPuddleFreeze, updatePuddleFreeze, type PuddleFreezeRefs } from "./puddleFreeze.js";
import { createHangingMeat, updateHangingMeat, type HangingMeatRefs } from "./hangingMeat.js";
import { createCandleSmoke, updateCandleSmoke, type CandleSmokeRefs } from "./candleSmoke.js";
import { createRoofSnowSlide, updateRoofSnowSlide, type RoofSnowSlideRefs } from "./roofSnowSlide.js";
import { createSignFrost, updateSignFrost, type SignFrostRefs } from "./signFrost.js";
import { createWindowMoths, updateWindowMoths, type WindowMothRefs } from "./windowMoths.js";
import { createBannerSnowDust, updateBannerSnowDust, type BannerSnowDustRefs } from "./bannerSnowDust.js";
import { createCorniceDrip, updateCorniceDrip, type CorniceDripRefs } from "./corniceDrip.js";
import { createHubBell, updateHubBell, type HubBellRefs } from "./hubBell.js";
import { createSnowpackSettle, updateSnowpackSettle, type SnowpackSettleRefs } from "./snowpackSettle.js";
import { createTorchResin, updateTorchResin, type TorchResinRefs } from "./torchResin.js";
import { createLakeShore, updateLakeShore, type LakeShoreRefs } from "./lakeShore.js";
import { createPineConeDrop, updatePineConeDrop, type PineConeDropRefs } from "./pineConeDrop.js";
import { createWagonCreak, updateWagonCreak, type WagonCreakRefs } from "./wagonCreak.js";
import { createCavernDrip, updateCavernDrip, type CavernDripRefs } from "./cavernDrip.js";
import { createSledDogs, updateSledDogs, type SledDogRefs } from "./sledDogs.js";
import { createWatchtowerShutters, updateWatchtowerShutters, type WatchtowerShutterRefs } from "./watchtowerShutter.js";
import { createSnowDriftHiss, updateSnowDriftHiss, type SnowDriftHissRefs } from "./snowDriftHiss.js";
import { createSnowmeltDrip, updateSnowmeltDrip, type SnowmeltDripRefs } from "./snowmeltDrip.js";
import { createRiftSpores, updateRiftSpores, type RiftSporeRefs } from "./riftSpores.js";
import { createCrevasseBreath, updateCrevasseBreath, type CrevasseBreathRefs } from "./crevasseBreath.js";
import { createLakeFrostBloom, updateLakeFrostBloom, type LakeFrostBloomRefs } from "./lakeFrostBloom.js";
import { initFlagSnapStates, updateFlagSnapGust, type FlagSnapState } from "./flagSnapGust.js";
import { createForgeBellows, updateForgeBellows, type ForgeBellowsRefs } from "./forgeBellows.js";
import { createRiftCrystalHum, updateRiftCrystalHum, type RiftCrystalHumRefs } from "./riftCrystalHum.js";
import { createSnowOwl, updateSnowOwl, type SnowOwlRefs } from "./snowOwl.js";
import { createHubCart, updateHubCart, type HubCartRefs } from "./hubCart.js";
import { createDeepRiftPulse, updateDeepRiftPulse, type DeepRiftPulseRefs } from "./deepRiftPulse.js";
import { createPineSnowDump, updatePineSnowDump, type PineSnowDumpRefs } from "./pineSnowDump.js";
import { createHubWell, updateHubWell, type HubWellRefs } from "./hubWell.js";
import { createAuroraSnowGlitter, updateAuroraSnowGlitter, type AuroraSnowGlitterRefs } from "./auroraSnowGlitter.js";
import { createFrostmereGate, updateFrostmereGate, type FrostmereGateRefs } from "./frostmereGate.js";
import { createTavernKettle, updateTavernKettle, type TavernKettleRefs } from "./tavernKettle.js";
import { createGlacierIceShelf, updateGlacierIceShelf, type GlacierIceShelfRefs } from "./glacierIceShelf.js";
import { createHubChickens, updateHubChickens, type HubChickenRefs } from "./hubChicken.js";
import { createHubBroom, updateHubBroom, type HubBroomRefs } from "./hubBroom.js";
import { createLakeFishHole, updateLakeFishHole, type LakeFishHoleRefs } from "./lakeFishHole.js";
import { createWatchtowerHorn, updateWatchtowerHorn, type WatchtowerHornRefs } from "./watchtowerHorn.js";
import { createHubWashbasin, updateHubWashbasin, type HubWashbasinRefs } from "./hubWashbasin.js";
import { createPineWoodpecker, updatePineWoodpecker, type PineWoodpeckerRefs } from "./pineWoodpecker.js";
import { createRiftIceChime, updateRiftIceChime, type RiftIceChimeRefs } from "./riftIceChime.js";
import { createHubLaundry, updateHubLaundry, type HubLaundryRefs } from "./hubLaundry.js";
import { createGlacierIceAxe, updateGlacierIceAxe, type GlacierIceAxeRefs } from "./glacierIceAxe.js";
import { createOutskirtsSledBell, updateOutskirtsSledBell, type OutskirtsSledBellRefs } from "./outskirtsSledBell.js";
import { createHubSpiceRack, updateHubSpiceRack, type HubSpiceRackRefs } from "./hubSpiceRack.js";
import { createLakeSeal, updateLakeSeal, type LakeSealRefs } from "./lakeSeal.js";
import { createRiftGlyphPulse, updateRiftGlyphPulse, type RiftGlyphPulseRefs } from "./riftGlyphPulse.js";
import { createHubChoppingBlock, updateHubChoppingBlock, type HubChoppingBlockRefs } from "./hubChoppingBlock.js";
import { createGlacierSnowBridge, updateGlacierSnowBridge, type GlacierSnowBridgeRefs } from "./glacierSnowBridge.js";
import { createFrostmereRavenCaw, updateFrostmereRavenCaw, type FrostmereRavenCawRefs } from "./frostmereRavenCaw.js";
import { createHubGrindstone, updateHubGrindstone, type HubGrindstoneRefs } from "./hubGrindstone.js";
import { createLakeIceSkate, updateLakeIceSkate, type LakeIceSkateRefs } from "./lakeIceSkate.js";
import { createRiftVoidWhisper, updateRiftVoidWhisper, type RiftVoidWhisperRefs } from "./riftVoidWhisper.js";
import { createHubAnvil, updateHubAnvil, type HubAnvilRefs } from "./hubAnvil.js";
import { createGlacierWindChime, updateGlacierWindChime, type GlacierWindChimeRefs } from "./glacierWindChime.js";
import { createOutskirtsWolfHowl, updateOutskirtsWolfHowl, type OutskirtsWolfHowlRefs } from "./outskirtsWolfHowl.js";
import { createHubBarrel, updateHubBarrel, type HubBarrelRefs } from "./hubBarrel.js";
import { createLakeSnowman, updateLakeSnowman, type LakeSnowmanRefs } from "./lakeSnowman.js";
import { createRiftCrystalCrack, updateRiftCrystalCrack, type RiftCrystalCrackRefs } from "./riftCrystalCrack.js";
import { createHubDoorKnocker, updateHubDoorKnocker, type HubDoorKnockerRefs } from "./hubDoorKnocker.js";
import { createGlacierFlagSnap, updateGlacierFlagSnap, type GlacierFlagSnapRefs } from "./glacierFlagSnap.js";
import { createOutskirtsCampfire, updateOutskirtsCampfire, type OutskirtsCampfireRefs } from "./outskirtsCampfire.js";
import { createHubHangingLantern, updateHubHangingLantern, type HubHangingLanternRefs } from "./hubHangingLantern.js";
import { createLakeIceSaw, updateLakeIceSaw, type LakeIceSawRefs } from "./lakeIceSaw.js";
import { createRiftMothSwarm, updateRiftMothSwarm, type RiftMothSwarmRefs } from "./riftMothSwarm.js";
import { createHubWaterTrough, updateHubWaterTrough, type HubWaterTroughRefs } from "./hubWaterTrough.js";
import { createGlacierPickaxe, updateGlacierPickaxe, type GlacierPickaxeRefs } from "./glacierPickaxe.js";
import { createOutskirtsCrowFlap, updateOutskirtsCrowFlap, type OutskirtsCrowFlapRefs } from "./outskirtsCrowFlap.js";
import { createHubBootRack, updateHubBootRack, type HubBootRackRefs } from "./hubBootRack.js";
import { createLakeReedRustle, updateLakeReedRustle, type LakeReedRustleRefs } from "./lakeReedRustle.js";
import { createRiftAshFall, updateRiftAshFall, type RiftAshFallRefs } from "./riftAshFall.js";
import {
  createFeelAmbience,
  updateFeelAmbience,
  bindFeelAmbienceAudio,
  type FeelAmbienceRefs,
} from "./feelAmbience.js";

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
    // Pivot at hang point so freeze-stiff sway reads from the top
    const pivot = new TransformNode(`bannerPivot_${x}`, scene);
    pivot.position = new Vector3(x + 0.35, 4.05, z);
    pivot.rotation.y = ry;
    const cloth = MeshBuilder.CreateBox(`banner_${x}`, { width: 0.08, height: 1.8, depth: 1.1 }, scene);
    cloth.parent = pivot;
    cloth.position = new Vector3(0, -0.85, 0);
    cloth.material = bannerMat;
    cloth.metadata = { frozenBanner: true };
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

    // Wind-blown spark trail from each pillar torch
    createEmberDrift(scene, `torchEmberDrift_${i}`, new Vector3(px, 5.3, pz), {
      rate: 8,
      wind: new Vector3(0.9 + i * 0.15, 0.2, (i % 2 === 0 ? 1 : -1) * 0.5),
    });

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
  createSledTracks(scene);
  createSnowDrifts(scene, snowMat);
  createSignpostSnowCaps(scene, snowMat);
  createPackTracks(scene);
  createRooftopSnow(scene, snowMat);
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
  torchLights: PointLight[];
  lanternPivots: TransformNode[];
  lanternLights: PointLight[];
  bannerPivots: TransformNode[];
  weather: WeatherRefs;
  riftLightning: RiftLightningRefs;
  riftDeepMist: ParticleSystem | null;
  breathFog: ParticleSystem | null;
  shoulderSnow: ParticleSystem | null;
  parallaxPeaks: ParallaxPeak[];
  lakeSheenMat: StandardMaterial | null;
  lakeMat: StandardMaterial | null;
  lakeRipples: LakeRippleRefs | null;
  wildlife: WildlifeRefs | null;
  fireMoths: FireMothRefs | null;
  icicleDrip: IcicleDripRefs | null;
  campSmoke: DistantCampSmokeRefs | null;
  ravens: RavenPerchRefs | null;
  frostRime: FrostRimeRefs | null;
  windowGlow: WindowGlowRefs | null;
  pineNeedles: PineNeedleRefs | null;
  chimneySparks: ChimneySparkRefs | null;
  fenceFrost: FenceFrostRefs | null;
  creekSteam: CreekSteamRefs | null;
  ropeSway: RopeSwayRefs | null;
  puddleFreeze: PuddleFreezeRefs | null;
  hangingMeat: HangingMeatRefs | null;
  candleSmoke: CandleSmokeRefs | null;
  roofSnowSlide: RoofSnowSlideRefs | null;
  signFrost: SignFrostRefs | null;
  windowMoths: WindowMothRefs | null;
  bannerSnowDust: BannerSnowDustRefs | null;
  corniceDrip: CorniceDripRefs | null;
  hubBell: HubBellRefs | null;
  snowpackSettle: SnowpackSettleRefs | null;
  torchResin: TorchResinRefs | null;
  lakeShore: LakeShoreRefs | null;
  pineConeDrop: PineConeDropRefs | null;
  wagonCreak: WagonCreakRefs | null;
  cavernDrip: CavernDripRefs | null;
  sledDogs: SledDogRefs | null;
  shutters: WatchtowerShutterRefs | null;
  snowDriftHiss: SnowDriftHissRefs | null;
  snowmeltDrip: SnowmeltDripRefs | null;
  riftSpores: RiftSporeRefs | null;
  crevasseBreath: CrevasseBreathRefs | null;
  lakeFrostBloom: LakeFrostBloomRefs | null;
  flagSnapStates: FlagSnapState[];
  forgeBellows: ForgeBellowsRefs | null;
  riftCrystalHum: RiftCrystalHumRefs | null;
  snowOwl: SnowOwlRefs | null;
  hubCart: HubCartRefs | null;
  deepRiftPulse: DeepRiftPulseRefs | null;
  pineSnowDump: PineSnowDumpRefs | null;
  hubWell: HubWellRefs | null;
  auroraSnowGlitter: AuroraSnowGlitterRefs | null;
  frostmereGate: FrostmereGateRefs | null;
  tavernKettle: TavernKettleRefs | null;
  glacierIceShelf: GlacierIceShelfRefs | null;
  hubChickens: HubChickenRefs | null;
  hubBroom: HubBroomRefs | null;
  lakeFishHole: LakeFishHoleRefs | null;
  watchtowerHorn: WatchtowerHornRefs | null;
  hubWashbasin: HubWashbasinRefs | null;
  pineWoodpecker: PineWoodpeckerRefs | null;
  riftIceChime: RiftIceChimeRefs | null;
  hubLaundry: HubLaundryRefs | null;
  glacierIceAxe: GlacierIceAxeRefs | null;
  outskirtsSledBell: OutskirtsSledBellRefs | null;
  hubSpiceRack: HubSpiceRackRefs | null;
  lakeSeal: LakeSealRefs | null;
  riftGlyphPulse: RiftGlyphPulseRefs | null;
  hubChoppingBlock: HubChoppingBlockRefs | null;
  glacierSnowBridge: GlacierSnowBridgeRefs | null;
  frostmereRavenCaw: FrostmereRavenCawRefs | null;
  hubGrindstone: HubGrindstoneRefs | null;
  lakeIceSkate: LakeIceSkateRefs | null;
  riftVoidWhisper: RiftVoidWhisperRefs | null;
  hubAnvil: HubAnvilRefs | null;
  glacierWindChime: GlacierWindChimeRefs | null;
  outskirtsWolfHowl: OutskirtsWolfHowlRefs | null;
  hubBarrel: HubBarrelRefs | null;
  lakeSnowman: LakeSnowmanRefs | null;
  riftCrystalCrack: RiftCrystalCrackRefs | null;
  hubDoorKnocker: HubDoorKnockerRefs | null;
  glacierFlagSnap: GlacierFlagSnapRefs | null;
  outskirtsCampfire: OutskirtsCampfireRefs | null;
  hubHangingLantern: HubHangingLanternRefs | null;
  lakeIceSaw: LakeIceSawRefs | null;
  riftMothSwarm: RiftMothSwarmRefs | null;
  hubWaterTrough: HubWaterTroughRefs | null;
  glacierPickaxe: GlacierPickaxeRefs | null;
  outskirtsCrowFlap: OutskirtsCrowFlapRefs | null;
  hubBootRack: HubBootRackRefs | null;
  lakeReedRustle: LakeReedRustleRefs | null;
  riftAshFall: RiftAshFallRefs | null;
  feelAmbience: FeelAmbienceRefs | null;
  lastAmbienceT: number;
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
    torchLights: [],
    lanternPivots: [],
    lanternLights: [],
    bannerPivots: [],
    weather: createWeatherSystems(scene),
    riftLightning: createRiftLightning(scene),
    riftDeepMist: null,
    breathFog: null,
    shoulderSnow: null,
    parallaxPeaks: [],
    lakeSheenMat: null,
    lakeMat: null,
    lakeRipples: null,
    wildlife: null,
    fireMoths: null,
    icicleDrip: null,
    campSmoke: null,
    ravens: null,
    frostRime: null,
    windowGlow: null,
    pineNeedles: null,
    chimneySparks: null,
    fenceFrost: null,
    creekSteam: null,
    ropeSway: null,
    puddleFreeze: null,
    hangingMeat: null,
    candleSmoke: null,
    roofSnowSlide: null,
    signFrost: null,
    windowMoths: null,
    bannerSnowDust: null,
    corniceDrip: null,
    hubBell: null,
    snowpackSettle: null,
    torchResin: null,
    lakeShore: null,
    pineConeDrop: null,
    wagonCreak: null,
    cavernDrip: null,
    sledDogs: null,
    shutters: null,
    snowDriftHiss: null,
    snowmeltDrip: null,
    riftSpores: null,
    crevasseBreath: null,
    lakeFrostBloom: null,
    flagSnapStates: [],
    forgeBellows: null,
    riftCrystalHum: null,
    snowOwl: null,
    hubCart: null,
    deepRiftPulse: null,
    pineSnowDump: null,
    hubWell: null,
    auroraSnowGlitter: null,
    frostmereGate: null,
    tavernKettle: null,
    glacierIceShelf: null,
    hubChickens: null,
    hubBroom: null,
    lakeFishHole: null,
    watchtowerHorn: null,
    hubWashbasin: null,
    pineWoodpecker: null,
    riftIceChime: null,
    hubLaundry: null,
    glacierIceAxe: null,
    outskirtsSledBell: null,
    hubSpiceRack: null,
    lakeSeal: null,
    riftGlyphPulse: null,
    hubChoppingBlock: null,
    glacierSnowBridge: null,
    frostmereRavenCaw: null,
    hubGrindstone: null,
    lakeIceSkate: null,
    riftVoidWhisper: null,
    hubAnvil: null,
    glacierWindChime: null,
    outskirtsWolfHowl: null,
    hubBarrel: null,
    lakeSnowman: null,
    riftCrystalCrack: null,
    hubDoorKnocker: null,
    glacierFlagSnap: null,
    outskirtsCampfire: null,
    hubHangingLantern: null,
    lakeIceSaw: null,
    riftMothSwarm: null,
    hubWaterTrough: null,
    glacierPickaxe: null,
    outskirtsCrowFlap: null,
    hubBootRack: null,
    lakeReedRustle: null,
    riftAshFall: null,
    feelAmbience: null,
    lastAmbienceT: 0,
    playerX: 0,
    playerZ: 0,
    playerY: 0,
    playerRotY: 0,
    playerMoving: false,
  };
}

export function finalizeWorldRefs(scene: Scene, refs: WorldAnimRefs): WorldAnimRefs {
  refs.auroraMeshes = scene.meshes.filter((m) => m.name.startsWith("aurora_")) as Mesh[];
  refs.torchFlames = scene.meshes
    .filter((m) => m.name.startsWith("flame_"))
    .sort((a, b) => a.name.localeCompare(b.name)) as Mesh[];
  refs.torchLights = scene.lights
    .filter((l) => l.name.startsWith("torchLight_"))
    .sort((a, b) => a.name.localeCompare(b.name)) as PointLight[];
  refs.lanternPivots = scene.transformNodes
    .filter((n) => n.name.startsWith("lanternPivot_"))
    .sort((a, b) => a.name.localeCompare(b.name));
  refs.lanternLights = scene.lights
    .filter((l) => l.name.startsWith("lanternLight_"))
    .sort((a, b) => a.name.localeCompare(b.name)) as PointLight[];
  refs.bannerPivots = scene.transformNodes.filter((n) => n.name.startsWith("bannerPivot_"));
  refs.riftDeepMist = (scene.metadata?.riftDeepMist as ParticleSystem | undefined) ?? null;
  refs.parallaxPeaks = (scene.metadata?.parallaxPeaks as ParallaxPeak[] | undefined) ?? [];
  refs.lakeSheenMat = (scene.metadata?.lakeSheenMat as StandardMaterial | undefined) ?? null;
  refs.lakeMat = (scene.metadata?.lakeMat as StandardMaterial | undefined) ?? null;
  refs.breathFog = createBreathFog(scene);
  refs.shoulderSnow = createShoulderSnow(scene);
  refs.lakeRipples = createLakeRipples(scene);
  refs.wildlife = createWildlife(scene);
  refs.fireMoths = createFireMoths(scene);
  refs.icicleDrip = createIcicleDrip(scene);
  refs.campSmoke = createDistantCampSmoke(scene);
  refs.ravens = createRavenPerch(scene);
  refs.frostRime = createFrostRime(scene);
  refs.windowGlow = createWindowGlow(scene);
  refs.pineNeedles = createPineNeedles(scene);
  refs.chimneySparks = createChimneySparks(scene);
  refs.fenceFrost = createFenceFrostLace(scene);
  refs.creekSteam = createCreekSteam(scene);
  refs.ropeSway = createRopeSway(scene);
  refs.puddleFreeze = createPuddleFreeze(scene);
  refs.hangingMeat = createHangingMeat(scene);
  refs.candleSmoke = createCandleSmoke(scene);
  refs.roofSnowSlide = createRoofSnowSlide(scene);
  refs.signFrost = createSignFrost(scene);
  refs.windowMoths = createWindowMoths(scene);
  refs.bannerSnowDust = createBannerSnowDust(scene, refs.bannerPivots);
  refs.corniceDrip = createCorniceDrip(scene);
  refs.hubBell = createHubBell(scene);
  refs.snowpackSettle = createSnowpackSettle(scene);
  refs.torchResin = createTorchResin(scene, refs.torchFlames, refs.torchLights);
  refs.lakeShore = createLakeShore(scene);
  refs.pineConeDrop = createPineConeDrop(scene);
  refs.wagonCreak = createWagonCreak(scene);
  refs.cavernDrip = createCavernDrip(scene);
  refs.sledDogs = createSledDogs(scene);
  refs.shutters = createWatchtowerShutters(scene);
  refs.snowDriftHiss = createSnowDriftHiss(scene);
  refs.snowmeltDrip = createSnowmeltDrip(scene);
  refs.riftSpores = createRiftSpores(scene);
  refs.crevasseBreath = createCrevasseBreath(scene);
  refs.lakeFrostBloom = createLakeFrostBloom(scene);
  refs.flagSnapStates = initFlagSnapStates(refs.bannerPivots);
  refs.forgeBellows = createForgeBellows(scene);
  refs.riftCrystalHum = createRiftCrystalHum(scene);
  refs.snowOwl = createSnowOwl(scene);
  refs.hubCart = createHubCart(scene);
  refs.deepRiftPulse = createDeepRiftPulse(scene);
  refs.pineSnowDump = createPineSnowDump(scene);
  refs.hubWell = createHubWell(scene);
  refs.auroraSnowGlitter = createAuroraSnowGlitter(scene);
  refs.frostmereGate = createFrostmereGate(scene);
  refs.tavernKettle = createTavernKettle(scene);
  refs.glacierIceShelf = createGlacierIceShelf(scene);
  refs.hubChickens = createHubChickens(scene);
  refs.hubBroom = createHubBroom(scene);
  refs.lakeFishHole = createLakeFishHole(scene);
  refs.watchtowerHorn = createWatchtowerHorn(scene);
  refs.hubWashbasin = createHubWashbasin(scene);
  refs.pineWoodpecker = createPineWoodpecker(scene);
  refs.riftIceChime = createRiftIceChime(scene);
  refs.hubLaundry = createHubLaundry(scene);
  refs.glacierIceAxe = createGlacierIceAxe(scene);
  refs.outskirtsSledBell = createOutskirtsSledBell(scene);
  refs.hubSpiceRack = createHubSpiceRack(scene);
  refs.lakeSeal = createLakeSeal(scene);
  refs.riftGlyphPulse = createRiftGlyphPulse(scene);
  refs.hubChoppingBlock = createHubChoppingBlock(scene);
  refs.glacierSnowBridge = createGlacierSnowBridge(scene);
  refs.frostmereRavenCaw = createFrostmereRavenCaw(scene);
  refs.hubGrindstone = createHubGrindstone(scene);
  refs.lakeIceSkate = createLakeIceSkate(scene);
  refs.riftVoidWhisper = createRiftVoidWhisper(scene);
  refs.hubAnvil = createHubAnvil(scene);
  refs.glacierWindChime = createGlacierWindChime(scene);
  refs.outskirtsWolfHowl = createOutskirtsWolfHowl(scene);
  refs.hubBarrel = createHubBarrel(scene);
  refs.lakeSnowman = createLakeSnowman(scene);
  refs.riftCrystalCrack = createRiftCrystalCrack(scene);
  refs.hubDoorKnocker = createHubDoorKnocker(scene);
  refs.glacierFlagSnap = createGlacierFlagSnap(scene);
  refs.outskirtsCampfire = createOutskirtsCampfire(scene);
  refs.hubHangingLantern = createHubHangingLantern(scene);
  refs.lakeIceSaw = createLakeIceSaw(scene);
  refs.riftMothSwarm = createRiftMothSwarm(scene);
  refs.hubWaterTrough = createHubWaterTrough(scene);
  refs.glacierPickaxe = createGlacierPickaxe(scene);
  refs.outskirtsCrowFlap = createOutskirtsCrowFlap(scene);
  refs.hubBootRack = createHubBootRack(scene);
  refs.lakeReedRustle = createLakeReedRustle(scene);
  refs.riftAshFall = createRiftAshFall(scene);
  refs.feelAmbience = createFeelAmbience(scene);
  bindFeelAmbienceAudio(refs.feelAmbience);
  return refs;
}

export function updateWorldAmbience(
  scene: Scene,
  refs: WorldAnimRefs,
  t: number,
  blizzardSurge = false,
  auroraEvent = false,
) {
  const dtMs = refs.lastAmbienceT > 0 ? Math.min(50, t - refs.lastAmbienceT) : 16;
  refs.lastAmbienceT = t;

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

  if (refs.shoulderSnow) {
    updateShoulderSnow(
      refs.shoulderSnow,
      refs.playerX,
      refs.playerY,
      refs.playerZ,
      refs.playerRotY,
      refs.playerMoving,
    );
  }

  if (refs.wildlife) {
    updateWildlife(refs.wildlife, t, refs.playerX, refs.playerZ);
  }

  if (refs.fireMoths) {
    updateFireMoths(refs.fireMoths, t, refs.playerX, refs.playerZ);
  }

  if (refs.icicleDrip) {
    updateIcicleDrip(refs.icicleDrip, t, refs.playerX, refs.playerZ);
  }

  if (refs.campSmoke) {
    updateDistantCampSmoke(refs.campSmoke, t, refs.playerX, refs.playerZ);
  }

  if (refs.ravens) {
    updateRavenPerch(refs.ravens, t, refs.playerX, refs.playerZ);
  }

  if (refs.frostRime) {
    updateFrostRime(refs.frostRime, t);
  }

  if (refs.windowGlow) {
    updateWindowGlow(refs.windowGlow, t, refs.playerX, refs.playerZ);
  }

  if (refs.pineNeedles) {
    const gust = blizzardSurge ? 1.6 : 1;
    updatePineNeedles(refs.pineNeedles, refs.playerX, refs.playerZ, t, gust);
  }

  if (refs.chimneySparks) {
    updateChimneySparks(refs.chimneySparks, t, refs.playerX, refs.playerZ);
  }

  if (refs.fenceFrost) {
    updateFenceFrostLace(refs.fenceFrost, t);
  }

  if (refs.creekSteam) {
    updateCreekSteam(refs.creekSteam, t, refs.playerX, refs.playerZ);
  }

  if (refs.ropeSway) {
    const gust = blizzardSurge ? 1.7 : 1;
    updateRopeSway(refs.ropeSway, t, refs.playerX, refs.playerZ, gust);
  }

  if (refs.puddleFreeze) {
    updatePuddleFreeze(refs.puddleFreeze, t);
  }

  if (refs.hangingMeat) {
    const gust = blizzardSurge ? 1.5 : 1;
    updateHangingMeat(refs.hangingMeat, t, gust);
  }

  if (refs.candleSmoke) {
    updateCandleSmoke(refs.candleSmoke, t, refs.playerX, refs.playerZ);
  }

  if (refs.roofSnowSlide) {
    updateRoofSnowSlide(refs.roofSnowSlide, t, refs.playerX, refs.playerZ, blizzardSurge);
  }

  if (refs.signFrost) {
    updateSignFrost(refs.signFrost, t);
  }

  if (refs.windowMoths) {
    updateWindowMoths(refs.windowMoths, t, refs.playerX, refs.playerZ);
  }

  if (refs.bannerSnowDust) {
    updateBannerSnowDust(refs.bannerSnowDust, refs.playerX, refs.playerZ, blizzardSurge);
  }

  if (refs.corniceDrip) {
    updateCorniceDrip(refs.corniceDrip, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubBell) {
    const nearBell = Math.hypot(refs.playerX + 5, refs.playerZ - 35) < 28;
    const now = performance.now();
    const tolling = nearBell && now >= refs.hubBell.nextTollVisualAt;
    updateHubBell(refs.hubBell, t, tolling);
  }

  if (refs.snowpackSettle) {
    updateSnowpackSettle(refs.snowpackSettle, refs.playerX, refs.playerZ);
  }

  if (refs.torchResin) {
    updateTorchResin(refs.torchResin, refs.playerX, refs.playerZ);
  }

  if (refs.lakeShore) {
    updateLakeShore(refs.lakeShore, refs.playerX, refs.playerZ, t);
  }

  if (refs.pineConeDrop) {
    updatePineConeDrop(refs.pineConeDrop, refs.playerX, refs.playerZ, dtMs);
  }

  if (refs.wagonCreak) {
    updateWagonCreak(refs.wagonCreak, t, refs.playerX, refs.playerZ);
  }

  if (refs.cavernDrip) {
    updateCavernDrip(refs.cavernDrip, refs.playerX, refs.playerZ);
  }

  if (refs.sledDogs) {
    updateSledDogs(refs.sledDogs, t, refs.playerX, refs.playerZ);
  }

  if (refs.shutters) {
    const gust = blizzardSurge ? 1.6 : 1;
    updateWatchtowerShutters(refs.shutters, t, refs.playerX, refs.playerZ, gust);
  }

  if (refs.snowDriftHiss) {
    updateSnowDriftHiss(refs.snowDriftHiss, refs.playerX, refs.playerZ, blizzardSurge);
  }

  if (refs.snowmeltDrip) {
    const nearWarmth =
      Math.hypot(refs.playerX - HUB_CAMPFIRE.x, refs.playerZ - HUB_CAMPFIRE.z) < 14;
    updateSnowmeltDrip(refs.snowmeltDrip, refs.playerX, refs.playerZ, nearWarmth);
  }

  if (refs.riftSpores) {
    updateRiftSpores(refs.riftSpores, refs.playerX, refs.playerZ, t);
  }

  if (refs.crevasseBreath) {
    updateCrevasseBreath(refs.crevasseBreath, refs.playerX, refs.playerZ, t);
  }

  if (refs.forgeBellows) {
    updateForgeBellows(refs.forgeBellows, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftCrystalHum) {
    updateRiftCrystalHum(refs.riftCrystalHum, refs.playerX, refs.playerZ, t);
  }

  if (refs.snowOwl) {
    updateSnowOwl(refs.snowOwl, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubCart) {
    updateHubCart(refs.hubCart, t, refs.playerX, refs.playerZ);
  }

  if (refs.deepRiftPulse) {
    updateDeepRiftPulse(refs.deepRiftPulse, refs.playerX, refs.playerZ, t);
  }

  if (refs.pineSnowDump) {
    updatePineSnowDump(refs.pineSnowDump, refs.playerX, refs.playerZ, blizzardSurge);
  }

  if (refs.hubWell) {
    updateHubWell(refs.hubWell, t, refs.playerX, refs.playerZ);
  }

  if (refs.auroraSnowGlitter) {
    updateAuroraSnowGlitter(
      refs.auroraSnowGlitter,
      refs.playerX,
      refs.playerZ,
      t,
      auroraEvent,
    );
  }

  if (refs.frostmereGate) {
    const gust = 0.9 + (blizzardSurge ? 0.45 : 0) + Math.max(0, Math.sin(t * 0.0009)) * 0.25;
    updateFrostmereGate(refs.frostmereGate, t, refs.playerX, refs.playerZ, gust);
  }

  if (refs.tavernKettle) {
    updateTavernKettle(refs.tavernKettle, t, refs.playerX, refs.playerZ);
  }

  if (refs.glacierIceShelf) {
    updateGlacierIceShelf(refs.glacierIceShelf, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubChickens) {
    updateHubChickens(refs.hubChickens, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubBroom) {
    updateHubBroom(refs.hubBroom, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeFishHole) {
    updateLakeFishHole(refs.lakeFishHole, t, refs.playerX, refs.playerZ);
  }

  if (refs.watchtowerHorn) {
    updateWatchtowerHorn(refs.watchtowerHorn, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubWashbasin) {
    updateHubWashbasin(refs.hubWashbasin, t, refs.playerX, refs.playerZ);
  }

  if (refs.pineWoodpecker) {
    updatePineWoodpecker(refs.pineWoodpecker, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftIceChime) {
    const gust = 0.9 + (blizzardSurge ? 0.4 : 0) + Math.max(0, Math.sin(t * 0.0009)) * 0.3;
    updateRiftIceChime(refs.riftIceChime, t, refs.playerX, refs.playerZ, gust);
  }

  const windGust = 0.9 + (blizzardSurge ? 0.4 : 0) + Math.max(0, Math.sin(t * 0.0009)) * 0.3;

  if (refs.hubLaundry) {
    updateHubLaundry(refs.hubLaundry, t, refs.playerX, refs.playerZ, windGust);
  }

  if (refs.glacierIceAxe) {
    updateGlacierIceAxe(refs.glacierIceAxe, t, refs.playerX, refs.playerZ);
  }

  if (refs.outskirtsSledBell) {
    updateOutskirtsSledBell(refs.outskirtsSledBell, t, refs.playerX, refs.playerZ, windGust);
  }

  if (refs.hubSpiceRack) {
    updateHubSpiceRack(refs.hubSpiceRack, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeSeal) {
    updateLakeSeal(refs.lakeSeal, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftGlyphPulse) {
    updateRiftGlyphPulse(refs.riftGlyphPulse, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubChoppingBlock) {
    updateHubChoppingBlock(refs.hubChoppingBlock, t, refs.playerX, refs.playerZ);
  }

  if (refs.glacierSnowBridge) {
    updateGlacierSnowBridge(refs.glacierSnowBridge, t, refs.playerX, refs.playerZ);
  }

  if (refs.frostmereRavenCaw) {
    updateFrostmereRavenCaw(refs.frostmereRavenCaw, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubGrindstone) {
    updateHubGrindstone(refs.hubGrindstone, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeIceSkate) {
    updateLakeIceSkate(refs.lakeIceSkate, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftVoidWhisper) {
    updateRiftVoidWhisper(refs.riftVoidWhisper, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubAnvil) {
    updateHubAnvil(refs.hubAnvil, t, refs.playerX, refs.playerZ);
  }

  if (refs.glacierWindChime) {
    updateGlacierWindChime(refs.glacierWindChime, t, refs.playerX, refs.playerZ);
  }

  if (refs.outskirtsWolfHowl) {
    updateOutskirtsWolfHowl(refs.outskirtsWolfHowl, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubBarrel) {
    updateHubBarrel(refs.hubBarrel, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeSnowman) {
    updateLakeSnowman(refs.lakeSnowman, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftCrystalCrack) {
    updateRiftCrystalCrack(refs.riftCrystalCrack, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubDoorKnocker) {
    updateHubDoorKnocker(refs.hubDoorKnocker, t, refs.playerX, refs.playerZ);
  }

  if (refs.glacierFlagSnap) {
    updateGlacierFlagSnap(refs.glacierFlagSnap, t, refs.playerX, refs.playerZ);
  }

  if (refs.outskirtsCampfire) {
    updateOutskirtsCampfire(refs.outskirtsCampfire, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubHangingLantern) {
    updateHubHangingLantern(refs.hubHangingLantern, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeIceSaw) {
    updateLakeIceSaw(refs.lakeIceSaw, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftMothSwarm) {
    updateRiftMothSwarm(refs.riftMothSwarm, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubWaterTrough) {
    updateHubWaterTrough(refs.hubWaterTrough, t, refs.playerX, refs.playerZ);
  }

  if (refs.glacierPickaxe) {
    updateGlacierPickaxe(refs.glacierPickaxe, t, refs.playerX, refs.playerZ);
  }

  if (refs.outskirtsCrowFlap) {
    updateOutskirtsCrowFlap(refs.outskirtsCrowFlap, t, refs.playerX, refs.playerZ);
  }

  if (refs.hubBootRack) {
    updateHubBootRack(refs.hubBootRack, t, refs.playerX, refs.playerZ);
  }

  if (refs.lakeReedRustle) {
    updateLakeReedRustle(refs.lakeReedRustle, t, refs.playerX, refs.playerZ);
  }

  if (refs.riftAshFall) {
    updateRiftAshFall(refs.riftAshFall, t, refs.playerX, refs.playerZ);
  }

  if (refs.feelAmbience) {
    updateFeelAmbience(refs.feelAmbience, scene, t, refs.playerX, refs.playerZ);
  }

  // Wet ice shimmer — specular “glint” pulse + aurora color bleed
  if (refs.lakeSheenMat) {
    const pulse = 0.16 + 0.1 * Math.sin(t * 0.0018);
    refs.lakeSheenMat.alpha = pulse;
    const auroraShift = 0.5 + 0.5 * Math.sin(t * 0.00045);
    const ice = Color3.FromHexString("#a8d4f0");
    const aurA = Color3.FromHexString(theme.world.rift);
    const aurB = Color3.FromHexString("#a78bfa");
    const aurora = Color3.Lerp(aurA, aurB, auroraShift);
    refs.lakeSheenMat.emissiveColor = Color3.Lerp(ice, aurora, 0.35 + 0.2 * Math.sin(t * 0.0007))
      .scale(0.08 + 0.07 * Math.sin(t * 0.0024));
  }

  if (refs.lakeFrostBloom) {
    const sheenBoost = refs.lakeSheenMat ? { alpha: refs.lakeSheenMat.alpha } : undefined;
    updateLakeFrostBloom(refs.lakeFrostBloom, refs.playerX, refs.playerZ, sheenBoost);
    if (sheenBoost && refs.lakeSheenMat) {
      refs.lakeSheenMat.alpha = sheenBoost.alpha;
    }
  }

  if (refs.lakeMat) {
    refs.lakeMat.specularPower = 200 + 60 * (0.5 + 0.5 * Math.sin(t * 0.0011));
    // Soft aurora tint in the ice specular response
    const shift = 0.5 + 0.5 * Math.sin(t * 0.0004);
    const cold = Color3.FromHexString("#e8f4ff");
    const aur = Color3.Lerp(Color3.FromHexString("#b8e8f8"), Color3.FromHexString("#c8b8f0"), shift);
    refs.lakeMat.specularColor = Color3.Lerp(cold, aur, 0.4);
    refs.lakeMat.emissiveColor = aur.scale(0.04 + 0.03 * Math.sin(t * 0.00055));
  }

  for (const p of refs.parallaxPeaks) {
    p.mesh.position.x = p.baseX + refs.playerX * p.factor;
    p.mesh.position.z = p.baseZ + refs.playerZ * p.factor;
  }

  refs.auroraMeshes.forEach((mesh, i) => {
    const mat = mesh.material as StandardMaterial;
    if (!mat) return;
    const meta = mesh.metadata as {
      baseX: number; baseY: number; baseZ: number;
      baseRotX?: number; baseRotY: number; tint: string;
    } | undefined;
    const baseY = meta?.baseY ?? 48 + i * 6;
    const baseX = meta?.baseX ?? mesh.position.x;
    const baseZ = meta?.baseZ ?? mesh.position.z;
    const baseRotX = meta?.baseRotX ?? mesh.rotation.x;
    const baseRotY = meta?.baseRotY ?? 0;
    const tint = meta?.tint ?? theme.world.rift;

    // Curtain sway — deep folds: lateral drift, yaw/roll, width pulse, cyan↔violet
    const sway = Math.sin(t * 0.00055 + i * 1.1);
    const fold = Math.sin(t * 0.0009 + i * 2.3);
    const yaw = Math.sin(t * 0.0004 + i * 0.7) * 0.22;
    const roll = Math.sin(t * 0.00065 + i * 1.4) * 0.08;
    const pitch = Math.sin(t * 0.0005 + i * 0.9) * 0.05;
    mesh.position.x = baseX + sway * (8 + i * 2.5) + fold * 2.2;
    mesh.position.y = baseY + Math.sin(t * 0.0005 + i) * 2.8 + fold * 1.1;
    mesh.position.z = baseZ + Math.cos(t * 0.00035 + i) * 4;
    mesh.rotation.x = baseRotX + pitch;
    mesh.rotation.y = baseRotY + yaw;
    mesh.rotation.z = roll;
    mesh.scaling.x = 1 + Math.sin(t * 0.0007 + i * 0.9) * 0.12 + fold * 0.04;
    mesh.scaling.y = 1 + Math.cos(t * 0.0006 + i) * 0.08;

    const pulse = 0.2 + i * 0.06 + Math.sin(t * 0.0008 + i * 1.2) * 0.12 + fold * 0.04;
    mat.alpha = Math.max(0.1, Math.min(0.48, pulse));
    const shift = 0.5 + 0.5 * Math.sin(t * 0.00045 + i * 2.1);
    const a = Color3.FromHexString(tint);
    const b = Color3.FromHexString(i === 1 ? "#a78bfa" : "#4dd0e1");
    const c = Color3.FromHexString(i === 2 ? "#c4b5fd" : "#67e8f9");
    mat.emissiveColor = Color3.Lerp(Color3.Lerp(a, b, shift), c, 0.15 + fold * 0.1)
      .scale(0.2 + i * 0.05 + Math.abs(fold) * 0.04);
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
    // Shared phase drives flame mesh + point light together
    const flicker =
      0.82
      + Math.sin(t * 0.008 + i * 1.7) * 0.12
      + Math.sin(t * 0.021 + i * 3.1) * 0.06
      + Math.sin(t * 0.047 + i) * 0.04;
    mat.emissiveColor = Color3.FromHexString("#ff9944").scale(flicker);
    flame.scaling.setAll(0.88 + flicker * 0.18);
    const light = refs.torchLights[i];
    if (light) {
      light.intensity = 0.75 + flicker * 0.55;
      light.diffuse = Color3.FromHexString(flicker > 1.0 ? "#ffc080" : "#ffb070");
    }
  });

  refs.lanternPivots.forEach((pivot, i) => {
    // Watchtower lamp sway — deeper pendulum + gust kicks in blizzard
    const gust = blizzardSurge ? 1.85 : 1;
    const sway =
      Math.sin(t * 0.0022 + i * 1.9) * 0.18 * gust
      + Math.sin(t * 0.0055 + i * 3.1) * 0.05 * gust;
    const swayZ =
      Math.cos(t * 0.0017 + i * 1.3) * 0.11 * gust
      + Math.sin(t * 0.004 + i * 2.4) * 0.04 * gust;
    // Occasional wind catch — sharp kick then settle
    const catchWind = Math.sin(t * 0.00055 + i * 0.8) > 0.93 ? 0.07 * gust : 0;
    pivot.rotation.z = sway + catchWind;
    pivot.rotation.x = swayZ;
    pivot.rotation.y = Math.sin(t * 0.0011 + i) * 0.04 * gust;
    const lamp = refs.lanternLights[i];
    if (lamp) {
      const flicker =
        0.65
        + Math.sin(t * 0.006 + i * 2.2) * 0.1
        + Math.sin(t * 0.019 + i * 1.4) * 0.06
        + Math.abs(sway) * 0.15;
      lamp.intensity = flicker * (blizzardSurge ? 0.85 : 1);
      lamp.diffuse = Color3.FromHexString(flicker > 0.85 ? "#ffc878" : "#ffb060");
    }
  });

  // Hub flags — frozen sway + sharp cloth snap gusts
  if (refs.flagSnapStates.length > 0) {
    updateFlagSnapGust(
      refs.bannerPivots,
      refs.flagSnapStates,
      t,
      refs.playerX,
      refs.playerZ,
      blizzardSurge,
    );
  } else {
    refs.bannerPivots.forEach((pivot, i) => {
      const base = Math.sin(t * 0.0009 + i * 2.1) * 0.055;
      const catchIce = Math.sin(t * 0.00035 + i) > 0.92 ? 0.025 : 0;
      const gust = Math.sin(t * 0.0018 + i * 0.7) * 0.02;
      pivot.rotation.z = base + catchIce + gust;
      pivot.rotation.x = Math.cos(t * 0.0007 + i) * 0.03;
    });
  }
}
