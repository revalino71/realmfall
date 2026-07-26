import {
  TransformNode,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Scene,
  Mesh,
  Vector3,
} from "@babylonjs/core";
import { theme, type CharacterClass, SHOP_BY_ID, eliteMobById } from "@realmfall/shared";
import { classAppearance } from "./audio.js";
import { matFabric, matMetal, matIce, matSkin } from "./materials.js";

const COSMETIC_SKIP = /weapon|staff|bow|spear|orb|blade|hood|pauldron|cloak|quiver|shield|snout|tail|horn|spike|ice/i;

function attach(mesh: Mesh, parent: TransformNode, y = 0) {
  mesh.parent = parent;
  if (y) mesh.position.y = y;
  return mesh;
}

export function buildCharacter(scene: Scene, id: string, classId: CharacterClass): TransformNode {
  const root = new TransformNode(`char_${id}`, scene);
  const appearance = classAppearance(classId);
  const classColor = theme.class[classId];
  const bodyMat = matFabric(scene, `${id}_body`, classColor, appearance.emissive);
  const armorMat = matMetal(scene, `${id}_armor`, "#7a8494", 0.08);
  const skinMat = matSkin(scene, `${id}_skin`, "#d4b896");

  // Legs — tapered capsules read more human than boxes
  for (const [side, x] of [["L", -0.18], ["R", 0.18]] as const) {
    const leg = MeshBuilder.CreateCapsule(`${id}_leg${side}`, { height: 0.78, radius: 0.11 }, scene);
    leg.position.set(x, 0.39, 0);
    leg.parent = root;
    leg.material = bodyMat;
  }

  const torso = MeshBuilder.CreateCapsule(`${id}_torso`, { height: 0.92, radius: 0.28 }, scene);
  torso.position.y = 1.06;
  torso.parent = root;
  torso.material = bodyMat;

  const pelvis = MeshBuilder.CreateBox(`${id}_pelvis`, { width: 0.52, height: 0.22, depth: 0.32 }, scene);
  pelvis.position.y = 0.82;
  pelvis.parent = root;
  pelvis.material = bodyMat;

  const head = MeshBuilder.CreateSphere(`${id}_head`, { diameter: 0.42, segments: 12 }, scene);
  head.position.y = 1.68;
  head.parent = root;
  head.material = skinMat;

  const neck = MeshBuilder.CreateCylinder(`${id}_neck`, { height: 0.12, diameter: 0.16 }, scene);
  neck.position.y = 1.48;
  neck.parent = root;
  neck.material = skinMat;

  // Arms
  for (const [side, x, rz] of [["L", -0.38, 0.2], ["R", 0.38, -0.2]] as const) {
    const arm = MeshBuilder.CreateCapsule(`${id}_arm${side}`, { height: 0.62, radius: 0.09 }, scene);
    arm.position.set(x, 1.08, 0.04);
    arm.rotation.z = rz;
    arm.parent = root;
    arm.material = bodyMat;
  }

  // Class silhouette extras
  if (classId === "warrior") {
    for (const x of [-0.34, 0.34]) {
      const pad = MeshBuilder.CreateBox(`${id}_pauldron`, { width: 0.28, height: 0.14, depth: 0.32 }, scene);
      pad.position.set(x, 1.38, 0);
      pad.parent = root;
      pad.material = armorMat;
    }
    const belt = MeshBuilder.CreateBox(`${id}_belt`, { width: 0.58, height: 0.1, depth: 0.34 }, scene);
    belt.position.y = 0.88;
    belt.parent = root;
    belt.material = armorMat;
    const cape = MeshBuilder.CreateBox(`${id}_cloak`, { width: 0.03, height: 0.85, depth: 0.5 }, scene);
    cape.position.set(0, 1.05, -0.22);
    cape.parent = root;
    cape.material = matFabric(scene, `${id}_cloakMat`, "#3a4050", 0.04);
    cape.metadata = { cloth: true, clothPivotY: 1.42 };
  } else if (classId === "mage") {
    const hood = MeshBuilder.CreateCylinder(`${id}_hood`, { height: 0.35, diameterTop: 0.08, diameterBottom: 0.48 }, scene);
    hood.position.y = 1.78;
    hood.parent = root;
    hood.material = bodyMat;
    const robe = MeshBuilder.CreateCylinder(`${id}_robe`, { height: 0.5, diameter: 0.62 }, scene);
    robe.position.y = 0.72;
    robe.parent = root;
    robe.material = bodyMat;
    robe.metadata = { cloth: true, clothPivotY: 0.95 };
  } else if (classId === "rogue") {
    const cloak = MeshBuilder.CreateBox(`${id}_cloak`, { width: 0.02, height: 0.95, depth: 0.55 }, scene);
    cloak.position.set(0, 1.02, -0.18);
    cloak.parent = root;
    cloak.material = matFabric(scene, `${id}_cloakMat`, "#3a4555", 0.05);
    cloak.metadata = { cloth: true, clothPivotY: 1.48 };
  } else if (classId === "ranger") {
    const quiver = MeshBuilder.CreateCylinder(`${id}_quiver`, { height: 0.55, diameter: 0.14 }, scene);
    quiver.position.set(-0.22, 1.15, -0.22);
    quiver.rotation.z = 0.15;
    quiver.parent = root;
    quiver.material = matFabric(scene, `${id}_qMat`, "#6a5038", 0.04);
    const cowl = MeshBuilder.CreateSphere(`${id}_cowl`, { diameter: 0.46, segments: 10 }, scene);
    cowl.position.y = 1.72;
    cowl.scaling.y = 0.55;
    cowl.parent = root;
    cowl.material = bodyMat;
    const cloak = MeshBuilder.CreateBox(`${id}_cloak`, { width: 0.02, height: 0.7, depth: 0.42 }, scene);
    cloak.position.set(0, 1.1, -0.2);
    cloak.parent = root;
    cloak.material = matFabric(scene, `${id}_cloakMat`, "#4a5848", 0.04);
    cloak.metadata = { cloth: true, clothPivotY: 1.4 };
  } else if (classId === "healer") {
    const tabard = MeshBuilder.CreateBox(`${id}_tabard`, { width: 0.38, height: 0.55, depth: 0.06 }, scene);
    tabard.position.set(0, 1.0, 0.2);
    tabard.parent = root;
    tabard.material = matFabric(scene, `${id}_tabardMat`, "#ffffff", 0.06);
    tabard.metadata = { cloth: true, clothPivotY: 1.25 };
  }

  const wMat = matMetal(scene, `${id}_wpnMat`, "#c8d4e0", 0.2);

  if (classId === "warrior" || classId === "rogue") {
    const blade = MeshBuilder.CreateBox(`${id}_weapon`, { width: 0.06, height: 1.05, depth: 0.04 }, scene);
    blade.position.set(0.42, 1.12, 0.1);
    blade.rotation.z = classId === "rogue" ? -0.45 : 0.12;
    blade.parent = root;
    blade.material = wMat;
    const guard = MeshBuilder.CreateBox(`${id}_guard`, { width: 0.18, height: 0.04, depth: 0.06 }, scene);
    guard.position.set(0.42, 0.72, 0.1);
    guard.parent = root;
    guard.material = matMetal(scene, `${id}_guardMat`, theme.accent.gold, 0.35);
  } else if (classId === "mage") {
    const staff = MeshBuilder.CreateCylinder(`${id}_staff`, { height: 1.55, diameter: 0.06, tessellation: 8 }, scene);
    staff.position.set(0.4, 1.18, 0);
    staff.parent = root;
    const sMat = matMetal(scene, `${id}_staffMat`, "#909aa8", 0.15);
    sMat.emissiveColor = Color3.FromHexString(theme.class.mage).scale(0.4);
    staff.material = sMat;
    const orb = MeshBuilder.CreateSphere(`${id}_orb`, { diameter: 0.2, segments: 10 }, scene);
    orb.position.set(0.4, 1.88, 0);
    orb.parent = root;
    orb.material = matIce(scene, `${id}_orbMat`, theme.class.mage, 0.6);
  } else if (classId === "ranger") {
    const bow = MeshBuilder.CreateTorus(`${id}_bow`, { diameter: 0.52, thickness: 0.035, tessellation: 16 }, scene);
    bow.position.set(0.32, 1.22, 0);
    bow.rotation.y = Math.PI / 2;
    bow.parent = root;
    bow.material = matFabric(scene, `${id}_bowMat`, "#8a6a48", 0.05);
  } else if (classId === "healer") {
    const staff = MeshBuilder.CreateCylinder(`${id}_staff`, { height: 1.35, diameter: 0.055 }, scene);
    staff.position.set(0.36, 1.12, 0);
    staff.parent = root;
    const hMat = matMetal(scene, `${id}_healMat`, "#b8c8d8", 0.12);
    hMat.emissiveColor = Color3.FromHexString(theme.class.healer).scale(0.35);
    staff.material = hMat;
    const cross = MeshBuilder.CreateBox(`${id}_cross`, { width: 0.16, height: 0.04, depth: 0.04 }, scene);
    cross.position.set(0.36, 1.72, 0);
    cross.parent = root;
    cross.material = hMat;
  }

  root.scaling.y = appearance.height / 2;
  root.metadata = { bodyMat, classId, baseScaleY: root.scaling.y };
  return root;
}

