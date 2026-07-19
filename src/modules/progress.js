// progress.js — estadísticas, timer de estudio, rachas y logros.
import { storage, localDateKey } from './storage.js';
import { bus } from './bus.js';
import { icon } from './icons.js';
import { createView } from './views.js';
import { studySeed } from '../data/studySeed.js';

// ---------- datos de estudio ----------
export function getRealStudy() {
  return storage.get('study', {});
}

// Fusión: datos de ejemplo (window.data_estudio) + datos reales de localStorage.
export function getMergedStudy() {
  const seed = window.data_estudio || studySeed;
  const real = getRealStudy();
  const merged = { ...seed };
  for (const [date, min] of Object.entries(real)) {
    merged[date] = (merged[date] || 0) + min;
  }
  return merged;
}

export function addStudyMinutes(minutes, date = localDateKey()) {
  if (!minutes || minutes <= 0) return;
  const real = getRealStudy();
  real[date] = (real[date] || 0) + minutes;
  storage.set('study', real);
  bumpStat('sessions', 1);
  bus.emit('study:updated');
}

// ---------- stats ----------
export function getStats() {
  return storage.get('stats', {
    sessions: 0,
    wordsWritten: 0,
    cardsReviewed: 0,
    listeningsDone: 0,
    examsTaken: 0,
    bestScore: 0,
    practiceCorrect: 0,
    voiceRounds: 0,
  });
}

export function bumpStat(key, amount = 1) {
  const stats = getStats();
  stats[key] = (stats[key] || 0) + amount;
  storage.set('stats', stats);
  bus.emit('stats:updated');
}

export function setStatMax(key, value) {
  const stats = getStats();
  if ((stats[key] || 0) < value) {
    stats[key] = value;
    storage.set('stats', stats);
    bus.emit('stats:updated');
  }
}

// ---------- rachas ----------
export function computeStreaks(data = getMergedStudy()) {
  const days = Object.keys(data)
    .filter((d) => data[d] > 0)
    .sort();
  if (!days.length) return { current: 0, longest: 0 };

  const set = new Set(days);
  let longest = 0;
  for (const day of days) {
    const prev = shiftDate(day, -1);
    if (!set.has(prev)) {
      let len = 1;
      let cursor = day;
      while (set.has(shiftDate(cursor, 1))) {
        cursor = shiftDate(cursor, 1);
        len++;
      }
      longest = Math.max(longest, len);
    }
  }

  // Racha actual: termina hoy o ayer.
  const today = localDateKey();
  let anchor = set.has(today) ? today : shiftDate(today, -1);
  let current = 0;
  while (set.has(anchor)) {
    current++;
    anchor = shiftDate(anchor, -1);
  }
  return { current, longest };
}

export function shiftDate(dateKey, delta) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return localDateKey(dt);
}

export function totalMinutes(data = getMergedStudy()) {
  return Object.values(data).reduce((a, b) => a + b, 0);
}

// ---------- logros ----------
const ACHIEVEMENTS = [
  { id: 'first-session', name: 'Primer paso', icon: 'flame', desc: 'Registrá tu primera sesión de estudio.', test: (s, st) => totalMinutes() > 0 },
  { id: 'streak-3', name: 'Constancia inicial', icon: 'flame', desc: 'Mantené una racha de 3 días seguidos.', test: (s) => s.current >= 3 || s.longest >= 3 },
  { id: 'streak-7', name: 'Semana perfecta', icon: 'flame', desc: 'Mantené una racha de 7 días seguidos.', test: (s) => s.longest >= 7 },
  { id: 'streak-30', name: 'Hábito de acero', icon: 'trophy', desc: 'Alcanzá una racha de 30 días.', test: (s) => s.longest >= 30 },
  { id: 'hours-10', name: 'Diez horas', icon: 'clock', desc: 'Acumulá 10 horas de estudio total.', test: () => totalMinutes() >= 600 },
  { id: 'hours-50', name: 'Maratonista', icon: 'clock', desc: 'Acumulá 50 horas de estudio total.', test: () => totalMinutes() >= 3000 },
  { id: 'writer-1k', name: 'Pluma académica', icon: 'pencil', desc: 'Escribí 1.000 palabras en Writing.', test: (s, st) => st.wordsWritten >= 1000 },
  { id: 'cards-100', name: 'Memoria activa', icon: 'cards', desc: 'Repasá 100 flashcards.', test: (s, st) => st.cardsReviewed >= 100 },
  { id: 'listener-10', name: 'Oído entrenado', icon: 'volume', desc: 'Completá 10 ejercicios de listening.', test: (s, st) => st.listeningsDone >= 10 },
  { id: 'exam-80', name: 'Band 7 en la mira', icon: 'exam', desc: 'Lográ 80% o más en un examen.', test: (s, st) => st.bestScore >= 80 },
  { id: 'exam-perfect', name: 'Puntaje perfecto', icon: 'star', desc: 'Lográ 100% en un examen.', test: (s, st) => st.bestScore >= 100 },
  { id: 'voice-20', name: 'Transcriptor experto', icon: 'mic', desc: 'Completá 20 rondas de Flashvoice.', test: (s, st) => st.voiceRounds >= 20 },
];

