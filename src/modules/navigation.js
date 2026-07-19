// navigation.js — navbar, menús rápidos (Estudio / Más) y ruteo de views.
// Reglas: abrir un menú cierra el otro; click afuera cierra; Escape cierra.
import { icon } from './icons.js';
import { bus } from './bus.js';

const STUDY_MENU = [
  { view: 'writing', name: 'Writing', icon: 'pencil', desc: 'Producción de textos estructurados y corrección con IA Coach.' },
  { view: 'listening', name: 'Listening', icon: 'volume', desc: 'Práctica auditiva avanzada, transcripciones y análisis de respuestas.' },
  { view: 'notes', name: 'Apuntes', icon: 'note', desc: 'Registro personal de lecciones, gramática y textos guardados.' },
  { view: 'vocabulary', name: 'Vocabulario', icon: 'book', desc: 'Banco personalizado de términos para la expansión léxica.' },
  { view: 'flashcards', name: 'Flashcards', icon: 'cards', desc: 'Sistema de repetición espaciada para memorización activa.' },
  { view: 'flashvoice', name: 'Flashvoice', icon: 'mic', desc: 'Entrenamiento de comprensión auditiva y transcripción en tiempo real.' },
  { view: 'phrasal', name: 'Phrasal verbs', icon: 'link', desc: 'Dominio de expresiones idiomáticas y combinaciones de uso cotidiano.' },
  { view: 'modals', name: 'Modales', icon: 'sliders', desc: 'Guía de verbos auxiliares, matices de probabilidad y funciones expresivas.' },
];

const MORE_MENU = [
  { view: 'profile', name: 'Perfil', icon: 'user', desc: 'Objetivos, nivel y preferencias.' },
  { view: 'achievements', name: 'Logros / Medallas', icon: 'trophy', desc: 'Hitos de continuidad y gamificación.' },
  { view: 'community', name: 'Comunidad', icon: 'users', desc: 'Grupos, retos y práctica social.' },
  { view: 'faqs', name: 'FAQs', icon: 'help', desc: 'Preguntas frecuentes y centro de ayuda.' },
  { view: 'terms', name: 'Términos y privacidad', icon: 'shield', desc: 'Uso local de tus datos y marco legal.' },
  { view: 'subscriptions', name: 'Suscripciones', icon: 'credit', desc: 'Planes de estudio futuros y gestión de cuenta.' },
  { view: 'support', name: 'Soporte', icon: 'support', desc: 'Feedback y reporte de errores.' },
];

const NAV_ITEMS = [
  { view: 'home', label: 'Inicio' },
  { view: 'progress', label: 'Progreso' },
  { menu: 'study', label: 'Estudio' },
  { view: 'calendar', label: 'Calendario' },
  { view: 'exam', label: 'Examen' },
  { menu: 'more', label: 'Más' },
  { view: 'settings', label: 'Configuración' },
];

let navbar = null;

function menuPanelHTML(id, items) {
  return `
    <div class="menu-panel" data-menu-panel="${id}" role="menu">
      ${items
        .map(
          (it) => `
        <button class="menu-item" role="menuitem" data-go="${it.view}">
          <span class="menu-item-icon">${icon(it.icon, 19)}</span>
          <span class="menu-item-text">
            <span class="menu-item-name">${it.name}</span>
            <span class="menu-item-desc">${it.desc}</span>
          </span>
        </button>`
        )
        .join('')}
    </div>`;
}

export function closeMenus() {
  navbar?.querySelectorAll('.menu-panel.open').forEach((p) => p.classList.remove('open'));
  navbar?.querySelectorAll('.nav-link[data-menu].open').forEach((b) => {
    b.classList.remove('open');
    b.setAttribute('aria-expanded', 'false');
  });
}

function toggleMenu(id) {
  const panel = navbar.querySelector(`[data-menu-panel="${id}"]`);
  const btn = navbar.querySelector(`.nav-link[data-menu="${id}"]`);
  const willOpen = !panel.classList.contains('open');
  closeMenus(); // abrir uno cierra el otro
  if (willOpen) {
    panel.classList.add('open');
    btn.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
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
  closeMenus();
  navbar?.classList.remove('nav-open');
  navbar?.querySelectorAll('.nav-link[data-go]').forEach((a) => {
    a.classList.toggle('active', a.dataset.go === id);
  });
  document.body.classList.toggle('is-home', id === 'home');
  window.scrollTo(0, 0);
  bus.emit('view:shown', id);
}

export function initNavigation() {
  navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <div class="navbar-inner">
      <button class="brand" data-go="home" aria-label="Ir al inicio">
        <span class="brand-mark">${icon('logo', 22)}</span>
        <span class="brand-text">English&nbsp;Trainer</span>
      </button>

      <nav class="nav-links" aria-label="Secciones">
        ${NAV_ITEMS.map((it) =>
          it.menu
            ? `<button class="nav-link" data-menu="${it.menu}" aria-haspopup="true" aria-expanded="false">
                 <span>${it.label}</span>${icon('chevron', 14, 'chev')}
               </button>`
            : `<button class="nav-link" data-go="${it.view}"><span>${it.label}</span></button>`
        ).join('')}
      </nav>

      <button class="nav-burger btn-icon" aria-label="Abrir menú">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>

      ${menuPanelHTML('study', STUDY_MENU)}
      ${menuPanelHTML('more', MORE_MENU)}
    </div>`;

  // Delegación de eventos en la navbar.
  navbar.addEventListener('click', (e) => {
    const menuBtn = e.target.closest('[data-menu]');
    if (menuBtn) {
      toggleMenu(menuBtn.dataset.menu);
      return;
    }
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) {
      showView(goBtn.dataset.go);
      return;
    }
    if (e.target.closest('.nav-burger')) {
      closeMenus();
      navbar.classList.toggle('nav-open');
    }
  });

  // Click afuera cierra menús y nav mobile.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#navbar')) {
      closeMenus();
      navbar.classList.remove('nav-open');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenus();
      navbar.classList.remove('nav-open');
    }
  });
}
