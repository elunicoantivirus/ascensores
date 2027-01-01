// Utilidades de interfaz: creación de DOM, tablas, controles segmentados,
// sliders, iconos y almacenamiento local.

export const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Formatea números con coma decimal española. */
export function num(v, digits) {
  if (v == null || v === '' || Number.isNaN(Number(v))) return String(v ?? '');
  const n = Number(v);
  const s = digits == null ? (Number.isInteger(n) ? String(n) : n.toFixed(Math.min(3, (String(n).split('.')[1] || '').length)).replace('.', ',')) : n.toFixed(digits).replace('.', ',');
  return s;
}

/** Separador de miles con punto (para tablas). */
export function miles(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const [a, b] = (Number.isInteger(n) ? String(n) : String(+n.toFixed(2))).split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '');
}

export const fmtBool = (v) => (v ? 'Sí' : 'No');

/* ------------------------------------------------------------------ */
/*  Iconos SVG                                                          */
/* ------------------------------------------------------------------ */

const ICONS = {
  cube: '<path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2L12 2.5z" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/><path d="M12 12l8.5-4.8M12 12v9.5M12 12L3.5 7.2" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M7 4.8v14.4L19.5 12 7 4.8z" fill="currentColor"/>',
  pause: '<path d="M7 4.5h3.4v15H7zM13.6 4.5H17v15h-3.4z" fill="currentColor"/>',
  eye: '<path d="M2.5 12s3.6-6.5 9.5-6.5S21.5 12 21.5 12s-3.6 6.5-9.5 6.5S2.5 12 2.5 12z" stroke="currentColor" stroke-width="1.7" fill="none"/><circle cx="12" cy="12" r="2.7" stroke="currentColor" stroke-width="1.7" fill="none"/>',
  hand: '<path d="M8.5 12V5.2a1.4 1.4 0 0 1 2.8 0V10m0-5.2a1.4 1.4 0 0 1 2.8 0V10m0-4.2a1.4 1.4 0 0 1 2.8 0V11m0-2.6a1.4 1.4 0 0 1 2.8 0v5.4c0 4-2.6 7.2-6.8 7.2-3 0-4.8-1.4-6.4-4.2l-2.4-4.3a1.5 1.5 0 0 1 2.5-1.6l1.9 2.3" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  warn: '<path d="M12 3.5L22 20H2L12 3.5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M12 9.5v4.6M12 16.8v.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  check: '<path d="M4.5 12.5l5 5 10-11" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<path d="M4 5.5c2.7-1.2 5.3-1.2 8 0 2.7-1.2 5.3-1.2 8 0V19c-2.7-1.2-5.3-1.2-8 0-2.7-1.2-5.3-1.2-8 0V5.5zM12 5.5V19" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/>',
};

export const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ------------------------------------------------------------------ */
/*  Cabecera de vista                                                   */
/* ------------------------------------------------------------------ */

export function viewHead({ num, kicker, title, lead, source, tone = '' }) {
  return `
    <header class="view-head">
      <div class="kicker ${tone === 'teal' ? 'kicker--teal' : ''}">${esc(kicker)}${num ? ` · Módulo ${esc(num)}` : ''}</div>
      <h1>${title}</h1>
      ${lead ? `<p class="view-lead">${lead}</p>` : ''}
      ${source ? `<span class="source-chip">Fuente: <b>${esc(source)}</b></span>` : ''}
    </header>`;
}

/* ------------------------------------------------------------------ */
/*  Tablas                                                              */
/* ------------------------------------------------------------------ */

/**
 * Construye una tabla a partir de { cols, rows }.
 * opts.numeric: índices de columnas numéricas (o 'all-but-first').
 * opts.focusRow: índice (o predicado row => bool) a resaltar.
 * opts.caption, opts.maxHeight (clase table-scroll)
 */
