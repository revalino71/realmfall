import {
  Scene, MeshBuilder, StandardMaterial, Color3, Vector3, TransformNode,
} from "@babylonjs/core";
import {
  ICE_SHARD_SPAWNS, TREASURE_CHEST, HUB_CAMPFIRE, FROST_OIL_FORGE, RUNE_ALTAR, WAR_BANNER, SOUL_EMBER, GLACIER_CRYSTAL, FROZEN_SHRINE, WATCHTOWER_SANCTUM, RIFT_BEACON, AURORA_CAIRN, GLACIER_ANVIL, RIFT_OBELISK, SHATTER_MONOLITH, VEIL_FONT, TYRANT_BRAZIER, PERMAFROST_SIGIL, RIME_CROWN, AURORA_PRISM, REGISTRY_PICKUPS,
} from "@realmfall/shared";
import { createHeatHaze } from "./heatHaze.js";
import { createEmberDrift } from "./emberDrift.js";

export interface WorldPickupRefs {
  shards: Map<string, TransformNode>;
  chest: TransformNode | null;
  campfire: TransformNode | null;
  oilForge: TransformNode | null;
  runeAltar: TransformNode | null;
  warBanner: TransformNode | null;
  soulEmber: TransformNode | null;
  glacierCrystal: TransformNode | null;
  frozenShrine: TransformNode | null;
  watchtowerSanctum: TransformNode | null;
  riftBeacon: TransformNode | null;
  auroraCairn: TransformNode | null;
  glacierAnvil: TransformNode | null;
  riftObelisk: TransformNode | null;
  shatterMonolith: TransformNode | null;
  veilFont: TransformNode | null;
  tyrantBrazier: TransformNode | null;
  permafrostSigil: TransformNode | null;
  rimeCrown: TransformNode | null;
  auroraPrism: TransformNode | null;
  registryPickups: Map<string, TransformNode>;
}

