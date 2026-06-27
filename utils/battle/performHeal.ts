import type { AppDispatch } from '@/store';
import type { Unit } from '@/types/unit';
import type { BattleEvent } from '@/types/battle';
import { healUnit } from '@/store/slices/unitSlice';
import { addBattleEvent } from '@/store/slices/battleSlice';
import { SKILLS } from '@/data/balance';

export interface HealResult {
  amount: number;
  healerId: string;
  targetId: string;
}

export function performHeal(
  healer: Unit,
  target: Unit,
  targetSide: 'player' | 'enemy',
  dispatch: AppDispatch,
): HealResult {
  const hpRatio = SKILLS.emergency_repair.effect.hpRatio;
  const amount = Math.floor(target.stats.maxHP * hpRatio);

  dispatch(healUnit({ id: target.id, amount, side: targetSide }));

  const event: BattleEvent = {
    type: 'heal',
    healerId: healer.id,
    targetId: target.id,
    amount,
    timestamp: Date.now(),
  };
  dispatch(addBattleEvent(event));

  return { amount, healerId: healer.id, targetId: target.id };
}
