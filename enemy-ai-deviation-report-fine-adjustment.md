# 細部調整作業記録

日付: 2026-05-31  
ブランチ: master  
担当: Claude Sonnet 4.6

---

## 修正1: 敵ユニットへの攻撃でダメージが入らない

### 症状
敵ユニットを攻撃しても HP が減らない。戦闘イベントは表示されるがダメージ値が常に 0。

### 原因
`utils/combat.ts` の `calculateDamage` 関数におけるダメージ計算式の括弧位置が誤っていた。

| | 計算式 | 例: ATK15 vs DEF15 (rand=1.0) |
|---|---|---|
| 修正前 | `(攻撃力 × rand − 防御力) × 10` | `(15×1.0 − 15) × 10 = 0` |
| 修正後 | `攻撃力 × rand × 10 − 防御力` | `15×1.0×10 − 15 = 135` |

旧式では `DAMAGE_MULTIPLIER(10)` が「攻撃 − 防御」の差分全体に掛かるため、防御力が攻撃力に近い相手（タンカー DEF=15 など）への攻撃が常に 0 ダメージになっていた。

### 修正ファイル
- `utils/combat.ts` — line 61
  ```diff
  - const rawDamage = (effectiveAttack * random - effectiveDefense) * COMBAT_CONFIG.DAMAGE_MULTIPLIER;
  + const rawDamage = effectiveAttack * random * COMBAT_CONFIG.DAMAGE_MULTIPLIER - effectiveDefense;
  ```
- `CLAUDE.md` — ダメージ計算式の仕様記述を修正
  ```diff
  - ダメージ = (攻撃力 × rand(0.1~1.0) - (防御力 + 地形ボーナス)) × 10
  + ダメージ = 攻撃力 × rand(0.1~1.0) × 10 - (防御力 + 地形ボーナス)
  ```

### 修正後の挙動
- ATK15 vs DEF15: ランダム幅に応じて 0〜135 HP ダメージ（ほぼ常に正の値）
- ATK15 vs DEF7: 4〜143 HP ダメージ
- 弱ユニット(ATK5) vs 重装敵(DEF15): rand < 0.3 のときのみミス（戦略的なミス演出を維持）

---

## 修正2: 敵ユニットのフォグ・オブ・ウォー（ステルス）実装

### 症状・要件
- ゲーム開始時から敵ユニットがすべて表示されていた
- 視界外の黒タイル上でも敵トークンが見えていた
- **表示条件**: 自軍の索敵範囲内 **または** 敵から攻撃を受けた時

### 設計
| 状態 | 敵の表示 |
|------|---------|
| ゲーム開始 | 全員非表示 |
| プレイヤーターン開始 | `updateVisibility()` → 索敵範囲内の敵を表示 |
| プレイヤー移動後 | 再度 `updateVisibility()` |
| 敵ターンで攻撃実行 | 攻撃した敵ユニットを即座に表示（位置発覚） |
| 次プレイヤーターン | 索敵範囲外に退いた敵は再度非表示 |

### 修正ファイル

**`app/game/battle.tsx`**
```diff
- isVisible: true,
+ isVisible: side === 'player',
```
敵ユニットの初期 `isVisible` を `false` に変更。

**`components/battle/GameEngineView.tsx`**
- `buildEntitiesFromUnits`: 非表示の敵ユニットはエンティティを生成しない
  ```diff
  + if (unit.side === 'enemy' && !unit.isVisible) continue;
  ```
- 更新 `useEffect`（`[playerUnits, enemyUnits]`）: 可視状態変化を監視
  - `false → true`: エンティティを動的に追加（発覚演出）
  - `true → false`: エンティティを削除（ステルス復帰）
- `showSupplyLineRef` を追加（新規エンティティ生成に使用）

**`hooks/useAI.ts`**
- AI が攻撃アクションを実行した直後に攻撃元を開示
  ```diff
  + if (!unit.isVisible) {
  +   dispatch(setUnitVisible({ id: unit.id, visible: true }));
  + }
  ```
- `setUnitVisible` を import に追加

---

## 修正3: マップの上下移動を抑制（オーバーレイ化）

### 症状
- ユニット詳細パネル（unitPanel）の高さが変わるたびにマップが上下にガクガク動く
- 「攻撃フェーズ」バナーの表示/非表示でさらにマップが動く

### 原因
flex 列レイアウトの中に可変高さの要素（unitPanel・attackBanner・subBanner）が入っていたため、表示/非表示の際に `mapWrap`（`flex: 1`）が再計算されていた。

### 修正方針
可変高さパネルを `position: absolute` のオーバーレイに変更し、レイアウト計算から切り離す。

**変更前の構造**
```
SafeAreaView (flex column)
├── turnBar         固定高
├── missionRibbon   固定高
├── mapWrap         flex: 1 ← 可変パネルの増減で毎回リサイズ
├── attackBanner    可変（条件表示）
├── subBanner       可変（条件表示）
├── unitPanel       可変（コンテンツにより高さ変化）
├── ReservePanel    固定高
└── actionBar       固定高
```

**変更後の構造**
```
SafeAreaView (flex column)
├── turnBar           固定高
├── missionRibbon     固定高
├── mapSection        flex: 1 ← 競合要素が全て固定高 → 常に同じサイズ
│   ├── mapWrap       flex: 1
│   └── bottomOverlay position: absolute, bottom: 0
│       ├── attackBanner  (条件表示、レイアウトに非参加)
│       ├── subBanner     (条件表示、レイアウトに非参加)
│       └── unitPanel     (常駐、レイアウトに非参加)
├── ReservePanel      固定高
└── actionBar         固定高
```

### 修正ファイル

**`app/game/battle.tsx`**
- `mapSection`（`flex: 1`）ラッパーを追加
- `attackBanner`・`subBanner`・`unitPanel` を `bottomOverlay`（`position: absolute, bottom: 0`）内へ移動
- `pointerEvents="box-none"` を `bottomOverlay` に付与 → パネル背景透明部分はマップのタッチを通過させる
- スタイル追加:
  ```js
  mapSection:    { flex: 1 },
  bottomOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  ```

---

## 変更ファイル一覧

| ファイル | 変更種別 |
|---------|---------|
| `utils/combat.ts` | バグ修正（ダメージ計算式） |
| `CLAUDE.md` | 仕様記述修正 |
| `app/game/battle.tsx` | 敵初期化・レイアウト構造変更 |
| `components/battle/GameEngineView.tsx` | 可視性管理・エンティティ追加/削除 |
| `hooks/useAI.ts` | 攻撃時の敵開示 |
