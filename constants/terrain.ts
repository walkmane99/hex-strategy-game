import { TERRAIN } from '@/data/balance';
import { TerrainConfig, TerrainType } from '@/types/map';

// Shim: re-exports TERRAIN_CONFIG in the shape expected by existing game code (TerrainConfig).
// Field mapping: scoutBonus→sightBonus, blocksSight→sightBlocker, hidesUnits→reducesDetection
function toTerrainConfig(
  key: TerrainType,
  t: typeof TERRAIN[TerrainType],
): TerrainConfig {
  return {
    type:             key,
    nameJa:           t.nameJa,
    defenseBonus:     t.defenseBonus,
    moveCost:         t.moveCost,
    sightBlocker:     t.blocksSight,
    reducesDetection: t.hidesUnits,
    sightBonus:       t.scoutBonus,
    passableBy:       t.passable ? 'all' : 'none',
  };
}

export const TERRAIN_CONFIG: Record<TerrainType, TerrainConfig> = {
  plain:    toTerrainConfig('plain',    TERRAIN.plain),
  highland: toTerrainConfig('highland', TERRAIN.highland),
  forest:   toTerrainConfig('forest',   TERRAIN.forest),
  water:    toTerrainConfig('water',    TERRAIN.water),
  building: toTerrainConfig('building', TERRAIN.building),
  rubble:   toTerrainConfig('rubble',   TERRAIN.rubble),
};

// Display colours — not a balance value; kept as-is.
export const TERRAIN_COLORS: Record<TerrainType, string> = {
  plain:    '#8DB87A',
  highland: '#A0896B',
  forest:   '#3D6B47',
  water:    '#4A90D9',
  building: '#7A7A8A',
  rubble:   '#8A7A6A',
};
