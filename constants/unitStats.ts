import { UNITS, COMBAT } from '@/data/balance';
import { UnitType, UnitStats } from '@/types/unit';

export const UNIT_NAMES_JA: Record<UnitType, string> = {
  tanker:      UNITS.tanker.nameJa,
  attacker:    UNITS.attacker.nameJa,
  healer:      UNITS.healer.nameJa,
  seeker:      UNITS.seeker.nameJa,
  assassin:    UNITS.assassin.nameJa,
  sniper:      UNITS.sniper.nameJa,
  archer:      UNITS.archer.nameJa,
  engineer:    UNITS.engineer.nameJa,
  berserker:   UNITS.berserker.nameJa,
  illusionist: UNITS.illusionist.nameJa,
  logistics:   UNITS.logistics.nameJa,
};

export const UNIT_BASE_STATS: Record<UnitType, UnitStats> = {
  tanker:      { ...UNITS.tanker.baseStats      },
  attacker:    { ...UNITS.attacker.baseStats    },
  healer:      { ...UNITS.healer.baseStats      },
  seeker:      { ...UNITS.seeker.baseStats      },
  assassin:    { ...UNITS.assassin.baseStats    },
  sniper:      { ...UNITS.sniper.baseStats      },
  archer:      { ...UNITS.archer.baseStats      },
  engineer:    { ...UNITS.engineer.baseStats    },
  berserker:   { ...UNITS.berserker.baseStats   },
  illusionist: { ...UNITS.illusionist.baseStats },
  logistics:   { ...UNITS.logistics.baseStats   },
};

// 相性サイクル: タンカー→アーチャー→シーカー→スナイパー→アタッカー→アサシン→タンカー
export const AFFINITY_CYCLE: UnitType[] = [...COMBAT.affinity.cycle];

export const INITIAL_UNITS: UnitType[] = [
  'tanker', 'attacker', 'healer', 'seeker', 'assassin',
  'sniper', 'archer', 'engineer', 'berserker', 'illusionist', 'logistics',
];
