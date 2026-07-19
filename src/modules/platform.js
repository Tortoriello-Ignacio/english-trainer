// platform.js — Perfil, Comunidad, FAQs, Términos, Suscripciones, Soporte y Configuración.
import { storage } from './storage.js';
import { icon } from './icons.js';
import { createView, toast } from './views.js';
import { THEMES, applyTheme, currentTheme } from './theme.js';
import { bus } from './bus.js';

// ---------- Perfil ----------
export function initProfile() {
  const view = createView('profile', 'Perfil', 'Objetivos, nivel y preferencias de estudio.');
  const body = document.createElement('div');
  view.appendChild(body);

  function render() {
    const profile = storage.get('profile', {
      name: '',
      level: 'B2',
      targetBand: '7.0',
      dailyGoal: 30,
    });
    body.innerHTML = `
      <div class="card" style="max-width:640px">
        <div class="field">
          <label class="field-label" for="pf-name">Nombre</label>
          <input class="input" id="pf-name" placeholder="Tu nombre" value="${(profile.name || '').replace(/"/g, '&quot;')}" />
        </div>
        <div class="grid grid-2">
          <div class="field" style="margin:0">
            <label class="field-label" for="pf-level">Nivel actual</label>
            <select class="select" id="pf-level">
              ${['B1+', 'B2', 'B2+', 'C1'].map((l) => `<option ${profile.level === l ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin:0">
            <label class="field-label" for="pf-band">Band objetivo IELTS</label>
            <select class="select" id="pf-band">
              ${['6.0', '6.5', '7.0', '7.5', '8.0'].map((b) => `<option ${profile.targetBand === b ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field" style="margin-top:16px">
          <label class="field-label" for="pf-goal">Meta diaria (minutos)</label>
          <input class="input" id="pf-goal" type="number" min="10" max="480" value="${profile.dailyGoal}" />
        </div>
        <button class="btn btn-primary" id="pf-save">${icon('check', 15)} Guardar perfil</button>
      </div>`;

    body.querySelector('#pf-save').onclick = () => {
      storage.set('profile', {
        name: body.querySelector('#pf-name').value.trim(),
        level: body.querySelector('#pf-level').value,
        targetBand: body.querySelector('#pf-band').value,
        dailyGoal: Math.max(10, parseInt(body.querySelector('#pf-goal').value, 10) || 30),
      });
      toast('Perfil guardado');
    };
  }
  render();
}

// ---------- Comunidad ----------
export function initCommunity() {
  const view = createView('community', 'Comunidad', 'Grupos, retos y práctica social para sostener el hábito.');
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="grid grid-3">
      ${[
        { icon: 'users', title: 'Study groups', desc: 'Grupos de práctica por nivel y horario. Próximamente vas a poder unirte a sesiones de speaking en vivo.' },
        { icon: 'zap', title: 'Retos semanales', desc: 'Desafíos de writing y vocabulario con ranking entre miembros de tu cohorte.' },
        { icon: 'message', title: 'Feedback entre pares', desc: 'Intercambiá correcciones de ensayos con otros estudiantes que apuntan a Band 7+.' },
      ]
        .map(
          (c) => `
        <div class="card">
          <span class="stat-icon" style="color:var(--accent)">${icon(c.icon, 24)}</span>
          <h2 style="margin-top:10px">${c.title}</h2>
          <p class="view-sub" style="font-size:0.87rem;margin:0">${c.desc}</p>
        </div>`
        )
        .join('')}
    </div>
    <div class="card" style="margin-top:18px">
      <h2>Reto de esta semana</h2>
      <p style="color:var(--muted)">Escribí un ensayo Task 2 sobre <b style="color:var(--text)">“Should governments tax unhealthy foods?”</b> usando al menos 6 conectores distintos y 8 términos académicos. Analizalo con el IA Coach y guardá tu mejor versión en Apuntes.</p>
      <span class="chip">${icon('flame', 13)} Dificultad: Band 7</span>
    </div>`;
  view.appendChild(body);
}

// ---------- FAQs ----------
const FAQS = [
  { q: '¿Cómo se calcula mi racha?', a: 'La racha cuenta días consecutivos con al menos un minuto de estudio registrado, ya sea por el timer de Progreso o cargado manualmente en el calendario. Se corta si pasa un día completo sin registro.' },
  { q: '¿Dónde se guardan mis datos?', a: 'Todo se guarda localmente en tu navegador (localStorage). Nada sale de tu dispositivo. Podés exportar un respaldo desde Configuración.' },
  { q: '¿La estimación de banda del IA Coach es oficial?', a: 'No. Es una heurística local basada en extensión, estructura, cohesión y léxico. Sirve para orientar tu práctica, no reemplaza a un examinador certificado.' },
  { q: '¿Cómo funciona la repetición espaciada?', a: 'Cada tarjeta tiene una fecha de vencimiento. Si respondés "Bien" o "Fácil", el intervalo crece (1 → 2 → 4 días...). Si respondés "Otra vez", la tarjeta vuelve a la cola de hoy.' },
  { q: '¿Por qué no escucho el audio de Listening?', a: 'El audio usa la síntesis de voz del navegador (speechSynthesis). Verificá que tu navegador la soporte y que el volumen del sistema esté activo. En algunos navegadores la primera reproducción requiere un click.' },
  { q: '¿Puedo usar la app en el teléfono?', a: 'Sí. El diseño es responsive: el árbol de inicio se convierte en un acordeón vertical y todos los módulos se adaptan a pantallas chicas.' },
];

export function initFaqs() {
  const view = createView('faqs', 'FAQs', 'Preguntas frecuentes y centro de ayuda.');
  const body = document.createElement('div');
  body.innerHTML = FAQS.map(
    (f) => `
    <div class="acc">
      <button class="acc-head">
        ${icon('help', 17)}
        <span class="acc-head-text">${f.q}</span>
        ${icon('chevron', 16, 'acc-chev')}
      </button>
      <div class="acc-body"><div class="acc-body-inner"><div class="acc-content"><p style="margin:0">${f.a}</p></div></div></div>
    </div>`
  ).join('');
  view.appendChild(body);
  body.addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (head) head.closest('.acc').classList.toggle('open');
  });
}

// ---------- Términos ----------
export function initTerms() {
  const view = createView('terms', 'Términos y privacidad', 'Uso local de tus datos y marco legal.');
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="card" style="max-width:760px">
      <h2>Privacidad de tus datos</h2>
      <p style="color:var(--muted)">English Trainer funciona íntegramente en tu navegador. Tus apuntes, textos, vocabulario, progreso y calendario se almacenan en <b style="color:var(--text)">localStorage</b> de este dispositivo y no se envían a ningún servidor. Borrar los datos del navegador elimina esta información de forma permanente; te recomendamos exportar un respaldo periódico desde Configuración.</p>
      <h2 style="margin-top:22px">Uso del servicio</h2>
      <p style="color:var(--muted)">El contenido de estudio (consignas, ejercicios, ejemplos) tiene fines educativos y está orientado a la preparación de IELTS en niveles B2–C1. Las estimaciones de banda del IA Coach son orientativas y no constituyen una evaluación oficial de IELTS™, marca de sus respectivos titulares.</p>
      <h2 style="margin-top:22px">Responsabilidad</h2>
      <p style="color:var(--muted);margin:0">La plataforma se ofrece “tal cual”, sin garantías de resultado en exámenes oficiales. El progreso depende de la constancia del estudiante — de ahí las rachas.</p>
    </div>`;
  view.appendChild(body);
}

// ---------- Suscripciones ----------
export function initSubscriptions() {
  const view = createView('subscriptions', 'Suscripciones', 'Planes de estudio futuros y gestión de cuenta.');
  const body = document.createElement('div');
  body.innerHTML = `
    <div class="grid grid-3">
      <div class="card" style="border-color:rgba(var(--accent-rgb),0.45)">
        <span class="chip">Plan actual</span>
        <h2 style="margin-top:12px">Free</h2>
        <p class="stat-value" style="margin-bottom:6px">$0</p>
        <p class="view-sub" style="font-size:0.86rem">Acceso completo a writing, listening, flashcards, exámenes, calendario y progreso. Datos 100% locales.</p>
      </div>
      <div class="card">
        <span class="chip chip-muted">Próximamente</span>
        <h2 style="margin-top:12px">Pro</h2>
        <p class="stat-value" style="margin-bottom:6px">—</p>
        <p class="view-sub" style="font-size:0.86rem">Corrección de writing con IA real, speaking simulado con reconocimiento de voz y sincronización entre dispositivos.</p>
        <button class="btn" disabled>Disponible más adelante</button>
      </div>
      <div class="card">
        <span class="chip chip-muted">Próximamente</span>
        <h2 style="margin-top:12px">Teams</h2>
        <p class="stat-value" style="margin-bottom:6px">—</p>
        <p class="view-sub" style="font-size:0.86rem">Para academias e institutos: seguimiento de cohortes, reportes de progreso y retos grupales.</p>
        <button class="btn" disabled>Disponible más adelante</button>
      </div>
    </div>`;
  view.appendChild(body);
}

// ---------- Soporte ----------
export function initSupport() {
  const view = createView('support', 'Soporte', 'Feedback y reporte de errores.');
  const body = document.createElement('div');
  view.appendChild(body);

  function render() {
    const tickets = storage.get('feedback', []);
    body.innerHTML = `
      <div class="card" style="max-width:640px">
        <div class="field">
          <label class="field-label" for="sp-type">Tipo</label>
          <select class="select" id="sp-type">
            <option>Reporte de error</option>
            <option>Sugerencia de mejora</option>
            <option>Consulta general</option>
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="sp-text">Mensaje</label>
          <textarea class="textarea" id="sp-text" rows="4" placeholder="Contanos qué encontraste o qué te gustaría ver en la app..."></textarea>
        </div>
        <button class="btn btn-primary" id="sp-send">${icon('check', 15)} Enviar feedback</button>
        ${
          tickets.length
            ? `<hr class="divider"/><h3>Enviados</h3>${tickets
                .map(
                  (t) => `<div class="item-row"><div class="item-main"><div class="item-title">${t.type}</div><div class="item-sub">${t.date} · ${t.text.slice(0, 140)}</div></div></div>`
                )
                .join('')}`
            : ''
        }
      </div>`;

    body.querySelector('#sp-send').onclick = () => {
      const text = body.querySelector('#sp-text').value.trim();
      if (!text) {
        toast('Escribí un mensaje primero');
        return;
      }
      const tickets2 = storage.get('feedback', []);
      tickets2.unshift({
        type: body.querySelector('#sp-type').value,
        text,
        date: new Date().toISOString().slice(0, 10),
      });
      storage.set('feedback', tickets2.slice(0, 20));
      toast('Gracias — feedback registrado localmente');
      render();
    };
  }
  render();
}

// ---------- Configuración ----------
export function initSettings() {
  const view = createView('settings', 'Configuración', 'Theme, respaldo de datos y gestión de la aplicación.');
  const body = document.createElement('div');
  view.appendChild(body);

  function render() {
    const active = currentTheme();
    body.innerHTML = `
      <div class="card" style="margin-bottom:18px">
        <h2>Theme de color</h2>
        <p class="view-sub" style="font-size:0.86rem">El acento se aplica a íconos, conectores del árbol, heatmap, barras y estados activos.</p>
        <div class="theme-swatches">
          ${THEMES.map(
            (t) => `
            <button class="theme-swatch ${t.id === active ? 'active' : ''}" data-theme-pick="${t.id}" aria-label="Theme ${t.name}">
              <i style="background:${t.accent}"></i>
              <span>${t.name}</span>
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="card">
        <h2>Datos</h2>
        <p class="view-sub" style="font-size:0.86rem">Todo se guarda localmente en este navegador. Exportá un respaldo antes de limpiar datos del navegador.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn" id="st-export">${icon('download', 15)} Exportar respaldo (JSON)</button>
          <button class="btn btn-danger" id="st-reset">${icon('trash', 15)} Borrar todos mis datos</button>
        </div>
      </div>`;

    body.querySelectorAll('[data-theme-pick]').forEach((b) => {
      b.onclick = () => {
        applyTheme(b.dataset.themePick);
        render();
      };
    });

    body.querySelector('#st-export').onclick = () => {
      const blob = new Blob([JSON.stringify(storage.exportAll(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `english-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Respaldo descargado');
    };

    body.querySelector('#st-reset').onclick = () => {
      const first = !body.dataset.confirmReset;
      if (first) {
        body.dataset.confirmReset = '1';
        toast('Tocá de nuevo "Borrar" para confirmar');
        setTimeout(() => delete body.dataset.confirmReset, 4000);
        return;
      }
      storage.clearAll();
      toast('Datos eliminados — recargando');
      setTimeout(() => window.location.reload(), 900);
    };
  }
  render();
  bus.on('theme:changed', () => {
    if (!document.getElementById('view-settings').hidden) render();
  });
}
