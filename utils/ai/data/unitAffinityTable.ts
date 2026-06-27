import { UnitType } from '@/types/unit';
import { COMBAT } from '@/data/balance';

export interface AffinityInfo {
  strongAgainst: UnitType | null;
  weakAgainst: UnitType | null;
}

// Derived from COMBAT.affinity.cycle: tanker → archer → seeker → sniper → attacker → assassin → tanker
function buildAffinityTable(): Record<UnitType, AffinityInfo> {
  const cycle = COMBAT.affinity.cycle;
  const n = cycle.length;

  const table: Partial<Record<UnitType, AffinityInfo>> = {};

  for (let i = 0; i < n; i++) {
    const unit = cycle[i];
    const strongAgainst = cycle[(i + 1) % n] as UnitType;
    const weakAgainst   = cycle[(i + n - 1) % n] as UnitType;
    table[unit] = { strongAgainst, weakAgainst };
  }

  // Units outside the cycle have no affinity
  const neutral: AffinityInfo = { strongAgainst: null, weakAgainst: null };
  const neutralUnits: UnitType[] = ['healer', 'engineer', 'berserker', 'illusionist', 'logistics'];
  for (const u of neutralUnits) {
    table[u] = neutral;
  }

  return table as Record<UnitType, AffinityInfo>;
}

export const UNIT_AFFINITY: Record<UnitType, AffinityInfo> = buildAffinityTable();
