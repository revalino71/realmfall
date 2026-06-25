import {
  MOB_SPAWNS,
  MOB_TYPES,
  MOB_RESPAWN_MS,
  TICK_RATE,
  type MobType,
  type MobAiState,
} from "@realmfall/shared";
import { Mob, Player } from "../schema/WorldState.js";
import type { MapSchema } from "@colyseus/schema";
import type { CombatSystem } from "./CombatSystem.js";

interface MobRuntime {
  spawnId: string;
  spawnX: number;
  spawnZ: number;
  patrolRadius: number;
  patrolAngle: number;
  targetSessionId: string | null;
  lastAttackAt: number;
  respawnAt: number;
  dead: boolean;
}

export class MobSystem {
  private runtime = new Map<string, MobRuntime>();

  init(mobs: MapSchema<Mob>) {
    for (const spawn of MOB_SPAWNS) {
      const def = MOB_TYPES[spawn.mobType];
      const mob = new Mob();
      mob.id = spawn.id;
      mob.mobType = spawn.mobType;
      mob.name = def.name;
      mob.level = def.level;
      mob.maxHp = def.hp;
      mob.hp = def.hp;
      mob.x = spawn.x;
      mob.z = spawn.z;
      mob.aiState = "patrol";
      mob.animation = "idle";
      mobs.set(spawn.id, mob);
      this.runtime.set(spawn.id, {
        spawnId: spawn.id,
        spawnX: spawn.x,
        spawnZ: spawn.z,
        patrolRadius: spawn.patrolRadius,
        patrolAngle: Math.random() * Math.PI * 2,
        targetSessionId: null,
        lastAttackAt: 0,
        respawnAt: 0,
        dead: false,
      });
    }
  }

  update(mobs: MapSchema<Mob>, players: MapSchema<Player>, now: number, combat?: CombatSystem, skipId?: string, onPlayerHit?: (sessionId: string, damage: number) => void) {
    const playerList: { sessionId: string; p: Player }[] = [];
    players.forEach((p, sessionId) => playerList.push({ sessionId, p }));

    mobs.forEach((mob, id) => {
      if (skipId && id === skipId) return;
      const rt = this.runtime.get(id);
      if (!rt) return;

      if (rt.dead) {
        mob.animation = "dead";
        mob.aiState = "idle";
        if (now >= rt.respawnAt) {
          const def = MOB_TYPES[mob.mobType as MobType];
          mob.hp = def.hp;
          mob.x = rt.spawnX;
          mob.z = rt.spawnZ;
          rt.dead = false;
          rt.targetSessionId = null;
          mob.aiState = "patrol";
          mob.animation = "idle";
        }
        return;
      }

      if (mob.hp <= 0) {
        rt.dead = true;
        rt.respawnAt = now + MOB_RESPAWN_MS;
        mob.hp = 0;
        mob.animation = "dead";
        return;
      }

      const def = MOB_TYPES[mob.mobType as MobType];
      let state = mob.aiState as MobAiState;
      let target = rt.targetSessionId ? players.get(rt.targetSessionId) : null;

      if (target && target.hp <= 0) {
        rt.targetSessionId = null;
        target = null;
        state = "return";
      }

      const nearest = this.findNearestPlayer(mob.x, mob.z, playerList, def.aggroRange);
      if (nearest && (state === "idle" || state === "patrol" || state === "return")) {
        rt.targetSessionId = nearest.sessionId;
        target = nearest.p;
        state = "chase";
      }

      if (state === "chase" && target) {
        const dist = this.dist(mob.x, mob.z, target.x, target.z);
        if (dist > def.aggroRange * 1.5) {
          rt.targetSessionId = null;
          state = "return";
        } else if (dist <= def.attackRange) {
          state = "attack";
        } else {
          this.moveToward(mob, target.x, target.z, def.speed / TICK_RATE);
          mob.animation = "run";
        }
      }

      if (state === "attack" && target) {
        const dist = this.dist(mob.x, mob.z, target.x, target.z);
        mob.rotation = Math.atan2(target.x - mob.x, target.z - mob.z);
        if (dist > def.attackRange * 1.2) {
          state = "chase";
        } else {
          mob.animation = "attack";
          if (now - rt.lastAttackAt >= def.attackCooldownMs) {
            const dmg = combat ? combat.calcMobToPlayerDamage(mob, target) : def.atk;
            target.hp = Math.max(0, target.hp - dmg);
            rt.lastAttackAt = now;
            onPlayerHit?.(rt.targetSessionId!, dmg);
          }
        }
      }

      if (state === "return") {
        const dHome = this.dist(mob.x, mob.z, rt.spawnX, rt.spawnZ);
        if (dHome < 1) {
          state = "patrol";
          rt.targetSessionId = null;
          mob.animation = "idle";
        } else {
          this.moveToward(mob, rt.spawnX, rt.spawnZ, (def.speed * 0.8) / TICK_RATE);
          mob.animation = "run";
        }
      }

      if (state === "patrol" || state === "idle") {
        rt.patrolAngle += 0.02;
        const px = rt.spawnX + Math.cos(rt.patrolAngle) * rt.patrolRadius;
        const pz = rt.spawnZ + Math.sin(rt.patrolAngle) * rt.patrolRadius;
        this.moveToward(mob, px, pz, (def.speed * 0.4) / TICK_RATE);
        mob.animation = Math.abs(mob.x - px) > 0.5 || Math.abs(mob.z - pz) > 0.5 ? "walk" : "idle";
        state = "patrol";
      }

      mob.aiState = state;
      this.clamp(mob);
    });
  }

  damageMob(mobs: MapSchema<Mob>, mobId: string, amount: number): boolean {
    const mob = mobs.get(mobId);
    if (!mob || mob.hp <= 0) return false;
    mob.hp = Math.max(0, mob.hp - amount);
    return true;
  }

  private findNearestPlayer(
    x: number,
    z: number,
    players: { sessionId: string; p: Player }[],
    range: number
  ) {
    let best: { sessionId: string; p: Player; d: number } | null = null;
    for (const { sessionId, p } of players) {
      if (p.hp <= 0) continue;
      const d = this.dist(x, z, p.x, p.z);
      if (d <= range && (!best || d < best.d)) best = { sessionId, p, d };
    }
    return best ? { sessionId: best.sessionId, p: best.p } : null;
  }

  private moveToward(mob: Mob, tx: number, tz: number, speed: number) {
    const dx = tx - mob.x;
    const dz = tz - mob.z;
    const len = Math.hypot(dx, dz) || 1;
    mob.x += (dx / len) * Math.min(speed, len);
    mob.z += (dz / len) * Math.min(speed, len);
    mob.rotation = Math.atan2(dx, dz);
  }

  private dist(x1: number, z1: number, x2: number, z2: number) {
    return Math.hypot(x2 - x1, z2 - z1);
  }

  private clamp(mob: Mob) {
    const half = 95;
    mob.x = Math.max(-half, Math.min(half, mob.x));
    mob.z = Math.max(-half, Math.min(half, mob.z));
  }
}
