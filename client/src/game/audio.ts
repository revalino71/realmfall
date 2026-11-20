import type { CharacterClass } from "@realmfall/shared";
import { OUTSKIRTS_MIN_Z, inFrozenLake, inGlacierPass, inGlacierHazardZone, inRiftVortexZone, HUB_CAMPFIRE, FROST_OIL_FORGE } from "@realmfall/shared";
import { nearFenceIce } from "./fenceFrost.js";
import { tickFeelAudio, resetFeelAudio } from "./feelAmbience.js";
import { sledTrackProximity } from "./sledTracks.js";
import { icicleProximity } from "./icicleDrip.js";
import { onFrostCrust } from "./puddleFreeze.js";
import { corniceProximity } from "./corniceDrip.js";
import { snowDriftProximity } from "./snowDrifts.js";
import { hubTorchProximity } from "./torchResin.js";
import { nearLakeShore, lakeShoreSignedDist } from "./lakeShore.js";
import { pineForestProximity } from "./pineConeDrop.js";
import { wagonProximity } from "./wagonCreak.js";
import { ropeProximity } from "./ropeSway.js";
import { inCavernDripZone } from "./cavernDrip.js";
import { sledDogProximity } from "./sledDogs.js";
import { shutterProximity } from "./watchtowerShutter.js";
import { snowmeltProximity } from "./snowmeltDrip.js";
import { hubFlagProximity } from "./flagSnapGust.js";
import { crevasseProximity } from "./crevasseBreath.js";
import { forgeBellowsProximity } from "./forgeBellows.js";
import { riftCrystalHumStrength } from "./riftCrystalHum.js";
import { snowOwlProximity } from "./snowOwl.js";
import { hubCartProximity } from "./hubCart.js";
import { deepRiftPulseStrength } from "./deepRiftPulse.js";
import { hubWellProximity } from "./hubWell.js";
import { frostmereGateProximity } from "./frostmereGate.js";
import { auroraGlitterStrength } from "./auroraSnowGlitter.js";
import { tavernKettleProximity } from "./tavernKettle.js";
import { iceShelfProximity } from "./glacierIceShelf.js";
import { hubChickenProximity } from "./hubChicken.js";
import { hubBroomProximity } from "./hubBroom.js";
import { lakeFishHoleProximity } from "./lakeFishHole.js";
import { watchtowerHornProximity } from "./watchtowerHorn.js";
import { hubWashbasinProximity } from "./hubWashbasin.js";
import { pineWoodpeckerProximity } from "./pineWoodpecker.js";
import { riftIceChimeProximity } from "./riftIceChime.js";
import { hubLaundryProximity } from "./hubLaundry.js";
import { glacierIceAxeProximity } from "./glacierIceAxe.js";
import { outskirtsSledBellProximity } from "./outskirtsSledBell.js";
import { hubSpiceRackProximity } from "./hubSpiceRack.js";
import { lakeSealProximity } from "./lakeSeal.js";
import { riftGlyphProximity } from "./riftGlyphPulse.js";
import { hubChoppingBlockProximity } from "./hubChoppingBlock.js";
import { glacierSnowBridgeProximity } from "./glacierSnowBridge.js";
import { frostmereRavenProximity } from "./frostmereRavenCaw.js";
import { hubGrindstoneProximity } from "./hubGrindstone.js";
import { lakeIceSkateProximity } from "./lakeIceSkate.js";
import { riftVoidWhisperProximity } from "./riftVoidWhisper.js";
import { hubAnvilProximity } from "./hubAnvil.js";
import { glacierWindChimeProximity } from "./glacierWindChime.js";
import { outskirtsWolfProximity } from "./outskirtsWolfHowl.js";
import { hubBarrelProximity } from "./hubBarrel.js";
import { lakeSnowmanProximity } from "./lakeSnowman.js";
import { riftCrystalCrackProximity } from "./riftCrystalCrack.js";
import { hubDoorKnockerProximity } from "./hubDoorKnocker.js";
import { glacierFlagProximity } from "./glacierFlagSnap.js";
import { outskirtsCampfireProximity } from "./outskirtsCampfire.js";
import { hubHangingLanternProximity } from "./hubHangingLantern.js";
import { lakeIceSawProximity } from "./lakeIceSaw.js";
import { riftMothSwarmProximity } from "./riftMothSwarm.js";
import { hubWaterTroughProximity } from "./hubWaterTrough.js";
import { glacierPickaxeProximity } from "./glacierPickaxe.js";
import { outskirtsCrowProximity } from "./outskirtsCrowFlap.js";
import { hubBootRackProximity } from "./hubBootRack.js";
import { lakeReedRustleProximity } from "./lakeReedRustle.js";
import { riftAshFallProximity } from "./riftAshFall.js";

type SfxType = "hit" | "kill" | "levelUp" | "loot" | "heal" | "zone" | "boss" | "epic" | "step" | "iceStep" | "frostStep" | "deepStep";

let ctx: AudioContext | null = null;
let ambientNodes: { osc: OscillatorNode; gain: GainNode }[] | null = null;
let windNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;
let driftHissNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;
let crackleNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;
let chatterNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode; voices: OscillatorNode[] } | null = null;
let auroraHumNode: { oscs: OscillatorNode[]; gain: GainNode; lfo: OscillatorNode; lfoGain: GainNode } | null = null;
let crystalHumNode: { oscs: OscillatorNode[]; gain: GainNode; lfo: OscillatorNode; lfoGain: GainNode } | null = null;
let riftWhisperNode: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode; voices: OscillatorNode[] } | null = null;
let nextHowlAt = 0;
let nextOwlAt = 0;
let nextIceCreakAt = 0;
let nextHornAt = 0;
let nextDoorCreakAt = 0;
let nextEmberPopAt = 0;
let nextFenceTickAt = 0;
let nextSledSqueakAt = 0;
let nextIcicleSnapAt = 0;
let nextLanternRattleAt = 0;
let nextForgeClangAt = 0;
let nextCornicePlopAt = 0;
let nextHubBellAt = 0;
let nextSnowpackThudAt = 0;
let nextTorchSpitAt = 0;
let nextShoreLapAt = 0;
let nextPineConeAt = 0;
let nextWagonCreakAt = 0;
let nextRiftHissAt = 0;
let nextRopeSnapAt = 0;
let nextCavernDripAt = 0;
let nextAvalancheAt = 0;
let nextDogBarkAt = 0;
let nextShutterBangAt = 0;
let nextGlacierStingAt = 0;
let nextMugClinkAt = 0;
let nextVortexWhooshAt = 0;
let nextSnowmeltPlopAt = 0;
let nextFlagClothSnapAt = 0;
let nextCrevasseSighAt = 0;
let nextFrostBloomAt = 0;
let nextBellowsAt = 0;
let nextOwlWingAt = 0;
let nextHubCartGroanAt = 0;
let nextDeepRiftPulseAt = 0;
let nextPineDumpAt = 0;
let nextWellCreakAt = 0;
let nextGateHingeAt = 0;
let nextAuroraGlitterChimeAt = 0;
let nextKettleHissAt = 0;
let nextIceShelfCrackAt = 0;
let nextChickenScratchAt = 0;
let nextBroomSweepAt = 0;
let nextFishNibbleAt = 0;
let nextWatchHornAt = 0;
let nextBasinDripAt = 0;
let nextWoodpeckerAt = 0;
let nextIceChimeAt = 0;
let nextLaundryFlapAt = 0;
let nextIceAxeRingAt = 0;
let nextSledBellAt = 0;
let nextSpiceRattleAt = 0;
let nextSealCallAt = 0;
let nextGlyphPulseAt = 0;
let nextChopThudAt = 0;
let nextBridgeCreakAt = 0;
let nextRavenCawAt = 0;
let nextGrindSpinAt = 0;
let nextSkateScrapeAt = 0;
let nextVoidWhisperAt = 0;
let nextAnvilRingAt = 0;
let nextWindChimeAt = 0;
let nextWolfHowlAt = 0;
let nextBarrelRollAt = 0;
let nextSnowmanThumpAt = 0;
let nextCrystalCrackAt = 0;
let nextDoorKnockAt = 0;
let nextGlacierFlagSnapAt = 0;
let nextCampSpitAt = 0;
let nextLanternSwayAt = 0;
let nextIceSawAt = 0;
let nextMothFlutterAt = 0;
let nextTroughLapAt = 0;
let nextPickChipAt = 0;
let nextCrowFlapAt = 0;
let nextBootThudAt = 0;
let nextReedRustleAt = 0;
let nextAshHissAt = 0;
let hornEchoUntil = 0;
let iceChimeUntil = 0;
let glyphPulseUntil = 0;
let voidWhisperUntil = 0;
let crystalCrackUntil = 0;
let mothFlutterUntil = 0;
let ashHissUntil = 0;
let glacierStingUntil = 0;
let iceGroanUntil = 0;
let packHowlEchoUntil = 0;
let wasNearDoor = false;
let wasOnIce = false;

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

/** High, dry snow hiss scoured off banked drifts. */
function createDriftHiss(c: AudioContext) {
  const bufferSize = 2 * c.sampleRate;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 3200;
  filter.Q.value = 0.7;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  return { src, gain, filter };
}

/** Soft fire crackle — bandpassed noise with occasional pops via gain flutter. */
function createCrackle(c: AudioContext) {
  const bufferSize = 2 * c.sampleRate;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // Sparse pops in low-level noise
    const n = Math.random() * 2 - 1;
    data[i] = Math.random() < 0.012 ? n * 0.9 : n * 0.12;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1100;
  filter.Q.value = 0.8;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  return { src, gain, filter };
}

/** Muffled hub tavern murmur — filtered babble under the lean-to / campfire. */
function createTavernChatter(c: AudioContext) {
  const bufferSize = 2 * c.sampleRate;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // Soft babble with sparse syllable peaks
    const n = Math.random() * 2 - 1;
    data[i] = Math.random() < 0.04 ? n * 0.55 : n * 0.08;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 420;
  filter.Q.value = 1.1;
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 900;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(filter);
  filter.connect(low);
  low.connect(gain);
  gain.connect(c.destination);
  src.start();

  // Two quiet vowel drones for “voices in the next room”
  const voices: OscillatorNode[] = [];
  for (const freq of [210, 280]) {
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const vg = c.createGain();
    vg.gain.value = 0.012;
    const vf = c.createBiquadFilter();
    vf.type = "lowpass";
    vf.frequency.value = 500;
    osc.connect(vf);
    vf.connect(vg);
    vg.connect(gain);
    osc.start();
    voices.push(osc);
  }

  return { src, gain, filter, voices };
}

/** Thin crystalline pad — hums near rift beacon / obelisk. */
function createCrystalHum(c: AudioContext) {
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.connect(c.destination);

  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 520;
  filter.Q.value = 2.4;
  filter.connect(gain);

  const oscs: OscillatorNode[] = [];
  for (const [freq, type, vol] of [
    [196, "sine", 0.32],
    [294, "sine", 0.2],
    [392, "triangle", 0.1],
  ] as const) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = c.createGain();
    g.gain.value = vol;
    osc.connect(g);
    g.connect(filter);
    osc.start();
    oscs.push(osc);
  }

  const lfo = c.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.11;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();

  return { oscs, gain, lfo, lfoGain };
}

/** Soft aurora pad — swells outdoors under the northern lights. */
function createAuroraHum(c: AudioContext) {
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.connect(c.destination);

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 700;
  filter.connect(gain);

  const oscs: OscillatorNode[] = [];
  for (const [freq, type, vol] of [
    [110, "sine", 0.35],
    [164.8, "sine", 0.22],
    [220, "triangle", 0.12],
  ] as const) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = c.createGain();
    g.gain.value = vol;
    osc.connect(g);
    g.connect(filter);
    osc.start();
    oscs.push(osc);
  }

  // Slow amplitude LFO for “swell”
  const lfo = c.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  lfo.start();

  return { oscs, gain, lfo, lfoGain };
}

/** Uneasy rift whisper — filtered hiss + thin formant voices. */
function createRiftWhisper(c: AudioContext) {
  const bufferSize = 2 * c.sampleRate;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const n = Math.random() * 2 - 1;
    data[i] = Math.random() < 0.03 ? n * 0.45 : n * 0.1;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  filter.Q.value = 1.4;
  const hipass = c.createBiquadFilter();
  hipass.type = "highpass";
  hipass.frequency.value = 400;
  const gain = c.createGain();
  gain.gain.value = 0;
  src.connect(hipass);
  hipass.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();

  const voices: OscillatorNode[] = [];
  for (const freq of [180, 260, 340]) {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const vg = c.createGain();
    vg.gain.value = 0.018;
    const vf = c.createBiquadFilter();
    vf.type = "bandpass";
    vf.frequency.value = freq * 1.4;
    vf.Q.value = 3;
    osc.connect(vf);
    vf.connect(vg);
    vg.connect(gain);
    osc.start();
    voices.push(osc);
  }

  return { src, gain, filter, voices };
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
    driftHissNode = createDriftHiss(c);
    crackleNode = createCrackle(c);
    chatterNode = createTavernChatter(c);
    auroraHumNode = createAuroraHum(c);
    crystalHumNode = createCrystalHum(c);
    riftWhisperNode = createRiftWhisper(c);
  } catch { /* ignore */ }
}

/** Single howl voice — optional muffled “echo” variant for canyon bounce. */
function playHowlVoice(gainScale = 1, opts: { pitch?: number; echo?: boolean } = {}) {
  try {
    const c = ac();
    const now = c.currentTime;
    const pitch = opts.pitch ?? 1;
    const echo = opts.echo ?? false;
    const master = c.createGain();
    master.gain.value = 0;
    const peak = (echo ? 0.016 : 0.028) * gainScale;
    master.gain.linearRampToValueAtTime(peak, now + (echo ? 0.45 : 0.35));
    master.gain.exponentialRampToValueAtTime(0.001, now + (echo ? 3.2 : 2.8));
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = (echo ? 280 : 420) * pitch;
    filter.Q.value = echo ? 1.4 : 2.2;

    if (echo) {
      const muff = c.createBiquadFilter();
      muff.type = "lowpass";
      muff.frequency.value = 900;
      filter.connect(muff);
      muff.connect(master);
    } else {
      filter.connect(master);
    }

    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(280 * pitch, now);
    fund.frequency.exponentialRampToValueAtTime(165 * pitch, now + 2.4);
    const fundG = c.createGain();
    fundG.gain.value = echo ? 0.28 : 0.35;
    fund.connect(fundG);
    fundG.connect(filter);

    const harm = c.createOscillator();
    harm.type = "triangle";
    harm.frequency.setValueAtTime(420 * pitch, now);
    harm.frequency.exponentialRampToValueAtTime(248 * pitch, now + 2.4);
    const harmG = c.createGain();
    harmG.gain.value = echo ? 0.1 : 0.18;
    harm.connect(harmG);
    harmG.connect(filter);

    fund.start(now);
    harm.start(now);
    fund.stop(now + 2.9);
    harm.stop(now + 2.9);
  } catch { /* audio blocked */ }
}