export function buildTable(spec, opts = {}) {
  const { cols, rows, caption, source } = spec;
  const wrap = h('<div class="table-wrap"></div>');
  if (opts.maxHeight) wrap.classList.add('table-scroll');
  if (opts.textWrap) wrap.classList.add('table-wrap--wrap');
  const table = document.createElement('table');
  table.className = 'data';
  const thead = document.createElement('thead');
  const trh = document.createElement('tr');
  cols.forEach((c, i) => {
    const th = document.createElement('th');
    th.textContent = c;
    if (typeof c === 'string' && /^(Ø|Sección|Rotura|Peso|Carga|Par|Nº|L\d|d\d|Ø )/.test(c)) th.classList.add('num');
    if (opts.numeric != null) {
      if (opts.numeric === 'num') { if (i > 0 && typeof rows[0]?.[i] === 'number') th.classList.add('num'); }
      else if (Array.isArray(opts.numeric) && opts.numeric.includes(i)) th.classList.add('num');
    }
    trh.appendChild(th);
  });
  thead.appendChild(trh);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  rows.forEach((r, ri) => {
    const tr = document.createElement('tr');
    const focus = typeof opts.focusRow === 'function' ? opts.focusRow(r, ri) : opts.focusRow === ri;
    if (focus) tr.classList.add('is-focus');
    r.forEach((cell, ci) => {
      const td = document.createElement('td');
      td.textContent = typeof cell === 'number' ? miles(cell) : cell;
      if (typeof cell === 'number') td.classList.add('num');
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  if (caption || source) {
    const cap = document.createElement('caption');
    cap.textContent = caption || `Fuente: ${source}`;
    table.appendChild(cap);
  }
  wrap.appendChild(table);
  return wrap;
}

/* ------------------------------------------------------------------ */
/*  Controles                                                           */
/* ------------------------------------------------------------------ */

/**
 * Crea un grupo de botones segmentados.
 * options: [{ value, label, sub }]
 */
export function buildSeg({ options, value, onChange, label, id, cls = '', ariaLabel }) {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  if (label) {
    const lab = document.createElement('div');
    lab.className = 'field-label';
    lab.innerHTML = `<span>${esc(label)}</span>`;
    wrap.appendChild(lab);
  }
  const seg = document.createElement('div');
  seg.className = `seg ${cls}`;
  if (ariaLabel) seg.setAttribute('role', 'group');
  if (ariaLabel) seg.setAttribute('aria-label', ariaLabel);
  const btns = new Map();
  options.forEach((o) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}`;
    b.setAttribute('aria-pressed', String(o.value === value));
    b.dataset.value = o.value;
    if (id) b.id = `${id}-${o.value}`;
    b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true' && !o.retrigger) return;
      setValue(o.value);
      onChange?.(o.value);
    });
    seg.appendChild(b);
    btns.set(o.value, b);
  });
  wrap.appendChild(seg);
  function setValue(v) {
    for (const [k, b] of btns) b.setAttribute('aria-pressed', String(k === v));
  }
  function setDisabled(v, dis) {
    const b = btns.get(v);
    if (b) b.disabled = !!dis;
  }
  function setLabel(v, label2, sub2) {
    const b = btns.get(v);
    if (!b) return;
    b.innerHTML = `${esc(label2)}${sub2 ? `<small>${esc(sub2)}</small>` : ''}`;
  }
  return Object.assign(wrap, { setValue, setDisabled, setLabel, buttons: btns });
}

/** Slider con etiqueta, salida numérica y relleno de progreso. */
export function buildSlider({ label, min, max, step = 1, value, format, onInput, help, id }) {
  const wrap = document.createElement('label');
  wrap.className = 'field';
  if (id) wrap.htmlFor = id;
  const lab = document.createElement('div');
  lab.className = 'field-label';
  const span = document.createElement('span');
  span.textContent = label;
  const out = document.createElement('output');
  lab.append(span, out);
  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.step = step;
  input.value = value;
  if (id) input.id = id;
  const paint = () => {
    const pct = ((input.value - min) / (max - min)) * 100;
    input.style.setProperty('--pct', `${pct}%`);
    out.textContent = format ? format(Number(input.value)) : String(input.value);
  };
  input.addEventListener('input', () => {
    paint();
    onInput?.(Number(input.value));
  });
  paint();
  wrap.append(lab, input);
  if (help) {
    const hp = document.createElement('div');
    hp.className = 'field-help';
    hp.textContent = help;
    wrap.appendChild(hp);
  }
  return Object.assign(wrap, {
    set(v) {
      input.value = v;
      paint();
    },
  });
}

/** Interruptor con etiqueta. */
export function buildSwitch({ label, sub, checked = false, onChange, id }) {
  const lab = document.createElement('label');
  lab.className = 'switch';
  lab.innerHTML = `<span><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</span><input type="checkbox" ${checked ? 'checked' : ''}><span class="switch-track"></span>`;
  const input = lab.querySelector('input');
  if (id) input.id = id;
  input.addEventListener('change', () => onChange?.(input.checked));
  return lab;
}

/** Panel con cabecera. */
export function panel({ title, body = '', cls = '', actions = '' }) {
  return h(`<section class="panel ${cls}">
    ${title ? `<div class="panel-head"><div class="panel-title">${title}</div>${actions}</div>` : ''}
    <div class="panel-body">${body}</div>
  </section>`);
}

/* ------------------------------------------------------------------ */
/*  Almacenamiento local                                                */
/* ------------------------------------------------------------------ */

const PREFIX = 'cables3d:';
const mem = {};

export const store = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return key in mem ? mem[key] : fallback;
    }
  },
  set(key, value) {
    mem[key] = value;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* almacenamiento no disponible */
    }
  },
};

/* ------------------------------------------------------------------ */
/*  Animación numérica ligera (independiente de WebGL)                  */
/* ------------------------------------------------------------------ */

export function animateValue({ from = 0, to = 1, dur = 600, ease = (t) => 1 - Math.pow(1 - t, 3), onUpdate, onDone }) {
  const start = performance.now();
  let raf = 0;
  let dead = false;
  const step = (now) => {
    if (dead) return;
    const k = Math.min(1, (now - start) / dur);
    onUpdate?.(from + (to - from) * ease(k), k);
    if (k < 1) raf = requestAnimationFrame(step);
    else onDone?.();
  };
  raf = requestAnimationFrame(step);
  return { cancel() { dead = true; cancelAnimationFrame(raf); } };
}

export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
