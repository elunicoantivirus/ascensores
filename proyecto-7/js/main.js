// Enrutador por hash y ciclo de vida de módulos.
// Rutas: #/inicio, #/cable, #/torsion, #/perrillos, #/tensores,
//        #/pesacargas, #/parada, #/accesorios, #/especiales, #/micelect,
//        #/biblioteca, #/reto, #/fuentes
import { store, icon } from './ui.js';
import * as homeMod from './modules/home.js';
import * as ropeMod from './modules/rope.js';
import * as layMod from './modules/lay.js';
import * as clipMod from './modules/clip.js';
import * as tensorMod from './modules/tensor.js';
import * as loadMod from './modules/load.js';
import * as stopMod from './modules/stop.js';
import * as accMod from './modules/accesorios.js';
import * as espMod from './modules/especiales.js';
import * as miMod from './modules/micelect.js';
import * as tablesMod from './modules/tables.js';
import * as quizMod from './modules/quiz.js';
import * as sourcesMod from './modules/sources.js';
import { createCineP7 } from './cine-guion.js';

const ROUTES = [
  { id: 'inicio', mod: homeMod, title: 'Inicio' },
  { id: 'cable', mod: ropeMod, title: 'El cable de acero' },
  { id: 'torsion', mod: layMod, title: 'Torsión y enrollado' },
  { id: 'perrillos', mod: clipMod, title: 'Perrillos y gaza' },
  { id: 'tensores', mod: tensorMod, title: 'Tensores y terminales' },
  { id: 'pesacargas', mod: loadMod, title: 'Pesacargas VK-3' },
  { id: 'parada', mod: stopMod, title: 'Parada TEMP2000' },
  { id: 'accesorios', mod: accMod, title: 'Accesorios W+W' },
  { id: 'especiales', mod: espMod, title: 'Cables especiales' },
  { id: 'micelect', mod: miMod, title: 'Sensores Micelect' },
  { id: 'biblioteca', mod: tablesMod, title: 'Biblioteca técnica' },
  { id: 'reto', mod: quizMod, title: 'Reto' },
  { id: 'fuentes', mod: sourcesMod, title: 'Fuentes' },
];
const MAP = Object.fromEntries(ROUTES.map((r) => [r.id, r]));
const VALID = new Set(ROUTES.map((r) => r.id));
const STAGE_WRAP = {
  cable: 'rope-wrap',
  torsion: 'lay-wrap',
  perrillos: 'clip-wrap',
  tensores: 'tensor-wrap',
  pesacargas: 'load-wrap',
  parada: 'stop-wrap',
  accesorios: 'acc-wrap',
  especiales: 'esp-wrap',
  micelect: 'mi-wrap',
};

// Fase 3: idea clave por módulo (resumen de una frase para fijar lo esencial).
const IDEAS = {
  cable: 'Un cable no es un alambre grueso: es una máquina trenzada de alambre → cordón → cable; la construcción, el sentido de torsión, el arrollamiento y el alma cambian el conjunto.',
  torsion: 'El sentido de torsión del cable, la forma de entrar en el tambor y el sentido de giro no son independientes: si no encajan, las adujas se solapan, se cruzan y aplastan los cordones.',
  perrillos: 'En una gaza, el puente del perrillo apoya sobre el ramal vivo y el estribo en U abraza el ramal muerto; la primera abrazadera va lo más cerca posible del pico del guardacabo y el resto se reparte con separación de 6 a 8·d.',
  tensores: 'El cable no se ata: se muerde con una cuña dentro de una cazoleta y se tensa con un espárrago roscado; cada tensor (TS-10, TS-13, TS-8/AFL) tiene sus cotas y su montaje.',
  pesacargas: 'Un pesacargas evita que el ascensor arranque pasado de peso y avisa al cuadro de maniobra; el VK-3 lo hace con la medición de la carga, el display de cabina, los relés y la función HOLD.',
  parada: 'El TEMP2000 vigila que el limitador de velocidad gire cuando el cuadro da marcha: si los cables patinan o el ascensor no arranca, abre la serie de seguridades y lo para.',
  accesorios: 'El catálogo W+W reúne cubiertas, faldones, buffers, iluminación, cajas de foso, escaleras, señalización y controles: cada pieza tiene su posición y su función en el ascensor.',
  especiales: 'Los cables especiales (altas prestaciones, TYCLIFT, cordones, inoxidables y series especiales) responden a usos concretos: compara construcción, carga y diámetro en las tablas antes de elegir.',
  micelect: 'Los 11 sensores y las 9 centrales y equipos Micelect convierten la carga y el estado del ascensor en señales eléctricas; cada referencia tiene su esquema, especificaciones, cotas y cableado.',
  biblioteca: 'Todas las tablas, fichas y bloques de teoría de los 15 documentos en un solo sitio, con buscador, para consultar mientras trabajas.',
  reto: 'Cada pregunta del reto se explica con su referencia: si fallas, vuelve al módulo correspondiente, revisa el modelo 3D y repite.',
  fuentes: 'Todo lo que ves en la web sale de estos 15 documentos originales; aquí tienes sus miniaturas, páginas y los módulos que los usan.',
};

