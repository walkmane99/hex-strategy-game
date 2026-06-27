// AI score weights — one source of truth for all additive score values.
// Must stay in sync with ScoreWeights interface in utils/ai/core/types.ts.

export const AI_WEIGHTS = {
  // Target priority
  healerPriority:           80,
  rangedPriority:           50,
  finishingBlowBonus:       60,
  affinityAdvantageBonus:   30,

  // Terrain movement bonuses
  buildingBonus:   30,
  highGroundBonus: 25,
  forestBonus:     20,
  rubbleBonus:     10,
  waterPenalty:   -15,

  // Safety (injury-scaled)
  outOfRangeBonus:       30,
  multipleRangeBonus:    15,
  lowHpRetreatBonus:     50,
  sniperNonDetectedBonus: 20,

  // Safety — previously hardcoded in safetyScore.ts
  advancingWoundedPenaltyLow: -50,  // hpRatio < advancingWoundedLowHpRatio
  advancingWoundedPenaltyMed: -20,  // hpRatio < advancingWoundedMedHpRatio
  assassinInRangePenalty:     -25,

  // Group tactics
  pincerBonus:              50,
  formationBonus:           15,
  isolationPenalty:        -30,
  concentratedAttackBonus:  25,
  vanguardBonus:            20,
  lowHpProtectionBonus:     35,

  // Substitution
  affinitySwapBonus:              70,
  lowHpSubstituteBonus:           50,
  healerSupplementBonus:          40,
  supplyCutBonus:                 30,
  substitutionActionLossPenalty: -30,

  // Unit-specific
  tankerAllyProximityBonus:  20,
  attackerAuraBonus:         15,
  healerSupportBonus:        25,
  healerRetreatBonus:        15,
  seekerExploreBonus:        20,
  assassinPriorityBonus:     25,
  assassinApproachBonus:     15,
  sniperHighlandBonus:       30,
  sniperMovePenaltyPerCell:   5,
  archerIdealDistanceBonus:  20,
  archerTooClosePenalty:    -15,
  archerTooFarPenalty:      -10,
  engineerScoutPositionBonus: 15,  // fallback (no targetTile)
  engineerScoutHighlandBonus: 25,  // targetTile = highland
  engineerScoutDefaultBonus:  10,  // targetTile = non-highland
  berserkerRageBonus:        60,
  illusionistConcealmentBonus:  20,
  illusionistDecoyOverlapIncrement: 5,  // per additional enemy in decoy range

  // Mission adjust
  lowHpEnemyBonus:              20,
  keyUnitAttackBonus:          100,
  escapeKeyUnitAttackBonus:    120,
  escapeApproachBonus:          30,
  escapeApproachDecayPerHex:    10,
  escapeBlockBonus:             50,
  escapeTankerHoldBonus:        40,
  defensiveSafetyMultiplier:   1.5,
  attackerAdvancePenalty:      -30,
  healerRearBonus:              25,
  hqProximityBonus:             40,
  hqInterceptBonus:             60,

  // Supply line
  supplyCutPositionBonus: 55,
  supplyCutTargetBonus:   25,
  supplyCutSelfPenalty:  -40,
} as const;
