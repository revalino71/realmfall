import type { CharacterClass } from "@realmfall/shared";
import { OUTSKIRTS_MIN_Z } from "@realmfall/shared";

type SfxType = "hit" | "kill" | "levelUp" | "loot" | "heal";

let ctx: AudioContext | null = null;
let ambientNodes: { osc: OscillatorNode; gain: GainNode }[] | null = null;
let windNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;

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

/** Shift wind/drone intensity by world zone (z axis). */
export function updateZoneAmbience(playerZ: number) {
  if (!windNode || !ambientNodes) return;
  try {
    const c = ac();
    const hub = playerZ > -20 && playerZ < 38 ? 1 : 0;
    const rift = playerZ < -32 ? 1 : 0;
    const outskirts = playerZ > OUTSKIRTS_MIN_Z ? 1 : 0;

    const windTarget = 0.012 + rift * 0.022 + outskirts * 0.012;
    const windCutoff = 320 + hub * 120 - rift * 80 + outskirts * 40;
    windNode.gain.gain.setTargetAtTime(windTarget, c.currentTime, 0.4);
    windNode.filter.frequency.setTargetAtTime(windCutoff, c.currentTime, 0.4);

    const droneGain = 0.006 + rift * 0.008 + outskirts * 0.004;
    ambientNodes[0]?.gain.gain.setTargetAtTime(droneGain, c.currentTime, 0.5);
    const droneFreq = 55 + rift * 18 + outskirts * 8;
    ambientNodes[0]?.osc.frequency.setTargetAtTime(droneFreq, c.currentTime, 0.5);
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
}

export function playSfx(type: SfxType) {
  resumeAudio();
  switch (type) {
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
