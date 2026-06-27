export const SCOUTING = {
  fog: {
    // タイル明暗描画（フォグ解除）の視界範囲
    visibleRange: 5,
  },
  tacticalRange: {
    // ユニット索敵範囲の計算: BASE + floor(scout / statPerRange) + highland bonus
    base: 2,
    highlandBonus: 1,
    statPerRange: 4,
  },
  // 非アサシンが森林にいるとき索敵されない確率（この確率で continue → 発見スキップ）
  nonAssassinForestHideChance: 0.4,
  assassinDetection: {
    // 地形別の基本発見確率
    terrainBase: {
      forest:   0.10,
      building: 0.10,
      highland: 0.10,
      rubble:   0.10,
      plain:    0.40,
    },
    // 索敵ユニット種別ごとの補正値（テーブルに無いユニットは 0）
    scouterModifier: {
      tanker:   -0.05,
      healer:   -0.05,
      seeker:    0.10,
      assassin:  0.15,
    },
    // 距離ごとの補正値（3マス以上は 0）
    distanceModifier: {
      1: 0.10,
      2: 0.05,
    },
    clampMin: 0.05,
    clampMax: 0.65,
  },
} as const;
