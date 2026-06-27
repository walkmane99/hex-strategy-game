/**
 * バランス値の後方互換性テスト。
 * data/balance/* と constants/* シムの値が一致することを検証する。
 * 純粋なリファクタ（挙動変更ゼロ）を保証するためのガード。
 */

import { BALANCE } from '@/data/balance';
import { DEFENSE_PIERCE_THRESHOLD, SKILL_INITIAL_COOLDOWN, LAST_TURNS_THRESHOLD } from '@/constants/aiThresholds';
import {
  GRID_CONFIG, UNIT_CONFIG, COMBAT_CONFIG, SCOUT_CONFIG, AURA_CONFIG,
  POINT_CONFIG,
} from '@/constants/gameConfig';
import { TERRAIN_CONFIG, TERRAIN_COLORS } from '@/constants/terrain';
import { UNIT_BASE_STATS, UNIT_NAMES_JA, AFFINITY_CYCLE } from '@/constants/unitStats';
import { DEFAULT_SCORE_WEIGHTS, ATTACK_RANGE_BY_TYPE } from '@/utils/ai/data/scoreWeights';
import { UNIT_AFFINITY } from '@/utils/ai/data/unitAffinityTable';

// ── Structural integrity ─────────────────────────────────────────────────────

describe('BALANCE structural integrity', () => {
  it('TERRAIN には6種すべて定義済み', () => {
    expect(Object.keys(BALANCE.TERRAIN)).toEqual(
      expect.arrayContaining(['plain', 'highland', 'forest', 'water', 'building', 'rubble']),
    );
  });

  it('UNITS には11種すべて定義済み', () => {
    const expected = [
      'tanker','attacker','healer','seeker','assassin',
      'sniper','archer','engineer','berserker','illusionist','logistics',
    ];
    expect(Object.keys(BALANCE.UNITS)).toEqual(expect.arrayContaining(expected));
    expect(Object.keys(BALANCE.UNITS).length).toBe(11);
  });

  it('SKILLS には7種すべて定義済み', () => {
    const expected = [
      'battlefield_inspiration','emergency_repair','defense_pierce',
      'swift_thunder','scout_jamming','scout_marker','decoy',
    ];
    expect(Object.keys(BALANCE.SKILLS)).toEqual(expect.arrayContaining(expected));
    expect(Object.keys(BALANCE.SKILLS).length).toBe(7);
  });

  it('COMBAT.affinity.cycle は6種', () => {
    expect(BALANCE.COMBAT.affinity.cycle.length).toBe(6);
  });
});

// ── aiThresholds shim ────────────────────────────────────────────────────────

describe('constants/aiThresholds shim', () => {
  it('DEFENSE_PIERCE_THRESHOLD は SKILLS.defense_pierce と一致', () => {
    expect(DEFENSE_PIERCE_THRESHOLD).toBe(
      BALANCE.SKILLS.defense_pierce.ai.thresholds.highDefenseEnemyMin,
    );
  });

  it('SKILL_INITIAL_COOLDOWN は SKILLS から構築されている', () => {
    expect(SKILL_INITIAL_COOLDOWN.defense_pierce).toBe(BALANCE.SKILLS.defense_pierce.initialCooldown);
    expect(SKILL_INITIAL_COOLDOWN.scout_marker).toBe(BALANCE.SKILLS.scout_marker.initialCooldown);
    expect(SKILL_INITIAL_COOLDOWN.decoy).toBe(BALANCE.SKILLS.decoy.initialCooldown);
  });

  it('LAST_TURNS_THRESHOLD は AI_THRESHOLDS と一致', () => {
    expect(LAST_TURNS_THRESHOLD).toBe(BALANCE.AI_THRESHOLDS.lastTurnsThreshold);
  });
});

// ── gameConfig shim ──────────────────────────────────────────────────────────

