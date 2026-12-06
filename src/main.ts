import './style.css';
import { installDefs, renderCard } from './card';
import { HOUSE_NAMES, preloadCrests, renderCrest } from './crests';
import { defaultHouse, formatSeed, generate, HOUSES, parseHash, randomSeed, type House, type Side } from './duet';

const app = document.getElementById('app')!;
installDefs();
preloadCrests();

// ---------- Préférence de maison, retenue sur l'appareil ----------
const houseKey = (seed: number, side: Side) => `maison:${formatSeed(seed)}-${side}`;

function storedHouse(seed: number, side: Side): House | null {
  try {
    const v = localStorage.getItem(houseKey(seed, side));
    return HOUSES.includes(v as House) ? (v as House) : null;
  } catch {
    return null;
  }
}

function storeHouse(seed: number, side: Side, house: House): void {
  try {
    localStorage.setItem(houseKey(seed, side), house);
  } catch {
    // stockage indisponible (navigation privée) : le choix vaut pour la session
  }
}

// ---------- Écran qui reste allumé pendant la partie ----------
let wakeLock: WakeLockSentinel | null = null;

async function keepAwake(on: boolean): Promise<void> {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    } else if (!on && wakeLock) {
      await wakeLock.release();
    }
  } catch {
    // refusé (batterie faible, onglet masqué) : sans conséquence
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && parseHash(location.hash)) keepAwake(true);
});

// ---------- Écran d'accueil ----------
function renderHome(): void {
  keepAwake(false);
  app.innerHTML = `
    <section class="screen home">
      <h1 class="title"><span class="small">CODENAMES</span><span class="big">Poudlard<br>Duet</span></h1>
      <label class="label" for="seed">Graine</label>
      <input id="seed" class="seed" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000">
      <button class="btn" id="random">🎲 Aléatoire</button>
      <p class="label">Je joue le</p>
      <div class="row">
        <button class="btn gold" data-side="A">Côté A</button>
        <button class="btn gold" data-side="B">Côté B</button>
      </div>
      <p class="error" id="error" hidden>La graine doit avoir 4 chiffres.</p>
    </section>`;

  const input = app.querySelector<HTMLInputElement>('#seed')!;
  const error = app.querySelector<HTMLElement>('#error')!;
  input.value = formatSeed(randomSeed());
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 4);
    error.hidden = true;
  });
  app.querySelector('#random')!.addEventListener('click', () => {
    input.value = formatSeed(randomSeed());
    error.hidden = true;
  });
  app.querySelectorAll<HTMLButtonElement>('[data-side]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (!/^\d{4}$/.test(input.value)) {
        error.hidden = false;
        return;
      }
      location.hash = `${input.value}-${btn.dataset.side}`;
    }),
  );
}

// ---------- Écran de la carte ----------
function renderGame(seed: number, side: Side): void {
  keepAwake(true);
  const cells = generate(seed)[side];
  const other: Side = side === 'A' ? 'B' : 'A';
  const label = `CÔTÉ ${side} · ${formatSeed(seed)}`;
  let house = storedHouse(seed, side) ?? defaultHouse(seed, side);

  app.innerHTML = `
    <section class="screen game">
      <div class="picker" role="radiogroup" aria-label="Maison"></div>
      <p class="hint">Maison (ne change pas le plan)</p>
      <div class="card"></div>
      <div class="actions">
        <button class="btn" id="share">Partager le côté ${other}</button>
        <button class="btn" id="home">← Accueil</button>
      </div>
      <p class="toast" id="toast" hidden></p>
    </section>`;

  const picker = app.querySelector<HTMLElement>('.picker')!;
  const cardEl = app.querySelector<HTMLElement>('.card')!;

  // Les blasons sont créés une seule fois : seule la sélection change ensuite
  picker.innerHTML = HOUSES.map(
    (h) => `<button class="crest-btn" data-house="${h}" role="radio" title="${HOUSE_NAMES[h]}">${renderCrest(h)}</button>`,
  ).join('');
  const draw = () => {
    picker.querySelectorAll<HTMLElement>('[data-house]').forEach((btn) => btn.setAttribute('aria-checked', String(btn.dataset.house === house)));
    cardEl.innerHTML = renderCard(cells, house, label);
  };
  picker.addEventListener('click', (ev) => {
    const btn = (ev.target as Element).closest<HTMLElement>('[data-house]');
    if (!btn || btn.dataset.house === house) return;
    house = btn.dataset.house as House;
    storeHouse(seed, side, house);
    draw();
  });
  draw();

  app.querySelector('#home')!.addEventListener('click', () => {
    history.pushState(null, '', location.pathname);
    route();
  });
  app.querySelector('#share')!.addEventListener('click', () => shareSide(seed, other));
}

async function shareSide(seed: number, side: Side): Promise<void> {
  const url = `${location.origin}${location.pathname}#${formatSeed(seed)}-${side}`;
  const toast = app.querySelector<HTMLElement>('#toast')!;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Codenames · Poudlard Duet', text: `Ton plan (côté ${side})`, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.textContent = 'Lien copié';
  } catch (err) {
    if ((err as Error).name === 'AbortError') return; // partage annulé par le joueur
    toast.textContent = url;
  }
  toast.hidden = false;
  setTimeout(() => (toast.hidden = true), 2500);
}

// ---------- Navigation ----------
function route(): void {
  const game = parseHash(location.hash);
  if (game) renderGame(game.seed, game.side);
  else renderHome();
}

window.addEventListener('hashchange', route);
route();
