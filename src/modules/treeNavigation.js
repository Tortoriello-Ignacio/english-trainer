// treeNavigation.js — árbol interactivo de la pantalla principal.
// Desktop: mapa navegable con pan/drag, zoom y ramas desplegables.
// Mobile (<768px): acordeón vertical sin desbordes.
import { icon } from './icons.js';
import { createView } from './views.js';
import { showView } from './navigation.js';
import { bus } from './bus.js';

const CANVAS_W = 2400;
const CANVAS_H = 1500;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;
const CHILD_GAP = 76;
const BRANCH_DX = 430;
const BRANCH_DY = 235;
const CHILD_DX = 320;

const BRANCHES = [
  {
    id: 'core', title: 'Study Core', icon: 'target', side: 'left', vert: 'top',
    children: [
      { view: 'writing', label: 'Writing', icon: 'pencil' },
      { view: 'listening', label: 'Listening', icon: 'volume' },
      { view: 'tenses', label: 'Tiempos', icon: 'clock' },
      { view: 'practice', label: 'Práctica', icon: 'zap' },
      { view: 'exam', label: 'Examen', icon: 'exam' },
    ],
  },
  {
    id: 'resources', title: 'Study Resources', icon: 'layers', side: 'right', vert: 'top',
    children: [
      { view: 'notes', label: 'Apuntes', icon: 'note' },
      { view: 'vocabulary', label: 'Vocabulario', icon: 'book' },
      { view: 'flashcards', label: 'Flashcards', icon: 'cards' },
      { view: 'flashvoice', label: 'Flashvoice', icon: 'mic' },
      { view: 'phrasal', label: 'Phrasal verbs', icon: 'link' },
      { view: 'modals', label: 'Modales', icon: 'sliders' },
    ],
  },
  {
    id: 'progressSys', title: 'Progress System', icon: 'chart', side: 'left', vert: 'bottom',
    children: [
      { view: 'progress', label: 'Progreso', icon: 'chart' },
      { view: 'calendar', label: 'Calendario', icon: 'calendar' },
      { view: 'achievements', label: 'Logros / Medallas', icon: 'trophy' },
      { view: 'progress', label: 'Racha', icon: 'flame', key: 'streak' },
      { view: 'progress', label: 'Tiempo de estudio', icon: 'clock', key: 'time' },
    ],
  },
  {
    id: 'platform', title: 'User & Platform', icon: 'user', side: 'right', vert: 'bottom',
    children: [
      { view: 'profile', label: 'Perfil', icon: 'user' },
      { view: 'community', label: 'Comunidad', icon: 'users' },
      { view: 'faqs', label: 'FAQs', icon: 'help' },
      { view: 'terms', label: 'Términos y privacidad', icon: 'shield' },
      { view: 'subscriptions', label: 'Suscripciones', icon: 'credit' },
      { view: 'support', label: 'Soporte', icon: 'support' },
    ],
  },
];

const state = {
  expanded: new Set(BRANCHES.map((b) => b.id)),
  pan: { x: 0, y: 0 },
  scale: 1,
  activeView: null,
  mobile: false,
  centered: false,
};

let viewEl = null;
let viewportEl = null;
let canvasEl = null;
let svgEl = null;
let nodesEl = null;

// ---------- geometría ----------
function branchPos(b) {
  const x = CX + (b.side === 'left' ? -BRANCH_DX : BRANCH_DX);
  const y = CY + (b.vert === 'top' ? -BRANCH_DY : BRANCH_DY);
  return { x, y };
}

function childPos(b, i, n) {
  const bp = branchPos(b);
  const x = bp.x + (b.side === 'left' ? -CHILD_DX : CHILD_DX);
  const y = bp.y + (i - (n - 1) / 2) * CHILD_GAP;
  return { x, y };
}

function connector(x1, y1, x2, y2) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

