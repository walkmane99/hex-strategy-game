import { ActionCandidate, AIContext } from '../core/types';
import { SpecialSkillType } from '@/types/unit';
import { offsetDistance } from '@/utils/hexMath';
import { ATTACK_RANGE_BY_TYPE } from '../data/scoreWeights';
import { SKILLS } from '@/data/balance';

export function skillUsageEvaluator(
  candidate: ActionCandidate,
  context: AIContext,
): number {
  if (candidate.type !== 'useSkill' || !candidate.skillId) return 0;

  const skillId = candidate.skillId as SpecialSkillType;
  const { actingUnit, allyUnits, visibleEnemyUnits } = context;

  const slot = actingUnit.skills?.find(s => s.skillId === skillId);
  if (!slot) return 0;
  if (slot.cooldown > 0) return 0;
  if (slot.remainingUses !== undefined && slot.remainingUses <= 0) return 0;

  switch (skillId) {
    case 'battlefield_inspiration': {
      const { alliesMin, alliesRange } = SKILLS.battlefield_inspiration.ai.thresholds;
      const nearbyAllies = allyUnits.filter(
        a => a.id !== actingUnit.id && offsetDistance(actingUnit.position, a.position) <= alliesRange,
      );
      const inCombat = visibleEnemyUnits.length > 0;
      return nearbyAllies.length >= alliesMin && inCombat
        ? SKILLS.battlefield_inspiration.ai.score
        : 0;
    }

    case 'emergency_repair': {
      const { selfHpRatioMax } = SKILLS.emergency_repair.ai.thresholds;
      return actingUnit.currentHP / actingUnit.stats.maxHP < selfHpRatioMax
        ? SKILLS.emergency_repair.ai.score
        : 0;
    }

    case 'defense_pierce': {
      if (!candidate.targetUnit) return 0;
      const { highDefenseEnemyMin } = SKILLS.defense_pierce.ai.thresholds;
      const isHighDefense = candidate.targetUnit.stats.defense >= highDefenseEnemyMin;
      const range = ATTACK_RANGE_BY_TYPE[actingUnit.type] ?? 1;
      const inRange = offsetDistance(actingUnit.position, candidate.targetUnit.position) <= range;
      return isHighDefense && inRange ? SKILLS.defense_pierce.ai.score : 0;
    }

    case 'swift_thunder': {
      const { killZoneAttackMultiplier, selfHpRatioMax } = SKILLS.swift_thunder.ai.thresholds;
      const range = ATTACK_RANGE_BY_TYPE[actingUnit.type] ?? 1;
      const canFinish = visibleEnemyUnits.some(e => {
        const dist = offsetDistance(actingUnit.position, e.position);
        return dist <= range && e.currentHP <= actingUnit.stats.attack * killZoneAttackMultiplier;
      });
      const needsRetreat = actingUnit.currentHP / actingUnit.stats.maxHP < selfHpRatioMax;
      return canFinish || needsRetreat ? SKILLS.swift_thunder.ai.score : 0;
    }

    case 'scout_jamming': {
      return visibleEnemyUnits.some(e => e.type === 'sniper')
        ? SKILLS.scout_jamming.ai.score
        : 0;
    }

    // scout_marker / decoy の加点は unitSpecific.ts に委譲
    case 'scout_marker':
    case 'decoy':
      return 0;

    default:
      return 0;
  }
}