/** Distant wolf-like howl — soft descending gliss for wild zones. */
function playDistantHowl(gainScale = 1) {
  playHowlVoice(gainScale);
  // Canyon / pack echo answers a beat later
  setTimeout(() => {
    playHowlVoice(gainScale * 0.55, { pitch: 0.92, echo: true });
    packHowlEchoUntil = performance.now() + 2200;
  }, 900 + Math.random() * 400);
  packHowlEchoUntil = Math.max(packHowlEchoUntil, performance.now() + 1600);
}

/** Pack chorus — staggered distant howls answering each other. */
function playWolfPackChorus(gainScale = 1) {
  const voices = [
    { delay: 0, pitch: 1.0, vol: 1 },
    { delay: 0.55, pitch: 0.88, vol: 0.75 },
    { delay: 1.15, pitch: 1.12, vol: 0.55 },
    { delay: 1.9, pitch: 0.95, vol: 0.4 },
  ];
  packHowlEchoUntil = performance.now() + 2800;
  voices.forEach((v) => {
    setTimeout(() => {
      playHowlVoice(gainScale * v.vol * 0.85, { pitch: v.pitch });
    }, v.delay * 1000);
  });
  // Far ridge echo answers the pack
  setTimeout(() => {
    playHowlVoice(gainScale * 0.4, { pitch: 0.85, echo: true });
    packHowlEchoUntil = performance.now() + 2400;
  }, 2600 + Math.random() * 500);
}

/** Slow ice-sheet groan while standing/moving on the frozen lake. */
function playIceSheetCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.022 * gainScale, now + 0.2);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 180 + Math.random() * 120;
    filter.Q.value = 3.5;
    filter.connect(master);

    // Low woody groan
    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(95 + Math.random() * 40, now);
    fund.frequency.linearRampToValueAtTime(70 + Math.random() * 25, now + 1.4);
    const fundG = c.createGain();
    fundG.gain.value = 0.4;
    fund.connect(fundG);
    fundG.connect(filter);

    // Thin ice tick
    const tick = c.createOscillator();
    tick.type = "triangle";
    tick.frequency.setValueAtTime(640 + Math.random() * 200, now + 0.3);
    tick.frequency.exponentialRampToValueAtTime(280, now + 0.9);
    const tickG = c.createGain();
    tickG.gain.value = 0.12;
    tick.connect(tickG);
    tickG.connect(master);

    fund.start(now);
    tick.start(now + 0.25);
    fund.stop(now + 1.9);
    tick.stop(now + 1.0);

    iceGroanUntil = performance.now() + 1400;
  } catch { /* audio blocked */ }
}

/** 0–1 HUD flash when the ice sheet groans underfoot. */
export function iceGroanIntensity(): number {
  const left = iceGroanUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 1400);
}

/** 0–1 HUD wash while a pack howl / canyon echo is in the air. */
export function packHowlEchoIntensity(): number {
  const left = packHowlEchoUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 2400);
}

/** 0–1 HUD wash while the watchtower horn echo rings. */
export function hornEchoIntensity(): number {
  const left = hornEchoUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 2800);
}

/** 0–1 HUD shimmer while rift ice chimes ring. */
export function iceChimeIntensity(): number {
  const left = iceChimeUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 1200);
}

/** 0–1 HUD wash while a rift glyph is pulsing. */
export function glyphPulseIntensity(): number {
  const left = glyphPulseUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 900);
}

/** 0–1 HUD wash while a void whisper syllable plays. */
export function voidWhisperIntensity(): number {
  const left = voidWhisperUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 1400);
}

/** 0–1 HUD flash while a rift crystal is cracking. */
export function crystalCrackIntensity(): number {
  const left = crystalCrackUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 500);
}

/** 0–1 HUD wash while rift moths flutter nearby. */
export function mothFlutterIntensity(): number {
  const left = mothFlutterUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 800);
}

/** 0–1 HUD wash while rift ash hisses. */
export function ashHissIntensity(): number {
  const left = ashHissUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 900);
}

/** Distant watchtower / caravan horn — long brass call. */
function playDistantHorn(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.25);
    master.gain.setValueAtTime(0.028 * gainScale, now + 1.4);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;
    filter.connect(master);

    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(185, now);
    fund.frequency.linearRampToValueAtTime(196, now + 0.4);
    fund.frequency.setValueAtTime(196, now + 1.2);
    fund.frequency.linearRampToValueAtTime(165, now + 2.2);
    const fundG = c.createGain();
    fundG.gain.value = 0.35;
    fund.connect(fundG);
    fundG.connect(filter);

    const fifth = c.createOscillator();
    fifth.type = "triangle";
    fifth.frequency.setValueAtTime(277, now);
    fifth.frequency.linearRampToValueAtTime(294, now + 0.4);
    fifth.frequency.linearRampToValueAtTime(247, now + 2.2);
    const fifthG = c.createGain();
    fifthG.gain.value = 0.16;
    fifth.connect(fifthG);
    fifthG.connect(filter);

    fund.start(now);
    fifth.start(now);
    fund.stop(now + 2.7);
    fifth.stop(now + 2.7);
  } catch { /* audio blocked */ }
}

/** Wooden tavern / ruin door creak. */
function playDoorCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.035 * gainScale, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420 + Math.random() * 180;
    filter.Q.value = 1.8;
    filter.connect(master);

    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(140 + Math.random() * 40, now);
    fund.frequency.linearRampToValueAtTime(90 + Math.random() * 30, now + 0.85);
    const fundG = c.createGain();
    fundG.gain.value = 0.4;
    fund.connect(fundG);
    fundG.connect(filter);

    // Dry scrape layer
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = 1 - i / data.length;
      data[i] = (Math.random() * 2 - 1) * env * env * 0.5;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const scrapeG = c.createGain();
    scrapeG.gain.value = 0.2 * gainScale;
    src.connect(scrapeG);
    scrapeG.connect(filter);

    fund.start(now);
    src.start(now);
    fund.stop(now + 1.15);
  } catch { /* audio blocked */ }
}

/** Lantern glass / metal cage rattle in wind. */
function playLanternGlassRattle(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2800 + Math.random() * 900;
    filter.Q.value = 3.5;
    filter.connect(master);

    // Two quick glass ticks
    for (const delay of [0, 0.06 + Math.random() * 0.04]) {
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.04), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const g = c.createGain();
      g.gain.value = 0.7;
      src.connect(g);
      g.connect(filter);
      src.start(now + delay);
    }

    const ting = c.createOscillator();
    ting.type = "sine";
    ting.frequency.setValueAtTime(3400 + Math.random() * 600, now);
    ting.frequency.exponentialRampToValueAtTime(1800, now + 0.12);
    const tg = c.createGain();
    tg.gain.value = 0.012 * gainScale;
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    ting.connect(tg);
    tg.connect(c.destination);
    ting.start(now);
    ting.stop(now + 0.16);
  } catch { /* audio blocked */ }
}

/** Deep soft thud as a snowpack berm settles. */
function playSnowpackThud(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.22;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 1.8);
      data[i] = (Math.random() * 2 - 1) * env * 0.85;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 280 + Math.random() * 120;
    const g = c.createGain();
    g.gain.value = 0.05 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    const thump = c.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(70 + Math.random() * 20, now);
    thump.frequency.exponentialRampToValueAtTime(40, now + 0.18);
    const tg = c.createGain();
    tg.gain.value = 0.028 * gainScale;
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    thump.connect(tg);
    tg.connect(c.destination);
    thump.start(now);
    thump.stop(now + 0.22);
  } catch { /* audio blocked */ }
}

/** Sharp resin spit / pop from a torch flame. */
function playTorchResinSpit(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.06;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 1200 + Math.random() * 800;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 2400 + Math.random() * 1000;
    band.Q.value = 2;
    const g = c.createGain();
    g.gain.value = 0.04 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const hiss = c.createOscillator();
    hiss.type = "sawtooth";
    hiss.frequency.setValueAtTime(1800 + Math.random() * 400, now);
    hiss.frequency.exponentialRampToValueAtTime(600, now + 0.05);
    const hg = c.createGain();
    hg.gain.value = 0.01 * gainScale;
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    hiss.connect(hg);
    hg.connect(c.destination);
    hiss.start(now);
    hiss.stop(now + 0.07);
  } catch { /* audio blocked */ }
}

/** Soft icy shore lap / wash along the frozen lake rim. */
function playLakeShoreLap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.55;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * env * 0.7;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 520 + Math.random() * 180;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 340;
    band.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band);
    band.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Broad cloth flutter snap — hub banner catching a gust. */
function playFlagClothSnap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.16;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.pow(1 - t, 1.4) * (0.5 + 0.5 * Math.sin(t * Math.PI * 3));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 480 + Math.random() * 220;
    bp.Q.value = 1.1;
    const g = c.createGain();
    g.gain.value = 0.038 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Soft flap echo
    const flap = c.createOscillator();
    flap.type = "triangle";
    flap.frequency.setValueAtTime(160 + Math.random() * 40, now);
    flap.frequency.exponentialRampToValueAtTime(70, now + 0.12);
    const fg = c.createGain();
    fg.gain.value = 0.018 * gainScale;
    fg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    flap.connect(fg);
    fg.connect(c.destination);
    flap.start(now);
    flap.stop(now + 0.15);
  } catch { /* audio blocked */ }
}

/** Low glacial crevasse breath / sigh. */
function playCrevasseSigh(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 1.6;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.5 + 0.5 * Math.sin(t * 6));
      data[i] = (Math.random() * 2 - 1) * env * 0.85;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(220, now);
    low.frequency.linearRampToValueAtTime(140, now + dur);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Crisp frost crystal bloom on lake ice. */
function playFrostBloomCrackle(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.35;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const spark = Math.random() < 0.08 ? 1 : 0.15;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.2) * spark;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hi = c.createBiquadFilter();
    hi.type = "highpass";
    hi.frequency.value = 1600;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2800 + Math.random() * 800;
    bp.Q.value = 2.2;
    const g = c.createGain();
    g.gain.value = 0.034 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hi);
    hi.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Sharp flag / guy-line rope snap under tension. */
function playFlagRopeSnap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.09;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.8);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 800 + Math.random() * 600;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1600 + Math.random() * 900;
    band.Q.value = 2.8;
    const g = c.createGain();
    g.gain.value = 0.042 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Twang
    const twang = c.createOscillator();
    twang.type = "triangle";
    twang.frequency.setValueAtTime(420 + Math.random() * 120, now);
    twang.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    const tg = c.createGain();
    tg.gain.value = 0.016 * gainScale;
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    twang.connect(tg);
    tg.connect(c.destination);
    twang.start(now);
    twang.stop(now + 0.15);
  } catch { /* audio blocked */ }
}

/** Cavern drip with a short echo tail. */
function playCavernDripEcho(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const drip = (delay: number, vol: number, pitch: number) => {
      const dur = 0.08;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.5);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const band = c.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = (900 + Math.random() * 400) * pitch;
      band.Q.value = 2.2;
      const g = c.createGain();
      g.gain.value = 0.028 * gainScale * vol;
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      src.connect(band);
      band.connect(g);
      g.connect(c.destination);
      src.start(now + delay);

      const blip = c.createOscillator();
      blip.type = "sine";
      blip.frequency.setValueAtTime(520 * pitch, now + delay);
      blip.frequency.exponentialRampToValueAtTime(200 * pitch, now + delay + 0.07);
      const bg = c.createGain();
      bg.gain.value = 0.012 * gainScale * vol;
      bg.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);
      blip.connect(bg);
      bg.connect(c.destination);
      blip.start(now + delay);
      blip.stop(now + delay + 0.09);
    };
    drip(0, 1, 1);
    drip(0.18 + Math.random() * 0.08, 0.45, 0.92);
    drip(0.38 + Math.random() * 0.1, 0.22, 0.85);
  } catch { /* audio blocked */ }
}

/** Short sled-dog bark / yip along the pack routes. */
function playSledDogBark(gainScale = 1, allowDouble = true) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 680 + Math.random() * 220;
    filter.Q.value = 2.4;
    filter.connect(master);

    const fund = c.createOscillator();
    fund.type = "sawtooth";
    fund.frequency.setValueAtTime(320 + Math.random() * 80, now);
    fund.frequency.exponentialRampToValueAtTime(180 + Math.random() * 40, now + 0.22);
    const fg = c.createGain();
    fg.gain.value = 0.4;
    fund.connect(fg);
    fg.connect(filter);

    const yap = c.createOscillator();
    yap.type = "triangle";
    yap.frequency.setValueAtTime(520 + Math.random() * 120, now);
    yap.frequency.exponentialRampToValueAtTime(300, now + 0.18);
    const yg = c.createGain();
    yg.gain.value = 0.22;
    yap.connect(yg);
    yg.connect(filter);

    fund.start(now);
    yap.start(now);
    fund.stop(now + 0.3);
    yap.stop(now + 0.25);

    // Occasional double yap (never recurse further)
    if (allowDouble && Math.random() < 0.4) {
      setTimeout(() => playSledDogBark(gainScale * 0.7, false), 140 + Math.random() * 80);
    }
  } catch { /* audio blocked */ }
}

/** Sharp glacier wind sting — cold knife of air across the ridge. */
function playGlacierWindSting(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.55;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hi = c.createBiquadFilter();
    hi.type = "highpass";
    hi.frequency.value = 1800;
    hi.frequency.exponentialRampToValueAtTime(900, now + dur);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hi);
    hi.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Thin whistling edge
    const whistle = c.createOscillator();
    whistle.type = "sine";
    whistle.frequency.setValueAtTime(2100 + Math.random() * 400, now);
    whistle.frequency.exponentialRampToValueAtTime(1400, now + 0.4);
    const wg = c.createGain();
    wg.gain.value = 0;
    wg.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.05);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    whistle.connect(wg);
    wg.connect(c.destination);
    whistle.start(now);
    whistle.stop(now + 0.5);

    glacierStingUntil = performance.now() + 750;
  } catch { /* audio blocked */ }
}

/** 0–1 HUD flash intensity after a glacier wind sting. */
export function glacierStingIntensity(): number {
  const left = glacierStingUntil - performance.now();
  if (left <= 0) return 0;
  return Math.min(1, left / 750);
}

/** Heavy wooden shutter slam in wind. */
function playShutterBang(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.14;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.8);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 900 + Math.random() * 400;
    const g = c.createGain();
    g.gain.value = 0.05 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Wood knock
    const knock = c.createOscillator();
    knock.type = "triangle";
    knock.frequency.setValueAtTime(140 + Math.random() * 40, now);
    knock.frequency.exponentialRampToValueAtTime(70, now + 0.1);
    const kg = c.createGain();
    kg.gain.value = 0.028 * gainScale;
    kg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    knock.connect(kg);
    kg.connect(c.destination);
    knock.start(now);
    knock.stop(now + 0.13);

    // Soft rattle after slam
    if (Math.random() < 0.55) {
      const rattle = c.createBufferSource();
      const rbuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate);
      const rd = rbuf.getChannelData(0);
      for (let i = 0; i < rd.length; i++) {
        rd[i] = (Math.random() * 2 - 1) * (1 - i / rd.length) * 0.5;
      }
      rattle.buffer = rbuf;
      const rg = c.createGain();
      rg.gain.value = 0.02 * gainScale;
      const rf = c.createBiquadFilter();
      rf.type = "bandpass";
      rf.frequency.value = 1200;
      rattle.connect(rf);
      rf.connect(rg);
      rg.connect(c.destination);
      rattle.start(now + 0.08);
    }
  } catch { /* audio blocked */ }
}