// ---------- render desktop ----------
function renderMap(animateBranchId = null) {
  const paths = [];
  const nodes = [];

  nodes.push(`
    <div class="tnode tnode-root" style="left:${CX}px;top:${CY}px" data-root>
      <span class="tnode-root-title">English Trainer</span>
      <span class="tnode-root-sub">IELTS Learning System</span>
    </div>`);

  for (const b of BRANCHES) {
    const bp = branchPos(b);
    const open = state.expanded.has(b.id);
    paths.push(`<path class="tlink tlink-main" d="${connector(CX, CY, bp.x, bp.y)}"></path>`);
    nodes.push(`
      <div class="tnode tnode-branch ${open ? 'open' : ''}" style="left:${bp.x}px;top:${bp.y}px"
           data-branch="${b.id}" role="button" tabindex="0" aria-expanded="${open}">
        <span class="tnode-icon">${icon(b.icon, 18)}</span>
        <span class="tnode-label">${b.title}</span>
        <span class="tnode-chev">${icon('chevron', 14)}</span>
      </div>`);

    if (open) {
      const n = b.children.length;
      b.children.forEach((c, i) => {
        const cp = childPos(b, i, n);
        const anim = animateBranchId === b.id ? 'enter' : '';
        const active = state.activeView === c.view ? 'active' : '';
        paths.push(`<path class="tlink tlink-child ${anim}" d="${connector(bp.x, bp.y, cp.x, cp.y)}"></path>`);
        nodes.push(`
          <div class="tnode tnode-leaf ${anim} ${active}" style="left:${cp.x}px;top:${cp.y}px"
               data-view-node="${c.view}" data-key="${c.key || ''}" role="button" tabindex="0">
            <span class="tnode-icon">${icon(c.icon, 16)}</span>
            <span class="tnode-label">${c.label}</span>
          </div>`);
      });
    }
  }

  svgEl.innerHTML = paths.join('');
  nodesEl.innerHTML = nodes.join('');

  if (animateBranchId) {
    requestAnimationFrame(() => {
      canvasEl.querySelectorAll('.enter').forEach((el) => el.classList.add('shown'));
    });
  } else {
    canvasEl.querySelectorAll('.tnode-leaf, .tlink-child').forEach((el) => el.classList.add('shown'));
  }
}

function applyTransform() {
  canvasEl.style.transform = `translate(${state.pan.x}px, ${state.pan.y}px) scale(${state.scale})`;
}

function clampPan() {
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  const w = CANVAS_W * state.scale;
  const h = CANVAS_H * state.scale;
  const slack = 140;
  const minX = Math.min(vw - w - slack, (vw - w) / 2);
  const maxX = Math.max(slack, (vw - w) / 2);
  const minY = Math.min(vh - h - slack, (vh - h) / 2);
  const maxY = Math.max(slack, (vh - h) / 2);
  state.pan.x = Math.min(maxX, Math.max(minX, state.pan.x));
  state.pan.y = Math.min(maxY, Math.max(minY, state.pan.y));
}

// Escala que hace entrar el árbol expandido completo en el viewport.
function fitScale() {
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  if (!vw || !vh) return 0.95;
  return Math.max(0.55, Math.min(0.95, (vw - 120) / 1760, (vh - 110) / 960));
}

function centerTree(scale = state.scale) {
  state.scale = scale;
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  state.pan.x = vw / 2 - CX * scale;
  state.pan.y = vh / 2 - CY * scale;
  // Si la view todavía está oculta (vw = 0), queda pendiente de centrar.
  state.centered = vw > 0;
  applyTransform();
}

function setZoom(next) {
  const vw = viewportEl.clientWidth / 2;
  const vh = viewportEl.clientHeight / 2;
  const s = Math.min(1.4, Math.max(0.55, next));
  // Zoom centrado en el medio del viewport.
  state.pan.x = vw - ((vw - state.pan.x) / state.scale) * s;
  state.pan.y = vh - ((vh - state.pan.y) / state.scale) * s;
  state.scale = s;
  clampPan();
  applyTransform();
}

// ---------- interacción desktop ----------
function bindMapEvents() {
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let startPanX = 0;
  let startPanY = 0;
  let downTarget = null;

  viewportEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.tree-controls')) return;
    dragging = true;
    moved = false;
    downTarget = e.target;
    startX = e.clientX;
    startY = e.clientY;
    startPanX = state.pan.x;
    startPanY = state.pan.y;
    viewportEl.classList.add('grabbing');
  });

  // Listeners en window: el drag sigue funcionando aunque el puntero
  // salga del viewport, sin pointer capture (que retargetea los clicks).
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
    state.pan.x = startPanX + dx;
    state.pan.y = startPanY + dy;
    clampPan();
    applyTransform();
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    viewportEl.classList.remove('grabbing');
    // Tap sin arrastre = click en nodo.
    if (!moved && downTarget) {
      const branch = downTarget.closest('[data-branch]');
      if (branch) {
        toggleBranch(branch.dataset.branch);
      } else {
        const leaf = downTarget.closest('[data-view-node]');
        if (leaf) showView(leaf.dataset.viewNode);
      }
    }
    downTarget = null;
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  viewportEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const branch = e.target.closest?.('[data-branch]');
    if (branch) {
      e.preventDefault();
      toggleBranch(branch.dataset.branch);
      return;
    }
    const leaf = e.target.closest?.('[data-view-node]');
    if (leaf) {
      e.preventDefault();
      showView(leaf.dataset.viewNode);
    }
  });
}

function toggleBranch(id) {
  if (state.expanded.has(id)) {
    state.expanded.delete(id);
    renderMap();
  } else {
    state.expanded.add(id);
    renderMap(id);
  }
}

