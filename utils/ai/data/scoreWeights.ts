import { ScoreWeights } from '../core/types';
import { AI_WEIGHTS, UNITS } from '@/data/balance';
import { UnitType } from '@/types/unit';

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  // Target priority
  healerPriority:           AI_WEIGHTS.healerPriority,
  rangedPriority:           AI_WEIGHTS.rangedPriority,
  finishingBlowBonus:       AI_WEIGHTS.finishingBlowBonus,
  affinityAdvantageBonus:   AI_WEIGHTS.affinityAdvantageBonus,
  // Terrain
  buildingBonus:            AI_WEIGHTS.buildingBonus,
  highGroundBonus:          AI_WEIGHTS.highGroundBonus,
  forestBonus:              AI_WEIGHTS.forestBonus,
  rubbleBonus:              AI_WEIGHTS.rubbleBonus,
  waterPenalty:             AI_WEIGHTS.waterPenalty,
  // Safety
  outOfRangeBonus:          AI_WEIGHTS.outOfRangeBonus,
  multipleRangeBonus:       AI_WEIGHTS.multipleRangeBonus,
  lowHpRetreatBonus:        AI_WEIGHTS.lowHpRetreatBonus,
  sniperNonDetectedBonus:   AI_WEIGHTS.sniperNonDetectedBonus,
  advancingWoundedPenaltyLow: AI_WEIGHTS.advancingWoundedPenaltyLow,
  advancingWoundedPenaltyMed: AI_WEIGHTS.advancingWoundedPenaltyMed,
  assassinInRangePenalty:   AI_WEIGHTS.assassinInRangePenalty,
  // Group tactics
  pincerBonus:              AI_WEIGHTS.pincerBonus,
  formationBonus:           AI_WEIGHTS.formationBonus,
  isolationPenalty:         AI_WEIGHTS.isolationPenalty,
  concentratedAttackBonus:  AI_WEIGHTS.concentratedAttackBonus,
  vanguardBonus:            AI_WEIGHTS.vanguardBonus,
  lowHpProtectionBonus:     AI_WEIGHTS.lowHpProtectionBonus,
  // Substitution
  affinitySwapBonus:              AI_WEIGHTS.affinitySwapBonus,
  lowHpSubstituteBonus:           AI_WEIGHTS.lowHpSubstituteBonus,
  healerSupplementBonus:          AI_WEIGHTS.healerSupplementBonus,
  supplyCutBonus:                 AI_WEIGHTS.supplyCutBonus,
  substitutionActionLossPenalty:  AI_WEIGHTS.substitutionActionLossPenalty,
  // Unit-specific
  tankerAllyProximityBonus:  AI_WEIGHTS.tankerAllyProximityBonus,
  attackerAuraBonus:         AI_WEIGHTS.attackerAuraBonus,
  healerSupportBonus:        AI_WEIGHTS.healerSupportBonus,
  healerRetreatBonus:        AI_WEIGHTS.healerRetreatBonus,
  seekerExploreBonus:        AI_WEIGHTS.seekerExploreBonus,
  assassinPriorityBonus:     AI_WEIGHTS.assassinPriorityBonus,
  assassinApproachBonus:     AI_WEIGHTS.assassinApproachBonus,
  sniperHighlandBonus:       AI_WEIGHTS.sniperHighlandBonus,
  sniperMovePenaltyPerCell:  AI_WEIGHTS.sniperMovePenaltyPerCell,
  archerIdealDistanceBonus:  AI_WEIGHTS.archerIdealDistanceBonus,
  archerTooClosePenalty:     AI_WEIGHTS.archerTooClosePenalty,
  archerTooFarPenalty:       AI_WEIGHTS.archerTooFarPenalty,
  engineerScoutPositionBonus:        AI_WEIGHTS.engineerScoutPositionBonus,
  engineerScoutHighlandBonus:        AI_WEIGHTS.engineerScoutHighlandBonus,
  engineerScoutDefaultBonus:         AI_WEIGHTS.engineerScoutDefaultBonus,
  berserkerRageBonus:                AI_WEIGHTS.berserkerRageBonus,
  illusionistConcealmentBonus:       AI_WEIGHTS.illusionistConcealmentBonus,
  illusionistDecoyOverlapIncrement:  AI_WEIGHTS.illusionistDecoyOverlapIncrement,
  // Mission adjust
  lowHpEnemyBonus:              AI_WEIGHTS.lowHpEnemyBonus,
  keyUnitAttackBonus:           AI_WEIGHTS.keyUnitAttackBonus,
  escapeKeyUnitAttackBonus:     AI_WEIGHTS.escapeKeyUnitAttackBonus,
  escapeApproachBonus:          AI_WEIGHTS.escapeApproachBonus,
  escapeApproachDecayPerHex:    AI_WEIGHTS.escapeApproachDecayPerHex,
  escapeBlockBonus:             AI_WEIGHTS.escapeBlockBonus,
  escapeTankerHoldBonus:        AI_WEIGHTS.escapeTankerHoldBonus,
  defensiveSafetyMultiplier:    AI_WEIGHTS.defensiveSafetyMultiplier,
  attackerAdvancePenalty:       AI_WEIGHTS.attackerAdvancePenalty,
  healerRearBonus:              AI_WEIGHTS.healerRearBonus,
  hqProximityBonus:             AI_WEIGHTS.hqProximityBonus,
  hqInterceptBonus:             AI_WEIGHTS.hqInterceptBonus,
  // Supply line
  supplyCutPositionBonus: AI_WEIGHTS.supplyCutPositionBonus,
  supplyCutTargetBonus:   AI_WEIGHTS.supplyCutTargetBonus,
  supplyCutSelfPenalty:   AI_WEIGHTS.supplyCutSelfPenalty,
};

export const ATTACK_RANGE_BY_TYPE: Record<UnitType, number> = {
  tanker:      UNITS.tanker.aiAttackRange,
  attacker:    UNITS.attacker.aiAttackRange,
  healer:      UNITS.healer.aiAttackRange,
  seeker:      UNITS.seeker.aiAttackRange,
  assassin:    UNITS.assassin.aiAttackRange,
  sniper:      UNITS.sniper.aiAttackRange,
  archer:      UNITS.archer.aiAttackRange,
  engineer:    UNITS.engineer.aiAttackRange,
  berserker:   UNITS.berserker.aiAttackRange,
  illusionist: UNITS.illusionist.aiAttackRange,
  logistics:   UNITS.logistics.aiAttackRange,
};
