// ---------------------------------------------------------------------------
// ui.js — utilidades de interfaz compartidas.
// ---------------------------------------------------------------------------
import { getDoc, getMachine } from './data.js';
import { icon } from './icons.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let toastTimer = null;
export function toast(msg, kind = 'info') {
  let host = document.getElementById('toast-root');
  if (!host) { host = document.createElement('div'); host.id = 'toast-root'; document.body.appendChild(host); }
  host.innerHTML = `<div class="toast toast--${kind}">${icon(kind === 'ok' ? 'check' : kind === 'warn' ? 'alert' : 'info', 18)}<span>${msg}</span></div>`;
  clearTimeout(toastTimer);
  requestAnimationFrame(() => host.firstElementChild.classList.add('show'));
  toastTimer = setTimeout(() => {
    const t = host.firstElementChild;
    if (t) { t.classList.remove('show'); setTimeout(() => { host.innerHTML = ''; }, 260); }
  }, 2800);
}

/** Revela elementos .reveal al entrar en pantalla. Devuelve función de limpieza. */
export function setupReveal(root) {
  const els = $$('.reveal', root);
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  els.forEach(e => io.observe(e));
  return () => io.disconnect();
}

/** Enlace discreto a la fuente PDF de un dato. */
export function srcTag(docId, label = null) {
  const d = getDoc(docId);
  if (!d) return '';
  return `<a class="src-tag" href="#/docs/${d.id}" title="Fuente: ${esc(d.title)}">${icon('file', 12)}<span>${esc(label || d.short)}</span></a>`;
}

export function docCard(d, { compact = false } = {}) {
  const m = (d.machines || []).map(id => getMachine(id)).filter(Boolean);
  return `<a class="doc-card ${compact ? 'doc-card--compact' : ''}" href="#/docs/${d.id}">
    <div class="doc-card__cover"><img src="${d.img}" alt="Portada de ${esc(d.short)}" loading="lazy" width="560" height="760"></div>
    <div class="doc-card__body">
      <div class="doc-card__meta"><span class="chip chip--${d.type}">${d.type === 'ficha' ? 'Ficha' : d.type === 'catalogo' ? 'Catálogo' : d.type === 'plano' ? 'Plano' : 'Manual'}</span><span class="muted">${d.pages} pág.</span></div>
      <h3>${esc(d.short)}</h3>
      <p class="doc-card__title">${esc(d.title)}${d.duplicateOf ? ' · <em>duplicado</em>' : ''}</p>
      <div class="doc-card__machines">${m.map(x => `<span class="mini-tag">${esc(x.short)}</span>`).join('')}</div>
    </div>
  </a>`;
}

export function machineCard(m) {
  const model = m.model;
  return `<a class="mcard reveal" href="#/maquina/${m.id}">
    <div class="mcard__thumb">
      <img src="assets/thumbs/${model}.jpg" alt="Modelo 3D del reductor ${esc(m.short)}" loading="lazy" width="640" height="480">
      <span class="mcard__brand">${esc(m.brand)}</span>
      <span class="mcard__count">${m.models.length} modelo${m.models.length > 1 ? 's' : ''} 3D</span>
    </div>
    <div class="mcard__body">
      <h3>${esc(m.name)}</h3>
      <p>${esc(m.tagline)}</p>
      <dl class="mcard__quick">${m.quick.slice(0, 3).map(q => `<div><dt>${esc(q.label)}</dt><dd>${esc(q.value)}</dd></div>`).join('')}</dl>
      <span class="link-arrow">Abrir visor 3D ${icon('arrow-right', 16)}</span>
    </div>
  </a>`;
}

export function paramFromHash(hash, prefix) {
  // extrae query "?x=y" de un hash tipo "#/maquina/m50?model=m50n"
  const i = hash.indexOf('?');
  if (i < 0) return null;
  const p = new URLSearchParams(hash.slice(i + 1));
  return p.get(prefix);
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
export function fmt(n, d = 2) { return Number(n).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); }
export function fmtInt(n) { return Number(n).toLocaleString('es-ES', { maximumFractionDigits: 0 }); }
