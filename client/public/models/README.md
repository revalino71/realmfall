# Realmfall 3D models

Run from repo root:

```bash
npm run download:models
```

This fetches Khronos samples, Three.js Soldier/Robot/Xbot rigged humans, and optional KayKit CC0 skeletons (legacy fallback only).

It creates **`class_<class>.glb`** symlinks to Xbot/Soldier/Character until you replace them with Mixamo exports, and a **`behemoth.glb`** → Robot placeholder for the world boss.

## Priority order (client/src/game/models.ts)

| Role | 1st choice | Fallback |
|------|------------|----------|
| Player classes | `class_<class>.glb` (Mixamo or Xbot/Soldier slot) | Soldier → Character |
| Humanoid mobs / elites | `xbot.glb` / `soldier.glb` | Knight → Character |
| World boss | `behemoth.glb` (Robot) | Xbot (scaled) + frost extras |

## Mixamo characters (optional, best look)

1. Sign in at [mixamo.com](https://www.mixamo.com)
2. Pick a character + animations (Idle, Walking, Running, Sword Slash or similar attack, Death)
3. **Export settings:** Format **GLB**, **T-pose**, **With Skin**, 30 FPS
4. Save as:
   - `class_warrior.glb`
   - `class_ranger.glb`
   - `class_mage.glb`
   - `class_rogue.glb`
   - `class_healer.glb`
5. Re-run `npm run download:models` to refresh `manifest.json`

Tune scale in `URL_TUNING` inside `models.ts` if a model looks too big/small.

## Quaternius Universal Base (optional)

No public auto-download URL. Free CC0 pack:

1. Download [Universal Base Characters (Standard)](https://quaternius.itch.io/universal-base-characters)
2. Save zip as `_quaternius_import.zip` in this folder
3. Run: `DOWNLOAD_QUATERNIUS=1 npm run download:models`

Extracted GLBs appear as `quaternius_*.glb` and are picked up via `manifest.json`.

## Custom boss

Export or source a large creature GLB as **`behemoth.glb`** here.

- Needs walk/run/idle/attack/death animations (Mixamo or Quaternius Ultimate Monsters)
- Default scale target: ~2.4 (edit `URL_TUNING["/models/behemoth.glb"]` if needed)
- Without `behemoth.glb`, the game uses Robot + frost tint + ice horns

## Licenses

- KayKit Skeletons — [CC0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0)
- Khronos / Three.js samples — permissive sample licenses
- Quaternius / Mixamo — check each pack’s license before shipping commercially
