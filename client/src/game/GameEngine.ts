import {
  Engine, Scene, Vector3, HemisphericLight, DirectionalLight, PointLight,
  MeshBuilder, StandardMaterial, PBRMaterial, Color3, ArcRotateCamera, ShadowGenerator,
  ParticleSystem, Texture, Mesh, Color4, Matrix, TransformNode,
  CubeTexture,
} from "@babylonjs/core";
import { theme, OUTSKIRTS_MIN_Z, inFrozenLake, inRiftVortexZone } from "@realmfall/shared";
import { buildCharacter, applyCharacterColor } from "./meshes.js";
import { createSnowGroundTexture, createStoneTexture, createSnowBumpTexture, createSnowRoughnessTexture, matMetal, matIce } from "./materials.js";
import {
  deformGround, buildEnvironmentExtras, buildForest, buildStarfield,
  createWorldRefs, finalizeWorldRefs, updateWorldAmbience, type WorldAnimRefs,
} from "./environment.js";
import { setupPostProcessing, type FxPipeline } from "./postProcessing.js";
import { spawnQuestGiver, type QuestGiverNpc } from "./npc.js";
import { spawnWorldPickups, tickWorldPickups, type WorldPickupRefs } from "./worldPickups.js";
import { applyVisualEnvironment, type VisualEnvironmentRefs } from "./visualEnvironment.js";
import { loadVisualPreset, type VisualPresetId } from "./visualPreset.js";
import { createHeatHaze } from "./heatHaze.js";
import { createEmberDrift } from "./emberDrift.js";

export interface NameplateTarget {
  sessionId: string;
  name: string;
  level: number;
  worldPosition: Vector3;
}

