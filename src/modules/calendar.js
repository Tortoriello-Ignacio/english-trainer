// calendar.js — calendario mensual con heatmap, rachas, total y notas por día.
import { storage, localDateKey } from './storage.js';
import { bus } from './bus.js';
import { icon } from './icons.js';
import { createView, openModal, closeModal, toast } from './views.js';
import { getMergedStudy, computeStreaks, addStudyMinutes } from './progress.js';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const DOW = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

let view = null;
const cursor = { year: new Date().getFullYear(), month: new Date().getMonth() };

function heatLevel(min) {
  if (!min) return '';
  if (min < 15) return 'l1';
  if (min < 45) return 'l2';
  if (min < 90) return 'l3';
  return 'l4';
}

function getNotes() {
  return storage.get('dayNotes', {});
}

function monthTotal(data, year, month) {
  let total = 0;
  for (const [date, min] of Object.entries(data)) {
    const [y, m] = date.split('-').map(Number);
    if (y === year && m === month + 1) total += min;
  }
  return total;
}

function yearTotals(data, year) {
  const totals = Array(12).fill(0);
  for (const [date, min] of Object.entries(data)) {
    const [y, m] = date.split('-').map(Number);
    if (y === year) totals[m - 1] += min;
  }
  return totals;
}

function render() {
  if (!view) return;
  const data = getMergedStudy();
  const notes = getNotes();
  const { year, month } = cursor;
  const streaks = computeStreaks(data);
  const todayKey = localDateKey();

  // Grilla lunes a domingo.
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // lunes = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const mTotal = monthTotal(data, year, month);
  const yTotals = yearTotals(data, year);
  const maxY = Math.max(...yTotals, 1);

  view.querySelector('.cal-body').innerHTML = `
    <div class="cal-layout">
      <div class="card">
        <div class="cal-header">
          <button class="btn-icon" data-cal="prev" aria-label="Mes anterior">${icon('arrowLeft', 16)}</button>
          <span class="cal-title">${MONTHS[month]} ${year}</span>
          <button class="btn-icon" data-cal="next" aria-label="Mes siguiente">${icon('arrowRight', 16)}</button>
        </div>
        <div class="cal-grid">
          ${DOW.map((d) => `<span class="cal-dow">${d}</span>`).join('')}
          ${cells
            .map((d) => {
              if (d === null) return '<span class="cal-day out" aria-hidden="true"></span>';
              const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const min = data[key] || 0;
              const cls = [
                heatLevel(min),
                key === todayKey ? 'today' : '',
                notes[key] ? 'has-note' : '',
              ].join(' ');
              return `<button class="cal-day ${cls}" data-date="${key}" title="${min ? `${min} min de estudio` : 'Sin registro'}">${d}</button>`;
            })
            .join('')}
        </div>
        <div class="cal-legend">
          <span>Menos</span>
          <i style="background:var(--surface-2)"></i>
          <i style="background:rgba(var(--accent-rgb),0.14)"></i>
          <i style="background:rgba(var(--accent-rgb),0.3)"></i>
          <i style="background:rgba(var(--accent-rgb),0.5)"></i>
          <i style="background:rgba(var(--accent-rgb),0.78)"></i>
          <span>Más</span>
        </div>
      </div>

      <div class="grid" style="align-content:start">
        <div class="grid grid-2">
          <div class="stat-tile">
            <span class="stat-icon">${icon('flame', 20)}</span>
            <span class="stat-value">${streaks.current}</span>
            <span class="stat-label">Racha actual (días)</span>
          </div>
          <div class="stat-tile">
            <span class="stat-icon">${icon('trophy', 20)}</span>
            <span class="stat-value">${streaks.longest}</span>
            <span class="stat-label">Racha más larga</span>
          </div>
        </div>
        <div class="stat-tile">
          <span class="stat-icon">${icon('clock', 20)}</span>
          <span class="stat-value">${mTotal >= 60 ? `${Math.floor(mTotal / 60)} h ${mTotal % 60} min` : `${mTotal} min`}</span>
          <span class="stat-label">Total de ${MONTHS[month]}</span>
        </div>
        <div class="card">
          <h3>Progreso anual ${year}</h3>
          <div class="bars" style="height:100px">
            ${yTotals
              .map(
                (t, i) => `
              <div class="bcol">
                <div class="bfill" style="height:${Math.max(4, (t / maxY) * 100)}%" title="${t} min"></div>
                <span class="blabel">${MONTHS_SHORT[i]}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>`;

  view.querySelector('[data-cal="prev"]').onclick = () => {
    cursor.month--;
    if (cursor.month < 0) {
      cursor.month = 11;
      cursor.year--;
    }
    render();
  };
  view.querySelector('[data-cal="next"]').onclick = () => {
    cursor.month++;
    if (cursor.month > 11) {
      cursor.month = 0;
      cursor.year++;
    }
    render();
  };
}

function openDayModal(dateKey) {
  const notes = getNotes();
  const data = getMergedStudy();
  const [y, m, d] = dateKey.split('-').map(Number);
  const pretty = `${d} de ${MONTHS[m - 1]} de ${y}`;
  const min = data[dateKey] || 0;

  const body = openModal(`
    <h2>${pretty}</h2>
    <p class="view-sub" style="margin-bottom:18px">${min ? `${min} minutos de estudio registrados.` : 'Sin estudio registrado este día.'}</p>
    <div class="field">
      <label class="field-label" for="day-minutes">Agregar minutos de estudio</label>
      <input class="input" id="day-minutes" type="number" min="0" max="600" placeholder="Ej: 30" />
    </div>
    <div class="field">
      <label class="field-label" for="day-note">Nota del día</label>
      <textarea class="textarea" id="day-note" placeholder="Qué estudiaste, qué te costó, qué repasar...">${notes[dateKey] || ''}</textarea>
    </div>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn btn-ghost" data-close>Cancelar</button>
      <button class="btn btn-primary" data-save>${icon('check', 15)} Guardar</button>
    </div>`);

  body.querySelector('[data-close]').onclick = closeModal;
  body.querySelector('[data-save]').onclick = () => {
    const noteText = body.querySelector('#day-note').value.trim();
    const allNotes = getNotes();
    if (noteText) allNotes[dateKey] = noteText;
    else delete allNotes[dateKey];
    storage.set('dayNotes', allNotes);

    const extra = parseInt(body.querySelector('#day-minutes').value, 10);
    if (extra > 0) addStudyMinutes(extra, dateKey);

    closeModal();
    toast('Día actualizado');
    render();
  };
}

export function initCalendar() {
  view = createView('calendar', 'Calendario', 'Heatmap de estudio diario, rachas y avance mensual. Hacé click en un día para agregar notas o minutos.');
  const body = document.createElement('div');
  body.className = 'cal-body';
  view.appendChild(body);

  view.addEventListener('click', (e) => {
    const day = e.target.closest('.cal-day[data-date]');
    if (day) openDayModal(day.dataset.date);
  });

  render();
  bus.on('study:updated', render);
  bus.on('view:shown', (id) => {
    if (id === 'calendar') render();
  });
}