export function applyCharacterColor(root: TransformNode, hex: string, emissive: number) {
  const color = Color3.FromHexString(hex);
  root.getChildMeshes().forEach((m) => {
    if (COSMETIC_SKIP.test(m.name)) return;
    if (/head|neck|skin/i.test(m.name)) return;
    const mat = m.material as StandardMaterial;
    if (mat) {
      mat.diffuseColor = color;
      mat.emissiveColor = color.scale(emissive);
    }
  });
}

export function applyWeaponColor(root: TransformNode, hex: string | undefined) {
  if (!hex) return;
  const color = Color3.FromHexString(hex);
  root.getChildMeshes().forEach((m) => {
    if (!/weapon|staff|bow|blade|guard|cross|orb/i.test(m.name)) return;
    const mat = m.material as StandardMaterial;
    if (mat) {
      mat.diffuseColor = color;
      mat.emissiveColor = color.scale(0.45);
    }
  });
}

import { tintCharacterGlb } from "./models.js";

export function applyCharacterLook(
  root: TransformNode,
  classId: string,
  skinId?: string,
  weaponId?: string,
  tintStrength = 1,
) {
  const item = skinId ? SHOP_BY_ID[skinId as keyof typeof SHOP_BY_ID] : undefined;
  const hex = item?.color || theme.class[classId as CharacterClass] || theme.class.warrior;
  const appearance = classAppearance(classId as CharacterClass);
  applyCharacterColor(root, hex, item ? 0.2 : appearance.emissive);
  if (root.metadata?.glbLoaded) tintCharacterGlb(root, hex, item ? 0.2 : appearance.emissive, tintStrength);
  root.scaling.y = appearance.height / 2;
  if (root.metadata) root.metadata.baseScaleY = root.scaling.y;
  const weapon = weaponId ? SHOP_BY_ID[weaponId as keyof typeof SHOP_BY_ID] : undefined;
  applyWeaponColor(root, weapon?.color);
}

