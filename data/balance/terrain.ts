// Balance data for terrain effects.
// Field names here differ from TerrainConfig (types/map.ts); the shim in constants/terrain.ts maps them.
// scoutBonus = sightBonus, blocksSight = sightBlocker, hidesUnits = reducesDetection

export const TERRAIN = {
  plain: {
    nameJa: '平地',
    defenseBonus: 0,
    moveCost: 1,
    passable: true,
    scoutBonus: 0,
    blocksSight: false,
    hidesUnits: false,
  },
  highland: {
    nameJa: '高地',
    defenseBonus: 3,
    moveCost: 2,
    passable: true,
    scoutBonus: 1,
    blocksSight: false,
    hidesUnits: false,
  },
  forest: {
    nameJa: '森林',
    defenseBonus: 2,
    moveCost: 2,
    passable: true,
    scoutBonus: 0,
    blocksSight: false,
    hidesUnits: true,
  },
  water: {
    nameJa: '水場',
    defenseBonus: -1,
    moveCost: 3,
    passable: false,
    scoutBonus: 0,
    blocksSight: false,
    hidesUnits: false,
  },
  building: {
    nameJa: '建物',
    defenseBonus: 4,
    moveCost: 1,
    passable: true,
    scoutBonus: 0,
    blocksSight: true,
    hidesUnits: false,
  },
  rubble: {
    nameJa: '瓦礫',
    defenseBonus: 1,
    moveCost: 2,
    passable: true,
    scoutBonus: 0,
    blocksSight: false,
    hidesUnits: false,
  },
} as const;
