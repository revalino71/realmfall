/**
 * Browser-safe shared entry — omits mega registry/quest/achievement catalogs
 * so the client bundle stays loadable. Server continues to use `./index.js`.
 */

export * from "./theme.js";
export * from "./classes.js";
export * from "./client/constants.js";
export * from "./client/mobs.js";
export * from "./progression.js";
export * from "./client/combat.js";
export * from "./abilities.js";
export * from "./client/loot-types.js";
export * from "./client/inventory.js";
export * from "./retention.js";
export * from "./client/achievements.js";
export * from "./shop-catalog.js";
export * from "./gem-packs.js";
export * from "./client/starter-quests.js";
export * from "./client/quest-waypoints.js";
export * from "./world-pickups.js";
export * from "./world-events.js";
export * from "./client/bounty.js";
export * from "./battle-pass.js";
export * from "./client/zones.js";
export * from "./client/combo.js";
export * from "./client/registry-stubs.js";
