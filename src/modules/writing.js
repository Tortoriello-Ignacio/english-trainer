// writing.js — Writing IELTS con IA Coach simulado (análisis heurístico local).
import { storage } from './storage.js';
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { bumpStat } from './progress.js';
import { WRITING_PROMPTS, LINKING_WORDS, ACADEMIC_WORDS } from '../data/writingPrompts.js';

let view = null;
let currentTask = 'task2';
let currentPrompt = WRITING_PROMPTS.task2[0];

function countWords(text) {
  return (text.trim().match(/\S+/g) || []).length;
}

function analyse(text, prompt) {
  const words = text.trim().match(/[a-záéíóúñ'’-]+/gi) || [];
  const wordCount = countWords(text);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 2);
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const lower = ` ${text.toLowerCase()} `;

  const linkersFound = [...new Set(LINKING_WORDS.filter((l) => lower.includes(` ${l} `) || lower.includes(` ${l},`)))];
  const academicFound = [...new Set(ACADEMIC_WORDS.filter((w) => lower.includes(w)))];
  const unique = new Set(words.map((w) => w.toLowerCase()));
  const diversity = words.length ? unique.size / words.length : 0;
  const avgSentence = sentences.length ? wordCount / sentences.length : 0;

  const items = [];
  const ok = (html) => items.push({ ok: true, html });
  const warn = (html) => items.push({ ok: false, html });

  if (wordCount >= prompt.minWords) ok(`<b>Extensión adecuada:</b> ${wordCount} palabras (mínimo ${prompt.minWords}). No hay penalización por under-length.`);
  else warn(`<b>Extensión insuficiente:</b> ${wordCount}/${prompt.minWords} palabras. En IELTS, no llegar al mínimo penaliza Task Achievement.`);

  if (paragraphs.length >= 4) ok(`<b>Estructura clara:</b> ${paragraphs.length} párrafos. Formato compatible con intro – desarrollo – conclusión.`);
  else warn(`<b>Estructura débil:</b> solo ${paragraphs.length} párrafo(s). Apuntá a 4–5: introducción, 2–3 de desarrollo y conclusión.`);

  if (linkersFound.length >= 6) ok(`<b>Cohesión sólida:</b> ${linkersFound.length} conectores distintos (${linkersFound.slice(0, 5).join(', ')}…). Rango propio de Band 7+.`);
  else if (linkersFound.length >= 3) warn(`<b>Cohesión mejorable:</b> ${linkersFound.length} conectores (${linkersFound.join(', ')}). Sumá contraste y consecuencia: however, whereas, consequently.`);
  else warn(`<b>Cohesión limitada:</b> casi no hay conectores. Band 6 exige "a range of cohesive devices" usados con precisión.`);

  if (academicFound.length >= 8) ok(`<b>Lexical Resource destacado:</b> ${academicFound.length} términos académicos (${academicFound.slice(0, 5).join(', ')}…).`);
  else if (academicFound.length >= 4) warn(`<b>Léxico correcto pero ampliable:</b> ${academicFound.length} términos académicos. Incorporá verbos como mitigate, allocate, outweigh.`);
  else warn(`<b>Léxico simple:</b> se detecta poco vocabulario académico. Revisá tu banco de Vocabulario y las flashcards de collocations.`);

  if (diversity >= 0.55) ok(`<b>Variedad léxica alta:</b> ${(diversity * 100).toFixed(0)}% de palabras únicas. Evitás repetición, clave para Band 7.`);
  else warn(`<b>Repetición detectable:</b> ${(diversity * 100).toFixed(0)}% de palabras únicas. Usá sinónimos y referencias (this trend, such measures).`);

  if (avgSentence >= 12 && avgSentence <= 25) ok(`<b>Ritmo sintáctico equilibrado:</b> ${avgSentence.toFixed(1)} palabras por oración en promedio, con espacio para subordinadas.`);
  else if (avgSentence > 25) warn(`<b>Oraciones muy largas:</b> ${avgSentence.toFixed(1)} palabras de promedio. Riesgo de errores de puntuación; dividí las ideas.`);
  else warn(`<b>Oraciones muy cortas:</b> ${avgSentence.toFixed(1)} palabras de promedio. Combiná cláusulas con although, which, provided that.`);

  // Estimación de banda (heurística orientativa, no oficial).
  let score = 5;
  if (wordCount >= prompt.minWords) score += 0.5;
  if (paragraphs.length >= 4) score += 0.5;
  score += Math.min(1, linkersFound.length / 6);
  score += Math.min(1, academicFound.length / 8);
  if (diversity >= 0.55) score += 0.5;
  if (avgSentence >= 12 && avgSentence <= 25) score += 0.5;
  const band = Math.min(8, Math.round(score * 2) / 2);

  return { items, band, wordCount };
}

function promptOptions() {
  return WRITING_PROMPTS[currentTask]
    .map((p) => `<option value="${p.id}" ${p.id === currentPrompt.id ? 'selected' : ''}>${p.title}</option>`)
    .join('');
}

function getEssays() {
  return storage.get('essays', []);
}

function render() {
  view.querySelector('.writing-body').innerHTML = `
    <div class="card" style="margin-bottom:18px">
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button class="btn ${currentTask === 'task1' ? 'btn-primary' : ''}" data-task="task1">Task 1 · Report</button>
        <button class="btn ${currentTask === 'task2' ? 'btn-primary' : ''}" data-task="task2">Task 2 · Essay</button>
      </div>
      <div class="field">
        <label class="field-label" for="wr-prompt">Consigna</label>
        <select class="select" id="wr-prompt">${promptOptions()}</select>
      </div>
      <p style="font-size:0.95rem;line-height:1.65"><b>${currentPrompt.title}</b> — ${currentPrompt.prompt}</p>
      <p class="view-sub" style="font-size:0.85rem">${currentPrompt.guidance}</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px">
        <span class="chip">${icon('clock', 13)} ${currentPrompt.time} min sugeridos</span>
        <span class="chip">${icon('pencil', 13)} mínimo ${currentPrompt.minWords} palabras</span>
      </div>
    </div>

    <div class="card">
      <label class="field-label" for="wr-text">Tu texto</label>
      <textarea class="textarea" id="wr-text" rows="12" style="min-height:260px" placeholder="Write your answer here in English..."></textarea>
      <div class="wordcount" id="wr-count">0 palabras</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        <button class="btn btn-primary" id="wr-analyse">${icon('zap', 15)} Analizar con IA Coach</button>
        <button class="btn" id="wr-save">${icon('note', 15)} Guardar borrador</button>
      </div>
      <div id="wr-feedback"></div>
    </div>

    <div class="card" style="margin-top:18px">
      <h2>Textos guardados</h2>
      <div id="wr-history"></div>
    </div>`;

  renderHistory();

  view.querySelectorAll('[data-task]').forEach((b) => {
    b.onclick = () => {
      currentTask = b.dataset.task;
      currentPrompt = WRITING_PROMPTS[currentTask][0];
      render();
    };
  });
  view.querySelector('#wr-prompt').onchange = (e) => {
    currentPrompt = WRITING_PROMPTS[currentTask].find((p) => p.id === e.target.value);
    render();
  };

  const textarea = view.querySelector('#wr-text');
  textarea.addEventListener('input', () => {
    view.querySelector('#wr-count').textContent = `${countWords(textarea.value)} palabras`;
  });

  view.querySelector('#wr-analyse').onclick = () => {
    const text = textarea.value;
    if (countWords(text) < 30) {
      toast('Escribí al menos 30 palabras para analizar');
      return;
    }
    const result = analyse(text, currentPrompt);
    bumpStat('wordsWritten', result.wordCount);
    view.querySelector('#wr-feedback').innerHTML = `
      <hr class="divider" />
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px;flex-wrap:wrap">
        <h3 style="margin:0">Análisis del IA Coach</h3>
        <span class="chip">Band estimada: ${result.band.toFixed(1)}</span>
      </div>
      ${result.items
        .map(
          (i) => `
        <div class="coach-item">
          <span class="${i.ok ? 'coach-ok' : 'coach-warn'}">${icon(i.ok ? 'check' : 'zap', 16)}</span>
          <span class="coach-text">${i.html}</span>
        </div>`
        )
        .join('')}
      <p class="view-sub" style="font-size:0.78rem;margin-top:12px">Estimación heurística local y orientativa; no reemplaza la corrección de un examinador.</p>`;
  };

  view.querySelector('#wr-save').onclick = () => {
    const text = textarea.value.trim();
    if (!text) {
      toast('No hay texto para guardar');
      return;
    }
    const essays = getEssays();
    essays.unshift({
      id: Date.now(),
      promptId: currentPrompt.id,
      title: currentPrompt.title,
      text,
      words: countWords(text),
      date: new Date().toISOString().slice(0, 10),
    });
    storage.set('essays', essays.slice(0, 50));
    toast('Borrador guardado');
    renderHistory();
  };
}

function renderHistory() {
  const box = view.querySelector('#wr-history');
  if (!box) return;
  const essays = getEssays();
  if (!essays.length) {
    box.innerHTML = '<div class="empty">Todavía no guardaste textos. Tus borradores aparecerán acá.</div>';
    return;
  }
  box.innerHTML = essays
    .map(
      (e) => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">${e.title}</div>
        <div class="item-sub">${e.date} · ${e.words} palabras · ${e.text.slice(0, 110)}${e.text.length > 110 ? '…' : ''}</div>
      </div>
      <div class="item-actions">
        <button class="btn-icon" data-load="${e.id}" title="Cargar en el editor">${icon('pencil', 15)}</button>
        <button class="btn-icon" data-del="${e.id}" title="Eliminar">${icon('trash', 15)}</button>
      </div>
    </div>`
    )
    .join('');

  box.querySelectorAll('[data-load]').forEach((b) => {
    b.onclick = () => {
      const essay = getEssays().find((e) => e.id === Number(b.dataset.load));
      if (essay) {
        const ta = view.querySelector('#wr-text');
        ta.value = essay.text;
        ta.dispatchEvent(new Event('input'));
        ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
  });
  box.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => {
      storage.set('essays', getEssays().filter((e) => e.id !== Number(b.dataset.del)));
      renderHistory();
      toast('Borrador eliminado');
    };
  });
}

export function initWriting() {
  view = createView('writing', 'Writing IELTS', 'Producción de textos estructurados con análisis inmediato del IA Coach.');
  const body = document.createElement('div');
  body.className = 'writing-body';
  view.appendChild(body);
  render();
}