function buildIceWolf(scene: Scene, id: string, root: TransformNode) {
  const fur = matFabric(scene, `mobmat_${id}`, "#8aa8c4", 0.06);
  const ice = matIce(scene, `ice_${id}`, "#a8c8e0", 0.2);

  const body = MeshBuilder.CreateCapsule(`${id}_body`, { height: 0.85, radius: 0.32 }, scene);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 0.42, 0);
  body.parent = root;
  body.material = fur;

  const chest = MeshBuilder.CreateSphere(`${id}_chest`, { diameter: 0.55, segments: 10 }, scene);
  chest.position.set(0, 0.48, 0);
  chest.parent = root;
  chest.material = fur;

  const head = MeshBuilder.CreateSphere(`${id}_head`, { diameter: 0.36, segments: 10 }, scene);
  head.position.set(0.52, 0.52, 0);
  head.parent = root;
  head.material = fur;

  const snout = MeshBuilder.CreateBox(`${id}_snout`, { width: 0.22, height: 0.14, depth: 0.16 }, scene);
  snout.position.set(0.72, 0.46, 0);
  snout.parent = root;
  snout.material = fur;

  for (const [i, x, z] of [[0, 0.28, 0.18], [1, 0.28, -0.18], [2, -0.28, 0.18], [3, -0.28, -0.18]] as const) {
    const leg = MeshBuilder.CreateCylinder(`${id}_leg${i}`, { height: 0.38, diameter: 0.1 }, scene);
    leg.position.set(x, 0.19, z);
    leg.parent = root;
    leg.material = fur;
  }

  const tail = MeshBuilder.CreateCylinder(`${id}_tail`, { height: 0.45, diameter: 0.07 }, scene);
  tail.position.set(-0.55, 0.55, 0);
  tail.rotation.z = 0.8;
  tail.parent = root;
  tail.material = fur;

  for (const x of [0.48, 0.58]) {
    const ear = MeshBuilder.CreateCylinder(`${id}_ear`, { height: 0.12, diameterTop: 0, diameterBottom: 0.08 }, scene);
    ear.position.set(x, 0.72, 0.1);
    ear.parent = root;
    ear.material = ice;
  }

  return fur;
}

function buildFrostSoldier(scene: Scene, id: string, root: TransformNode) {
  const armor = matMetal(scene, `mobmat_${id}`, "#5a7088", 0.1);
  const cloth = matFabric(scene, `cloth_${id}`, "#3a4858", 0.04);
  const visor = matIce(scene, `visor_${id}`, "#4dd0e1", 0.55);

  const legs = MeshBuilder.CreateCapsule(`${id}_legs`, { height: 0.9, radius: 0.14 }, scene);
  legs.position.y = 0.45;
  legs.parent = root;
  legs.material = armor;

  const torso = MeshBuilder.CreateBox(`${id}_body`, { width: 0.68, height: 0.72, depth: 0.38 }, scene);
  torso.position.y = 1.08;
  torso.parent = root;
  torso.material = armor;

  const skirt = MeshBuilder.CreateCylinder(`${id}_skirt`, { height: 0.28, diameter: 0.72 }, scene);
  skirt.position.y = 0.78;
  skirt.parent = root;
  skirt.material = cloth;

  const helm = MeshBuilder.CreateSphere(`${id}_helm`, { diameter: 0.44, segments: 10 }, scene);
  helm.position.y = 1.52;
  helm.parent = root;
  helm.material = armor;

  const visorMesh = MeshBuilder.CreateBox(`${id}_visor`, { width: 0.28, height: 0.08, depth: 0.06 }, scene);
  visorMesh.position.set(0, 1.5, 0.2);
  visorMesh.parent = root;
  visorMesh.material = visor;

  const spear = MeshBuilder.CreateCylinder(`${id}_spear`, { height: 1.85, diameter: 0.05 }, scene);
  spear.position.set(0.42, 1.05, 0);
  spear.parent = root;
  spear.material = matMetal(scene, `spear_${id}`, "#8899aa", 0.15);

  const shield = MeshBuilder.CreateCylinder(`${id}_shield`, { height: 0.08, diameter: 0.42 }, scene);
  shield.position.set(-0.38, 1.05, 0.08);
  shield.rotation.z = Math.PI / 2;
  shield.parent = root;
  shield.material = armor;

  return armor;
}

function buildBehemoth(scene: Scene, id: string, root: TransformNode) {
  const mat = matIce(scene, `mobmat_${id}`, "#3a6070", 0.75);
  mat.diffuseColor = Color3.FromHexString("#2a5060");

  const body = MeshBuilder.CreateSphere(`${id}_core`, { diameter: 2.8, segments: 12 }, scene);
  body.position.y = 2.4;
  body.parent = root;
  body.material = mat;

  const chest = MeshBuilder.CreateBox(`${id}_chest`, { width: 2.2, height: 1.6, depth: 1.8 }, scene);
  chest.position.y = 2.2;
  chest.parent = root;
  chest.material = mat;

  for (const [side, x] of [["L", -1.5], ["R", 1.5]] as const) {
    const arm = MeshBuilder.CreateCapsule(`${id}_arm${side}`, { height: 1.4, radius: 0.45 }, scene);
    arm.position.set(x, 2.6, 0);
    arm.parent = root;
    arm.material = mat;
  }

  const head = MeshBuilder.CreatePolyhedron(`${id}_head`, { type: 2, size: 0.9 }, scene);
  head.position.set(0, 3.5, 0.6);
  head.parent = root;
  head.material = mat;

  for (let i = 0; i < 8; i++) {
    const spike = MeshBuilder.CreateCylinder(`${id}_spike${i}`, {
      height: 0.8 + Math.random() * 0.6,
      diameterTop: 0.02,
      diameterBottom: 0.14,
    }, scene);
    const angle = (i / 8) * Math.PI * 2;
    spike.position.set(Math.cos(angle) * 1.2, 3.2, Math.sin(angle) * 1.2);
    spike.parent = root;
    spike.material = matIce(scene, `spike_${id}_${i}`, "#4dd0e1", 0.8);
  }

  root.metadata = { mobMat: mat, isBoss: true };
  return mat;
}

