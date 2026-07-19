import { Scene, Camera, Color4, ImageProcessingConfiguration } from "@babylonjs/core";
import { DefaultRenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline";
import { SSAO2RenderingPipeline } from "@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline";
import type { VisualPresetId } from "./visualPreset.js";

export interface FxPipeline {
  main: DefaultRenderingPipeline;
  ssao: SSAO2RenderingPipeline;
  applyPreset(preset: VisualPresetId): void;
  dispose(): void;
}

/** Bloom + FXAA + SSAO2 + grain/vignette for cinematic snow */
export function setupPostProcessing(scene: Scene, cameras: Camera[]): FxPipeline {
  const main = new DefaultRenderingPipeline("realmfallFx", true, scene, cameras);
  main.fxaaEnabled = true;
  main.bloomEnabled = true;
  main.bloomThreshold = 0.82;
  main.bloomWeight = 0.28;
  main.bloomKernel = 48;
  main.bloomScale = 0.45;

  // Image processing owns tone map + vignette (keep in sync with scene exposure)
  main.imageProcessingEnabled = true;
  const ip = main.imageProcessing;
  ip.contrast = 1.12;
  ip.exposure = 1.05;
  ip.toneMappingEnabled = true;
  ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  ip.vignetteEnabled = true;
  ip.vignetteBlendMode = ImageProcessingConfiguration.VIGNETTEMODE_MULTIPLY;
  ip.vignetteColor = new Color4(0.04, 0.06, 0.1, 0);
  ip.vignetteWeight = 1.6;
  ip.vignetteStretch = 0.35;

  main.grainEnabled = true;
  main.grain.intensity = 8;
  main.grain.animated = true;

  const ssao = new SSAO2RenderingPipeline("realmfallSsao", scene, 0.75, cameras);
  ssao.radius = 1.6;
  ssao.totalStrength = 1.0;
  ssao.base = 0.12;

  const applyPreset = (preset: VisualPresetId) => {
    const realism = preset === "realism";
    main.bloomWeight = realism ? 0.28 : 0.32;
    main.bloomThreshold = realism ? 0.82 : 0.78;
    ip.contrast = realism ? 1.12 : 1.08;
    ip.exposure = realism ? 1.06 : 1.08;
    ip.vignetteEnabled = true;
    // Cool navy vignette — less muddy grey crush
    ip.vignetteWeight = realism ? 1.8 : 1.4;
    ip.vignetteStretch = realism ? 0.35 : 0.25;
    ip.vignetteColor = realism
      ? new Color4(0.02, 0.05, 0.12, 0)
      : new Color4(0.02, 0.05, 0.12, 0);
    main.grainEnabled = true;
    main.grain.intensity = realism ? 8 : 6;
    main.grain.animated = true;
    ssao.totalStrength = realism ? 1.0 : 0.9;
  };

  applyPreset("realism");

  return {
    main,
    ssao,
    applyPreset,
    dispose() {
      main.dispose();
      ssao.dispose();
    },
  };
}
