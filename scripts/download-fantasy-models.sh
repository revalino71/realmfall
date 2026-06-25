#!/usr/bin/env bash
# Download CC0 / sample GLBs for Realmfall. Re-run after updates; skips existing files.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/client/public/models"
mkdir -p "$OUT"

fetch() {
  local url="$1" dest="$2"
  if [[ -f "$dest" ]]; then
    echo "✓ $(basename "$dest") (exists)"
    return 0
  fi
  echo "↓ $(basename "$dest")"
  curl -fsSL "$url" -o "$dest"
}

# Khronos glTF samples (always available)
fetch "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Fox/glTF-Binary/Fox.glb" "$OUT/fox.glb"
fetch "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/RiggedSimple/glTF-Binary/RiggedSimple.glb" "$OUT/knight.glb"
fetch "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMan/glTF-Binary/CesiumMan.glb" "$OUT/character.glb"

# Three.js examples — fantasy humanoids (Mixamo-style rigs)
fetch "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Soldier.glb" "$OUT/soldier.glb"
fetch "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb" "$OUT/robot.glb"

# Quaternius Universal Base Characters (CC0) — optional pack
if [[ "${DOWNLOAD_QUATERNIUS:-0}" == "1" ]]; then
  PACK="$OUT/_quaternius.zip"
  fetch "https://github.com/Quaternius/Universal-Base-Characters/archive/refs/heads/main.zip" "$PACK"
  unzip -qo "$PACK" -d "$OUT/_quaternius"
  # Copy first male/female variants if present
  for src in "$OUT/_quaternius"/*/Models/GLB/*.glb; do
    [[ -f "$src" ]] || continue
    base=$(basename "$src" .glb | tr ' ' '_' | tr '[:upper:]' '[:lower:]')
    cp "$src" "$OUT/quaternius_${base}.glb"
    echo "✓ quaternius_${base}.glb"
    break
  done
fi

echo ""
echo "Models in $OUT:"
ls -lh "$OUT"/*.glb 2>/dev/null || true
echo ""
echo "Tip: export Mixamo characters as GLB (T-pose, with skin) into client/public/models/"
echo "Then map paths in client/src/game/models.ts (CLASS_MODELS / MOB_MODELS)."