export function spawnWorldPickups(scene: Scene): WorldPickupRefs {
  const shards = new Map<string, TransformNode>();
  for (const sp of ICE_SHARD_SPAWNS) {
    const root = new TransformNode(`shard_${sp.id}`, scene);
    root.position = new Vector3(sp.x, 0.4, sp.z);
    const crystal = MeshBuilder.CreatePolyhedron(`shardMesh_${sp.id}`, { type: 1, size: 0.35 }, scene);
    crystal.parent = root;
    const mat = new StandardMaterial(`shardMat_${sp.id}`, scene);
    mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.85);
    mat.diffuseColor = Color3.FromHexString("#a8e8ff");
    mat.alpha = 0.9;
    crystal.material = mat;
    root.metadata = { pickupKind: "shard", shardId: sp.id };
    shards.set(sp.id, root);
  }

  const chestRoot = new TransformNode("treasureChest", scene);
  chestRoot.position = new Vector3(TREASURE_CHEST.x, 0, TREASURE_CHEST.z);
  const chest = MeshBuilder.CreateBox("chestBox", { width: 1.1, height: 0.7, depth: 0.8 }, scene);
  chest.position.y = 0.35;
  chest.parent = chestRoot;
  const chestMat = new StandardMaterial("chestMat", scene);
  chestMat.diffuseColor = Color3.FromHexString("#8b6914");
  chestMat.emissiveColor = Color3.FromHexString("#fbbf24").scale(0.25);
  chest.material = chestMat;
  const lid = MeshBuilder.CreateBox("chestLid", { width: 1.15, height: 0.2, depth: 0.85 }, scene);
  lid.position.y = 0.75;
  lid.parent = chestRoot;
  lid.material = chestMat;
  chestRoot.metadata = { pickupKind: "treasure" };

  const fireRoot = new TransformNode("hubCampfire", scene);
  fireRoot.position = new Vector3(HUB_CAMPFIRE.x, 0, HUB_CAMPFIRE.z);
  const logs = MeshBuilder.CreateCylinder("fireLogs", { height: 0.25, diameter: 1.2, tessellation: 8 }, scene);
  logs.rotation.x = Math.PI / 2;
  logs.position.y = 0.12;
  logs.parent = fireRoot;
  const logMat = new StandardMaterial("logMat", scene);
  logMat.diffuseColor = Color3.FromHexString("#4a3020");
  logs.material = logMat;
  const flame = MeshBuilder.CreateSphere("fireFlame", { diameter: 0.55, segments: 8 }, scene);
  flame.position.y = 0.45;
  flame.parent = fireRoot;
  const flameMat = new StandardMaterial("flameMat", scene);
  flameMat.emissiveColor = Color3.FromHexString("#ff9944");
  flameMat.disableLighting = true;
  flame.material = flameMat;
  const heatHaze = createHeatHaze(
    scene,
    "campfireHeatHaze",
    new Vector3(HUB_CAMPFIRE.x, 0.7, HUB_CAMPFIRE.z),
    { intensity: 1.15, range: 0.4 },
  );
  createEmberDrift(
    scene,
    "campfireEmberDrift",
    new Vector3(HUB_CAMPFIRE.x, 0.75, HUB_CAMPFIRE.z),
    { rate: 16, wind: new Vector3(-1.1, 0.2, 0.8) },
  );
  fireRoot.metadata = { pickupKind: "campfire", flameMesh: flame, flameMat, heatHaze };

  const forgeRoot = new TransformNode("frostOilForge", scene);
  forgeRoot.position = new Vector3(FROST_OIL_FORGE.x, 0, FROST_OIL_FORGE.z);
  const anvil = MeshBuilder.CreateBox("forgeAnvil", { width: 1.0, height: 0.35, depth: 0.7 }, scene);
  anvil.position.y = 0.18;
  anvil.parent = forgeRoot;
  const anvilMat = new StandardMaterial("anvilMat", scene);
  anvilMat.diffuseColor = Color3.FromHexString("#3a4555");
  anvilMat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.15);
  anvil.material = anvilMat;
  const basin = MeshBuilder.CreateCylinder("oilBasin", { height: 0.2, diameter: 0.55, tessellation: 12 }, scene);
  basin.position.y = 0.55;
  basin.parent = forgeRoot;
  const basinMat = new StandardMaterial("basinMat", scene);
  basinMat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.55);
  basinMat.diffuseColor = Color3.FromHexString("#a8e8ff");
  basin.material = basinMat;
  const forgeHaze = createHeatHaze(
    scene,
    "forgeHeatHaze",
    new Vector3(FROST_OIL_FORGE.x, 0.85, FROST_OIL_FORGE.z),
    { intensity: 0.95, range: 0.38, tint: "frost" },
  );
  forgeRoot.metadata = { pickupKind: "oil", basinMesh: basin, basinMat, heatHaze: forgeHaze };

  const runeRoot = new TransformNode("runeAltar", scene);
  runeRoot.position = new Vector3(RUNE_ALTAR.x, 0, RUNE_ALTAR.z);
  const pedestal = MeshBuilder.CreateCylinder("runePedestal", { height: 0.9, diameter: 1.1, tessellation: 8 }, scene);
  pedestal.position.y = 0.45;
  pedestal.parent = runeRoot;
  const runeMat = new StandardMaterial("runeMat", scene);
  runeMat.emissiveColor = Color3.FromHexString("#a78bfa").scale(0.65);
  pedestal.material = runeMat;
  const runeOrb = MeshBuilder.CreatePolyhedron("runeOrb", { type: 1, size: 0.3 }, scene);
  runeOrb.position.y = 1.05;
  runeOrb.parent = runeRoot;
  runeOrb.material = runeMat;
  runeRoot.metadata = { pickupKind: "rune", orbMesh: runeOrb, orbMat: runeMat };

  const bannerRoot = new TransformNode("warBanner", scene);
  bannerRoot.position = new Vector3(WAR_BANNER.x, 0, WAR_BANNER.z);
  const pole = MeshBuilder.CreateCylinder("bannerPole", { height: 3.2, diameter: 0.12, tessellation: 6 }, scene);
  pole.position.y = 1.6;
  pole.parent = bannerRoot;
  const poleMat = new StandardMaterial("poleMat", scene);
  poleMat.diffuseColor = Color3.FromHexString("#4a3020");
  pole.material = poleMat;
  const flag = MeshBuilder.CreateBox("bannerFlag", { width: 1.2, height: 0.8, depth: 0.05 }, scene);
  flag.position.set(0.6, 2.4, 0);
  flag.parent = bannerRoot;
  const flagMat = new StandardMaterial("flagMat", scene);
  flagMat.emissiveColor = Color3.FromHexString("#fbbf24").scale(0.35);
  flagMat.diffuseColor = Color3.FromHexString("#8b6914");
  flag.material = flagMat;
  bannerRoot.metadata = { pickupKind: "banner", flagMesh: flag, flagMat };

  const emberRoot = new TransformNode("soulEmber", scene);
  emberRoot.position = new Vector3(SOUL_EMBER.x, 0, SOUL_EMBER.z);
  const emberBase = MeshBuilder.CreateCylinder("emberBase", { height: 0.15, diameter: 0.9, tessellation: 8 }, scene);
  emberBase.position.y = 0.08;
  emberBase.parent = emberRoot;
  const emberMat = new StandardMaterial("emberMat", scene);
  emberMat.emissiveColor = Color3.FromHexString("#ff8844").scale(0.85);
  emberMat.diffuseColor = Color3.FromHexString("#ffaa66");
  emberBase.material = emberMat;
  const emberFlame = MeshBuilder.CreateSphere("emberFlame", { diameter: 0.45, segments: 8 }, scene);
  emberFlame.position.y = 0.45;
  emberFlame.parent = emberRoot;
  emberFlame.material = emberMat;
  emberRoot.metadata = { pickupKind: "ember", flameMesh: emberFlame, flameMat: emberMat };

  const crystalRoot = new TransformNode("glacierCrystal", scene);
  crystalRoot.position = new Vector3(GLACIER_CRYSTAL.x, 0, GLACIER_CRYSTAL.z);
  const crystalBase = MeshBuilder.CreateCylinder("crystalBase", { height: 0.2, diameter: 1.1, tessellation: 6 }, scene);
  crystalBase.position.y = 0.5;
  crystalBase.parent = crystalRoot;
  const crystalMat = new StandardMaterial("crystalMat", scene);
  crystalMat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.75);
  crystalMat.diffuseColor = Color3.FromHexString("#b8e8ff");
  crystalBase.material = crystalMat;
  const crystalSpire = MeshBuilder.CreatePolyhedron("crystalSpire", { type: 1, size: 0.55 }, scene);
  crystalSpire.position.y = 1.1;
  crystalSpire.parent = crystalRoot;
  crystalSpire.material = crystalMat;
  crystalRoot.metadata = { pickupKind: "crystal", spireMesh: crystalSpire, crystalMat };

  const shrineRoot = new TransformNode("frozenShrine", scene);
  shrineRoot.position = new Vector3(FROZEN_SHRINE.x, 0, FROZEN_SHRINE.z);
  const shrineBase = MeshBuilder.CreateCylinder("shrineBase", { height: 0.25, diameter: 1.4, tessellation: 8 }, scene);
  shrineBase.position.y = 0.12;
  shrineBase.parent = shrineRoot;
  const shrineMat = new StandardMaterial("shrineMat", scene);
  shrineMat.emissiveColor = Color3.FromHexString("#b8e8ff").scale(0.45);
  shrineMat.diffuseColor = Color3.FromHexString("#d8f0ff");
  shrineBase.material = shrineMat;
  const shrineObelisk = MeshBuilder.CreateBox("shrineObelisk", { width: 0.5, height: 1.8, depth: 0.5 }, scene);
  shrineObelisk.position.y = 1.0;
  shrineObelisk.parent = shrineRoot;
  shrineObelisk.material = shrineMat;
  shrineRoot.metadata = { pickupKind: "shrine", obeliskMesh: shrineObelisk, shrineMat };

  const sanctumRoot = new TransformNode("watchtowerSanctum", scene);
  sanctumRoot.position = new Vector3(WATCHTOWER_SANCTUM.x, 0, WATCHTOWER_SANCTUM.z);
  const sanctumBase = MeshBuilder.CreateCylinder("sanctumBase", { height: 0.3, diameter: 1.6, tessellation: 8 }, scene);
  sanctumBase.position.y = 0.15;
  sanctumBase.parent = sanctumRoot;
  const sanctumMat = new StandardMaterial("sanctumMat", scene);
  sanctumMat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.4);
  sanctumMat.diffuseColor = Color3.FromHexString("#c8e8ff");
  sanctumBase.material = sanctumMat;
  const sanctumPillar = MeshBuilder.CreateCylinder("sanctumPillar", { height: 2.2, diameter: 0.45, tessellation: 8 }, scene);
  sanctumPillar.position.y = 1.25;
  sanctumPillar.parent = sanctumRoot;
  sanctumPillar.material = sanctumMat;
  const sanctumOrb = MeshBuilder.CreateSphere("sanctumOrb", { diameter: 0.55, segments: 10 }, scene);
  sanctumOrb.position.y = 2.55;
  sanctumOrb.parent = sanctumRoot;
  sanctumOrb.material = sanctumMat;
  sanctumRoot.metadata = { pickupKind: "sanctum", orbMesh: sanctumOrb, sanctumMat };

  const beaconRoot = new TransformNode("riftBeacon", scene);
  beaconRoot.position = new Vector3(RIFT_BEACON.x, 0, RIFT_BEACON.z);
  const beaconBase = MeshBuilder.CreateCylinder("beaconBase", { height: 0.2, diameter: 1.8, tessellation: 8 }, scene);
  beaconBase.position.y = 0.1;
  beaconBase.parent = beaconRoot;
  const beaconMat = new StandardMaterial("beaconMat", scene);
  beaconMat.emissiveColor = Color3.FromHexString("#4dd0e1").scale(0.55);
  beaconMat.diffuseColor = Color3.FromHexString("#88e8ff");
  beaconBase.material = beaconMat;
  const beaconPillar = MeshBuilder.CreateCylinder("beaconPillar", { height: 2.6, diameter: 0.35, tessellation: 8 }, scene);
  beaconPillar.position.y = 1.4;
  beaconPillar.parent = beaconRoot;
  beaconPillar.material = beaconMat;
  const beaconFlame = MeshBuilder.CreatePolyhedron("beaconFlame", { type: 1, size: 0.45 }, scene);
  beaconFlame.position.y = 2.85;
  beaconFlame.parent = beaconRoot;
  beaconFlame.material = beaconMat;
  beaconRoot.metadata = { pickupKind: "beacon", flameMesh: beaconFlame, beaconMat };

  const cairnRoot = new TransformNode("auroraCairn", scene);
  cairnRoot.position = new Vector3(AURORA_CAIRN.x, 0, AURORA_CAIRN.z);
  const cairnBase = MeshBuilder.CreateCylinder("cairnBase", { height: 0.35, diameter: 1.4, tessellation: 6 }, scene);
  cairnBase.position.y = 0.18;
  cairnBase.parent = cairnRoot;
  const cairnMat = new StandardMaterial("cairnMat", scene);
  cairnMat.emissiveColor = Color3.FromHexString("#c8a8ff").scale(0.5);
  cairnMat.diffuseColor = Color3.FromHexString("#e8d8ff");
  cairnBase.material = cairnMat;
  const cairnStone = MeshBuilder.CreateCylinder("cairnStone", { height: 1.1, diameter: 0.9, tessellation: 6 }, scene);
  cairnStone.position.y = 0.85;
  cairnStone.parent = cairnRoot;
  cairnStone.material = cairnMat;
  const cairnGlow = MeshBuilder.CreateSphere("cairnGlow", { diameter: 0.35, segments: 8 }, scene);
  cairnGlow.position.y = 1.55;
  cairnGlow.parent = cairnRoot;
  cairnGlow.material = cairnMat;
  cairnRoot.metadata = { pickupKind: "cairn", glowMesh: cairnGlow, cairnMat };

  const anvilRoot = new TransformNode("glacierAnvil", scene);
  anvilRoot.position = new Vector3(GLACIER_ANVIL.x, 0, GLACIER_ANVIL.z);
  const anvilBase = MeshBuilder.CreateBox("anvilBase", { width: 1.4, height: 0.35, depth: 0.9 }, scene);
  anvilBase.position.y = 0.18;
  anvilBase.parent = anvilRoot;
  const glacierAnvilMat = new StandardMaterial("glacierAnvilMat", scene);
  glacierAnvilMat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.35);
  glacierAnvilMat.diffuseColor = Color3.FromHexString("#6a8a9a");
  anvilBase.material = glacierAnvilMat;
  const anvilTop = MeshBuilder.CreateBox("anvilTop", { width: 0.9, height: 0.25, depth: 0.55 }, scene);
  anvilTop.position.y = 0.45;
  anvilTop.parent = anvilRoot;
  anvilTop.material = glacierAnvilMat;
  const anvilSpark = MeshBuilder.CreateSphere("anvilSpark", { diameter: 0.2, segments: 6 }, scene);
  anvilSpark.position.y = 0.62;
  anvilSpark.parent = anvilRoot;
  anvilSpark.material = glacierAnvilMat;
  anvilRoot.metadata = { pickupKind: "anvil", sparkMesh: anvilSpark, anvilMat: glacierAnvilMat };

  const obeliskRoot = new TransformNode("riftObelisk", scene);
  obeliskRoot.position = new Vector3(RIFT_OBELISK.x, 0, RIFT_OBELISK.z);
  const obeliskBase = MeshBuilder.CreateBox("riftObeliskBase", { width: 1.2, height: 0.25, depth: 1.2 }, scene);
  obeliskBase.position.y = 0.13;
  obeliskBase.parent = obeliskRoot;
  const riftObeliskMat = new StandardMaterial("riftObeliskMat", scene);
  riftObeliskMat.emissiveColor = Color3.FromHexString("#8866cc").scale(0.45);
  riftObeliskMat.diffuseColor = Color3.FromHexString("#3a2858");
  obeliskBase.material = riftObeliskMat;
  const obeliskPillar = MeshBuilder.CreateBox("riftObeliskPillar", { width: 0.55, height: 2.4, depth: 0.55 }, scene);
  obeliskPillar.position.y = 1.35;
  obeliskPillar.parent = obeliskRoot;
  obeliskPillar.material = riftObeliskMat;
  const obeliskRune = MeshBuilder.CreateTorus("riftObeliskRune", { diameter: 0.7, thickness: 0.08, tessellation: 10 }, scene);
  obeliskRune.position.y = 2.1;
  obeliskRune.rotation.x = Math.PI / 2;
  obeliskRune.parent = obeliskRoot;
  obeliskRune.material = riftObeliskMat;
  obeliskRoot.metadata = { pickupKind: "obelisk", runeMesh: obeliskRune, riftObeliskMat };

  const monolithRoot = new TransformNode("shatterMonolith", scene);
  monolithRoot.position = new Vector3(SHATTER_MONOLITH.x, 0, SHATTER_MONOLITH.z);
  const monolithBase = MeshBuilder.CreateBox("monolithBase", { width: 1.4, height: 0.3, depth: 1.4 }, scene);
  monolithBase.position.y = 0.15;
  monolithBase.parent = monolithRoot;
  const shatterMonolithMat = new StandardMaterial("shatterMonolithMat", scene);
  shatterMonolithMat.emissiveColor = Color3.FromHexString("#c8e8ff").scale(0.4);
  shatterMonolithMat.diffuseColor = Color3.FromHexString("#7a9ab8");
  monolithBase.material = shatterMonolithMat;
  const monolithPillar = MeshBuilder.CreateBox("monolithPillar", { width: 0.7, height: 2.6, depth: 0.7 }, scene);
  monolithPillar.position.y = 1.45;
  monolithPillar.parent = monolithRoot;
  monolithPillar.material = shatterMonolithMat;
  const monolithShard = MeshBuilder.CreatePolyhedron("monolithShard", { type: 1, size: 0.35 }, scene);
  monolithShard.position.y = 2.95;
  monolithShard.parent = monolithRoot;
  monolithShard.material = shatterMonolithMat;
  monolithRoot.metadata = { pickupKind: "monolith", shardMesh: monolithShard, shatterMonolithMat };

  const fontRoot = new TransformNode("veilFont", scene);
  fontRoot.position = new Vector3(VEIL_FONT.x, 0, VEIL_FONT.z);
  const fontBasin = MeshBuilder.CreateCylinder("fontBasin", { height: 0.4, diameter: 1.5, tessellation: 10 }, scene);
  fontBasin.position.y = 0.2;
  fontBasin.parent = fontRoot;
  const veilFontMat = new StandardMaterial("veilFontMat", scene);
  veilFontMat.emissiveColor = Color3.FromHexString("#e0f0ff").scale(0.45);
  veilFontMat.diffuseColor = Color3.FromHexString("#b8d8f0");
  fontBasin.material = veilFontMat;
  const fontWater = MeshBuilder.CreateCylinder("fontWater", { height: 0.15, diameter: 1.0, tessellation: 10 }, scene);
  fontWater.position.y = 0.42;
  fontWater.parent = fontRoot;
  fontWater.material = veilFontMat;
  const fontGlow = MeshBuilder.CreateSphere("fontGlow", { diameter: 0.3, segments: 8 }, scene);
  fontGlow.position.y = 0.55;
  fontGlow.parent = fontRoot;
  fontGlow.material = veilFontMat;
  fontRoot.metadata = { pickupKind: "font", glowMesh: fontGlow, veilFontMat };

  const brazierRoot = new TransformNode("tyrantBrazier", scene);
  brazierRoot.position = new Vector3(TYRANT_BRAZIER.x, 0, TYRANT_BRAZIER.z);
  const brazierBase = MeshBuilder.CreateCylinder("brazierBase", { height: 0.35, diameter: 1.4, tessellation: 10 }, scene);
  brazierBase.position.y = 0.18;
  brazierBase.parent = brazierRoot;
  const tyrantBrazierMat = new StandardMaterial("tyrantBrazierMat", scene);
  tyrantBrazierMat.emissiveColor = Color3.FromHexString("#f0f8ff").scale(0.5);
  tyrantBrazierMat.diffuseColor = Color3.FromHexString("#8ab8d8");
  brazierBase.material = tyrantBrazierMat;
  const brazierBowl = MeshBuilder.CreateCylinder("brazierBowl", { height: 0.25, diameter: 1.0, tessellation: 10 }, scene);
  brazierBowl.position.y = 0.45;
  brazierBowl.parent = brazierRoot;
  brazierBowl.material = tyrantBrazierMat;
  const brazierFlame = MeshBuilder.CreateCylinder("brazierFlame", { height: 0.7, diameterTop: 0.15, diameterBottom: 0.45, tessellation: 8 }, scene);
  brazierFlame.position.y = 0.85;
  brazierFlame.parent = brazierRoot;
  brazierFlame.material = tyrantBrazierMat;
  brazierRoot.metadata = { pickupKind: "brazier", flameMesh: brazierFlame, tyrantBrazierMat };

  const sigilRoot = new TransformNode("permafrostSigil", scene);
  sigilRoot.position = new Vector3(PERMAFROST_SIGIL.x, 0, PERMAFROST_SIGIL.z);
  const sigilBase = MeshBuilder.CreateCylinder("sigilBase", { height: 0.2, diameter: 1.6, tessellation: 12 }, scene);
  sigilBase.position.y = 0.1;
  sigilBase.parent = sigilRoot;
  const permafrostSigilMat = new StandardMaterial("permafrostSigilMat", scene);
  permafrostSigilMat.emissiveColor = Color3.FromHexString("#e8f4ff").scale(0.5);
  permafrostSigilMat.diffuseColor = Color3.FromHexString("#9ab8d8");
  sigilBase.material = permafrostSigilMat;
  const sigilDisc = MeshBuilder.CreateDisc("sigilDisc", { radius: 0.55, tessellation: 14 }, scene);
  sigilDisc.position.y = 0.24;
  sigilDisc.rotation.x = Math.PI / 2;
  sigilDisc.parent = sigilRoot;
  sigilDisc.material = permafrostSigilMat;
  const sigilGlow = MeshBuilder.CreateTorus("sigilGlow", { diameter: 0.9, thickness: 0.06, tessellation: 12 }, scene);
  sigilGlow.position.y = 0.35;
  sigilGlow.rotation.x = Math.PI / 2;
  sigilGlow.parent = sigilRoot;
  sigilGlow.material = permafrostSigilMat;
  sigilRoot.metadata = { pickupKind: "sigil", glowMesh: sigilGlow, permafrostSigilMat };

  const crownRoot = new TransformNode("rimeCrown", scene);
  crownRoot.position = new Vector3(RIME_CROWN.x, 0, RIME_CROWN.z);
  const crownBase = MeshBuilder.CreateCylinder("crownBase", { height: 0.25, diameter: 1.3, tessellation: 10 }, scene);
  crownBase.position.y = 0.12;
  crownBase.parent = crownRoot;
  const rimeCrownMat = new StandardMaterial("rimeCrownMat", scene);
  rimeCrownMat.emissiveColor = Color3.FromHexString("#f4fcff").scale(0.55);
  rimeCrownMat.diffuseColor = Color3.FromHexString("#b8d8f0");
  crownBase.material = rimeCrownMat;
  const crownJewel = MeshBuilder.CreateSphere("crownJewel", { diameter: 0.35, segments: 8 }, scene);
  crownJewel.position.y = 0.45;
  crownJewel.parent = crownRoot;
  crownJewel.material = rimeCrownMat;
  const crownHalo = MeshBuilder.CreateTorus("crownHalo", { diameter: 0.85, thickness: 0.05, tessellation: 12 }, scene);
  crownHalo.position.y = 0.38;
  crownHalo.rotation.x = Math.PI / 2;
  crownHalo.parent = crownRoot;
  crownHalo.material = rimeCrownMat;
  crownRoot.metadata = { pickupKind: "crown", haloMesh: crownHalo, rimeCrownMat };

  const prismRoot = new TransformNode("auroraPrism", scene);
  prismRoot.position = new Vector3(AURORA_PRISM.x, 0, AURORA_PRISM.z);
  const prismBase = MeshBuilder.CreateCylinder("prismBase", { height: 0.2, diameter: 1.4, tessellation: 6 }, scene);
  prismBase.position.y = 0.1;
  prismBase.parent = prismRoot;
  const auroraPrismMat = new StandardMaterial("auroraPrismMat", scene);
  auroraPrismMat.emissiveColor = Color3.FromHexString("#e8d8ff").scale(0.6);
  auroraPrismMat.diffuseColor = Color3.FromHexString("#c8a8ff");
  prismBase.material = auroraPrismMat;
  const prismCrystal = MeshBuilder.CreateBox("prismCrystal", { width: 0.5, height: 0.9, depth: 0.5 }, scene);
  prismCrystal.position.y = 0.55;
  prismCrystal.rotation.y = Math.PI / 4;
  prismCrystal.parent = prismRoot;
  prismCrystal.material = auroraPrismMat;
  const prismGlow = MeshBuilder.CreateTorus("prismGlow", { diameter: 0.95, thickness: 0.05, tessellation: 12 }, scene);
  prismGlow.position.y = 0.45;
  prismGlow.rotation.x = Math.PI / 2;
  prismGlow.parent = prismRoot;
  prismGlow.material = auroraPrismMat;
  prismRoot.metadata = { pickupKind: "prism", glowMesh: prismGlow, auroraPrismMat };

  const registryPickups = new Map<string, TransformNode>();
  for (const p of REGISTRY_PICKUPS) {
    const root = new TransformNode(`registry_${p.kind}`, scene);
    root.position = new Vector3(p.x, 0, p.z);
    const base = MeshBuilder.CreateCylinder(`regBase_${p.kind}`, { height: 0.25, diameter: 1.2, tessellation: 6 }, scene);
    base.position.y = 0.12;
    base.parent = root;
    const regMat = new StandardMaterial(`regMat_${p.kind}`, scene);
    regMat.emissiveColor = Color3.FromHexString("#a8e8ff").scale(0.55);
    regMat.diffuseColor = Color3.FromHexString("#d8f4ff");
    base.material = regMat;
    const spire = MeshBuilder.CreateBox(`regSpire_${p.kind}`, { width: 0.45, height: 0.85, depth: 0.45 }, scene);
    spire.position.y = 0.55;
    spire.rotation.y = Math.PI / 4;
    spire.parent = root;
    spire.material = regMat;
    root.metadata = { pickupKind: p.kind, glowMesh: spire, regMat };
    registryPickups.set(p.kind, root);
  }

  return { shards, chest: chestRoot, campfire: fireRoot, oilForge: forgeRoot, runeAltar: runeRoot, warBanner: bannerRoot, soulEmber: emberRoot, glacierCrystal: crystalRoot, frozenShrine: shrineRoot, watchtowerSanctum: sanctumRoot, riftBeacon: beaconRoot, auroraCairn: cairnRoot, glacierAnvil: anvilRoot, riftObelisk: obeliskRoot, shatterMonolith: monolithRoot, veilFont: fontRoot, tyrantBrazier: brazierRoot, permafrostSigil: sigilRoot, rimeCrown: crownRoot, auroraPrism: prismRoot, registryPickups };
}

