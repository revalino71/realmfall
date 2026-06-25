import {
  TransformNode,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Scene,
  Mesh,
  Vector3,
} from "@babylonjs/core";
import { theme, type CharacterClass, SHOP_BY_ID } from "@realmfall/shared";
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
  } else if (classId === "mage") {
    const hood = MeshBuilder.CreateCylinder(`${id}_hood`, { height: 0.35, diameterTop: 0.08, diameterBottom: 0.48 }, scene);
    hood.position.y = 1.78;
    hood.parent = root;
    hood.material = bodyMat;
    const robe = MeshBuilder.CreateCylinder(`${id}_robe`, { height: 0.5, diameter: 0.62 }, scene);
    robe.position.y = 0.72;
    robe.parent = root;
    robe.material = bodyMat;
  } else if (classId === "rogue") {
    const cloak = MeshBuilder.CreateBox(`${id}_cloak`, { width: 0.02, height: 0.95, depth: 0.55 }, scene);
    cloak.position.set(0, 1.02, -0.18);
    cloak.parent = root;
    cloak.material = matFabric(scene, `${id}_cloakMat`, "#3a4555", 0.05);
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
  } else if (classId === "healer") {
    const tabard = MeshBuilder.CreateBox(`${id}_tabard`, { width: 0.38, height: 0.55, depth: 0.06 }, scene);
    tabard.position.set(0, 1.0, 0.2);
    tabard.parent = root;
    tabard.material = matFabric(scene, `${id}_tabardMat`, "#ffffff", 0.06);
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

export function applyCharacterLook(
  root: TransformNode,
  classId: string,
  skinId?: string,
  weaponId?: string,
) {
  const item = skinId ? SHOP_BY_ID[skinId as keyof typeof SHOP_BY_ID] : undefined;
  const hex = item?.color || theme.class[classId as CharacterClass] || theme.class.warrior;
  const appearance = classAppearance(classId as CharacterClass);
  applyCharacterColor(root, hex, item ? 0.2 : appearance.emissive);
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

export function buildMobMesh(scene: Scene, id: string, mobType: string): TransformNode {
  const root = new TransformNode(`mob_${id}`, scene);
  let mobMat: StandardMaterial;

  if (mobType === "ice_wolf") mobMat = buildIceWolf(scene, id, root);
  else if (mobType === "frost_soldier") mobMat = buildFrostSoldier(scene, id, root);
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

export function pulseBossEmissive(root: TransformNode, t: number) {
  const mat = root.metadata?.mobMat as StandardMaterial | undefined;
  if (!mat) return;
  const pulse = 0.55 + Math.sin(t * 0.004) * 0.35;
  mat.emissiveColor = Color3.FromHexString(theme.world.rift).scale(pulse);
}

/** Subtle idle breathe / sway — bobs visual child so server sync on root is unaffected */
export function animateMobIdle(root: TransformNode, t: number, mobType: string) {
  const phase = root.name.charCodeAt(root.name.length - 1) * 0.7;
  const bob = Math.sin(t * 0.0025 + phase) * (mobType === "frostbound_behemoth" ? 0.04 : 0.06);
  const visual = (root.metadata?.glbRoot as TransformNode | undefined) ?? root;
  if (visual !== root) {
    visual.position.y = (visual.metadata?.baseY as number ?? 0) + bob;
  }
  if (mobType === "ice_wolf") {
    visual.rotation.y = (visual.metadata?.baseRotY as number ?? 0) + Math.sin(t * 0.001 + phase) * 0.08;
  }
}

export function animateCharacterMove(root: TransformNode, moving: boolean, t: number) {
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
