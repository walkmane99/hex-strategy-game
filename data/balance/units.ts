// Base stats and unit-specific balance values.
// aiAttackRange: the effective range used in AI scoring (not necessarily the full attack spec).

export const UNITS = {
  tanker: {
    nameJa: 'タンカー',
    baseStats: { maxHP: 1000, attack: 6,  defense: 15, movement: 4,  scout: 5  },
    auraBonus: { type: 'defense' as const, amount: 2, range: 2 },
    aiAttackRange: 1,
  },
  attacker: {
    nameJa: 'アタッカー',
    baseStats: { maxHP: 1000, attack: 15, defense: 7,  movement: 6,  scout: 5  },
    auraBonus: { type: 'attack' as const, amount: 2, range: 2 },
    aiAttackRange: 1,
  },
  healer: {
    nameJa: 'ヒーラー',
    baseStats: { maxHP: 1000, attack: 3,  defense: 8,  movement: 5,  scout: 6  },
    heal: { amountMin: 100, amountMax: 150, range: 1 },
    aiAttackRange: 1,
  },
  seeker: {
    nameJa: 'シーカー',
    baseStats: { maxHP: 1000, attack: 5,  defense: 6,  movement: 15, scout: 15 },
    aiAttackRange: 1,
  },
  assassin: {
    nameJa: 'アサシン',
    baseStats: { maxHP: 1000, attack: 13, defense: 6,  movement: 14, scout: 7  },
    aiAttackRange: 1,
  },
  sniper: {
    nameJa: 'スナイパー',
    baseStats: { maxHP: 1000, attack: 16, defense: 5,  movement: 4,  scout: 8  },
    aiAttackRange: 3,
  },
  archer: {
    nameJa: 'アーチャー',
    baseStats: { maxHP: 1000, attack: 11, defense: 7,  movement: 7,  scout: 8  },
    aiAttackRange: 2,
  },
  engineer: {
    nameJa: 'エンジニア',
    baseStats: { maxHP: 1000, attack: 7,  defense: 9,  movement: 6,  scout: 9  },
    aiAttackRange: 1,
  },
  berserker: {
    nameJa: 'バーサーカー',
    baseStats: { maxHP: 1000, attack: 12, defense: 8,  movement: 7,  scout: 5  },
    canAttackAfterFullMove: true,
    aiAttackRange: 1,
  },
  illusionist: {
    nameJa: 'イリュージョニスト',
    baseStats: { maxHP: 1000, attack: 5,  defense: 7,  movement: 8,  scout: 12 },
    aiAttackRange: 1,
  },
  logistics: {
    nameJa: 'ロジスティクス兵',
    baseStats: { maxHP: 1000, attack: 4,  defense: 10, movement: 4,  scout: 8  },
    aiAttackRange: 1,
  },
} as const;
