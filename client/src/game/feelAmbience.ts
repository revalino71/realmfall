import {
  Scene,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Vector3,
  TransformNode,
  type AbstractMesh,
} from "@babylonjs/core";
import {
  FEEL_PROP_COUNT,
  getFeelProp,
  type FeelPropDef,
  type FeelKind,
  type FeelSfx,
} from "./feelCatalog.js";

const CELL = 16;
const MAX_LIVE = 96;
const AUDIO_CELL_RADIUS = 1;

export interface FeelLiveRefs {
  root: TransformNode;
  mover: TransformNode;
  meshes: AbstractMesh[];
  nextCueAt: number;
  cueUntil: number;
}

export interface FeelAmbienceRefs {
  live: Map<number, FeelLiveRefs>;
  nextAudioAt: Float64Array;
  cueUntil: Float64Array;
  playerX: number;
  playerZ: number;
}

export interface FeelWashLayer {
  opacity: number;
  h1: [number, number, number];
  h2: [number, number, number];
}

const SFX_FREQ: Record<FeelSfx, { freq: number; type: BiquadFilterType }> = {
  knead: { freq: 400, type: "lowpass" },
  twist: { freq: 700, type: "bandpass" },
  clack: { freq: 900, type: "bandpass" },
  thud: { freq: 500, type: "lowpass" },
  clink: { freq: 1800, type: "bandpass" },
  bobble: { freq: 600, type: "bandpass" },
  slosh: { freq: 350, type: "lowpass" },
  settle: { freq: 280, type: "lowpass" },
  rattle: { freq: 1200, type: "bandpass" },
  sift: { freq: 1500, type: "bandpass" },
  groan: { freq: 200, type: "lowpass" },
  chip: { freq: 2200, type: "bandpass" },
  tug: { freq: 500, type: "bandpass" },
  scrape: { freq: 800, type: "bandpass" },
  tap: { freq: 1000, type: "bandpass" },
  skim: { freq: 1100, type: "bandpass" },
  shake: { freq: 1400, type: "bandpass" },
  chop: { freq: 900, type: "bandpass" },
  grind: { freq: 450, type: "bandpass" },
  thrust: { freq: 650, type: "bandpass" },
  whirr: { freq: 750, type: "bandpass" },
  snap: { freq: 1300, type: "bandpass" },
  slide: { freq: 550, type: "bandpass" },
  cinch: { freq: 600, type: "bandpass" },
  plunk: { freq: 300, type: "lowpass" },
  hiss: { freq: 900, type: "bandpass" },
  creak: { freq: 350, type: "lowpass" },
  clang: { freq: 1600, type: "bandpass" },
  flutter: { freq: 1100, type: "bandpass" },
};

const grid = new Map<string, number[]>();
let gridBuilt = false;

function cellKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

function ensureGrid() {
  if (gridBuilt) return;
  for (let i = 0; i < FEEL_PROP_COUNT; i++) {
    const p = getFeelProp(i);
    const cx = Math.floor(p.x / CELL);
    const cz = Math.floor(p.z / CELL);
    const k = cellKey(cx, cz);
    let bucket = grid.get(k);
    if (!bucket) {
      bucket = [];
      grid.set(k, bucket);
    }
    bucket.push(i);
  }
  gridBuilt = true;
}

function indicesNear(x: number, z: number, cellRadius: number): number[] {
  ensureGrid();
  const cx = Math.floor(x / CELL);
  const cz = Math.floor(z / CELL);
  const out: number[] = [];
  for (let dx = -cellRadius; dx <= cellRadius; dx++) {
    for (let dz = -cellRadius; dz <= cellRadius; dz++) {
      const bucket = grid.get(cellKey(cx + dx, cz + dz));
      if (bucket) out.push(...bucket);
    }
  }
  return out;
}

function rotY(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return (h % 100) / 50 - 1;
}

