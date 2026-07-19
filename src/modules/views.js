// views.js — creación de secciones (views) y sistema de modales.
import { icon } from './icons.js';

export function createView(id, title = '', subtitle = '') {
  const root = document.getElementById('views');
  const sec = document.createElement('section');
  sec.className = 'view';
  sec.id = `view-${id}`;
  sec.dataset.view = id;
  sec.hidden = true;
  if (title) {
    sec.innerHTML = `
      <header class="view-head">
        <h1>${title}</h1>
        ${subtitle ? `<p class="view-sub">${subtitle}</p>` : ''}
      </header>`;
  }
  root.appendChild(sec);
  return sec;
}

// ---------- Modal ----------
let modalEl = null;
let onCloseFn = null;

function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.className = 'modal-backdrop';
  modalEl.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <button class="modal-close btn-icon" aria-label="Cerrar">${icon('x', 18)}</button>
      <div class="modal-body"></div>
    </div>`;
  document.getElementById('modal-root').appendChild(modalEl);

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });
  modalEl.querySelector('.modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) closeModal();
  });
  return modalEl;
}

export function openModal(html, { onClose = null } = {}) {
  const el = ensureModal();
  el.querySelector('.modal-body').innerHTML = html;
  onCloseFn = onClose;
  requestAnimationFrame(() => el.classList.add('open'));
  return el.querySelector('.modal-body');
}

export function closeModal() {
  if (!modalEl) return;
  modalEl.classList.remove('open');
  if (onCloseFn) {
    onCloseFn();
    onCloseFn = null;
  }
}

// Notificación breve no invasiva.
let toastTimer = null;
export function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