function buildFrostCaptain(scene: Scene, id: string, root: TransformNode) {
  const mat = buildFrostSoldier(scene, id, root);
  root.scaling.setAll(1.12);
  mat.emissiveColor = Color3.FromHexString("#fbbf24").scale(0.28);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_captain", isElite: true };
  return mat;
}

function buildFrostAlphaWolf(scene: Scene, id: string, root: TransformNode) {
  const mat = buildIceWolf(scene, id, root);
  root.scaling.setAll(1.15);
  mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.35);
  mat.diffuseColor = Color3.Lerp(mat.diffuseColor, Color3.FromHexString("#8ad4ff"), 0.25);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_alpha_wolf", isElite: true };
  return mat;
}

function buildIceWraith(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_wraith`, { height: 2.2, radius: 0.35 }, scene);
  body.parent = root;
  const mat = matIce(scene, `wraith_${id}`, "#b8e8ff", 0.65);
  mat.alpha = 0.72;
  body.material = mat;
  const wisp = MeshBuilder.CreateSphere(`${id}_wisp`, { diameter: 0.5, segments: 8 }, scene);
  wisp.position.y = 1.4;
  wisp.parent = root;
  wisp.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "ice_wraith", isElite: true };
  return mat;
}

function buildFrostSentinel(scene: Scene, id: string, root: TransformNode) {
  const mat = buildFrostSoldier(scene, id, root);
  root.scaling.setAll(1.18);
  mat.emissiveColor = Color3.FromHexString("#7a9ab8").scale(0.22);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_sentinel", isElite: true };
  return mat;
}

function buildFrostWisp(scene: Scene, id: string, root: TransformNode) {
  const mat = matIce(scene, `wisp_${id}`, "#c8f0ff", 0.75);
  mat.alpha = 0.82;
  for (let i = 0; i < 3; i += 1) {
    const orb = MeshBuilder.CreateSphere(`${id}_wispOrb_${i}`, { diameter: 0.35 + i * 0.08, segments: 8 }, scene);
    orb.position.y = 0.6 + i * 0.25;
    orb.parent = root;
    orb.material = mat;
  }
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_wisp" };
  return mat;
}

function buildFrostBear(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_bearBody`, { height: 2.4, radius: 0.65 }, scene);
  body.parent = root;
  const mat = matFabric(scene, `bear_${id}`, "#5a7a9a", 0.12);
  mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.18);
  body.material = mat;
  const head = MeshBuilder.CreateSphere(`${id}_bearHead`, { diameter: 0.7, segments: 10 }, scene);
  head.position.set(0, 1.35, 0.35);
  head.parent = root;
  head.material = mat;
  root.scaling.setAll(1.08);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_bear", isElite: true };
  return mat;
}

function buildIceStalker(scene: Scene, id: string, root: TransformNode) {
  const mat = buildIceWolf(scene, id, root);
  root.scaling.setAll(0.92);
  mat.emissiveColor = Color3.FromHexString("#9ec8e8").scale(0.4);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "ice_stalker" };
  return mat;
}

function buildFrostShaman(scene: Scene, id: string, root: TransformNode) {
  const mat = buildIceWraith(scene, id, root);
  mat.emissiveColor = Color3.FromHexString("#7a68a8").scale(0.45);
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_shaman" };
  return mat;
}

function buildRimeGolem(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateBox(`${id}_golem`, { width: 1.4, height: 2.2, depth: 1.0 }, scene);
  body.position.y = 1.1;
  body.parent = root;
  const mat = matIce(scene, `golem_${id}`, "#b0c8d8", 0.35);
  body.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "rime_golem", isElite: true };
  return mat;
}

function buildSnowRaptor(scene: Scene, id: string, root: TransformNode) {
  const mat = buildIceWolf(scene, id, root);
  root.scaling.setAll(0.78);
  mat.diffuseColor = Color3.FromHexString("#d8e8f8");
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "snow_raptor" };
  return mat;
}

function buildFrostDrake(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_drakeBody`, { height: 2.8, radius: 0.55 }, scene);
  body.rotation.z = Math.PI / 2;
  body.position.y = 1.2;
  body.parent = root;
  const mat = matIce(scene, `drake_${id}`, "#88d0f0", 0.5);
  mat.emissiveColor = Color3.FromHexString("#6ec8ff").scale(0.35);
  body.material = mat;
  const wingL = MeshBuilder.CreateBox(`${id}_wingL`, { width: 1.6, height: 0.08, depth: 0.5 }, scene);
  wingL.position.set(-0.8, 1.5, 0);
  wingL.rotation.z = 0.4;
  wingL.parent = root;
  wingL.material = mat;
  const wingR = wingL.clone(`${id}_wingR`);
  wingR.position.x = 0.8;
  wingR.rotation.z = -0.4;
  wingR.parent = root;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_drake", isElite: true };
  return mat;
}

function buildGlacierSpecter(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateSphere(`${id}_specBody`, { diameter: 1.1, segments: 10 }, scene);
  body.position.y = 1.4;
  body.parent = root;
  const mat = matFabric(scene, `spec_${id}`, "#e0f4ff", 0.4);
  mat.emissiveColor = Color3.FromHexString("#ffffff").scale(0.4);
  mat.alpha = 0.75;
  body.material = mat;
  const tail = MeshBuilder.CreateCylinder(`${id}_specTail`, { height: 1.2, diameterTop: 0.05, diameterBottom: 0.35, tessellation: 6 }, scene);
  tail.position.set(0, 0.8, -0.35);
  tail.rotation.x = 0.5;
  tail.parent = root;
  tail.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "glacier_specter", isElite: true };
  return mat;
}

function buildAuroraBanshee(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateSphere(`${id}_banBody`, { diameter: 1.0, segments: 10 }, scene);
  body.position.y = 1.5;
  body.parent = root;
  const mat = matFabric(scene, `ban_${id}`, "#f0e8ff", 0.35);
  mat.emissiveColor = Color3.FromHexString("#d8b8ff").scale(0.55);
  mat.alpha = 0.78;
  body.material = mat;
  const veil = MeshBuilder.CreateCylinder(`${id}_banVeil`, { height: 1.6, diameterTop: 0.1, diameterBottom: 1.1, tessellation: 8 }, scene);
  veil.position.y = 1.2;
  veil.parent = root;
  veil.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "aurora_banshee", isElite: true };
  return mat;
}

function buildRimeHarbinger(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_harbBody`, { height: 2.4, radius: 0.38, tessellation: 8 }, scene);
  body.position.y = 1.2;
  body.parent = root;
  const mat = matMetal(scene, `harb_${id}`, "#a8c8e0", 0.3);
  mat.emissiveColor = Color3.FromHexString("#d0e8ff").scale(0.45);
  body.material = mat;
  const blade = MeshBuilder.CreateBox(`${id}_harbBlade`, { width: 0.12, height: 1.6, depth: 0.35 }, scene);
  blade.position.set(0.45, 1.3, 0);
  blade.parent = root;
  blade.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "rime_harbinger", isElite: true };
  return mat;
}

