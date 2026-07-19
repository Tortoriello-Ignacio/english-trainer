// practice.js — práctica rápida: 5 preguntas aleatorias con feedback inmediato.
import { icon } from './icons.js';
import { createView } from './views.js';
import { bumpStat } from './progress.js';
import { EXAMS } from '../data/examData.js';

let view = null;
let session = null; // { questions, index, correct, done }

function randomQuestions(n = 5) {
  const pool = EXAMS.flatMap((e) => e.questions);
  const picked = [];
  const used = new Set();
  while (picked.length < Math.min(n, pool.length)) {
    const i = Math.floor(Math.random() * pool.length);
    if (!used.has(i)) {
      used.add(i);
      picked.push(pool[i]);
    }
  }
  return picked;
}

function start() {
  session = { questions: randomQuestions(5), index: 0, correct: 0, answered: false };
  render();
}

function render() {
  const letters = ['A', 'B', 'C', 'D'];

  if (!session) {
    view.querySelector('.pr-body').innerHTML = `
      <div class="card" style="max-width:560px;margin:0 auto;text-align:center">
        <span class="stat-icon" style="color:var(--accent)">${icon('zap', 30)}</span>
        <h2>Ronda rápida de 5 preguntas</h2>
        <p class="view-sub" style="margin:0 auto 18px">Gramática, vocabulario y use of English mezclados, con corrección inmediata. Ideal para calentar antes de una sesión larga.</p>
        <button class="btn btn-primary" id="pr-start">${icon('play', 15)} Empezar ronda</button>
      </div>`;
    view.querySelector('#pr-start').onclick = start;
    return;
  }

  if (session.index >= session.questions.length) {
    const pct = Math.round((session.correct / session.questions.length) * 100);
    view.querySelector('.pr-body').innerHTML = `
      <div class="card" style="max-width:560px;margin:0 auto;text-align:center">
        <div class="score-ring" style="--pct:${pct}"><b>${session.correct}/${session.questions.length}</b><span>correctas</span></div>
        <h2>${pct >= 80 ? 'Ronda impecable' : pct >= 60 ? 'Sólido — repetí para fijar' : 'Buen intento — otra ronda'}</h2>
        <button class="btn btn-primary" id="pr-again">${icon('refresh', 15)} Otra ronda</button>
      </div>`;
    view.querySelector('#pr-again').onclick = start;
    return;
  }

  const q = session.questions[session.index];
  view.querySelector('.pr-body').innerHTML = `
    <div class="card" style="max-width:640px;margin:0 auto">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px">
        <span class="chip chip-muted">Pregunta ${session.index + 1} de ${session.questions.length}</span>
        <span class="chip">${session.correct} correctas</span>
      </div>
      <p style="font-weight:600;font-size:1rem;margin-bottom:16px">${q.q}</p>
      ${q.options
        .map(
          (opt, oi) => `
        <button class="q-option" data-o="${oi}">
          <span class="q-letter">${letters[oi]}</span><span>${opt}</span>
        </button>`
        )
        .join('')}
      <div id="pr-why" style="margin-top:8px"></div>
    </div>`;

  view.querySelectorAll('.q-option').forEach((b) => {
    b.onclick = () => {
      if (session.answered) return;
      session.answered = true;
      const chosen = Number(b.dataset.o);
      const isOk = chosen === q.answer;
      if (isOk) {
        session.correct++;
        bumpStat('practiceCorrect', 1);
      }
      view.querySelectorAll('.q-option').forEach((x, xi) => {
        x.disabled = true;
        if (xi === q.answer) x.classList.add('correct');
        else if (xi === chosen) x.classList.add('wrong');
      });
      view.querySelector('#pr-why').innerHTML = `
        <p class="view-sub" style="font-size:0.86rem;margin:10px 0 14px">${q.why}</p>
        <button class="btn btn-primary" id="pr-next">Siguiente ${icon('arrowRight', 15)}</button>`;
      view.querySelector('#pr-next').onclick = () => {
        session.index++;
        session.answered = false;
        render();
      };
    };
  });
}

export function initPractice() {
  view = createView('practice', 'Práctica rápida', 'Rondas cortas con feedback inmediato para mantener el ritmo diario.');
  const body = document.createElement('div');
  body.className = 'pr-body';
  view.appendChild(body);
  render();
}
