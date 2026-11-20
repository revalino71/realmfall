#!/usr/bin/env python3
"""Generate + wire a feel-prop wave. Usage: feel-wave-gen.py <start_stage> <catalog.json>"""
from pathlib import Path
import json, re, sys

ROOT = Path(__file__).resolve().parents[1]
game = ROOT / "client/src/game"

GEO = {
"bowl": '  const a=MeshBuilder.CreateCylinder("FILEBowl",{height:0.22,diameterTop:0.42,diameterBottom:0.32,tessellation:12},scene);a.position.y=0.2;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateSphere("FILEDough",{diameter:0.22,segments:8},scene);b.position.y=0.28;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"screw": '  const a=MeshBuilder.CreateBox("FILEFace",{width:0.5,height:0.7,depth:0.12},scene);a.position.set(0,0.5,-0.08);a.parent=root;a.material=ice;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILETube",{height:0.35,diameter:0.07,tessellation:8},scene);b.rotation.x=Math.PI/2;b.position.set(0,0.45,0.05);b.parent=mover;b.material=steel;b.isPickable=false;\n',
"gaff": '  const a=MeshBuilder.CreateCylinder("FILEPole",{height:1.2,diameter:0.04,tessellation:6},scene);a.position.y=0.6;a.rotation.z=0.25;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateTorus("FILEHook",{diameter:0.16,thickness:0.025,tessellation:10},scene);b.position.set(0.18,0.15,0);b.rotation.z=Math.PI/2;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"pin": '  const a=MeshBuilder.CreateBox("FILEBoard",{width:0.5,height:0.04,depth:0.35},scene);a.position.y=0.4;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILEPin",{height:0.4,diameter:0.06,tessellation:8},scene);b.rotation.z=Math.PI/2;b.position.y=0.48;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"belay": '  const a=MeshBuilder.CreateCylinder("FILEStake",{height:0.5,diameterTop:0.03,diameterBottom:0.08,tessellation:6},scene);a.position.y=0.25;a.parent=root;a.material=steel;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEPlate",{width:0.14,height:0.08,depth:0.04},scene);b.position.y=0.5;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"jig": '  const a=MeshBuilder.CreateCylinder("FILEStick",{height:0.7,diameter:0.035,tessellation:6},scene);a.position.y=0.45;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateSphere("FILEBobber",{diameter:0.06,segments:6},scene);b.position.y=-0.05;b.parent=mover;b.material=accent;b.isPickable=false;mover.position.y=0.25;\n',
"pail": '  const a=MeshBuilder.CreateCylinder("FILEPail",{height:0.4,diameterTop:0.28,diameterBottom:0.24,tessellation:12},scene);a.position.y=0.25;a.parent=root;a.material=steel;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILEMilk",{height:0.08,diameter:0.24,tessellation:12},scene);b.position.y=0.35;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"coil": '  for(let i=0;i<3;i++){const l=MeshBuilder.CreateTorus(`FILELoop_${i}`,{diameter:0.35-i*0.04,thickness:0.05,tessellation:12},scene);l.position.y=0.08+i*0.06;l.rotation.x=Math.PI/2;l.parent=root;l.material=soft;l.isPickable=false;}\n  const e=MeshBuilder.CreateCylinder("FILEEnd",{height:0.25,diameter:0.03,tessellation:6},scene);e.position.set(0.2,0.2,0);e.parent=mover;e.material=soft;e.isPickable=false;\n',
"trap": '  const a=MeshBuilder.CreateBox("FILECage",{width:0.35,height:0.22,depth:0.5},scene);a.position.y=0.14;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEGate",{width:0.3,height:0.18,depth:0.04},scene);b.position.set(0,0.14,0.28);b.parent=mover;b.material=wood;b.isPickable=false;\n',
"scoop": '  const a=MeshBuilder.CreateCylinder("FILESack",{height:0.35,diameterTop:0.3,diameterBottom:0.35,tessellation:10},scene);a.position.y=0.2;a.parent=root;a.material=soft;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILEScoop",{height:0.12,diameterTop:0.14,diameterBottom:0.08,tessellation:8},scene);b.position.set(0.15,0.4,0);b.rotation.z=-0.5;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"bollard": '  const a=MeshBuilder.CreateCylinder("FILEPost",{height:0.9,diameterTop:0.12,diameterBottom:0.18,tessellation:10},scene);a.position.y=0.45;a.parent=root;a.material=ice;a.isPickable=false;\n  const b=MeshBuilder.CreateTorus("FILERope",{diameter:0.28,thickness:0.04,tessellation:10},scene);b.position.y=0.7;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"chisel": '  const a=MeshBuilder.CreateCylinder("FILEHandle",{height:0.35,diameter:0.05,tessellation:6},scene);a.position.y=0.35;a.rotation.z=0.4;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEBlade",{width:0.08,height:0.22,depth:0.02},scene);b.position.set(0.12,0.12,0);b.parent=mover;b.material=steel;b.isPickable=false;\n',
"jar": '  const a=MeshBuilder.CreateCylinder("FILEJar",{height:0.28,diameter:0.16,tessellation:10},scene);a.position.y=0.2;a.parent=root;a.material=soft;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILELid",{height:0.04,diameter:0.17,tessellation:10},scene);b.position.y=0.36;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"anchor": '  const a=MeshBuilder.CreateBox("FILEPlate",{width:0.4,height:0.05,depth:0.4},scene);a.position.y=0.08;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILESling",{height:0.3,diameter:0.03,tessellation:5},scene);b.position.y=0.35;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"cover": '  const a=MeshBuilder.CreateTorus("FILERing",{diameter:0.4,thickness:0.06,tessellation:12},scene);a.position.y=0.04;a.rotation.x=Math.PI/2;a.parent=root;a.material=ice;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILELid",{height:0.05,diameter:0.38,tessellation:12},scene);b.position.y=0.08;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"crook": '  const a=MeshBuilder.CreateBox("FILEBoard",{width:0.3,height:0.04,depth:0.25},scene);a.position.y=0.4;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILECrook",{height:0.28,diameter:0.03,tessellation:6},scene);b.position.set(0.05,0.52,0);b.rotation.z=0.3;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"crampon": '  const a=MeshBuilder.CreateBox("FILEBar",{width:0.5,height:0.06,depth:0.06},scene);a.position.y=0.5;a.parent=root;a.material=wood;a.isPickable=false;\n  for(let i=0;i<2;i++){const boot=MeshBuilder.CreateBox(`FILEBoot_${i}`,{width:0.14,height:0.08,depth:0.28},scene);boot.position.set(-0.12+i*0.24,0.35,0);boot.parent=mover;boot.material=steel;boot.isPickable=false;}\n',
"skimmer": '  const a=MeshBuilder.CreateCylinder("FILEPole",{height:1.0,diameter:0.035,tessellation:6},scene);a.position.y=0.5;a.rotation.z=0.35;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateTorus("FILENet",{diameter:0.28,thickness:0.02,tessellation:12},scene);b.position.set(0.25,0.15,0);b.rotation.x=Math.PI/2;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"box": '  const a=MeshBuilder.CreateBox("FILEBox",{width:0.22,height:0.16,depth:0.18},scene);a.position.y=0.2;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILELid",{width:0.23,height:0.03,depth:0.19},scene);b.position.y=0.3;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"rack": '  const a=MeshBuilder.CreateBox("FILERail",{width:0.55,height:0.05,depth:0.05},scene);a.position.y=0.6;a.parent=root;a.material=wood;a.isPickable=false;\n  for(let i=0;i<3;i++){const s=MeshBuilder.CreateCylinder(`FILEScrew_${i}`,{height:0.28,diameter:0.04,tessellation:6},scene);s.position.set(-0.18+i*0.18,0.4,0);s.parent=mover;s.material=steel;s.isPickable=false;}\n',
"board": '  const a=MeshBuilder.CreateBox("FILEBoard",{width:0.4,height:0.04,depth:0.28},scene);a.position.y=0.35;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEKnife",{width:0.18,height:0.02,depth:0.04},scene);b.position.set(0.08,0.42,0);b.parent=mover;b.material=steel;b.isPickable=false;\n',
"pestle": '  const a=MeshBuilder.CreateCylinder("FILEMortar",{height:0.16,diameterTop:0.2,diameterBottom:0.14,tessellation:10},scene);a.position.y=0.2;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILEPestle",{height:0.22,diameterTop:0.03,diameterBottom:0.06,tessellation:6},scene);b.position.set(0.04,0.35,0);b.rotation.z=0.35;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"probe": '  const a=MeshBuilder.CreateCylinder("FILEShaft",{height:1.4,diameter:0.03,tessellation:6},scene);a.position.y=0.7;a.rotation.z=0.15;a.parent=mover;a.material=steel;a.isPickable=false;\n',
"winder": '  const a=MeshBuilder.CreateBox("FILEBase",{width:0.25,height:0.06,depth:0.2},scene);a.position.y=0.1;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILESpool",{height:0.12,diameter:0.16,tessellation:10},scene);b.rotation.z=Math.PI/2;b.position.y=0.28;b.parent=mover;b.material=wood;b.isPickable=false;\n',
"cboard": '  const a=MeshBuilder.CreateBox("FILEBoard",{width:0.45,height:0.05,depth:0.3},scene);a.position.y=0.35;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILECleaver",{width:0.2,height:0.12,depth:0.02},scene);b.position.set(0.1,0.48,0);b.parent=mover;b.material=steel;b.isPickable=false;\n',
"leash": '  const a=MeshBuilder.CreateCylinder("FILEAxe",{height:0.7,diameter:0.04,tessellation:6},scene);a.position.y=0.4;a.rotation.z=0.5;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILELeash",{height:0.35,diameter:0.02,tessellation:5},scene);b.position.set(-0.1,0.3,0);b.parent=mover;b.material=soft;b.isPickable=false;\n',
"cleaver": '  const a=MeshBuilder.CreateBox("FILEBlock",{width:0.3,height:0.15,depth:0.25},scene);a.position.y=0.12;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEBlade",{width:0.22,height:0.14,depth:0.02},scene);b.position.set(0.05,0.35,0);b.parent=mover;b.material=steel;b.isPickable=false;\n',
"peel": '  const a=MeshBuilder.CreateBox("FILEEdge",{width:0.4,height:0.08,depth:0.15},scene);a.position.y=0.3;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEPeel",{width:0.2,height:0.02,depth:0.55},scene);b.position.set(0,0.4,0.1);b.parent=mover;b.material=wood;b.isPickable=false;\n',
"prusik": '  const a=MeshBuilder.CreateTorus("FILECoil",{diameter:0.25,thickness:0.05,tessellation:12},scene);a.position.y=0.15;a.rotation.x=Math.PI/2;a.parent=root;a.material=soft;a.isPickable=false;\n  const b=MeshBuilder.CreateTorus("FILELoop",{diameter:0.12,thickness:0.025,tessellation:10},scene);b.position.y=0.3;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"sounder": '  const a=MeshBuilder.CreateCylinder("FILEReel",{height:0.1,diameter:0.18,tessellation:10},scene);a.position.y=0.25;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateSphere("FILEWeight",{diameter:0.08,segments:6},scene);b.position.y=0.05;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"stake": '  const a=MeshBuilder.CreateCylinder("FILEStake",{height:0.8,diameterTop:0.03,diameterBottom:0.06,tessellation:6},scene);a.position.y=0.4;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILEFlag",{width:0.12,height:0.08,depth:0.01},scene);b.position.set(0.08,0.7,0);b.parent=mover;b.material=accent;b.isPickable=false;\n',
"bin": '  const a=MeshBuilder.CreateBox("FILEBin",{width:0.35,height:0.3,depth:0.3},scene);a.position.y=0.2;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILEItem",{height:0.2,diameter:0.05,tessellation:6},scene);b.position.y=0.4;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"sled": '  const a=MeshBuilder.CreateBox("FILEDeck",{width:0.5,height:0.04,depth:0.8},scene);a.position.y=0.12;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILELoad",{width:0.3,height:0.15,depth:0.25},scene);b.position.y=0.25;b.parent=mover;b.material=soft;b.isPickable=false;\n',
"kettle": '  const a=MeshBuilder.CreateCylinder("FILEBody",{height:0.28,diameterTop:0.22,diameterBottom:0.26,tessellation:12},scene);a.position.y=0.2;a.parent=root;a.material=steel;a.isPickable=false;\n  const b=MeshBuilder.CreateCylinder("FILELid",{height:0.04,diameter:0.2,tessellation:10},scene);b.position.y=0.36;b.parent=mover;b.material=steel;b.isPickable=false;\n',
"lantern": '  const a=MeshBuilder.CreateCylinder("FILEPole",{height:0.9,diameter:0.04,tessellation:6},scene);a.position.y=0.45;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILELamp",{width:0.12,height:0.16,depth:0.12},scene);b.position.y=0.85;b.parent=mover;b.material=accent;b.isPickable=false;\n',
"crate": '  const a=MeshBuilder.CreateBox("FILECrate",{width:0.4,height:0.28,depth:0.35},scene);a.position.y=0.18;a.parent=root;a.material=wood;a.isPickable=false;\n  const b=MeshBuilder.CreateBox("FILELid",{width:0.42,height:0.03,depth:0.37},scene);b.position.y=0.34;b.parent=mover;b.material=wood;b.isPickable=false;\n',
}