function buildVoidPhantom(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_voidBody`, { height: 2.3, radius: 0.34, tessellation: 8 }, scene);
  body.position.y = 1.15;
  body.parent = root;
  const mat = matFabric(scene, `void_${id}`, "#2a2040", 0.4);
  mat.emissiveColor = Color3.FromHexString("#8866cc").scale(0.55);
  mat.alpha = 0.78;
  body.material = mat;
  const hood = MeshBuilder.CreateSphere(`${id}_voidHood`, { diameter: 0.5, segments: 8 }, scene);
  hood.position.y = 2.15;
  hood.parent = root;
  hood.material = mat;
  const rift = MeshBuilder.CreateTorus(`${id}_voidRift`, { diameter: 0.9, thickness: 0.06, tessellation: 12 }, scene);
  rift.position.y = 1.2;
  rift.rotation.x = Math.PI / 2;
  rift.parent = root;
  rift.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "void_phantom", isElite: true };
  return mat;
}

function buildShatterColossus(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateBox(`${id}_colBody`, { width: 1.6, height: 2.6, depth: 1.2 }, scene);
  body.position.y = 1.3;
  body.parent = root;
  const mat = matMetal(scene, `col_${id}`, "#9ab8c8", 0.35);
  mat.emissiveColor = Color3.FromHexString("#c8e8ff").scale(0.4);
  body.material = mat;
  const shoulder = MeshBuilder.CreateBox(`${id}_colShoulder`, { width: 2.0, height: 0.45, depth: 0.9 }, scene);
  shoulder.position.y = 2.1;
  shoulder.parent = root;
  shoulder.material = mat;
  const crack = MeshBuilder.CreateBox(`${id}_colCrack`, { width: 0.08, height: 1.8, depth: 0.12 }, scene);
  crack.position.set(0.35, 1.4, 0.55);
  crack.parent = root;
  crack.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "shatter_colossus", isElite: true };
  return mat;
}

function buildRimeSovereign(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_sovBody`, { height: 2.5, radius: 0.4, tessellation: 10 }, scene);
  body.position.y = 1.25;
  body.parent = root;
  const mat = matMetal(scene, `sov_${id}`, "#d8f0ff", 0.45);
  mat.emissiveColor = Color3.FromHexString("#f4fcff").scale(0.6);
  body.material = mat;
  const crown = MeshBuilder.CreateCylinder(`${id}_sovCrown`, { height: 0.3, diameterTop: 0.5, diameterBottom: 0.7, tessellation: 8 }, scene);
  crown.position.y = 2.55;
  crown.parent = root;
  crown.material = mat;
  const spike = MeshBuilder.CreateCylinder(`${id}_sovSpike`, { height: 0.5, diameter: 0.12, tessellation: 6 }, scene);
  spike.position.y = 2.95;
  spike.parent = root;
  spike.material = mat;
  const mantle = MeshBuilder.CreateTorus(`${id}_sovMantle`, { diameter: 1.4, thickness: 0.07, tessellation: 16 }, scene);
  mantle.position.y = 1.6;
  mantle.rotation.x = Math.PI / 2;
  mantle.parent = root;
  mantle.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "rime_sovereign", isElite: true };
  return mat;
}

function buildAuroraRegent(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_regBody`, { height: 2.6, radius: 0.42, tessellation: 10 }, scene);
  body.position.y = 1.3;
  body.parent = root;
  const mat = matFabric(scene, `reg_${id}`, "#e8f8ff", 0.5);
  mat.emissiveColor = Color3.FromHexString("#f0f8ff").scale(0.65);
  mat.alpha = 0.9;
  body.material = mat;
  const halo = MeshBuilder.CreateTorus(`${id}_regHalo`, { diameter: 1.5, thickness: 0.06, tessellation: 18 }, scene);
  halo.position.y = 2.0;
  halo.rotation.x = Math.PI / 2;
  halo.parent = root;
  halo.material = mat;
  const prism = MeshBuilder.CreateBox(`${id}_regPrism`, { width: 0.35, height: 0.7, depth: 0.35 }, scene);
  prism.position.set(0, 2.55, 0.35);
  prism.rotation.y = Math.PI / 4;
  prism.parent = root;
  prism.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "aurora_regent", isElite: true };
  return mat;
}

function buildRegistryElite(scene: Scene, id: string, root: TransformNode, mobType: string, color: string) {
  const mat = matFabric(scene, `${id}_regMat`, color, 0.12);
  mat.emissiveColor = Color3.FromHexString(color).scale(0.35);
  const body = MeshBuilder.CreateCylinder(`${id}_body`, { height: 2.2, diameter: 0.9, tessellation: 8 }, scene);
  body.position.y = 1.1;
  body.parent = root;
  body.material = mat;
  const crown = MeshBuilder.CreateBox(`${id}_crown`, { width: 0.4, height: 0.5, depth: 0.4 }, scene);
  crown.position.y = 2.5;
  crown.rotation.y = Math.PI / 4;
  crown.parent = root;
  crown.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType, isElite: true };
  return mat;
}

function buildPermafrostArchon(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_archBody`, { height: 2.4, radius: 0.38, tessellation: 10 }, scene);
  body.position.y = 1.2;
  body.parent = root;
  const mat = matFabric(scene, `arch_${id}`, "#d0e8ff", 0.4);
  mat.emissiveColor = Color3.FromHexString("#e8f4ff").scale(0.55);
  mat.alpha = 0.88;
  body.material = mat;
  const mantle = MeshBuilder.CreateTorus(`${id}_archMantle`, { diameter: 1.3, thickness: 0.08, tessellation: 16 }, scene);
  mantle.position.y = 1.5;
  mantle.rotation.x = Math.PI / 2;
  mantle.parent = root;
  mantle.material = mat;
  const sigil = MeshBuilder.CreateDisc(`${id}_archSigil`, { radius: 0.35, tessellation: 12 }, scene);
  sigil.position.set(0, 1.55, 0.42);
  sigil.rotation.x = -Math.PI / 2;
  sigil.parent = root;
  sigil.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "permafrost_archon", isElite: true };
  return mat;
}