/** Distant avalanche / snowpack collapse rumble on glacier ridges. */
function playAvalancheRumble(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 2.8;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      const swell = 0.4 + 0.6 * Math.sin(i * 0.002);
      data[i] = (Math.random() * 2 - 1) * env * swell * 0.9;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 180;
    low.frequency.linearRampToValueAtTime(90, now + dur);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.055 * gainScale, now + 0.35);
    g.gain.setValueAtTime(0.055 * gainScale, now + 1.4);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Sub thump under the rumble
    const sub = c.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(48, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 2.2);
    const sg = c.createGain();
    sg.gain.value = 0;
    sg.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.4);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    sub.connect(sg);
    sg.connect(c.destination);
    sub.start(now);
    sub.stop(now + 2.5);
  } catch { /* audio blocked */ }
}

/** Soft pinecone thud on packed snow. */
function playPineConeDrop(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.1;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 520 + Math.random() * 280;
    band.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0.038 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const tick = c.createOscillator();
    tick.type = "triangle";
    tick.frequency.setValueAtTime(280 + Math.random() * 60, now);
    tick.frequency.exponentialRampToValueAtTime(120, now + 0.08);
    const tg = c.createGain();
    tg.gain.value = 0.012 * gainScale;
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    tick.connect(tg);
    tg.connect(c.destination);
    tick.start(now);
    tick.stop(now + 0.1);
  } catch { /* audio blocked */ }
}

/** Heavier hub supply-cart axle groan — lower and longer than ruin wagon. */
function playHubCartGroan(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 220 + Math.random() * 100;
    filter.Q.value = 1.3;
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110 + Math.random() * 30, now);
    osc.frequency.linearRampToValueAtTime(55 + Math.random() * 20, now + 0.9);
    const og = c.createGain();
    og.gain.value = 0.4;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.55), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.4) * 0.6;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.35;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 1.05);
  } catch { /* audio blocked */ }
}

/** Deep rift void pulse — low thump with a thin crystalline ring. */
function playDeepRiftPulse(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 1.2;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(120, now);
    low.frequency.linearRampToValueAtTime(60, now + dur);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05 * gainScale, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    const ring = c.createOscillator();
    ring.type = "sine";
    ring.frequency.setValueAtTime(280 + Math.random() * 40, now + 0.05);
    ring.frequency.exponentialRampToValueAtTime(140, now + 0.7);
    const rg = c.createGain();
    rg.gain.value = 0;
    rg.gain.linearRampToValueAtTime(0.016 * gainScale, now + 0.1);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    ring.connect(rg);
    rg.connect(c.destination);
    ring.start(now + 0.05);
    ring.stop(now + 0.85);
  } catch { /* audio blocked */ }
}

/** Wooden well crank + rope creak. */
function playWellBucketCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.06);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 320 + Math.random() * 140;
    filter.Q.value = 1.6;
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(180 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(90 + Math.random() * 30, now + 0.75);
    const og = c.createGain();
    og.gain.value = 0.45;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.2) * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.3;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 0.9);
  } catch { /* audio blocked */ }
}

/** Frostmere gate iron hinge groan. */
function playGateHingeCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.1);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.linearRampToValueAtTime(180, now + 1.0);
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(95 + Math.random() * 25, now);
    osc.frequency.linearRampToValueAtTime(45 + Math.random() * 15, now + 1.05);
    const og = c.createGain();
    og.gain.value = 0.35;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.65), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.1) * (0.4 + Math.sin(t * 18) * 0.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.4;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 1.15);
  } catch { /* audio blocked */ }
}

/** Soft kettle steam hiss. */
function playKettleHiss(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.55;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * Math.pow(1 - t * 0.3, 0.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 6200;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Sharp glacier ice-shelf crack. */
function playIceShelfCrack(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.045 * gainScale, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    master.connect(c.destination);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.35), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * (t < 0.08 ? 1.4 : 0.7);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 400;
    bp.Q.value = 0.8;
    src.connect(bp);
    bp.connect(master);
    src.start(now);

    const ring = c.createOscillator();
    ring.type = "triangle";
    ring.frequency.setValueAtTime(220 + Math.random() * 60, now);
    ring.frequency.exponentialRampToValueAtTime(80, now + 0.5);
    const rg = c.createGain();
    rg.gain.value = 0;
    rg.gain.linearRampToValueAtTime(0.02 * gainScale, now + 0.03);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    ring.connect(rg);
    rg.connect(c.destination);
    ring.start(now);
    ring.stop(now + 0.6);
  } catch { /* audio blocked */ }
}

/** Soft broom bristles on packed snow. */
function playBroomSweep(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.7;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.5 + 0.5 * Math.sin(t * 22));
      data[i] = (Math.random() * 2 - 1) * env * Math.pow(1 - t * 0.4, 0.8);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2200 + Math.random() * 800;
    bp.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Soft water plop / bobber nibble on the fishing hole. */
function playFishHoleNibble(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.5);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const drip = c.createOscillator();
    drip.type = "sine";
    drip.frequency.setValueAtTime(380 + Math.random() * 60, now + 0.05);
    drip.frequency.exponentialRampToValueAtTime(120, now + 0.28);
    const dg = c.createGain();
    dg.gain.value = 0;
    dg.gain.linearRampToValueAtTime(0.014 * gainScale, now + 0.06);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    drip.connect(dg);
    dg.connect(c.destination);
    drip.start(now + 0.05);
    drip.stop(now + 0.32);
  } catch { /* audio blocked */ }
}

/** Watchtower horn with canyon echo tail. */
function playWatchtowerHornEcho(gainScale = 1) {
  playDistantHorn(gainScale);
  hornEchoUntil = performance.now() + 2800;
  // Delayed canyon echo
  setTimeout(() => {
    try {
      playDistantHorn(gainScale * 0.45);
    } catch { /* audio blocked */ }
  }, 420 + Math.random() * 180);
}

/** Soft washbasin water drip. */
function playWashbasinDrip(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(920 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.12);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.022 * gainScale, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    const sg = c.createGain();
    sg.gain.value = 0.016 * gainScale;
    src.connect(lp);
    lp.connect(sg);
    sg.connect(c.destination);
    src.start(now + 0.02);
  } catch { /* audio blocked */ }
}

/** Rapid woodpecker tap burst. */
function playWoodpeckerTap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const taps = 5 + Math.floor(Math.random() * 4);
    for (let n = 0; n < taps; n++) {
      const t0 = now + n * 0.055;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.04), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.8);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1600 + n * 40 + Math.random() * 200;
      bp.Q.value = 1.4;
      const g = c.createGain();
      g.gain.value = 0.02 * gainScale * (1 - n * 0.06);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(t0);
    }
  } catch { /* audio blocked */ }
}

/** Cloth flap / snap on the laundry line. */
function playLaundryFlap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.35;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.sin(t * 28));
      data[i] = (Math.random() * 2 - 1) * env * Math.pow(1 - t * 0.5, 0.7);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 500;
    bp.Q.value = 0.6;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Metallic ice-axe ring / ping. */
function playIceAxeRing(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(740 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.55);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1200;
    bp.Q.value = 2.5;
    osc.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.7);

    // Soft ice tick after
    const tick = c.createOscillator();
    tick.type = "sine";
    tick.frequency.value = 1800 + Math.random() * 200;
    const tg = c.createGain();
    tg.gain.value = 0;
    tg.gain.linearRampToValueAtTime(0.01 * gainScale, now + 0.08);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    tick.connect(tg);
    tg.connect(c.destination);
    tick.start(now + 0.07);
    tick.stop(now + 0.2);
  } catch { /* audio blocked */ }
}

/** Ceramic spice jars clinking on a shelf. */
function playSpiceRattle(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    for (let n = 0; n < 4; n++) {
      const t0 = now + n * 0.045;
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 620 + n * 90 + Math.random() * 80;
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.016 * gainScale * (1 - n * 0.12), t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.14);
    }
  } catch { /* audio blocked */ }
}

/** Distant seal bark / call across the ice. */
function playSealCall(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(280 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(180, now + 0.35);
    osc.frequency.linearRampToValueAtTime(220, now + 0.7);
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 500;
    filter.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.035 * gainScale, now + 0.08);
    g.gain.setValueAtTime(0.028 * gainScale, now + 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 1.0);

    // Soft echo
    setTimeout(() => {
      try {
        const o2 = c.createOscillator();
        o2.type = "triangle";
        o2.frequency.setValueAtTime(200, c.currentTime);
        o2.frequency.linearRampToValueAtTime(150, c.currentTime + 0.5);
        const g2 = c.createGain();
        g2.gain.value = 0;
        g2.gain.linearRampToValueAtTime(0.012 * gainScale, c.currentTime + 0.05);
        g2.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6);
        o2.connect(g2);
        g2.connect(c.destination);
        o2.start();
        o2.stop(c.currentTime + 0.65);
      } catch { /* ignore */ }
    }, 280);
  } catch { /* audio blocked */ }
}

/** Heavy cleaver thud on a chopping block. */
function playChopThud(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.18), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.8) * (t < 0.05 ? 1.5 : 0.8);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.045 * gainScale, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const tick = c.createOscillator();
    tick.type = "triangle";
    tick.frequency.setValueAtTime(180 + Math.random() * 40, now);
    tick.frequency.exponentialRampToValueAtTime(60, now + 0.15);
    const tg = c.createGain();
    tg.gain.value = 0;
    tg.gain.linearRampToValueAtTime(0.02 * gainScale, now + 0.01);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    tick.connect(tg);
    tg.connect(c.destination);
    tick.start(now);
    tick.stop(now + 0.2);
  } catch { /* audio blocked */ }
}

/** Deep snow/ice bridge structural creak. */
function playSnowBridgeCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.1);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 160 + Math.random() * 80;
    filter.Q.value = 1.1;
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(90 + Math.random() * 25, now);
    osc.frequency.linearRampToValueAtTime(45 + Math.random() * 15, now + 1.0);
    const og = c.createGain();
    og.gain.value = 0.4;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.3) * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.35;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 1.1);
  } catch { /* audio blocked */ }
}

/** Harsh frostmere raven caw. */
function playRavenCaw(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420 + Math.random() * 60, now);
    osc.frequency.linearRampToValueAtTime(280, now + 0.15);
    osc.frequency.linearRampToValueAtTime(360, now + 0.35);
    osc.frequency.linearRampToValueAtTime(200, now + 0.55);
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 700;
    filter.Q.value = 1.5;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.04);
    g.gain.setValueAtTime(0.028 * gainScale, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.7);

    // Occasional double caw
    if (Math.random() < 0.45) {
      setTimeout(() => {
        try {
          playRavenCaw(gainScale * 0.7);
        } catch { /* ignore */ }
      }, 220 + Math.random() * 120);
    }
  } catch { /* audio blocked */ }
}

/** Gritty grindstone wheel scrape. */
function playGrindSpin(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const grit = (Math.random() * 2 - 1) * (0.4 + 0.6 * Math.sin(t * Math.PI * 18));
      data[i] = grit * Math.pow(1 - t * 0.7, 1.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1200 + Math.random() * 400;
    bp.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.08);
    g.gain.setValueAtTime(0.032 * gainScale, now + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const whine = c.createOscillator();
    whine.type = "sawtooth";
    whine.frequency.setValueAtTime(180 + Math.random() * 40, now);
    whine.frequency.linearRampToValueAtTime(220, now + 0.5);
    whine.frequency.linearRampToValueAtTime(140, now + 1.1);
    const wg = c.createGain();
    wg.gain.value = 0;
    wg.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.1);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    whine.connect(wg);
    wg.connect(c.destination);
    whine.start(now);
    whine.stop(now + 1.2);
  } catch { /* audio blocked */ }
}

/** Sharp ice skate scrape across frozen lake. */
function playSkateScrape(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.55), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const hiss = (Math.random() * 2 - 1) * Math.pow(1 - t, 0.6);
      const edge = Math.sin(t * Math.PI * 40) * 0.3 * (1 - t);
      data[i] = (hiss * 0.7 + edge) * (t < 0.08 ? t / 0.08 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const ring = c.createOscillator();
    ring.type = "sine";
    ring.frequency.setValueAtTime(2400 + Math.random() * 400, now);
    ring.frequency.exponentialRampToValueAtTime(900, now + 0.35);
    const rg = c.createGain();
    rg.gain.value = 0;
    rg.gain.linearRampToValueAtTime(0.014 * gainScale, now + 0.02);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    ring.connect(rg);
    rg.connect(c.destination);
    ring.start(now);
    ring.stop(now + 0.45);
  } catch { /* audio blocked */ }
}

/** Bright close-range anvil ring (hammer strike). */
function playAnvilRing(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.045 * gainScale, now + 0.008);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    master.connect(c.destination);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.06), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.8);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 800;
    const sg = c.createGain();
    sg.gain.value = 0.6;
    src.connect(hp);
    hp.connect(sg);
    sg.connect(master);
    src.start(now);

    for (const [freq, vol, dur] of [[680, 0.4, 0.85], [1020, 0.25, 0.65], [1540, 0.14, 0.45]] as const) {
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * (0.98 + Math.random() * 0.04), now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + dur);
      const g = c.createGain();
      g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Hollow ice/bone wind-chime clinks on the glacier. */
function playGlacierWindChime(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    iceChimeUntil = performance.now() + 1100;
    const freqs = [520, 680, 820, 980];
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const f = freqs[(Math.floor(Math.random() * freqs.length) + i) % freqs.length]!;
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * (0.97 + Math.random() * 0.05);
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.022 * gainScale * (1 - i * 0.12), now + 0.02 + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.7 + i * 0.1);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + 0.85 + i * 0.1);
    }
  } catch { /* audio blocked */ }
}





/** Soft leather boot tip thud on wood. */
function playBootThud(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.5);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.18);
    const og = c.createGain();
    og.gain.value = 0;
    og.gain.linearRampToValueAtTime(0.016 * gainScale, now + 0.01);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } catch { /* audio blocked */ }
}

/** Dry reed whisper / rustle. */
function playReedRustle(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.7), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const whisper = (Math.random() * 2 - 1) * Math.pow(Math.sin(t * Math.PI), 0.8);
      data[i] = whisper * (0.5 + 0.5 * Math.sin(t * Math.PI * 12));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2200 + Math.random() * 600;
    bp.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Soft charcoal ash hiss surge. */
