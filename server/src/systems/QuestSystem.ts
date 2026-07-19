import {
  DAILY_QUESTS,
  STARTER_QUESTS,
  OUTSKIRTS_MIN_Z,
  countsAsWolf,
  countsAsSoldier,
  inFrostmereZone,
  inRiftZone,
  inOutskirtsZone,
  inDeepRiftZone,
  inGlacierPass,
  inFrozenLake,
  nearWatchtower,
  questComplete,
  starterComplete,
  REGISTRY_ELITE_MOBS,
  ELITE_BATCHES,
  type QuestProgress,
  type QuestDef,
  type StarterProgress,
  type MobType,
} from "@realmfall/shared";

export class QuestSystem {
  trackKill(
    progress: QuestProgress,
    mobType: string,
    mobX = 0,
    mobZ = 0,
    isBoss = false,
    escortedCaptain = false,
    bountyMob?: MobType,
  ) {
    for (const q of DAILY_QUESTS) {
      if (q.type !== "kills") continue;
      if (q.id === "kill_wolves" && !countsAsWolf(mobType)) continue;
      if (q.id === "kill_soldiers" && !countsAsSoldier(mobType)) continue;
      if (q.id === "kill_captains" && mobType !== "frost_captain") continue;
      if (q.id === "kill_wraiths" && mobType !== "ice_wraith") continue;
      if (q.id === "kill_wisps" && mobType !== "frost_wisp") continue;
      if (q.id === "kill_bears" && mobType !== "frost_bear") continue;
      if (q.id === "kill_alphas" && mobType !== "frost_alpha_wolf") continue;
      if (q.id === "kill_sentinels" && mobType !== "frost_sentinel") continue;
      if (q.id === "kill_stalkers" && mobType !== "ice_stalker") continue;
      if (q.id === "kill_shamans" && mobType !== "frost_shaman") continue;
      if (q.id === "kill_golems" && mobType !== "rime_golem") continue;
      if (q.id === "kill_raptors" && mobType !== "snow_raptor") continue;
      if (q.id === "kill_drakes" && mobType !== "frost_drake") continue;
      if (q.id === "kill_wardens" && mobType !== "ice_warden") continue;
      if (q.id === "kill_revenants" && mobType !== "frost_revenant") continue;
      if (q.id === "kill_specters" && mobType !== "glacier_specter") continue;
      if (q.id === "kill_banshees" && mobType !== "aurora_banshee") continue;
      if (q.id === "kill_harbinger" && mobType !== "rime_harbinger") continue;
      if (q.id === "kill_voids" && mobType !== "void_phantom") continue;
      if (q.id === "kill_colossus" && mobType !== "shatter_colossus") continue;
      if (q.id === "kill_oracle" && mobType !== "frostveil_oracle") continue;
      if (q.id === "kill_tyrant" && mobType !== "glacial_tyrant") continue;
      if (q.id === "kill_archon" && mobType !== "permafrost_archon") continue;
      if (q.id === "kill_sovereign" && mobType !== "rime_sovereign") continue;
      if (q.id === "kill_regent" && mobType !== "aurora_regent") continue;
      if (REGISTRY_ELITE_MOBS.some((m) => q.id === m.dailyKillId && mobType !== m.id)) continue;
      if (q.id === "bounty_hunt" && bountyMob && mobType !== bountyMob) continue;
      if (q.id === "chain_breaker") {
        if (mobType !== "frost_captain" || !escortedCaptain) continue;
        progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
        continue;
      }
      if (q.id === "kill_rift" && !inRiftZone(mobX, mobZ)) continue;
      if (q.id === "kill_frostmere" && (!countsAsSoldier(mobType) || !inFrostmereZone(mobX, mobZ))) continue;
      if (q.id === "kill_outskirts" && !inOutskirtsZone(mobX, mobZ)) continue;
      if (q.id === "kill_bears" && !inOutskirtsZone(mobX, mobZ)) continue;
      if (q.id === "kill_stalkers" && !inGlacierPass(mobX, mobZ)) continue;
      if (q.id === "kill_raptors" && !inFrozenLake(mobX, mobZ)) continue;
      if (q.id === "kill_glacier" && !inGlacierPass(mobX, mobZ)) continue;
      if (q.id === "kill_wardens" && !inGlacierPass(mobX, mobZ)) continue;
      if (q.id === "kill_lake" && !inFrozenLake(mobX, mobZ)) continue;
      if (q.id === "kill_behemoth" && !isBoss) continue;
      if (q.id === "kill_any") {
        progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
        continue;
      }
      if (
        q.id === "kill_wolves" || q.id === "kill_soldiers" || q.id === "kill_captains"
        || q.id === "kill_wraiths" || q.id === "kill_wisps" || q.id === "kill_bears"
        || q.id === "kill_alphas" || q.id === "kill_sentinels" || q.id === "bounty_hunt"
        || q.id === "kill_stalkers" || q.id === "kill_shamans" || q.id === "kill_golems"
        || q.id === "kill_raptors" || q.id === "kill_drakes" || q.id === "kill_wardens" || q.id === "kill_revenants" || q.id === "kill_specters" || q.id === "kill_banshees" || q.id === "kill_harbinger" || q.id === "kill_voids" || q.id === "kill_colossus" || q.id === "kill_oracle" || q.id === "kill_tyrant" || q.id === "kill_archon" || q.id === "kill_sovereign" || q.id === "kill_regent" || q.id === "kill_glacier" || q.id === "kill_lake"
        || q.id === "kill_rift" || q.id === "kill_frostmere" || q.id === "kill_outskirts" || q.id === "kill_behemoth"
        || REGISTRY_ELITE_MOBS.some((m) => m.dailyKillId === q.id)
      ) {
        progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
      }
    }
  }