function buildGeo(
  scene: Scene,
  def: FeelPropDef,
  root: TransformNode,
  mover: TransformNode,
  mats: {
    wood: StandardMaterial;
    steel: StandardMaterial;
    soft: StandardMaterial;
    accent: StandardMaterial;
  },
): AbstractMesh[] {
  const meshes: AbstractMesh[] = [];
  const id = def.id;
  const kind: FeelKind = def.kind;
  const add = (m: AbstractMesh) => {
    m.isPickable = false;
    meshes.push(m);
  };

  if (kind === "probe") {
    const a = MeshBuilder.CreateCylinder(`${id}Shaft`, { height: 1.4, diameter: 0.03, tessellation: 6 }, scene);
    a.position.y = 0.7;
    a.rotation.z = 0.15;
    a.parent = mover;
    a.material = mats.steel;
    add(a);
    return meshes;
  }

  if (kind === "coil" || kind === "prusik") {
    for (let i = 0; i < 3; i++) {
      const l = MeshBuilder.CreateTorus(`${id}Loop_${i}`, {
        diameter: 0.35 - i * 0.04,
        thickness: 0.05,
        tessellation: 10,
      }, scene);
      l.position.y = 0.08 + i * 0.06;
      l.rotation.x = Math.PI / 2;
      l.parent = root;
      l.material = mats.soft;
      add(l);
    }
    const e = MeshBuilder.CreateCylinder(`${id}End`, { height: 0.25, diameter: 0.03, tessellation: 6 }, scene);
    e.position.set(0.2, 0.2, 0);
    e.parent = mover;
    e.material = mats.soft;
    add(e);
    return meshes;
  }

  const a = MeshBuilder.CreateBox(`${id}Base`, { width: 0.32, height: 0.14, depth: 0.28 }, scene);
  a.position.y = 0.18;
  a.parent = root;
  a.material = mats.wood;
  add(a);
  const b = MeshBuilder.CreateCylinder(`${id}MoverBit`, { height: 0.22, diameter: 0.06, tessellation: 6 }, scene);
  b.position.y = 0.36;
  b.parent = mover;
  b.material = kind === "kettle" || kind === "lantern" ? mats.accent : mats.steel;
  add(b);
  return meshes;
}