function playAshHiss(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    ashHissUntil = performance.now() + 900;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.9), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(t * Math.PI), 1.2) * 0.7;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 500 + Math.random() * 200;
    bp.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.1);
    g.gain.setValueAtTime(0.022 * gainScale, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Soft meltwater lap / slosh in the hub trough. */
function playTroughLap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.55), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const wave = Math.sin(t * Math.PI * 6) * 0.4;
      data[i] = ((Math.random() * 2 - 1) * 0.45 + wave) * Math.pow(Math.sin(t * Math.PI), 1.3);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Sharp ice chip from a pickaxe strike. */
function playPickaxeChip(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (t < 0.04 ? 1.6 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1400;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.042 * gainScale, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now);

    for (const [freq, vol, dur] of [[2200, 0.018, 0.28], [3100, 0.012, 0.2]] as const) {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * (0.97 + Math.random() * 0.06), now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + dur);
      const og = c.createGain();
      og.gain.value = 0;
      og.gain.linearRampToValueAtTime(vol * gainScale, now + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(og);
      og.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Soft crow wing whoosh / flap. */
function playCrowFlap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const flap = Math.sin(t * Math.PI * 8) * 0.5;
      data[i] = ((Math.random() * 2 - 1) * 0.4 + flap) * Math.pow(1 - t, 1.4);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 400 + Math.random() * 150;
    bp.Q.value = 0.9;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Soft croak
    if (Math.random() < 0.4) {
      const osc = c.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, now + 0.15);
      osc.frequency.linearRampToValueAtTime(200, now + 0.4);
      const og = c.createGain();
      og.gain.value = 0;
      og.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.18);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(og);
      og.connect(c.destination);
      osc.start(now + 0.15);
      osc.stop(now + 0.5);
    }
  } catch { /* audio blocked */ }
}

/** Hub hanging lantern chain creak + glass tinkle. */
function playLanternSway(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140 + Math.random() * 30, now);
    osc.frequency.linearRampToValueAtTime(90, now + 0.45);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.022 * gainScale, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.6);

    for (let i = 0; i < 2; i++) {
      const tinkle = c.createOscillator();
      tinkle.type = "sine";
      tinkle.frequency.value = 1400 + i * 320 + Math.random() * 80;
      const tg = c.createGain();
      tg.gain.value = 0;
      tg.gain.linearRampToValueAtTime(0.01 * gainScale, now + 0.08 + i * 0.06);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.35 + i * 0.05);
      tinkle.connect(tg);
      tg.connect(c.destination);
      tinkle.start(now + 0.06 + i * 0.05);
      tinkle.stop(now + 0.4 + i * 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Metallic ice-saw scrape against frozen lake. */
function playIceSawScrape(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.65), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const grit = (Math.random() * 2 - 1) * Math.pow(1 - t, 0.9);
      const tooth = Math.sin(t * Math.PI * 28) * 0.35 * (1 - t);
      data[i] = (grit * 0.65 + tooth) * (t < 0.06 ? t / 0.06 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1600 + Math.random() * 400;
    bp.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const ring = c.createOscillator();
    ring.type = "triangle";
    ring.frequency.setValueAtTime(520 + Math.random() * 80, now);
    ring.frequency.exponentialRampToValueAtTime(220, now + 0.5);
    const rg = c.createGain();
    rg.gain.value = 0;
    rg.gain.linearRampToValueAtTime(0.014 * gainScale, now + 0.03);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    ring.connect(rg);
    rg.connect(c.destination);
    ring.start(now);
    ring.stop(now + 0.6);
  } catch { /* audio blocked */ }
}

/** Soft void-moth wing flutter burst. */
function playMothFlutter(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    mothFlutterUntil = performance.now() + 800;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.7), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const flap = Math.sin(t * Math.PI * 40) * 0.4;
      data[i] = ((Math.random() * 2 - 1) * 0.5 + flap) * Math.pow(Math.sin(t * Math.PI), 1.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 300;
    bp.Q.value = 1.0;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Brass door knocker — double metallic clack. */
function playDoorKnock(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    for (let i = 0; i < 2; i++) {
      const t0 = now + i * 0.14;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.12), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < data.length; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / data.length, 2.5);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 900 + i * 120;
      bp.Q.value = 1.4;
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.04 * gainScale, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(t0);

      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420 + i * 40, t0);
      osc.frequency.exponentialRampToValueAtTime(180, t0 + 0.15);
      const og = c.createGain();
      og.gain.value = 0;
      og.gain.linearRampToValueAtTime(0.018 * gainScale, t0 + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(og);
      og.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    }
  } catch { /* audio blocked */ }
}

/** Cold glacier banner cloth whip — sharper than hub flags. */
function playGlacierFlagSnap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.28), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.8) * (t < 0.08 ? 1.4 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 600;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.038 * gainScale, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const flutter = c.createOscillator();
    flutter.type = "sawtooth";
    flutter.frequency.setValueAtTime(180, now);
    flutter.frequency.linearRampToValueAtTime(90, now + 0.25);
    const fg = c.createGain();
    fg.gain.value = 0;
    fg.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.02);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    flutter.connect(fg);
    fg.connect(c.destination);
    flutter.start(now);
    flutter.stop(now + 0.3);
  } catch { /* audio blocked */ }
}

/** Wet campfire spit / sizzle pop. */
function playCampfireSpit(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.18), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800 + Math.random() * 800;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.036 * gainScale, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const sizzle = c.createBufferSource();
    const sbuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.35), c.sampleRate);
    const sd = sbuf.getChannelData(0);
    for (let i = 0; i < sd.length; i++) {
      sd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sd.length, 1.2) * 0.5;
    }
    sizzle.buffer = sbuf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2800;
    bp.Q.value = 0.8;
    const sg = c.createGain();
    sg.gain.value = 0;
    sg.gain.linearRampToValueAtTime(0.02 * gainScale, now + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    sizzle.connect(bp);
    bp.connect(sg);
    sg.connect(c.destination);
    sizzle.start(now);
  } catch { /* audio blocked */ }
}

/** Wooden barrel roll thud + rumble. */
function playBarrelRoll(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.7), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const rumble = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.1);
      const bump = Math.sin(t * Math.PI * 8) * 0.35 * (1 - t);
      data[i] = (rumble * 0.7 + bump) * (t < 0.05 ? t / 0.05 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.042 * gainScale, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    // End thud
    const thud = c.createOscillator();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(90, now + 0.45);
    thud.frequency.exponentialRampToValueAtTime(40, now + 0.7);
    const tg = c.createGain();
    tg.gain.value = 0;
    tg.gain.linearRampToValueAtTime(0.025 * gainScale, now + 0.48);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    thud.connect(tg);
    tg.connect(c.destination);
    thud.start(now + 0.45);
    thud.stop(now + 0.8);
  } catch { /* audio blocked */ }
}

/** Soft snowman tip thump + carrot rattle. */
function playSnowmanThump(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.35), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * 0.8;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 400;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.035 * gainScale, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Tiny carrot/stick rattle
    for (let i = 0; i < 3; i++) {
      const osc = c.createOscillator();
      osc.type = "square";
      osc.frequency.value = 600 + i * 180 + Math.random() * 40;
      const og = c.createGain();
      og.gain.value = 0;
      og.gain.linearRampToValueAtTime(0.008 * gainScale, now + 0.05 + i * 0.04);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.2 + i * 0.04);
      osc.connect(og);
      og.connect(c.destination);
      osc.start(now + 0.04 + i * 0.035);
      osc.stop(now + 0.25 + i * 0.04);
    }
  } catch { /* audio blocked */ }
}

/** Sharp crystalline fracture crack. */
function playCrystalCrack(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    crystalCrackUntil = performance.now() + 500;

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.22), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.5) * (t < 0.03 ? 1.8 : 1);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.048 * gainScale, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(hp);
    hp.connect(g);
    g.connect(c.destination);
    src.start(now);

    for (const [freq, vol, dur] of [[1800, 0.03, 0.35], [2400, 0.02, 0.28], [3200, 0.012, 0.2]] as const) {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * (0.97 + Math.random() * 0.06), now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + dur);
      const og = c.createGain();
      og.gain.value = 0;
      og.gain.linearRampToValueAtTime(vol * gainScale, now + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(og);
      og.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Localized ridge wolf howl — tips into existing pack-echo HUD. */
function playOutskirtsWolfHowl(gainScale = 1, allowEcho = true) {
  try {
    const c = ac();
    const now = c.currentTime;
    packHowlEchoUntil = Math.max(packHowlEchoUntil, performance.now() + 2200);
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(240, now + 0.4);
    osc.frequency.linearRampToValueAtTime(180, now + 1.4);
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 500;
    filter.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.028 * gainScale, now + 0.15);
    g.gain.setValueAtTime(0.022 * gainScale, now + 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    osc.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 1.65);

    // One soft answering echo — never chains further
    if (allowEcho && Math.random() < 0.55) {
      setTimeout(() => {
        try {
          playOutskirtsWolfHowl(gainScale * 0.45, false);
        } catch { /* ignore */ }
      }, 700 + Math.random() * 400);
    }
  } catch { /* audio blocked */ }
}

/** Soft void syllable — breathy whispered consonant from the deep rift. */
function playVoidWhisper(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    voidWhisperUntil = performance.now() + 1400;

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 1.1), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const breath = (Math.random() * 2 - 1) * Math.pow(Math.sin(t * Math.PI), 1.4);
      data[i] = breath * (0.5 + 0.5 * Math.sin(t * Math.PI * 3));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.value = 280 + Math.random() * 120;
    lp.Q.value = 1.4;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.036 * gainScale, now + 0.12);
    g.gain.setValueAtTime(0.028 * gainScale, now + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    src.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    src.start(now);

    const formant = c.createOscillator();
    formant.type = "sine";
    formant.frequency.setValueAtTime(90 + Math.random() * 30, now);
    formant.frequency.linearRampToValueAtTime(60, now + 0.9);
    const fg = c.createGain();
    fg.gain.value = 0;
    fg.gain.linearRampToValueAtTime(0.018 * gainScale, now + 0.15);
    fg.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    formant.connect(fg);
    fg.connect(c.destination);
    formant.start(now);
    formant.stop(now + 1.1);
  } catch { /* audio blocked */ }
}

/** Soft rift glyph energy thrum. */
function playGlyphPulse(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    glyphPulseUntil = performance.now() + 900;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110 + Math.random() * 20, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.2);
    osc.frequency.linearRampToValueAtTime(80, now + 0.7);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.85);

    const ring = c.createOscillator();
    ring.type = "triangle";
    ring.frequency.setValueAtTime(440 + Math.random() * 60, now + 0.05);
    ring.frequency.exponentialRampToValueAtTime(220, now + 0.5);
    const rg = c.createGain();
    rg.gain.value = 0;
    rg.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.08);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    ring.connect(rg);
    rg.connect(c.destination);
    ring.start(now + 0.05);
    ring.stop(now + 0.6);
  } catch { /* audio blocked */ }
}

/** Tiny sled harness bell jingle. */
function playSledBellJingle(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const freqs = [980, 1240, 1480];
    for (let i = 0; i < 3; i++) {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freqs[i]! * (0.97 + Math.random() * 0.06);
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.014 * gainScale * (1 - i * 0.15), now + 0.015 + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35 + i * 0.05);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + 0.45 + i * 0.05);
    }
  } catch { /* audio blocked */ }
}

/** High crystalline ice-chime tinkle. */
function playRiftIceChime(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    iceChimeUntil = performance.now() + 1200;
    const freqs = [1240, 1480, 1760, 2090];
    for (let i = 0; i < 3; i++) {
      const f = freqs[(Math.floor(Math.random() * freqs.length) + i) % freqs.length]!;
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * (0.98 + Math.random() * 0.04);
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.012 * gainScale * (1 - i * 0.2), now + 0.02 + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55 + i * 0.1);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + 0.7 + i * 0.1);
    }
  } catch { /* audio blocked */ }
}

/** Soft chicken peck / scratch in snow. */
function playChickenScratch(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    for (let n = 0; n < 3; n++) {
      const t0 = now + n * 0.07;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.06), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.5);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400 + n * 200 + Math.random() * 300;
      bp.Q.value = 1.2;
      const g = c.createGain();
      g.gain.value = 0.018 * gainScale * (1 - n * 0.2);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(t0);
    }
    // Soft cluck
    if (Math.random() < 0.55) {
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420 + Math.random() * 80, now + 0.15);
      osc.frequency.linearRampToValueAtTime(280, now + 0.32);
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.012 * gainScale, now + 0.17);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now + 0.15);
      osc.stop(now + 0.4);
    }
  } catch { /* audio blocked */ }
}

/** Tiny crystalline glitter tick under aurora. */
function playAuroraGlitterChime(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const freqs = [880, 1174, 1480];
    const f = freqs[Math.floor(Math.random() * freqs.length)]! * (0.96 + Math.random() * 0.08);
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.014 * gainScale, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } catch { /* audio blocked */ }
}

/** Soft canopy snow dump thud. */
function playPineSnowDump(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.35;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.pow(1 - t, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 480 + Math.random() * 200;
    const g = c.createGain();
    g.gain.value = 0.036 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Soft hiss of powder
    const hiss = c.createBufferSource();
    const hbuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.25), c.sampleRate);
    const hd = hbuf.getChannelData(0);
    for (let i = 0; i < hd.length; i++) {
      hd[i] = (Math.random() * 2 - 1) * (1 - i / hd.length) * 0.4;
    }
    hiss.buffer = hbuf;
    const hf = c.createBiquadFilter();
    hf.type = "highpass";
    hf.frequency.value = 1800;
    const hg = c.createGain();
    hg.gain.value = 0.018 * gainScale;
    hiss.connect(hf);
    hf.connect(hg);
    hg.connect(c.destination);
    hiss.start(now + 0.05);
  } catch { /* audio blocked */ }
}

/** Wooden wagon wheel / axle creak. */
function playWagonWheelCreak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.034 * gainScale, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 380 + Math.random() * 160;
    filter.Q.value = 1.6;
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(90 + Math.random() * 30, now + 0.65);
    const og = c.createGain();
    og.gain.value = 0.35;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.4), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.3;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 0.75);
  } catch { /* audio blocked */ }
}

/** Sharp rift whisper syllable burst. */
function playRiftWhisperHiss(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.7;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.8;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100 + Math.random() * 600;
    filter.Q.value = 2.5;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);

    const voice = c.createOscillator();
    voice.type = "sine";
    voice.frequency.setValueAtTime(220 + Math.random() * 80, now);
    voice.frequency.linearRampToValueAtTime(160 + Math.random() * 40, now + 0.55);
    const vg = c.createGain();
    vg.gain.value = 0;
    vg.gain.linearRampToValueAtTime(0.014 * gainScale, now + 0.12);
    vg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    voice.connect(vg);
    vg.connect(c.destination);
    voice.start(now);
    voice.stop(now + 0.65);
  } catch { /* audio blocked */ }
}