describe('constants/gameConfig shim', () => {
  it('GRID_CONFIG は GAME_CONFIG.grid と一致', () => {
    expect(GRID_CONFIG.WIDTH).toBe(BALANCE.GAME_CONFIG.grid.cols);
    expect(GRID_CONFIG.HEIGHT).toBe(BALANCE.GAME_CONFIG.grid.rows);
  });

  it('UNIT_CONFIG は GAME_CONFIG / squad / customization と一致', () => {
    expect(UNIT_CONFIG.MAX_TEAM_SIZE).toBe(BALANCE.GAME_CONFIG.squad.main);
    expect(UNIT_CONFIG.STRATEGY_POINTS).toBe(BALANCE.GAME_CONFIG.customization.pointsPerUnit);
    expect(UNIT_CONFIG.BASE_HP).toBe(BALANCE.GAME_CONFIG.unit.hpMax);
  });

  it('COMBAT_CONFIG は COMBAT / SCOUTING から構築されている', () => {
    expect(COMBAT_CONFIG.AFFINITY_BONUS).toBe(BALANCE.COMBAT.affinity.advantageMultiplier);
    expect(COMBAT_CONFIG.AFFINITY_PENALTY).toBe(BALANCE.COMBAT.affinity.disadvantageMultiplier);
    expect(COMBAT_CONFIG.RANDOM_MIN).toBe(BALANCE.COMBAT.damage.randMin);
    expect(COMBAT_CONFIG.DAMAGE_MULTIPLIER).toBe(BALANCE.COMBAT.damage.scale);
    expect(COMBAT_CONFIG.DEFENSE_FACTOR).toBe(BALANCE.COMBAT.damage.defenseFactor);
    expect(COMBAT_CONFIG.TERRAIN_FACTOR).toBe(BALANCE.COMBAT.damage.terrainFactor);
    expect(COMBAT_CONFIG.FOREST_HIDE_CHANCE).toBe(BALANCE.SCOUTING.nonAssassinForestHideChance);
  });

  it('SCOUT_CONFIG は SCOUTING.tacticalRange と一致', () => {
    expect(SCOUT_CONFIG.BASE_RANGE).toBe(BALANCE.SCOUTING.tacticalRange.base);
    expect(SCOUT_CONFIG.HIGHLAND_BONUS).toBe(BALANCE.SCOUTING.tacticalRange.highlandBonus);
    expect(SCOUT_CONFIG.STAT_PER_RANGE).toBe(BALANCE.SCOUTING.tacticalRange.statPerRange);
  });

  it('AURA_CONFIG は UNITS から構築されている', () => {
    expect(AURA_CONFIG.TANKER_DEFENSE_BONUS).toBe(BALANCE.UNITS.tanker.auraBonus.amount);
    expect(AURA_CONFIG.HEALER_HEAL_MIN).toBe(BALANCE.UNITS.healer.heal.amountMin);
    expect(AURA_CONFIG.HEALER_HEAL_MAX).toBe(BALANCE.UNITS.healer.heal.amountMax);
    expect(AURA_CONFIG.HEALER_RANGE).toBe(BALANCE.UNITS.healer.heal.range);
  });
});

// ── terrain shim ─────────────────────────────────────────────────────────────

describe('constants/terrain shim', () => {
  it('TERRAIN_CONFIG フィールドが TERRAIN から正しくマッピングされる', () => {
    expect(TERRAIN_CONFIG.plain.defenseBonus).toBe(BALANCE.TERRAIN.plain.defenseBonus);
    expect(TERRAIN_CONFIG.plain.moveCost).toBe(BALANCE.TERRAIN.plain.moveCost);
    expect(TERRAIN_CONFIG.plain.sightBlocker).toBe(BALANCE.TERRAIN.plain.blocksSight);
    expect(TERRAIN_CONFIG.plain.reducesDetection).toBe(BALANCE.TERRAIN.plain.hidesUnits);
    expect(TERRAIN_CONFIG.plain.sightBonus).toBe(BALANCE.TERRAIN.plain.scoutBonus);
    expect(TERRAIN_CONFIG.plain.passableBy).toBe('all');
  });

  it('水場は passableBy = none', () => {
    expect(TERRAIN_CONFIG.water.passableBy).toBe('none');
    expect(BALANCE.TERRAIN.water.passable).toBe(false);
  });

  it('森林は reducesDetection = true', () => {
    expect(TERRAIN_CONFIG.forest.reducesDetection).toBe(true);
    expect(BALANCE.TERRAIN.forest.hidesUnits).toBe(true);
  });

  it('TERRAIN_COLORS はシムに影響されず6種を保持', () => {
    expect(Object.keys(TERRAIN_COLORS).length).toBe(6);
  });
});

