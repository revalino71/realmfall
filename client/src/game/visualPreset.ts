export type VisualPresetId = "fantasy" | "realism";

export const VISUAL_PRESET_KEY = "realmfall.visual.preset";

export function loadVisualPreset(): VisualPresetId {
  try {
    const v = localStorage.getItem(VISUAL_PRESET_KEY);
    if (v === "fantasy") return "fantasy";
    return "realism";
  } catch {
    return "realism";
  }
}

export function saveVisualPreset(id: VisualPresetId) {
  localStorage.setItem(VISUAL_PRESET_KEY, id);
}

/** 0 = icy fantasy default, 1 = full earthy biome blend */
export function biomeBlendStrength(id: VisualPresetId): number {
  return id === "realism" ? 1 : 0.38;
}

/** Character GLB class-color wash — lower keeps Mixamo skin/armor natural */
export function characterTintStrength(id: VisualPresetId, modelUrl?: string): number {
  const mixamo = !!modelUrl?.includes("/class_") || !!modelUrl?.includes("mixamo");
  if (id === "realism") return mixamo ? 0.22 : 0.32;
  return mixamo ? 0.45 : 1;
}
