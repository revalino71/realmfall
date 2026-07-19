import { eliteMobById, type DebuffKind, type WorldPickupDef } from "@realmfall/shared";

export interface RegistryDebuffEntry {
  until: number;
  kind: DebuffKind;
  mult: number;
  speedMult?: number;
  debuffId: string;
}

export class RegistryCombatState {
  private debuffs = new Map<string, Map<string, RegistryDebuffEntry>>();
  private buffUntil = new Map<string, Map<string, number>>();
  private buffBonus = new Map<string, Map<string, number>>();

  applyMobDebuff(sessionId: string, mobType: string, now: number): string | undefined {
    const def = eliteMobById(mobType);
    if (!def) return undefined;
    let m = this.debuffs.get(sessionId);
    if (!m) {
      m = new Map();
      this.debuffs.set(sessionId, m);
    }
    m.set(def.debuffId, {
      until: now + def.debuffMs,
      kind: def.debuffKind,
      mult: def.debuffMult,
      speedMult: def.debuffSpeedMult,
      debuffId: def.debuffId,
    });
    if (def.debuffKind === "slow" && def.debuffSpeedMult) {
      return def.debuffId;
    }
    return def.debuffId;
  }

  activeDebuffId(sessionId: string, now: number): string | undefined {
    const m = this.debuffs.get(sessionId);
    if (!m) return undefined;
    let latest: RegistryDebuffEntry | undefined;
    for (const d of m.values()) {
      if (d.until > now && (!latest || d.until > latest.until)) latest = d;
    }
    return latest?.debuffId;
  }

  debuffMult(sessionId: string, now: number, kind: DebuffKind): number {
    const m = this.debuffs.get(sessionId);
    if (!m) return 1;
    let mult = 1;
    for (const d of m.values()) {
      if (d.until > now && d.kind === kind) mult *= d.mult;
    }
    return mult;
  }

  slowSpeedMult(sessionId: string, now: number): number {
    const m = this.debuffs.get(sessionId);
    if (!m) return 1;
    let mult = 1;
    for (const d of m.values()) {
      if (d.until > now && d.kind === "slow" && d.speedMult) mult *= d.speedMult;
    }
    return mult;
  }

  hasAbilityLock(sessionId: string, now: number): boolean {
    const m = this.debuffs.get(sessionId);
    if (!m) return false;
    for (const d of m.values()) {
      if (d.until > now && d.kind === "abilityLock") return true;
    }
    return false;
  }

  applyPickupBuff(sessionId: string, pickup: WorldPickupDef, now: number) {
    let untilMap = this.buffUntil.get(sessionId);
    let bonusMap = this.buffBonus.get(sessionId);
    if (!untilMap) {
      untilMap = new Map();
      this.buffUntil.set(sessionId, untilMap);
    }
    if (!bonusMap) {
      bonusMap = new Map();
      this.buffBonus.set(sessionId, bonusMap);
    }
    untilMap.set(pickup.bonusKey, now + pickup.durationMs);
    bonusMap.set(pickup.bonusKey, pickup.bonus);
  }

  buffActive(sessionId: string, now: number, key: string): boolean {
    return (this.buffUntil.get(sessionId)?.get(key) ?? 0) > now;
  }

  getBuffBonus(sessionId: string, now: number, key: string): number {
    if (!this.buffActive(sessionId, now, key)) return 0;
    return this.buffBonus.get(sessionId)?.get(key) ?? 0;
  }

  getBuffUntil(sessionId: string, key: string): number {
    return this.buffUntil.get(sessionId)?.get(key) ?? 0;
  }

  clearSession(sessionId: string) {
    this.debuffs.delete(sessionId);
    this.buffUntil.delete(sessionId);
    this.buffBonus.delete(sessionId);
  }
}
