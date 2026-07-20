// skillTree.js — mapa de habilidades horizontal (izquierda → derecha).
// - Raíz "Study Core" en el extremo izquierdo, layout denso tipo tidy-tree.
// - Camino iluminado: al seleccionar un nodo se encienden los conectores
//   exactos desde la raíz hasta ese nodo (estado inactivo: gris opaco).
// - Cámara: pan por drag, zoom con rueda del mouse (anclado al cursor),
//   pinch en táctiles/trackpads. Vanilla JS con transform: translate/scale.
import { icon } from './icons.js';
import { createView } from './views.js';
import { showView } from './navigation.js';
import { bus } from './bus.js';
import { storage } from './storage.js';
import { TREE_ROOT } from '../data/treeData.js';

const COL_W = 264; // separación horizontal entre niveles
const ROW_H = 46; // densidad vertical (nodos juntos)
const PAD = 140; // margen interno del lienzo
const MIN_SCALE = 0.25;
const MAX_SCALE = 2.5;

// ---------- estado ----------
const nodesById = new Map();
const parentOf = new Map();
const nodeEls = new Map();
const linkEls = new Map(); // key "parent->child"

const cam = { x: 0, y: 0, scale: 0.8 };
let expanded = null; // Set<id>
let selectedId = null;
let bbox = { w: 0, h: 0 };
let bboxY0 = 0; // borde superior real del contenido (puede ser negativo)
let layoutOffsetY = 0; // desplazamiento acumulado por anclaje de nodos
let fitted = false;

let viewEl = null;
let viewportEl = null;
let canvasEl = null;
let svgEl = null;
let nodesEl = null;
let popEl = null;

// ---------- índice ----------
function indexTree(node, parent = null, depth = 0) {
  node.depth = depth;
  nodesById.set(node.id, node);
  if (parent) parentOf.set(node.id, parent.id);
  (node.children || []).forEach((c) => indexTree(c, node, depth + 1));
}

// (El árbol arranca colapsado: sólo Study Core visible; cada nivel se
// despliega con la interacción del usuario, nunca todo de golpe.)

function chainTo(id) {
  const chain = [];
  let cursor = id;
  while (cursor) {
    chain.unshift(cursor);
    cursor = parentOf.get(cursor) || null;
  }
  return chain;
}

// ---------- layout (tidy horizontal) ----------
const positions = new Map();

function layout() {
  positions.clear();
  let slot = 0;

  function walk(node) {
    const open = expanded.has(node.id);
    const kids = open && node.children ? node.children : [];
    const x = PAD + node.depth * COL_W;
    if (!kids.length) {
      // Los nodos cuadrados (subcategorías colapsadas) son más altos que una
      // fila: consumen más slots para no solaparse verticalmente.
      const consume = node.children?.length && node.depth >= 2 ? 2.3 : 1;
      const y = PAD + (slot + (consume - 1) / 2) * ROW_H;
      slot += consume;
      positions.set(node.id, { x, y });
      return y;
    }
    const ys = [];
    kids.forEach((k, i) => {
      ys.push(walk(k));
      if (i < kids.length - 1) {
        // Aire entre secciones: gap amplio entre las ramas de primer nivel
        // y respiro menor entre los subgrupos internos.
        if (node.depth === 0) slot += 2.2;
        else if (node.depth === 1) slot += 0.7;
      }
    });
    const y = (ys[0] + ys[ys.length - 1]) / 2;
    positions.set(node.id, { x, y });
    return y;
  }

  walk(TREE_ROOT);

  // Offset global: mantiene anclado el último nodo interactuado sin tocar
  // jamás la cámara (el transform del lienzo no se recalcula).
  if (layoutOffsetY) {
    for (const p of positions.values()) p.y += layoutOffsetY;
  }

  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of positions.values()) {
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  if (!Number.isFinite(minY)) {
    minY = 0;
    maxY = 0;
  }
  bboxY0 = minY - PAD;
  bbox = {
    w: PAD * 2 + (maxVisibleDepth() * COL_W) + 240,
    h: maxY - minY + PAD * 2,
  };
}

function maxVisibleDepth() {
  let max = 0;
  for (const [id] of positions) max = Math.max(max, nodesById.get(id).depth);
  return max;
}

