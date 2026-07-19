import type { CharacterClass } from "@realmfall/shared";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

type SfxType = "hit" | "kill" | "levelUp" | "loot" | "heal" | "zone" | "boss" | "epic" | "step";

let ctx: AudioContext | null = null;
let ambientNodes: { osc: OscillatorNode; gain: GainNode }[] | null = null;
let windNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;
let nextHowlAt = 0;

function ac(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function tone(freq: number, duration: number, type: OscillatorType = "sine", gain = 0.08) {
  try {
    const c = ac();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + duration);
  } catch {
    // audio blocked until user gesture
  }
}

function createWind(c: AudioContext) {
  const bufferSize = 2 * c.sampleRate;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 380;
  const gain = c.createGain();
  gain.gain.value = 0.018;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  return { src, gain, filter };
}

export function resumeAudio() {
  try {
    void ac().resume();
  } catch { /* ignore */ }
}

export function startAmbient() {
  if (ambientNodes) return;
  try {
    const c = ac();
    void c.resume();
    ambientNodes = [
      { freq: 55, gain: 0.012, type: "sine" as OscillatorType },
      { freq: 82.5, gain: 0.008, type: "sine" as OscillatorType },
      { freq: 110, gain: 0.006, type: "triangle" as OscillatorType },
    ].map(({ freq, gain, type }) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.value = gain;
      osc.connect(g);
      g.connect(c.destination);
      osc.start();
      return { osc, gain: g };
    });
    windNode = createWind(c);
  } catch { /* ignore */ }
}

/** Distant wolf-like howl — soft descending gliss for wild zones. */
function playDistantHowl(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.35);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420;
    filter.Q.value = 2.2;
    filter.connect(master);

    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(280, now);
    fund.frequency.exponentialRampToValueAtTime(165, now + 2.4);
    const fundG = c.createGain();
    fundG.gain.value = 0.35;
    fund.connect(fundG);
    fundG.connect(filter);

    const harm = c.createOscillator();
    harm.type = "triangle";
    harm.frequency.setValueAtTime(420, now);
    harm.frequency.exponentialRampToValueAtTime(248, now + 2.4);
    const harmG = c.createGain();
    harmG.gain.value = 0.18;
    harm.connect(harmG);
    harmG.connect(filter);

    fund.start(now);
    harm.start(now);
    fund.stop(now + 2.9);
    harm.stop(now + 2.9);
  } catch { /* audio blocked */ }
}

/** Shift wind/drone intensity by world zone. */
export function updateZoneAmbience(playerX: number, playerZ: number) {
  if (!windNode || !ambientNodes) return;
  try {
    const c = ac();
    const hub = playerZ > -20 && playerZ < 38 ? 1 : 0;
    const rift = playerZ < -32 ? 1 : 0;
    const outskirts = playerZ > OUTSKIRTS_MIN_Z ? 1 : 0;
    const glacier = playerX < -40 && playerZ > 45 ? 1 : 0;
    const lake = playerX > 48 && playerZ > 40 && playerZ < 78 ? 1 : 0;

    const windTarget = 0.012 + rift * 0.022 + outskirts * 0.012 + glacier * 0.02 + lake * 0.008;
    const windCutoff = 320 + hub * 120 - rift * 80 + outskirts * 40 + glacier * 90;
    windNode.gain.gain.setTargetAtTime(windTarget, c.currentTime, 0.4);
    windNode.filter.frequency.setTargetAtTime(windCutoff, c.currentTime, 0.4);

    const droneGain = 0.006 + rift * 0.008 + outskirts * 0.004 + glacier * 0.005;
    ambientNodes[0]?.gain.gain.setTargetAtTime(droneGain, c.currentTime, 0.5);
    const droneFreq = 55 + rift * 18 + outskirts * 8 + glacier * 12;
    ambientNodes[0]?.osc.frequency.setTargetAtTime(droneFreq, c.currentTime, 0.5);

    // Occasional distant howl in wild snow zones (not hub/rift)
    const wild = outskirts || glacier || lake;
    if (wild && performance.now() >= nextHowlAt) {
      const vol = 0.55 + outskirts * 0.25 + glacier * 0.35;
      playDistantHowl(vol);
      nextHowlAt = performance.now() + 28_000 + Math.random() * 45_000;
    } else if (!wild && nextHowlAt < performance.now()) {
      // Reset timer so howl can fire soon after entering wilds
      nextHowlAt = performance.now() + 8_000 + Math.random() * 12_000;
    }
  } catch { /* ignore */ }
}

export function stopAmbient() {
  ambientNodes?.forEach(({ osc }) => {
    try { osc.stop(); } catch { /* already stopped */ }
  });
  ambientNodes = null;
  if (windNode) {
    try { windNode.src.stop(); } catch { /* ignore */ }
    windNode = null;
  }
  nextHowlAt = 0;
}

function snowCrunch() {
  try {
    const c = ac();
    const dur = 0.07;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = 1 - i / data.length;
      data[i] = (Math.random() * 2 - 1) * env * env * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400 + Math.random() * 600;
    filter.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0.045;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();
  } catch { /* audio blocked */ }
}

export function playSfx(type: SfxType) {
  resumeAudio();
  switch (type) {
    case "step":
      snowCrunch();
      break;
    case "hit":
      tone(180, 0.08, "square", 0.05);
      break;
    case "kill":
      tone(440, 0.12, "sine", 0.07);
      setTimeout(() => tone(660, 0.15, "sine", 0.06), 80);
      break;
    case "levelUp":
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.2, "sine", 0.08), i * 100));
      break;
    case "loot":
      tone(880, 0.1, "triangle", 0.06);
      setTimeout(() => tone(1100, 0.12, "triangle", 0.05), 60);
      break;
    case "heal":
      tone(330, 0.2, "sine", 0.06);
      break;
    case "zone":
      tone(196, 0.18, "sine", 0.045);
      setTimeout(() => tone(294, 0.22, "triangle", 0.035), 90);
      break;
    case "boss":
      tone(82, 0.35, "sawtooth", 0.07);
      setTimeout(() => tone(55, 0.4, "sine", 0.06), 120);
      break;
    case "epic":
      [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.25, "sine", 0.07), i * 80));
      break;
  }
}

export function classAppearance(classId: CharacterClass): { emissive: number; height: number } {
  const map: Record<CharacterClass, { emissive: number; height: number }> = {
    warrior: { emissive: 0.05, height: 2.2 },
    mage: { emissive: 0.35, height: 1.9 },
    rogue: { emissive: 0.1, height: 2.0 },
    healer: { emissive: 0.25, height: 2.0 },
    ranger: { emissive: 0.12, height: 2.05 },
  };
  return map[classId] ?? map.warrior;
}
