import { configureStore } from '@reduxjs/toolkit';
import unitReducer, {
  initPlayerUnits,
  initEnemyUnits,
  playerUnitSelectors,
  enemyUnitSelectors,
} from '@/store/slices/unitSlice';
import battleReducer from '@/store/slices/battleSlice';
import playerReducer from '@/store/slices/playerSlice';
import gameReducer from '@/store/slices/gameSlice';
import { performHeal } from '@/utils/battle/performHeal';
import { performItemUse } from '@/utils/battle/performItemUse';
import { performSkillActivate } from '@/utils/battle/performSkillActivate';
import { Unit, UnitType } from '@/types/unit';
import { UNIT_BASE_STATS } from '@/constants/unitStats';
import { SKILLS, ITEMS } from '@/data/balance';

function makeUnit(
  id: string,
  type: UnitType,
  side: 'player' | 'enemy',
  overrides?: Partial<Unit>,
): Unit {
  const stats = UNIT_BASE_STATS[type];
  return {
    id, type, side, stats,
    currentHP: stats.maxHP,
    position: { col: 0, row: 0 },
    isVisible: true,
    hasActed: false,
    isDead: false,
    ...overrides,
  };
}

function makeStore() {
  return configureStore({
    reducer: {
      units: unitReducer,
      battle: battleReducer,
      player: playerReducer,
      game: gameReducer,
    },
  });
}

// ── performHeal ───────────────────────────────────────────────────────────────

describe('performHeal', () => {
  it('engineer のHPが hpRatio×maxHP 分回復する', () => {
    const store = makeStore();
    const healer = makeUnit('h1', 'healer', 'enemy');
    const target = makeUnit('e1', 'engineer', 'enemy', { currentHP: 200 });
    store.dispatch(initEnemyUnits([healer, target]));

    const result = performHeal(healer, target, 'enemy', store.dispatch);

    const expectedAmount = Math.floor(target.stats.maxHP * SKILLS.emergency_repair.effect.hpRatio);
    expect(result.amount).toBe(expectedAmount);
    const afterHP = enemyUnitSelectors.selectById(store.getState(), 'e1')!.currentHP;
    expect(afterHP).toBe(200 + expectedAmount);
  });

  it('回復後HPはmaxHPを超えない', () => {
    const store = makeStore();
    const healer = makeUnit('h1', 'healer', 'enemy');
    const target = makeUnit('e1', 'engineer', 'enemy'); // full HP
    store.dispatch(initEnemyUnits([healer, target]));

    performHeal(healer, target, 'enemy', store.dispatch);

    const afterHP = enemyUnitSelectors.selectById(store.getState(), 'e1')!.currentHP;
    expect(afterHP).toBe(target.stats.maxHP);
  });

  it('BattleEvent が heal タイプで追加される', () => {
    const store = makeStore();
    const healer = makeUnit('h1', 'healer', 'enemy');
    const target = makeUnit('e1', 'engineer', 'enemy', { currentHP: 100 });
    store.dispatch(initEnemyUnits([healer, target]));

    performHeal(healer, target, 'enemy', store.dispatch);

    const events = store.getState().battle.pendingBattleEvents;
    expect(events.length).toBeGreaterThan(0);
    expect(events[0].type).toBe('heal');
    if (events[0].type === 'heal') {
      expect(events[0].healerId).toBe('h1');
      expect(events[0].targetId).toBe('e1');
    }
  });
});

// ── performItemUse — supply_pack ──────────────────────────────────────────────

describe('performItemUse: supply_pack', () => {
  it('target のHPが hpRatio×maxHP 分回復する', () => {
    const store = makeStore();
    const user = makeUnit('p1', 'attacker', 'player');
    const target = makeUnit('p2', 'healer', 'player', { currentHP: 300 });
    store.dispatch(initPlayerUnits([user, target]));
    store.dispatch({
      type: 'battle/setTeamInventory',
      payload: { player: [{ itemId: 'supply_pack', remainingUses: 1 }], enemy: [] },
    });

    performItemUse({
      user,
      userSide: 'player',
      itemType: 'supply_pack',
      targetUnit: target,
      targetSide: 'player',
      turn: 1,
      dispatch: store.dispatch,
    });

    const expectedHeal = Math.floor(target.stats.maxHP * ITEMS.supply_pack.effect.hpRatio);
    const afterHP = playerUnitSelectors.selectById(store.getState(), 'p2')!.currentHP;
    expect(afterHP).toBe(300 + expectedHeal);
  });

  it('consumeItem でインベントリから消費される', () => {
    const store = makeStore();
    const user = makeUnit('p1', 'attacker', 'player');
    const target = makeUnit('p2', 'healer', 'player', { currentHP: 300 });
    store.dispatch(initPlayerUnits([user, target]));
    store.dispatch({
      type: 'battle/setTeamInventory',
      payload: { player: [{ itemId: 'supply_pack', remainingUses: 1 }], enemy: [] },
    });

    performItemUse({
      user,
      userSide: 'player',
      itemType: 'supply_pack',
      targetUnit: target,
      targetSide: 'player',
      turn: 1,
      dispatch: store.dispatch,
    });

    const inv = store.getState().battle.teamInventory.player;
    expect(inv.find(s => s.itemId === 'supply_pack')).toBeUndefined();
  });
});

// ── performItemUse — carpet_bombing ──────────────────────────────────────────