function buildGlacialTyrant(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateBox(`${id}_tyrBody`, { width: 1.7, height: 2.8, depth: 1.3 }, scene);
  body.position.y = 1.4;
  body.parent = root;
  const mat = matMetal(scene, `tyr_${id}`, "#b8d8f0", 0.4);
  mat.emissiveColor = Color3.FromHexString("#f0f8ff").scale(0.55);
  body.material = mat;
  const crown = MeshBuilder.CreateBox(`${id}_tyrCrown`, { width: 1.0, height: 0.35, depth: 0.8 }, scene);
  crown.position.y = 2.85;
  crown.parent = root;
  crown.material = mat;
  const spikeL = MeshBuilder.CreateCylinder(`${id}_tyrSpikeL`, { height: 0.9, diameter: 0.18, tessellation: 6 }, scene);
  spikeL.position.set(-0.55, 2.5, 0);
  spikeL.parent = root;
  spikeL.material = mat;
  const spikeR = spikeL.clone(`${id}_tyrSpikeR`);
  spikeR.position.x = 0.55;
  spikeR.parent = root;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "glacial_tyrant", isElite: true };
  return mat;
}

function buildFrostveilOracle(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_oraBody`, { height: 2.2, radius: 0.32, tessellation: 8 }, scene);
  body.position.y = 1.1;
  body.parent = root;
  const mat = matFabric(scene, `ora_${id}`, "#d8e8f8", 0.35);
  mat.emissiveColor = Color3.FromHexString("#e0f0ff").scale(0.5);
  mat.alpha = 0.85;
  body.material = mat;
  const hood = MeshBuilder.CreateSphere(`${id}_oraHood`, { diameter: 0.55, segments: 8 }, scene);
  hood.position.y = 2.15;
  hood.parent = root;
  hood.material = mat;
  const veil = MeshBuilder.CreateTorus(`${id}_oraVeil`, { diameter: 1.1, thickness: 0.05, tessellation: 14 }, scene);
  veil.position.y = 1.3;
  veil.rotation.x = Math.PI / 2;
  veil.parent = root;
  veil.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frostveil_oracle", isElite: true };
  return mat;
}

function buildFrostRevenant(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateCapsule(`${id}_revBody`, { height: 2.2, radius: 0.35, tessellation: 8 }, scene);
  body.position.y = 1.1;
  body.parent = root;
  const mat = matFabric(scene, `rev_${id}`, "#9ab8d0", 0.35);
  mat.emissiveColor = Color3.FromHexString("#c8e8ff").scale(0.35);
  mat.alpha = 0.82;
  body.material = mat;
  const hood = MeshBuilder.CreateSphere(`${id}_revHood`, { diameter: 0.55, segments: 8 }, scene);
  hood.position.y = 2.2;
  hood.parent = root;
  hood.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "frost_revenant", isElite: true };
  return mat;
}

function buildIceWarden(scene: Scene, id: string, root: TransformNode) {
  const body = MeshBuilder.CreateBox(`${id}_wardenBody`, { width: 1.5, height: 2.4, depth: 1.1 }, scene);
  body.position.y = 1.2;
  body.parent = root;
  const mat = matMetal(scene, `warden_${id}`, "#6a9ab8", 0.25);
  mat.emissiveColor = Color3.FromHexString("#88d0f0").scale(0.2);
  body.material = mat;
  const helm = MeshBuilder.CreateSphere(`${id}_wardenHelm`, { diameter: 0.7, segments: 8 }, scene);
  helm.position.y = 2.5;
  helm.parent = root;
  helm.material = mat;
  const shield = MeshBuilder.CreateBox(`${id}_wardenShield`, { width: 0.15, height: 1.4, depth: 0.9 }, scene);
  shield.position.set(0.85, 1.3, 0);
  shield.parent = root;
  shield.material = mat;
  root.metadata = { ...(root.metadata || {}), mobMat: mat, mobType: "ice_warden", isElite: true };
  return mat;
}

export function buildMobMesh(scene: Scene, id: string, mobType: string): TransformNode {
  const root = new TransformNode(`mob_${id}`, scene);
  let mobMat: StandardMaterial;

  if (mobType === "ice_wolf") mobMat = buildIceWolf(scene, id, root);
  else if (mobType === "frost_alpha_wolf") mobMat = buildFrostAlphaWolf(scene, id, root);
  else if (mobType === "frost_soldier") mobMat = buildFrostSoldier(scene, id, root);
  else if (mobType === "frost_captain") mobMat = buildFrostCaptain(scene, id, root);
  else if (mobType === "ice_wraith") mobMat = buildIceWraith(scene, id, root);
  else if (mobType === "frost_sentinel") mobMat = buildFrostSentinel(scene, id, root);
  else if (mobType === "frost_wisp") mobMat = buildFrostWisp(scene, id, root);
  else if (mobType === "frost_bear") mobMat = buildFrostBear(scene, id, root);
  else if (mobType === "ice_stalker") mobMat = buildIceStalker(scene, id, root);
  else if (mobType === "frost_shaman") mobMat = buildFrostShaman(scene, id, root);
  else if (mobType === "rime_golem") mobMat = buildRimeGolem(scene, id, root);
  else if (mobType === "snow_raptor") mobMat = buildSnowRaptor(scene, id, root);
  else if (mobType === "frost_drake") mobMat = buildFrostDrake(scene, id, root);
  else if (mobType === "ice_warden") mobMat = buildIceWarden(scene, id, root);
  else if (mobType === "frost_revenant") mobMat = buildFrostRevenant(scene, id, root);
  else if (mobType === "glacier_specter") mobMat = buildGlacierSpecter(scene, id, root);
  else if (mobType === "aurora_banshee") mobMat = buildAuroraBanshee(scene, id, root);
  else if (mobType === "rime_harbinger") mobMat = buildRimeHarbinger(scene, id, root);
  else if (mobType === "void_phantom") mobMat = buildVoidPhantom(scene, id, root);
  else if (mobType === "shatter_colossus") mobMat = buildShatterColossus(scene, id, root);
  else if (mobType === "frostveil_oracle") mobMat = buildFrostveilOracle(scene, id, root);
  else if (mobType === "glacial_tyrant") mobMat = buildGlacialTyrant(scene, id, root);
  else if (mobType === "permafrost_archon") mobMat = buildPermafrostArchon(scene, id, root);
  else if (mobType === "rime_sovereign") mobMat = buildRimeSovereign(scene, id, root);
  else if (mobType === "aurora_regent") mobMat = buildAuroraRegent(scene, id, root);
  else if (eliteMobById(mobType)) mobMat = buildRegistryElite(scene, id, root, mobType, eliteMobById(mobType)!.color);
  else if (mobType === "frostbound_behemoth") mobMat = buildBehemoth(scene, id, root);
  else {
    mobMat = matFabric(scene, `mobmat_${id}`, "#8899aa", 0.05);
    const fallback = MeshBuilder.CreateCapsule(`${id}_cap`, { height: 2, radius: 0.4 }, scene);
    fallback.parent = root;
    fallback.material = mobMat;
  }

  root.metadata = { ...(root.metadata || {}), mobMat, mobType };
  return root;
}

export function setMobAlpha(root: TransformNode, alpha: number) {
  root.getChildMeshes().forEach((m) => {
    const mat = m.material as StandardMaterial;
    if (mat) mat.alpha = alpha;
  });
}

export function flashMobHit(root: TransformNode, heavy = false) {
  const mats: StandardMaterial[] = [];
  const mobMat = root.metadata?.mobMat as StandardMaterial | undefined;
  if (mobMat) mats.push(mobMat);
  root.getChildMeshes().forEach((m) => {
    const mat = m.material as StandardMaterial;
    if (mat && !mats.includes(mat)) mats.push(mat);
  });
  const snapshots = mats.map((mat) => ({
    mat,
    emissive: mat.emissiveColor.clone(),
    diffuse: mat.diffuseColor.clone(),
  }));
  const flash = heavy ? 1 : 0.85;
  for (const { mat } of snapshots) {
    mat.emissiveColor = Color3.White().scale(flash);
    mat.diffuseColor = Color3.Lerp(mat.diffuseColor, Color3.White(), heavy ? 0.55 : 0.35);
  }
  // Impact squash/pop
  const baseSx = root.scaling.x;
  const baseSy = root.scaling.y;
  const baseSz = root.scaling.z;
  root.scaling.set(baseSx * 1.08, baseSy * 0.92, baseSz * 1.08);
  window.setTimeout(() => {
    root.scaling.set(baseSx, baseSy, baseSz);
    for (const { mat, emissive, diffuse } of snapshots) {
      mat.emissiveColor = emissive;
      mat.diffuseColor = diffuse;
    }
  }, heavy ? 110 : 90);
}

/** Soft dissolve toward the snow — call each frame after death starts. */
export function updateDeathDissolve(root: TransformNode, born: number, now: number, lifeMs = 900) {
  const u = Math.min(1, Math.max(0, (now - born) / lifeMs));
  const alpha = 1 - u;
  setMobAlpha(root, Math.max(0.02, alpha));
  const sink = u * 0.55;
  if (root.metadata?.deathBaseY === undefined) {
    root.metadata = { ...(root.metadata || {}), deathBaseY: root.position.y };
  }
  root.position.y = (root.metadata.deathBaseY as number) - sink;
  root.scaling.y = Math.max(0.15, (root.metadata?.baseScaleY as number ?? root.scaling.y) * (1 - u * 0.45));
  return u >= 1;
}

export function pulseBossEmissive(root: TransformNode, t: number, hpRatio = 1) {
  const mat = root.metadata?.mobMat as StandardMaterial | undefined;
  if (!mat) return;
  const enraged = hpRatio < 0.25;
  const pulse = (enraged ? 0.75 : 0.55) + Math.sin(t * (enraged ? 0.009 : 0.004)) * (enraged ? 0.45 : 0.35);
  mat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(pulse);
}

/** Elite pulse when below 35% HP (captains, alphas, sentinels). */
export function pulseEliteEmissive(root: TransformNode, t: number, hpRatio = 1, hex = "#fbbf24") {
  if (hpRatio >= 0.35) return;
  const mat = root.metadata?.mobMat as StandardMaterial | undefined;
  if (!mat) return;
  const pulse = 0.35 + Math.sin(t * 0.012) * 0.25;
  mat.emissiveColor = Color3.FromHexString(hex).scale(pulse);
}

/** Subtle idle breathe / sway — bobs visual child so server sync on root is unaffected */
export function animateMobIdle(root: TransformNode, t: number, mobType: string) {
  const phase = root.name.charCodeAt(root.name.length - 1) * 0.7;
  const bob = Math.sin(t * 0.0025 + phase) * (mobType === "frostbound_behemoth" ? 0.04 : 0.06);
  const visual = (root.metadata?.glbRoot as TransformNode | undefined) ?? root;
  if (visual !== root) {
    visual.position.y = (visual.metadata?.baseY as number ?? 0) + bob;
  }
  if (mobType === "ice_wolf" || mobType === "frost_alpha_wolf") {
    visual.rotation.y = (visual.metadata?.baseRotY as number ?? 0) + Math.sin(t * 0.001 + phase) * 0.08;
  }
  if (mobType === "frost_wisp") {
    visual.position.y = (visual.metadata?.baseY as number ?? 0) + bob * 1.8;
  }
}

const CLOTH_NAME = /cloak|robe|tabard|cape|skirt/i;

/** Wind sway on fabric meshes — stronger while moving. */
export function animateClothWind(root: TransformNode, moving: boolean, t: number) {
  const amp = moving ? 0.14 : 0.055;
  const speed = moving ? 0.009 : 0.0035;
  const phase = root.name.length * 0.37;
  root.getChildMeshes().forEach((mesh, i) => {
    if (!CLOTH_NAME.test(mesh.name) && !mesh.metadata?.cloth) return;
    const sway = Math.sin(t * speed + phase + i) * amp;
    const flutter = Math.sin(t * speed * 1.7 + phase) * amp * 0.45;
    mesh.rotation.x = sway * 0.35;
    mesh.rotation.z = flutter;
    // Slight trailing billow on cloaks
    if (/cloak|cape/i.test(mesh.name)) {
      mesh.rotation.x = sway;
      if (mesh.metadata?.baseZ === undefined) {
        mesh.metadata = { ...(mesh.metadata || {}), baseZ: mesh.position.z };
      }
      mesh.position.z = (mesh.metadata.baseZ as number) - Math.abs(sway) * 0.08;
    }
  });
}

const WEAPON_NAME = /weapon|staff|bow|blade|guard|cross|orb/i;

/** Cool metal/ice sheen pulse on equipped weapon meshes. Stronger frost when idle. */
export function animateWeaponSheen(root: TransformNode, t: number, idle = false) {
  const pulse = idle
    ? 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.003))
    : 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.004));
  const glint = idle
    ? 0.14 * Math.max(0, Math.sin(t * 0.008))
    : 0.08 * Math.max(0, Math.sin(t * 0.012));
  const frost = idle ? 0.06 + 0.05 * Math.max(0, Math.sin(t * 0.005 + 1.2)) : 0;
  root.getChildMeshes().forEach((m) => {
    if (!WEAPON_NAME.test(m.name)) return;
    const mat = m.material as StandardMaterial;
    if (!mat) return;
    if (mat.metadata?.baseEmissive === undefined) {
      mat.metadata = {
        ...(mat.metadata || {}),
        baseEmissive: mat.emissiveColor?.clone() ?? Color3.Black(),
      };
    }
    const base = mat.metadata.baseEmissive as Color3;
    mat.emissiveColor = base.scale(pulse).add(new Color3(
      glint * 0.7,
      glint * 1.05 + frost,
      glint * 1.35 + frost * 1.4,
    ));
    if (idle) {
      mat.specularColor = Color3.FromHexString("#c8e8ff").scale(0.55 + frost);
      mat.specularPower = 180 + frost * 400;
    }
  });
}

export function animateCharacterMove(root: TransformNode, moving: boolean, t: number) {
  animateClothWind(root, moving, t);
  animateWeaponSheen(root, t, !moving);
  if (!moving) {
    root.position.y = Math.sin(t * 0.002) * 0.015;
    return;
  }
  root.position.y = Math.abs(Math.sin(t * 0.012)) * 0.08;
}

const mountNodes = new WeakMap<TransformNode, TransformNode>();

export function setMountVisual(root: TransformNode, mountId: string, scene: Scene) {
  const existing = mountNodes.get(root);
  if (existing) {
    existing.dispose();
    mountNodes.delete(root);
  }
  if (mountId !== "dire_wolf_mount") {
    root.position.y = 0;
    return;
  }
  const mount = new TransformNode(`mount_${root.name}`, scene);
  const fur = matFabric(scene, `mountMat_${root.name}`, "#4a5568", 0.08);
  const body = MeshBuilder.CreateCapsule(`mount_body`, { height: 1.1, radius: 0.35 }, scene);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 0.55, 0);
  body.parent = mount;
  body.material = fur;
  const head = MeshBuilder.CreateSphere(`mount_head`, { diameter: 0.4, segments: 10 }, scene);
  head.position.set(0.65, 0.6, 0);
  head.parent = mount;
  head.material = fur;
  for (const [i, x] of [[0, 0.35], [1, -0.35], [2, 0.35], [3, -0.35]] as const) {
    const leg = MeshBuilder.CreateCylinder(`mount_leg${i}`, { height: 0.42, diameter: 0.12 }, scene);
    leg.position.set(x, 0.21, i < 2 ? 0.2 : -0.2);
    leg.parent = mount;
    leg.material = fur;
  }
  mount.parent = root;
  mount.position.y = -0.15;
  root.position.y = 0.35;
  mountNodes.set(root, mount);
}

export function applyEmotePose(root: TransformNode, t: number) {
  root.rotation.x = Math.sin(t * 0.012) * 0.12;
  root.scaling.y = (root.metadata?.baseScaleY as number ?? 1) * (1 + Math.sin(t * 0.015) * 0.08);
}