  trackStarterKill(
    starter: StarterProgress,
    mobType: string,
    isBoss: boolean,
    mobX = 0,
    mobZ = 0,
  ) {
    for (const q of STARTER_QUESTS) {
      if (starter.claimed.includes(q.id)) continue;
      if (q.id === "starter_wolves" && countsAsWolf(mobType)) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_soldiers" && countsAsSoldier(mobType)) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_outskirts" && mobZ >= OUTSKIRTS_MIN_Z) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_frostmere" && countsAsSoldier(mobType) && inFrostmereZone(mobX, mobZ)) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
      if (q.id === "starter_boss" && isBoss) {
        starter.quests[q.id] = (starter.quests[q.id] || 0) + 1;
      }
    }
  }

  trackDamage(progress: QuestProgress, amount: number, isBoss = false) {
    const q = DAILY_QUESTS.find((d) => d.id === "deal_damage");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + amount;
    if (isBoss) {
      const bossQ = DAILY_QUESTS.find((d) => d.id === "boss_damage");
      if (bossQ) progress.quests[bossQ.id] = (progress.quests[bossQ.id] || 0) + amount;
    }
  }

  trackHeal(progress: QuestProgress) {
    const q = DAILY_QUESTS.find((d) => d.id === "heal_renew");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
  }

  trackAbility(progress: QuestProgress) {
    const q = DAILY_QUESTS.find((d) => d.id === "ability_flurry");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
  }

  trackCollect(progress: QuestProgress, questId = "collect_shards") {
    const q = DAILY_QUESTS.find((d) => d.id === questId);
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
  }

  trackDodge(progress: QuestProgress) {
    const q = DAILY_QUESTS.find((d) => d.id === "dodge_swift");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
  }

  trackCombo(progress: QuestProgress, combo: number) {
    for (const questId of [
      "combo_strike", "combo_legend_strike", "combo_ascendant", "combo_godlike", "combo_transcendent", "combo_celestial", "combo_divine", "combo_eternal", "combo_immortal", "combo_zenith", "combo_supreme", "combo_paragon", "combo_exalted", "combo_radiant",
      ...ELITE_BATCHES.map((b) => b.combo.dailyId),
    ]) {
      const q = DAILY_QUESTS.find((d) => d.id === questId);
      if (q) progress.quests[q.id] = Math.max(progress.quests[q.id] || 0, combo);
    }
  }

  trackBlock(progress: QuestProgress) {
    const q = DAILY_QUESTS.find((d) => d.id === "block_guard");
    if (q) progress.quests[q.id] = (progress.quests[q.id] || 0) + 1;
  }

  trackVisit(progress: QuestProgress, x: number, z: number) {
    for (const q of DAILY_QUESTS) {
      if (q.type !== "visit") continue;
      if (progress.claimed.includes(q.id)) continue;
      if (q.id === "visit_frostmere" && inFrostmereZone(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_rift" && inRiftZone(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_outskirts" && inOutskirtsZone(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_depths" && inDeepRiftZone(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_glacier" && inGlacierPass(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_frozen_lake" && inFrozenLake(x, z)) {
        progress.quests[q.id] = 1;
      }
      if (q.id === "visit_watchtower" && nearWatchtower(x, z)) {
        progress.quests[q.id] = 1;
      }
    }
  }

  claim(progress: QuestProgress, questId: string): QuestDef | null {
    const q = DAILY_QUESTS.find((d) => d.id === questId);
    if (!q || !questComplete(progress, q) || progress.claimed.includes(questId)) return null;
    progress.claimed.push(questId);
    return q;
  }

  claimStarter(starter: StarterProgress, questId: string): QuestDef | null {
    const q = STARTER_QUESTS.find((d) => d.id === questId);
    if (!q || !starterComplete(starter, q) || starter.claimed.includes(questId)) return null;
    starter.claimed.push(questId);
    return q;
  }
}

export { type QuestProgress, type StarterProgress };