export function getAchievements() {
  const streaks = computeStreaks();
  const stats = getStats();
  return ACHIEVEMENTS.map((a) => ({ ...a, unlocked: a.test(streaks, stats) }));
}

// ---------- timer ----------
const timer = { seconds: 0, running: false, interval: null };

function fmtTimer(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return (h ? `${h}:` : '') + `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderTimerDisplay(view) {
  const disp = view.querySelector('#timer-display');
  const state = view.querySelector('#timer-state');
  if (!disp) return;
  disp.textContent = fmtTimer(timer.seconds);
  state.textContent = timer.running
    ? 'Sesión en curso — los minutos se suman a tu calendario'
    : timer.seconds > 0
      ? 'En pausa'
      : 'Iniciá una sesión para registrar tu tiempo';
  view.querySelector('#timer-start').innerHTML = timer.running
    ? `${icon('pause', 16)} Pausar`
    : `${icon('play', 16)} ${timer.seconds > 0 ? 'Reanudar' : 'Iniciar'}`;
}

function stopTimerAndSave(view) {
  if (timer.interval) clearInterval(timer.interval);
  timer.interval = null;
  timer.running = false;
  const minutes = Math.max(1, Math.round(timer.seconds / 60));
  if (timer.seconds >= 30) addStudyMinutes(minutes);
  timer.seconds = 0;
  renderTimerDisplay(view);
}

// ---------- vistas ----------
let progressView = null;
let achievementsView = null;

function hoursLabel(min) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

function last7Days() {
  const merged = getMergedStudy();
  const out = [];
  const names = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = 6; i >= 0; i--) {
    const key = shiftDate(localDateKey(), -i);
    const [y, m, d] = key.split('-').map(Number);
    out.push({ label: names[new Date(y, m - 1, d).getDay()], min: merged[key] || 0 });
  }
  return out;
}

function skillBars(stats) {
  const skills = [
    { name: 'Writing', value: stats.wordsWritten, target: 5000, unit: 'palabras' },
    { name: 'Listening', value: stats.listeningsDone, target: 20, unit: 'ejercicios' },
    { name: 'Flashcards', value: stats.cardsReviewed, target: 300, unit: 'repasos' },
    { name: 'Exámenes', value: stats.examsTaken, target: 15, unit: 'intentos' },
    { name: 'Flashvoice', value: stats.voiceRounds, target: 50, unit: 'rondas' },
  ];
  return skills
    .map((s) => {
      const pct = Math.min(100, Math.round((s.value / s.target) * 100));
      return `
      <div class="skill-row">
        <div class="skill-row-head">
          <span class="skill-name">${s.name}</span>
          <span class="skill-val">${s.value} / ${s.target} ${s.unit}</span>
        </div>
        <div class="bar"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join('');
}

