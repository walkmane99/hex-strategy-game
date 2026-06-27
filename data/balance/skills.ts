// Skill balance: cooldowns, effect definitions, and AI scoring thresholds.
// Keys must stay in sync with SpecialSkillType in types/unit.ts.

export const SKILLS = {
  battlefield_inspiration: {
    nameJa: '戦場の鼓舞',
    initialCooldown: 3,
    effect: { type: 'aura_boost' as const, attackBonus: 3, defenseBonus: 3, auraRange: 3, durationTurns: 2 },
    ai: {
      score: 85,
      thresholds: { alliesMin: 3, alliesRange: 3 },
    },
  },

  emergency_repair: {
    nameJa: '緊急修復',
    initialCooldown: 3,
    effect: { type: 'self_heal' as const, hpRatio: 0.5 },
    ai: {
      score: 75,
      thresholds: { selfHpRatioMax: 0.4 },
    },
  },

  defense_pierce: {
    nameJa: '防衛阻害',
    initialCooldown: 4,
    effect: { type: 'ignore_defense' as const, ignoreRatio: 0.5 },
    ai: {
      score: 90,
      thresholds: { highDefenseEnemyMin: 15 },
    },
  },

  swift_thunder: {
    nameJa: '疾風迅雷',
    initialCooldown: 3,
    effect: { type: 'damage_boost' as const, multiplier: 2, durationTurns: 1 },
    ai: {
      score: 95,
      thresholds: { killZoneAttackMultiplier: 1.5, selfHpRatioMax: 0.25 },
    },
  },

  scout_jamming: {
    nameJa: '索敵妨害',
    initialCooldown: 3,
    effect: { type: 'scout_debuff' as const, debuffAmount: -2, durationTurns: 3 },
    ai: {
      score: 70,
      thresholds: {},
    },
  },

  scout_marker: {
    nameJa: '索敵マーカー',
    initialCooldown: 2,
    effect: { type: 'mark_visible' as const, range: 2, durationTurns: 3 },
    ai: {
      score: 25,
      thresholds: {},
    },
  },

  decoy: {
    nameJa: 'デコイ',
    initialCooldown: 2,
    effect: { type: 'place_decoy' as const, durationTurns: 2 },
    ai: {
      score: 20,
      thresholds: {},
    },
  },
} as const;