describe('performItemUse: carpet_bombing', () => {
  it('全敵ユニットに damage 分のダメージを与える', () => {
    const store = makeStore();
    const user = makeUnit('p1', 'attacker', 'player');
    const e1 = makeUnit('e1', 'attacker', 'enemy');
    const e2 = makeUnit('e2', 'tanker', 'enemy');
    store.dispatch(initPlayerUnits([user]));
    store.dispatch(initEnemyUnits([e1, e2]));
    store.dispatch({
      type: 'battle/setTeamInventory',
      payload: { player: [{ itemId: 'carpet_bombing', remainingUses: 1 }], enemy: [] },
    });

    const damage = ITEMS.carpet_bombing.effect.damage;

    performItemUse({
      user,
      userSide: 'player',
      itemType: 'carpet_bombing',
      opponentUnits: [
        { unit: e1, side: 'enemy' },
        { unit: e2, side: 'enemy' },
      ],
      turn: 1,
      dispatch: store.dispatch,
    });

    const afterE1 = enemyUnitSelectors.selectById(store.getState(), 'e1')!.currentHP;
    const afterE2 = enemyUnitSelectors.selectById(store.getState(), 'e2')!.currentHP;
    expect(afterE1).toBe(Math.max(0, e1.stats.maxHP - damage));
    expect(afterE2).toBe(Math.max(0, e2.stats.maxHP - damage));
  });
});

// ── performItemUse — duration items ──────────────────────────────────────────

describe('performItemUse: duration-based items', () => {
  it('flare が activeItems に追加される（durationTurns=2）', () => {
    const store = makeStore();
    const user = makeUnit('p1', 'attacker', 'player');
    store.dispatch(initPlayerUnits([user]));
    store.dispatch({
      type: 'battle/setTeamInventory',
      payload: { player: [{ itemId: 'flare', remainingUses: 1 }], enemy: [] },
    });

    performItemUse({
      user,
      userSide: 'player',
      itemType: 'flare',
      targetPos: { col: 3, row: 3 },
      turn: 1,
      dispatch: store.dispatch,
    });

    const activeItems = store.getState().battle.activeItems;
    expect(activeItems).toHaveLength(1);
    expect(activeItems[0].itemType).toBe('flare');
    expect(activeItems[0].remainingTurns).toBe(ITEMS.flare.effect.durationTurns);
  });

  it('land_mine が durationTurns=99 で追加される', () => {
    const store = makeStore();
    const user = makeUnit('p1', 'attacker', 'player');
    store.dispatch(initPlayerUnits([user]));
    store.dispatch({
      type: 'battle/setTeamInventory',
      payload: { player: [{ itemId: 'land_mine', remainingUses: 1 }], enemy: [] },
    });

    performItemUse({
      user,
      userSide: 'player',
      itemType: 'land_mine',
      targetPos: { col: 5, row: 5 },
      turn: 1,
      dispatch: store.dispatch,
    });

    const activeItems = store.getState().battle.activeItems;
    expect(activeItems[0].remainingTurns).toBe(ITEMS.land_mine.effect.durationTurns);
  });
});

// ── performSkillActivate ──────────────────────────────────────────────────────

describe('performSkillActivate: emergency_repair', () => {
  it('自身のHPが hpRatio×maxHP 分回復する', () => {
    const store = makeStore();
    const unit = makeUnit('e1', 'engineer', 'enemy', {
      currentHP: 200,
      skills: [{ skillId: 'emergency_repair', cooldown: 0 }],
    });
    store.dispatch(initEnemyUnits([unit]));

    const result = performSkillActivate(unit, 'enemy', 'emergency_repair', store.dispatch);

    const expectedHeal = Math.floor(unit.stats.maxHP * SKILLS.emergency_repair.effect.hpRatio);
    expect(result.healAmount).toBe(expectedHeal);
    const afterHP = enemyUnitSelectors.selectById(store.getState(), 'e1')!.currentHP;
    expect(afterHP).toBe(200 + expectedHeal);
  });

  it('クールダウンがリセットされる', () => {
    const store = makeStore();
    const unit = makeUnit('e1', 'engineer', 'enemy', {
      skills: [{ skillId: 'emergency_repair', cooldown: 0 }],
    });
    store.dispatch(initEnemyUnits([unit]));

    performSkillActivate(unit, 'enemy', 'emergency_repair', store.dispatch);

    const afterUnit = enemyUnitSelectors.selectById(store.getState(), 'e1')!;
    const slot = afterUnit.skills?.find(s => s.skillId === 'emergency_repair');
    expect(slot?.cooldown).toBe(SKILLS.emergency_repair.initialCooldown);
  });

  it('BattleEvent が skill_use タイプで追加される', () => {
    const store = makeStore();
    const unit = makeUnit('e1', 'engineer', 'enemy', {
      skills: [{ skillId: 'emergency_repair', cooldown: 0 }],
    });
    store.dispatch(initEnemyUnits([unit]));

    performSkillActivate(unit, 'enemy', 'emergency_repair', store.dispatch);

    const events = store.getState().battle.pendingBattleEvents;
    const skillEvent = events.find(e => e.type === 'skill_use');
    expect(skillEvent).toBeDefined();
    if (skillEvent?.type === 'skill_use') {
      expect(skillEvent.skillId).toBe('emergency_repair');
      expect(skillEvent.userId).toBe('e1');
    }
  });
});

describe('performSkillActivate: defense_pierce (heal なし)', () => {
  it('healAmount が undefined で返る', () => {
    const store = makeStore();
    const unit = makeUnit('e1', 'attacker', 'enemy', {
      skills: [{ skillId: 'defense_pierce', cooldown: 0 }],
    });
    store.dispatch(initEnemyUnits([unit]));

    const result = performSkillActivate(unit, 'enemy', 'defense_pierce', store.dispatch);

    expect(result.healAmount).toBeUndefined();
    const afterHP = enemyUnitSelectors.selectById(store.getState(), 'e1')!.currentHP;
    expect(afterHP).toBe(unit.stats.maxHP);
  });
});
