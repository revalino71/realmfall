import {
  MOB_TYPES,
  WORLD_BOSS_ID,
  WORLD_BOSS_INTERVAL_MS,
  WORLD_BOSS_SPAWN,
  TICK_RATE,
  type MobType,
} from "@realmfall/shared";
import { Mob, Player } from "../schema/WorldState.js";
import type { MapSchema } from "@colyseus/schema";
import type { CombatSystem } from "./CombatSystem.js";
import { isDevSkipAuth } from "../dev/admin.js";

const BOSS_INTERVAL_MS = isDevSkipAuth()
  ? Number(process.env.DEV_BOSS_INTERVAL_MS || 3 * 60 * 1000)
  : WORLD_BOSS_INTERVAL_MS;

export class BossSystem {
  private nextSpawnAt = Date.now() + BOSS_INTERVAL_MS;
  private alive = false;
  private lastAttackAt = 0;
  private enrageAnnounced = false;

  update(
    mobs: MapSchema<Mob>,
    players: MapSchema<Player>,
    now: number,
    combat: CombatSystem,
    onSpawn: () => void,
    onAnnounce: (msg: string) => void,
    onPlayerHit?: (sessionId: string, damage: number, mob: Mob) => void
  ) {
    const boss = mobs.get(WORLD_BOSS_ID);

    if (!boss && !this.alive && now >= this.nextSpawnAt) {
      this.spawnBoss(mobs);
      this.alive = true;
      this.enrageAnnounced = false;
      onSpawn();
      onAnnounce("The Frostbound Behemoth emerges from the blizzard!");
      return;
    }

    if (!boss) return;

    if (boss.hp <= 0) {
      if (this.alive) {
        this.alive = false;
        this.enrageAnnounced = false;
        this.nextSpawnAt = now + BOSS_INTERVAL_MS;
      }
      mobs.delete(WORLD_BOSS_ID);
      return;
    }

    this.alive = true;
    const hpRatio = boss.hp / boss.maxHp;
    if (hpRatio <= 0.25 && !this.enrageAnnounced) {
      this.enrageAnnounced = true;
      onAnnounce("The Behemoth ENRAGES — its frost armor shatters!");
    }

    const def = MOB_TYPES.frostbound_behemoth;
    let nearest: Player | null = null;
    let nearestDist = Infinity;
    players.forEach((p) => {
      if (p.hp <= 0) return;
      const d = Math.hypot(p.x - boss.x, p.z - boss.z);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = p;
      }
    });

    if (!nearest) {
      boss.animation = "idle";
      return;
    }

    const target = nearest as Player;
    if (nearestDist > def.aggroRange) {
      boss.animation = "idle";
      return;
    }

    if (nearestDist <= def.attackRange) {
      boss.rotation = Math.atan2(target.x - boss.x, target.z - boss.z);
      boss.animation = "attack";
      if (now - this.lastAttackAt >= def.attackCooldownMs) {
        players.forEach((p, sessionId) => {
          if (p !== target) return;
          const dmg = combat.calcMobToPlayerDamage(boss, target, sessionId, now);
          target.hp = Math.max(0, target.hp - dmg);
          this.lastAttackAt = now;
          onPlayerHit?.(sessionId, dmg, boss);
        });
      }
    } else {
      const dx = target.x - boss.x;
      const dz = target.z - boss.z;
      const len = Math.hypot(dx, dz) || 1;
      boss.x += (dx / len) * (def.speed / TICK_RATE);
      boss.z += (dz / len) * (def.speed / TICK_RATE);
      boss.rotation = Math.atan2(dx, dz);
      boss.animation = "run";
    }
  }

  spawnBoss(mobs: MapSchema<Mob>) {
    const def = MOB_TYPES.frostbound_behemoth;
    const mob = new Mob();
    mob.id = WORLD_BOSS_ID;
    mob.mobType = "frostbound_behemoth" as MobType;
    mob.name = def.name;
    mob.level = def.level;
    mob.maxHp = def.hp;
    mob.hp = def.hp;
    mob.x = WORLD_BOSS_SPAWN.x;
    mob.z = WORLD_BOSS_SPAWN.z;
    mob.aiState = "idle";
    mob.animation = "idle";
    mobs.set(WORLD_BOSS_ID, mob);
  }

  msUntilSpawn(now: number): number {
    if (this.alive) return 0;
    return Math.max(0, this.nextSpawnAt - now);
  }
}