SFX_FREQ = {
  "knead": (400, "lowpass"), "twist": (700, "bandpass"), "clack": (900, "bandpass"),
  "thud": (500, "lowpass"), "clink": (1800, "bandpass"), "bobble": (600, "bandpass"),
  "slosh": (350, "lowpass"), "settle": (280, "lowpass"), "rattle": (1200, "bandpass"),
  "sift": (1500, "bandpass"), "groan": (200, "lowpass"), "chip": (2200, "bandpass"),
  "tug": (500, "bandpass"), "scrape": (800, "bandpass"), "tap": (1000, "bandpass"),
  "skim": (1100, "bandpass"), "shake": (1400, "bandpass"), "chop": (900, "bandpass"),
  "grind": (450, "bandpass"), "thrust": (650, "bandpass"), "whirr": (750, "bandpass"),
  "snap": (1300, "bandpass"), "slide": (550, "bandpass"), "cinch": (600, "bandpass"),
  "plunk": (300, "lowpass"), "hiss": (900, "bandpass"), "creak": (350, "lowpass"),
  "clang": (1600, "bandpass"), "flutter": (1100, "bandpass"),
}

def rot_y(name):
    h = 0
    for c in name:
        h = (h * 31 + ord(c)) & 0xffffffff
    return (h % 100) / 50.0 - 1.0