// ---------- render mobile (acordeón) ----------
function renderAccordion() {
  viewEl.querySelector('.tree-wrap').innerHTML = `
    <div class="tree-accordion">
      <div class="tacc-root">
        <span class="tacc-root-title">English Trainer</span>
        <span class="tacc-root-sub">IELTS Learning System</span>
      </div>
      ${BRANCHES.map((b) => {
        const open = state.expanded.has(b.id);
        return `
        <div class="tacc-branch ${open ? 'open' : ''}" data-acc="${b.id}">
          <button class="tacc-head" aria-expanded="${open}">
            <span class="tnode-icon">${icon(b.icon, 18)}</span>
            <span class="tacc-title">${b.title}</span>
            <span class="tacc-chev">${icon('chevron', 16)}</span>
          </button>
          <div class="tacc-body">
            <div class="tacc-body-inner">
              ${b.children
                .map(
                  (c) => `
                <button class="tacc-item ${state.activeView === c.view ? 'active' : ''}" data-view-node="${c.view}">
                  <span class="tnode-icon">${icon(c.icon, 16)}</span>
                  <span>${c.label}</span>
                  ${icon('chevronRight', 14, 'tacc-go')}
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

function bindAccordionEvents(wrap) {
  wrap.addEventListener('click', (e) => {
    const head = e.target.closest('.tacc-head');
    if (head) {
      const branch = head.closest('[data-acc]');
      const id = branch.dataset.acc;
      const willOpen = !state.expanded.has(id);
      if (willOpen) state.expanded.add(id);
      else state.expanded.delete(id);
      branch.classList.toggle('open', willOpen);
      head.setAttribute('aria-expanded', String(willOpen));
      return;
    }
    const item = e.target.closest('[data-view-node]');
    if (item) showView(item.dataset.viewNode);
  });
}

// ---------- montaje ----------
function mount() {
  const wrap = viewEl.querySelector('.tree-wrap');
  state.mobile = window.matchMedia('(max-width: 767px)').matches;

  if (state.mobile) {
    renderAccordion();
    bindAccordionEvents(wrap);
    return;
  }

  wrap.innerHTML = `
    <div class="tree-viewport" tabindex="-1">
      <div class="tree-canvas" style="width:${CANVAS_W}px;height:${CANVAS_H}px">
        <svg class="tree-svg" width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" aria-hidden="true"></svg>
        <div class="tree-nodes"></div>
      </div>
      <div class="tree-controls">
        <button class="btn-icon" data-zoom="in" aria-label="Acercar">${icon('plus', 16)}</button>
        <button class="btn-icon" data-zoom="out" aria-label="Alejar">${icon('minus', 16)}</button>
        <button class="btn-icon" data-zoom="reset" aria-label="Centrar árbol">${icon('center', 16)}</button>
      </div>
      <p class="tree-hint">Arrastrá para explorar el mapa de aprendizaje</p>
    </div>`;

  viewportEl = wrap.querySelector('.tree-viewport');
  canvasEl = wrap.querySelector('.tree-canvas');
  svgEl = wrap.querySelector('.tree-svg');
  nodesEl = wrap.querySelector('.tree-nodes');

  renderMap();
  centerTree(fitScale());
  bindMapEvents();

  wrap.querySelector('.tree-controls').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-zoom]');
    if (!btn) return;
    if (btn.dataset.zoom === 'in') setZoom(state.scale + 0.15);
    else if (btn.dataset.zoom === 'out') setZoom(state.scale - 0.15);
    else centerTree(fitScale());
  });
}

export function initTree() {
  viewEl = createView('home');
  viewEl.classList.add('view-home');
  viewEl.innerHTML = '<div class="tree-wrap"></div>';
  mount();

  // Nodo activo sigue a la view mostrada.
  bus.on('view:shown', (id) => {
    // Primer centrado real: el mount inicial ocurre con la view oculta.
    if (id === 'home' && !state.mobile && viewportEl && !state.centered) {
      centerTree(fitScale());
    }
    state.activeView = id;
    if (state.mobile) {
      viewEl.querySelectorAll('[data-view-node]').forEach((n) => {
        n.classList.toggle('active', n.dataset.viewNode === id);
      });
    } else if (nodesEl) {
      nodesEl.querySelectorAll('[data-view-node]').forEach((n) => {
        n.classList.toggle('active', n.dataset.viewNode === id);
      });
    }
  });

  // Cambio desktop ↔ mobile.
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowMobile = window.matchMedia('(max-width: 767px)').matches;
      if (nowMobile !== state.mobile) mount();
      else if (!state.mobile && viewportEl) {
        clampPan();
        applyTransform();
      }
    }, 180);
  });
}
