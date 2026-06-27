import { ActionCandidate, AIContext } from '../core/types';
import { ItemType } from '@/types/item';
import { offsetDistance } from '@/utils/hexMath';
import { ATTACK_RANGE_BY_TYPE } from '../data/scoreWeights';
import { ITEMS } from '@/data/balance';

function isRelaxed(remainingTurns: number): boolean {
  return remainingTurns <= ITEMS.lastTurnsThreshold;
}

export function itemUsageEvaluator(
  candidate: ActionCandidate,
  context: AIContext,
): number {
  if (candidate.type !== 'useItem' || !candidate.itemId) return 0;

  const itemId = candidate.itemId as ItemType;
  const { actingUnit, allyUnits, visibleEnemyUnits, probability, remainingTurns, mission } = context;
  const relaxed = isRelaxed(remainingTurns);

  switch (itemId) {
    case 'flare': {
      if (!probability) return 0;
      const { thresholds, score } = ITEMS.flare.ai;
      const highProbThreshold = relaxed ? thresholds.probThresholdRelaxed : thresholds.probThreshold;
      const minHighProbTiles = relaxed ? thresholds.highProbTileMinRelaxed : thresholds.highProbTileMin;
      const highProbCount = [...probability.values()].filter(p => p > highProbThreshold).length;
      const hasAssassinInFog =
        visibleEnemyUnits.some(e => e.type === 'assassin') ||
        highProbCount >= minHighProbTiles;
      return hasAssassinInFog ? score : 0;
    }

    case 'carpet_bombing': {
      const { thresholds, score } = ITEMS.carpet_bombing.ai;
      const hpThreshold = relaxed ? thresholds.enemyHpSumMinRelaxed : thresholds.enemyHpSumMin;
      const allyHpThreshold = relaxed ? thresholds.allyHpRatioMaxRelaxed : thresholds.allyHpRatioMax;
      const totalEnemyHP = visibleEnemyUnits.reduce((sum, e) => sum + e.currentHP, 0);
      const anyAllyLowHP = allyUnits.some(a => a.currentHP / a.stats.maxHP < allyHpThreshold);
      return totalEnemyHP >= hpThreshold || anyAllyLowHP ? score : 0;
    }

    case 'emp_grenade': {
      if (!candidate.targetTile) return 0;
      const { thresholds, score } = ITEMS.emp_grenade.ai;
      const radius = relaxed ? thresholds.radiusRelaxed : thresholds.radius;
      const minEnemies = relaxed ? thresholds.enemyCountMinRelaxed : thresholds.enemyCountMin;
      const nearbyCount = visibleEnemyUnits.filter(
        e => offsetDistance(candidate.targetTile!, e.position) <= radius,
      ).length;
      return nearbyCount >= minEnemies ? score : 0;
    }

    case 'supply_pack': {
      const { thresholds, score } = ITEMS.supply_pack.ai;
      const hpRatioThreshold = relaxed ? thresholds.allyHpRatioMaxRelaxed : thresholds.allyHpRatioMax;
      const hasLowHPAlly = allyUnits.some(a => a.currentHP / a.stats.maxHP < hpRatioThreshold);
      return hasLowHPAlly ? score : 0;
    }

    case 'drone_recon': {
      const { thresholds, score } = ITEMS.drone_recon.ai;
      if (!probability) return score; // probabilityMap 未構築 = 完全未索敵
      const totalTiles = probability.size;
      if (totalTiles === 0) return 0;
      const unknownThreshold = relaxed ? thresholds.unknownThresholdRelaxed : thresholds.unknownThreshold;
      const unknownCount = [...probability.values()].filter(p => p > unknownThreshold).length;
      const ratioThreshold = relaxed ? thresholds.ratioMinRelaxed : thresholds.ratioMin;
      return unknownCount / totalTiles >= ratioThreshold ? score : 0;
    }

    case 'land_mine': {
      if (!candidate.targetTile) return 0;
      const { thresholds, score } = ITEMS.land_mine.ai;
      const routeRadius = relaxed ? thresholds.routeRadiusRelaxed : thresholds.routeRadius;
      const isOnRoute = visibleEnemyUnits.some(e => {
        const distToTile = offsetDistance(candidate.targetTile!, e.position);
        const distToUnit = offsetDistance(actingUnit.position, e.position);
        return distToTile < distToUnit && distToTile <= routeRadius;
      });
      return isOnRoute ? score : 0;
    }

    case 'camo_net': {
      if (!candidate.targetUnit) return 0;
      const { thresholds, score } = ITEMS.camo_net.ai;
      const snipers = visibleEnemyUnits.filter(e => e.type === 'sniper');
      if (snipers.length === 0) return 0;
      const hpThreshold = relaxed ? thresholds.hpRatioMaxRelaxed : thresholds.hpRatioMax;
      const isLowHP = candidate.targetUnit.currentHP / candidate.targetUnit.stats.maxHP < hpThreshold;
      const sniperRange = ATTACK_RANGE_BY_TYPE['sniper'] ?? 3;
      const inSniperRange = snipers.some(
        s => offsetDistance(candidate.targetUnit!.position, s.position) <= sniperRange,
      );
      return isLowHP && inSniperRange ? score : 0;
    }

    case 'smoke_screen': {
      const { thresholds, score } = ITEMS.smoke_screen.ai;
      const snipers = visibleEnemyUnits.filter(e => e.type === 'sniper');
      if (snipers.length === 0) return 0;
      const sniperRange = ATTACK_RANGE_BY_TYPE['sniper'] ?? 3;
      const minAllies = relaxed ? thresholds.alliesInRangeMinRelaxed : thresholds.alliesInRangeMin;
      const alliesInRange = allyUnits.filter(a =>
        snipers.some(s => offsetDistance(a.position, s.position) <= sniperRange),
      ).length;
      return alliesInRange >= minAllies ? score : 0;
    }

    case 'barricade': {
      const isDefensive = mission === 'survival' || mission === 'time_limit' || mission === 'protect_hq';
      if (isDefensive) return ITEMS.barricade.ai.score;
      return relaxed ? ITEMS.barricade.ai.scoreRelaxed : 0;
    }

    default:
      return 0;
  }
}