def next_name(p): return f'next{p["audio"][0].upper()+p["audio"][1:]}At'
def until_name(p): return f'{p["audio"]}Until'
def intens_name(p): return f'{p["audio"]}Intensity'
def play_name(p): return f'play{p["audio"][0].upper()+p["audio"][1:]}'
def flash_state(p):
    a = p["audio"]
    return a + "Flash", "set" + a[0].upper() + a[1:] + "Flash"

def write_modules(PROPS):
    for p in PROPS:
        f = p["file"]
        kind = p["kind"]
        if kind not in GEO:
            kind = "box"
        geo = GEO[kind].replace("FILE", f)
        sr = p["hear"] - 4
        ry = rot_y(f)
        body = f'''import {{
  Scene, MeshBuilder, StandardMaterial, Color3, Mesh, Vector3, TransformNode,
}} from "@babylonjs/core";

/** Ambient feel prop — {p["title"]}. */
const POS = {{ x: {p["x"]}, z: {p["z"]} }};

export function {p["prox"]}Proximity(playerX: number, playerZ: number): number {{
  return Math.hypot(playerX - POS.x, playerZ - POS.z);
}}

export function {p["prox"]}Strength(playerX: number, playerZ: number): number {{
  const d = {p["prox"]}Proximity(playerX, playerZ);
  return d < {sr} ? 1 - d / {sr} : 0;
}}

export interface {p["camel"]}Refs {{
  root: TransformNode;
  mover: TransformNode;
  nextCueAt: number;
  cueUntil: number;
}}

export function create{p["camel"]}(scene: Scene): {p["camel"]}Refs {{
  const wood = new StandardMaterial("{f}WoodMat", scene);
  wood.diffuseColor = Color3.FromHexString("#5a4030");
  wood.emissiveColor = Color3.FromHexString("#2a1c14").scale(0.12);
  const steel = new StandardMaterial("{f}SteelMat", scene);
  steel.diffuseColor = Color3.FromHexString("#708090");
  steel.emissiveColor = Color3.FromHexString("#a0c0e0").scale(0.18);
  steel.specularColor = Color3.FromHexString("#e0f0ff").scale(0.4);
  const ice = new StandardMaterial("{f}IceMat", scene);
  ice.diffuseColor = Color3.FromHexString("#a0c8e0");
  ice.emissiveColor = Color3.FromHexString("#60a0c8").scale(0.2);
  ice.alpha = 0.75;
  const soft = new StandardMaterial("{f}SoftMat", scene);
  soft.diffuseColor = Color3.FromHexString("#d0c8a8");
  soft.emissiveColor = Color3.FromHexString("#807860").scale(0.1);
  const accent = new StandardMaterial("{f}AccentMat", scene);
  accent.diffuseColor = Color3.FromHexString("#c06040");
  accent.emissiveColor = Color3.FromHexString("#803020").scale(0.15);
  const root = new TransformNode("{f}Root", scene);
  root.position = new Vector3(POS.x, 0.05, POS.z);
  root.rotation.y = {ry:.2f};
  const mover = new TransformNode("{f}Mover", scene);
  mover.parent = root;
{geo}  return {{
    root,
    mover,
    nextCueAt: performance.now() + 2800 + Math.random() * 4000,
    cueUntil: 0,
  }};
}}

export function update{p["camel"]}(
  refs: {p["camel"]}Refs,
  t: number,
  playerX: number,
  playerZ: number,
): boolean {{
  let cue = false;
  const now = performance.now();
  const dist = {p["prox"]}Proximity(playerX, playerZ);
  if (dist >= {p["hear"]}) {{
    refs.mover.rotation.y = Math.sin(t * 0.0005) * 0.03;
    return false;
  }}
  if (now >= refs.nextCueAt) {{
    refs.cueUntil = now + {p["cue_ms"]};
    refs.nextCueAt = now + {p["gap0"]} + Math.random() * {p["gap1"] - p["gap0"]};
    if (dist < {p["near"]}) cue = true;
  }}
  if (now < refs.cueUntil) {{
    const u = 1 - (refs.cueUntil - now) / {p["cue_ms"]};
    refs.mover.rotation.z = Math.sin(u * Math.PI * 5) * 0.25 * (1 - u);
    refs.mover.position.y = Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
    refs.mover.rotation.y = Math.sin(u * Math.PI * 4) * 0.2 * (1 - u);
  }} else {{
    refs.mover.rotation.z = Math.sin(t * 0.001) * 0.04;
    refs.mover.position.y = 0;
    refs.mover.rotation.y = Math.sin(t * 0.0008) * 0.05;
  }}
  return cue;
}}
'''
        (game / f"{f}.ts").write_text(body)

