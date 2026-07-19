// notes.js — apuntes personales (CRUD con localStorage).
import { storage } from './storage.js';
import { icon } from './icons.js';
import { createView, toast } from './views.js';

let view = null;
let editingId = null;

function getNotes() {
  return storage.get('notes', []);
}

function render() {
  const notes = getNotes();
  const editing = editingId ? notes.find((n) => n.id === editingId) : null;

  view.querySelector('.notes-body').innerHTML = `
    <div class="card" style="margin-bottom:18px">
      <h2>${editing ? 'Editar apunte' : 'Nuevo apunte'}</h2>
      <div class="field">
        <label class="field-label" for="note-title">Título</label>
        <input class="input" id="note-title" placeholder="Ej: Inversión con Not only / Rarely" value="${editing ? editing.title.replace(/"/g, '&quot;') : ''}" />
      </div>
      <div class="field">
        <label class="field-label" for="note-tag">Categoría</label>
        <select class="select" id="note-tag">
          ${['Gramática', 'Vocabulario', 'Writing', 'Listening', 'Speaking', 'General']
            .map((t) => `<option ${editing && editing.tag === t ? 'selected' : ''}>${t}</option>`)
            .join('')}
        </select>
      </div>
      <div class="field">
        <label class="field-label" for="note-text">Contenido</label>
        <textarea class="textarea" id="note-text" rows="5" placeholder="Reglas, ejemplos, correcciones de tus textos...">${editing ? editing.text : ''}</textarea>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" id="note-save">${icon('check', 15)} ${editing ? 'Actualizar' : 'Guardar apunte'}</button>
        ${editing ? '<button class="btn btn-ghost" id="note-cancel">Cancelar</button>' : ''}
      </div>
    </div>

    <div class="card">
      <h2>Mis apuntes <span class="chip chip-muted" style="margin-left:8px">${notes.length}</span></h2>
      ${
        notes.length
          ? notes
              .map(
                (n) => `
            <div class="item-row">
              <div class="item-main">
                <div class="item-title">${n.title} <span class="chip chip-muted" style="margin-left:6px;font-size:0.7rem">${n.tag}</span></div>
                <div class="item-sub" style="white-space:pre-wrap">${n.text.slice(0, 220)}${n.text.length > 220 ? '…' : ''}</div>
              </div>
              <div class="item-actions">
                <button class="btn-icon" data-edit="${n.id}" title="Editar">${icon('pencil', 15)}</button>
                <button class="btn-icon" data-del="${n.id}" title="Eliminar">${icon('trash', 15)}</button>
              </div>
            </div>`
              )
              .join('')
          : '<div class="empty">Todavía no tenés apuntes. Registrá reglas, ejemplos y correcciones de tus sesiones.</div>'
      }
    </div>`;

  view.querySelector('#note-save').onclick = () => {
    const title = view.querySelector('#note-title').value.trim();
    const text = view.querySelector('#note-text').value.trim();
    const tag = view.querySelector('#note-tag').value;
    if (!title || !text) {
      toast('Completá título y contenido');
      return;
    }
    const notes2 = getNotes();
    if (editingId) {
      const idx = notes2.findIndex((n) => n.id === editingId);
      if (idx >= 0) notes2[idx] = { ...notes2[idx], title, text, tag };
      editingId = null;
    } else {
      notes2.unshift({ id: Date.now(), title, text, tag, date: new Date().toISOString().slice(0, 10) });
    }
    storage.set('notes', notes2);
    toast('Apunte guardado');
    render();
  };

  view.querySelector('#note-cancel')?.addEventListener('click', () => {
    editingId = null;
    render();
  });

  view.querySelectorAll('[data-edit]').forEach((b) => {
    b.onclick = () => {
      editingId = Number(b.dataset.edit);
      render();
      view.scrollIntoView({ behavior: 'smooth' });
    };
  });
  view.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => {
      storage.set('notes', getNotes().filter((n) => n.id !== Number(b.dataset.del)));
      if (editingId === Number(b.dataset.del)) editingId = null;
      toast('Apunte eliminado');
      render();
    };
  });
}

export function initNotes() {
  view = createView('notes', 'Apuntes', 'Registro personal de lecciones, gramática y textos guardados.');
  const body = document.createElement('div');
  body.className = 'notes-body';
  view.appendChild(body);
  render();
}
