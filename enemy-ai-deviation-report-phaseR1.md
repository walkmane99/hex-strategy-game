# Enemy AI Deviation Report — Phase R1 & C2-Execute

**Date:** 2026-05-18  
**Branch:** master  
**Base commit:** `bddb7d7` (feat: unify attack execution and victory conditions)  
**Test result:** 241/241 PASS（`npx jest`）  
**TypeScript:** `tsc --noEmit` エラーゼロ

---

## 1. Phase R1 — バランス値一元集約リファクタ

### 目的

全ハードコードバランス数値を `data/balance/` に集約し、バランス調整を単一ファイル編集で完結させる。挙動変更ゼロを保証した純粋なリファクタ。

### 作成ファイル（`data/balance/`）

| ファイル | 管理内容 |
|---------|---------|
| `combat.ts` | ダメージ式（randMin/Max/scale/min）、相性倍率（1.3/0.7）、相性サイクル配列 |
| `terrain.ts` | 6地形の防御ボーナス・移動コスト・視線遮断・ステルス・通行可否 |
| `units.ts` | 11ユニット種の基礎ステータス・オーラ・ヒール・AIアタックレンジ |
| `scouting.ts` | フォグ視界(5)、戦術視界(base=2)、アサシン発見確率3要素 |
| `items.ts` | 9アイテムのAI閾値・スコア（C2-Executeで effect フィールドを追加） |
| `skills.ts` | 7スキルのクールダウン・AI閾値・スコア（C2-Executeで effect フィールドを追加） |
| `aiWeights.ts` | 30+のAIスコア重み（新規6フィールド含む） |
| `aiThresholds.ts` | HP比・距離・ミッション閾値（15定数） |
| `gameConfig.ts` | 編成数・グリッドサイズ・アイテム上限・カスタマイズ設定 |
| `index.ts` | `BALANCE` 統合エクスポート + カテゴリ別個別エクスポート |

### シム化ファイル（`constants/` / `utils/ai/data/`）

| ファイル | 変更内容 |
|---------|---------|
| `constants/aiThresholds.ts` | `SKILLS`・`AI_THRESHOLDS` からの再エクスポートに変更 |
| `constants/gameConfig.ts` | `GAME_CONFIG`・`COMBAT`・`UNITS`・`SCOUTING` から再構築 |
| `constants/terrain.ts` | `toTerrainConfig()` ヘルパーでフィールド名マッピング。`TERRAIN_COLORS` は維持 |
| `constants/unitStats.ts` | `UNITS` から `UNIT_BASE_STATS`・`UNIT_NAMES_JA` を再構築。`AFFINITY_CYCLE` を動的生成 |
| `utils/ai/data/scoreWeights.ts` | `AI_WEIGHTS` から `DEFAULT_SCORE_WEIGHTS` を再構築。`ATTACK_RANGE_BY_TYPE` を `UNITS.*.aiAttackRange` から生成 |
| `utils/ai/data/unitAffinityTable.ts` | `COMBAT.affinity.cycle` から動的に相性テーブルを導出 |

### ハードコード撲滅ファイル

| ファイル | 撲滅した値 |
|---------|----------|
| `utils/ai/scoring/safetyScore.ts` | HP比 0.3/0.7、ペナルティ -50/-20/-25 |
| `utils/ai/scoring/groupTactics.ts` | 距離 2/3/4、HP比 0.4 |
| `utils/ai/scoring/substitution.ts` | `0.2` → `AI_THRESHOLDS.lowHpRatioForSubstitute` |
| `utils/ai/scoring/skillUsage.ts` | 全スキル閾値・スコア |
| `utils/ai/scoring/unitSpecific.ts` | エンジニア 25/10、イリュージョニスト距離/増分、タンカー HP比 |
| `utils/ai/perception/visibilityMap.ts` | アサシン発見確率3要素、`ASSASSIN_CONCEAL_TERRAIN` を動的生成 |
| `utils/ai/scoring/missionAdjust.ts` | `lastTurnsThreshold`・各ミッション距離閾値 |
| `app/game/items.tsx` | `MAX_ITEMS = 2` → `GAME_CONFIG.items.maxPerTeam` |

