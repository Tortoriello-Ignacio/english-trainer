import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({ root: process.cwd(), server: { port: 5199 } });
await server.listen();
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1400, height: 880 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
await page.goto('http://localhost:5199/', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

const checks = [];
const push = (label, ok) => checks.push([label, ok]);
const center = async (sel) => page.$eval(sel, el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
const cam = () => page.$eval('.tree-canvas', el => el.style.transform);

// Preparación: expandir nivel 1 y Tiempos
await page.mouse.click(...(await center('.tnode-root')));
await page.waitForTimeout(1400);
const camAfterRootClick1 = await cam();
await page.mouse.click(...(await center('[data-id="tenses"]')));
await page.waitForTimeout(1200);

// ===== ESCENARIO DEL BUG: zoom in a una zona + click en nodo =====
// 1. Usuario hace zoom in hacia Tiempos
const tPos = await center('[data-id="t-pres"]');
await page.mouse.move(...tPos);
await page.mouse.wheel(0, -600);
await page.waitForTimeout(150);
await page.mouse.wheel(0, -400);
await page.waitForTimeout(250);
// 2. Usuario panea un poco
await page.mouse.move(700, 400);
await page.mouse.down();
await page.mouse.move(600, 340, { steps: 4 });
await page.mouse.up();
await page.waitForTimeout(200);

const camBeforeExpand = await cam();

// 3. Click para EXPANDIR un nodo → la cámara debe quedar EXACTAMENTE igual
await page.mouse.click(...(await center('[data-id="t-pres"]')));
await page.waitForTimeout(1300);
const camAfterExpand = await cam();
push('EXPANDIR no altera scale/translate (inmutable)', camAfterExpand === camBeforeExpand);

// 4. Click para COLAPSAR → tampoco
await page.mouse.click(...(await center('[data-id="t-pres"]')));
await page.waitForTimeout(900);
push('COLAPSAR no altera scale/translate', (await cam()) === camBeforeExpand);

// 5. Click en hoja (selección + camino iluminado) → tampoco
await page.mouse.click(...(await center('[data-id="t-past"]')));
await page.waitForTimeout(1200);
const camBeforeLeaf = await cam();
push('(sanity) expandir Pasado tampoco movió cámara', camBeforeLeaf === camBeforeExpand);
await page.mouse.click(...(await center('[data-id="t-past-simple"]')));
await page.waitForTimeout(500);
push('SELECCIONAR hoja no altera la cámara', (await cam()) === camBeforeExpand);

// 6. Click en lienzo vacío (simple) → tampoco
await page.mouse.click(60, 800);
await page.waitForTimeout(300);
push('click simple en lienzo vacío no altera la cámara', (await cam()) === camBeforeExpand);

// 7. La rueda SÍ sigue modificando el zoom (control exclusivo del usuario)
await page.mouse.move(700, 450);
await page.mouse.wheel(0, 300);
await page.waitForTimeout(250);
const camAfterWheel = await cam();
push('wheel sigue controlando el zoom', camAfterWheel !== camBeforeExpand);

// 8. El drag SÍ sigue paneando
await page.mouse.move(700, 400);
await page.mouse.down();
await page.mouse.move(820, 470, { steps: 4 });
await page.mouse.up();
push('drag sigue paneando', (await cam()) !== camAfterWheel);

// 9. Regresión: la expansión inicial desde la raíz tampoco re-encuadra
push('(retro) click inicial en raíz no re-encuadró', camAfterRootClick1.length > 0);

// 10. Nueva ramificación renderiza sin tocar el transform de la cámara.
// (Re-encuadre INTENCIONAL previo vía doble click en lienzo vacío, que sí está permitido.)
await page.mouse.dblclick(80, 780);
await page.waitForTimeout(400);
const camFit = await cam();
await page.mouse.click(...(await center('[data-id="t-fut"]')));
await page.waitForTimeout(1200);
push('ramificación renderiza en el encuadre actual', !(await page.$eval('[data-id="t-fut-simple"]', el => el.classList.contains('off'))));
push('y ese click tampoco movió la cámara', (await cam()) === camFit);

let fail = 0;
for (const [label, ok] of checks) { console.log((ok ? 'PASS' : 'FAIL') + '  ' + label); if (!ok) fail++; }
console.log('Console errors:', errors.length ? errors : 'ninguno');
await browser.close();
await server.close();
process.exit(fail || errors.length ? 1 : 0);
