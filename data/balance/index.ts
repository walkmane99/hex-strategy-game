import { COMBAT }        from './combat';
import { TERRAIN }       from './terrain';
import { UNITS }         from './units';
import { SCOUTING }      from './scouting';
import { ITEMS }         from './items';
import { SKILLS }        from './skills';
import { AI_WEIGHTS }    from './aiWeights';
import { AI_THRESHOLDS } from './aiThresholds';
import { GAME_CONFIG }   from './gameConfig';

export const BALANCE = {
  COMBAT,
  TERRAIN,
  UNITS,
  SCOUTING,
  ITEMS,
  SKILLS,
  AI_WEIGHTS,
  AI_THRESHOLDS,
  GAME_CONFIG,
} as const;

export type BalanceConfig = typeof BALANCE;

export {
  COMBAT,
  TERRAIN,
  UNITS,
  SCOUTING,
  ITEMS,
  SKILLS,
  AI_WEIGHTS,
  AI_THRESHOLDS,
  GAME_CONFIG,
};