/** Softer thaw drip landing — warmer eaves melt (distinct from cornice). */
function playSnowmeltPlop(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.11;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 1.6);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 650 + Math.random() * 280;
    band.Q.value = 1.4;
    const g = c.createGain();
    g.gain.value = 0.026 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const blip = c.createOscillator();
    blip.type = "sine";
    blip.frequency.setValueAtTime(320 + Math.random() * 60, now);
    blip.frequency.exponentialRampToValueAtTime(140, now + 0.1);
    const bg = c.createGain();
    bg.gain.value = 0.012 * gainScale;
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    blip.connect(bg);
    bg.connect(c.destination);
    blip.start(now);
    blip.stop(now + 0.12);
  } catch { /* audio blocked */ }
}

/** Soft melt-water plop from a snow cornice. */
function playCornicePlop(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.09;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 2);
      data[i] = (Math.random() * 2 - 1) * env * 0.7;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 900 + Math.random() * 500;
    band.Q.value = 1.8;
    const g = c.createGain();
    g.gain.value = 0.03 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const blip = c.createOscillator();
    blip.type = "sine";
    blip.frequency.setValueAtTime(420 + Math.random() * 80, now);
    blip.frequency.exponentialRampToValueAtTime(180, now + 0.08);
    const bg = c.createGain();
    bg.gain.value = 0.014 * gainScale;
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    blip.connect(bg);
    bg.connect(c.destination);
    blip.start(now);
    blip.stop(now + 0.1);
  } catch { /* audio blocked */ }
}

/** Watchtower / hub bronze bell toll. */
function playHubBellToll(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.045 * gainScale, now + 0.02);
    master.gain.setValueAtTime(0.045 * gainScale, now + 0.15);
    master.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    filter.connect(master);

    // Strike transient
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.06), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.5);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.4;
    src.connect(sg);
    sg.connect(filter);
    src.start(now);

    // Bell partials (approximate bronze)
    for (const [freq, vol, dur] of [
      [220, 0.45, 2.8],
      [440, 0.28, 2.2],
      [554, 0.16, 1.6],
      [880, 0.08, 1.1],
    ] as const) {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.985, now + dur);
      const g = c.createGain();
      g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Distant forge hammer on frost-oil anvil. */
function playForgeClang(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.01);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2200;
    filter.connect(master);

    // Metallic strike
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 600;
    const sg = c.createGain();
    sg.gain.value = 0.55;
    src.connect(hipass);
    hipass.connect(sg);
    sg.connect(filter);
    src.start(now);

    // Ringing partials
    for (const [freq, vol, dur] of [[520, 0.35, 0.7], [780, 0.22, 0.55], [1100, 0.12, 0.4]] as const) {
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * (0.98 + Math.random() * 0.04), now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + dur);
      const g = c.createGain();
      g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  } catch { /* audio blocked */ }
}

/** Sharp icicle tip breaking / snapping free. */
function playIcicleSnap(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.12;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 2.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 1800 + Math.random() * 1000;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200 + Math.random() * 1400;
    band.Q.value = 2.8;
    const g = c.createGain();
    g.gain.value = 0.045 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Glass-like ping
    const ping = c.createOscillator();
    ping.type = "triangle";
    ping.frequency.setValueAtTime(2400 + Math.random() * 800, now);
    ping.frequency.exponentialRampToValueAtTime(900, now + 0.1);
    const pg = c.createGain();
    pg.gain.value = 0.018 * gainScale;
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    ping.connect(pg);
    pg.connect(c.destination);
    ping.start(now);
    ping.stop(now + 0.14);
  } catch { /* audio blocked */ }
}

/** Sharp crystalline tick as fence ice settles. */
function playFenceIceTick(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.05;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 2800 + Math.random() * 1600;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 4200 + Math.random() * 1200;
    band.Q.value = 4;
    const g = c.createGain();
    g.gain.value = 0.028 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const ping = c.createOscillator();
    ping.type = "sine";
    ping.frequency.setValueAtTime(5200 + Math.random() * 900, now);
    ping.frequency.exponentialRampToValueAtTime(2400, now + 0.04);
    const pg = c.createGain();
    pg.gain.value = 0.01 * gainScale;
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    ping.connect(pg);
    pg.connect(c.destination);
    ping.start(now);
    ping.stop(now + 0.06);
  } catch { /* audio blocked */ }
}

/** Wooden sled runner scrape / squeak on packed snow. */
function playSledRunnerSqueak(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.04);
    master.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 680 + Math.random() * 220;
    filter.Q.value = 2.2;
    filter.connect(master);

    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180 + Math.random() * 40, now);
    osc.frequency.linearRampToValueAtTime(120 + Math.random() * 30, now + 0.4);
    const og = c.createGain();
    og.gain.value = 0.28;
    osc.connect(og);
    og.connect(filter);

    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.35), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = 1 - i / data.length;
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const sg = c.createGain();
    sg.gain.value = 0.35;
    src.connect(sg);
    sg.connect(filter);

    osc.start(now);
    src.start(now);
    osc.stop(now + 0.5);
  } catch { /* audio blocked */ }
}

/** Ceramic mug clink — short bright tap for hub tavern feel. */
function playMugClink(gainScale = 1, allowDouble = true) {
  try {
    const c = ac();
    const now = c.currentTime;
    // Bright ceramic ping
    const osc = c.createOscillator();
    osc.type = "sine";
    const f0 = 1400 + Math.random() * 500;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, now + 0.12);
    const g = c.createGain();
    g.gain.value = 0.028 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f0;
    bp.Q.value = 8;
    osc.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Soft wood table thud under the clink
    const thud = c.createOscillator();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(180 + Math.random() * 40, now);
    thud.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    const tg = c.createGain();
    tg.gain.value = 0.014 * gainScale;
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    thud.connect(tg);
    tg.connect(c.destination);
    thud.start(now);
    thud.stop(now + 0.11);

    // Occasional second mug answering
    if (allowDouble && Math.random() < 0.4) {
      setTimeout(() => playMugClink(gainScale * 0.65, false), 90 + Math.random() * 70);
    }
  } catch { /* audio blocked */ }
}

/** Soft rift vortex suction whoosh. */
function playVortexWhoosh(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.85;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.4 + 0.6 * t);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(1200, now + dur * 0.6);
    bp.frequency.exponentialRampToValueAtTime(300, now + dur);
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.032 * gainScale, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);
  } catch { /* audio blocked */ }
}

/** Sharp hearth ember pop near campfires. */
function playEmberPop(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.08;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 3);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 2200 + Math.random() * 1200;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3500 + Math.random() * 800;
    band.Q.value = 2.5;
    const g = c.createGain();
    g.gain.value = 0.04 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1800 + Math.random() * 600, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
    const og = c.createGain();
    og.gain.value = 0.012 * gainScale;
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  } catch { /* audio blocked */ }
}

/** Soft snow-owl wingbeat — airy whoosh before a hoot. */
function playOwlWingbeat(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.28;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.4 + 0.6 * Math.sin(t * Math.PI * 2));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(280, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(200, now + dur);
    bp.Q.value = 1.0;
    const g = c.createGain();
    g.gain.value = 0.028 * gainScale;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Second quieter beat
    setTimeout(() => {
      try {
        const c2 = ac();
        const n2 = c2.currentTime;
        const b2 = c2.createBuffer(1, Math.floor(c2.sampleRate * 0.22), c2.sampleRate);
        const d2 = b2.getChannelData(0);
        for (let i = 0; i < d2.length; i++) {
          d2[i] = (Math.random() * 2 - 1) * Math.sin((i / d2.length) * Math.PI);
        }
        const s2 = c2.createBufferSource();
        s2.buffer = b2;
        const f2 = c2.createBiquadFilter();
        f2.type = "bandpass";
        f2.frequency.value = 360;
        const g2 = c2.createGain();
        g2.gain.value = 0.018 * gainScale;
        g2.gain.exponentialRampToValueAtTime(0.001, n2 + 0.22);
        s2.connect(f2);
        f2.connect(g2);
        g2.connect(c2.destination);
        s2.start(n2);
      } catch { /* ignore */ }
    }, 140);
  } catch { /* audio blocked */ }
}

/** Forge bellows pump — leather whoosh into the hearth. */
function playForgeBellows(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.45;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * (0.3 + 0.7 * t);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const low = c.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.setValueAtTime(400, now);
    low.frequency.exponentialRampToValueAtTime(900, now + dur * 0.4);
    low.frequency.exponentialRampToValueAtTime(280, now + dur);
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.04 * gainScale, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(low);
    low.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Soft leather creak under the breath
    const creak = c.createOscillator();
    creak.type = "triangle";
    creak.frequency.setValueAtTime(90 + Math.random() * 30, now);
    creak.frequency.linearRampToValueAtTime(60, now + 0.2);
    const cg = c.createGain();
    cg.gain.value = 0.012 * gainScale;
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    creak.connect(cg);
    cg.connect(c.destination);
    creak.start(now);
    creak.stop(now + 0.28);
  } catch { /* audio blocked */ }
}

/** Soft two-note owl hoot for quiet frost / hub-edge nights. */
function playDistantOwl(gainScale = 1) {
  try {
    const c = ac();
    const now = c.currentTime;
    const master = c.createGain();
    master.gain.value = 0;
    master.connect(c.destination);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.connect(master);

    // hoo —
    const hoot = (start: number, freq: number, dur: number, vol: number) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, now + start + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, now + start);
      g.gain.linearRampToValueAtTime(0.04 * gainScale * vol, now + start + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(g);
      g.connect(filter);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.05);
    };
    hoot(0, 380, 0.35, 1);
    hoot(0.42, 320, 0.55, 0.85);

    master.gain.linearRampToValueAtTime(1, now + 0.05);
    master.gain.setValueAtTime(1, now + 1.1);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
  } catch { /* audio blocked */ }
}