function mountFoot(id, host) {
  const idx = ROUTES.findIndex((r) => r.id === id);
  const prev = ROUTES[idx - 1];
  const next = ROUTES[idx + 1];
  const idea = IDEAS[id];
  const foot = document.createElement('footer');
  foot.className = 'module-foot';
  foot.innerHTML = `
    ${idea ? `<div class="idea-box"><span class="idea-tag">${icon('cube')} Idea clave</span><p>${idea}</p></div>` : ''}
    <nav class="module-nav" aria-label="Módulos anterior y siguiente">
      ${prev ? `<a class="module-nav-link" href="#/${prev.id}"><small>← Anterior</small><strong>${prev.title}</strong></a>` : '<span class="module-nav-gap" aria-hidden="true"></span>'}
      ${next ? `<a class="module-nav-link module-nav-link--next" href="#/${next.id}"><small>Siguiente →</small><strong>${next.title}</strong></a>` : '<span class="module-nav-gap" aria-hidden="true"></span>'}
    </nav>`;
  host.appendChild(foot);
}

const view = document.getElementById('view');
const nav = document.getElementById('nav');
const scrim = document.getElementById('scrim');
const menuBtn = document.getElementById('menu-btn');

let current = null; // { id, cleanup }
let token = 0;

export function navigate(id) {
  if (!VALID.has(id)) id = 'inicio';
  if (location.hash === `#/${id}`) {
    route();
  } else {
    location.hash = `#/${id}`;
  }
}

export function toast(msg, tone = 'amber') {
  let box = document.getElementById('toast-box');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toast-box';
    box.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none';
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  const color = tone === 'red' ? '#ff5b5b' : tone === 'green' ? '#4fd18b' : '#f5b301';
  t.style.cssText = `padding:9px 16px;border-radius:10px;background:#0d141d;border:1px solid ${color};color:#e6edf5;font:600 13px/1.3 "Segoe UI",system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.55);transition:opacity .3s,transform .3s;opacity:0;transform:translateY(6px)`;
  t.textContent = msg;
  box.appendChild(t);
  requestAnimationFrame(() => {
    t.style.opacity = '1';
    t.style.transform = 'none';
  });
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateY(6px)';
    setTimeout(() => t.remove(), 350);
  }, 2600);
}

function updateNav(id) {
  nav.querySelectorAll('.nav-item').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === id);
  });
  const visited = new Set(store.get('visited', ['inicio']));
  visited.add(id);
  store.set('visited', [...visited]);
  const done = new Set(store.get('done', []));
  nav.querySelectorAll('.nav-item').forEach((a) => {
    const r = a.dataset.route;
    a.classList.toggle('visited', visited.has(r));
    a.classList.toggle('done', done.has(r));
  });
  const total = ROUTES.length;
  const count = ROUTES.filter((r) => visited.has(r.id)).length;
  const fill = document.getElementById('progress-fill');
  const txt = document.getElementById('progress-text');
  if (fill) fill.style.width = `${Math.round((count / total) * 100)}%`;
  if (txt) txt.textContent = `${count} de ${total} módulos visitados · ${done.size} ${done.size === 1 ? 'reto superado' : 'retos superados'}`;
}

