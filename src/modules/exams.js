// exams.js — exámenes cronometrados con score, revisión y historial.
import { storage } from './storage.js';
import { icon } from './icons.js';
import { createView } from './views.js';
import { bumpStat, setStatMax } from './progress.js';
import { EXAMS } from '../data/examData.js';

let view = null;
let running = null; // { exam, answers, index, remaining, timerId }

function getHistory() {
  return storage.get('examHistory', []);
}

function renderPicker() {
  clearTimer();
  const history = getHistory();
  view.querySelector('.exam-body').innerHTML = `
    <div class="grid grid-3">
      ${EXAMS.map(
        (e) => `
        <div class="card">
          <span class="chip chip-muted" style="margin-bottom:10px">${icon('clock', 13)} ${e.minutes} min · ${e.questions.length} preguntas</span>
          <h2>${e.name}</h2>
          <p class="view-sub" style="font-size:0.87rem">${e.desc}</p>
          <button class="btn btn-primary" data-start="${e.id}" style="margin-top:6px">${icon('play', 15)} Comenzar</button>
        </div>`
      ).join('')}
    </div>

    <div class="card" style="margin-top:18px">
      <h2>Historial de intentos</h2>
      ${
        history.length
          ? history
              .slice(0, 8)
              .map(
                (h) => `
            <div class="item-row">
              <div class="item-main">
                <div class="item-title">${h.name}</div>
                <div class="item-sub">${h.date} · ${h.correct}/${h.total} correctas</div>
              </div>
              <span class="chip ${h.score >= 80 ? 'chip-success' : h.score >= 50 ? '' : 'chip-danger'}">${h.score}%</span>
            </div>`
              )
              .join('')
          : '<div class="empty">Todavía no rendiste ningún examen.</div>'
      }
    </div>`;

  view.querySelectorAll('[data-start]').forEach((b) => {
    b.onclick = () => startExam(EXAMS.find((e) => e.id === b.dataset.start));
  });
}

function clearTimer() {
  if (running?.timerId) clearInterval(running.timerId);
}

function startExam(exam) {
  clearTimer();
  running = {
    exam,
    answers: Array(exam.questions.length).fill(null),
    index: 0,
    remaining: exam.minutes * 60,
    timerId: setInterval(() => {
      running.remaining--;
      const el = view.querySelector('#exam-clock');
      if (el) el.textContent = fmtClock(running.remaining);
      if (running.remaining <= 0) finishExam();
    }, 1000),
  };
  renderQuestion();
}

function fmtClock(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderQuestion() {
  const { exam, index, answers } = running;
  const q = exam.questions[index];
  const letters = ['A', 'B', 'C', 'D'];
  view.querySelector('.exam-body').innerHTML = `
    <div class="card" style="max-width:720px;margin:0 auto">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:6px">
        <span class="chip chip-muted">${exam.name}</span>
        <span class="chip">${icon('clock', 13)} <span id="exam-clock">${fmtClock(running.remaining)}</span></span>
      </div>
      <div class="bar" style="margin-bottom:20px"><div class="bar-fill" style="width:${((index + 1) / exam.questions.length) * 100}%"></div></div>
      <p style="font-weight:600;font-size:1.02rem;margin-bottom:16px">${index + 1}. ${q.q}</p>
      ${q.options
        .map(
          (opt, oi) => `
        <button class="q-option ${answers[index] === oi ? 'selected' : ''}" data-o="${oi}">
          <span class="q-letter">${letters[oi]}</span><span>${opt}</span>
        </button>`
        )
        .join('')}
      <div style="display:flex;gap:10px;justify-content:space-between;margin-top:18px;flex-wrap:wrap">
        <button class="btn btn-ghost" id="exam-quit">Abandonar</button>
        <div style="display:flex;gap:10px">
          <button class="btn" id="exam-prev" ${index === 0 ? 'disabled' : ''}>${icon('arrowLeft', 15)} Anterior</button>
          <button class="btn btn-primary" id="exam-next">
            ${index === exam.questions.length - 1 ? `Finalizar ${icon('check', 15)}` : `Siguiente ${icon('arrowRight', 15)}`}
          </button>
        </div>
      </div>
    </div>`;

  view.querySelectorAll('.q-option').forEach((b) => {
    b.onclick = () => {
      running.answers[index] = Number(b.dataset.o);
      view.querySelectorAll('.q-option').forEach((x) => x.classList.remove('selected'));
      b.classList.add('selected');
    };
  });
  view.querySelector('#exam-prev').onclick = () => {
    running.index--;
    renderQuestion();
  };
  view.querySelector('#exam-next').onclick = () => {
    if (running.index === exam.questions.length - 1) finishExam();
    else {
      running.index++;
      renderQuestion();
    }
  };
  view.querySelector('#exam-quit').onclick = () => {
    clearTimer();
    running = null;
    renderPicker();
  };
}

function finishExam() {
  clearTimer();
  const { exam, answers } = running;
  const correct = exam.questions.filter((q, i) => answers[i] === q.answer).length;
  const score = Math.round((correct / exam.questions.length) * 100);

  const history = getHistory();
  history.unshift({
    name: exam.name,
    score,
    correct,
    total: exam.questions.length,
    date: new Date().toISOString().slice(0, 10),
  });
  storage.set('examHistory', history.slice(0, 30));
  bumpStat('examsTaken', 1);
  setStatMax('bestScore', score);

  const letters = ['A', 'B', 'C', 'D'];
  view.querySelector('.exam-body').innerHTML = `
    <div class="card" style="max-width:720px;margin:0 auto;text-align:center">
      <div class="score-ring" style="--pct:${score}">
        <b>${score}%</b><span>${correct}/${exam.questions.length} correctas</span>
      </div>
      <h2>${score >= 80 ? 'Excelente — nivel Band 7+' : score >= 60 ? 'Buen trabajo — seguí consolidando' : 'A repasar — la constancia gana'}</h2>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:14px 0 8px">
        <button class="btn btn-primary" id="exam-again">${icon('refresh', 15)} Reintentar</button>
        <button class="btn" id="exam-back">Volver a exámenes</button>
      </div>
    </div>

    <div class="card" style="max-width:720px;margin:18px auto 0">
      <h2>Revisión</h2>
      ${exam.questions
        .map((q, i) => {
          const user = answers[i];
          const isOk = user === q.answer;
          return `
          <div style="margin-bottom:18px">
            <p style="font-weight:600;margin-bottom:6px">${i + 1}. ${q.q}</p>
            <p style="margin-bottom:6px">
              <span class="chip ${isOk ? 'chip-success' : 'chip-danger'}">${isOk ? icon('check', 13) : icon('x', 13)} Tu respuesta: ${user != null ? letters[user] + '. ' + q.options[user] : 'sin responder'}</span>
              ${!isOk ? `<span class="chip chip-success" style="margin-left:6px">Correcta: ${letters[q.answer]}. ${q.options[q.answer]}</span>` : ''}
            </p>
            <p class="view-sub" style="font-size:0.84rem;margin:0">${q.why}</p>
          </div>`;
        })
        .join('')}
    </div>`;

  view.querySelector('#exam-again').onclick = () => startExam(exam);
  view.querySelector('#exam-back').onclick = renderPicker;
  running = null;
}

export function initExams() {
  view = createView('exam', 'Exámenes', 'Simulacros cronometrados con score, revisión detallada e historial de intentos.');
  const body = document.createElement('div');
  body.className = 'exam-body';
  view.appendChild(body);
  renderPicker();
}