/** Shift wind/drone intensity by world zone. */
export function updateZoneAmbience(playerX: number, playerZ: number, moving = false) {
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
      // Pack chorus more often on glacier / deep outskirts
      const chorus = Math.random() < (0.28 + glacier * 0.25 + outskirts * 0.1);
      if (chorus) playWolfPackChorus(vol);
      else playDistantHowl(vol);
      nextHowlAt = performance.now() + (chorus ? 40_000 : 28_000) + Math.random() * 45_000;
    } else if (!wild && nextHowlAt < performance.now()) {
      // Reset timer so howl can fire soon after entering wilds
      nextHowlAt = performance.now() + 8_000 + Math.random() * 12_000;
    }

    // Quiet owl hoot near Frostmere / hub edge / forest rim (not loud wilds)
    const frostmere = playerX > 8 && playerX < 40 && playerZ > 50 && playerZ < 78;
    const hubEdge = hub && (playerZ > 28 || Math.hypot(playerX, playerZ) > 10);
    const quietWoods = frostmere || hubEdge || (outskirts && !glacier && playerZ < 70);
    if (quietWoods && performance.now() >= nextOwlAt) {
      // Avoid stacking with a howl in the same second
      if (performance.now() + 2000 < nextHowlAt || !wild) {
        playDistantOwl(frostmere ? 0.9 : 0.65);
      }
      nextOwlAt = performance.now() + 22_000 + Math.random() * 40_000;
    } else if (!quietWoods && nextOwlAt < performance.now()) {
      nextOwlAt = performance.now() + 10_000 + Math.random() * 15_000;
    }

    // Distant horn from watchtower / caravan routes
    const nearWatch =
      (playerX > -35 && playerX < 10 && playerZ > 45 && playerZ < 75)
      || (hub && playerZ > 20);
    const caravanPath = outskirts && playerZ > 40 && playerZ < 72;
    if ((nearWatch || caravanPath) && performance.now() >= nextHornAt) {
      // Don't stack with howl/owl
      if (performance.now() + 3000 < nextHowlAt && performance.now() + 2000 < nextOwlAt) {
        playDistantHorn(nearWatch ? 0.85 : 0.55);
      }
      nextHornAt = performance.now() + 35_000 + Math.random() * 55_000;
    } else if (!nearWatch && !caravanPath && nextHornAt < performance.now()) {
      nextHornAt = performance.now() + 12_000 + Math.random() * 18_000;
    }

    // Ice sheet creaks while on the frozen lake
    const onIce = inFrozenLake(playerX, playerZ);
    if (onIce) {
      if (!wasOnIce) {
        playIceSheetCreak(0.85);
        nextIceCreakAt = performance.now() + 4_000 + Math.random() * 6_000;
      } else if (performance.now() >= nextIceCreakAt) {
        playIceSheetCreak(0.55 + Math.random() * 0.35);
        nextIceCreakAt = performance.now() + 7_000 + Math.random() * 14_000;
      }
    }
    wasOnIce = onIce;

    // Door creak when approaching Frostmere ruin doorway or hub lean-to
    const nearRuinDoor = Math.hypot(playerX - 19.5, playerZ - 59.8) < 4.5;
    const nearHubDoor = Math.hypot(playerX + 2.8, playerZ - 6.5) < 3.2;
    const nearDoor = nearRuinDoor || nearHubDoor;
    if (nearDoor && !wasNearDoor) {
      playDoorCreak(nearRuinDoor ? 0.9 : 0.65);
      nextDoorCreakAt = performance.now() + 8_000 + Math.random() * 10_000;
    } else if (nearDoor && performance.now() >= nextDoorCreakAt) {
      playDoorCreak(0.45 + Math.random() * 0.3);
      nextDoorCreakAt = performance.now() + 14_000 + Math.random() * 20_000;
    }
    wasNearDoor = nearDoor;

    // Campfire / hub brazier crackle fades with distance
    if (crackleNode) {
      const dBrazier = Math.hypot(playerX, playerZ);
      const dCamp = Math.hypot(playerX - HUB_CAMPFIRE.x, playerZ - HUB_CAMPFIRE.z);
      const near = Math.min(dBrazier, dCamp);
      const proximity = near < 14 ? Math.max(0, 1 - near / 14) : 0;
      const crackleGain = proximity * proximity * 0.045;
      crackleNode.gain.gain.setTargetAtTime(crackleGain, c.currentTime, 0.35);
      crackleNode.filter.frequency.setTargetAtTime(900 + proximity * 500, c.currentTime, 0.4);

      // Occasional ember pops when close to a hearth
      if (proximity > 0.25 && performance.now() >= nextEmberPopAt) {
        playEmberPop(0.5 + proximity * 0.7);
        nextEmberPopAt = performance.now() + 900 + Math.random() * 2800;
      }
    }

    // Fence ice ticks along the outskirts rails
    if (nearFenceIce(playerX, playerZ) && performance.now() >= nextFenceTickAt) {
      playFenceIceTick(0.55 + Math.random() * 0.4);
      nextFenceTickAt = performance.now() + 2200 + Math.random() * 4500;
    } else if (!nearFenceIce(playerX, playerZ) && nextFenceTickAt < performance.now()) {
      nextFenceTickAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Sled runner squeak when walking the packed track
    const sledDist = sledTrackProximity(playerX, playerZ);
    if (moving && sledDist < 2.4 && performance.now() >= nextSledSqueakAt) {
      const vol = Math.max(0.35, 1 - sledDist / 2.4);
      playSledRunnerSqueak(vol * (0.6 + Math.random() * 0.4));
      nextSledSqueakAt = performance.now() + 1400 + Math.random() * 2800;
    } else if ((!moving || sledDist >= 2.4) && nextSledSqueakAt < performance.now()) {
      nextSledSqueakAt = performance.now() + 800 + Math.random() * 1200;
    }

    // Icicle snap under eaves / arches
    const iceDist = icicleProximity(playerX, playerZ);
    if (iceDist < 12 && performance.now() >= nextIcicleSnapAt) {
      playIcicleSnap(Math.max(0.4, 1 - iceDist / 12));
      nextIcicleSnapAt = performance.now() + 6500 + Math.random() * 12000;
    } else if (iceDist >= 12 && nextIcicleSnapAt < performance.now()) {
      nextIcicleSnapAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Hub tavern chatter murmur near campfire / lean-to crates
    if (chatterNode) {
      const dCamp = Math.hypot(playerX - HUB_CAMPFIRE.x, playerZ - HUB_CAMPFIRE.z);
      const dLean = Math.hypot(playerX + 2.2, playerZ - 6.2);
      const near = Math.min(dCamp, dLean, Math.hypot(playerX, playerZ));
      const prox = near < 11 ? Math.max(0, 1 - near / 11) : 0;
      const chatterGain = prox * prox * 0.028;
      chatterNode.gain.gain.setTargetAtTime(chatterGain, c.currentTime, 0.45);
      chatterNode.filter.frequency.setTargetAtTime(380 + prox * 180, c.currentTime, 0.5);

      // Occasional mug clinks under the murmur
      if (prox > 0.35 && performance.now() >= nextMugClinkAt) {
        playMugClink(0.45 + prox * 0.55);
        nextMugClinkAt = performance.now() + 5000 + Math.random() * 12000;
      } else if (prox <= 0.35 && nextMugClinkAt < performance.now()) {
        nextMugClinkAt = performance.now() + 2500 + Math.random() * 4000;
      }
    }

    // Rift vortex suction whoosh when standing in the pull
    if (inRiftVortexZone(playerX, playerZ) && performance.now() >= nextVortexWhooshAt) {
      playVortexWhoosh(0.7 + Math.random() * 0.3);
      nextVortexWhooshAt = performance.now() + 3500 + Math.random() * 5500;
    } else if (!inRiftVortexZone(playerX, playerZ) && nextVortexWhooshAt < performance.now()) {
      nextVortexWhooshAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Watchtower lantern glass rattle in the wind
    const lanternDist = Math.hypot(playerX + 5, playerZ - 35);
    if (lanternDist < 22 && performance.now() >= nextLanternRattleAt) {
      const vol = Math.max(0.35, 1 - lanternDist / 22);
      playLanternGlassRattle(vol * (0.55 + Math.random() * 0.45));
      nextLanternRattleAt = performance.now() + 3500 + Math.random() * 7000;
    } else if (lanternDist >= 22 && nextLanternRattleAt < performance.now()) {
      nextLanternRattleAt = performance.now() + 2000 + Math.random() * 3000;
    }

    // Distant frost-oil forge hammer
    const forgeDist = Math.hypot(playerX - FROST_OIL_FORGE.x, playerZ - FROST_OIL_FORGE.z);
    if (forgeDist < 38 && performance.now() >= nextForgeClangAt) {
      const vol = Math.max(0.25, 1 - forgeDist / 38);
      playForgeClang(vol * vol * (0.7 + Math.random() * 0.3));
      // Occasional double strike
      if (Math.random() < 0.35) {
        setTimeout(() => playForgeClang(vol * vol * 0.55), 180 + Math.random() * 120);
      }
      nextForgeClangAt = performance.now() + 9000 + Math.random() * 16000;
    } else if (forgeDist >= 38 && nextForgeClangAt < performance.now()) {
      nextForgeClangAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Forge bellows pump whoosh
    const bellowsDist = forgeBellowsProximity(playerX, playerZ);
    if (bellowsDist < 16 && performance.now() >= nextBellowsAt) {
      playForgeBellows(Math.max(0.45, 1 - bellowsDist / 16));
      nextBellowsAt = performance.now() + 2800 + Math.random() * 4500;
    } else if (bellowsDist >= 16 && nextBellowsAt < performance.now()) {
      nextBellowsAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Rift crystal hum bed
    if (crystalHumNode) {
      const hum = riftCrystalHumStrength(playerX, playerZ);
      const humGain = hum * hum * 0.022;
      crystalHumNode.gain.gain.setTargetAtTime(humGain, c.currentTime, 0.8);
      crystalHumNode.lfoGain.gain.setTargetAtTime(humGain * 0.55, c.currentTime, 0.8);
    }

    // Snow owl wingbeats near Frostmere / north perches
    const owlDist = snowOwlProximity(playerX, playerZ);
    if (owlDist < 24 && performance.now() >= nextOwlWingAt) {
      playOwlWingbeat(Math.max(0.4, 1 - owlDist / 24));
      // Often followed by a soft hoot
      if (Math.random() < 0.55) {
        setTimeout(() => playDistantOwl(0.5 + Math.random() * 0.3), 400 + Math.random() * 300);
      }
      nextOwlWingAt = performance.now() + 10000 + Math.random() * 18000;
    } else if (owlDist >= 24 && nextOwlWingAt < performance.now()) {
      nextOwlWingAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Soft melt plops under snow cornices
    const corniceDist = corniceProximity(playerX, playerZ);
    if (corniceDist < 12 && performance.now() >= nextCornicePlopAt) {
      playCornicePlop(Math.max(0.4, 1 - corniceDist / 12));
      nextCornicePlopAt = performance.now() + 2800 + Math.random() * 5500;
    } else if (corniceDist >= 12 && nextCornicePlopAt < performance.now()) {
      nextCornicePlopAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Warm eaves snowmelt plops (hub lean-to / sunward roofs)
    const meltDist = snowmeltProximity(playerX, playerZ);
    if (meltDist < 14 && performance.now() >= nextSnowmeltPlopAt) {
      playSnowmeltPlop(Math.max(0.4, 1 - meltDist / 14));
      nextSnowmeltPlopAt = performance.now() + 2400 + Math.random() * 5000;
    } else if (meltDist >= 14 && nextSnowmeltPlopAt < performance.now()) {
      nextSnowmeltPlopAt = performance.now() + 1200 + Math.random() * 2200;
    }

    // Hub / watchtower bronze bell toll
    const bellDist = Math.hypot(playerX + 5, playerZ - 35);
    const hubish = hub || bellDist < 40;
    if (hubish && bellDist < 45 && performance.now() >= nextHubBellAt) {
      const vol = Math.max(0.3, 1 - bellDist / 45);
      playHubBellToll(vol * (0.65 + Math.random() * 0.35));
      nextHubBellAt = performance.now() + 45_000 + Math.random() * 55_000;
    } else if ((!hubish || bellDist >= 45) && nextHubBellAt < performance.now()) {
      nextHubBellAt = performance.now() + 12_000 + Math.random() * 20_000;
    }

    // Aurora hum swell under open cold sky (not deep rift)
    if (auroraHumNode) {
      const sky =
        (outskirts ? 0.55 : 0)
        + (lake ? 0.85 : 0)
        + (glacier ? 0.7 : 0)
        + (hub && playerZ > 22 ? 0.35 : 0);
      const riftMute = playerZ < -28 ? Math.max(0, 1 - (-playerZ - 28) / 25) : 1;
      const strength = Math.min(1, sky) * riftMute;
      const base = strength * 0.016;
      auroraHumNode.gain.gain.setTargetAtTime(base, c.currentTime, 1.2);
      auroraHumNode.lfoGain.gain.setTargetAtTime(base * 0.6, c.currentTime, 1.2);
    }

    // Snowpack settle thud near banked drifts
    const packDist = snowDriftProximity(playerX, playerZ);
    if (packDist < 12 && performance.now() >= nextSnowpackThudAt) {
      playSnowpackThud(Math.max(0.4, 1 - packDist / 12));
      nextSnowpackThudAt = performance.now() + 7000 + Math.random() * 14000;
    } else if (packDist >= 12 && nextSnowpackThudAt < performance.now()) {
      nextSnowpackThudAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Continuous snowdrift hiss bed
    if (driftHissNode) {
      const hissProx = packDist < 16 ? 1 - packDist / 16 : 0;
      const hissGain = hissProx * 0.022;
      driftHissNode.gain.gain.setTargetAtTime(hissGain, c.currentTime, 0.35);
      driftHissNode.filter.frequency.setTargetAtTime(
        2400 + hissProx * 1400,
        c.currentTime,
        0.4,
      );
    }

    // Torch resin spit near hub pillar flames
    const torchDist = hubTorchProximity(playerX, playerZ);
    if (torchDist < 14 && performance.now() >= nextTorchSpitAt) {
      playTorchResinSpit(Math.max(0.45, 1 - torchDist / 14));
      nextTorchSpitAt = performance.now() + 1800 + Math.random() * 4200;
    } else if (torchDist >= 14 && nextTorchSpitAt < performance.now()) {
      nextTorchSpitAt = performance.now() + 1200 + Math.random() * 2000;
    }

    // Lake shore lap along the ice rim
    if (nearLakeShore(playerX, playerZ, 7) && performance.now() >= nextShoreLapAt) {
      const edge = Math.abs(lakeShoreSignedDist(playerX, playerZ));
      const vol = Math.max(0.35, 1 - edge / 7);
      playLakeShoreLap(vol * (0.6 + Math.random() * 0.4));
      nextShoreLapAt = performance.now() + 2200 + Math.random() * 4000;
    } else if (!nearLakeShore(playerX, playerZ, 7) && nextShoreLapAt < performance.now()) {
      nextShoreLapAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Pinecone drops in forest clusters
    const pineProx = pineForestProximity(playerX, playerZ);
    if (pineProx > 0.25 && performance.now() >= nextPineConeAt) {
      playPineConeDrop(0.45 + pineProx * 0.55);
      nextPineConeAt = performance.now() + 4500 + Math.random() * 10000;
    } else if (pineProx <= 0.25 && nextPineConeAt < performance.now()) {
      nextPineConeAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Abandoned cart wheel creak near Frostmere
    const wagonDist = wagonProximity(playerX, playerZ);
    if (wagonDist < 14 && performance.now() >= nextWagonCreakAt) {
      playWagonWheelCreak(Math.max(0.4, 1 - wagonDist / 14));
      nextWagonCreakAt = performance.now() + 5500 + Math.random() * 11000;
    } else if (wagonDist >= 14 && nextWagonCreakAt < performance.now()) {
      nextWagonCreakAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Hub supply cart axle groan
    const hubCartDist = hubCartProximity(playerX, playerZ);
    if (hubCartDist < 14 && performance.now() >= nextHubCartGroanAt) {
      playHubCartGroan(Math.max(0.45, 1 - hubCartDist / 14));
      nextHubCartGroanAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (hubCartDist >= 14 && nextHubCartGroanAt < performance.now()) {
      nextHubCartGroanAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Deep rift void pulse
    const riftPulse = deepRiftPulseStrength(playerX, playerZ);
    if (riftPulse > 0.25 && performance.now() >= nextDeepRiftPulseAt) {
      playDeepRiftPulse(0.5 + riftPulse * 0.5);
      nextDeepRiftPulseAt = performance.now() + 5500 + Math.random() * 7000;
    } else if (riftPulse <= 0.25 && nextDeepRiftPulseAt < performance.now()) {
      nextDeepRiftPulseAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Pine canopy snow dump thud
    const dumpProx = pineForestProximity(playerX, playerZ);
    if (dumpProx > 0.2 && performance.now() >= nextPineDumpAt) {
      playPineSnowDump(0.4 + dumpProx * 0.55);
      nextPineDumpAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (dumpProx <= 0.2 && nextPineDumpAt < performance.now()) {
      nextPineDumpAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Hub well bucket / crank creak
    const wellDist = hubWellProximity(playerX, playerZ);
    if (wellDist < 12 && performance.now() >= nextWellCreakAt) {
      playWellBucketCreak(Math.max(0.45, 1 - wellDist / 12));
      nextWellCreakAt = performance.now() + 4500 + Math.random() * 8000;
    } else if (wellDist >= 12 && nextWellCreakAt < performance.now()) {
      nextWellCreakAt = performance.now() + 2000 + Math.random() * 3500;
    }

    // Frostmere gate hinge groan
    const gateDist = frostmereGateProximity(playerX, playerZ);
    if (gateDist < 16 && performance.now() >= nextGateHingeAt) {
      playGateHingeCreak(Math.max(0.4, 1 - gateDist / 16));
      nextGateHingeAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (gateDist >= 16 && nextGateHingeAt < performance.now()) {
      nextGateHingeAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Soft aurora glitter chimes under open cold sky
    const glitter = auroraGlitterStrength(playerX, playerZ);
    if (glitter > 0.35 && performance.now() >= nextAuroraGlitterChimeAt) {
      playAuroraGlitterChime(0.4 + glitter * 0.6);
      nextAuroraGlitterChimeAt = performance.now() + 3500 + Math.random() * 7000;
    } else if (glitter <= 0.35 && nextAuroraGlitterChimeAt < performance.now()) {
      nextAuroraGlitterChimeAt = performance.now() + 2000 + Math.random() * 3000;
    }

    // Tavern kettle steam hiss
    const kettleDist = tavernKettleProximity(playerX, playerZ);
    if (kettleDist < 12 && performance.now() >= nextKettleHissAt) {
      playKettleHiss(Math.max(0.45, 1 - kettleDist / 12));
      nextKettleHissAt = performance.now() + 3500 + Math.random() * 6000;
    } else if (kettleDist >= 12 && nextKettleHissAt < performance.now()) {
      nextKettleHissAt = performance.now() + 1500 + Math.random() * 2500;
    }

    // Glacier ice shelf crack
    const shelfDist = iceShelfProximity(playerX, playerZ);
    if (shelfDist < 18 && performance.now() >= nextIceShelfCrackAt) {
      playIceShelfCrack(Math.max(0.4, 1 - shelfDist / 18));
      nextIceShelfCrackAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (shelfDist >= 18 && nextIceShelfCrackAt < performance.now()) {
      nextIceShelfCrackAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Hub chicken scratch / cluck
    const chickenDist = hubChickenProximity(playerX, playerZ);
    if (chickenDist < 10 && performance.now() >= nextChickenScratchAt) {
      playChickenScratch(Math.max(0.45, 1 - chickenDist / 10));
      nextChickenScratchAt = performance.now() + 2800 + Math.random() * 5000;
    } else if (chickenDist >= 10 && nextChickenScratchAt < performance.now()) {
      nextChickenScratchAt = performance.now() + 1200 + Math.random() * 2000;
    }

    // Hub broom sweep
    const broomDist = hubBroomProximity(playerX, playerZ);
    if (broomDist < 11 && performance.now() >= nextBroomSweepAt) {
      playBroomSweep(Math.max(0.45, 1 - broomDist / 11));
      nextBroomSweepAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (broomDist >= 11 && nextBroomSweepAt < performance.now()) {
      nextBroomSweepAt = performance.now() + 2000 + Math.random() * 3500;
    }

    // Lake ice fish-hole nibble
    const holeDist = lakeFishHoleProximity(playerX, playerZ);
    if (holeDist < 14 && performance.now() >= nextFishNibbleAt) {
      playFishHoleNibble(Math.max(0.4, 1 - holeDist / 14));
      nextFishNibbleAt = performance.now() + 4000 + Math.random() * 8000;
    } else if (holeDist >= 14 && nextFishNibbleAt < performance.now()) {
      nextFishNibbleAt = performance.now() + 2000 + Math.random() * 3000;
    }

    // Watchtower horn with echo (near the brass horn itself)
    const hornDist = watchtowerHornProximity(playerX, playerZ);
    if (hornDist < 32 && performance.now() >= nextWatchHornAt) {
      if (performance.now() + 3000 < nextHowlAt && performance.now() + 2000 < nextOwlAt) {
        playWatchtowerHornEcho(Math.max(0.5, 1 - hornDist / 32));
        // Align with distant-horn timer so they don't double-stack
        nextHornAt = performance.now() + 35_000 + Math.random() * 55_000;
      }
      nextWatchHornAt = performance.now() + 28_000 + Math.random() * 45_000;
    } else if (hornDist >= 32 && nextWatchHornAt < performance.now()) {
      nextWatchHornAt = performance.now() + 10_000 + Math.random() * 15_000;
    }

    // Hub washbasin drip
    const basinDist = hubWashbasinProximity(playerX, playerZ);
    if (basinDist < 10 && performance.now() >= nextBasinDripAt) {
      playWashbasinDrip(Math.max(0.45, 1 - basinDist / 10));
      nextBasinDripAt = performance.now() + 1800 + Math.random() * 3200;
    } else if (basinDist >= 10 && nextBasinDripAt < performance.now()) {
      nextBasinDripAt = performance.now() + 1000 + Math.random() * 1800;
    }

    // Pine woodpecker taps
    const peckDist = pineWoodpeckerProximity(playerX, playerZ);
    if (peckDist < 18 && performance.now() >= nextWoodpeckerAt) {
      playWoodpeckerTap(Math.max(0.4, 1 - peckDist / 18));
      nextWoodpeckerAt = performance.now() + 6000 + Math.random() * 12000;
    } else if (peckDist >= 18 && nextWoodpeckerAt < performance.now()) {
      nextWoodpeckerAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Rift ice chime tinkle
    const chimeDist = riftIceChimeProximity(playerX, playerZ);
    if (chimeDist < 16 && performance.now() >= nextIceChimeAt) {
      playRiftIceChime(Math.max(0.45, 1 - chimeDist / 16));
      nextIceChimeAt = performance.now() + 4500 + Math.random() * 8000;
    } else if (chimeDist >= 16 && nextIceChimeAt < performance.now()) {
      nextIceChimeAt = performance.now() + 2000 + Math.random() * 3500;
    }

    // Hub laundry line flap
    const laundryDist = hubLaundryProximity(playerX, playerZ);
    if (laundryDist < 12 && performance.now() >= nextLaundryFlapAt) {
      playLaundryFlap(Math.max(0.45, 1 - laundryDist / 12));
      nextLaundryFlapAt = performance.now() + 4500 + Math.random() * 8000;
    } else if (laundryDist >= 12 && nextLaundryFlapAt < performance.now()) {
      nextLaundryFlapAt = performance.now() + 2000 + Math.random() * 3500;
    }

    // Glacier ice axe ring
    const axeDist = glacierIceAxeProximity(playerX, playerZ);
    if (axeDist < 16 && performance.now() >= nextIceAxeRingAt) {
      playIceAxeRing(Math.max(0.4, 1 - axeDist / 16));
      nextIceAxeRingAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (axeDist >= 16 && nextIceAxeRingAt < performance.now()) {
      nextIceAxeRingAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Outskirts sled bell jingle
    const sledBellDist = outskirtsSledBellProximity(playerX, playerZ);
    if (sledBellDist < 14 && performance.now() >= nextSledBellAt) {
      playSledBellJingle(Math.max(0.45, 1 - sledBellDist / 14));
      nextSledBellAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (sledBellDist >= 14 && nextSledBellAt < performance.now()) {
      nextSledBellAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Hub spice rack rattle
    const spiceDist = hubSpiceRackProximity(playerX, playerZ);
    if (spiceDist < 10 && performance.now() >= nextSpiceRattleAt) {
      playSpiceRattle(Math.max(0.45, 1 - spiceDist / 10));
      nextSpiceRattleAt = performance.now() + 4000 + Math.random() * 7000;
    } else if (spiceDist >= 10 && nextSpiceRattleAt < performance.now()) {
      nextSpiceRattleAt = performance.now() + 2000 + Math.random() * 3000;
    }

    // Frozen lake seal call
    const sealDist = lakeSealProximity(playerX, playerZ);
    if (sealDist < 20 && performance.now() >= nextSealCallAt) {
      playSealCall(Math.max(0.4, 1 - sealDist / 20));
      nextSealCallAt = performance.now() + 12000 + Math.random() * 20000;
    } else if (sealDist >= 20 && nextSealCallAt < performance.now()) {
      nextSealCallAt = performance.now() + 5000 + Math.random() * 8000;
    }

    // Rift glyph pulse thrum
    const glyphDist = riftGlyphProximity(playerX, playerZ);
    if (glyphDist < 14 && performance.now() >= nextGlyphPulseAt) {
      playGlyphPulse(Math.max(0.45, 1 - glyphDist / 14));
      nextGlyphPulseAt = performance.now() + 5000 + Math.random() * 7000;
    } else if (glyphDist >= 14 && nextGlyphPulseAt < performance.now()) {
      nextGlyphPulseAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Hub chopping block thud
    const chopDist = hubChoppingBlockProximity(playerX, playerZ);
    if (chopDist < 11 && performance.now() >= nextChopThudAt) {
      playChopThud(Math.max(0.45, 1 - chopDist / 11));
      nextChopThudAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (chopDist >= 11 && nextChopThudAt < performance.now()) {
      nextChopThudAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Glacier snow bridge creak
    const bridgeDist = glacierSnowBridgeProximity(playerX, playerZ);
    if (bridgeDist < 16 && performance.now() >= nextBridgeCreakAt) {
      playSnowBridgeCreak(Math.max(0.4, 1 - bridgeDist / 16));
      nextBridgeCreakAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (bridgeDist >= 16 && nextBridgeCreakAt < performance.now()) {
      nextBridgeCreakAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Frostmere raven caw
    const ravenDist = frostmereRavenProximity(playerX, playerZ);
    if (ravenDist < 18 && performance.now() >= nextRavenCawAt) {
      playRavenCaw(Math.max(0.4, 1 - ravenDist / 18));
      nextRavenCawAt = performance.now() + 9000 + Math.random() * 16000;
    } else if (ravenDist >= 18 && nextRavenCawAt < performance.now()) {
      nextRavenCawAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Hub grindstone spin
    const grindDist = hubGrindstoneProximity(playerX, playerZ);
    if (grindDist < 11 && performance.now() >= nextGrindSpinAt) {
      playGrindSpin(Math.max(0.45, 1 - grindDist / 11));
      nextGrindSpinAt = performance.now() + 5500 + Math.random() * 9000;
    } else if (grindDist >= 11 && nextGrindSpinAt < performance.now()) {
      nextGrindSpinAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Lake ice skate scrape
    const skateDist = lakeIceSkateProximity(playerX, playerZ);
    if (skateDist < 14 && performance.now() >= nextSkateScrapeAt) {
      playSkateScrape(Math.max(0.4, 1 - skateDist / 14));
      nextSkateScrapeAt = performance.now() + 6000 + Math.random() * 10000;
    } else if (skateDist >= 14 && nextSkateScrapeAt < performance.now()) {
      nextSkateScrapeAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Rift void whisper syllables
    const voidDist = riftVoidWhisperProximity(playerX, playerZ);
    if (voidDist < 14 && performance.now() >= nextVoidWhisperAt) {
      playVoidWhisper(Math.max(0.4, 1 - voidDist / 14));
      nextVoidWhisperAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (voidDist >= 14 && nextVoidWhisperAt < performance.now()) {
      nextVoidWhisperAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Hub anvil ring
    const anvilDist = hubAnvilProximity(playerX, playerZ);
    if (anvilDist < 11 && performance.now() >= nextAnvilRingAt) {
      playAnvilRing(Math.max(0.45, 1 - anvilDist / 11));
      nextAnvilRingAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (anvilDist >= 11 && nextAnvilRingAt < performance.now()) {
      nextAnvilRingAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Glacier wind chime
    const windChimeDist = glacierWindChimeProximity(playerX, playerZ);
    if (windChimeDist < 15 && performance.now() >= nextWindChimeAt) {
      playGlacierWindChime(Math.max(0.4, 1 - windChimeDist / 15));
      nextWindChimeAt = performance.now() + 6000 + Math.random() * 11000;
    } else if (windChimeDist >= 15 && nextWindChimeAt < performance.now()) {
      nextWindChimeAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Outskirts ridge wolf howl
    const wolfDist = outskirtsWolfProximity(playerX, playerZ);
    if (wolfDist < 22 && performance.now() >= nextWolfHowlAt) {
      playOutskirtsWolfHowl(Math.max(0.4, 1 - wolfDist / 22));
      nextWolfHowlAt = performance.now() + 12000 + Math.random() * 18000;
    } else if (wolfDist >= 22 && nextWolfHowlAt < performance.now()) {
      nextWolfHowlAt = performance.now() + 5000 + Math.random() * 8000;
    }

    // Hub barrel roll
    const barrelDist = hubBarrelProximity(playerX, playerZ);
    if (barrelDist < 12 && performance.now() >= nextBarrelRollAt) {
      playBarrelRoll(Math.max(0.45, 1 - barrelDist / 12));
      nextBarrelRollAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (barrelDist >= 12 && nextBarrelRollAt < performance.now()) {
      nextBarrelRollAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Lake snowman tip thump
    const snowmanDist = lakeSnowmanProximity(playerX, playerZ);
    if (snowmanDist < 14 && performance.now() >= nextSnowmanThumpAt) {
      playSnowmanThump(Math.max(0.4, 1 - snowmanDist / 14));
      nextSnowmanThumpAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (snowmanDist >= 14 && nextSnowmanThumpAt < performance.now()) {
      nextSnowmanThumpAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Rift crystal crack
    const crystalDist = riftCrystalCrackProximity(playerX, playerZ);
    if (crystalDist < 14 && performance.now() >= nextCrystalCrackAt) {
      playCrystalCrack(Math.max(0.4, 1 - crystalDist / 14));
      nextCrystalCrackAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (crystalDist >= 14 && nextCrystalCrackAt < performance.now()) {
      nextCrystalCrackAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Hub door knocker
    const knockDist = hubDoorKnockerProximity(playerX, playerZ);
    if (knockDist < 10 && performance.now() >= nextDoorKnockAt) {
      playDoorKnock(Math.max(0.45, 1 - knockDist / 10));
      nextDoorKnockAt = performance.now() + 9000 + Math.random() * 14000;
    } else if (knockDist >= 10 && nextDoorKnockAt < performance.now()) {
      nextDoorKnockAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Glacier ridge flag snap
    const gFlagDist = glacierFlagProximity(playerX, playerZ);
    if (gFlagDist < 16 && performance.now() >= nextGlacierFlagSnapAt) {
      playGlacierFlagSnap(Math.max(0.4, 1 - gFlagDist / 16));
      nextGlacierFlagSnapAt = performance.now() + 5500 + Math.random() * 10000;
    } else if (gFlagDist >= 16 && nextGlacierFlagSnapAt < performance.now()) {
      nextGlacierFlagSnapAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Outskirts campfire spit
    const campDist = outskirtsCampfireProximity(playerX, playerZ);
    if (campDist < 12 && performance.now() >= nextCampSpitAt) {
      playCampfireSpit(Math.max(0.45, 1 - campDist / 12));
      nextCampSpitAt = performance.now() + 3500 + Math.random() * 7000;
    } else if (campDist >= 12 && nextCampSpitAt < performance.now()) {
      nextCampSpitAt = performance.now() + 2000 + Math.random() * 4000;
    }

    // Hub hanging lantern sway
    const hangLanternDist = hubHangingLanternProximity(playerX, playerZ);
    if (hangLanternDist < 11 && performance.now() >= nextLanternSwayAt) {
      playLanternSway(Math.max(0.45, 1 - hangLanternDist / 11));
      nextLanternSwayAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (hangLanternDist >= 11 && nextLanternSwayAt < performance.now()) {
      nextLanternSwayAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Lake ice saw scrape
    const iceSawDist = lakeIceSawProximity(playerX, playerZ);
    if (iceSawDist < 13 && performance.now() >= nextIceSawAt) {
      playIceSawScrape(Math.max(0.4, 1 - iceSawDist / 13));
      nextIceSawAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (iceSawDist >= 13 && nextIceSawAt < performance.now()) {
      nextIceSawAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Rift moth swarm flutter
    const mothDist = riftMothSwarmProximity(playerX, playerZ);
    if (mothDist < 14 && performance.now() >= nextMothFlutterAt) {
      playMothFlutter(Math.max(0.4, 1 - mothDist / 14));
      nextMothFlutterAt = performance.now() + 6000 + Math.random() * 11000;
    } else if (mothDist >= 14 && nextMothFlutterAt < performance.now()) {
      nextMothFlutterAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Hub water trough lap
    const troughDist = hubWaterTroughProximity(playerX, playerZ);
    if (troughDist < 11 && performance.now() >= nextTroughLapAt) {
      playTroughLap(Math.max(0.45, 1 - troughDist / 11));
      nextTroughLapAt = performance.now() + 6000 + Math.random() * 11000;
    } else if (troughDist >= 11 && nextTroughLapAt < performance.now()) {
      nextTroughLapAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Glacier pickaxe chip
    const pickDist = glacierPickaxeProximity(playerX, playerZ);
    if (pickDist < 14 && performance.now() >= nextPickChipAt) {
      playPickaxeChip(Math.max(0.4, 1 - pickDist / 14));
      nextPickChipAt = performance.now() + 5500 + Math.random() * 10000;
    } else if (pickDist >= 14 && nextPickChipAt < performance.now()) {
      nextPickChipAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Outskirts crow flap
    const crowDist = outskirtsCrowProximity(playerX, playerZ);
    if (crowDist < 18 && performance.now() >= nextCrowFlapAt) {
      playCrowFlap(Math.max(0.4, 1 - crowDist / 18));
      nextCrowFlapAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (crowDist >= 18 && nextCrowFlapAt < performance.now()) {
      nextCrowFlapAt = performance.now() + 4000 + Math.random() * 6000;
    }

    // Hub boot rack thud
    const bootDist = hubBootRackProximity(playerX, playerZ);
    if (bootDist < 10 && performance.now() >= nextBootThudAt) {
      playBootThud(Math.max(0.45, 1 - bootDist / 10));
      nextBootThudAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (bootDist >= 10 && nextBootThudAt < performance.now()) {
      nextBootThudAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Lake reed rustle
    const reedDist = lakeReedRustleProximity(playerX, playerZ);
    if (reedDist < 13 && performance.now() >= nextReedRustleAt) {
      playReedRustle(Math.max(0.4, 1 - reedDist / 13));
      nextReedRustleAt = performance.now() + 5000 + Math.random() * 9000;
    } else if (reedDist >= 13 && nextReedRustleAt < performance.now()) {
      nextReedRustleAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Rift ash fall hiss
    const ashDist = riftAshFallProximity(playerX, playerZ);
    if (ashDist < 15 && performance.now() >= nextAshHissAt) {
      playAshHiss(Math.max(0.4, 1 - ashDist / 15));
      nextAshHissAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (ashDist >= 15 && nextAshHissAt < performance.now()) {
      nextAshHissAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Catalog feel ambience (stages 1000401–1100000)
    tickFeelAudio(playerX, playerZ);

    // Rift whisper bed + occasional hiss syllables
    if (riftWhisperNode) {
      const riftStrength =
        playerZ < -20
          ? Math.min(1, (-playerZ - 20) / 35)
          : 0;
      const deep = playerZ < -48 ? Math.min(1, (-playerZ - 48) / 20) : 0;
      const whisperGain = riftStrength * riftStrength * (0.022 + deep * 0.018);
      riftWhisperNode.gain.gain.setTargetAtTime(whisperGain, c.currentTime, 0.6);
      riftWhisperNode.filter.frequency.setTargetAtTime(
        700 + riftStrength * 500 + deep * 300,
        c.currentTime,
        0.7,
      );

      if (riftStrength > 0.25 && performance.now() >= nextRiftHissAt) {
        playRiftWhisperHiss(0.5 + riftStrength * 0.6 + deep * 0.3);
        nextRiftHissAt = performance.now() + 8000 + Math.random() * 16000;
      } else if (riftStrength <= 0.25 && nextRiftHissAt < performance.now()) {
        nextRiftHissAt = performance.now() + 4000 + Math.random() * 6000;
      }
    }

    // Flag / guy-line rope snap
    const ropeDist = ropeProximity(playerX, playerZ);
    if (ropeDist < 16 && performance.now() >= nextRopeSnapAt) {
      playFlagRopeSnap(Math.max(0.4, 1 - ropeDist / 16));
      nextRopeSnapAt = performance.now() + 7000 + Math.random() * 14000;
    } else if (ropeDist >= 16 && nextRopeSnapAt < performance.now()) {
      nextRopeSnapAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Hub banner cloth snap gust
    const flagDist = hubFlagProximity(playerX, playerZ);
    if (flagDist < 18 && performance.now() >= nextFlagClothSnapAt) {
      playFlagClothSnap(Math.max(0.45, 1 - flagDist / 18));
      nextFlagClothSnapAt = performance.now() + 6500 + Math.random() * 12000;
    } else if (flagDist >= 18 && nextFlagClothSnapAt < performance.now()) {
      nextFlagClothSnapAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Glacier crevasse cold breath sigh
    const crevDist = crevasseProximity(playerX, playerZ);
    if (crevDist < 20 && performance.now() >= nextCrevasseSighAt) {
      playCrevasseSigh(Math.max(0.4, 1 - crevDist / 20));
      nextCrevasseSighAt = performance.now() + 8000 + Math.random() * 14000;
    } else if (crevDist >= 20 && nextCrevasseSighAt < performance.now()) {
      nextCrevasseSighAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Lake frost bloom crackle while on ice
    if (inFrozenLake(playerX, playerZ) && performance.now() >= nextFrostBloomAt) {
      playFrostBloomCrackle(0.55 + Math.random() * 0.4);
      nextFrostBloomAt = performance.now() + 7000 + Math.random() * 12000;
    } else if (!inFrozenLake(playerX, playerZ) && nextFrostBloomAt < performance.now()) {
      nextFrostBloomAt = performance.now() + 3000 + Math.random() * 5000;
    }

    // Cavern drip echoes in deep rift
    if (inCavernDripZone(playerX, playerZ) && performance.now() >= nextCavernDripAt) {
      const depth = Math.min(1, Math.max(0, (-playerZ - 38) / 30));
      playCavernDripEcho(0.5 + depth * 0.5);
      nextCavernDripAt = performance.now() + 2800 + Math.random() * 5500;
    } else if (!inCavernDripZone(playerX, playerZ) && nextCavernDripAt < performance.now()) {
      nextCavernDripAt = performance.now() + 2000 + Math.random() * 3000;
    }

    // Distant avalanche rumble on glacier ridges / high west
    const avalancheZone =
      inGlacierPass(playerX, playerZ)
      || (playerX < -40 && playerZ > 50);
    if (avalancheZone && performance.now() >= nextAvalancheAt) {
      // Don't stack with horn/howl
      if (performance.now() + 4000 < nextHowlAt && performance.now() + 3000 < nextHornAt) {
        const ridge = playerZ > 68 || playerX < -55 ? 0.95 : 0.65;
        playAvalancheRumble(ridge);
      }
      nextAvalancheAt = performance.now() + 45_000 + Math.random() * 70_000;
    } else if (!avalancheZone && nextAvalancheAt < performance.now()) {
      nextAvalancheAt = performance.now() + 15_000 + Math.random() * 25_000;
    }

    // Sled dog barks along pack routes
    const dogDist = sledDogProximity(playerX, playerZ);
    if (dogDist < 14 && performance.now() >= nextDogBarkAt) {
      playSledDogBark(Math.max(0.4, 1 - dogDist / 14));
      nextDogBarkAt = performance.now() + 5000 + Math.random() * 12000;
    } else if (dogDist >= 14 && nextDogBarkAt < performance.now()) {
      nextDogBarkAt = performance.now() + 2500 + Math.random() * 4000;
    }

    // Watchtower / tower shutter bangs
    const shutterDist = shutterProximity(playerX, playerZ);
    if (shutterDist < 20 && performance.now() >= nextShutterBangAt) {
      playShutterBang(Math.max(0.4, 1 - shutterDist / 20));
      nextShutterBangAt = performance.now() + 8000 + Math.random() * 16000;
    } else if (shutterDist >= 20 && nextShutterBangAt < performance.now()) {
      nextShutterBangAt = performance.now() + 3500 + Math.random() * 5000;
    }

    // Glacier wind sting — sharp cold knife on the pass
    if (inGlacierPass(playerX, playerZ) && performance.now() >= nextGlacierStingAt) {
      const stingVol = inGlacierHazardZone(playerX, playerZ) || playerX < -45 || playerZ > 70
        ? 0.95
        : 0.65;
      playGlacierWindSting(stingVol);
      nextGlacierStingAt = performance.now() + 9000 + Math.random() * 16000;
    } else if (!inGlacierPass(playerX, playerZ) && nextGlacierStingAt < performance.now()) {
      nextGlacierStingAt = performance.now() + 4000 + Math.random() * 6000;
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
  if (driftHissNode) {
    try { driftHissNode.src.stop(); } catch { /* ignore */ }
    driftHissNode = null;
  }
  if (crackleNode) {
    try { crackleNode.src.stop(); } catch { /* ignore */ }
    crackleNode = null;
  }
  if (chatterNode) {
    try { chatterNode.src.stop(); } catch { /* ignore */ }
    chatterNode.voices.forEach((v) => {
      try { v.stop(); } catch { /* ignore */ }
    });
    chatterNode = null;
  }
  if (auroraHumNode) {
    auroraHumNode.oscs.forEach((o) => {
      try { o.stop(); } catch { /* ignore */ }
    });
    try { auroraHumNode.lfo.stop(); } catch { /* ignore */ }
    auroraHumNode = null;
  }
  if (crystalHumNode) {
    crystalHumNode.oscs.forEach((o) => {
      try { o.stop(); } catch { /* ignore */ }
    });
    try { crystalHumNode.lfo.stop(); } catch { /* ignore */ }
    crystalHumNode = null;
  }
  if (riftWhisperNode) {
    try { riftWhisperNode.src.stop(); } catch { /* ignore */ }
    riftWhisperNode.voices.forEach((v) => {
      try { v.stop(); } catch { /* ignore */ }
    });
    riftWhisperNode = null;
  }
  nextHowlAt = 0;
  nextOwlAt = 0;
  nextIceCreakAt = 0;
  nextHornAt = 0;
  nextDoorCreakAt = 0;
  nextEmberPopAt = 0;
  nextFenceTickAt = 0;
  nextSledSqueakAt = 0;
  nextIcicleSnapAt = 0;
  nextLanternRattleAt = 0;
  nextForgeClangAt = 0;
  nextCornicePlopAt = 0;
  nextSnowmeltPlopAt = 0;
  nextFlagClothSnapAt = 0;
  nextCrevasseSighAt = 0;
  nextFrostBloomAt = 0;
  nextBellowsAt = 0;
  nextOwlWingAt = 0;
  nextHubCartGroanAt = 0;
  nextDeepRiftPulseAt = 0;
  nextPineDumpAt = 0;
  nextWellCreakAt = 0;
  nextGateHingeAt = 0;
  nextAuroraGlitterChimeAt = 0;
  nextKettleHissAt = 0;
  nextIceShelfCrackAt = 0;
  nextChickenScratchAt = 0;
  nextBroomSweepAt = 0;
  nextFishNibbleAt = 0;
  nextWatchHornAt = 0;
  nextBasinDripAt = 0;
  nextWoodpeckerAt = 0;
  nextIceChimeAt = 0;
  nextLaundryFlapAt = 0;
  nextIceAxeRingAt = 0;
  nextSledBellAt = 0;
  nextSpiceRattleAt = 0;
  nextSealCallAt = 0;
  nextGlyphPulseAt = 0;
  nextChopThudAt = 0;
  nextBridgeCreakAt = 0;
  nextRavenCawAt = 0;
  nextGrindSpinAt = 0;
  nextSkateScrapeAt = 0;
  nextVoidWhisperAt = 0;
  nextAnvilRingAt = 0;
  nextWindChimeAt = 0;
  nextWolfHowlAt = 0;
  nextBarrelRollAt = 0;
  nextSnowmanThumpAt = 0;
  nextCrystalCrackAt = 0;
  nextDoorKnockAt = 0;
  nextGlacierFlagSnapAt = 0;
  nextCampSpitAt = 0;
  nextLanternSwayAt = 0;
  nextIceSawAt = 0;
  nextMothFlutterAt = 0;
  nextTroughLapAt = 0;
  nextPickChipAt = 0;
  nextCrowFlapAt = 0;
  nextBootThudAt = 0;
  nextReedRustleAt = 0;
  nextAshHissAt = 0;
  hornEchoUntil = 0;
  iceChimeUntil = 0;
  glyphPulseUntil = 0;
  voidWhisperUntil = 0;
  crystalCrackUntil = 0;
  mothFlutterUntil = 0;
  ashHissUntil = 0;
  resetFeelAudio();
  nextHubBellAt = 0;
  nextSnowpackThudAt = 0;
  nextTorchSpitAt = 0;
  nextShoreLapAt = 0;
  nextPineConeAt = 0;
  nextWagonCreakAt = 0;
  nextRiftHissAt = 0;
  nextRopeSnapAt = 0;
  nextCavernDripAt = 0;
  nextAvalancheAt = 0;
  nextDogBarkAt = 0;
  nextShutterBangAt = 0;
  wasNearDoor = false;
  wasOnIce = false;
}

function snowCrunch(deep = false) {
  try {
    const c = ac();
    const dur = deep ? 0.11 : 0.07;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = 1 - i / data.length;
      data[i] = (Math.random() * 2 - 1) * env * env * (deep ? 0.7 : 0.55);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = deep
      ? 620 + Math.random() * 280
      : 1400 + Math.random() * 600;
    filter.Q.value = deep ? 0.55 : 0.7;
    const g = c.createGain();
    g.gain.value = deep ? 0.055 : 0.045;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();

    if (deep) {
      // Soft pack-compression thud under the crunch
      const thump = c.createOscillator();
      thump.type = "sine";
      thump.frequency.setValueAtTime(70 + Math.random() * 15, c.currentTime);
      thump.frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.1);
      const tg = c.createGain();
      tg.gain.value = 0.018;
      tg.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
      thump.connect(tg);
      tg.connect(c.destination);
      thump.start(c.currentTime);
      thump.stop(c.currentTime + 0.13);
    }
  } catch { /* audio blocked */ }
}

/** Thin surface-frost crack — crust underfoot (not open lake ice). */
function frostCrustCrack() {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.07;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 3.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 2400 + Math.random() * 1100;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 4500 + Math.random() * 1000;
    band.Q.value = 2.2;
    const g = c.createGain();
    g.gain.value = 0.038;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Light crunch under the crack
    const crunch = c.createBufferSource();
    const cbuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.05), c.sampleRate);
    const cd = cbuf.getChannelData(0);
    for (let i = 0; i < cd.length; i++) {
      cd[i] = (Math.random() * 2 - 1) * (1 - i / cd.length) * 0.4;
    }
    crunch.buffer = cbuf;
    const cg = c.createGain();
    cg.gain.value = 0.02;
    const cf = c.createBiquadFilter();
    cf.type = "bandpass";
    cf.frequency.value = 1600;
    crunch.connect(cf);
    cf.connect(cg);
    cg.connect(c.destination);
    crunch.start(now);
  } catch { /* audio blocked */ }
}

/** Sharp ice-plate crack for Frozen Lake footsteps. */
function iceCrack() {
  try {
    const c = ac();
    const now = c.currentTime;
    const dur = 0.12;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 2.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hipass = c.createBiquadFilter();
    hipass.type = "highpass";
    hipass.frequency.value = 1800 + Math.random() * 900;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200 + Math.random() * 800;
    band.Q.value = 1.4;
    const g = c.createGain();
    g.gain.value = 0.055;
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hipass);
    hipass.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(now);

    // Soft glassy ring under the crack
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920 + Math.random() * 180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    const og = c.createGain();
    og.gain.value = 0.018;
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og);
    og.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } catch { /* audio blocked */ }
}

/** Snow crunch, frost crust, or lake ice depending on ground. */
export function playFootstep(x: number, z: number) {
  if (inFrozenLake(x, z)) playSfx("iceStep");
  else if (onFrostCrust(x, z)) playSfx("frostStep");
  else if (
    z > OUTSKIRTS_MIN_Z
    && Math.hypot(x, z) > 11
    && (z > 50 || x < -30 || inGlacierPass(x, z))
  ) {
    playSfx("deepStep");
  } else playSfx("step");
}

export function playSfx(type: SfxType) {
  resumeAudio();
  switch (type) {
    case "step":
      snowCrunch(false);
      break;
    case "deepStep":
      snowCrunch(true);
      break;
    case "frostStep":
      frostCrustCrack();
      break;
    case "iceStep":
      iceCrack();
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
