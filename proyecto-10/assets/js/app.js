// NÉUMA · orquestación de la página: navegación, ruta, reto, fuentes y arranque del laboratorio.
import { QUIZ, MODULES } from './data.js';
import {
  routeHTML, modelCardsHTML, specTableHTML, docNotesHTML, companyHTML,
  sourceFiltersHTML, sourceGridHTML, modalHTML,
  quizCardHTML, quizSideStats
} from './content.js';
import { SOURCES } from './data.js';
import { progress, commit, resetAll, resetQuiz, doneCount, subscribe } from './store.js';
import { createLab } from './lab-controller.js';
import { Hero3D } from './hero.js';
import { createCineP10 } from './cine-guion.js';

const $ = id => document.getElementById(id);
const PILL_CIRC = 69.12;
let controller = null;

/* ------------------------------------------------------------------ */
/* Aviso flotante (toast)                                              */
/* ------------------------------------------------------------------ */
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3000);
}

/* ------------------------------------------------------------------ */
/* Cabecera, barra de scroll y menú móvil                              */
/* ------------------------------------------------------------------ */
function initChrome() {
  const header = $('siteHeader');
  const bar = $('scrollProgress');
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = `${max > 0 ? Math.max(0, Math.min(100, (y / max) * 100)) : 0}%`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  const btn = $('menuToggle'), nav = $('siteNav');
  if (!btn || !nav) return;
  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-open') && !e.target.closest('#siteNav') && !e.target.closest('#menuToggle')) setOpen(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setOpen(false); });
}

/* ------------------------------------------------------------------ */
/* Hero 3D                                                             */
/* ------------------------------------------------------------------ */
function initHero() {
  try {
    new Hero3D($('heroCanvas'), {
      pressure: $('heroPressure'),
      gauge: $('heroGaugeBar'),
      floor: $('heroFloor')
    });
  } catch (err) {
    console.warn('[Néuma] El hero 3D no está disponible:', err);
    const frame = $('heroCanvas') ? $('heroCanvas').parentElement : null;
    if (frame) frame.classList.add('hero-fallback');
  }
}

/* ------------------------------------------------------------------ */
/* Ruta de aprendizaje y progreso                                      */
/* ------------------------------------------------------------------ */
function renderRoute() {
  const g = $('routeGrid');
  if (g) g.innerHTML = routeHTML(progress);
}

function updateProgressUI() {
  const done = doneCount(), total = MODULES.length;
  const pill = $('pillValue');
  if (pill) pill.style.strokeDashoffset = String(PILL_CIRC * (1 - done / total));
  const pl = $('progressLabel');
  if (pl) pl.textContent = `${done}/${total}`;
  const rpt = $('routeProgressText');
  if (rpt) rpt.textContent = `${done} de ${total} módulos`;
  const bar = $('routeProgressBar');
  if (bar) bar.style.width = `${(done / total) * 100}%`;
  renderRoute();
  if (controller) controller.refreshProgress();
}

function initRoute() {
  const grid = $('routeGrid');
  if (!grid) return;
  const open = card => { if (card) controller.openMode(card.dataset.mode, { scroll: true, reset: true }); };
  grid.addEventListener('click', e => open(e.target.closest('.route-card')));
  grid.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.route-card');
    if (!card) return;
    e.preventDefault();
    open(card);
  });

  const btn = $('resetProgress');
  if (btn) {
    let armTimer = 0;
    const disarm = () => { delete btn.dataset.armed; btn.textContent = 'Reiniciar avance'; };
    btn.addEventListener('click', () => {
      if (btn.dataset.armed === '1') {
        clearTimeout(armTimer); disarm();
        resetAll();
        toast('Progreso reiniciado · módulos y reto a cero');
        return;
      }
      btn.dataset.armed = '1';
      btn.textContent = '¿Seguro? Pulsa otra vez';
      armTimer = setTimeout(disarm, 3200);
    });
  }
}

