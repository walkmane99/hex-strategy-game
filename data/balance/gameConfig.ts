export const GAME_CONFIG = {
  squad: {
    main:    5,
    reserve: 1,
    total:   6,
  },
  customization: {
    pointsPerUnit: 10,
    maxStatValue:  20,
    minStatValue:   1,
    hpPerStatPoint: 50,
  },
  items: {
    maxPerTeam: 2,
  },
  unit: {
    hpMax: 1000,
  },
  grid: {
    cols:       10,
    rows:       10,
    hexSize:    36,    // SVG描画サイズ (px)
    hexSpacing: 1.05,  // セル間スペーシング係数
  },
  ai: {
    thinkingTimeMs: 500,
  },
  scoring: {
    turnsRemainingMultiplier: 10,
    unitSurvivalBonus:         50,
    enemyKillBonus:            20,
    noDamageBonusBonus:       100,
    difficultyNormal:          1.0,
    difficultyHard:            1.5,
    difficultyExpert:          2.0,
  },
  customChar: {
    minPointsToCreate:   500,
    customStatLimit:      15,
    maxTransferCount:      3,
    transferCooldownHours: 24,
    maxHeldCustoms:       10,
    levelMax:             20,
  },
  scout: {
    baseRange:    2,
    highlandBonus: 1,
    statPerRange:  4,
  },
} as const;
