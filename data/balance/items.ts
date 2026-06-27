// Item AI thresholds, scores, and game effect definitions.
// "Relaxed" variants are active when remainingTurns <= lastTurnsThreshold.

export const ITEMS = {
  lastTurnsThreshold: 3,

  flare: {
    effect: { type: 'reveal' as const, durationTurns: 2 },
    ai: {
      score: 90,
      thresholds: {
        highProbTileMin:        3,
        highProbTileMinRelaxed: 2,
        probThreshold:          0.5,
        probThresholdRelaxed:   0.25,
      },
    },
  },

  carpet_bombing: {
    effect: { type: 'aoe_damage' as const, damage: 300 },
    ai: {
      score: 150,
      thresholds: {
        enemyHpSumMin:          1500,
        enemyHpSumMinRelaxed:    750,
        allyHpRatioMax:          0.5,
        allyHpRatioMaxRelaxed:   0.75,
      },
    },
  },

  emp_grenade: {
    effect: { type: 'movement_halve' as const, durationTurns: 1 },
    ai: {
      score: 70,
      thresholds: {
        radius:              3,
        radiusRelaxed:       4,
        enemyCountMin:       2,
        enemyCountMinRelaxed: 1,
      },
    },
  },

  supply_pack: {
    effect: { type: 'heal_target' as const, hpRatio: 0.3 },
    ai: {
      score: 80,
      thresholds: {
        allyHpRatioMax:        0.4,
        allyHpRatioMaxRelaxed: 0.8,
      },
    },
  },

  drone_recon: {
    effect: { type: 'reveal_partial' as const, durationTurns: 1 },
    ai: {
      score: 60,
      thresholds: {
        unknownThreshold:        0.25,
        unknownThresholdRelaxed: 0.15,
        ratioMin:                0.5,
        ratioMinRelaxed:         0.25,
      },
    },
  },

  land_mine: {
    // durationTurns: 99 = 実質永続（踏まれるまでアクティブ）
    effect: { type: 'damage_on_step' as const, damage: 200, durationTurns: 99 },
    ai: {
      score: 50,
      thresholds: {
        routeRadius:        3,
        routeRadiusRelaxed: 4,
      },
    },
  },

  camo_net: {
    effect: { type: 'scout_resistance' as const, durationTurns: 2 },
    ai: {
      score: 65,
      thresholds: {
        hpRatioMax:        0.5,
        hpRatioMaxRelaxed: 0.7,
      },
    },
  },

  smoke_screen: {
    effect: { type: 'scout_block' as const, durationTurns: 2 },
    ai: {
      score: 55,
      thresholds: {
        alliesInRangeMin:        2,
        alliesInRangeMinRelaxed: 1,
      },
    },
  },

  barricade: {
    effect: { type: 'block_tile' as const, durationTurns: 3 },
    ai: {
      score:        45,
      scoreRelaxed: 25,
    },
  },
} as const;
