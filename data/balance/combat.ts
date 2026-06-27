export const COMBAT = {
  damage: {
    randMin: 0.5,
    randMax: 1.0,
    scale: 55,
    minDamage: 0,
    defenseFactor: 0.5,
    terrainFactor: 0.6,
  },
  affinity: {
    advantageMultiplier: 1.3,
    disadvantageMultiplier: 0.7,
    neutralMultiplier: 1.0,
    // タンカー→アーチャー→シーカー→スナイパー→アタッカー→アサシン→タンカー
    cycle: ['tanker', 'archer', 'seeker', 'sniper', 'attacker', 'assassin'] as const,
  },
} as const;
