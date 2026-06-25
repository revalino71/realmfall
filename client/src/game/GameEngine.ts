import {
  Engine, Scene, Vector3, HemisphericLight, DirectionalLight,
  MeshBuilder, StandardMaterial, Color3, ArcRotateCamera, ShadowGenerator,
  ParticleSystem, Texture, Mesh, Color4, Matrix, TransformNode,
  ImageProcessingConfiguration,
} from "@babylonjs/core";
import { theme } from "@realmfall/shared";
import { buildCharacter, applyCharacterColor } from "./meshes.js";
import { createSnowGroundTexture, createStoneTexture, matMetal, matIce } from "./materials.js";
import {
  deformGround, buildEnvironmentExtras, collectWorldAnimRefs, updateWorldAmbience, type WorldAnimRefs,
} from "./environment.js";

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
  private worldRefs: WorldAnimRefs = { auroraMeshes: [] };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, antialias: true });
    this.scene = new Scene(this.engine);
    this.scene.clearColor = Color4.FromHexString("#1a2438FF");
    this.scene.imageProcessingConfiguration.contrast = 1.15;
    this.scene.imageProcessingConfiguration.exposure = 1.05;
    this.scene.imageProcessingConfiguration.toneMappingEnabled = true;
    this.scene.imageProcessingConfiguration.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    this.setupSky();
    this.setupIcyWorld();
    this.setupCamera();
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

    for (let i = 0; i < 3; i++) {
      const aurora = MeshBuilder.CreatePlane(`aurora_${i}`, { width: 160 + i * 30, height: 28 + i * 8 }, this.scene);
      aurora.position = new Vector3(-20 + i * 20, 48 + i * 6, -70 - i * 15);
      aurora.rotation.x = -0.15 - i * 0.05;
      const auroraMat = new StandardMaterial(`auroraMat_${i}`, this.scene);
      auroraMat.disableLighting = true;
      auroraMat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(0.18 + i * 0.08);
      auroraMat.alpha = 0.25 + i * 0.08;
      aurora.material = auroraMat;
    }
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

    this.scene.fogMode = Scene.FOGMODE_EXP2;
    this.scene.fogColor = Color3.FromHexString(theme.world.fog);
    this.scene.fogDensity = 0.0045;

    const snowTex = createSnowGroundTexture(this.scene);
    snowTex.uScale = 24;
    snowTex.vScale = 24;
    const ground = MeshBuilder.CreateGround("ground", { width: 200, height: 200, subdivisions: 64 }, this.scene);
    const snowMat = new StandardMaterial("snow", this.scene);
    snowMat.diffuseTexture = snowTex;
    snowMat.specularColor = Color3.FromHexString("#ffffff");
    snowMat.specularPower = 48;
    snowMat.emissiveColor = Color3.FromHexString("#ffffff").scale(0.02);
    ground.material = snowMat;
    ground.receiveShadows = true;
    deformGround(ground);

    const stoneTex = createStoneTexture(this.scene);
    stoneTex.uScale = 4;
    stoneTex.vScale = 4;
    const platform = MeshBuilder.CreateCylinder("hub", { diameter: 16, height: 0.45, tessellation: 32 }, this.scene);
    platform.position.y = 0.22;
    const stoneMat = new StandardMaterial("stone", this.scene);
    stoneMat.diffuseTexture = stoneTex;
    stoneMat.specularColor = Color3.FromHexString("#aab0c0");
    stoneMat.specularPower = 32;
    stoneMat.emissiveColor = Color3.FromHexString(theme.accent.goldDim).scale(0.08);
    platform.material = stoneMat;

    const rim = MeshBuilder.CreateTorus("hubRim", { diameter: 16.4, thickness: 0.18, tessellation: 48 }, this.scene);
    rim.position.y = 0.42;
    rim.rotation.x = Math.PI / 2;
    rim.material = matMetal(this.scene, "hubRimMat", theme.accent.goldDim, 0.2);

    const brazier = MeshBuilder.CreateCylinder("brazier", { diameter: 1.2, height: 1.5 }, this.scene);
    brazier.position = new Vector3(0, 0.75, 0);
    const fireMat = new StandardMaterial("fire", this.scene);
    fireMat.emissiveColor = Color3.FromHexString("#ff8844");
    brazier.material = fireMat;

    const embers = new ParticleSystem("embers", 120, this.scene);
    embers.particleTexture = new Texture("https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png", this.scene);
    embers.emitter = new Vector3(0, 1.4, 0);
    embers.minEmitBox = new Vector3(-0.3, 0, -0.3);
    embers.maxEmitBox = new Vector3(0.3, 0, 0.3);
    embers.color1 = new Color4(1, 0.6, 0.2, 0.8);
    embers.color2 = new Color4(1, 0.3, 0.1, 0.3);
    embers.minSize = 0.05;
    embers.maxSize = 0.15;
    embers.minLifeTime = 0.4;
    embers.maxLifeTime = 1.2;
    embers.emitRate = 40;
    embers.gravity = new Vector3(0, 1.5, 0);
    embers.direction1 = new Vector3(-0.5, 2, -0.5);
    embers.direction2 = new Vector3(0.5, 3, 0.5);
    embers.start();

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

    const outskirts = MeshBuilder.CreateGround("outskirts", { width: 80, height: 40 }, this.scene);
    outskirts.position = new Vector3(0, 0.04, 62);
    const outMat = new StandardMaterial("outskirtsMat", this.scene);
    outMat.diffuseColor = Color3.FromHexString("#2a3848");
    outMat.emissiveColor = Color3.FromHexString("#3a5060").scale(0.25);
    outskirts.material = outMat;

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

    const treeMat = new StandardMaterial("tree", this.scene);
    treeMat.diffuseColor = Color3.FromHexString("#4a5a6a");
    const iceMat = new StandardMaterial("ice", this.scene);
    iceMat.diffuseColor = Color3.FromHexString("#8ab4d0");
    iceMat.specularColor = Color3.FromHexString("#ffffff");

    for (let i = 0; i < 20; i++) {
      const tx = 15 + Math.random() * 50;
      const tz = -30 + Math.random() * 60;
      const th = 3 + Math.random() * 2;
      const trunk = MeshBuilder.CreateCylinder(`tree_${i}`, { height: th, diameter: 0.45 + Math.random() * 0.2, tessellation: 8 }, this.scene);
      trunk.position = new Vector3(tx, th / 2, tz);
      trunk.material = treeMat;
      const crown = MeshBuilder.CreateSphere(`crown_${i}`, { diameter: 2.2 + Math.random() * 1.2, segments: 8 }, this.scene);
      crown.position = new Vector3(tx, th + 0.8, tz);
      crown.scaling.y = 0.75;
      crown.material = iceMat;
      // Frost branches
      for (let b = 0; b < 3; b++) {
        const branch = MeshBuilder.CreateCylinder(`branch_${i}_${b}`, { height: 0.8, diameter: 0.08 }, this.scene);
        branch.position = new Vector3(tx + (Math.random() - 0.5), th * 0.6 + b * 0.4, tz + (Math.random() - 0.5));
        branch.rotation.z = (Math.random() - 0.5) * 0.8;
        branch.material = iceMat;
      }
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

    const shadowGen = new ShadowGenerator(2048, moon);
    this.shadowGen = shadowGen;
    shadowGen.useBlurExponentialShadowMap = true;
    shadowGen.blurKernel = 16;
    shadowGen.darkness = 0.35;
    shadowGen.addShadowCaster(platform);
    shadowGen.addShadowCaster(brazier);
    shadowGen.addShadowCaster(rim);

    const snow = new ParticleSystem("snow", 2500, this.scene);
    snow.particleTexture = new Texture("https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/Playground/textures/flare.png", this.scene);
    snow.emitter = new Vector3(0, 50, 0);
    snow.minEmitBox = new Vector3(-100, 0, -100);
    snow.maxEmitBox = new Vector3(100, 0, 100);
    snow.color1 = new Color4(0.9, 0.95, 1, 0.4);
    snow.color2 = new Color4(0.8, 0.9, 1, 0.2);
    snow.minSize = 0.1;
    snow.maxSize = 0.4;
    snow.minLifeTime = 4;
    snow.maxLifeTime = 10;
    snow.emitRate = 450;
    snow.gravity = new Vector3(0, -0.5, 0);
    snow.direction1 = new Vector3(-0.5, -2, 0.5);
    snow.direction2 = new Vector3(0.5, -2, -0.5);
    snow.start();

    const guide = MeshBuilder.CreateCapsule("questGiver", { height: 2.6, radius: 0.45 }, this.scene);
    guide.position = new Vector3(5, 1.3, 3);
    const guideMat = matMetal(this.scene, "guideMat", theme.accent.gold, 0.35);
    guide.material = guideMat;
    const guideMark = MeshBuilder.CreateSphere("questMark", { diameter: 0.45, segments: 10 }, this.scene);
    guideMark.position = new Vector3(5, 2.85, 3);
    const markMat = new StandardMaterial("questMarkMat", this.scene);
    markMat.emissiveColor = Color3.FromHexString("#fbbf24");
    markMat.disableLighting = true;
    guideMark.material = markMat;

    this.localMesh = buildCharacter(this.scene, "local", "warrior");
    this.localMesh.position.y = 0;
    this.localMesh.getChildMeshes().forEach((m) => shadowGen.addShadowCaster(m));

    buildEnvironmentExtras(this.scene, stoneMat, snowMat);
    this.worldRefs = collectWorldAnimRefs(this.scene);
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

  updateCameraTarget() {
    const target = this.localMesh.position.add(new Vector3(0, 1.5, 0));
    this.camera.setTarget(target);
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

  start(onFrame?: (time: number) => void) {
    if (this.disposed || this.rendering) return;
    this.rendering = true;
    this.engine.runRenderLoop(() => {
      if (this.disposed) return;
      this.frameTime = performance.now();
      updateWorldAmbience(this.worldRefs, this.frameTime);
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
    this.camera.detachControl();
    this.engine.dispose();
  }
}