function makeMats(scene: Scene, id: string) {
  const wood = new StandardMaterial(`${id}WoodMat`, scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial(`${id}SteelMat`, scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const soft = new StandardMaterial(`${id}SoftMat`, scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial(`${id}AccentMat`, scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  return { wood, steel, soft, accent };
}

function spawnOne(scene: Scene, idx: number): FeelLiveRefs {
  const def = getFeelProp(idx);
  const mats = makeMats(scene, def.id);
  const root = new TransformNode(`${def.id}Root`, scene);
  root.position = new Vector3(def.x, 0.05, def.z);
  root.rotation.y = rotY(def.id);
  const mover = new TransformNode(`${def.id}Mover`, scene);
  mover.parent = root;
  const meshes = buildGeo(scene, def, root, mover, mats);
  return {
    root,
    mover,
    meshes,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  };
}

function disposeOne(live: FeelLiveRefs) {
  for (const m of live.meshes) m.dispose();
  live.mover.dispose();
  live.root.dispose();
}

export function createFeelAmbience(_scene: Scene): FeelAmbienceRefs {
  ensureGrid();
  const n = FEEL_PROP_COUNT;
  const nextAudioAt = new Float64Array(n);
  const cueUntil = new Float64Array(n);
  const now = performance.now();
  for (let i = 0; i < n; i++) {
    nextAudioAt[i] = now + 2000 + Math.random() * 6000;
    cueUntil[i] = 0;
  }
  return {
    live: new Map(),
    nextAudioAt,
    cueUntil,
    playerX: 0,
    playerZ: 0,
  };
}

function updateLiveProp(refs: FeelLiveRefs, def: FeelPropDef, t: number, dist: number): boolean {
  let cue = false;
  const now = performance.now();
  if (dist >= def.hear) {
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }
  if (now >= refs.nextCueAt) {
    refs.cueUntil = now + def.cueMs;
    refs.nextCueAt = now + def.gap0 + Math.random() * (def.gap1 - def.gap0);
    if (dist < def.near) cue = true;
  }
  if (now < refs.cueUntil) {
    const u = 1 - (refs.cueUntil - now) / def.cueMs;
    refs.mover.rotation.z = Math.sin(u * Math.PI * 5) * 0.25 * (1 - u);
    refs.mover.position.y = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    refs.mover.rotation.y = Math.sin(u * Math.PI * 4) * 0.2 * (1 - u);
  } else {
    refs.mover.rotation.z = Math.sin(t * 0.001) * 0.04;
    refs.mover.position.y = 0;
    refs.mover.rotation.y = Math.sin(t * 0.0008) * 0.05;
  }
  return cue;
}

export function updateFeelAmbience(
  refs: FeelAmbienceRefs,
  scene: Scene,
  t: number,
  playerX: number,
  playerZ: number,
): void {
  refs.playerX = playerX;
  refs.playerZ = playerZ;
  const nearby = indicesNear(playerX, playerZ, 2);
  const want = new Set<number>();
  const scored: { i: number; d: number }[] = [];
  for (const i of nearby) {
    const p = getFeelProp(i);
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    if (d < p.hear + 6) scored.push({ i, d });
  }
  scored.sort((a, b) => a.d - b.d);
  for (let k = 0; k < scored.length && k < MAX_LIVE; k++) want.add(scored[k].i);

  for (const [i, live] of [...refs.live.entries()]) {
    if (!want.has(i)) {
      disposeOne(live);
      refs.live.delete(i);
    }
  }
  for (const i of want) {
    if (!refs.live.has(i)) refs.live.set(i, spawnOne(scene, i));
  }
  for (const [i, live] of refs.live) {
    const p = getFeelProp(i);
    const d = Math.hypot(playerX - p.x, playerZ - p.z);
    const cued = updateLiveProp(live, p, t, d);
    if (cued) refs.cueUntil[i] = performance.now() + p.cueMs;
  }
}

let feelAudioCtx: AudioContext | null = null;

function feelAc(): AudioContext {
  if (!feelAudioCtx) feelAudioCtx = new AudioContext();
  return feelAudioCtx;
}

function playFeelCue(def: FeelPropDef, gainScale: number, untilArr: Float64Array, idx: number) {
  try {
    const c = feelAc();
    const now = c.currentTime;
    untilArr[idx] = performance.now() + def.cueMs;
    const dur = def.cueMs / 1000;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const hit = Math.sin(t * Math.PI * 6) * Math.pow(1 - t, 1.8) * 0.5;
      const noise = (Math.random() * 2 - 1) * 0.3 * Math.pow(1 - t, 1.5);
      data[i] = hit + noise;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    const conf = SFX_FREQ[def.sfx];
    filt.type = conf.type;
    filt.Q.value = 0.8;
    filt.frequency.value = conf.freq + Math.random() * 200;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch {
    /* audio blocked */
  }
}

let sharedFeel: FeelAmbienceRefs | null = null;

export function bindFeelAmbienceAudio(refs: FeelAmbienceRefs | null) {
  sharedFeel = refs;
}

export function tickFeelAudio(playerX: number, playerZ: number) {
  const refs = sharedFeel;
  if (!refs) return;
  const now = performance.now();
  const nearby = indicesNear(playerX, playerZ, AUDIO_CELL_RADIUS);
  for (const i of nearby) {
    const p = getFeelProp(i);
    const dist = Math.hypot(playerX - p.x, playerZ - p.z);
    if (dist < p.near && now >= refs.nextAudioAt[i]) {
      playFeelCue(p, Math.max(0.4, 1 - dist / p.near), refs.cueUntil, i);
      refs.nextAudioAt[i] = now + p.gap0 + Math.random() * (p.gap1 - p.gap0);
    } else if (dist >= p.near && refs.nextAudioAt[i] < now) {
      refs.nextAudioAt[i] = now + 3200 + Math.random() * 5000;
    }
  }
}

export function resetFeelAudio() {
  if (!sharedFeel) return;
  const now = performance.now();
  for (let i = 0; i < sharedFeel.nextAudioAt.length; i++) {
    sharedFeel.nextAudioAt[i] = now + 2000 + Math.random() * 4000;
    sharedFeel.cueUntil[i] = 0;
  }
}

export function feelWashLayers(playerX: number, playerZ: number, maxLayers = 3): FeelWashLayer[] {
  const refs = sharedFeel;
  const now = performance.now();
  const scored: FeelWashLayer[] = [];
  const nearby = indicesNear(playerX, playerZ, AUDIO_CELL_RADIUS);
  for (const i of nearby) {
    const p = getFeelProp(i);
    const dist = Math.hypot(playerX - p.x, playerZ - p.z);
    const range = Math.max(1, p.hear - 4);
    const prox = dist < range ? 1 - dist / range : 0;
    const cueLeft = refs ? refs.cueUntil[i] - now : 0;
    const cue = cueLeft > 0 ? Math.min(1, cueLeft / p.cueMs) : 0;
    const opacity = Math.max(cue, prox * 0.3);
    if (opacity > 0.12) {
      scored.push({ opacity, h1: p.h1, h2: p.h2 });
    }
  }
  scored.sort((a, b) => b.opacity - a.opacity);
  return scored.slice(0, maxLayers);
}

export function feelCatalogCount(): number {
  return FEEL_PROP_COUNT;
}
