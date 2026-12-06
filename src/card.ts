// Rendu SVG d'une carte plan, dans le style Back to Hogwarts.
import { mulberry32, type Cell, type House } from './duet';

// ---------- Motif écailles (Voronoï périodique) ----------
function scalesPattern(size: number, n: number, seed: number): string {
  type P = [number, number];
  const rand = mulberry32(seed);
  const cols = Math.round(Math.sqrt(n));
  const step = size / cols;
  const pts: P[] = [];
  // grille jitterée : écailles régulières mais vivantes
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < cols; j++) {
      pts.push([(i + 0.5 + (rand() - 0.5) * 0.7) * step + (j % 2) * step * 0.3, (j + 0.5 + (rand() - 0.5) * 0.5) * step]);
    }
  }
  const all: P[] = [];
  for (const [x, y] of pts) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) all.push([x + dx * size, y + dy * size]);

  // garde le demi-plan ax + by <= c
  const clip = (poly: P[], a: number, b: number, c: number): P[] => {
    const out: P[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 0) out.push(p);
      if (fp < 0 !== fq < 0 && fp !== fq) {
        const t = fp / (fp - fq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    return out;
  };

  let paths = '';
  for (const [px, py] of all) {
    if (px < -step || px > size + step || py < -step || py > size + step) continue;
    const r = 3 * step;
    let poly: P[] = [[px - r, py - r], [px + r, py - r], [px + r, py + r], [px - r, py + r]];
    for (const [qx, qy] of all) {
      if ((qx === px && qy === py) || Math.abs(qx - px) > r || Math.abs(qy - py) > r) continue;
      poly = clip(poly, qx - px, qy - py, (qx * qx + qy * qy - px * px - py * py) / 2);
    }
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const shrunk = poly.map(([x, y]) => `${(cx + (x - cx) * 0.8).toFixed(2)} ${(cy + (y - cy) * 0.8).toFixed(2)}`);
    paths += `<path d="M${shrunk.join('L')}Z"/>`;
  }
  return paths;
}

// ---------- Définitions SVG partagées (injectées une fois dans la page) ----------
const GEMS: Record<House, [string, string, string, string]> = {
  gryffondor: ['#ffd6cf', '#ff3b3b', '#7a0410', '#ff4a3a'],
  serpentard: ['#e2ffd9', '#45e05a', '#0a5a1c', '#5cff6a'],
  serdaigle: ['#e3f1ff', '#3d86ff', '#0d2b86', '#4d9cff'],
  poufsouffle: ['#fff2c8', '#ff9d1c', '#8a3c00', '#ffa630'],
};

const DEFS = `
  <pattern id="pat-gryffondor" width="54" height="54" patternUnits="userSpaceOnUse">
    <rect width="54" height="54" fill="#d9481f"/>
    <g fill="none" stroke="#a9230d" stroke-linecap="round">
      <path stroke-width="5" d="M6 50 C-2 30 10 8 30 7 C46 6 54 20 47 31 C41 40 27 38 28 29 C29 22 38 22 37 29"/>
      <path stroke-width="3" d="M47 31 C52 40 50 50 40 54 M30 7 C36 0 46 -1 52 3 M6 50 C10 54 18 55 22 52"/>
      <path stroke-width="2" d="M14 22 C8 18 4 12 6 4 M20 40 C14 44 12 50 14 54 M40 44 C46 44 50 48 50 54"/>
    </g>
    <g fill="#a9230d">
      <path d="M18 30 C12 28 9 22 12 17 C16 20 19 25 18 30Z"/>
      <path d="M36 42 C34 48 28 50 24 47 C27 43 32 41 36 42Z"/>
      <path d="M44 14 C49 12 53 15 54 19 C49 20 45 18 44 14Z"/>
      <circle cx="34" cy="28" r="2.2"/>
    </g>
    <g fill="none" stroke="#f06a38" stroke-width="1" stroke-linecap="round" opacity=".8">
      <path d="M8 46 C2 30 12 11 30 10 C44 9 50 21 45 29"/>
      <path d="M24 20 C20 26 22 34 28 35"/>
    </g>
  </pattern>

  <pattern id="pat-serdaigle" width="54" height="54" patternUnits="userSpaceOnUse">
    <rect width="54" height="54" fill="#2b68cc"/>
    <g fill="none" stroke="#6cc4f4" stroke-width="1.5" stroke-linecap="round">
      <path d="M27 27 m-2 0 a2 2 0 1 1 4 0 a4.5 4.5 0 1 1 -9 0 a7 7 0 1 1 14 0 a9.5 9.5 0 1 1 -19 0"/>
      <path d="M8 27 C2 18 6 6 18 4 C26 3 30 8 30 12"/>
      <path d="M46 27 C52 36 48 48 36 50 C28 51 24 46 24 42"/>
      <path d="M0 40 C6 36 12 38 14 44 C15 48 12 52 8 50"/>
      <path d="M54 14 C48 18 42 16 40 10 C39 6 42 2 46 4"/>
      <path d="M2 2 C8 8 4 14 0 14 M52 52 C46 46 50 40 54 40"/>
      <path d="M34 2 C40 6 46 6 50 0 M4 54 C8 48 14 48 20 52"/>
      <path d="M40 36 C44 34 48 36 48 40 M14 18 C10 20 6 18 6 14"/>
      <path d="M18 34 C14 40 16 46 22 46 M36 20 C40 14 38 8 32 8"/>
    </g>
    <g fill="#6cc4f4" opacity=".85">
      <path d="M20 12 C22 16 22 20 18 22 C18 18 18 15 20 12Z"/>
      <path d="M34 42 C32 38 32 34 36 32 C36 36 36 39 34 42Z"/>
      <path d="M46 20 C50 22 52 26 50 30 C48 27 46 24 46 20Z"/>
      <path d="M8 34 C4 32 2 28 4 24 C6 27 8 30 8 34Z"/>
    </g>
  </pattern>

  <pattern id="pat-serpentard" width="54" height="54" patternUnits="userSpaceOnUse">
    <rect width="54" height="54" fill="#174514"/>
    <g fill="#46ad31" stroke="#46ad31" stroke-width="1.4" stroke-linejoin="round">${scalesPattern(54, 36, 7)}</g>
  </pattern>

  <pattern id="pat-poufsouffle" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="22" height="22" fill="#f6b52a"/>
    <g fill="none" stroke="#e3651c" stroke-linecap="square">
      <path stroke-width="1.6" d="M0 0 H22 M0 0 V22"/>
      <path stroke-width=".9" d="M0 3 H22 M3 0 V22"/>
      <path stroke-width="1.5" d="M12.5 7 V18 M7 12.5 H18"/>
      <path stroke-width="1.2" d="M10.5 7 H14.5 M10.5 18 H14.5 M7 10.5 V14.5 M18 10.5 V14.5"/>
    </g>
    <g fill="#e3651c"><circle cx="9.6" cy="9.6" r=".9"/><circle cx="15.4" cy="9.6" r=".9"/><circle cx="9.6" cy="15.4" r=".9"/><circle cx="15.4" cy="15.4" r=".9"/></g>
  </pattern>

  <radialGradient id="halo">
    <stop offset="0" stop-color="#fff" stop-opacity=".9"/>
    <stop offset=".25" stop-color="#fff" stop-opacity=".45"/>
    <stop offset=".6" stop-color="#fff" stop-opacity=".1"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="tile-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>

  ${Object.entries(GEMS).map(([h, [hi, mid, lo, glow]]) => `
  <radialGradient id="gem-${h}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${hi}"/><stop offset=".35" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
  <radialGradient id="glow-${h}"><stop offset="0" stop-color="${glow}" stop-opacity=".75"/><stop offset=".45" stop-color="${glow}" stop-opacity=".25"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>`).join('')}

  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#e0b443"/><stop offset="1" stop-color="#8f6414"/></linearGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c4ccd4"/><stop offset="1" stop-color="#6f7984"/></linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eaee"/><stop offset=".5" stop-color="#7d858d"/><stop offset="1" stop-color="#30353a"/></linearGradient>

  <pattern id="lace" width="14" height="14" patternUnits="userSpaceOnUse">
    <g fill="none" stroke="url(#gold)" stroke-width="1.1" stroke-linecap="round">
      <path d="M0 7 C3 2 6 2 7 7 C8 12 11 12 14 7"/>
      <path d="M3.5 3.5 a1.6 1.6 0 1 0 0.1 0 M10.5 10.5 a1.6 1.6 0 1 0 0.1 0"/>
      <path d="M7 0 V2 M7 12 V14"/>
    </g>
  </pattern>
  <pattern id="braid" width="9" height="9" patternUnits="userSpaceOnUse">
    <g fill="none" stroke="#a7adb3" stroke-width="1"><path d="M0 0 L4.5 4.5 L9 0 M0 9 L4.5 4.5 L9 9"/></g>
    <circle cx="4.5" cy="4.5" r=".9" fill="#d5dade"/>
  </pattern>

  <linearGradient id="card-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#504a46"/><stop offset="1" stop-color="#3e3936"/></linearGradient>
`;

export function installDefs(): void {
  if (document.getElementById('card-defs')) return;
  const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  holder.setAttribute('width', '0');
  holder.setAttribute('height', '0');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.position = 'absolute';
  holder.innerHTML = `<defs id="card-defs">${DEFS}</defs>`;
  document.body.prepend(holder);
}

// ---------- Géométrie (viewBox 400) ----------
const FO = 24, FI = 376; // bord extérieur du cadre
const S = 54, GAP = 8; // cases
const G0 = (400 - (5 * S + 4 * GAP)) / 2;

function tile(kind: Cell, house: House, x: number, y: number): string {
  if (kind === 'X') return `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="${S * 0.55}" fill="url(#halo)"/>`;
  const fill = kind === 'G' ? `url(#pat-${house})` : '#cbc3c5';
  return `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="7" fill="${fill}"/>
    <rect x="${x}" y="${y}" width="${S}" height="${S}" rx="7" fill="url(#tile-shade)"/>`;
}

function gem(house: House, cx: number, cy: number, vertical: boolean): string {
  const rx = vertical ? 6 : 9.5, ry = vertical ? 9.5 : 6;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 3.2}" ry="${ry * 3.2}" fill="url(#glow-${house})"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.6}" ry="${ry + 1.6}" fill="#111"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#gem-${house})"/>
    <path d="M${cx - rx * 0.55} ${cy} L${cx} ${cy - ry * 0.6} L${cx + rx * 0.55} ${cy} L${cx} ${cy + ry * 0.6}Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/>
    <ellipse cx="${cx - rx * 0.35}" cy="${cy - ry * 0.4}" rx="${rx * 0.28}" ry="${ry * 0.18}" fill="#fff" opacity=".75"/>`;
}

const sides4 = (fn: () => string) => [0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 200 200)">${fn()}</g>`).join('');

// Biseau métallique : trait sombre large, trait métal, liseré clair
const bevel = (d: string, metal: string, w = 2.6) =>
  `<path d="${d}" stroke="#141414" stroke-width="${w + 2}"/><path d="${d}" stroke="url(#${metal})" stroke-width="${w}"/><path d="${d}" stroke="#fff" stroke-opacity=".55" stroke-width="${w * 0.25}"/>`;

const FRAMES: Record<House, () => string> = {
  // Dentelle dorée
  gryffondor: () => `
    <path fill-rule="evenodd" fill="url(#lace)" d="M${FO} ${FO}H${FI}V${FI}H${FO}Z M${FO + 13} ${FO + 13}V${FI - 13}H${FI - 13}V${FO + 13}Z"/>
    <g fill="none" stroke="url(#gold)" stroke-width="1" stroke-linecap="round">
      <rect x="${FO + 1}" y="${FO + 1}" width="${FI - FO - 2}" height="${FI - FO - 2}" stroke-dasharray="5 3"/>
      <rect x="${FO + 14}" y="${FO + 14}" width="${FI - FO - 28}" height="${FI - FO - 28}"/>
      ${sides4(() => `<path d="M${FO - 2} ${FO + 18} C${FO + 4} ${FO + 4} ${FO + 4} ${FO + 4} ${FO + 18} ${FO - 2}" stroke-width="1.6"/>
        <circle cx="${FO + 8}" cy="${FO + 8}" r="3"/>
        <path d="M184 ${FO + 6} C176 ${FO - 2} 168 ${FO + 2} 172 ${FO + 8} M216 ${FO + 6} C224 ${FO - 2} 232 ${FO + 2} 228 ${FO + 8}" stroke-width="1.4"/>`)}
    </g>`,

  // Argent massif, renflements et losanges noirs
  serpentard: () => {
    const len = FI - FO, n = 9;
    const studs = sides4(() =>
      Array.from({ length: n }, (_, i) => {
        const x = FO + (len * (i + 0.5)) / n;
        return `<ellipse cx="${x}" cy="${FO + 7}" rx="${len / n / 2 - 2}" ry="5" fill="url(#steel)" stroke="#111" stroke-width="1"/>
          <path d="M${x + len / n / 2} ${FO + 1} l4 6 l-4 6 l-4 -6z" fill="#0c0c0c" stroke="#9aa3ab" stroke-width=".6"/>`;
      }).join(''),
    );
    return `<rect x="${FO + 7}" y="${FO + 7}" width="${FI - FO - 14}" height="${FI - FO - 14}" fill="none" stroke="url(#steel)" stroke-width="13"/>
      ${studs}
      <rect x="${FO + 14}" y="${FO + 14}" width="${FI - FO - 28}" height="${FI - FO - 28}" fill="none" stroke="#d7dde2" stroke-width="1"/>
      ${sides4(() => `<rect x="${FO - 1}" y="${FO - 1}" width="18" height="18" rx="3" fill="url(#steel)" stroke="#111"/><path d="M${FO + 8} ${FO + 2} l5 6 l-5 6 l-5 -6z" fill="#0c0c0c"/>`)}`;
  },

  // Volutes d'argent baroques
  serdaigle: () => `
    <g fill="none" stroke-linecap="round">
      ${sides4(() => bevel(`M${FO + 30} ${FO + 4} H170 M230 ${FO + 4} H${FI - 30}`, 'silver', 3))}
      ${sides4(() => `<path d="M${FO + 34} ${FO + 10} H${FI - 34}" stroke="url(#silver)" stroke-width=".9"/>`)}
      ${sides4(() => bevel(`M${FO + 4} ${FO + 30} V${FO + 18} C${FO + 4} ${FO + 10} ${FO + 10} ${FO + 4} ${FO + 18} ${FO + 4} H${FO + 30}
          M${FO + 30} ${FO + 4} C${FO + 36} ${FO - 4} ${FO + 46} ${FO - 2} ${FO + 44} ${FO + 4} C${FO + 42} ${FO + 8} ${FO + 37} ${FO + 7} ${FO + 38} ${FO + 3}
          M${FO + 4} ${FO + 30} C${FO - 4} ${FO + 36} ${FO - 2} ${FO + 46} ${FO + 4} ${FO + 44} C${FO + 8} ${FO + 42} ${FO + 7} ${FO + 37} ${FO + 3} ${FO + 38}
          M${FO + 14} ${FO + 14} C${FO + 24} ${FO + 12} ${FO + 26} ${FO + 22} ${FO + 20} ${FO + 24}
          M170 ${FO + 4} C176 ${FO + 4} 178 ${FO - 3} 184 ${FO - 3} M230 ${FO + 4} C224 ${FO + 4} 222 ${FO - 3} 216 ${FO - 3}
          M170 ${FO + 4} C166 ${FO + 10} 172 ${FO + 14} 176 ${FO + 10} M230 ${FO + 4} C234 ${FO + 10} 228 ${FO + 14} 224 ${FO + 10}`, 'silver', 2.6))}
    </g>`,

  // Double filet sombre et tresse
  poufsouffle: () => `
    <path fill-rule="evenodd" fill="#202224" d="M${FO} ${FO}H${FI}V${FI}H${FO}Z M${FO + 14} ${FO + 14}V${FI - 14}H${FI - 14}V${FO + 14}Z"/>
    <path fill-rule="evenodd" fill="url(#braid)" d="M${FO + 3.5} ${FO + 3.5}H${FI - 3.5}V${FI - 3.5}H${FO + 3.5}Z M${FO + 10.5} ${FO + 10.5}V${FI - 10.5}H${FI - 10.5}V${FO + 10.5}Z"/>
    <g fill="none" stroke="#9ba1a7">
      <rect x="${FO + 0.5}" y="${FO + 0.5}" width="${FI - FO - 1}" height="${FI - FO - 1}" stroke-width="1.4"/>
      <rect x="${FO + 3.5}" y="${FO + 3.5}" width="${FI - FO - 7}" height="${FI - FO - 7}" stroke-width=".7"/>
      <rect x="${FO + 10.5}" y="${FO + 10.5}" width="${FI - FO - 21}" height="${FI - FO - 21}" stroke-width=".7"/>
      <rect x="${FO + 13.5}" y="${FO + 13.5}" width="${FI - FO - 27}" height="${FI - FO - 27}" stroke-width="1.4"/>
      ${sides4(() => `<path d="M${FO + 17} ${FO + 30} V${FO + 17} H${FO + 30}" stroke-width="1"/>`)}
    </g>`,
};

export function renderCard(cells: Cell[], house: House, label: string): string {
  const tiles = cells.map((k, i) => tile(k, house, G0 + (i % 5) * (S + GAP), G0 + Math.floor(i / 5) * (S + GAP))).join('');
  const e = FO + 7;
  return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
    <rect x="1" y="1" width="398" height="398" rx="24" fill="url(#card-bg)"/>
    <rect x="${FO}" y="${FO}" width="${FI - FO}" height="${FI - FO}" fill="#060606"/>
    ${FRAMES[house]()}
    ${gem(house, 200, e, false)}${gem(house, 200, 400 - e, false)}${gem(house, e, 200, true)}${gem(house, 400 - e, 200, true)}
    ${tiles}
    <text x="${FI}" y="391" text-anchor="end" font-family="Inter, sans-serif" font-size="8.5" letter-spacing=".5" fill="#8d8580">${label}</text>
  </svg>`;
}