export class GameEngine {
  engine: Engine;
  scene: Scene;
  canvas: HTMLCanvasElement;
  camera!: ArcRotateCamera;
  localMesh!: TransformNode;
  private bossRing: Mesh | null = null;
  private bossAura: ParticleSystem | null = null;
  private frameTime = 0;
  private disposed = false;
  private rendering = false;
  private shadowGen: ShadowGenerator | null = null;
  private fxPipeline: FxPipeline | null = null;
  private worldRefs!: WorldAnimRefs;
  private questGiver: QuestGiverNpc | null = null;
  private blizzardSurge = false;
  private auroraEvent = false;
  private nextGlareBlinkAt = 0;
  private glareBlinkUntil = 0;
  worldPickups!: WorldPickupRefs;
  private shakeUntil = 0;
  private shakeMag = 0;
  private shakeDuration = 160;
  private punchUntil = 0;
  private punchMag = 0;
  private punchBaseRadius = 12;
  private freezeUntil = 0;
  private locoBob = 0;
  private locoPhase = 0;
  private snowSink = 0;
  private visualRefs!: VisualEnvironmentRefs;
  private visualPreset: VisualPresetId = loadVisualPreset();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, antialias: true });
    this.scene = new Scene(this.engine);
    this.scene.clearColor = Color4.FromHexString("#1a2438FF");
    // Tone map / vignette applied via DefaultRenderingPipeline (see postProcessing.ts)
    this.scene.imageProcessingConfiguration.toneMappingEnabled = false;
    this.worldRefs = createWorldRefs(this.scene);
    this.setupSky();
    this.setupIcyWorld();
    this.setupCamera();
    this.fxPipeline = setupPostProcessing(this.scene, [this.camera]);
    this.fxPipeline.applyPreset(this.visualPreset);
    window.addEventListener("resize", () => this.engine.resize());
  }

  private setupSky() {
    const skyInner = MeshBuilder.CreateSphere("skyInner", { diameter: 380, segments: 32, sideOrientation: Mesh.BACKSIDE }, this.scene);
    const innerMat = new StandardMaterial("skyInnerMat", this.scene);
    innerMat.disableLighting = true;
    innerMat.backFaceCulling = false;
    innerMat.emissiveColor = Color3.FromHexString("#2a4068");
    innerMat.diffuseColor = Color3.FromHexString("#1a2438");
    skyInner.material = innerMat;
    skyInner.infiniteDistance = true;

    const sky = MeshBuilder.CreateSphere("sky", { diameter: 400, segments: 32, sideOrientation: Mesh.BACKSIDE }, this.scene);
    const skyMat = new StandardMaterial("skyMat", this.scene);
    skyMat.disableLighting = true;
    skyMat.backFaceCulling = false;
    skyMat.emissiveColor = Color3.FromHexString("#1a2438");
    skyMat.diffuseColor = Color3.FromHexString("#3a5880");
    skyMat.alpha = 0.65;
    sky.material = skyMat;
    sky.infiniteDistance = true;

    const moonGlow = MeshBuilder.CreateSphere("moonGlow", { diameter: 8, segments: 12 }, this.scene);
    moonGlow.position = new Vector3(-60, 80, -120);
    const moonMat = new StandardMaterial("moonMat", this.scene);
    moonMat.disableLighting = true;
    moonMat.emissiveColor = Color3.FromHexString("#e8f0ff");
    moonMat.alpha = 0.85;
    moonGlow.material = moonMat;

    const horizon = MeshBuilder.CreateDisc("horizon", { radius: 140, tessellation: 64 }, this.scene);
    horizon.rotation.x = Math.PI / 2;
    horizon.position.y = -0.3;
    const horizonMat = new StandardMaterial("horizonMat", this.scene);
    horizonMat.disableLighting = true;
    horizonMat.emissiveColor = Color3.FromHexString("#2a3848");
    horizonMat.alpha = 0.7;
    horizon.material = horizonMat;

    const auroraTints = ["#4dd0e1", theme.world.rift, "#a78bfa"];
    for (let i = 0; i < 3; i++) {
      const aurora = MeshBuilder.CreatePlane(`aurora_${i}`, { width: 160 + i * 30, height: 28 + i * 8 }, this.scene);
      aurora.position = new Vector3(-20 + i * 20, 48 + i * 6, -70 - i * 15);
      aurora.rotation.x = -0.15 - i * 0.05;
      aurora.rotation.y = i * 0.12;
      aurora.billboardMode = Mesh.BILLBOARDMODE_NONE;
      const auroraMat = new StandardMaterial(`auroraMat_${i}`, this.scene);
      auroraMat.disableLighting = true;
      auroraMat.emissiveColor = Color3.FromHexString(auroraTints[i]).scale(0.22 + i * 0.06);
      auroraMat.alpha = 0.28 + i * 0.06;
      auroraMat.backFaceCulling = false;
      aurora.material = auroraMat;
      aurora.metadata = {
        baseX: aurora.position.x,
        baseY: aurora.position.y,
        baseZ: aurora.position.z,
        baseRotX: aurora.rotation.x,
        baseRotY: aurora.rotation.y,
        tint: auroraTints[i],
      };
    }
    buildStarfield(this.scene);
  }

  private setupIcyWorld() {
    const hemi = new HemisphericLight("hemi", new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.65;
    hemi.diffuse = Color3.FromHexString("#c8dcf0");
    hemi.groundColor = Color3.FromHexString("#2a3548");
    hemi.specular = Color3.FromHexString("#8899aa");

    const moon = new DirectionalLight("moon", new Vector3(-0.8, -1.2, -0.6), this.scene);
    moon.intensity = 1.15;
    moon.diffuse = Color3.FromHexString("#d8e8ff");
    moon.specular = Color3.FromHexString("#ffffff");

    const fill = new DirectionalLight("fill", new Vector3(0.6, -0.5, 0.8), this.scene);
    fill.intensity = 0.35;
    fill.diffuse = Color3.FromHexString("#4dd0e1");

    // Outdoor specular env — studio.env washes KayKit/Xbot under moonlight
    const env = CubeTexture.CreateFromPrefilteredData(
      "https://assets.babylonjs.com/environments/environmentSpecular.env",
      this.scene,
    );
    this.scene.environmentTexture = env;
    this.scene.environmentIntensity = 0.78;

    this.scene.fogMode = Scene.FOGMODE_EXP2;
    this.scene.fogColor = Color3.FromHexString(theme.world.fog);
    this.scene.fogDensity = 0.0045;

    const snowTex = createSnowGroundTexture(this.scene);
    snowTex.uScale = 24;
    snowTex.vScale = 24;
    const snowBump = createSnowBumpTexture(this.scene);
    snowBump.uScale = 24;
    snowBump.vScale = 24;
    const snowRough = createSnowRoughnessTexture(this.scene);
    snowRough.uScale = 24;
    snowRough.vScale = 24;

    const ground = MeshBuilder.CreateGround("ground", { width: 200, height: 200, subdivisions: 64 }, this.scene);
    const snowMat = new PBRMaterial("snow", this.scene);
    snowMat.albedoTexture = snowTex;
    snowMat.bumpTexture = snowBump;
    snowMat.bumpTexture.level = 0.4;
    snowMat.microSurfaceTexture = snowRough;
    snowMat.metallic = 0;
    snowMat.roughness = 0.95;
    snowMat.microSurface = 0.08;
    snowMat.environmentIntensity = 0.85;
    snowMat.albedoColor = Color3.FromHexString("#d4e2f0");
    ground.material = snowMat;
    ground.receiveShadows = true;
    deformGround(ground);

    this.visualRefs = {
      hemi,
      moon,
      fill,
      ground,
      groundMat: snowMat,
    };

    const snowDriftMat = new StandardMaterial("snowDrift", this.scene);
    snowDriftMat.diffuseTexture = snowTex;
    snowDriftMat.bumpTexture = snowBump;
    snowDriftMat.bumpTexture.level = 0.35;
    snowDriftMat.specularColor = Color3.FromHexString("#e8f4ff");
    snowDriftMat.specularPower = 64;
    snowDriftMat.emissiveColor = Color3.FromHexString("#d0e4f8").scale(0.06);

    const stoneTex = createStoneTexture(this.scene);
    stoneTex.uScale = 4;
    stoneTex.vScale = 4;
    const platform = MeshBuilder.CreateCylinder("hub", { diameter: 16, height: 0.45, tessellation: 32 }, this.scene);
    platform.position.y = 0.22;
    const stoneMat = new StandardMaterial("stone", this.scene);
    stoneMat.diffuseTexture = stoneTex;
    stoneMat.diffuseColor = Color3.FromHexString("#9aabbc");
    stoneMat.specularColor = Color3.FromHexString("#a8c0d8");
    stoneMat.specularPower = 48;
    stoneMat.emissiveColor = Color3.FromHexString("#4a6a88").scale(0.1);
    platform.material = stoneMat;

    const rim = MeshBuilder.CreateTorus("hubRim", { diameter: 16.4, thickness: 0.18, tessellation: 48 }, this.scene);
    rim.position.y = 0.42;
    rim.rotation.x = Math.PI / 2;
    rim.material = matMetal(this.scene, "hubRimMat", theme.accent.goldDim, 0.2);

    const brazier = MeshBuilder.CreateCylinder("brazier", { diameter: 1.2, height: 1.5 }, this.scene);
    brazier.position = new Vector3(0, 0.75, 0);
    const fireMat = new StandardMaterial("fire", this.scene);
    fireMat.emissiveColor = Color3.FromHexString("#ff9944");
    fireMat.disableLighting = true;
    brazier.material = fireMat;

    const brazierLight = new PointLight("brazierLight", new Vector3(0, 2.2, 0), this.scene);
    brazierLight.diffuse = Color3.FromHexString("#ffb060");
    brazierLight.specular = Color3.FromHexString("#ff8844");
    brazierLight.intensity = 1.35;
    brazierLight.range = 22;

    createHeatHaze(this.scene, "brazierHeatHaze", new Vector3(0, 1.55, 0), {
      intensity: 1.25,
      range: 0.45,
    });

    const embers = new ParticleSystem("embers", 160, this.scene);
    embers.particleTexture = new Texture("https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png", this.scene);
    embers.emitter = new Vector3(0, 1.4, 0);
    embers.minEmitBox = new Vector3(-0.3, 0, -0.3);
    embers.maxEmitBox = new Vector3(0.3, 0, 0.3);
    embers.color1 = new Color4(1, 0.65, 0.25, 0.9);
    embers.color2 = new Color4(1, 0.35, 0.1, 0.25);
    embers.minSize = 0.06;
    embers.maxSize = 0.18;
    embers.minLifeTime = 0.4;
    embers.maxLifeTime = 1.2;
    embers.emitRate = 55;
    embers.gravity = new Vector3(0, 1.5, 0);
    embers.direction1 = new Vector3(-0.5, 2, -0.5);
    embers.direction2 = new Vector3(0.5, 3, 0.5);
    embers.start();

    createEmberDrift(this.scene, "brazierEmberDrift", new Vector3(0, 1.6, 0), {
      rate: 18,
      wind: new Vector3(1.4, 0.25, 0.6),
    });

    // Packed snow bank ringing the hub platform
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 8.2 + (i % 3) * 0.45;
      const bank = MeshBuilder.CreateSphere(`hubSnow_${i}`, { diameter: 1.8 + (i % 4) * 0.35, segments: 8 }, this.scene);
      bank.position = new Vector3(Math.cos(angle) * dist, 0.12, Math.sin(angle) * dist);
      bank.scaling.y = 0.22 + (i % 3) * 0.04;
      bank.material = snowDriftMat;
    }

    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const px = Math.cos(angle) * 7;
      const pz = Math.sin(angle) * 7;
      const h = 4 + Math.random() * 2;
      const pillar = MeshBuilder.CreateCylinder(`pillar_${i}`, { height: h, diameter: 1.0, tessellation: 10 }, this.scene);
      pillar.position = new Vector3(px, h / 2, pz);
      pillar.material = stoneMat;
      const cap = MeshBuilder.CreateCylinder(`cap_${i}`, { height: 0.35, diameter: 1.35, tessellation: 10 }, this.scene);
      cap.position = new Vector3(px, h + 0.15, pz);
      cap.material = stoneMat;
    }

    const rift = MeshBuilder.CreateGround("rift", { width: 24, height: 10 }, this.scene);
    rift.position = new Vector3(0, 0.05, -40);
    const riftMat = new StandardMaterial("rift", this.scene);
    riftMat.diffuseColor = Color3.FromHexString("#1a3040");
    riftMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.85);
    rift.material = riftMat;
    this.visualRefs.rift = rift;

    const outskirts = MeshBuilder.CreateGround("outskirts", { width: 80, height: 40 }, this.scene);
    outskirts.position = new Vector3(0, 0.04, 62);
    const outMat = new StandardMaterial("outskirtsMat", this.scene);
    outMat.diffuseColor = Color3.FromHexString("#2a3848");
    outMat.emissiveColor = Color3.FromHexString("#3a5060").scale(0.25);
    outskirts.material = outMat;
    this.visualRefs.outskirts = outskirts;

    const outSign = MeshBuilder.CreateBox("outskirtsSign", { width: 6, height: 1.2, depth: 0.3 }, this.scene);
    outSign.position = new Vector3(0, 2.5, 42);
    const signMat = new StandardMaterial("outSignMat", this.scene);
    signMat.emissiveColor = Color3.FromHexString(theme.accent.gold).scale(0.5);
    signMat.diffuseColor = Color3.FromHexString("#4a5568");
    outSign.material = signMat;

    for (let i = 0; i < 8; i++) {
      const crystal = MeshBuilder.CreatePolyhedron(`outCrystal_${i}`, { type: 1, size: 0.5 + Math.random() * 0.6 }, this.scene);
      crystal.position = new Vector3(-30 + Math.random() * 60, 0.35, 48 + Math.random() * 28);
      crystal.rotation.y = Math.random() * Math.PI;
      const cMat = new StandardMaterial(`outCrystalMat_${i}`, this.scene);
      cMat.diffuseColor = Color3.FromHexString(theme.world.ice);
      cMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.45);
      crystal.material = cMat;
    }

    for (let i = 0; i < 6; i++) {
      const crystal = MeshBuilder.CreatePolyhedron(`crystal_${i}`, { type: 1, size: 0.6 + Math.random() * 0.5 }, this.scene);
      crystal.position = new Vector3(-8 + i * 3, 0.4, -38 + (Math.random() - 0.5) * 4);
      crystal.rotation.y = Math.random() * Math.PI;
      const cMat = new StandardMaterial(`crystalMat_${i}`, this.scene);
      cMat.diffuseColor = Color3.FromHexString(theme.world.ice);
      cMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.35);
      cMat.specularColor = Color3.White();
      crystal.material = cMat;
    }

    for (let i = 0; i < 12; i++) {
      const rock = MeshBuilder.CreatePolyhedron(`rock_${i}`, { type: 1, size: 0.8 + Math.random() * 1.2 }, this.scene);
      rock.position = new Vector3(-40 + Math.random() * 30, 0.5, -20 + Math.random() * 40);
      rock.rotation.y = Math.random() * Math.PI;
      rock.material = stoneMat;
    }

    const tower = MeshBuilder.CreateBox("tower", { width: 6, height: 12, depth: 6 }, this.scene);
    tower.position = new Vector3(-5, 6, 35);
    tower.material = stoneMat;
    const towerTop = MeshBuilder.CreateBox("towerTop", { width: 7, height: 2, depth: 7 }, this.scene);
    towerTop.position = new Vector3(-5, 13, 35);
    towerTop.rotation.z = 0.15;
    towerTop.material = stoneMat;

    // Hanging lanterns under the watchtower overhang — sway in ambience tick
    const lanternOffsets = [
      { x: -2.2, z: 2.8 },
      { x: 2.4, z: -2.6 },
    ];
    for (let i = 0; i < lanternOffsets.length; i++) {
      const o = lanternOffsets[i];
      const pivot = new TransformNode(`lanternPivot_${i}`, this.scene);
      pivot.position = new Vector3(-5 + o.x, 12.4, 35 + o.z);
      const chain = MeshBuilder.CreateCylinder(`lanternChain_${i}`, {
        height: 0.9, diameter: 0.06, tessellation: 6,
      }, this.scene);
      chain.position.y = -0.45;
      chain.parent = pivot;
      chain.material = matMetal(this.scene, `lanternChainMat_${i}`, "#5a5040", 0.15);
      const cage = MeshBuilder.CreateCylinder(`lanternCage_${i}`, {
        height: 0.45, diameter: 0.32, tessellation: 8,
      }, this.scene);
      cage.position.y = -1.05;
      cage.parent = pivot;
      cage.material = matMetal(this.scene, `lanternCageMat_${i}`, "#6a5838", 0.2);
      const glow = MeshBuilder.CreateSphere(`lanternGlow_${i}`, { diameter: 0.22, segments: 8 }, this.scene);
      glow.position.y = -1.05;
      glow.parent = pivot;
      const glowMat = new StandardMaterial(`lanternGlowMat_${i}`, this.scene);
      glowMat.emissiveColor = Color3.FromHexString("#ffaa55");
      glowMat.disableLighting = true;
      glow.material = glowMat;
      const lamp = new PointLight(`lanternLight_${i}`, new Vector3(0, -1.05, 0), this.scene);
      lamp.parent = pivot;
      lamp.diffuse = Color3.FromHexString("#ffb060");
      lamp.intensity = 0.75;
      lamp.range = 12;
    }

    const shadowGen = new ShadowGenerator(4096, moon);
    this.shadowGen = shadowGen;
    shadowGen.useBlurExponentialShadowMap = true;
    shadowGen.blurKernel = 24;
    shadowGen.darkness = 0.42;
    shadowGen.transparencyShadow = true;
    moon.shadowMinZ = 1;
    moon.shadowMaxZ = 120;
    shadowGen.addShadowCaster(platform);
    shadowGen.addShadowCaster(brazier);
    shadowGen.addShadowCaster(rim);
    for (let i = 0; i < 8; i++) {
      const pillar = this.scene.getMeshByName(`pillar_${i}`);
      const cap = this.scene.getMeshByName(`cap_${i}`);
      if (pillar) shadowGen.addShadowCaster(pillar);
      if (cap) shadowGen.addShadowCaster(cap);
    }
    buildForest(this.scene, shadowGen, this.worldRefs);

    void spawnQuestGiver(this.scene, shadowGen).then((npc) => {
      this.questGiver = npc;
    });

    this.localMesh = buildCharacter(this.scene, "local", "warrior");
    this.localMesh.position.y = 0;
    this.localMesh.getChildMeshes().forEach((m) => shadowGen.addShadowCaster(m));

    buildEnvironmentExtras(this.scene, stoneMat, snowDriftMat, shadowGen);
    this.worldPickups = spawnWorldPickups(this.scene);
    finalizeWorldRefs(this.scene, this.worldRefs);
    applyVisualEnvironment(this.scene, this.visualRefs, this.visualPreset);
    this.worldRefs.weather.baseFog = this.scene.fogDensity;
    this.scene.environmentIntensity = this.visualPreset === "realism" ? 0.82 : 0.95;
  }

  setEnvironmentPosition(x: number, z: number, y = 0, rotY = 0, moving = false) {
    this.worldRefs.playerX = x;
    this.worldRefs.playerZ = z;
    this.worldRefs.playerY = y;
    this.worldRefs.playerRotY = rotY;
    this.worldRefs.playerMoving = moving;
  }

  getVisualPreset(): VisualPresetId {
    return this.visualPreset;
  }

  setVisualPreset(preset: VisualPresetId) {
    this.visualPreset = preset;
    applyVisualEnvironment(this.scene, this.visualRefs, preset);
    this.fxPipeline?.applyPreset(preset);
    // Keep weather fog baseline in sync with the preset (prevents white wash)
    this.worldRefs.weather.baseFog = this.scene.fogDensity;
    // Realism: cooler, dimmer IBL; fantasy: punchier reflections
    this.scene.environmentIntensity = preset === "realism" ? 0.82 : 0.95;
  }

  setBlizzardSurge(active: boolean) {
    this.blizzardSurge = active;
  }

  setAuroraEvent(active: boolean) {
    this.auroraEvent = active;
  }

  registerShadowCasters(node: TransformNode) {
    if (!this.shadowGen) return;
    node.getChildMeshes().forEach((m) => this.shadowGen!.addShadowCaster(m));
  }

  spawnBossEffect(x: number, z: number) {
    this.clearBossEffect();
    this.bossRing = MeshBuilder.CreateTorus("bossRing", { diameter: 14, thickness: 0.25, tessellation: 48 }, this.scene);
    this.bossRing.position = new Vector3(x, 0.15, z);
    this.bossRing.rotation.x = Math.PI / 2;
    const ringMat = new StandardMaterial("bossRingMat", this.scene);
    ringMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.9);
    ringMat.alpha = 0.75;
    this.bossRing.material = ringMat;

    this.bossAura = new ParticleSystem("bossAura", 400, this.scene);
    this.bossAura.particleTexture = new Texture("https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png", this.scene);
    this.bossAura.emitter = new Vector3(x, 2, z);
    this.bossAura.minEmitBox = new Vector3(-3, 0, -3);
    this.bossAura.maxEmitBox = new Vector3(3, 4, 3);
    this.bossAura.color1 = new Color4(0.3, 0.85, 0.95, 0.6);
    this.bossAura.color2 = new Color4(0.1, 0.5, 0.8, 0.2);
    this.bossAura.minSize = 0.2;
    this.bossAura.maxSize = 0.8;
    this.bossAura.emitRate = 80;
    this.bossAura.gravity = new Vector3(0, 0.3, 0);
    this.bossAura.start();
  }

  clearBossEffect() {
    this.bossRing?.dispose();
    this.bossRing = null;
    this.bossAura?.dispose();
    this.bossAura = null;
  }

  private setupCamera() {
    this.camera = new ArcRotateCamera(
      "cam",
      -Math.PI / 2,
      Math.PI / 3.2,
      12,
      this.localMesh.position.add(new Vector3(0, 1.5, 0)),
      this.scene
    );
    this.camera.lowerRadiusLimit = 6;
    this.camera.upperRadiusLimit = 20;
    this.camera.lowerBetaLimit = 0.4;
    this.camera.upperBetaLimit = Math.PI / 2.1;
    this.camera.attachControl(this.canvas, true);
    this.camera.wheelPrecision = 20;
  }

  /** Soft head-bob while running — settles when idle. */
  setLocomotion(moving: boolean, timeMs: number) {
    if (moving) {
      this.locoBob = Math.min(1, this.locoBob + 0.07);
      this.locoPhase = timeMs * 0.011;
    } else {
      this.locoBob = Math.max(0, this.locoBob - 0.05);
    }
  }

  /** How deep the camera/boots sink into soft snow this frame (0..~0.15). */
  getSnowSink(): number {
    return this.snowSink;
  }

  updateCameraTarget() {
    const px = this.worldRefs.playerX;
    const pz = this.worldRefs.playerZ;
    const deepSnow =
      this.locoBob > 0.01
      && pz > OUTSKIRTS_MIN_Z
      && !inFrozenLake(px, pz)
      && Math.hypot(px, pz) > 11;
    const pack = pz > 55 || px < -35 ? 1.35 : 1;
    this.snowSink = deepSnow
      ? Math.abs(Math.sin(this.locoPhase)) * 0.11 * this.locoBob * pack
      : this.snowSink * 0.85;

    let target = this.localMesh.position.add(new Vector3(0, 1.5, 0));
    if (this.locoBob > 0.01) {
      const bobY = Math.abs(Math.sin(this.locoPhase)) * 0.1 * this.locoBob;
      const bobX = Math.sin(this.locoPhase * 2) * 0.035 * this.locoBob;
      // Snowshoe sink — dip into soft pack instead of bouncing on crust
      target = target.add(new Vector3(bobX, bobY - this.snowSink, 0));
    } else if (this.snowSink > 0.002) {
      target = target.add(new Vector3(0, -this.snowSink * 0.5, 0));
    }
    // Rift vortex — subtle inward pull + swirl on the look target
    if (inRiftVortexZone(px, pz)) {
      const swirl = performance.now() * 0.003;
      const pull = 0.22 + 0.08 * Math.sin(swirl * 1.7);
      target = target.add(new Vector3(
        Math.cos(swirl) * pull,
        -0.12 + Math.sin(swirl * 0.8) * 0.06,
        Math.sin(swirl) * pull,
      ));
      const pullRadius = Math.max(
        this.camera.lowerRadiusLimit ?? 6,
        this.camera.radius - 0.035,
      );
      this.camera.radius += (pullRadius - this.camera.radius) * 0.08;
    }
    const now = performance.now();
    if (now < this.shakeUntil) {
      const fade = Math.max(0, (this.shakeUntil - now) / Math.max(1, this.shakeDuration));
      target = target.add(new Vector3(
        (Math.random() - 0.5) * this.shakeMag * fade,
        (Math.random() - 0.5) * this.shakeMag * 0.35 * fade,
        0,
      ));
    }
    // Crit zoom punch — snap in then ease out
    if (now < this.punchUntil) {
      const u = 1 - (this.punchUntil - now) / 180;
      const kick = this.punchMag * Math.sin(Math.min(1, u) * Math.PI);
      this.camera.radius = Math.max(
        this.camera.lowerRadiusLimit ?? 6,
        this.punchBaseRadius - kick,
      );
    } else if (this.punchMag > 0) {
      this.camera.radius += (this.punchBaseRadius - this.camera.radius) * 0.12;
      if (Math.abs(this.camera.radius - this.punchBaseRadius) < 0.02) {
        this.camera.radius = this.punchBaseRadius;
        this.punchMag = 0;
      }
    }
    this.camera.setTarget(target);

    // Micro hit-stop — exposure spike reads as a freeze flash
    const ip = this.fxPipeline?.main.imageProcessing;
    if (ip) {
      if (now < this.freezeUntil) {
        const u = (this.freezeUntil - now) / 70;
        ip.exposure = 1.05 + 0.45 * Math.min(1, u);
      } else if (ip.exposure > 1.06) {
        ip.exposure += (1.05 - ip.exposure) * 0.35;
      }
    }

    // Snow grit on the lens — stronger in wild cold / blizzard
    const outskirts = pz > 42 ? Math.min(1, (pz - 42) / 30) : 0;
    const glacier = px < -40 && pz > 45 ? 1 : 0;
    const lake = px > 48 && pz > 40 && pz < 78 ? 0.7 : 0;
    const rift = pz < -32 ? Math.min(1, (-pz - 32) / 28) : 0;
    const grit = Math.min(
      1,
      outskirts * 0.45 + glacier * 0.75 + lake * 0.4 + rift * 0.35 + (this.blizzardSurge ? 0.55 : 0),
    );
    this.fxPipeline?.setSnowGrit(grit);

    // Open-snow glare — capped so hub/world stay readable (was washing to white)
    const glare = Math.min(
      0.45,
      outskirts * 0.28 + glacier * 0.42 + lake * 0.32 + (this.blizzardSurge ? 0.18 : 0),
    );
    if (glare > 0.35 && now >= this.nextGlareBlinkAt) {
      this.glareBlinkUntil = now + 120;
      this.nextGlareBlinkAt = now + 8000 + Math.random() * 14000;
    } else if (glare <= 0.35 && this.nextGlareBlinkAt < now) {
      this.nextGlareBlinkAt = now + 4000 + Math.random() * 6000;
    }
    let blink = 0;
    if (now < this.glareBlinkUntil) {
      const u = 1 - (this.glareBlinkUntil - now) / 120;
      blink = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    }
    // Don't fight hit-stop exposure spikes
    if (!(ip && now < this.freezeUntil)) {
      this.fxPipeline?.setSnowGlare(glare, blink);
    }
  }

  shakeCamera(magnitude = 0.12, durationMs = 160) {
    this.shakeUntil = performance.now() + durationMs;
    this.shakeMag = magnitude;
    this.shakeDuration = durationMs;
  }

  /** Brief inward zoom punch — used for crits. */
  punchCamera(magnitude = 1.2, durationMs = 180) {
    this.punchBaseRadius = this.camera.radius;
    this.punchMag = magnitude;
    this.punchUntil = performance.now() + durationMs;
  }

  /** Tiny hit-stop flash for impact readability. */
  freezeFrame(durationMs = 55) {
    this.freezeUntil = Math.max(this.freezeUntil, performance.now() + durationMs);
  }

  projectToScreen(worldPos: Vector3): { x: number; y: number; visible: boolean } {
    const engine = this.engine;
    const camera = this.camera;
    const transformMatrix = this.scene.getTransformMatrix();
    const viewport = camera.viewport.toGlobal(engine.getRenderWidth(), engine.getRenderHeight());
    const projected = Vector3.Project(worldPos, Matrix.IdentityReadOnly, transformMatrix, viewport);
    return {
      x: projected.x,
      y: projected.y,
      visible: projected.z >= 0 && projected.z <= 1,
    };
  }

  applyClassAppearance(hex: string, emissiveScale: number, height: number) {
    applyCharacterColor(this.localMesh, hex, emissiveScale);
    this.localMesh.scaling.y = height / 2;
  }

  playQuestGiverTurnIn() {
    this.questGiver?.playTurnIn();
  }

  start(onFrame?: (time: number) => void) {
    if (this.disposed || this.rendering) return;
    this.rendering = true;
    this.engine.runRenderLoop(() => {
      if (this.disposed) return;
      this.frameTime = performance.now();
      updateWorldAmbience(
        this.scene,
        this.worldRefs,
        this.frameTime,
        this.blizzardSurge,
        this.auroraEvent,
      );
      tickWorldPickups(this.worldPickups, this.frameTime);
      this.questGiver?.tick(this.frameTime);
      this.updateCameraTarget();
      onFrame?.(this.frameTime);
      this.scene.render();
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.rendering = false;
    this.engine.stopRenderLoop();
    this.clearBossEffect();
    this.fxPipeline?.dispose();
    this.fxPipeline = null;
    this.camera.detachControl();
    this.engine.dispose();
  }
}
