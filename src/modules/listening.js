// listening.js — práctica auditiva con speechSynthesis, preguntas y transcripción.
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { bumpStat } from './progress.js';
import { LISTENING_EXERCISES } from '../data/listeningData.js';

let view = null;
let current = LISTENING_EXERCISES[0];
let answers = {};
let checked = false;
let speaking = false;

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function speak(text, rate = 1, onEnd = null) {
  if (!canSpeak) return null;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-GB';
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const enVoice = voices.find((v) => v.lang.startsWith('en-GB')) || voices.find((v) => v.lang.startsWith('en'));
  if (enVoice) utter.voice = enVoice;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
  return utter;
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
}

function render() {
  const letters = ['A', 'B', 'C', 'D'];
  view.querySelector('.listening-body').innerHTML = `
    ${!canSpeak ? '<div class="card" style="margin-bottom:18px;border-color:rgba(251,113,133,0.4)"><p style="margin:0;color:var(--muted)">Tu navegador no soporta síntesis de voz. Podés leer la transcripción y responder igual.</p></div>' : ''}

    <div class="card" style="margin-bottom:18px">
      <div class="field">
        <label class="field-label" for="ls-select">Ejercicio</label>
        <select class="select" id="ls-select">
          ${LISTENING_EXERCISES.map((e) => `<option value="${e.id}" ${e.id === current.id ? 'selected' : ''}>${e.title}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-primary" id="ls-play" ${!canSpeak ? 'disabled' : ''}>${icon(speaking ? 'stop' : 'play', 15)} ${speaking ? 'Detener' : 'Reproducir audio'}</button>
        <div class="field" style="margin:0;width:170px">
          <select class="select" id="ls-rate">
            <option value="0.85">Velocidad lenta</option>
            <option value="1" selected>Velocidad normal</option>
            <option value="1.15">Velocidad rápida</option>
          </select>
        </div>
        <span class="chip chip-muted">${current.level}</span>
      </div>
    </div>

    <div class="card">
      <h2>Preguntas</h2>
      ${current.questions
        .map(
          (q, qi) => `
        <div style="margin-bottom:22px">
          <p style="font-weight:600;margin-bottom:10px">${qi + 1}. ${q.q}</p>
          ${q.options
            .map((opt, oi) => {
              let cls = '';
              if (checked) {
                if (oi === q.answer) cls = 'correct';
                else if (answers[qi] === oi) cls = 'wrong';
              } else if (answers[qi] === oi) cls = 'selected';
              return `<button class="q-option ${cls}" data-q="${qi}" data-o="${oi}" ${checked ? 'disabled' : ''}>
                <span class="q-letter">${letters[oi]}</span><span>${opt}</span>
              </button>`;
            })
            .join('')}
        </div>`
        )
        .join('')}
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" id="ls-check" ${checked ? 'disabled' : ''}>${icon('check', 15)} Corregir respuestas</button>
        <button class="btn" id="ls-transcript">${icon('eye', 15)} Ver transcripción</button>
        <button class="btn btn-ghost" id="ls-reset">${icon('refresh', 15)} Reintentar</button>
      </div>
      <div id="ls-result" style="margin-top:16px"></div>
      <div id="ls-transcript-box" hidden>
        <hr class="divider" />
        <h3>Transcripción</h3>
        <p style="color:var(--muted);line-height:1.75">${current.text}</p>
      </div>
    </div>`;

  view.querySelector('#ls-select').onchange = (e) => {
    stopSpeaking();
    speaking = false;
    current = LISTENING_EXERCISES.find((x) => x.id === e.target.value);
    answers = {};
    checked = false;
    render();
  };

  view.querySelector('#ls-play').onclick = () => {
    if (speaking) {
      stopSpeaking();
      speaking = false;
      render();
      return;
    }
    const rate = parseFloat(view.querySelector('#ls-rate').value);
    speaking = true;
    speak(current.text, rate, () => {
      speaking = false;
      const btn = view.querySelector('#ls-play');
      if (btn) btn.innerHTML = `${icon('play', 15)} Reproducir audio`;
    });
    render();
  };

  view.querySelectorAll('.q-option').forEach((b) => {
    b.onclick = () => {
      if (checked) return;
      answers[Number(b.dataset.q)] = Number(b.dataset.o);
      render();
    };
  });

  view.querySelector('#ls-check').onclick = () => {
    if (Object.keys(answers).length < current.questions.length) {
      toast('Respondé todas las preguntas antes de corregir');
      return;
    }
    checked = true;
    const correct = current.questions.filter((q, i) => answers[i] === q.answer).length;
    bumpStat('listeningsDone', 1);
    render();
    view.querySelector('#ls-result').innerHTML = `
      <span class="chip ${correct === current.questions.length ? 'chip-success' : ''}">
        ${icon('check', 13)} ${correct} de ${current.questions.length} correctas
      </span>`;
  };

  view.querySelector('#ls-transcript').onclick = () => {
    const box = view.querySelector('#ls-transcript-box');
    box.hidden = !box.hidden;
  };

  view.querySelector('#ls-reset').onclick = () => {
    answers = {};
    checked = false;
    render();
  };
}

export function initListening() {
  view = createView('listening', 'Listening IELTS', 'Práctica auditiva avanzada con audio sintetizado, preguntas y transcripción.');
  const body = document.createElement('div');
  body.className = 'listening-body';
  view.appendChild(body);
  render();

  // Voces pueden cargar async.
  if (canSpeak) window.speechSynthesis.onvoiceschanged = () => {};
}
