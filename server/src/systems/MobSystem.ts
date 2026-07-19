import {
  MOB_SPAWNS,
  MOB_TYPES,
  MOB_RESPAWN_MS,
  TICK_RATE,
  BLIZZARD_SPEED_MULT,
  CAPTAIN_AURA_RANGE,
  CAPTAIN_AURA_DMG_MULT,
  SHAMAN_WARD_RANGE,
  SHAMAN_WARD_HEAL,
  FROST_NOVA_SLOW_PCT,
  REVENANT_LIFE_STEAL,
  SPECTER_PHASE_DIST,
  VOID_STEP_DIST,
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
  slowUntil: number;
}

export class MobSystem {
  private runtime = new Map<string, MobRuntime>();
  private shamanWardTick = 0;

  init(mobs: MapSchema<Mob>) {
    // Full registry has ~50k spawns; creating that many Schema objects blocks
    // room create past Colyseus seat-reservation timeout ("Connecting..." forever).
    const maxAbsZ = Number(process.env.MOB_SPAWN_MAX_ABS_Z || 250);
    const cap = Number(process.env.MOB_SPAWN_CAP || 1200);
    let list = MOB_SPAWNS.filter((s) => Math.abs(s.z) <= maxAbsZ && Math.abs(s.x) <= 120);
    if (list.length > cap) list = list.slice(0, cap);
    if (!list.length) list = MOB_SPAWNS.slice(0, Math.min(cap, MOB_SPAWNS.length));
    console.log(`MobSystem: spawning ${list.length}/${MOB_SPAWNS.length} (cap=${cap}, |z|<=${maxAbsZ})`);

    for (const spawn of list) {
      const def = MOB_TYPES[spawn.mobType as MobType];
      if (!def) continue;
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
        slowUntil: 0,
      });
    }
  }

  applySlow(mobId: string, mobs: MapSchema<Mob>, now: number, pct = FROST_NOVA_SLOW_PCT, durationMs = 2800) {
    const mob = mobs.get(mobId);
    const rt = this.runtime.get(mobId);
    if (!mob || !rt || mob.hp <= 0) return;
    rt.slowUntil = Math.max(rt.slowUntil, now + durationMs);
    mob.slowPct = pct;
  }

  tickSlow(mobs: MapSchema<Mob>, now: number) {
    mobs.forEach((mob, id) => {
      const rt = this.runtime.get(id);
      if (!rt) return;
      if (rt.slowUntil > now) {
        mob.slowPct = FROST_NOVA_SLOW_PCT;
      } else if (mob.slowPct > 0) {
        mob.slowPct = 0;
      }
    });
  }

  /** Soldiers within aura range of a living captain get a damage buff. */
  private captainAuraMult(mob: Mob, mobs: MapSchema<Mob>): number {
    if (mob.mobType !== "frost_soldier" || mob.hp <= 0) return 1;
    let boosted = false;
    mobs.forEach((other) => {
      if (other.mobType !== "frost_captain" || other.hp <= 0) return;
      if (Math.hypot(other.x - mob.x, other.z - mob.z) <= CAPTAIN_AURA_RANGE) boosted = true;
    });
    return boosted ? CAPTAIN_AURA_DMG_MULT : 1;
  }

  /** Living shamans heal nearby wounded allies once per second. */
  private tickShamanWard(mobs: MapSchema<Mob>, onWardHeal?: (shamanId: string, allyId: string) => void) {
    this.shamanWardTick += 1;
    if (this.shamanWardTick < 20) return;
    this.shamanWardTick = 0;
    mobs.forEach((shaman) => {
      if (shaman.mobType !== "frost_shaman" || shaman.hp <= 0) return;
      mobs.forEach((ally) => {
        if (ally.hp <= 0 || ally.hp >= ally.maxHp) return;
        if (ally.id === shaman.id) return;
        if (Math.hypot(ally.x - shaman.x, ally.z - shaman.z) > SHAMAN_WARD_RANGE) return;
        const prevHp = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + SHAMAN_WARD_HEAL);
        if (ally.hp > prevHp) onWardHeal?.(shaman.id, ally.id);
      });
    });
  }

  countEscorts(mobX: number, mobZ: number, mobs: MapSchema<Mob>): number {
    let n = 0;
    mobs.forEach((m) => {
      if (m.mobType !== "frost_soldier" || m.hp <= 0) return;
      if (Math.hypot(m.x - mobX, m.z - mobZ) <= 8) n += 1;
    });
    return n;
  }

  update(
    mobs: MapSchema<Mob>,
    players: MapSchema<Player>,
    now: number,
    combat?: CombatSystem,
    skipId?: string,
    onPlayerHit?: (sessionId: string, damage: number, mob: Mob) => void,
    blizzardActive = false,
    nightfallActive = false,
    onWardHeal?: (shamanId: string, allyId: string) => void,
  ) {
    this.tickSlow(mobs, now);
    this.tickShamanWard(mobs, onWardHeal);
    const playerList: { sessionId: string; p: Player }[] = [];
    players.forEach((p, sessionId) => playerList.push({ sessionId, p }));

    mobs.forEach((mob, id) => {
      if (skipId && id === skipId) return;
      const rt = this.runtime.get(id);
      if (!rt) return;

      if (rt.dead) {
        mob.animation = "dead";
        mob.aiState = "idle";
        mob.slowPct = 0;
        if (now >= rt.respawnAt) {
          const def = MOB_TYPES[mob.mobType as MobType];
          mob.hp = def.hp;
          mob.x = rt.spawnX;
          mob.z = rt.spawnZ;
          rt.dead = false;
          rt.targetSessionId = null;
          rt.slowUntil = 0;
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
      const aggroRange = def.aggroRange * (nightfallActive ? 1.08 : 1);
      const slowMult = rt.slowUntil > now ? Math.max(0.35, 1 - mob.slowPct) : 1;
      const blizMult = blizzardActive && mob.mobType !== "frostbound_behemoth" ? BLIZZARD_SPEED_MULT : 1;
      const moveSpeed = def.speed * slowMult * blizMult;

      let state = mob.aiState as MobAiState;
      let target = rt.targetSessionId ? players.get(rt.targetSessionId) : null;

      if (target && target.hp <= 0) {
        rt.targetSessionId = null;
        target = null;
        state = "return";
      }

      const nearest = this.findNearestPlayer(mob.x, mob.z, playerList, aggroRange);
      if (nearest && (state === "idle" || state === "patrol" || state === "return")) {
        rt.targetSessionId = nearest.sessionId;
        target = nearest.p;
        state = "chase";
      }

      if (state === "chase" && target) {
        const dist = this.dist(mob.x, mob.z, target.x, target.z);
        if (dist > aggroRange * 1.5) {
          rt.targetSessionId = null;
          state = "return";
        } else if (dist <= def.attackRange) {
          state = "attack";
        } else {
          this.moveToward(mob, target.x, target.z, moveSpeed / TICK_RATE);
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
            const aura = this.captainAuraMult(mob, mobs);
            const baseDmg = combat ? combat.calcMobToPlayerDamage(mob, target, rt.targetSessionId ?? undefined, now) : def.atk;
            const dmg = Math.max(1, Math.floor(baseDmg * aura));
            target.hp = Math.max(0, target.hp - dmg);
            rt.lastAttackAt = now;
            if (mob.mobType === "frost_revenant" && mob.hp > 0) {
              const maxHp = MOB_TYPES.frost_revenant.hp;
              mob.hp = Math.min(maxHp, mob.hp + REVENANT_LIFE_STEAL);
            }
            if (mob.mobType === "glacier_specter" && target) {
              const dx = mob.x - target.x;
              const dz = mob.z - target.z;
              const len = Math.hypot(dx, dz) || 1;
              mob.x += (dx / len) * SPECTER_PHASE_DIST;
              mob.z += (dz / len) * SPECTER_PHASE_DIST;
            }
            if (mob.mobType === "void_phantom" && target) {
              const dx = target.x - mob.x;
              const dz = target.z - mob.z;
              const len = Math.hypot(dx, dz) || 1;
              mob.x += (dx / len) * VOID_STEP_DIST;
              mob.z += (dz / len) * VOID_STEP_DIST;
            }
            onPlayerHit?.(rt.targetSessionId!, dmg, mob);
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
          this.moveToward(mob, rt.spawnX, rt.spawnZ, (moveSpeed * 0.8) / TICK_RATE);
          mob.animation = "run";
        }
      }

      if (state === "patrol" || state === "idle") {
        rt.patrolAngle += 0.02;
        const px = rt.spawnX + Math.cos(rt.patrolAngle) * rt.patrolRadius;
        const pz = rt.spawnZ + Math.sin(rt.patrolAngle) * rt.patrolRadius;
        this.moveToward(mob, px, pz, (moveSpeed * 0.4) / TICK_RATE);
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