// ---------- construcción del DOM (una sola vez) ----------
// Shape coding por jerarquía:
//   raíz → círculo custom (réplica de la referencia EN / IELTS MODE)
//   nivel primario (categorías, depth 1) → píldora
//   nivel secundario (subcategorías con hijos) → cuadrado 1:1 redondeado
//   nivel terciario (nodos terminales) → rectángulo apaisado clásico
function nodeClass(node) {
  if (!parentOf.has(node.id)) return 'tnode tnode-root';
  if (node.depth === 1) return 'tnode tnode-cat';
  return node.children?.length ? 'tnode tnode-sub' : 'tnode tnode-leaf';
}

function buildDom() {
  const nodeHtml = [];
  for (const node of nodesById.values()) {
    if (!parentOf.has(node.id)) {
      // Nodo raíz: réplica del diseño de referencia — disco oscuro con
      // anillos concéntricos, ticks decorativos y marca "EN / IELTS MODE".
      nodeHtml.push(`
        <div class="tnode tnode-root off" data-id="${node.id}" role="button" tabindex="0"
             aria-label="Study Core — desplegar el mapa de habilidades">
          <svg class="root-deco" viewBox="0 0 200 200" aria-hidden="true">
            <circle class="ring-outer" cx="100" cy="100" r="95" />
            <circle class="ring-mid" cx="100" cy="100" r="82" />
            <circle class="ring-dotted" cx="100" cy="100" r="55" />
            <path class="tick" d="M147 46 l12 12 M159 46 l-12 12" />
            <path class="tick tick-2" d="M35 141 l9 9 M44 141 l-9 9" />
          </svg>
          <span class="root-en">EN</span>
          <span class="root-mode">IELTS MODE</span>
        </div>`);
      continue;
    }
    // Acceso contextual: botón "Entrar" adosado al nodo (aparece en hover/activo),
    // sin paneles lejanos ni chevrons internos — el nodo completo es el toggle.
    const go = node.view
      ? `<span class="tnode-go" data-enter="${node.view}" role="button" aria-label="Entrar a ${node.label}" title="Entrar">${icon('arrowRight', 13)}</span>`
      : '';
    const isSquare = node.children?.length && node.depth >= 2;
    nodeHtml.push(`
      <div class="${nodeClass(node)} off" data-id="${node.id}" role="button" tabindex="0">
        <span class="tnode-icon">${icon(node.icon || 'grid', isSquare ? 18 : 15)}</span>
        <span class="tnode-label">${node.label}</span>
        ${go}
      </div>`);
  }
  nodesEl.innerHTML = nodeHtml.join('');
  nodesEl.querySelectorAll('.tnode').forEach((el) => nodeEls.set(el.dataset.id, el));

  const linkHtml = [];
  for (const node of nodesById.values()) {
    (node.children || []).forEach((c) => {
      linkHtml.push(`<path class="tlink off" data-link="${node.id}->${c.id}"></path>`);
    });
  }
  svgEl.innerHTML = linkHtml.join('');
  svgEl.querySelectorAll('.tlink').forEach((el) => linkEls.set(el.dataset.link, el));
}

// ---------- render de un frame de layout ----------
function isVisible(id) {
  return positions.has(id);
}

function refresh(staggerParentId = null, pin = null) {
  layout();

  // ANCLAJE (preservación del encuadre): el nodo clickeado conserva sus
  // coordenadas de lienzo exactas de antes del toggle. Como la cámara nunca
  // se modifica en este flujo, el nodo queda inmóvil en pantalla y la
  // ramificación se despliega a su alrededor, dentro del campo visual actual.
  if (pin && pin.y != null && positions.has(pin.id)) {
    const delta = pin.y - positions.get(pin.id).y;
    if (delta) {
      layoutOffsetY += delta;
      for (const p of positions.values()) p.y += delta;
      bboxY0 += delta;
    }
  }

  // Aparición paulatina: los hijos recién revelados entran en cascada
  // (delay incremental por hijo, aplicado al nodo y a su conector).
  if (staggerParentId) {
    const kids = nodesById.get(staggerParentId)?.children || [];
    kids.forEach((k, i) => {
      const delay = `${90 + i * 85}ms`;
      const ne = nodeEls.get(k.id);
      const le = linkEls.get(`${staggerParentId}->${k.id}`);
      if (ne) ne.style.transitionDelay = delay;
      if (le) le.style.transitionDelay = delay;
    });
    setTimeout(() => {
      kids.forEach((k) => {
        nodeEls.get(k.id)?.style.removeProperty('transition-delay');
        linkEls.get(`${staggerParentId}->${k.id}`)?.style.removeProperty('transition-delay');
      });
    }, 90 + kids.length * 85 + 650);
  }
  canvasEl.style.width = `${bbox.w}px`;
  canvasEl.style.height = `${bbox.h}px`;
  svgEl.setAttribute('width', bbox.w);
  svgEl.setAttribute('height', bbox.h);
  svgEl.setAttribute('viewBox', `0 0 ${bbox.w} ${bbox.h}`);

  // Nodos: visibles van a su posición; ocultos colapsan hacia su ancestro visible.
  // Posicionamiento con la propiedad CSS `translate` (no `transform`): así el
  // `scale` de hover se compone por dentro y NO desplaza la posición del nodo.
  for (const [id, el] of nodeEls) {
    if (isVisible(id)) {
      const p = positions.get(id);
      el.style.translate = `${p.x}px calc(${p.y}px - 50%)`;
      el.style.scale = '';
      el.classList.remove('off');
      const node = nodesById.get(id);
      if (node.children?.length) {
        el.classList.toggle('open', expanded.has(id));
      }
    } else {
      const anchor = nearestVisibleAncestor(id);
      if (anchor) {
        const p = positions.get(anchor);
        el.style.translate = `${p.x}px calc(${p.y}px - 50%)`;
        el.style.scale = '0.6';
      }
      el.classList.add('off');
    }
  }

  // Conectores: requieren el ancho real de cada nodo (dos pasadas).
  requestAnimationFrame(() => {
    drawLinks();
    positionPop();
  });
  updatePathClasses();
}