### 追加テスト

`__tests__/balance-consistency.test.ts` に23件追加（シム後方互換性・構造整合性）。

---

## 2. Phase R1 実装中に発見した計画との乖離

| # | 乖離箇所 | 計画値 | 実際値 | 対応 |
|---|---------|--------|--------|------|
| 1 | `defense_pierce` initialCooldown | 3 | **4** | 実コード(unitSlice)を正として4を採用 |
| 2 | `highland.hidesUnits` | `true` | **false** | 既存 `TERRAIN_CONFIG.highland.reducesDetection = false` を正として採用 |
| 3 | `water` moveCost | `Infinity` | **3** | 既存 constants を正として採用（通行不可は passable=false で表現） |
| 4 | `water` defenseBonus | 0 | **-1** | 既存値を採用 |
| 5 | `scout_marker` / `decoy` initialCooldown | 3 | **2** | 実コードを正として採用 |
| 6 | `ScoreWeights` 不足フィールド | 記載なし | **7フィールド追加** | `safetyScore.ts` のハードコード値(-50/-20/-25等)をインターフェースに昇格 |
| 7 | `FOG_VISIBLE_RANGE` | CLAUDE.mdのみ記載 | コードに未定義 | `SCOUTING.fog.visibleRange = 5` として新設 |
| 8 | `logistics` ユニット | UNITS例示に未記載 | **実在する** | 全フィールドを追加（`aiAttackRange=1`, `nameJa='兵站'`） |
| 9 | `COMBAT_CONFIG.FOREST_HIDE_CHANCE` | COMBAT扱い | **SCOUTING管轄** | `SCOUTING.nonAssassinForestHideChance = 0.4` として配置 |

---

## 3. Phase C2-Execute — バトル実行関数の実装

### 目的

アイテム・スキルの「実際の効果」をバランス値から直接参照して実行する `perform*` 関数群を実装し、AIの`useItem`/`useSkill`処理を新関数経由に統一する。

### データ拡張

#### `data/balance/items.ts` — `effect` フィールド追加

| アイテム | effect type | 主要パラメータ |
|---------|------------|--------------|
| `flare` | `reveal` | `durationTurns: 2` |
| `carpet_bombing` | `aoe_damage` | `damage: 300` |
| `emp_grenade` | `movement_halve` | `durationTurns: 1` |
| `supply_pack` | `heal_target` | `hpRatio: 0.3` |
| `drone_recon` | `reveal_partial` | `durationTurns: 1` |
| `land_mine` | `damage_on_step` | `damage: 200`, `durationTurns: 99`* |
| `camo_net` | `scout_resistance` | `durationTurns: 2` |
| `smoke_screen` | `scout_block` | `durationTurns: 2` |
| `barricade` | `block_tile` | `durationTurns: 3` |

*`durationTurns: 99` = 実質永続（踏まれるまでアクティブ）。`Infinity` は Redux シリアライズ不可のため sentinel 値を使用。

#### `data/balance/skills.ts` — `effect` フィールド追加

| スキル | effect type | 主要パラメータ |
|-------|------------|--------------|
| `battlefield_inspiration` | `aura_boost` | `attackBonus: 3`, `defenseBonus: 3`, `auraRange: 3`, `durationTurns: 2` |
| `emergency_repair` | `self_heal` | `hpRatio: 0.5` |
| `defense_pierce` | `ignore_defense` | `ignoreRatio: 0.5` |
| `swift_thunder` | `damage_boost` | `multiplier: 2`, `durationTurns: 1` |
| `scout_jamming` | `scout_debuff` | `debuffAmount: -2`, `durationTurns: 3` |
| `scout_marker` | `mark_visible` | `range: 2`, `durationTurns: 3` |
| `decoy` | `place_decoy` | `durationTurns: 2` |

