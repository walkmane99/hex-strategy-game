import { ActionCandidate, AIContext } from '../core/types';
import { offsetDistance } from '@/utils/hexMath';
import { safetyScoreEvaluator } from './safetyScore';
import { AI_THRESHOLDS } from '@/data/balance';

export function missionAdjustEvaluator(
  candidate: ActionCandidate,
  context: AIContext,
): number {
  const {
    mission,
    missionMetadata,
    actingUnit,
    allyUnits,
    visibleEnemyUnits,
    remainingTurns,
    weights,
  } = context;
  let bonus = 0;

  switch (mission) {
    case 'elimination': {
      // タンカー前衛ボーナス: vanguardBonus × 1.5 (groupTactics の vanguardBonus に +50%)
      if (actingUnit.type === 'tanker' && candidate.type === 'move' && candidate.targetTile) {
        const dest = candidate.targetTile;
        const others = allyUnits.filter(a => a.id !== actingUnit.id);
        if (others.length > 0 && visibleEnemyUnits.length > 0) {
          const minEnemyDistFromDest = visibleEnemyUnits.reduce(
            (min, e) => Math.min(min, offsetDistance(dest, e.position)),
            Infinity,
          );
          const allOthersMinDist = others.reduce(
            (min, a) =>
              Math.min(
                min,
                visibleEnemyUnits.reduce(
                  (m, e) => Math.min(m, offsetDistance(a.position, e.position)),
                  Infinity,
                ),
              ),
            Infinity,
          );
          if (minEnemyDistFromDest <= allOthersMinDist) {
            bonus += weights.vanguardBonus * 0.5; // +50% on top of groupTactics's vanguardBonus
          }
        }
      }
      break;
    }

    case 'survival': {
      if (candidate.type === 'attack' && candidate.targetUnit) {
        const t = candidate.targetUnit;
        const isWeak =
          t.currentHP / t.stats.maxHP < AI_THRESHOLDS.survivalWeakHpRatio ||
          t.stats.defense < AI_THRESHOLDS.survivalWeakDefense;
        if (isWeak) bonus += weights.lowHpEnemyBonus;
        if (missionMetadata?.keyUnitIds?.includes(t.id)) {
          bonus += weights.keyUnitAttackBonus;
        }
      }
      break;
    }

    case 'escape': {
      if (candidate.type === 'attack' && candidate.targetUnit) {
        if (missionMetadata?.keyUnitIds?.includes(candidate.targetUnit.id)) {
          bonus += weights.escapeKeyUnitAttackBonus;
        }
      }
      if (
        (candidate.type === 'move' || candidate.type === 'moveAndAttack') &&
        candidate.targetTile &&
        missionMetadata?.escapeTiles &&
        missionMetadata.escapeTiles.length > 0
      ) {
        const dest = candidate.targetTile;
        const minDistToEscape = missionMetadata.escapeTiles.reduce(
          (min, tile) => Math.min(min, offsetDistance(dest, tile)),
          Infinity,
        );
        if (isFinite(minDistToEscape)) {
          const approachBonus = Math.max(
            0,
            weights.escapeApproachBonus - Math.max(0, minDistToEscape - 1) * weights.escapeApproachDecayPerHex,
          );
          bonus += approachBonus;
        }
        if (
          actingUnit.type === 'tanker' &&
          isFinite(minDistToEscape) &&
          minDistToEscape <= AI_THRESHOLDS.escapeHoldRange
        ) {
          bonus += weights.escapeTankerHoldBonus;
        }
      }
      break;
    }

    case 'time_limit': {
      if (remainingTurns > AI_THRESHOLDS.lastTurnsThreshold) {
        // 守勢モード: safetyScore を defensiveSafetyMultiplier 倍化（超過分だけ加算）
        bonus += (weights.defensiveSafetyMultiplier - 1) * safetyScoreEvaluator(candidate, context);

        if (
          actingUnit.type === 'attacker' &&
          (candidate.type === 'move' || candidate.type === 'moveAndAttack') &&
          candidate.targetTile &&
          visibleEnemyUnits.length > 0
        ) {
          const minDistDest = visibleEnemyUnits.reduce(
            (min, e) => Math.min(min, offsetDistance(candidate.targetTile!, e.position)),
            Infinity,
          );
          const minDistCurrent = visibleEnemyUnits.reduce(
            (min, e) => Math.min(min, offsetDistance(actingUnit.position, e.position)),
            Infinity,
          );
          if (minDistDest < minDistCurrent) bonus += weights.attackerAdvancePenalty;
        }

        if (
          actingUnit.type === 'healer' &&
          (candidate.type === 'move' || candidate.type === 'moveAndAttack') &&
          candidate.targetTile
        ) {
          const others = allyUnits.filter(a => a.id !== actingUnit.id);
          if (others.length > 0 && visibleEnemyUnits.length > 0) {
            const frontlineAlly = others.reduce((closest, a) => {
              const dA = visibleEnemyUnits.reduce(
                (m, e) => Math.min(m, offsetDistance(a.position, e.position)),
                Infinity,
              );
              const dC = visibleEnemyUnits.reduce(
                (m, e) => Math.min(m, offsetDistance(closest.position, e.position)),
                Infinity,
              );
              return dA < dC ? a : closest;
            });
            if (offsetDistance(candidate.targetTile, frontlineAlly.position) >= AI_THRESHOLDS.healerRearMinDistance) {
              bonus += weights.healerRearBonus;
            }
          }
        }
      }
      break;
    }

    case 'protect_hq': {
      if (!missionMetadata?.hqLocation) break;
      const hq = missionMetadata.hqLocation;
      if (
        (candidate.type === 'move' || candidate.type === 'moveAndAttack') &&
        candidate.targetTile
      ) {
        if (offsetDistance(candidate.targetTile, hq) <= AI_THRESHOLDS.hqProximityRange) {
          bonus += weights.hqProximityBonus;
        }
      }
      if (
        (candidate.type === 'attack' || candidate.type === 'moveAndAttack') &&
        candidate.targetUnit
      ) {
        if (offsetDistance(candidate.targetUnit.position, hq) <= AI_THRESHOLDS.hqInterceptRange) {
          bonus += weights.hqInterceptBonus;
        }
      }
      break;
    }
  }

  return bonus;
}
