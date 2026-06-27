import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useStore } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import type { RootState } from '@/store';
import { clearBattleEvents } from '@/store/slices/battleSlice';
import { playerUnitSelectors, enemyUnitSelectors } from '@/store/slices/unitSlice';
import { offsetToPixelSVG } from '@/utils/pixelToHex';
import { C } from '@/constants/theme';
import AttackSlashFX from './fx/AttackSlashFX';
import DamagePopFX from './fx/DamagePopFX';
import ExplosionFX from './fx/ExplosionFX';

// 戦闘演出レイヤー。battleSlice の pendingBattleEvents を消費し、
// 攻撃(斬撃+ダメージ数値) / 撃破(爆発) のエフェクトをマップ上に重ねる。
// プレイヤー・敵AI 双方の攻撃が performAttack 経由でイベント化されるため共通で発火する。

const R = 18;
const PAD = 6;
const COLS = 10;
const SVG_W = PAD * 2 + R + (COLS - 1) * 1.5 * R + R;

type FXInstance =
  | { id: number; kind: 'slash'; x: number; y: number; color: string }
  | { id: number; kind: 'damage'; x: number; y: number; value: number; color: string; big: boolean }
  | { id: number; kind: 'explosion'; x: number; y: number; color: string };

interface BattleFXLayerProps {
  mapWidth: number;
}

function affinityColor(affinity: 'advantage' | 'disadvantage' | 'neutral'): string {
  if (affinity === 'advantage') return C.green;
  if (affinity === 'disadvantage') return C.red;
  return C.amber;
}

export default function BattleFXLayer({ mapWidth }: BattleFXLayerProps) {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const pendingEvents = useAppSelector((s) => s.battle.pendingBattleEvents);
  const [active, setActive] = useState<FXInstance[]>([]);
  const nextId = useRef(0);

  const scale = mapWidth / SVG_W;
  const hexR = R * scale;

  const remove = useCallback((id: number) => {
    setActive((prev) => prev.filter((fx) => fx.id !== id));
  }, []);

  useEffect(() => {
    if (pendingEvents.length === 0) return;

    const state = store.getState();
    const resolvePos = (unitId: string) => {
      const unit =
        playerUnitSelectors.selectById(state, unitId) ??
        enemyUnitSelectors.selectById(state, unitId);
      if (!unit) return null;
      const svg = offsetToPixelSVG(unit.position.col, unit.position.row);
      return { x: svg.x * scale, y: svg.y * scale };
    };

    const spawned: FXInstance[] = [];
    for (const ev of pendingEvents) {
      if (ev.type === 'attack') {
        const pos = resolvePos(ev.defenderId);
        if (!pos) continue;
        const color = affinityColor(ev.affinity);
        spawned.push({ id: nextId.current++, kind: 'slash', x: pos.x, y: pos.y, color: C.amberBright });
        spawned.push({
          id: nextId.current++,
          kind: 'damage',
          x: pos.x,
          y: pos.y - hexR * 0.5,
          value: ev.damage,
          color,
          big: ev.affinity === 'advantage',
        });
      } else if (ev.type === 'death') {
        const pos = resolvePos(ev.unitId);
        if (!pos) continue;
        spawned.push({ id: nextId.current++, kind: 'explosion', x: pos.x, y: pos.y, color: C.amber });
      }
    }

    if (spawned.length > 0) setActive((prev) => [...prev, ...spawned]);
    dispatch(clearBattleEvents());
  }, [pendingEvents, dispatch, store, scale, hexR]);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {active.map((fx) => {
        if (fx.kind === 'slash') {
          return (
            <AttackSlashFX
              key={fx.id}
              x={fx.x}
              y={fx.y}
              size={hexR * 3.4}
              color={fx.color}
              onComplete={() => remove(fx.id)}
            />
          );
        }
        if (fx.kind === 'damage') {
          return (
            <DamagePopFX
              key={fx.id}
              x={fx.x}
              y={fx.y}
              value={fx.value}
              color={fx.color}
              big={fx.big}
              onComplete={() => remove(fx.id)}
            />
          );
        }
        return (
          <ExplosionFX
            key={fx.id}
            x={fx.x}
            y={fx.y}
            size={hexR * 2.8}
            color={fx.color}
            onComplete={() => remove(fx.id)}
          />
        );
      })}
    </View>
  );
}