function closeNav() {
  document.body.classList.remove('nav-open');
  menuBtn?.setAttribute('aria-expanded', 'false');
}

function showError(title, detail) {
  view.innerHTML = `
    <div class="view-error">
      <h1>${title}</h1>
      <p class="muted" style="margin-bottom:18px">${detail}</p>
      <a class="btn btn--primary" href="#/inicio">Volver al inicio</a>
    </div>`;
}

function cleanupCurrent() {
  if (current?.cleanup) {
    try {
      current.cleanup();
    } catch (e) {
      console.warn('Error al desmontar módulo', e);
    }
  }
  current = null;
}

function showSpinner(id) {
  view.innerHTML = `
    <div style="display:grid;place-items:center;min-height:50vh;color:#64758a">
      <div style="text-align:center">
        <div style="width:34px;height:34px;margin:0 auto 12px;border-radius:50%;border:3px solid #1d2a3a;border-top-color:#f5b301;animation:spin .8s linear infinite"></div>
        <div style="font:600 13px 'Segoe UI',system-ui;letter-spacing:.06em;text-transform:uppercase">Cargando ${MAP[id].title.toLowerCase()}…</div>
      </div>
    </div>`;
  if (!document.getElementById('spin-kf')) {
    const st = document.createElement('style');
    st.id = 'spin-kf';
    st.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
    document.head.appendChild(st);
  }
}

// Monta un módulo en sitio, sin pasar por hashchange: actualiza la ruta con
// replaceState para que la URL coincida con lo que se ve (Cine 2.0).
async function mountInPlace(id, { syncHash = true, spinner = false } = {}) {
  if (!VALID.has(id)) id = 'inicio';
  const my = ++token;
  cleanupCurrent();

  updateNav(id);
  closeNav();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.title = `${MAP[id].title} · Cables 3D`;
  view.style.animation = 'none';
  void view.offsetWidth;
  view.style.animation = '';
  if (!spinner) view.innerHTML = '';
  if (spinner) showSpinner(id);

  const routeDef = MAP[id];
  const mod = routeDef.mod;
  if (my !== token) return false;

  if (spinner) view.innerHTML = '';
  try {
    const cleanup = await mod.mount(view, { navigate, toast, route: id });
    if (my !== token) {
      if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* */ } }
      return false;
    }
    mountFoot(id, view);
    current = { id, cleanup: typeof cleanup === 'function' ? cleanup : cleanup?.dispose };
    if (syncHash) history.replaceState(null, '', `#/${id}`);
    return true;
  } catch (err) {
    console.error(err);
    if (my !== token) return false;
    showError('Algo ha fallado', `El módulo «${routeDef.title}» no pudo iniciarse: ${String(err.message || err)}`);
    return false;
  }
}

async function route() {
  const raw = (location.hash || '#/inicio').replace(/^#\/?/, '').split('?')[0].split('/')[0];
  const id = VALID.has(raw) ? raw : 'inicio';
  if (!VALID.has(raw)) {
    history.replaceState(null, '', '#/inicio');
  }
  await mountInPlace(id, { syncHash: false, spinner: true });
}

export async function show(id) {
  return mountInPlace(id, { syncHash: true });
}

export async function renderInPlace(id) {
  return mountInPlace(id, { syncHash: true });
}

function currentId() {
  return current?.id || null;
}

function getStage() {
  const wrapId = STAGE_WRAP[current?.id];
  if (!wrapId) return null;
  const wrap = document.getElementById(wrapId);
  return wrap?.__stage || null;
}

menuBtn?.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
scrim?.addEventListener('click', closeNav);
nav?.addEventListener('click', (e) => {
  if (e.target.closest('.nav-item')) closeNav();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeNav();
});

window.addEventListener('hashchange', route);

// ---------- Cine 2.0: recorrido guiado sobre las escenas reales ----------
const app = { show, renderInPlace, currentId, getStage, navigate, toast };
window.__CABLES3D = app;

const cine = createCineP7({ app });
window.__CINE = cine;
cine.inject(document.querySelector('.sidebar-foot'), { mode: 'append' });
cine.inject(document.querySelector('.topbar'), { mode: 'append' });

route();
