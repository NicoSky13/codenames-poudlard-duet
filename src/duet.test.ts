import { describe, expect, it } from 'vitest';
import { defaultHouse, generate, MAX_SEED, parseHash, type Cell } from './duet';

const seeds = Array.from({ length: MAX_SEED + 1 }, (_, i) => i);
const count = (cells: Cell[], k: Cell) => cells.filter((c) => c === k).length;

// Remet B dans le repère de A pour comparer case par case
const aligned = (seed: number) => {
  const { A, B } = generate(seed);
  return { A, B: [...B].reverse() };
};

describe('répartition Duet officielle, sur toutes les graines', () => {
  it('chaque côté a 9 agents, 3 assassins et 13 neutres', () => {
    for (const s of seeds) {
      for (const side of Object.values(generate(s))) {
        expect([count(side, 'G'), count(side, 'X'), count(side, 'N')]).toEqual([9, 3, 13]);
      }
    }
  });

  it('les 3 assassins de chaque joueur sont 1 assassin, 1 agent et 1 neutre chez le partenaire', () => {
    for (const s of seeds) {
      const { A, B } = aligned(s);
      const under = (me: Cell[], other: Cell[]) =>
        me.flatMap((c, i) => (c === 'X' ? [other[i]] : [])).sort().join('');
      expect(under(A, B)).toBe('GNX');
      expect(under(B, A)).toBe('GNX');
    }
  });

  it('3 agents communs et 15 agents au total', () => {
    for (const s of seeds) {
      const { A, B } = aligned(s);
      expect(A.filter((c, i) => c === 'G' && B[i] === 'G')).toHaveLength(3);
      expect(A.filter((c, i) => c === 'G' || B[i] === 'G')).toHaveLength(15);
    }
  });

  it('la même graine donne toujours le même plan', () => {
    expect(generate(4821)).toEqual(generate(4821));
    expect(generate(4821)).not.toEqual(generate(4822));
  });
});

describe('maison par défaut', () => {
  it('A et B ont toujours des maisons différentes', () => {
    for (const s of seeds) expect(defaultHouse(s, 'A')).not.toBe(defaultHouse(s, 'B'));
  });
});

describe('parseHash', () => {
  it('lit graine et côté', () => {
    expect(parseHash('#0042-b')).toEqual({ seed: 42, side: 'B' });
    expect(parseHash('#42-A')).toBeNull();
    expect(parseHash('#4821-C')).toBeNull();
  });
});