function nearestVisibleAncestor(id) {
  let cursor = parentOf.get(id);
  while (cursor && !isVisible(cursor)) cursor = parentOf.get(cursor);
  return cursor || null;
}

function drawLinks() {
  for (const [key, el] of linkEls) {
    const [pid, cid] = key.split('->');
    if (!isVisible(pid) || !isVisible(cid)) {
      el.classList.add('off');
      continue;
    }
    const p = positions.get(pid);
    const c = positions.get(cid);
    const pw = nodeEls.get(pid)?.offsetWidth || 160;
    const x1 = p.x + pw + 6;
    const x2 = c.x - 6;
    const mx = (x1 + x2) / 2;
    el.setAttribute('d', `M ${x1} ${p.y} C ${mx} ${p.y}, ${mx} ${c.y}, ${x2} ${c.y}`);
    el.classList.remove('off');
  }
}

// ---------- camino iluminado ----------
function updatePathClasses() {
  const chain = selectedId ? chainTo(selectedId) : [];
  const links = new Set();
  for (let i = 0; i < chain.length - 1; i++) links.add(`${chain[i]}->${chain[i + 1]}`);
  const inChain = new Set(chain);

  for (const [id, el] of nodeEls) {
    el.classList.toggle('on-path', inChain.has(id));
    el.classList.toggle('active', id === selectedId);
  }
  for (const [key, el] of linkEls) {
    el.classList.toggle('lit', links.has(key));
  }
}

function handleNodeClick(id) {
  const node = nodesById.get(id);
  selectedId = id;
  storage.set('skillPath', id);

  if (node.children?.length) {
    // Toggle suave: el contenedor completo del nodo expande/colapsa la rama.
    // Sólo se revela el nivel inmediato; los subniveles esperan su propio click.
    // Se captura la posición actual del nodo ANTES del re-layout para anclarlo.
    const pin = positions.has(id) ? { id, y: positions.get(id).y } : null;
    const willExpand = !expanded.has(id);
    if (willExpand) expanded.add(id);
    else expanded.delete(id);
    persistExpanded();
    // DESACOPLAMIENTO CÁMARA/DOM: refresh() sólo actualiza nodos y conectores.
    // cam.x / cam.y / cam.scale NO se tocan aquí ni en ninguna función llamada
    // por un click en nodo — el encuadre del usuario permanece inmutable.
    refresh(willExpand ? id : null, pin);
  } else {
    updatePathClasses();
    positionPop();
  }
}

// ---------- popover contextual (fichas de tiempos, anclado al nodo) ----------
function positionPop() {
  const node = selectedId ? nodesById.get(selectedId) : null;
  // Ficha contextual: tiempos verbales, o hojas informativas sin módulo propio
  // (ej. subskills de Reading y Speaking).
  const showable = node && (node.tense || (!node.children?.length && !node.view && node.desc));
  if (!node || !showable || !isVisible(node.id)) {
    hidePop();
    return;
  }
  const p = positions.get(node.id);
  const w = nodeEls.get(node.id)?.offsetWidth || 160;
  popEl.innerHTML = node.tense
    ? `
    <span class="node-pop-title">${node.label}</span>
    <p class="node-pop-line"><b>Estructura:</b> ${node.tense.structure}</p>
    <p class="node-pop-line">${node.tense.use}</p>
    <p class="node-pop-example">“${node.tense.example}”</p>`
    : `
    <span class="node-pop-title">${node.label}</span>
    <p class="node-pop-line" style="margin:0">${node.desc}</p>`;
  popEl.style.transform = `translate(${p.x + w + 16}px, ${p.y}px) translateY(-50%)`;
  popEl.classList.add('open');
}