/* ------------------------------------------------------------------ */
/* Modelos: botones de las fichas                                      */
/* ------------------------------------------------------------------ */
function initModels() {
  const grid = $('modelGrid');
  if (grid) {
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      if (btn.dataset.act === 'open-model' && btn.dataset.model) controller.launchModel(btn.dataset.model);
      else if (btn.dataset.act === 'compare-models') controller.openCompare();
    });
  }
  const cmp = $('compareModelsBtn');
  if (cmp) cmp.addEventListener('click', () => controller.openCompare());
}

/* ------------------------------------------------------------------ */
/* Reto del técnico                                                    */
/* ------------------------------------------------------------------ */
function renderQuiz() {
  const card = $('quizCard');
  if (!card) return;
  card.innerHTML = quizCardHTML(progress.quiz);
  const st = quizSideStats(progress.quiz);
  const score = $('quizScore'); if (score) score.textContent = String(st.correct);
  const ring = $('quizRing'); if (ring) ring.style.setProperty('--p', String(st.p));
  const rank = $('quizRank'); if (rank) rank.textContent = st.rank;
  const rt = $('quizRankText'); if (rt) rt.textContent = st.rankText;
}

function answerQuiz(k) {
  const idx = progress.quiz.index;
  if (idx < 0 || idx >= QUIZ.length) return;
  if (progress.quiz.answers[idx] !== null && progress.quiz.answers[idx] !== undefined) return;
  if (!(k >= 0 && k < QUIZ[idx].options.length)) return;
  progress.quiz.answers[idx] = k;
  commit();
}

function nextQuiz() {
  const q = progress.quiz;
  if (q.index < 0 || q.index > QUIZ.length) return;
  if (q.index < QUIZ.length && (q.answers[q.index] === null || q.answers[q.index] === undefined)) return;
  q.index = Math.min(QUIZ.length, q.index + 1);
  commit();
}

function initQuiz() {
  const card = $('quizCard');
  if (card) {
    card.addEventListener('click', e => {
      const opt = e.target.closest('[data-qopt]');
      if (opt) { answerQuiz(parseInt(opt.dataset.qopt, 10)); return; }
      const act = e.target.closest('[data-qact]');
      if (!act) return;
      if (act.dataset.qact === 'next') nextQuiz();
      else if (act.dataset.qact === 'reset') { resetQuiz(); toast('Reto reiniciado'); }
    });
  }
  const rst = $('quizReset');
  if (rst) rst.addEventListener('click', () => { resetQuiz(); toast('Reto reiniciado'); });

  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const modal = $('sourceModal');
    if (modal && modal.hasAttribute('open')) return;
    const t = e.target;
    const tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
    const reto = $('reto');
    if (!reto) return;
    const r = reto.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (!(r.top < vh * 0.72 && r.bottom > vh * 0.28)) return;
    const idx = progress.quiz.index;
    if (idx < 0 || idx >= QUIZ.length) return;
    const q = QUIZ[idx];
    const answered = progress.quiz.answers[idx] !== null && progress.quiz.answers[idx] !== undefined;
    if (!answered) {
      let k = -1;
      if (/^[1-9]$/.test(e.key)) k = parseInt(e.key, 10) - 1;
      else if (/^[a-eA-E]$/.test(e.key)) k = e.key.toLowerCase().charCodeAt(0) - 97;
      if (k >= 0 && k < q.options.length) { e.preventDefault(); answerQuiz(k); }
      return;
    }
    if (e.key === 'Enter' && !(t && t.closest && t.closest('button, a'))) { e.preventDefault(); nextQuiz(); }
  });
}

/* ------------------------------------------------------------------ */
/* Biblioteca de fuentes y modal                                       */
/* ------------------------------------------------------------------ */
let sourceFilter = 'all';

function renderSources() {
  const f = $('sourceFilters'), g = $('sourceGrid');
  if (f) f.innerHTML = sourceFiltersHTML(sourceFilter);
  if (g) g.innerHTML = sourceGridHTML(sourceFilter);
}

