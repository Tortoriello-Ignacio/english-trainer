// vocabulary.js — banco personalizado de términos con búsqueda y estado "aprendida".
import { storage } from './storage.js';
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { VOCAB_SEED } from '../data/vocabularyData.js';

let view = null;
let query = '';

function getVocab() {
  const stored = storage.get('vocab', null);
  if (stored) return stored;
  const seeded = VOCAB_SEED.map((v, i) => ({ id: i + 1, ...v, learned: false }));
  storage.set('vocab', seeded);
  return seeded;
}

function render() {
  const vocab = getVocab();
  const q = query.toLowerCase();
  const filtered = q
    ? vocab.filter((v) => v.word.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q))
    : vocab;
  const learned = vocab.filter((v) => v.learned).length;

  view.querySelector('.vc-body').innerHTML = `
    <div class="card" style="margin-bottom:18px">
      <h2>Agregar término</h2>
      <div class="grid grid-2">
        <div class="field" style="margin:0">
          <label class="field-label" for="vc-word">Palabra o expresión</label>
          <input class="input" id="vc-word" placeholder="Ej: albeit" />
        </div>
        <div class="field" style="margin:0">
          <label class="field-label" for="vc-meaning">Significado</label>
          <input class="input" id="vc-meaning" placeholder="Ej: aunque, si bien" />
        </div>
      </div>
      <div class="field" style="margin-top:16px">
        <label class="field-label" for="vc-example">Ejemplo en contexto (opcional)</label>
        <input class="input" id="vc-example" placeholder="The plan succeeded, albeit at a considerable cost." />
      </div>
      <button class="btn btn-primary" id="vc-add">${icon('plus', 15)} Agregar al banco</button>
    </div>

    <div class="card">
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px">
        <h2 style="margin:0">Mi banco léxico</h2>
        <span class="chip">${learned}/${vocab.length} aprendidas</span>
        <div style="flex:1;min-width:200px">
          <input class="input" id="vc-search" placeholder="Buscar..." value="${query.replace(/"/g, '&quot;')}" />
        </div>
      </div>
      ${
        filtered.length
          ? filtered
              .map(
                (v) => `
            <div class="item-row" style="${v.learned ? 'opacity:0.6' : ''}">
              <div class="item-main">
                <div class="item-title">${v.word}</div>
                <div class="item-sub">${v.meaning}${v.example ? ` — <i>“${v.example}”</i>` : ''}</div>
              </div>
              <div class="item-actions">
                <button class="btn-icon" data-learn="${v.id}" title="${v.learned ? 'Marcar como pendiente' : 'Marcar como aprendida'}" style="${v.learned ? 'color:var(--success);border-color:rgba(52,211,153,0.4)' : ''}">${icon('check', 15)}</button>
                <button class="btn-icon" data-del="${v.id}" title="Eliminar">${icon('trash', 15)}</button>
              </div>
            </div>`
              )
              .join('')
          : '<div class="empty">Sin resultados para esa búsqueda.</div>'
      }
    </div>`;

  view.querySelector('#vc-add').onclick = () => {
    const word = view.querySelector('#vc-word').value.trim();
    const meaning = view.querySelector('#vc-meaning').value.trim();
    const example = view.querySelector('#vc-example').value.trim();
    if (!word || !meaning) {
      toast('Completá palabra y significado');
      return;
    }
    const vocab2 = getVocab();
    vocab2.unshift({ id: Date.now(), word, meaning, example, learned: false });
    storage.set('vocab', vocab2);
    toast('Término agregado');
    render();
  };

  const search = view.querySelector('#vc-search');
  search.addEventListener('input', () => {
    query = search.value;
    const pos = search.selectionStart;
    render();
    const s2 = view.querySelector('#vc-search');
    s2.focus();
    s2.setSelectionRange(pos, pos);
  });

  view.querySelectorAll('[data-learn]').forEach((b) => {
    b.onclick = () => {
      const vocab2 = getVocab();
      const item = vocab2.find((v) => v.id === Number(b.dataset.learn));
      if (item) item.learned = !item.learned;
      storage.set('vocab', vocab2);
      render();
    };
  });
  view.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => {
      storage.set('vocab', getVocab().filter((v) => v.id !== Number(b.dataset.del)));
      toast('Término eliminado');
      render();
    };
  });
}

export function initVocabulary() {
  view = createView('vocabulary', 'Vocabulario', 'Banco personalizado de términos para la expansión léxica hacia Band 7+.');
  const body = document.createElement('div');
  body.className = 'vc-body';
  view.appendChild(body);
  render();
}