function renderProgress() {
  if (!progressView) return;
  const merged = getMergedStudy();
  const streaks = computeStreaks(merged);
  const stats = getStats();
  const total = totalMinutes(merged);
  const week = last7Days();
  const maxWeek = Math.max(...week.map((d) => d.min), 1);
  const unlockedCount = getAchievements().filter((a) => a.unlocked).length;

  progressView.querySelector('.progress-body').innerHTML = `
    <div class="grid grid-4" id="anchor-time">
      <div class="stat-tile">
        <span class="stat-icon">${icon('clock', 20)}</span>
        <span class="stat-value">${hoursLabel(total)}</span>
        <span class="stat-label">Tiempo total de estudio</span>
      </div>
      <div class="stat-tile" id="anchor-streak">
        <span class="stat-icon">${icon('flame', 20)}</span>
        <span class="stat-value">${streaks.current} día${streaks.current === 1 ? '' : 's'}</span>
        <span class="stat-label">Racha actual · máxima ${streaks.longest}</span>
      </div>
      <div class="stat-tile">
        <span class="stat-icon">${icon('pencil', 20)}</span>
        <span class="stat-value">${stats.wordsWritten.toLocaleString('es-AR')}</span>
        <span class="stat-label">Palabras escritas</span>
      </div>
      <div class="stat-tile">
        <span class="stat-icon">${icon('trophy', 20)}</span>
        <span class="stat-value">${unlockedCount}/12</span>
        <span class="stat-label">Logros desbloqueados</span>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:18px">
      <div class="card">
        <h2>Timer de estudio</h2>
        <p class="view-sub" style="margin-bottom:4px">Al finalizar, los minutos se registran en el calendario y suman a tu racha.</p>
        <div class="timer-display" id="timer-display">00:00</div>
        <p class="timer-state" id="timer-state"></p>
        <div class="timer-actions">
          <button class="btn btn-primary" id="timer-start">${icon('play', 16)} Iniciar</button>
          <button class="btn" id="timer-stop">${icon('stop', 16)} Finalizar y guardar</button>
        </div>
      </div>
      <div class="card">
        <h2>Últimos 7 días</h2>
        <div class="bars">
          ${week
            .map(
              (d) => `
            <div class="bcol">
              <div class="bfill" style="height:${Math.max(4, (d.min / maxWeek) * 100)}%" title="${d.min} min"></div>
              <span class="blabel">${d.label}</span>
            </div>`
            )
            .join('')}
        </div>
        <p class="view-sub" style="margin:14px 0 0;font-size:0.82rem">Mejor examen: <b style="color:var(--text)">${stats.bestScore}%</b> · Sesiones registradas: <b style="color:var(--text)">${stats.sessions}</b></p>
      </div>
    </div>

    <div class="card" style="margin-top:18px">
      <h2>Progreso por habilidad</h2>
      ${skillBars(stats)}
    </div>`;

  renderTimerDisplay(progressView);

  progressView.querySelector('#timer-start').onclick = () => {
    if (timer.running) {
      timer.running = false;
      clearInterval(timer.interval);
      timer.interval = null;
    } else {
      timer.running = true;
      timer.interval = setInterval(() => {
        timer.seconds++;
        const disp = progressView.querySelector('#timer-display');
        if (disp) disp.textContent = fmtTimer(timer.seconds);
      }, 1000);
    }
    renderTimerDisplay(progressView);
  };
  progressView.querySelector('#timer-stop').onclick = () => stopTimerAndSave(progressView);
}

function renderAchievements() {
  if (!achievementsView) return;
  const list = getAchievements();
  achievementsView.querySelector('.ach-body').innerHTML = `
    <div class="grid grid-2">
      ${list
        .map(
          (a) => `
        <div class="medal ${a.unlocked ? 'unlocked' : 'locked'}">
          <span class="medal-icon">${icon(a.icon, 22)}</span>
          <div>
            <div class="medal-name">${a.name}</div>
            <div class="medal-desc">${a.desc}</div>
          </div>
          ${a.unlocked ? `<span class="chip chip-success" style="margin-left:auto">${icon('check', 13)} Logrado</span>` : ''}
        </div>`
        )
        .join('')}
    </div>`;
}

export function initProgress() {
  progressView = createView('progress', 'Progreso', 'Tu tiempo de estudio, rachas y evolución por habilidad.');
  const body = document.createElement('div');
  body.className = 'progress-body';
  progressView.appendChild(body);

  achievementsView = createView('achievements', 'Logros y medallas', 'Hitos de continuidad y gamificación de tu entrenamiento.');
  const achBody = document.createElement('div');
  achBody.className = 'ach-body';
  achievementsView.appendChild(achBody);

  renderProgress();
  renderAchievements();

  bus.on('view:shown', (id) => {
    if (id === 'progress') renderProgress();
    if (id === 'achievements') renderAchievements();
  });
  bus.on('study:updated', () => {
    renderProgress();
    renderAchievements();
  });
}