function stopModalMedia() {
  const body = $('modalBody');
  if (!body) return;
  body.querySelectorAll('video').forEach(v => {
    try { v.pause(); v.removeAttribute('src'); v.load(); } catch (err) { /* noop */ }
  });
  body.innerHTML = '';
}

function initSources() {
  const filters = $('sourceFilters'), grid = $('sourceGrid');
  if (filters) {
    filters.addEventListener('click', e => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      sourceFilter = b.dataset.filter;
      renderSources();
      const again = filters.querySelector(`[data-filter="${sourceFilter}"]`);
      if (again) again.focus({ preventScroll: true });
    });
  }
  const modal = $('sourceModal'), body = $('modalBody'), closeBtn = $('modalClose');
  if (!grid || !modal || !body) return;
  grid.addEventListener('click', e => {
    const card = e.target.closest('.source-card');
    if (!card) return;
    const src = SOURCES.find(s => s.id === card.dataset.src);
    if (!src) return;
    body.innerHTML = modalHTML(src);
    if (typeof modal.showModal === 'function') {
      if (modal.open) modal.close();
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
  });
  const close = () => {
    if (typeof modal.close === 'function' && modal.open) modal.close();
    else { modal.removeAttribute('open'); stopModalMedia(); }
  };
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  modal.addEventListener('cancel', () => { stopModalMedia(); });
  modal.addEventListener('close', () => { stopModalMedia(); });
}

/* ------------------------------------------------------------------ */
/* Laboratorio: eventos y arranque diferido                            */
/* ------------------------------------------------------------------ */
function initLab() {
  controller = createLab({ toast });
  controller.previewChrome();

  const tabs = $('modeTabs');
  if (tabs) {
    tabs.addEventListener('click', e => {
      const b = e.target.closest('[data-mode]');
      if (b) controller.openMode(b.dataset.mode, { reset: true });
    });
  }
  const next = $('guideNext'); if (next) next.addEventListener('click', () => controller.nextStep());
  const prev = $('guidePrev'); if (prev) prev.addEventListener('click', () => controller.prevStep());
  const dots = $('guideDots');
  if (dots) {
    dots.addEventListener('click', e => {
      const d = e.target.closest('[data-i]');
      if (d) controller.goToStep(parseInt(d.dataset.i, 10));
    });
  }
  const side = $('labSide');
  if (side) side.addEventListener('click', e => controller.onSideClick(e.target));
  const tools = $('stageTools');
  if (tools) tools.addEventListener('click', e => controller.onToolClick(e.target));

  const stage = $('labStage');
  if (!stage) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(en => en.isIntersecting)) { io.disconnect(); controller.boot(); }
    }, { rootMargin: '420px 0px' });
    io.observe(stage);
  } else {
    controller.boot();
  }
}

/* ------------------------------------------------------------------ */
/* Arranque                                                            */
/* ------------------------------------------------------------------ */
function start() {
  initChrome();
  initHero();

  const mg = $('modelGrid'); if (mg) mg.innerHTML = modelCardsHTML();
  const st = $('specTable'); if (st) st.innerHTML = specTableHTML();
  const dn = $('docNotes'); if (dn) dn.innerHTML = docNotesHTML();
  const cg = $('companyGrid'); if (cg) cg.innerHTML = companyHTML();
  renderSources();
  renderRoute();
  renderQuiz();

  initRoute();
  initModels();
  initQuiz();
  initSources();
  initLab();

  subscribe(() => { updateProgressUI(); renderQuiz(); });
  updateProgressUI();
  renderQuiz();

  // Clase lista para pruebas y depuración manual
  document.documentElement.classList.add('neuma-ready');
  window.__neuma = { controller, toast };

  // ---------- Cine 2.0: recorrido guiado con escena real y controles reales ----------
  const cine = createCineP10();
  window.__CINE = cine;
  const headerRight = document.querySelector('.header-right');
  if (headerRight) cine.inject(headerRight, { mode: 'before', anchor: document.getElementById('headerProgress') });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
