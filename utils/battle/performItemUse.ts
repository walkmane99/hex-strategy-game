import type { AppDispatch } from '@/store';
import type { Unit } from '@/types/unit';
import type { ItemType } from '@/types/item';
import type { OffsetCoord } from '@/types/map';
import type { BattleEvent } from '@/types/battle';
import { healUnit, applyDamage } from '@/store/slices/unitSlice';
import { addActiveItem, addBattleEvent, consumeItem } from '@/store/slices/battleSlice';
import { ITEMS } from '@/data/balance';

export interface ItemUseParams {
  user: Unit;
  userSide: 'player' | 'enemy';
  itemType: ItemType;
  targetUnit?: Unit;
  targetSide?: 'player' | 'enemy';
  targetPos?: OffsetCoord;
  /** Required for carpet_bombing: all opponent units with their sides */
  opponentUnits?: Array<{ unit: Unit; side: 'player' | 'enemy' }>;
  turn: number;
  dispatch: AppDispatch;
}

export function performItemUse(params: ItemUseParams): void {
  const { user, userSide, itemType, targetUnit, targetSide, targetPos, opponentUnits, turn, dispatch } = params;

  dispatch(consumeItem({ team: userSide, itemId: itemType }));

  const itemEvent: BattleEvent = {
    type: 'item_use',
    userId: user.id,
    itemType,
    targetId: targetUnit?.id,
    timestamp: Date.now(),
  };
  dispatch(addBattleEvent(itemEvent));

  switch (itemType) {
    case 'supply_pack': {
      if (!targetUnit || !targetSide) return;
      const { hpRatio } = ITEMS.supply_pack.effect;
      const amount = Math.floor(targetUnit.stats.maxHP * hpRatio);
      dispatch(healUnit({ id: targetUnit.id, amount, side: targetSide }));
      const healEvent: BattleEvent = {
        type: 'heal',
        healerId: user.id,
        targetId: targetUnit.id,
        amount,
        timestamp: Date.now(),
      };
      dispatch(addBattleEvent(healEvent));
      break;
    }

    case 'carpet_bombing': {
      if (!opponentUnits) return;
      const { damage } = ITEMS.carpet_bombing.effect;
      for (const { unit, side } of opponentUnits) {
        if (unit.isDead) continue;
        dispatch(applyDamage({ id: unit.id, damage, side }));
        const attackEvent: BattleEvent = {
          type: 'attack',
          attackerId: user.id,
          defenderId: unit.id,
          damage,
          affinity: 'neutral',
          isKill: unit.currentHP - damage <= 0,
          timestamp: Date.now(),
        };
        dispatch(addBattleEvent(attackEvent));
        if (unit.currentHP - damage <= 0) {
          const deathEvent: BattleEvent = {
            type: 'death',
            unitId: unit.id,
            side,
            timestamp: Date.now(),
          };
          dispatch(addBattleEvent(deathEvent));
        }
      }
      break;
    }

    case 'flare': {
      const { durationTurns } = ITEMS.flare.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'emp_grenade': {
      const { durationTurns } = ITEMS.emp_grenade.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'drone_recon': {
      const { durationTurns } = ITEMS.drone_recon.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'camo_net': {
      const { durationTurns } = ITEMS.camo_net.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetUnitId: targetUnit?.id,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'smoke_screen': {
      const { durationTurns } = ITEMS.smoke_screen.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'land_mine': {
      const { durationTurns } = ITEMS.land_mine.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    case 'barricade': {
      const { durationTurns } = ITEMS.barricade.effect;
      dispatch(addActiveItem({
        itemType,
        usedAt: turn,
        targetPos: targetPos ?? undefined,
        remainingTurns: durationTurns,
      }));
      break;
    }

    default:
      break;
  }
}
