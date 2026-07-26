import { Color3, Mesh, VertexBuffer } from "@babylonjs/core";
import { inFrostmereZone, inRiftZone, inOutskirtsZone, inGlacierPass, inFrozenLake } from "@realmfall/shared";

const BIOMES = {
  // Warm amber snow near hub braziers — reads as sanctuary, not greybox
  hub: Color3.FromHexString("#c4a88a"),
  outskirts: Color3.FromHexString("#6a7a5c"),
  frostmere: Color3.FromHexString("#7a8a90"),
  rift: Color3.FromHexString("#2a3a4a"),
  glacier: Color3.FromHexString("#8ab0c8"),
  lake: Color3.FromHexString("#7aa8c0"),
  // Cool snow — ice-readable without blasting to white
  snow: Color3.FromHexString("#c8d6e4"),
} as const;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function biomeColorAt(x: number, z: number, strength: number): Color3 {
  const hubW = smoothstep(22, 8, Math.hypot(x, z));
  const riftW = inRiftZone(x, z)
    ? 1
    : smoothstep(-24, -36, z) * smoothstep(20, 10, Math.abs(x));
  const frostmereW = inFrostmereZone(x, z) ? 1 : 0;
  const glacierW = inGlacierPass(x, z) ? 1 : 0;
  const lakeW = inFrozenLake(x, z) ? 1 : 0;
  const outskirtsW = inOutskirtsZone(x, z)
    ? smoothstep(48, 58, z) * (1 - frostmereW) * (1 - glacierW) * (1 - lakeW)
    : 0;

  let c = BIOMES.snow.clone();
  const blend = (target: Color3, w: number) => {
    if (w <= 0) return;
    Color3.LerpToRef(c, target, w * strength, c);
  };

  blend(BIOMES.hub, hubW);
  blend(BIOMES.outskirts, outskirtsW);
  blend(BIOMES.frostmere, frostmereW);
  blend(BIOMES.glacier, glacierW);
  blend(BIOMES.lake, lakeW);
  blend(BIOMES.rift, riftW);
  return c;
}

/** Vertex-color biome map on the main ground — multiplies snow PBR albedo */
export function paintGroundBiomes(ground: Mesh, strength: number) {
  const positions = ground.getVerticesData(VertexBuffer.PositionKind);
  if (!positions) return;

  const colors: number[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const z = positions[i + 2];
    const c = biomeColorAt(x, z, strength);
    colors.push(c.r, c.g, c.b, 1);
  }
  ground.setVerticesData(VertexBuffer.ColorKind, colors, true);
}

export function biomeAlbedoTint(strength: number): Color3 {
  // Stay icy-white even on Realism — avoid grey wash
  return Color3.Lerp(Color3.FromHexString("#eef4fa"), Color3.FromHexString("#dce8f4"), strength * 0.35);
}