function hidePop() {
  popEl.classList.remove('open');
}

// ---------- animación del botón raíz (aristas ondulantes en hover) ----------
// Manejada con JavaScript vía requestAnimationFrame: los 8 radios de las
// esquinas oscilan con senos desfasados, con amplitud que entra y sale suave.
function bindRootWave() {
  const el = nodeEls.get(TREE_ROOT.id);
  if (!el) return;
  const BASE = 50; // círculo perfecto en reposo (border-radius 50%)
  let raf = null;
  let phase = 0;
  let amp = 0;
  let targetAmp = 0;
  let lastTs = 0;

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(40, ts - lastTs);
    lastTs = ts;
    phase += dt * 0.0042;
    // Suavizado independiente del framerate (constante de tiempo ~85 ms).
    amp += (targetAmp - amp) * Math.min(1, dt * 0.012);

    if (targetAmp === 0 && amp < 0.3) {
      el.style.borderRadius = '';
      raf = null;
      lastTs = 0;
      return;
    }
    // Los 8 radios oscilan en % alrededor del círculo: blob orgánico notorio.
    const r = (i, ph) =>
      Math.min(68, Math.max(32, BASE + amp * Math.sin(phase * (1 + i * 0.12) + ph))).toFixed(2);
    el.style.borderRadius =
      `${r(0, 0)}% ${r(1, 1.7)}% ${r(2, 3.2)}% ${r(3, 4.6)}% / ` +
      `${r(4, 0.9)}% ${r(5, 2.4)}% ${r(6, 3.8)}% ${r(7, 5.3)}%`;
    raf = requestAnimationFrame(frame);
  }

  const start = () => {
    if (!raf) {
      lastTs = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  el.addEventListener('pointerenter', () => {
    targetAmp = 4; // ondulación sutil y controlada
    el.classList.add('waving');
    start();
  });
  el.addEventListener('pointerleave', () => {
    targetAmp = 0;
    el.classList.remove('waving');
    start();
  });
}

// ---------- cámara ----------
let rafPending = false;
function applyCam() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    canvasEl.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`;
  });
}

function clampCam() {
  // Lienzo "infinito" con tope suave: siempre queda parte del árbol a la vista.
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  const w = bbox.w * cam.scale;
  const h = bbox.h * cam.scale;
  const top = bboxY0 * cam.scale; // el contenido puede empezar en y negativo
  const keep = 140;
  cam.x = Math.min(vw - keep, Math.max(keep - w, cam.x));
  cam.y = Math.min(vh - keep - top, Math.max(keep - top - h, cam.y));
}

function zoomAt(clientX, clientY, nextScale) {
  const rect = viewportEl.getBoundingClientRect();
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale));
  const wx = (px - cam.x) / cam.scale;
  const wy = (py - cam.y) / cam.scale;
  cam.scale = s;
  cam.x = px - wx * s;
  cam.y = py - wy * s;
  clampCam();
  applyCam();
}

function fitTargets() {
  const vw = viewportEl.clientWidth;
  const vh = viewportEl.clientHeight;
  if (!vw || !vh) return null;
  const navH = 72; // el navbar fijo pisa la franja superior del lienzo
  const availH = vh - navH - 36;
  const s = Math.min(1, Math.max(0.3, Math.min((vw - 80) / bbox.w, availH / bbox.h)));
  return { x: (vw - bbox.w * s) / 2, y: navH + (availH - bbox.h * s) / 2 - bboxY0 * s, s };
}

function fitToView() {
  const t = fitTargets();
  if (!t) return;
  cam.scale = t.s;
  cam.x = t.x;
  cam.y = t.y;
  applyCam();
  fitted = true;
}

// NOTA DE ARQUITECTURA (control exclusivo del usuario):
// La cámara (cam.x, cam.y, cam.scale) sólo se modifica desde:
//   1. fitToView()  — únicamente en el PRIMER render de la home (init) y en
//      el doble click sobre lienzo VACÍO (re-encuadre intencional; los
//      dobles clicks sobre nodos están explícitamente excluidos).
//   2. Drag/pan     — pointermove con puntero presionado.
//   3. zoomAt()     — rueda del mouse (wheel) y pinch de dos punteros.
// Ningún click en nodo (expandir, colapsar, seleccionar, "Entrar") invoca,
// directa ni indirectamente, funciones que recalculen el transform global.

// ---------- interacción ----------
function bindEvents() {
  const pointers = new Map();
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let startCamX = 0;
  let startCamY = 0;
  let downTarget = null;
  let pinchStartDist = 0;
  let pinchStartScale = 1;

  viewportEl.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      // Entra en modo pinch: se cancela el pan/click.
      const [a, b] = [...pointers.values()];
      pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y);
      pinchStartScale = cam.scale;
      dragging = false;
      downTarget = null;
      return;
    }
    dragging = true;
    moved = false;
    downTarget = e.target;
    startX = e.clientX;
    startY = e.clientY;
    startCamX = cam.x;
    startCamY = cam.y;
    viewportEl.classList.add('grabbing');
  });

  window.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchStartDist > 0) {
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinchStartScale * (dist / pinchStartDist));
      }
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
    cam.x = startCamX + dx;
    cam.y = startCamY + dy;
    clampCam();
    applyCam();
  });

  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStartDist = 0;
    if (!dragging) return;
    dragging = false;
    viewportEl.classList.remove('grabbing');
    if (!moved && downTarget) {
      const enter = downTarget.closest('[data-enter]');
      if (enter) {
        // Acceso directo al módulo desde el indicador contextual del nodo.
        showView(enter.dataset.enter);
      } else {
        const nodeEl = downTarget.closest('.tnode[data-id]');
        if (nodeEl) handleNodeClick(nodeEl.dataset.id);
        else hidePop();
      }
    }
    downTarget = null;
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // Zoom con rueda del mouse / pinch de trackpad (ctrl+wheel), anclado al cursor.
  viewportEl.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const intensity = e.ctrlKey ? 0.008 : 0.0016;
      const factor = Math.exp(-e.deltaY * intensity);
      zoomAt(e.clientX, e.clientY, cam.scale * factor);
    },
    { passive: false }
  );

  // Doble click: re-encuadrar el árbol completo.
  viewportEl.addEventListener('dblclick', (e) => {
    if (e.target.closest('.tnode')) return;
    fitToView();
  });

  // Teclado sobre nodos.
  viewportEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const nodeEl = e.target.closest?.('.tnode[data-id]');
    if (nodeEl) {
      e.preventDefault();
      handleNodeClick(nodeEl.dataset.id);
    }
  });
}

function persistExpanded() {
  storage.set('treeExpanded2', [...expanded]);
}

// ---------- init ----------
export function initSkillTree() {
  indexTree(TREE_ROOT);

  // v2 del estado: por defecto TODO colapsado — el usuario despliega nivel
  // por nivel a partir del click en Study Core.
  const savedExpanded = storage.get('treeExpanded2', null);
  expanded = new Set(
    Array.isArray(savedExpanded) ? savedExpanded.filter((id) => nodesById.has(id)) : []
  );
  const savedPath = storage.get('skillPath', null);
  if (savedPath && nodesById.has(savedPath)) selectedId = savedPath;

  viewEl = createView('home');
  viewEl.classList.add('view-home');
  viewEl.innerHTML = `
    <div class="tree-viewport" tabindex="-1">
      <div class="bg-veil" aria-hidden="true"></div>
      <div class="tree-canvas">
        <svg class="tree-svg" aria-hidden="true"></svg>
        <div class="tree-nodes"></div>
        <aside class="node-pop" aria-live="polite"></aside>
      </div>
      <p class="tree-hint">Hacé click en Study Core para desplegar el mapa · arrastrá para moverte · rueda del mouse para zoom</p>
    </div>`;

  viewportEl = viewEl.querySelector('.tree-viewport');
  canvasEl = viewEl.querySelector('.tree-canvas');
  svgEl = viewEl.querySelector('.tree-svg');
  nodesEl = viewEl.querySelector('.tree-nodes');
  popEl = viewEl.querySelector('.node-pop');

  buildDom();
  refresh();
  bindEvents();
  bindRootWave();

  bus.on('view:shown', (id) => {
    if (id === 'home') {
      if (!fitted) fitToView();
      // Redibuja conectores por si cambiaron anchos (fonts) mientras estaba oculto.
      requestAnimationFrame(drawLinks);
    } else {
      hidePop();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!document.body.classList.contains('is-home')) return;
      clampCam();
      applyCam();
    }, 180);
  });
}
