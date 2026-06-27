import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { render, screen } from '@testing-library/react-native';
import unitReducer, { initPlayerUnits, initEnemyUnits } from '@/store/slices/unitSlice';
import battleReducer, { addBattleEvent } from '@/store/slices/battleSlice';
import BattleFXLayer from '@/components/battle/BattleFXLayer';
import { UNIT_BASE_STATS } from '@/constants/unitStats';
import { Unit, UnitType } from '@/types/unit';
import { OffsetCoord } from '@/types/map';

function makeUnit(id: string, type: UnitType, side: 'player' | 'enemy', position: OffsetCoord): Unit {
  const stats = UNIT_BASE_STATS[type];
  return { id, type, side, stats, currentHP: stats.maxHP, position, isVisible: true, hasActed: false, isDead: false };
}

function setup() {
  const store = configureStore({ reducer: { units: unitReducer, battle: battleReducer } });
  store.dispatch(initPlayerUnits([makeUnit('p1', 'attacker', 'player', { col: 2, row: 7 })]));
  store.dispatch(initEnemyUnits([makeUnit('e1', 'tanker', 'enemy', { col: 5, row: 5 })]));
  return store;
}

describe('BattleFXLayer', () => {
  it('attack イベントで斬撃 + ダメージ数値を生成し、キューを消費する', async () => {
    const store = setup();
    store.dispatch(addBattleEvent({
      type: 'attack', attackerId: 'p1', defenderId: 'e1', damage: 42, affinity: 'neutral', isKill: false, timestamp: Date.now(),
    }));

    await render(<Provider store={store}><BattleFXLayer mapWidth={350} /></Provider>);

    expect(screen.queryAllByTestId('fx-slash')).toHaveLength(1);
    expect(screen.queryAllByTestId('fx-damage')).toHaveLength(1);
    expect(store.getState().battle.pendingBattleEvents).toHaveLength(0);
  });

  it('death イベントで爆発を生成する', async () => {
    const store = setup();
    store.dispatch(addBattleEvent({ type: 'death', unitId: 'e1', side: 'enemy', timestamp: Date.now() }));

    await render(<Provider store={store}><BattleFXLayer mapWidth={350} /></Provider>);

    expect(screen.queryAllByTestId('fx-explosion')).toHaveLength(1);
    expect(store.getState().battle.pendingBattleEvents).toHaveLength(0);
  });
});
