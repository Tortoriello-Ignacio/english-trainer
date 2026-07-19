// reference.js — secciones de consulta: Tiempos verbales, Phrasal verbs y Modales.
import { icon } from './icons.js';
import { createView } from './views.js';
import { TENSES } from '../data/tensesData.js';
import { PHRASALS } from '../data/phrasalData.js';
import { MODALS } from '../data/modalsData.js';

function bindAccordions(root) {
  root.addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (!head) return;
    head.closest('.acc').classList.toggle('open');
  });
}

// ---------- Tiempos verbales ----------
export function initTenses() {
  const view = createView('tenses', 'Tiempos verbales', 'Los 12 tiempos del inglés con estructura, usos y ejemplos de registro académico.');
  const body = document.createElement('div');
  body.innerHTML = TENSES.map(
    (t) => `
    <div class="acc">
      <button class="acc-head">
        ${icon('clock', 17)}
        <span class="acc-head-text">${t.name} <span class="chip chip-muted" style="margin-left:8px;font-size:0.7rem">${t.structure}</span></span>
        ${icon('chevron', 16, 'acc-chev')}
      </button>
      <div class="acc-body"><div class="acc-body-inner"><div class="acc-content">
        <p><b>Uso:</b> ${t.use}</p>
        <p><b>Ejemplos:</b></p>
        <p style="padding-left:14px;border-left:2px solid rgba(var(--accent-rgb),0.4)">
          ${t.examples.map((e) => `<i>${e}</i>`).join('<br/>')}
        </p>
        <p style="margin:0"><b>Señales típicas:</b> ${t.signals}</p>
      </div></div></div>
    </div>`
  ).join('');
  view.appendChild(body);
  bindAccordions(body);
}

// ---------- Phrasal verbs ----------
export function initPhrasal() {
  const view = createView('phrasal', 'Phrasal verbs', 'Expresiones idiomáticas y combinaciones de uso académico, laboral y cotidiano.');
  const body = document.createElement('div');
  view.appendChild(body);

  const cats = ['Todos', ...new Set(PHRASALS.map((p) => p.cat))];
  let activeCat = 'Todos';
  let query = '';

  function render() {
    const q = query.toLowerCase();
    const filtered = PHRASALS.filter(
      (p) =>
        (activeCat === 'Todos' || p.cat === activeCat) &&
        (!q || p.verb.includes(q) || p.meaning.toLowerCase().includes(q))
    );
    body.innerHTML = `
      <div class="card" style="margin-bottom:18px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          ${cats
            .map(
              (c) => `<button class="btn ${c === activeCat ? 'btn-primary' : ''}" data-cat="${c}" style="padding:7px 14px;font-size:0.83rem">${c}</button>`
            )
            .join('')}
        </div>
        <input class="input" id="ph-search" placeholder="Buscar phrasal verb o significado..." value="${query.replace(/"/g, '&quot;')}" />
      </div>
      <div class="grid grid-2">
        ${filtered
          .map(
            (p) => `
          <div class="card" style="padding:18px 20px">
            <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
              <b style="font-size:1.02rem;color:var(--accent)">${p.verb}</b>
              <span class="chip chip-muted" style="font-size:0.68rem">${p.cat}</span>
            </div>
            <p style="margin:6px 0 8px;color:var(--text);font-size:0.9rem">${p.meaning}</p>
            <p style="margin:0;color:var(--muted);font-size:0.85rem;font-style:italic">“${p.example}”</p>
          </div>`
          )
          .join('')}
      </div>
      ${!filtered.length ? '<div class="empty">Sin resultados.</div>' : ''}`;

    body.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        activeCat = b.dataset.cat;
        render();
      };
    });
    const search = body.querySelector('#ph-search');
    search.addEventListener('input', () => {
      query = search.value;
      const pos = search.selectionStart;
      render();
      const s2 = body.querySelector('#ph-search');
      s2.focus();
      s2.setSelectionRange(pos, pos);
    });
  }
  render();
}

// ---------- Modales ----------
export function initModalVerbs() {
  const view = createView('modals', 'Verbos modales', 'Guía de auxiliares: obligación, probabilidad, consejo y matices de registro formal.');
  const body = document.createElement('div');
  body.innerHTML = MODALS.map(
    (m) => `
    <div class="acc">
      <button class="acc-head">
        ${icon('sliders', 17)}
        <span class="acc-head-text">${m.modal}</span>
        ${icon('chevron', 16, 'acc-chev')}
      </button>
      <div class="acc-body"><div class="acc-body-inner"><div class="acc-content">
        ${m.uses
          .map(
            (u) => `
          <p style="margin-bottom:10px"><b>${u.fn}</b><br/>
          <i style="padding-left:14px;display:inline-block;border-left:2px solid rgba(var(--accent-rgb),0.4);margin-top:4px">${u.ex}</i></p>`
          )
          .join('')}
        <p style="margin:6px 0 0;padding:10px 14px;background:rgba(var(--accent-rgb),0.07);border-radius:10px"><b>Matiz:</b> ${m.nuance}</p>
      </div></div></div>
    </div>`
  ).join('');
  view.appendChild(body);
  bindAccordions(body);
}
