// Blasons du sélecteur de maison.
// Les images src/blasons/<maison>.png ne sont pas versionnées : si elles sont absentes,
// on affiche un écu aux couleurs de la maison avec son initiale.
import type { House } from './duet';

export const HOUSE_NAMES: Record<House, string> = {
  gryffondor: 'Gryffondor',
  serpentard: 'Serpentard',
  serdaigle: 'Serdaigle',
  poufsouffle: 'Poufsouffle',
};

const COLORS: Record<House, [string, string]> = {
  gryffondor: ['#b3201b', '#e3a92a'],
  serpentard: ['#1f6a2a', '#c9d3cb'],
  serdaigle: ['#1d3f8c', '#7cc0e6'],
  poufsouffle: ['#f2b52a', '#1c1c1c'],
};

const images = import.meta.glob<string>('./blasons/*.png', { eager: true, query: '?url', import: 'default' });

const SHIELD = 'M8 8 H92 V52 C92 84 70 102 50 112 C30 102 8 84 8 52 Z';

function placeholder(house: House): string {
  const [bg, fg] = COLORS[house];
  return `<path d="${SHIELD}" fill="${bg}" stroke="#d6d1c8" stroke-width="5"/>
    <text x="50" y="72" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="48" fill="${fg}">${HOUSE_NAMES[house][0]}</text>`;
}

/** Charge et décode les images dès le démarrage, pour qu'elles s'affichent en même temps que la carte. */
export function preloadCrests(): void {
  for (const url of Object.values(images)) {
    const img = new Image();
    img.src = url;
    img.decode().catch(() => {});
  }
}

export function renderCrest(house: House): string {
  const url = images[`./blasons/${house}.png`];
  if (url) return `<img class="crest" src="${url}" alt="${HOUSE_NAMES[house]}" decoding="sync">`;
  return `<svg viewBox="0 0 100 115" class="crest" role="img" aria-label="${HOUSE_NAMES[house]}">${placeholder(house)}</svg>`;
}