export function tickWorldPickups(refs: WorldPickupRefs, t: number) {
  refs.shards.forEach((root) => {
    if (!root.isEnabled()) return;
    root.rotation.y = t * 0.0012;
    root.position.y = 0.4 + Math.sin(t * 0.003 + root.position.x) * 0.06;
  });
  if (refs.campfire?.metadata?.flameMesh && refs.campfire.metadata?.flameMat) {
    const flame = refs.campfire.metadata.flameMesh as import("@babylonjs/core").Mesh;
    const mat = refs.campfire.metadata.flameMat as StandardMaterial;
    const flicker =
      0.82
      + Math.sin(t * 0.01) * 0.12
      + Math.sin(t * 0.023) * 0.06
      + Math.sin(t * 0.051) * 0.04;
    mat.emissiveColor = Color3.FromHexString("#ff9944").scale(flicker);
    flame.scaling.setAll(0.88 + flicker * 0.16);
    const brazierLight = flame.getScene().getLightByName("brazierLight") as import("@babylonjs/core").PointLight | null;
    if (brazierLight) {
      brazierLight.intensity = 1.0 + flicker * 0.55;
      brazierLight.diffuse = Color3.FromHexString(flicker > 1.0 ? "#ffc080" : "#ffb060");
    }
  }
  if (refs.oilForge?.metadata?.basinMesh && refs.oilForge.metadata?.basinMat) {
    const basin = refs.oilForge.metadata.basinMesh as import("@babylonjs/core").Mesh;
    const mat = refs.oilForge.metadata.basinMat as StandardMaterial;
    const pulse = 0.45 + Math.sin(t * 0.008) * 0.2;
    mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(pulse);
    basin.scaling.y = 0.9 + Math.sin(t * 0.01) * 0.08;
  }
  if (refs.runeAltar?.metadata?.orbMesh && refs.runeAltar.metadata?.orbMat) {
    const orb = refs.runeAltar.metadata.orbMesh as import("@babylonjs/core").Mesh;
    const mat = refs.runeAltar.metadata.orbMat as StandardMaterial;
    orb.rotation.y = t * 0.002;
    mat.emissiveColor = Color3.FromHexString("#a78bfa").scale(0.5 + Math.sin(t * 0.009) * 0.2);
  }
  if (refs.warBanner?.metadata?.flagMesh && refs.warBanner.metadata?.flagMat) {
    const flag = refs.warBanner.metadata.flagMesh as import("@babylonjs/core").Mesh;
    // Freeze-stiff flap — slower than cloth, with a hard catch
    const stiff = Math.sin(t * 0.0011) * 0.07;
    const catchIce = Math.sin(t * 0.0004) > 0.9 ? 0.03 : 0;
    flag.rotation.z = stiff + catchIce;
  }
  if (refs.soulEmber?.metadata?.flameMesh && refs.soulEmber.metadata?.flameMat) {
    const flame = refs.soulEmber.metadata.flameMesh as import("@babylonjs/core").Mesh;
    const mat = refs.soulEmber.metadata.flameMat as StandardMaterial;
    const pulse = 0.7 + Math.sin(t * 0.011) * 0.25;
    mat.emissiveColor = Color3.FromHexString("#ff8844").scale(pulse);
    flame.scaling.setAll(0.85 + Math.sin(t * 0.013) * 0.12);
  }
  if (refs.glacierCrystal?.metadata?.spireMesh && refs.glacierCrystal.metadata?.crystalMat) {
    const spire = refs.glacierCrystal.metadata.spireMesh as import("@babylonjs/core").Mesh;
    const mat = refs.glacierCrystal.metadata.crystalMat as StandardMaterial;
    spire.rotation.y = t * 0.0015;
    mat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.55 + Math.sin(t * 0.009) * 0.2);
    spire.position.y = 1.1 + Math.sin(t * 0.004) * 0.05;
  }
  if (refs.frozenShrine?.metadata?.obeliskMesh && refs.frozenShrine.metadata?.shrineMat) {
    const ob = refs.frozenShrine.metadata.obeliskMesh as import("@babylonjs/core").Mesh;
    const mat = refs.frozenShrine.metadata.shrineMat as StandardMaterial;
    mat.emissiveColor = Color3.FromHexString("#b8e8ff").scale(0.35 + Math.sin(t * 0.008) * 0.15);
    ob.rotation.y = Math.sin(t * 0.0008) * 0.05;
  }
  if (refs.watchtowerSanctum?.metadata?.orbMesh && refs.watchtowerSanctum.metadata?.sanctumMat) {
    const orb = refs.watchtowerSanctum.metadata.orbMesh as import("@babylonjs/core").Mesh;
    const mat = refs.watchtowerSanctum.metadata.sanctumMat as StandardMaterial;
    orb.rotation.y = t * 0.002;
    mat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.45 + Math.sin(t * 0.01) * 0.2);
    orb.position.y = 2.55 + Math.sin(t * 0.005) * 0.06;
  }
  if (refs.riftBeacon?.metadata?.flameMesh && refs.riftBeacon.metadata?.beaconMat) {
    const flame = refs.riftBeacon.metadata.flameMesh as import("@babylonjs/core").Mesh;
    const mat = refs.riftBeacon.metadata.beaconMat as StandardMaterial;
    flame.rotation.y = t * 0.003;
    mat.emissiveColor = Color3.FromHexString("#4dd0e1").scale(0.55 + Math.sin(t * 0.012) * 0.25);
    flame.scaling.setAll(0.9 + Math.sin(t * 0.014) * 0.15);
    flame.position.y = 2.85 + Math.sin(t * 0.006) * 0.08;
  }
  if (refs.auroraCairn?.metadata?.glowMesh && refs.auroraCairn.metadata?.cairnMat) {
    const glow = refs.auroraCairn.metadata.glowMesh as import("@babylonjs/core").Mesh;
    const mat = refs.auroraCairn.metadata.cairnMat as StandardMaterial;
    glow.rotation.y = t * 0.002;
    mat.emissiveColor = Color3.FromHexString("#c8a8ff").scale(0.5 + Math.sin(t * 0.01) * 0.22);
    glow.position.y = 1.55 + Math.sin(t * 0.005) * 0.05;
  }
  if (refs.glacierAnvil?.metadata?.sparkMesh && refs.glacierAnvil.metadata?.anvilMat) {
    const spark = refs.glacierAnvil.metadata.sparkMesh as import("@babylonjs/core").Mesh;
    const mat = refs.glacierAnvil.metadata.anvilMat as StandardMaterial;
    mat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.35 + Math.sin(t * 0.015) * 0.25);
    spark.scaling.setAll(0.8 + Math.sin(t * 0.02) * 0.4);
    spark.position.y = 0.62 + Math.sin(t * 0.008) * 0.04;
  }
  if (refs.riftObelisk?.metadata?.runeMesh && refs.riftObelisk.metadata?.riftObeliskMat) {
    const rune = refs.riftObelisk.metadata.runeMesh as import("@babylonjs/core").Mesh;
    const mat = refs.riftObelisk.metadata.riftObeliskMat as StandardMaterial;
    rune.rotation.z = t * 0.002;
    mat.emissiveColor = Color3.FromHexString("#8866cc").scale(0.45 + Math.sin(t * 0.012) * 0.25);
    rune.position.y = 2.1 + Math.sin(t * 0.006) * 0.06;
  }
  if (refs.shatterMonolith?.metadata?.shardMesh && refs.shatterMonolith.metadata?.shatterMonolithMat) {
    const shard = refs.shatterMonolith.metadata.shardMesh as import("@babylonjs/core").Mesh;
    const mat = refs.shatterMonolith.metadata.shatterMonolithMat as StandardMaterial;
    shard.rotation.y = t * 0.0025;
    mat.emissiveColor = Color3.FromHexString("#c8e8ff").scale(0.4 + Math.sin(t * 0.011) * 0.22);
    shard.position.y = 2.95 + Math.sin(t * 0.005) * 0.07;
  }
  if (refs.veilFont?.metadata?.glowMesh && refs.veilFont.metadata?.veilFontMat) {
    const glow = refs.veilFont.metadata.glowMesh as import("@babylonjs/core").Mesh;
    const mat = refs.veilFont.metadata.veilFontMat as StandardMaterial;
    mat.emissiveColor = Color3.FromHexString("#e0f0ff").scale(0.45 + Math.sin(t * 0.01) * 0.25);
    glow.scaling.setAll(0.85 + Math.sin(t * 0.014) * 0.25);
    glow.position.y = 0.55 + Math.sin(t * 0.007) * 0.05;
  }
  if (refs.tyrantBrazier?.metadata?.flameMesh && refs.tyrantBrazier.metadata?.tyrantBrazierMat) {
    const flame = refs.tyrantBrazier.metadata.flameMesh as import("@babylonjs/core").Mesh;
    const mat = refs.tyrantBrazier.metadata.tyrantBrazierMat as StandardMaterial;
    const pulse = 0.55 + Math.sin(t * 0.012) * 0.28;
    mat.emissiveColor = Color3.FromHexString("#f0f8ff").scale(pulse);
    flame.scaling.setAll(0.9 + Math.sin(t * 0.015) * 0.18);
    flame.position.y = 0.85 + Math.sin(t * 0.008) * 0.06;
  }
  if (refs.permafrostSigil?.metadata?.glowMesh && refs.permafrostSigil.metadata?.permafrostSigilMat) {
    const glow = refs.permafrostSigil.metadata.glowMesh as import("@babylonjs/core").Mesh;
    const mat = refs.permafrostSigil.metadata.permafrostSigilMat as StandardMaterial;
    glow.rotation.z = t * 0.002;
    mat.emissiveColor = Color3.FromHexString("#e8f4ff").scale(0.5 + Math.sin(t * 0.011) * 0.25);
    glow.position.y = 0.35 + Math.sin(t * 0.007) * 0.05;
  }
  if (refs.rimeCrown?.metadata?.haloMesh && refs.rimeCrown.metadata?.rimeCrownMat) {
    const halo = refs.rimeCrown.metadata.haloMesh as import("@babylonjs/core").Mesh;
    const mat = refs.rimeCrown.metadata.rimeCrownMat as StandardMaterial;
    halo.rotation.z = t * 0.0025;
    mat.emissiveColor = Color3.FromHexString("#f4fcff").scale(0.55 + Math.sin(t * 0.012) * 0.28);
    halo.position.y = 0.38 + Math.sin(t * 0.008) * 0.06;
  }
  if (refs.auroraPrism?.metadata?.glowMesh && refs.auroraPrism.metadata?.auroraPrismMat) {
    const glow = refs.auroraPrism.metadata.glowMesh as import("@babylonjs/core").Mesh;
    const mat = refs.auroraPrism.metadata.auroraPrismMat as StandardMaterial;
    glow.rotation.z = t * 0.003;
    mat.emissiveColor = Color3.FromHexString("#e8d8ff").scale(0.58 + Math.sin(t * 0.013) * 0.3);
    glow.position.y = 0.45 + Math.sin(t * 0.009) * 0.05;
  }
}

export function hideShard(refs: WorldPickupRefs, shardId: string) {
  const root = refs.shards.get(shardId);
  if (root) root.setEnabled(false);
}

export function showAllShards(refs: WorldPickupRefs) {
  refs.shards.forEach((root) => root.setEnabled(true));
}

export function hideTreasureChest(refs: WorldPickupRefs) {
  refs.chest?.setEnabled(false);
}
