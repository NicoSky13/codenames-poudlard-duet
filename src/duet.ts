// Génération déterministe des plans Duet à partir d'une graine 0000-9999.

export type Cell = 'G' | 'X' | 'N'; // agent, assassin, neutre
export type Side = 'A' | 'B';
export type House = 'gryffondor' | 'serpentard' | 'serdaigle' | 'poufsouffle';

export const HOUSES: readonly House[] = ['gryffondor', 'serpentard', 'serdaigle', 'poufsouffle'];
export const MAX_SEED = 9999;

// Générateur pseudo-aléatoire entier : identique sur tous les navigateurs
export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Répartition officielle : chaque paire = [côté A, côté B]
const DUET_PAIRS: readonly string[] = [
  ...Array(3).fill('GG'), // agents communs
  'XX', // assassin commun
  'XG', 'GX', // assassin d'un côté, agent de l'autre
  'XN', 'NX', // assassin d'un côté, neutre de l'autre
  ...Array(5).fill('GN'),
  ...Array(5).fill('NG'),
  ...Array(7).fill('NN'),
];

/** Les 25 cases de chaque côté, en ordre de lecture depuis la place du joueur. */
export function generate(seed: number): Record<Side, Cell[]> {
  const pairs = shuffle([...DUET_PAIRS], mulberry32(seed));
  return {
    A: pairs.map((p) => p[0] as Cell),
    // le joueur B est en face : sa grille est tournée de 180°
    B: pairs.map((p) => p[1] as Cell).reverse(),
  };
}

/** Maison tirée par défaut : toujours différente entre A et B pour une même graine. */
export function defaultHouse(seed: number, side: Side): House {
  const rand = mulberry32(seed ^ 0x5bd1e995);
  const a = Math.floor(rand() * HOUSES.length);
  const b = (a + 1 + Math.floor(rand() * (HOUSES.length - 1))) % HOUSES.length;
  return HOUSES[side === 'A' ? a : b];
}

export function randomSeed(): number {
  return Math.floor(Math.random() * (MAX_SEED + 1));
}

export const formatSeed = (seed: number) => String(seed).padStart(4, '0');

/** Lit « #4821-A » ; renvoie null si le lien est invalide. */
export function parseHash(hash: string): { seed: number; side: Side } | null {
  const m = /^#?(\d{4})-([AB])$/i.exec(hash);
  if (!m) return null;
  return { seed: Number(m[1]), side: m[2].toUpperCase() as Side };
}