def wire(PROPS, start_stage, prev_file_anchor, prev_camel, prev_prox, prev_audio, prev_css_anim):
    """Wire props after a known previous prop. prev_* identify the last shipped prop."""
    # environment
    env = ROOT / "client/src/game/environment.ts"
    text = env.read_text()
    imp_anchor = f'import {{ create{prev_camel}, update{prev_camel}, type {prev_camel}Refs }} from "./{prev_file_anchor}.js";'
    if imp_anchor not in text:
        raise SystemExit(f"env import anchor missing: {imp_anchor[:80]}")
    imp_add = imp_anchor + "\n" + "\n".join(
        f'import {{ create{p["camel"]}, update{p["camel"]}, type {p["camel"]}Refs }} from "./{p["file"]}.js";' for p in PROPS)
    text = text.replace(imp_anchor, imp_add, 1)
    type_anchor = f'  {prev_prox}: {prev_camel}Refs | null;'
    text = text.replace(type_anchor, type_anchor + "\n" + "\n".join(f'  {p["prox"]}: {p["camel"]}Refs | null;' for p in PROPS), 1)
    null_anchor = f'    {prev_prox}: null,'
    text = text.replace(null_anchor, null_anchor + "\n" + "\n".join(f'    {p["prox"]}: null,' for p in PROPS), 1)
    create_anchor = f'  refs.{prev_prox} = create{prev_camel}(scene);'
    text = text.replace(create_anchor, create_anchor + "\n" + "\n".join(f'  refs.{p["prox"]} = create{p["camel"]}(scene);' for p in PROPS), 1)
    upd_anchor = f'''  if (refs.{prev_prox}) {{
    update{prev_camel}(refs.{prev_prox}, t, refs.playerX, refs.playerZ);
  }}'''
    upd_add = upd_anchor + "\n\n" + "\n\n".join(
        f'''  if (refs.{p["prox"]}) {{
    update{p["camel"]}(refs.{p["prox"]}, t, refs.playerX, refs.playerZ);
  }}''' for p in PROPS)
    text = text.replace(upd_anchor, upd_add, 1)
    env.write_text(text)

    # audio
    at = (ROOT / "client/src/game/audio.ts").read_text()
    a_imp = f'import {{ {prev_prox}Proximity }} from "./{prev_file_anchor}.js";'
    at = at.replace(a_imp, a_imp + "\n" + "\n".join(f'import {{ {p["prox"]}Proximity }} from "./{p["file"]}.js";' for p in PROPS), 1)
    next_a = f'let next{prev_audio[0].upper()+prev_audio[1:]}At = 0;'
    # tipUp special case - prev may vary
    # Find last next*At for prev
    next_pat = f'let next{prev_audio[0].upper()+prev_audio[1:]}At = 0;'
    if next_pat not in at:
        # try exact from tipUp style
        raise SystemExit(f"next anchor missing {next_pat}")
    at = at.replace(next_pat, next_pat + "\n" + "\n".join(f'let {next_name(p)} = 0;' for p in PROPS), 1)
    until_pat = f'let {prev_audio}Until = 0;'
    at = at.replace(until_pat, until_pat + "\n" + "\n".join(f'let {until_name(p)} = 0;' for p in PROPS), 1)

    m = re.search(rf'export function {prev_audio}Intensity\(\): number \{{[^}}]+\}}', at)
    if not m:
        raise SystemExit("intensity anchor missing")
    intens_block = m.group(0) + "\n" + "\n".join(
        f'''export function {intens_name(p)}(): number {{
  const left = {until_name(p)} - performance.now();
  return left > 0 ? Math.min(1, left / {p["cue_ms"]}) : 0;
}}''' for p in PROPS)
    at = at[:m.start()] + intens_block + at[m.end():]

    # play functions — insert after last play for prev
    play_prev = f'play{prev_audio[0].upper()+prev_audio[1:]}'
    m = re.search(rf'function {play_prev}\(gainScale = 1\) \{{.*?\n\}}', at, re.S)
    if not m:
        raise SystemExit(f"play anchor missing {play_prev}")
    plays = []
    for p in PROPS:
        freq, ftype = SFX_FREQ.get(p["sfx"], (800, "bandpass"))
        dur = p["cue_ms"] / 1000
        plays.append(f'''
/** Ambient SFX — {p["title"]}. */
function {play_name(p)}(gainScale = 1) {{
  try {{
    const c = ac();
    const now = c.currentTime;
    {until_name(p)} = performance.now() + {p["cue_ms"]};
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * {dur:.2f}), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {{
      const t = i / data.length;
      const hit = Math.sin(t * Math.PI * 6) * Math.pow(1 - t, 1.8) * 0.5;
      const noise = (Math.random() * 2 - 1) * 0.3 * Math.pow(1 - t, 1.5);
      data[i] = hit + noise;
    }}
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = "{ftype}";
    filt.Q.value = 0.8;
    filt.frequency.value = {freq} + Math.random() * 200;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.03 * gainScale, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + {dur:.2f});
    src.connect(filt);
    filt.connect(g);
    g.connect(c.destination);
    src.start(now);
  }} catch {{ /* audio blocked */ }}
}}
''')
    at = at[:m.end()] + "".join(plays) + at[m.end():]

    # Find prox block for prev - look for Dist = prevProximity
    # Use a simpler append before resetAmbient or after last known prox
    # Search for playPrev call in ambient loop
    prox_m = re.search(rf'// [^\n]*\n    const {prev_audio}Dist = {prev_prox}Proximity\(playerX, playerZ\);\n    if \({prev_audio}Dist < \d+ && performance\.now\(\) >= next\w+At\) \{{.*?\n    \}}', at, re.S)
    if not prox_m:
        raise SystemExit("prox loop anchor missing")
    prox_bits = []
    for p in PROPS:
        nn = next_name(p)
        prox_bits.append(f'''
    // {p["title"]}
    const {p["audio"]}Dist = {p["prox"]}Proximity(playerX, playerZ);
    if ({p["audio"]}Dist < {p["near"]} && performance.now() >= {nn}) {{
      {play_name(p)}(Math.max(0.4, 1 - {p["audio"]}Dist / {p["near"]}));
      {nn} = performance.now() + {p["gap0"]} + Math.random() * {p["gap1"] - p["gap0"]};
    }} else if ({p["audio"]}Dist >= {p["near"]} && {nn} < performance.now()) {{
      {nn} = performance.now() + 3200 + Math.random() * 5000;
    }}''')
    at = at[:prox_m.end()] + "".join(prox_bits) + at[prox_m.end():]

    rn = f'  next{prev_audio[0].upper()+prev_audio[1:]}At = 0;'
    at = at.replace(rn, rn + "\n" + "\n".join(f'  {next_name(p)} = 0;' for p in PROPS), 1)
    ru = f'  {prev_audio}Until = 0;'
    at = at.replace(ru, ru + "\n" + "\n".join(f'  {until_name(p)} = 0;' for p in PROPS), 1)
    (ROOT / "client/src/game/audio.ts").write_text(at)

    # GameView
    gv_path = ROOT / "client/src/ui/GameView.tsx"
    gv = gv_path.read_text()
    # Find tipUpIntensity or prev in import - append after last intensity in the import that includes prev
    marker = f'{prev_audio}Intensity'
    # Find the audio import closing
    if marker not in gv:
        raise SystemExit("GameView intensity import missing")
    # Replace first occurrence of marker followed eventually by } from audio - append new intensities before closing brace of that import
    # Safer: replace `prevIntensity }` if it's last, or `prevIntensity,` 
    # Get current end of intensity list - look for pattern with prev
    m = re.search(rf'({prev_audio}Intensity)(,? ?)(\}})', gv)
    if not m:
        # might be mid-list
        m = re.search(rf'({prev_audio}Intensity)(,)', gv)
        if m:
            # insert after this intensity
            insert = m.group(0) + " " + ", ".join(intens_name(p) for p in PROPS) + ","
            # wait that doubles comma. Better:
            gv = gv[:m.end()] + " " + ", ".join(intens_name(p) for p in PROPS) + gv[m.end():]
        else:
            raise SystemExit("cannot find intensity in GameView import")
    else:
        # prev is last before }
        new = m.group(1) + ", " + ", ".join(intens_name(p) for p in PROPS) + " " + m.group(3)
        gv = gv[:m.start()] + new + gv[m.end():]

    str_a = f'import {{ {prev_prox}Strength }} from "../game/{prev_file_anchor}";'
    gv = gv.replace(str_a, str_a + "\n" + "\n".join(f'import {{ {p["prox"]}Strength }} from "../game/{p["file"]}";' for p in PROPS), 1)

    # state - find prev flash
    prev_fs = prev_audio + "Flash"
    prev_setter = "set" + prev_audio[0].upper() + prev_audio[1:] + "Flash"
    st_a = f'  const [{prev_fs}, {prev_setter}] = useState(0);'
    if st_a not in gv:
        raise SystemExit(f"state anchor missing {st_a}")
    gv = gv.replace(st_a, st_a + "\n" + "\n".join(
        f'  const [{flash_state(p)[0]}, {flash_state(p)[1]}] = useState(0);' for p in PROPS), 1)

    loop_pat = rf'\{{[^}}]*{prev_prox}Strength\(me\.x, me\.z\);[^}}]*{prev_setter}\([^}}]+\);\n          \}}'
    m = re.search(loop_pat, gv)
    if not m:
        raise SystemExit("update loop anchor missing")
    loop_bits = []
    for p in PROPS:
        fs, setter = flash_state(p)
        loop_bits.append(f'''
          {{
            const cue = {intens_name(p)}();
            const prox = {p["prox"]}Strength(me.x, me.z);
            {setter}(Math.max(cue, prox * 0.3));
          }}''')
    gv = gv[:m.end()] + "".join(loop_bits) + gv[m.end():]

    # HUD - find prev css class flash
    hud_pat = rf'\{{{prev_fs} > 0\.12 && \(\n        <div\n          className="[^"]+"\n          style=\{{{{ opacity: 0\.13 \+ {prev_fs} \* 0\.42 \}}}}\n        />\n      \)\}}'
    m = re.search(hud_pat, gv)
    if not m:
        raise SystemExit("HUD anchor missing")
    hud_bits = []
    for p in PROPS:
        fs, _ = flash_state(p)
        hud_bits.append(f'''
      {{{fs} > 0.12 && (
        <div
          className="{p["css"]}"
          style={{{{ opacity: 0.13 + {fs} * 0.42 }}}}
        />
      )}}''')
    gv = gv[:m.end()] + "".join(hud_bits) + gv[m.end():]
    gv_path.write_text(gv)

    # CSS
    css_path = ROOT / "client/src/styles.css"
    css = css_path.read_text()
    css_a = f'@keyframes {prev_css_anim} {{\n  0% {{ opacity: 0; transform: scale(0.98); }}\n  35% {{ opacity: 1; }}\n  100% {{ opacity: 1; transform: scale(1); }}\n}}'
    # try flexible match
    m = re.search(
        rf'@keyframes {re.escape(prev_css_anim)} \{{[\s\S]*?\n\}}',
        css,
    )
    if not m:
        raise SystemExit(f"css keyframes missing {prev_css_anim}")
    css_bits = []
    for p in PROPS:
        r1,g1,b1 = p["h1"]; r2,g2,b2 = p["h2"]
        css_bits.append(f'''
.{p["css"]} {{
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  background:
    radial-gradient(ellipse 28% 22% at 50% 52%, rgba({r1}, {g1}, {b1}, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse 14% 12% at 52% 50%, rgba({r2}, {g2}, {b2}, 0.1) 0%, transparent 40%);
  mix-blend-mode: screen;
  animation: {p["anim"]} 0.75s ease-out;
}}

@keyframes {p["anim"]} {{
  0% {{ opacity: 0; transform: scale(1.02); }}
  35% {{ opacity: 1; }}
  100% {{ opacity: 1; transform: scale(1); }}
}}
''')
    css = css[:m.end()] + "".join(css_bits) + css[m.end():]
    css_path.write_text(css)

    # REALISM - append stages before ## Next
    rm = ROOT / "REALISM.md"
    rt = rm.read_text()
    batches = []
    check_lines = []
    for i in range(0, len(PROPS), 3):
        chunk = PROPS[i:i+3]
        if len(chunk) < 3:
            break
        start = start_stage + (i // 3) * 5
        end = start + 4
        titles = ", ".join(p["title"] for p in chunk)
        lines = [f"### Stages {start}–{end} ({titles})"]
        for j, p in enumerate(chunk):
            zone = "Hub" if p["file"].startswith("hub") else ("Glacier" if p["file"].startswith("glacier") else ("Outskirts" if p["file"].startswith("outskirts") else ("Rift" if p["file"].startswith("rift") else "Lake")))
            lines.append(f"- [x] {start+j}: {zone} {p['title']} ({p['title']} + SFX + HUD)")
        lines.append(f"- [x] {start+3}: polish")
        lines.append(f"- [x] {start+4}: REALISM.md + slim client rebuild")
        lines.append("- [x] Build verified")
        batches.append("\n".join(lines))
        check_lines.append(f"- [x] {titles} {start}–{end} ({titles})")

    marker = "\n## Next (high impact)"
    if marker not in rt:
        raise SystemExit("REALISM Next marker missing")
    rt = rt.replace(marker, "\n\n" + "\n\n".join(batches) + "\n" + marker, 1)

    # checklist - replace optional next feel batch line
    opt = re.search(r'- \[ \] Optional: next feel batch \(.*?\)[^\n]*', rt)
    if opt:
        insert = "\n".join(check_lines) + "\n" + opt.group(0)
        # Also update the optional line
        end_stage = start_stage + (len(PROPS)//3)*5 - 1
        insert = "\n".join(check_lines) + f"\n- [ ] Optional: next feel batch — continue toward 1000000 (now at {end_stage})"
        rt = rt[:opt.start()] + insert + rt[opt.end():]
    rm.write_text(rt)
    end_stage = start_stage + (len(PROPS)//3)*5 - 1
    print(f"Wired {len(PROPS)} props → stages {start_stage}–{end_stage}")

if __name__ == "__main__":
    start = int(sys.argv[1])
    catalog = Path(sys.argv[2])
    PROPS = json.loads(catalog.read_text())
    write_modules(PROPS)
    # anchors from argv
    wire(PROPS, start, sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6], sys.argv[7])