### 作成ファイル

#### `utils/battle/performHeal.ts`
- `SKILLS.emergency_repair.effect.hpRatio`（0.5）から回復量を算出
- `healUnit` dispatch → `heal` BattleEvent 追加

#### `utils/battle/performItemUse.ts`
- `consumeItem` + `item_use` BattleEvent を常に発行
- **即時効果:** `supply_pack`（healUnit×hpRatio）、`carpet_bombing`（全敵にapplyDamage×damage）
- **期間効果:** その他7種（`addActiveItem` にdurationTurns設定）
- `carpet_bombing` は `opponentUnits` 引数で対象リストを受け取る（storeアクセスなし）

#### `utils/battle/performSkillActivate.ts`
- `activateSkill` でクールダウンをリセット
- `emergency_repair` のみ即時 `healUnit` + `heal` BattleEvent を追加発行
- 全スキル共通で `skill_use` BattleEvent を追加

### 変更ファイル

| ファイル | 変更内容 |
|---------|---------|
| `types/battle.ts` | `BattleEvent` に `item_use`・`skill_use` 判別共用体を追加 |
| `utils/ai/core/types.ts` | `UnitAction` に `targetTile?: OffsetCoord` フィールドを追加 |
| `utils/ai/core/AIController.ts` | `useItem` の `UnitAction` に `targetUnit`・`targetTile` を伝播 |
| `utils/ai/scoring/itemUsage.ts` | 全閾値・スコアのハードコードを `ITEMS.*.ai.thresholds/score` に置換。`isRelaxed` の `3` を `ITEMS.lastTurnsThreshold` に置換 |
| `hooks/useAI.ts` | `useItem` → `performItemUse`、`useSkill` → `performSkillActivate` に変更。旧 `consumeItem`/`activateSkill` 直接呼び出しを削除 |

### 追加テスト（`__tests__/battle-perform.test.ts`）

| テスト群 | 件数 | 主な検証内容 |
|---------|------|------------|
| `performHeal` | 3 | HP増加量・maxHP上限・BattleEvent |
| `performItemUse: supply_pack` | 2 | HP増加量・consumeItem |
| `performItemUse: carpet_bombing` | 1 | 全対象へのダメージ適用 |
| `performItemUse: duration items` | 2 | activeItems 追加・durationTurns |
| `performSkillActivate: emergency_repair` | 3 | HP増加量・cooldownリセット・BattleEvent |
| `performSkillActivate: defense_pierce` | 1 | healAmount=undefined・HP不変 |
| **合計** | **12** | |

---

## 4. テスト結果サマリー

| フェーズ | 開始時テスト数 | 追加テスト数 | 最終テスト数 |
|---------|-------------|------------|------------|
| R1実装前 | 206 | +23 | 229 |
| C2-Execute | 229 | +12 | **241** |

全241件 PASS。`tsc --noEmit` エラーゼロ。

---

## 5. 残課題（次フェーズへの申し送り）

| 優先度 | 内容 |
|-------|------|
| High | `battlefield_inspiration`・`swift_thunder`・`scout_jamming` の期間効果をゲームエンジンで適用するシステムの実装（現在 `addActiveItem` に記録するのみで読取側なし） |
| High | `defense_pierce`・`swift_thunder` の効果を `performAttack` で参照するための仕組み（例: activeSkillEffects フィールドをユニットに持たせる） |
| Medium | `aura_boost`（`battlefield_inspiration`）の適用: 毎ターン開始時に近傍味方ユニットのステータスにボーナスを反映 |
| Medium | プレイヤー側のアイテム・スキル使用UIを `performItemUse`/`performSkillActivate` 経由に統一（現在は `battle.tsx` で直接 dispatch している可能性あり） |
| Low | `itemUsage.ts` の `barricade` の `scoreRelaxed` 参照が `as const` 型推論の都合でバランス値直参照できているか再確認 |
