import {
  Scene, HemisphericLight, DirectionalLight, PBRMaterial, StandardMaterial, Color3, Mesh,
} from "@babylonjs/core";
import { theme } from "@realmfall/shared";
import type { VisualPresetId } from "./visualPreset.js";
import { biomeAlbedoTint, paintGroundBiomes } from "./groundBiomes.js";

export interface VisualEnvironmentRefs {
  hemi: HemisphericLight;
  moon: DirectionalLight;
  fill: DirectionalLight;
  ground: Mesh;
  groundMat: PBRMaterial;
  outskirts?: Mesh;
  rift?: Mesh;
}

const PRESETS: Record<
  VisualPresetId,
  {
    hemiDiff: string;
    hemiGround: string;
    moonInt: number;
    moonDiff: string;
    fillInt: number;
    fillDiff: string;
    fogDensity: number;
    fogColor: string;
    envInt: number;
    exposure: number;
    clearColor: string;
    outskirtsDiff: string;
    riftDiff: string;
    riftEmissive: number;
  }
> = {
  fantasy: {
    hemiDiff: "#c8dcf0",
    hemiGround: "#2a3548",
    moonInt: 1.15,
    moonDiff: "#d8e8ff",
    fillInt: 0.35,
    fillDiff: "#4dd0e1",
    fogDensity: 0.0045,
    fogColor: theme.world.fog,
    envInt: 0.9,
    exposure: 1.05,
    clearColor: "#1a2438",
    outskirtsDiff: "#2a3848",
    riftDiff: "#1a3040",
    riftEmissive: 0.85,
  },
  // Cool moonlit ice — readable terrain, not white wash / black void
  realism: {
    hemiDiff: "#c8dcf0",
    hemiGround: "#243040",
    moonInt: 1.15,
    moonDiff: "#d8e8ff",
    fillInt: 0.42,
    fillDiff: "#6ec0d4",
    fogDensity: 0.0022,
    fogColor: "#4a6888",
    envInt: 0.85,
    exposure: 1.08,
    clearColor: "#152438",
    outskirtsDiff: "#3a4e62",
    riftDiff: "#1a2838",
    riftEmissive: 0.72,
  },
};

export function applyVisualEnvironment(scene: Scene, refs: VisualEnvironmentRefs, preset: VisualPresetId) {
  const p = PRESETS[preset];
  // Keep biomes readable without muddying the snow to grey
  const strength = preset === "realism" ? 0.72 : 0.38;

  refs.hemi.diffuse = Color3.FromHexString(p.hemiDiff);
  refs.hemi.groundColor = Color3.FromHexString(p.hemiGround);
  refs.moon.intensity = p.moonInt;
  refs.moon.diffuse = Color3.FromHexString(p.moonDiff);
  refs.fill.intensity = p.fillInt;
  refs.fill.diffuse = Color3.FromHexString(p.fillDiff);

  scene.fogDensity = p.fogDensity;
  scene.fogColor = Color3.FromHexString(p.fogColor);
  scene.environmentIntensity = p.envInt;
  // Exposure/tone map live on the FX pipeline; keep scene clear color in sync
  scene.clearColor = Color3.FromHexString(p.clearColor).toColor4(1);

  refs.groundMat.albedoColor = biomeAlbedoTint(strength);
  refs.ground.useVertexColors = true;
  paintGroundBiomes(refs.ground, strength);

  if (refs.outskirts?.material instanceof StandardMaterial) {
    refs.outskirts.material.diffuseColor = Color3.FromHexString(p.outskirtsDiff);
    refs.outskirts.material.emissiveColor = Color3.FromHexString(p.outskirtsDiff).scale(preset === "realism" ? 0.12 : 0.25);
  }
  if (refs.rift?.material instanceof StandardMaterial) {
    refs.rift.material.diffuseColor = Color3.FromHexString(p.riftDiff);
    refs.rift.material.emissiveColor = Color3.FromHexString(theme.world.rift).scale(p.riftEmissive);
  }
}
