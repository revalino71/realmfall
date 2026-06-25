import { Scene, TransformNode, AssetContainer, SceneLoader, AbstractMesh, AnimationGroup } from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import type { CharacterClass } from "@realmfall/shared";

interface ModelConfig {
  url: string;
  scale: number;
  yOffset?: number;
  rotationY?: number;
}

export interface GlbInstanceMeta {
  glbLoaded: boolean;
  glbRoot: TransformNode;
  animationGroups: AnimationGroup[];
  currentAnim?: string;
  animToken?: number;
}

/** Prefer soldier/robot when present; fall back to bundled samples. */

const MOB_MODELS: Partial<Record<string, ModelConfig>> = {
  ice_wolf: { url: "/models/fox.glb", scale: 0.022, yOffset: 0, rotationY: Math.PI },
  frost_soldier: { url: "/models/soldier.glb", scale: 0.009, yOffset: 0, rotationY: 0 },
  frostbound_behemoth: { url: "/models/knight.glb", scale: 1.35, yOffset: 0, rotationY: 0 },
};

/** Per-class player silhouettes — swap GLBs in public/models/ and tune scale here. */
const CLASS_MODELS: Record<CharacterClass, ModelConfig> = {
  warrior: { url: "/models/soldier.glb", scale: 0.009, yOffset: 0, rotationY: 0 },
  ranger: { url: "/models/soldier.glb", scale: 0.0085, yOffset: 0, rotationY: 0 },
  mage: { url: "/models/robot.glb", scale: 0.45, yOffset: 0, rotationY: Math.PI },
  rogue: { url: "/models/character.glb", scale: 1.0, yOffset: 0, rotationY: Math.PI },
  healer: { url: "/models/character.glb", scale: 1.0, yOffset: 0, rotationY: Math.PI },
};

const FALLBACK_MOB: Partial<Record<string, ModelConfig>> = {
  frost_soldier: { url: "/models/knight.glb", scale: 0.9, yOffset: 0, rotationY: 0 },
};

const FALLBACK_CLASS: Record<CharacterClass, ModelConfig> = {
  warrior: { url: "/models/knight.glb", scale: 0.9, yOffset: 0, rotationY: 0 },
  ranger: { url: "/models/knight.glb", scale: 0.85, yOffset: 0, rotationY: 0 },
  mage: { url: "/models/character.glb", scale: 1.0, yOffset: 0, rotationY: Math.PI },
  rogue: { url: "/models/character.glb", scale: 1.0, yOffset: 0, rotationY: Math.PI },
  healer: { url: "/models/character.glb", scale: 1.0, yOffset: 0, rotationY: Math.PI },
};

const containerCache = new Map<string, AssetContainer>();
const loading = new Map<string, Promise<AssetContainer>>();
const resolvedUrlCache = new Map<string, string>();

async function resolveModelUrl(url: string, fallback: string): Promise<string> {
  const key = `${url}|${fallback}`;
  const cached = resolvedUrlCache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch(url, { method: "HEAD" });
    const resolved = res.ok ? url : fallback;
    resolvedUrlCache.set(key, resolved);
    return resolved;
  } catch {
    resolvedUrlCache.set(key, fallback);
    return fallback;
  }
}

async function loadContainer(scene: Scene, url: string): Promise<AssetContainer> {
  const cached = containerCache.get(url);
  if (cached) return cached;

  let pending = loading.get(url);
  if (!pending) {
    pending = SceneLoader.LoadAssetContainerAsync("", url, scene).then((c) => {
      containerCache.set(url, c);
      loading.delete(url);
      return c;
    });
    loading.set(url, pending);
  }
  return pending;
}

function hideProcedural(root: TransformNode) {
  root.getChildMeshes(false).forEach((m) => { m.isVisible = false; });
}

function applyConfig(node: TransformNode, cfg: ModelConfig) {
  node.scaling.setAll(cfg.scale);
  node.rotation.y = cfg.rotationY ?? 0;
  node.position.y = cfg.yOffset ?? 0;
}

/** Attach a cached GLB under an existing root; hides procedural placeholder meshes. */
export async function upgradeWithGlb(
  root: TransformNode,
  scene: Scene,
  cfg: ModelConfig,
  tag: string,
  fallback?: ModelConfig,
): Promise<boolean> {
  if (root.metadata?.glbLoaded) return true;
  const primaryUrl = cfg.url;
  const url = fallback ? await resolveModelUrl(primaryUrl, fallback.url) : primaryUrl;
  const appliedCfg = url === primaryUrl ? cfg : { ...fallback!, url };

  try {
    const container = await loadContainer(scene, url);
    const inst = container.instantiateModelsToScene(
      (name) => `${tag}_${name}_${Date.now()}`,
      false,
    );
    if (!inst.rootNodes.length) return false;

    const glbRoot = inst.rootNodes[0] as TransformNode;
    glbRoot.parent = root;
    applyConfig(glbRoot, appliedCfg);
    glbRoot.metadata = { baseY: glbRoot.position.y, baseRotY: glbRoot.rotation.y };

    inst.rootNodes.forEach((n) => {
      n.getChildMeshes(false).forEach((m: AbstractMesh) => {
        m.receiveShadows = true;
      });
    });

    hideProcedural(root);
    root.metadata = {
      ...root.metadata,
      glbLoaded: true,
      glbRoot,
      animationGroups: inst.animationGroups,
      currentAnim: "",
      modelUrl: url,
    };
    return true;
  } catch (e) {
    console.warn(`GLB load failed (${url}):`, e);
    return false;
  }
}

export function upgradeMobWithGlb(root: TransformNode, scene: Scene, mobType: string, id: string) {
  const cfg = MOB_MODELS[mobType];
  if (!cfg) return Promise.resolve(false);
  const fb = FALLBACK_MOB[mobType];
  return upgradeWithGlb(root, scene, cfg, `mob_${id}`, fb);
}

export function upgradeCharacterWithGlb(root: TransformNode, scene: Scene, id: string, classId?: CharacterClass) {
  const cls = classId ?? "warrior";
  const cfg = CLASS_MODELS[cls];
  const fb = FALLBACK_CLASS[cls];
  return upgradeWithGlb(root, scene, cfg, `char_${id}`, fb);
}

/** Pre-warm model cache during loading screen */
export async function preloadModels(scene: Scene) {
  const urls = new Set<string>();
  Object.values(MOB_MODELS).forEach((c) => { if (c) urls.add(c.url); });
  Object.values(FALLBACK_MOB).forEach((c) => { if (c) urls.add(c.url); });
  Object.values(CLASS_MODELS).forEach((c) => urls.add(c.url));
  Object.values(FALLBACK_CLASS).forEach((c) => urls.add(c.url));
  await Promise.allSettled([...urls].map((url) => loadContainer(scene, url)));
}

export { CLASS_MODELS, MOB_MODELS };
