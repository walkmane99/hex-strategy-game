import type { AppDispatch } from '@/store';
import type { Unit, SpecialSkillType } from '@/types/unit';
import type { BattleEvent } from '@/types/battle';
import { healUnit, activateSkill } from '@/store/slices/unitSlice';
import { addBattleEvent } from '@/store/slices/battleSlice';
import { SKILLS } from '@/data/balance';

export interface SkillActivateResult {
  skillId: SpecialSkillType;
  userId: string;
  healAmount?: number;
}

export function performSkillActivate(
  user: Unit,
  userSide: 'player' | 'enemy',
  skillId: SpecialSkillType,
  dispatch: AppDispatch,
): SkillActivateResult {
  dispatch(activateSkill({ unitId: user.id, skillId, side: userSide }));

  let healAmount: number | undefined;

  if (skillId === 'emergency_repair') {
    const { hpRatio } = SKILLS.emergency_repair.effect;
    healAmount = Math.floor(user.stats.maxHP * hpRatio);
    dispatch(healUnit({ id: user.id, amount: healAmount, side: userSide }));
    const healEvent: BattleEvent = {
      type: 'heal',
      healerId: user.id,
      targetId: user.id,
      amount: healAmount,
      timestamp: Date.now(),
    };
    dispatch(addBattleEvent(healEvent));
  }

  const skillEvent: BattleEvent = {
    type: 'skill_use',
    userId: user.id,
    skillId,
    healAmount,
    timestamp: Date.now(),
  };
  dispatch(addBattleEvent(skillEvent));

  return { skillId, userId: user.id, healAmount };
}
