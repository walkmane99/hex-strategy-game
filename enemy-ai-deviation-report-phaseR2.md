# バランス調整フェーズ R2 — 乖離レポート

**実施日:** 2026-06-27
**対象:** ダメージ式柔軟化（ユニットを柔らかく）

---

## 1. ケース判定結果

**ケースA** — `data/balance/combat.ts` はローカルに存在することを確認。
`constants/gameConfig.ts` は同ファイルからの再エクスポートシムであることを確認。

---

## 2. 実施した変更

### `data/balance/combat.ts`
| フィールド | 変更前 | 変更後 |
|-----------|--------|--------|
| `damage.randMin` | `0.1` | `0.5` |
| `damage.scale` | `10` | `55` |
| `damage.defenseFactor` | （存在しない） | `0.5` ★新規 |
| `damage.terrainFactor` | （存在しない） | `0.6` ★新規 |

### `constants/gameConfig.ts`（シム）
`DEFENSE_FACTOR` / `TERRAIN_FACTOR` のマッピングを追加。

### `utils/combat.ts`
式構造を変更。防御（×DEFENSE_FACTOR）と地形（×TERRAIN_FACTOR）を分離。

**変更前:**
```
rawDamage = effectiveAttack × random × scale − effectiveDefense
```

**変更後:**
```
rawDamage = (effectiveAttack × random − (baseDefense × 0.5 + terrainDefense × 0.6)) × scale
```

※ `defenderAuraBonus`（タンカーオーラ）は `baseDefense` 側に含め、×0.5 の対象とした（plan §3 の方針どおり）。

---

## 3. 実際のコードと plan §3 の乖離

plan §3 は「現状の式」を下記と記述していた:
```
rawDamage = (effectiveAttack × random − effectiveDefense) × scale
```

しかし実際のコードは:
```
rawDamage = effectiveAttack × random × scale − effectiveDefense
```

数学的に異なる式（scale が乗算される位置が異なる）。いずれにせよ新式への移行は plan の指示通りに実施した（変更後の式構造は plan と一致）。

---

## 4. テスト結果

- `npx tsc --noEmit`: エラーなし
- `npx jest`: **16 suites / 241 tests — 全PASS**
  - `__tests__/balance-consistency.test.ts`: `DEFENSE_FACTOR` / `TERRAIN_FACTOR` のシム整合テストを追加、PASS
  - `utils/ai/__tests__/phase8b.test.ts`: 補給切断の大小比較テスト、変更なしで PASS
  - `__tests__/battle-damage.test.ts`: 既存ダメージテスト PASS

---

## 5. 微調整の有無

**微調整なし。** 確定値（randMin=0.5, scale=55, defenseFactor=0.5, terrainFactor=0.6）で実装完了。
実機所感で「タンカー+建物が固すぎる」場合は `terrainFactor: 0.6 → 0.5` の1行変更で対応可能。

---

## 6. §6 別件（このフェーズでは直さない）の記録

### 6-1. `attackScore.ts` の `expectedDamage` が実ダメージ式と無関係
`expectedDamage = attack × affinityMult`（最大26程度）で、乱数・防御・scale を含まない。
R2 ダメージ式変更の影響を受けないため、再チューニング不要だった。
ただし `finishingBlowBonus` の判定 (`expectedDamage >= target.currentHP`) が、HP 1000 スケールでほぼ発火しない懸念が残る。次フェーズ候補として記録。

### 6-2. `data/balance/` のリモート push 状況
`data/balance/` はローカルに存在し（ケースA）、git status でも staging 済みのファイルが多数確認できる。
push はこのフェーズの範囲外。R2 の commit/push 時に併せて対応推奨。
