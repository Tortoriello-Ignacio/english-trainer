// flashvoice.js — escuchar una frase y transcribirla; corrección palabra por palabra.
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { bumpStat } from './progress.js';
import { speak, stopSpeaking } from './listening.js';
import { FLASHVOICE_SENTENCES } from '../data/listeningData.js';

let view = null;
let order = [];
let pos = 0;
let checked = false;

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

function shuffle(arr) {
  const a = [...arr.keys()];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalise(text) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function compare(target, attempt) {
  const t = normalise(target);
  const a = normalise(attempt);
  const aSet = new Map();
  a.forEach((w) => aSet.set(w, (aSet.get(w) || 0) + 1));
  let hits = 0;
  const marks = t.map((w) => {
    const available = aSet.get(w) || 0;
    if (available > 0) {
      aSet.set(w, available - 1);
      hits++;
      return { w, ok: true };
    }
    return { w, ok: false };
  });
  return { marks, accuracy: t.length ? Math.round((hits / t.length) * 100) : 0 };
}

function currentSentence() {
  return FLASHVOICE_SENTENCES[order[pos % order.length]];
}

function render() {
  view.querySelector('.fv-body').innerHTML = `
    ${!canSpeak ? '<div class="card" style="margin-bottom:18px;border-color:rgba(251,113,133,0.4)"><p style="margin:0;color:var(--muted)">Tu navegador no soporta síntesis de voz, necesaria para Flashvoice.</p></div>' : ''}

    <div class="card" style="max-width:640px;margin:0 auto">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px">
        <h2 style="margin:0">Ronda ${pos + 1}</h2>
        <span class="chip chip-muted">${FLASHVOICE_SENTENCES.length} frases en el pool</span>
      </div>
      <p class="view-sub">Escuchá la frase y escribila exactamente como la oís. Podés repetir el audio las veces que necesites.</p>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <button class="btn btn-primary" id="fv-play" ${!canSpeak ? 'disabled' : ''}>${icon('volume', 15)} Escuchar frase</button>
        <button class="btn" id="fv-slow" ${!canSpeak ? 'disabled' : ''}>${icon('volume', 15)} Escuchar lento</button>
      </div>

      <div class="field">
        <label class="field-label" for="fv-input">Tu transcripción</label>
        <textarea class="textarea" id="fv-input" rows="3" style="min-height:90px" placeholder="Type what you hear..." ${checked ? 'disabled' : ''}></textarea>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" id="fv-check" ${checked ? 'disabled' : ''}>${icon('check', 15)} Corregir</button>
        <button class="btn" id="fv-next">${icon('arrowRight', 15)} Siguiente frase</button>
      </div>

      <div id="fv-result" style="margin-top:18px"></div>
    </div>`;

  view.querySelector('#fv-play').onclick = () => speak(currentSentence(), 1);
  view.querySelector('#fv-slow').onclick = () => speak(currentSentence(), 0.72);

  view.querySelector('#fv-check').onclick = () => {
    const attempt = view.querySelector('#fv-input').value;
    if (!attempt.trim()) {
      toast('Escribí tu transcripción primero');
      return;
    }
    checked = true;
    const { marks, accuracy } = compare(currentSentence(), attempt);
    bumpStat('voiceRounds', 1);
    view.querySelector('#fv-input').disabled = true;
    view.querySelector('#fv-check').disabled = true;
    view.querySelector('#fv-result').innerHTML = `
      <hr class="divider" />
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px">
        <span class="chip ${accuracy >= 80 ? 'chip-success' : accuracy >= 50 ? '' : 'chip-danger'}">Precisión: ${accuracy}%</span>
      </div>
      <p class="fv-diff">${marks.map((m) => `<span class="${m.ok ? 'ok' : 'miss'}">${m.w}</span>`).join(' ')}</p>
      <p class="view-sub" style="font-size:0.82rem">Las palabras subrayadas no aparecieron en tu transcripción.</p>`;
  };

  view.querySelector('#fv-next').onclick = () => {
    stopSpeaking();
    pos++;
    checked = false;
    render();
  };
}

export function initFlashvoice() {
  view = createView('flashvoice', 'Flashvoice', 'Entrenamiento de comprensión auditiva y transcripción en tiempo real.');
  const body = document.createElement('div');
  body.className = 'fv-body';
  view.appendChild(body);
  order = shuffle(FLASHVOICE_SENTENCES);
  render();
}
