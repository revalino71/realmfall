import {
  Scene, StandardMaterial, Color3,
} from "@babylonjs/core";
import { theme } from "@realmfall/shared";

export interface SignFrostRefs {
  signs: { mat: StandardMaterial; baseEmissive: Color3; phase: number; rift: boolean }[];
}

/** Frost shimmer on world signboard materials. */
export function createSignFrost(scene: Scene): SignFrostRefs {
  const signs: SignFrostRefs["signs"] = [];

  const entries: { name: string; rift?: boolean }[] = [
    { name: "frostmereSignMat" },
    { name: "riftWarnMat", rift: true },
    { name: "warnMat" },
  ];

  for (const e of entries) {
    const mat = scene.getMaterialByName(e.name) as StandardMaterial | null;
    if (!mat) continue;
    const base = mat.emissiveColor?.clone()
      ?? Color3.FromHexString("#8a9ab0").scale(0.35);
    signs.push({
      mat,
      baseEmissive: base,
      phase: Math.random() * Math.PI * 2,
      rift: !!e.rift,
    });
  }

  return { signs };
}

export function updateSignFrost(refs: SignFrostRefs, t: number) {
  for (const s of refs.signs) {
    const breath = 0.85 + 0.2 * Math.sin(t * 0.0022 + s.phase);
    const frost = 0.08 + 0.06 * Math.max(0, Math.sin(t * 0.0014 + s.phase * 1.3));
    const ice = Color3.FromHexString(s.rift ? theme.world.rift : "#c8e4f8");
    s.mat.emissiveColor = s.baseEmissive.scale(breath).add(ice.scale(frost));
  }
}