// ── unitStats shim ───────────────────────────────────────────────────────────

describe('constants/unitStats shim', () => {
  it('UNIT_BASE_STATS はタンカーの値が UNITS と一致', () => {
    expect(UNIT_BASE_STATS.tanker.attack).toBe(BALANCE.UNITS.tanker.baseStats.attack);
    expect(UNIT_BASE_STATS.tanker.defense).toBe(BALANCE.UNITS.tanker.baseStats.defense);
    expect(UNIT_BASE_STATS.tanker.maxHP).toBe(BALANCE.UNITS.tanker.baseStats.maxHP);
  });

  it('UNIT_NAMES_JA は11種すべてを含む', () => {
    expect(Object.keys(UNIT_NAMES_JA).length).toBe(11);
    expect(UNIT_NAMES_JA.logistics).toBe(BALANCE.UNITS.logistics.nameJa);
  });

  it('AFFINITY_CYCLE は COMBAT.affinity.cycle と同内容', () => {
    expect(AFFINITY_CYCLE).toEqual([...BALANCE.COMBAT.affinity.cycle]);
  });
});

// ── scoreWeights shim ────────────────────────────────────────────────────────

describe('utils/ai/data/scoreWeights shim', () => {
  it('DEFAULT_SCORE_WEIGHTS は AI_WEIGHTS から構築されている', () => {
    expect(DEFAULT_SCORE_WEIGHTS.pincerBonus).toBe(BALANCE.AI_WEIGHTS.pincerBonus);
    expect(DEFAULT_SCORE_WEIGHTS.berserkerRageBonus).toBe(BALANCE.AI_WEIGHTS.berserkerRageBonus);
    expect(DEFAULT_SCORE_WEIGHTS.advancingWoundedPenaltyLow).toBe(
      BALANCE.AI_WEIGHTS.advancingWoundedPenaltyLow,
    );
    expect(DEFAULT_SCORE_WEIGHTS.illusionistDecoyOverlapIncrement).toBe(
      BALANCE.AI_WEIGHTS.illusionistDecoyOverlapIncrement,
    );
  });

  it('ATTACK_RANGE_BY_TYPE は UNITS.aiAttackRange から構築されている', () => {
    expect(ATTACK_RANGE_BY_TYPE.tanker).toBe(BALANCE.UNITS.tanker.aiAttackRange);
    expect(ATTACK_RANGE_BY_TYPE.sniper).toBe(BALANCE.UNITS.sniper.aiAttackRange);
    expect(ATTACK_RANGE_BY_TYPE.archer).toBe(BALANCE.UNITS.archer.aiAttackRange);
    expect(ATTACK_RANGE_BY_TYPE.logistics).toBe(BALANCE.UNITS.logistics.aiAttackRange);
  });
});

// ── unitAffinityTable shim ───────────────────────────────────────────────────

describe('utils/ai/data/unitAffinityTable shim', () => {
  it('タンカーはアーチャーに強い', () => {
    expect(UNIT_AFFINITY.tanker.strongAgainst).toBe('archer');
    expect(UNIT_AFFINITY.tanker.weakAgainst).toBe('assassin');
  });

  it('サイクル外ユニットは neutral', () => {
    expect(UNIT_AFFINITY.healer.strongAgainst).toBeNull();
    expect(UNIT_AFFINITY.logistics.weakAgainst).toBeNull();
  });
});
