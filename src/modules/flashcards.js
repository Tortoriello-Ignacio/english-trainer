// flashcards.js — repetición espaciada (SRS simple estilo Leitner).
import { storage, localDateKey } from './storage.js';
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { bumpStat, shiftDate } from './progress.js';
import { DECKS } from '../data/flashcardsData.js';

let view = null;
let deck = DECKS[0];
let queue = [];
let flipped = false;
let reviewedThisSession = 0;

function getSrs() {
  return storage.get('srs', {});
}

function cardState(deckId, idx) {
  const srs = getSrs();
  return srs[`${deckId}:${idx}`] || { due: localDateKey(), interval: 0 };
}

function setCardState(deckId, idx, state) {
  const srs = getSrs();
  srs[`${deckId}:${idx}`] = state;
  storage.set('srs', srs);
}

function buildQueue() {
  const today = localDateKey();
  queue = deck.cards
    .map((card, idx) => ({ card, idx }))
    .filter(({ idx }) => cardState(deck.id, idx).due <= today);
  flipped = false;
}

function grade(idx, quality) {
  // quality: 0 = otra vez, 1 = bien, 2 = fácil
  const state = cardState(deck.id, idx);
  let interval;
  if (quality === 0) interval = 0;
  else if (quality === 1) interval = state.interval ? Math.min(60, state.interval * 2) : 1;
  else interval = state.interval ? Math.min(90, state.interval * 3) : 3;
  setCardState(deck.id, idx, { due: shiftDate(localDateKey(), Math.max(interval, quality === 0 ? 0 : 1)), interval });

  bumpStat('cardsReviewed', 1);
  reviewedThisSession++;

  const item = queue.shift();
  if (quality === 0) queue.push(item); // vuelve al final de la cola
  flipped = false;
  render();
}

function render() {
  const dueCount = queue.length;
  const currentItem = queue[0];

  view.querySelector('.fc-body').innerHTML = `
    <div class="card" style="margin-bottom:18px">
      <div class="field" style="margin-bottom:10px">
        <label class="field-label" for="fc-deck">Mazo</label>
        <select class="select" id="fc-deck">
          ${DECKS.map((d) => `<option value="${d.id}" ${d.id === deck.id ? 'selected' : ''}>${d.name} (${d.cards.length} tarjetas)</option>`).join('')}
        </select>
      </div>
      <p class="view-sub" style="margin:0">${deck.desc}</p>
      <div style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap">
        <span class="chip">${icon('cards', 13)} ${dueCount} pendientes hoy</span>
        <span class="chip chip-muted">${reviewedThisSession} repasadas en esta sesión</span>
      </div>
    </div>

    ${
      currentItem
        ? `
      <div class="fc-stage">
        <div class="fc-card ${flipped ? 'flipped' : ''}" id="fc-card" role="button" tabindex="0" aria-label="Dar vuelta la tarjeta">
          <div class="fc-face front">
            <span class="chip chip-muted">Inglés</span>
            <span class="fc-word">${currentItem.card.front}</span>
            <span class="fc-tip">Click para ver la respuesta</span>
          </div>
          <div class="fc-face back">
            <span class="chip">Significado</span>
            <span class="fc-word">${currentItem.card.back}</span>
            <span class="fc-example">“${currentItem.card.example}”</span>
          </div>
        </div>
        <div class="fc-actions" ${flipped ? '' : 'style="visibility:hidden"'}>
          <button class="btn btn-danger" data-grade="0">Otra vez</button>
          <button class="btn" data-grade="1">Bien</button>
          <button class="btn btn-primary" data-grade="2">Fácil</button>
        </div>
      </div>`
        : `
      <div class="empty">
        No quedan tarjetas pendientes en este mazo por hoy.<br />
        Volvé mañana o elegí otro mazo — la repetición espaciada hace su trabajo.
        <div style="margin-top:16px"><button class="btn" id="fc-restart">${icon('refresh', 15)} Repasar todo de nuevo</button></div>
      </div>`
    }`;

  view.querySelector('#fc-deck').onchange = (e) => {
    deck = DECKS.find((d) => d.id === e.target.value);
    buildQueue();
    render();
  };

  const cardEl = view.querySelector('#fc-card');
  if (cardEl) {
    const flip = () => {
      flipped = !flipped;
      cardEl.classList.toggle('flipped', flipped);
      view.querySelector('.fc-actions').style.visibility = flipped ? 'visible' : 'hidden';
    };
    cardEl.addEventListener('click', flip);
    cardEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });
    view.querySelectorAll('[data-grade]').forEach((b) => {
      b.onclick = () => grade(queue[0].idx, Number(b.dataset.grade));
    });
  }

  const restart = view.querySelector('#fc-restart');
  if (restart) {
    restart.onclick = () => {
      const srs = getSrs();
      deck.cards.forEach((_, idx) => delete srs[`${deck.id}:${idx}`]);
      storage.set('srs', srs);
      buildQueue();
      render();
      toast('Mazo reiniciado');
    };
  }
}

export function initFlashcards() {
  view = createView('flashcards', 'Flashcards', 'Sistema de repetición espaciada para memorización activa de vocabulario Band 7+.');
  const body = document.createElement('div');
  body.className = 'fc-body';
  view.appendChild(body);
  buildQueue();
  render();
}
