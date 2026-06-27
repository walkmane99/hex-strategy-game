import { SKILLS, SCOUTING, AI_THRESHOLDS } from '@/data/balance';
import { SpecialSkillType } from '@/types/unit';

export const DEFENSE_PIERCE_THRESHOLD = SKILLS.defense_pierce.ai.thresholds.highDefenseEnemyMin;

export const SKILL_INITIAL_COOLDOWN: Record<SpecialSkillType, number> = {
  battlefield_inspiration: SKILLS.battlefield_inspiration.initialCooldown,
  emergency_repair:        SKILLS.emergency_repair.initialCooldown,
  defense_pierce:          SKILLS.defense_pierce.initialCooldown,
  swift_thunder:           SKILLS.swift_thunder.initialCooldown,
  scout_jamming:           SKILLS.scout_jamming.initialCooldown,
  scout_marker:            SKILLS.scout_marker.initialCooldown,
  decoy:                   SKILLS.decoy.initialCooldown,
};

export const ASSASSIN_TERRAIN_BASE      = SCOUTING.assassinDetection.terrainBase;
export const ASSASSIN_UNIT_MODIFIER     = SCOUTING.assassinDetection.scouterModifier;
export const ASSASSIN_DISTANCE_MODIFIER = SCOUTING.assassinDetection.distanceModifier;

export const LAST_TURNS_THRESHOLD = AI_THRESHOLDS.lastTurnsThreshold;
