// ---------------------------------------------------------------------------
// app.js — Router por hash (GitHub Pages friendly), cabecera, progreso global
// y ciclo de vida de cada página (montar / limpiar visores 3D y listeners).
// ---------------------------------------------------------------------------
import { store } from './store.js';
import { icon } from './icons.js';
import { $ } from './ui.js';
import { homePage } from './pages/home.js';
import { catalogPage } from './pages/catalog.js';
import { machinePage, notFoundPage } from './pages/machine.js';
import { comparePage } from './pages/compare.js';
import { learnPage } from './pages/learn.js';
import { lessonPage } from './pages/lesson.js';
import { libraryPage } from './pages/library.js';
import { docPage } from './pages/doc.js';
import { progressPage } from './pages/progress.js';
import { aboutPage } from './pages/about.js';
import { createCineP8 } from './cine-guion.js';

const app = $('#app');
const header = $('#site-header');
const navToggle = $('#nav-toggle');
const nav = $('#main-nav');

let cleanup = () => {};
let currentPath = null;
let lastKey = null;

// ------------------------------------------------------------- router
function parseHash() {
  let h = location.hash || '';
  if (!h || h === '#' || !h.startsWith('#/')) return { path: '/', query: new URLSearchParams(), raw: h };
  h = h.slice(1);
  const qi = h.indexOf('?');
  const rawPath = qi >= 0 ? h.slice(0, qi) : h;
  const query = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '');
  let path = rawPath.replace(/\/+$/, '');
  if (!path) path = '/';
  return { path, query, raw: location.hash };
}

function resolve(path, query) {
  const seg = path.split('/').filter(Boolean).map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  if (seg.length === 0) return homePage();
  if (seg.length === 1) {
    switch (seg[0]) {
      case 'maquinas': return catalogPage();
      case 'comparar': return comparePage();
      case 'ruta': return learnPage();
      case 'docs': return libraryPage();
      case 'progreso': return progressPage();
      case 'proyecto': return aboutPage();
      default: return notFoundPage(`La página «${seg[0]}» no existe en el aula.`);
    }
  }
  if (seg.length === 2) {
    if (seg[0] === 'maquina') return machinePage({ id: seg[1], query });
    if (seg[0] === 'leccion') return lessonPage({ id: seg[1] });
    if (seg[0] === 'docs') return docPage({ id: seg[1] });
  }
  return notFoundPage();
}

function updateNav(page) {
  document.querySelectorAll('#main-nav a[data-nav]').forEach(a => {
    const on = a.dataset.nav === page.nav;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

function updateProgressPill() {
  const ov = store.overall();
  const fill = $('#progress-pill-fill');
  const txt = $('#progress-pill-txt');
  const pill = $('#progress-pill');
  if (fill) fill.style.width = ov.pct + '%';
  if (txt) txt.textContent = `${ov.done}/${ov.total}`;
  if (pill) {
    pill.setAttribute('aria-label', `Progreso del aula: ${ov.done} de ${ov.total} lecciones superadas (${ov.pct} %)`);
    pill.title = `${ov.done} de ${ov.total} lecciones superadas · ${ov.pct} %`;
  }
}

function closeMenu() {
  if (!header || !header.classList.contains('is-open')) return;
  header.classList.remove('is-open');
  document.body.classList.remove('nav-open');
  if (navToggle) { navToggle.setAttribute('aria-expanded', 'false'); navToggle.setAttribute('aria-label', 'Abrir menú'); }
}

function errorView(err) {
  console.error('Error al renderizar la página:', err);
  return {
    title: 'Error', nav: '',
    html: `<section class="section"><div class="container notfound">
      <span class="nf__code">!</span>
      <h1>Algo se ha torcido al cargar esta página</h1>
      <p>Puede ser un problema puntual del navegador o de la ruta. Prueba a recargar o vuelve al inicio.</p>
      <pre class="error-pre">${String(err && err.message ? err.message : err).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>
      <div class="hero__cta"><a class="btn btn--primary" href="#/">${icon('home', 16)} Volver al inicio</a><button type="button" class="btn btn--ghost" onclick="location.reload()">${icon('rotate', 16)} Recargar</button></div>
    </div></section>`,
  };
}

function render(force = false) {
  const { path, query, raw } = parseHash();
  // Ignora hashes que no son rutas (p. ej. #app del enlace de salto)
  if (raw && raw !== '#' && !raw.startsWith('#/')) return;
  // Evita re-render si es la misma ruta y no se fuerza (salvo que el hash haya cambiado de query)
  const key = raw || '#/';
  if (!force && key === lastKey) return;

  const samePath = currentPath === path;
  const scrollBefore = window.scrollY;

  closeMenu();
  try { cleanup(); } catch (err) { console.warn('cleanup:', err); }
  cleanup = () => {};

  let page;
  try {
    page = resolve(path, query) || notFoundPage();
  } catch (err) {
    page = errorView(err);
  }

  try {
    document.title = page.title ? `${page.title} · REDUCTOR·3D` : 'REDUCTOR·3D — Aula interactiva de maquinaria de elevación';
    updateNav(page);
    app.innerHTML = page.html;
    app.classList.remove('page-enter');
    // fuerza reinicio de la animación de entrada
    void app.offsetWidth;
    app.classList.add('page-enter');
    if (typeof page.mount === 'function') {
      const c = page.mount(app);
      cleanup = typeof c === 'function' ? c : () => {};
    }
  } catch (err) {
    const ev = errorView(err);
    app.innerHTML = ev.html;
    cleanup = () => {};
  }

  lastKey = key;
  document.body.classList.add('app-ready');
  updateProgressPill();

  if (samePath) {
    window.scrollTo(0, scrollBefore);
  } else {
    window.scrollTo(0, 0);
    currentPath = path;
  }
  // pequeño retardo para no robar el foco en la carga inicial
}

// ------------------------------------------------------------- eventos
window.addEventListener('hashchange', () => render());
window.addEventListener('app:refresh', () => render(true));
store.subscribe(updateProgressPill);

document.addEventListener('click', e => {
  // Enlace de salto: mueve el foco al contenido sin tocar el hash
  const skip = e.target.closest('.skip-link');
  if (skip) {
    e.preventDefault();
    app.focus({ preventScroll: false });
    return;
  }
  // Cierra el menú móvil al navegar
  const navLink = e.target.closest('#main-nav a');
  if (navLink) closeMenu();
  // Marca de la casa: si ya estamos en inicio, sube arriba
  const brand = e.target.closest('a.brand[href="#/"]');
  if (brand && parseHash().path === '/') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = !header.classList.contains('is-open');
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

let lastScroll = -1;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if ((y > 10) !== (lastScroll > 10)) {
    header.classList.toggle('is-scrolled', y > 10);
    lastScroll = y;
  }
}, { passive: true });

window.addEventListener('pagehide', () => { try { cleanup(); } catch {} });

// ------------------------------------------------------------- Cine 2.0
const cine = createCineP8();
window.__CINE = cine;
window.__P8 = {
  get viewer() { return window.__P8_HERO || null; },
  get cine() { return cine; },
  get shots() { return cine.shots; },
  get adapter() { return cine._adapter; },
  get state() { return cine.getState(); },
};
const headerActions = document.querySelector('.header-actions');
if (headerActions) cine.inject(headerActions, { mode: 'before', anchor: document.getElementById('progress-pill') });

// ------------------------------------------------------------- arranque
render();
