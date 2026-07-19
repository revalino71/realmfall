#!/usr/bin/env bash
# Download CC0 / sample GLBs for Realmfall. Re-run after updates; skips existing files.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/client/public/models"
KAYKIT_BASE="https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/main/addons/kaykit_character_pack_skeletons/Characters/gltf"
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
fetch "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Xbot.glb" "$OUT/xbot.glb"

# KayKit Skeletons (CC0) — per-class silhouettes until Mixamo/custom boss GLBs are dropped in
fetch "$KAYKIT_BASE/Skeleton_Warrior.glb" "$OUT/kaykit_warrior.glb"
fetch "$KAYKIT_BASE/Skeleton_Mage.glb" "$OUT/kaykit_mage.glb"
fetch "$KAYKIT_BASE/Skeleton_Rogue.glb" "$OUT/kaykit_rogue.glb"
fetch "$KAYKIT_BASE/Skeleton_Minion.glb" "$OUT/kaykit_minion.glb"

# Mixamo slots — default to smooth rigged samples until you drop real Mixamo exports (see README.md)
provision_class() {
  local cls="$1" src="$2"
  local dest="$OUT/class_${cls}.glb"
  if [[ -L "$dest" ]]; then
    rm -f "$dest"
  elif [[ -f "$dest" ]]; then
    echo "✓ class_${cls}.glb (custom file — keeping)"
    return 0
  fi
  if [[ -f "$OUT/$src" ]]; then
    ln -sf "$src" "$dest"
    echo "✓ class_${cls}.glb → $src (drop Mixamo export here to override)"
  fi
}

provision_class warrior xbot.glb
provision_class ranger soldier.glb
provision_class mage character.glb
provision_class rogue xbot.glb
provision_class healer character.glb

# Boss placeholder — expressive robot until custom behemoth.glb is added
if [[ -L "$OUT/behemoth.glb" ]]; then
  target="$(readlink "$OUT/behemoth.glb" || true)"
  if [[ "$target" == *kaykit* ]]; then
    rm -f "$OUT/behemoth.glb"
    echo "↻ behemoth.glb (replacing KayKit placeholder)"
  fi
fi
if [[ ! -e "$OUT/behemoth.glb" ]]; then
  if [[ -f "$OUT/robot.glb" ]]; then
    ln -sf robot.glb "$OUT/behemoth.glb"
    echo "✓ behemoth.glb → robot.glb (drop custom behemoth.glb to replace)"
  fi
else
  echo "✓ behemoth.glb (exists)"
fi

# Quaternius Universal Base Characters — manual itch.io download (no public GitHub zip)
# 1. Download free Standard pack: https://quaternius.itch.io/universal-base-characters
# 2. Save zip as client/public/models/_quaternius_import.zip
# 3. Re-run: DOWNLOAD_QUATERNIUS=1 npm run download:models
if [[ "${DOWNLOAD_QUATERNIUS:-0}" == "1" ]]; then
  IMPORT="$OUT/_quaternius_import.zip"
  if [[ ! -f "$IMPORT" ]]; then
    echo ""
    echo "⚠ Quaternius auto-download unavailable (no public GitHub mirror)."
    echo "  Download Universal Base Characters[Standard].zip from:"
    echo "  https://quaternius.itch.io/universal-base-characters"
    echo "  Save as: client/public/models/_quaternius_import.zip"
    echo "  Then re-run: DOWNLOAD_QUATERNIUS=1 npm run download:models"
  else
    echo "↓ extracting Quaternius from _quaternius_import.zip"
    unzip -qo "$IMPORT" -d "$OUT/_quaternius"
    count=0
    while IFS= read -r -d '' src; do
      base=$(basename "$src" .glb | tr ' ' '_' | tr '[:upper:]' '[:lower:]')
      cp "$src" "$OUT/quaternius_${base}.glb"
      echo "✓ quaternius_${base}.glb"
      count=$((count + 1))
      [[ $count -ge 6 ]] && break
    done < <(find "$OUT/_quaternius" -iname '*.glb' -print0 2>/dev/null | sort -z)
    rm -rf "$OUT/_quaternius"
  fi
fi

# Write manifest for client auto-discovery
QUAT_LIST=""
for f in "$OUT"/quaternius_*.glb; do
  [[ -f "$f" ]] || continue
  name=$(basename "$f")
  QUAT_LIST="${QUAT_LIST}\"${name}\","
done
QUAT_LIST="${QUAT_LIST%,}"

MIXAMO_LIST=""
for cls in warrior ranger mage rogue healer; do
  [[ -f "$OUT/class_${cls}.glb" ]] && MIXAMO_LIST="${MIXAMO_LIST}\"class_${cls}.glb\","
done
MIXAMO_LIST="${MIXAMO_LIST%,}"

cat > "$OUT/manifest.json" <<EOF
{
  "quaternius": [${QUAT_LIST}],
  "mixamo": [${MIXAMO_LIST}]
}
EOF

echo "✓ manifest.json"
echo ""
echo "Models in $OUT:"
ls -lh "$OUT"/*.glb 2>/dev/null || true
echo ""
echo "Mixamo: export GLB → client/public/models/class_<class>.glb (see README.md)"
echo "Boss:   drop behemoth.glb → auto-used for Frostbound Behemoth (robot/KayKit fallback)"
