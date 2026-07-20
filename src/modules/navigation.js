// navigation.js — navbar superior fijo con secciones administrativas y
// cambio de theme. El árbol de habilidades queda como pantalla principal;
// el brand vuelve al mapa. Sin menús hamburguesa: en mobile los links
// se desplazan horizontalmente.
import { icon } from './icons.js';
import { bus } from './bus.js';
import { THEMES, applyTheme, currentTheme } from './theme.js';

const NAV_ITEMS = [
  { view: 'profile', label: 'Perfil', icon: 'user' },
  { view: 'calendar', label: 'Calendario', icon: 'calendar' },
  { view: 'progress', label: 'Racha', icon: 'flame' },
  { view: 'community', label: 'Comunidad', icon: 'users' },
  { view: 'support', label: 'Ayuda / Servicio', icon: 'support' },
  { view: 'faqs', label: 'FAQs', icon: 'help' },
];

let navbar = null;

function closeThemePop() {
  const pop = navbar?.querySelector('.theme-pop');
  const btn = navbar?.querySelector('.nav-theme-btn');
  pop?.classList.remove('open');
  btn?.setAttribute('aria-expanded', 'false');
}

function renderThemeSwatches() {
  const active = currentTheme();
  const pop = navbar.querySelector('.theme-pop');
  pop.innerHTML = THEMES.map(
    (t) => `
    <button class="theme-dot-btn ${t.id === active ? 'active' : ''}" data-theme-pick="${t.id}"
            style="background:${t.accent}" aria-label="Theme ${t.name}" title="${t.name}"></button>`
  ).join('');
}

export function showView(id) {
  const target = document.getElementById(`view-${id}`);
  if (!target) {
    console.warn(`[nav] view "${id}" no existe`);
    return;
  }
  document.querySelectorAll('#views > .view').forEach((v) => {
    const active = v === target;
    v.hidden = !active;
    v.classList.toggle('active', active);
  });
  document.body.classList.toggle('is-home', id === 'home');
  navbar?.querySelectorAll('.nav-link[data-go]').forEach((a) => {
    a.classList.toggle('active', a.dataset.go === id);
  });
  closeThemePop();
  window.scrollTo(0, 0);
  bus.emit('view:shown', id);
}

export function initNavigation() {
  navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <div class="navbar-inner">
      <button class="brand" data-go="home" aria-label="Volver al árbol de habilidades">
        <span class="brand-mark">${icon('logo', 22)}</span>
        <span class="brand-text">English&nbsp;Trainer</span>
      </button>

      <nav class="nav-links" aria-label="Secciones">
        ${NAV_ITEMS.map(
          (it) => `
          <button class="nav-link" data-go="${it.view}">
            ${icon(it.icon, 15)}<span>${it.label}</span>
          </button>`
        ).join('')}
      </nav>

      <div class="theme-ctl">
        <button class="nav-theme-btn" aria-haspopup="true" aria-expanded="false" title="Cambiar theme de color">
          ${icon('palette', 16)}<span class="nav-theme-dot"></span>
        </button>
        <div class="theme-pop" role="menu"></div>
      </div>
    </div>`;

  renderThemeSwatches();

  navbar.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-theme-pick]');
    if (pick) {
      applyTheme(pick.dataset.themePick);
      renderThemeSwatches();
      closeThemePop();
      return;
    }
    if (e.target.closest('.nav-theme-btn')) {
      const pop = navbar.querySelector('.theme-pop');
      const willOpen = !pop.classList.contains('open');
      pop.classList.toggle('open', willOpen);
      navbar.querySelector('.nav-theme-btn').setAttribute('aria-expanded', String(willOpen));
      return;
    }
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) showView(goBtn.dataset.go);
  });

  // Click afuera y Escape cierran el popover de themes.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.theme-ctl')) closeThemePop();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeThemePop();
    // Esc vuelve al árbol si no hay un modal abierto.
    const modalOpen = document.querySelector('.modal-backdrop.open');
    if (!modalOpen && !document.body.classList.contains('is-home')) showView('home');
  });
}
