import { GAME_CONFIG, COMBAT, UNITS, SCOUTING } from '@/data/balance';

export const GRID_CONFIG = {
  WIDTH:       GAME_CONFIG.grid.cols,
  HEIGHT:      GAME_CONFIG.grid.rows,
  HEX_SIZE:    GAME_CONFIG.grid.hexSize,
  HEX_SPACING: GAME_CONFIG.grid.hexSpacing,
} as const;

export const UNIT_CONFIG = {
  MAX_TEAM_SIZE:     GAME_CONFIG.squad.main,
  RESERVE_SIZE:      GAME_CONFIG.squad.reserve,
  STRATEGY_POINTS:   GAME_CONFIG.customization.pointsPerUnit,
  MAX_STAT:          GAME_CONFIG.customization.maxStatValue,
  MIN_STAT:          GAME_CONFIG.customization.minStatValue,
  BASE_HP:           GAME_CONFIG.unit.hpMax,
  HP_PER_STAT_POINT: GAME_CONFIG.customization.hpPerStatPoint,
} as const;

export const COMBAT_CONFIG = {
  AFFINITY_BONUS:    COMBAT.affinity.advantageMultiplier,
  AFFINITY_PENALTY:  COMBAT.affinity.disadvantageMultiplier,
  MIN_DAMAGE:        COMBAT.damage.minDamage,
  DAMAGE_MULTIPLIER: COMBAT.damage.scale,
  RANDOM_MIN:        COMBAT.damage.randMin,
  RANDOM_MAX:        COMBAT.damage.randMax,
  DEFENSE_FACTOR:    COMBAT.damage.defenseFactor,
  TERRAIN_FACTOR:    COMBAT.damage.terrainFactor,
  FOREST_HIDE_CHANCE: SCOUTING.nonAssassinForestHideChance,
} as const;

export const SCOUT_CONFIG = {
  BASE_RANGE:    SCOUTING.tacticalRange.base,
  HIGHLAND_BONUS: SCOUTING.tacticalRange.highlandBonus,
  STAT_PER_RANGE: SCOUTING.tacticalRange.statPerRange,
} as const;

export const AURA_CONFIG = {
  TANKER_DEFENSE_BONUS: UNITS.tanker.auraBonus.amount,
  ATTACKER_ATTACK_BONUS: UNITS.attacker.auraBonus.amount,
  AURA_RANGE:            UNITS.tanker.auraBonus.range,
  HEALER_HEAL_MIN:       UNITS.healer.heal.amountMin,
  HEALER_HEAL_MAX:       UNITS.healer.heal.amountMax,
  HEALER_RANGE:          UNITS.healer.heal.range,
} as const;

export const POINT_CONFIG = {
  TURNS_REMAINING_MULTIPLIER: GAME_CONFIG.scoring.turnsRemainingMultiplier,
  UNIT_SURVIVAL:               GAME_CONFIG.scoring.unitSurvivalBonus,
  ENEMY_KILL:                  GAME_CONFIG.scoring.enemyKillBonus,
  NO_DAMAGE_BONUS:             GAME_CONFIG.scoring.noDamageBonusBonus,
  DIFFICULTY_NORMAL:           GAME_CONFIG.scoring.difficultyNormal,
  DIFFICULTY_HARD:             GAME_CONFIG.scoring.difficultyHard,
  DIFFICULTY_EXPERT:           GAME_CONFIG.scoring.difficultyExpert,
} as const;

export const CUSTOM_CHAR_CONFIG = {
  MIN_POINTS_TO_CREATE:   GAME_CONFIG.customChar.minPointsToCreate,
  CUSTOM_STAT_LIMIT:      GAME_CONFIG.customChar.customStatLimit,
  MAX_TRANSFER_COUNT:     GAME_CONFIG.customChar.maxTransferCount,
  TRANSFER_COOLDOWN_HOURS: GAME_CONFIG.customChar.transferCooldownHours,
  MAX_HELD_CUSTOMS:       GAME_CONFIG.customChar.maxHeldCustoms,
  LEVEL_MAX:              GAME_CONFIG.customChar.levelMax,
} as const;
