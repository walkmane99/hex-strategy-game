// AI decision thresholds — non-score values that control branching conditions.
// Skill-specific thresholds live in skills.ts under each skill's ai.thresholds.

export const AI_THRESHOLDS = {
  // 交代判断
  lowHpRatioForSubstitute: 0.2,

  // 集団行動
  formationMinDistance:     2,
  formationMaxDistance:     3,
  isolationMinDistance:     4,
  lowHpProtectionHpRatio:   0.4,
  lowHpProtectionRange:     2,
  pincerMaxDistanceToEnemy: 2,

  // 安全スコア — 前進ペナルティ適用HP閾値
  advancingWoundedLowHpRatio: 0.3,
  advancingWoundedMedHpRatio: 0.7,

  // ユニット固有
  tankerWoundedProximityHpRatio: 0.7,  // evaluateTanker: 低HP味方に近づくボーナスの対象閾値
  illusionistDecoyEnemyRange:    3,     // デコイの囮効果判定範囲

  // ミッション判断
  lastTurnsThreshold:    3,   // 残りこのターン数以下で各閾値を緩和
  survivalWeakHpRatio:   0.5, // survival: HP<50% は撃破優先
  survivalWeakDefense:   5,   // survival: 防御<5 は撃破優先
  escapeHoldRange:       2,   // escape: タンカーが脱出地点周囲で hold するマス数
  healerRearMinDistance: 3,   // time_limit: ヒーラーが前線から離れるべき最小距離
  hqProximityRange:      3,   // protect_hq: 本拠地近接ボーナス範囲
  hqInterceptRange:      4,   // protect_hq: 迎撃対象とする敵の本拠地接近距離
} as const;
