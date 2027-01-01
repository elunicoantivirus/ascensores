// ---------------------------------------------------------------------------
// widgets.js — Widgets interactivos de las lecciones.
//   viewer-s38 : visor 3D con panel de pieza, rayos X, despiece y captura
//   calc       : calculadora de v = π·D·n / (60·i)
//   oil        : selector mineral / sintético con intervalos de cambio
//   diorama    : simulador del hueco (diorama.js)
//   torque, backlash, chooser → widgets-tools.js
// ---------------------------------------------------------------------------
import { MODELS_META, getPartInfo, getDoc } from './data.js';
import { icon } from './icons.js';
import { esc, toast, srcTag } from './ui.js';
import { Viewer3D } from './viewer.js';
import { Diorama } from './diorama.js';
import { mountTorque, mountBacklash, mountChooser } from './widgets-tools.js';

const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

// =========================================================== visor S38
function mountViewerLite(el, height = 440) {
  const meta = MODELS_META.s38;
  el.innerHTML = `
    <div class="lw">
      <div class="lw__bar">
        <div class="lw__group" role="group" aria-label="Vistas de cámara">
          <button type="button" class="tgl" data-cam="iso">Iso</button>
          <button type="button" class="tgl" data-cam="front">Frente</button>
          <button type="button" class="tgl" data-cam="side">Lado</button>
          <button type="button" class="tgl" data-cam="top">Planta</button>
        </div>
        <div class="lw__group" role="group" aria-label="Modos del visor">
          <button type="button" class="tgl" data-tog="xray" aria-pressed="false">${icon('eye', 14)} Rayos X</button>
          <button type="button" class="tgl is-on" data-tog="labels" aria-pressed="true">${icon('tag', 14)} Etiquetas</button>
          <button type="button" class="tgl is-on" data-tog="autoRotate" aria-pressed="true">${icon('rotate', 14)} Giro</button>
        </div>
        <label class="lw__explode">
          <span>Despiece</span>
          <input type="range" min="0" max="100" step="1" value="0" aria-label="Despiece">
          <b>0 %</b>
        </label>
        <div class="lw__group lw__group--end">
          <button type="button" class="tgl" data-act="shot" title="Descargar captura PNG">${icon('camera', 14)} Captura</button>
          <button type="button" class="tgl" data-act="full" title="Pantalla completa">${icon('maximize', 14)} Pantalla</button>
        </div>
      </div>
      <div class="lw__body">
        <div class="lw__stage" style="height:${height}px"></div>
        <aside class="lw__panel" aria-live="polite"></aside>
      </div>
      <div class="lw__parts" role="group" aria-label="Piezas del S38"></div>
    </div>`;

  const wrap = el.querySelector('.lw');
  const stage = el.querySelector('.lw__stage');
  const panel = el.querySelector('.lw__panel');
  const partsEl = el.querySelector('.lw__parts');
  const explodeLabel = el.querySelector('.lw__explode b');
  const explodeInput = el.querySelector('.lw__explode input');

  const partName = id => getPartInfo('s38', id).name;

  const defaultPanel = () => {
    panel.innerHTML = `
      <div class="lw__default">
        <span class="lw__eyebrow">${icon('search', 14)} Anatomía interactiva</span>
        <h4>Explora el S38 por dentro</h4>
        <p>Haz clic en una pieza del modelo, en una etiqueta o en los botones de abajo. Activa <strong>Rayos X</strong> para ver la corona y el tornillo sinfín dentro del cárter, y mueve el <strong>despiece</strong> para separar las partes.</p>
        <ul class="lw__tips">
          <li>${icon('mouse', 14)} Arrastra para girar · rueda para acercar</li>
          <li>${icon('eye', 14)} Rayos X vuelve translúcida la carcasa</li>
          <li>${icon('gear', 14)} La máquina gira con la relación 1/55</li>
        </ul>
      </div>`;
  };

  const showPart = (partId, info) => {
    if (!partId || !info) { defaultPanel(); return; }
    const docId = info.doc && getDoc(info.doc) ? info.doc : null;
    panel.innerHTML = `
      <div class="lw__part">
        <span class="lw__eyebrow">${icon(info.icon || 'box', 14)} ${esc(info.role || 'Pieza')}</span>
        <h4>${esc(info.name)}</h4>
        <p>${esc(info.desc || '')}</p>
        <dl class="lw__dl">
          <div><dt>${icon('gear', 13)} Qué hace</dt><dd>${esc(info.fn || '')}</dd></div>
          <div><dt>${icon('file', 13)} Dato de manual</dt><dd>${esc(info.data || '')}</dd></div>
        </dl>
        <p class="lw__tip">${icon('lightbulb', 14)} <span>${esc(info.tip || '')}</span></p>
        ${docId ? srcTag(docId) : ''}
      </div>`;
    partsEl.querySelectorAll('[data-part]').forEach(b => b.classList.toggle('is-active', b.dataset.part === partId));
  };

  let viewer;
  try {
    viewer = new Viewer3D(stage, {
      model: 's38', labels: true, autoRotate: true, running: true, hint: 'Clic en una pieza para inspeccionarla',
      onState: st => {
        el.querySelectorAll('[data-tog]').forEach(b => {
          const on = !!st[b.dataset.tog];
          b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
        });
      },
      onSelect: (pid, info) => showPart(pid, info),
    });
  } catch (err) {
    console.error(err);
    stage.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo iniciar el visor 3D (WebGL no disponible).</p></div>`;
    return () => {};
  }

  partsEl.innerHTML = meta.parts.map(id => `<button type="button" class="chip-btn" data-part="${id}">${esc(partName(id))}</button>`).join('');
  defaultPanel();

  const onClick = e => {
    const cam = e.target.closest('[data-cam]');
    if (cam) { viewer.cameraPreset(cam.dataset.cam); return; }
    const tog = e.target.closest('[data-tog]');
    if (tog) {
      const k = tog.dataset.tog;
      const on = !tog.classList.contains('is-on');
      if (k === 'xray') viewer.setXray(on);
      else if (k === 'labels') viewer.setLabels(on);
      else if (k === 'autoRotate') viewer.setAutoRotate(on);
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act) {
      if (act.dataset.act === 'shot') {
        try {
          const url = viewer.screenshot();
          const a = document.createElement('a');
          a.href = url; a.download = 'reductor-s38.png';
          document.body.appendChild(a); a.click(); a.remove();
          toast('Captura del S38 descargada en PNG', 'ok');
        } catch { toast('No se pudo generar la captura', 'warn'); }
      } else if (act.dataset.act === 'full') {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => toast('El navegador no permite pantalla completa aquí', 'warn'));
        else toast('Pantalla completa no disponible', 'warn');
      }
      return;
    }
    const pt = e.target.closest('[data-part]');
    if (pt) {
      const id = pt.dataset.part;
      const next = viewer.selected === id ? null : id;
      viewer.selectPart(next, { source: 'chip', toggle: false });
    }
  };
  el.addEventListener('click', onClick);
  const onInput = e => {
    if (e.target === explodeInput) {
      const v = Number(explodeInput.value);
      viewer.setExplode(v / 100);
      explodeLabel.textContent = v + ' %';
    }
  };
  el.addEventListener('input', onInput);

  return () => {
    el.removeEventListener('click', onClick);
    el.removeEventListener('input', onInput);
    try { viewer.dispose(); } catch {}
  };
}

// ======================================================= calculadora v
const CALC_PRESETS = [
  { id: 's38', label: 'S38 · 1/55 · Ø400', D: 400, n: 1500, i: 55, ficha: 0.57, doc: 'ficha-s38', note: 'v = π · 0,400 · 1.500 / (60 · 55) = 0,571 m/s → la ficha tabula 0,57 m/s.' },
  { id: 'lince', label: 'Lince · 1/37 · Ø360', D: 360, n: 1500, i: 37, ficha: 0.76, doc: 'ficha-lince', note: 'v = π · 0,360 · 1.500 / (60 · 37) = 0,764 m/s → la ficha tabula 0,76 m/s.' },
  { id: 's58', label: 'S58 · 1/39 · Ø480', D: 480, n: 1500, i: 39, ficha: 0.96, doc: 'ficha-s58', note: 'La ficha tabula 0,96 m/s con motor de 1.500 rpm; con 1.500,0 rpm exactas la fórmula da 0,967 m/s. La diferencia es el deslizamiento real del motor asíncrono (~1.490 rpm).' },
  { id: 'm50p', label: 'M50P · 1/53 · Ø250', D: 250, n: 1500, i: 53, ficha: 0.37, doc: 'ficha-m50', note: 'v = π · 0,250 · 1.500 / (60 · 53) = 0,370 m/s → la ficha tabula 0,37 m/s (polea 1:1 con VVVF, 4 polos).' },
];

function mountCalc(el) {
  let D = 400, n = 1500, i = 55, presetId = 's38';
  el.innerHTML = `
    <div class="wbox calc">
      <div class="wbox__head">
        <div class="wbox__title">${icon('calculator', 18)} Calculadora de velocidad de cabina</div>
        <div class="wbox__tag">v = π · D · n / (60 · i)</div>
      </div>
      <div class="calc__presets" role="group" aria-label="Combinaciones documentadas">
        ${CALC_PRESETS.map(p => `<button type="button" class="chip-btn" data-preset="${p.id}">${p.label}</button>`).join('')}
      </div>
      <div class="calc__grid">
        <div class="calc__inputs">
          <label class="slider-row">
            <span class="slider-row__top"><span>Diámetro de polea <code>D</code></span><b data-out="D">400 mm</b></span>
            <input type="range" min="200" max="800" step="10" value="${D}" data-in="D" aria-label="Diámetro de polea en milímetros">
          </label>
          <label class="slider-row">
            <span class="slider-row__top"><span>Velocidad del motor <code>n</code></span><b data-out="n">1.500 rpm</b></span>
            <input type="range" min="250" max="3000" step="50" value="${n}" data-in="n" aria-label="Velocidad del motor en rpm">
          </label>
          <label class="slider-row">
            <span class="slider-row__top"><span>Relación de reducción <code>i</code></span><b data-out="i">1/55</b></span>
            <input type="range" min="20" max="80" step="1" value="${i}" data-in="i" aria-label="Relación de reducción">
          </label>
          <p class="calc__hint">${icon('info', 13)} Las relaciones típicas de las fichas del aula van de <strong>1/37</strong> (Lince) a <strong>1/71</strong> (S38). El motor real gira un poco por debajo de la velocidad síncrona (deslizamiento).</p>
        </div>
        <div class="calc__out" aria-live="polite">
          <div class="calc__big"><span>Velocidad de la cabina</span><b data-out="v">0,57 <small>m/s</small></b><em data-out="vexact">0,571 m/s</em></div>
          <div class="calc__kpis">
            <div><span>Polea de tracción</span><b data-out="np">27,3 rpm</b></div>
            <div><span>Motor</span><b data-out="nm">1.500 rpm</b></div>
            <div><span>Vueltas del motor por vuelta de polea</span><b data-out="ratio">55</b></div>
          </div>
          <div class="calc__formula" data-out="formula"></div>
          <div class="calc__status" data-out="status"></div>
        </div>
      </div>
    </div>`;

  const q = s => el.querySelector(`[data-out="${s}"]`);
  const inD = el.querySelector('[data-in="D"]'), inN = el.querySelector('[data-in="n"]'), inI = el.querySelector('[data-in="i"]');

  const paint = () => {
    inD.value = D; inN.value = n; inI.value = i;
    q('D').textContent = `${D.toLocaleString('es-ES')} mm`;
    q('n').textContent = `${n.toLocaleString('es-ES')} rpm`;
    q('i').textContent = `1/${i}`;
    const v = Math.PI * (D / 1000) * n / (60 * i);
    const np = n / i;
    q('v').innerHTML = `${fmt(v)} <small>m/s</small>`;
    q('vexact').textContent = `${fmt(v, 3)} m/s exactos`;
    q('np').textContent = `${fmt(np, 1)} rpm`;
    q('nm').textContent = `${n.toLocaleString('es-ES')} rpm`;
    q('ratio').textContent = `${i} : 1`;
    q('formula').innerHTML = `v = π · ${fmt(D / 1000, 3)} m · ${n.toLocaleString('es-ES')} / (60 · ${i}) = <strong>${fmt(v, 3)} m/s</strong>`;
    const p = CALC_PRESETS.find(x => x.id === presetId);
    const clock = p ? Math.PI * (p.D / 1000) * p.n / (60 * p.i) : v;
    const ok = p && Math.abs(v - clock) < 0.0005;
    let status;
    if (p && ok) {
      const diff = Math.abs(v - p.ficha);
      const chip = diff < 0.005 ? 'coincide con la ficha' : `la ficha tabula ${fmt(p.ficha)} m/s`;
      status = `<span class="calc__ok">${icon('check', 14)} Combinación de ficha: ${esc(p.label)} · ${chip}</span><span>${p.note}</span> ${srcTag(p.doc)}`;
    } else {
      status = `<span class="calc__custom">${icon('sliders', 14)} Combinación personalizada: no procede de ninguna tabla de ficha.</span>`;
    }
    q('status').innerHTML = status;
    el.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('is-active', b.dataset.preset === presetId && ok));
  };

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-preset]');
    if (!b) return;
    const p = CALC_PRESETS.find(x => x.id === b.dataset.preset);
    if (!p) return;
    D = p.D; n = p.n; i = p.i; presetId = p.id;
    paint();
  });
  el.addEventListener('input', e => {
    const t = e.target;
    if (!t.dataset.in) return;
    if (t.dataset.in === 'D') D = Number(t.value);
    else if (t.dataset.in === 'n') n = Number(t.value);
    else if (t.dataset.in === 'i') i = Number(t.value);
    presetId = null;
    paint();
  });
  paint();
  return () => {};
}

// ============================================================== aceite
const OIL_CAPACITIES = [
  ['Lince', '2,5 L', 'ficha-lince'], ['S38 / S38-S', '3,5 L', 'ficha-s38'], ['S48 / S48-S', '3,6 L', 'catalogo-sassi'],
  ['S58 / S58-S', '5,5 L', 'ficha-s58'], ['FAY 30 / FAY 30 S', '2,5 L', 'ficha-fay30'], ['M50P / M50N', '1,0 L', 'ficha-m50'],
  ['Penta', '3 L', 'manual-montanari'], ['Penta 830', '6 L', 'manual-montanari'],
];
const OILS = {
  mineral: {
    name: 'Mineral', sticker: 'verde', color: '#22c55e', first: '350 h de servicio', then: 'cada 12–18 meses',
    list: ['Castrol Alpha SP 220', 'Gulf EP Lubricant HD 220', 'Esso Spartan EP 220', 'Shell Omala Oil 220', 'Mobil Mobilgear 630', 'Agip Blasia 220', 'BP Energol GR-XP 220'],
    listNote: 'Aceites minerales recomendados en el manual FAY 30 (y presentes en la tabla del manual Sassi).',
    doc: 'ficha-fay30',
  },
  sintetico: {
    name: 'Sintético', sticker: 'roja', color: '#ef4444', first: '700 h de servicio', then: 'cada 24–36 meses',
    list: ['Shell Omala S4 WE 220-320', 'Mobil SHC 630'],
    listNote: 'Aceites sintéticos ISO VG 220 del manual Montanari (índice de viscosidad 151) para Penta / Penta 830. La tabla del manual Sassi también distingue mineral y sintético.',
    doc: 'manual-montanari',
  },
};

function mountOil(el) {
  let kind = 'mineral';
  el.innerHTML = `
    <div class="wbox oil">
      <div class="wbox__head">
        <div class="wbox__title">${icon('droplet', 18)} ¿Mineral o sintético?</div>
        <div class="seg" role="group" aria-label="Tipo de aceite">
          <button type="button" class="seg__btn is-active" data-oil="mineral">Mineral</button>
          <button type="button" class="seg__btn" data-oil="sintetico">Sintético</button>
        </div>
      </div>
      <div class="oil__body" aria-live="polite"></div>
      <div class="oil__caps">
        <div class="oil__caps-title">${icon('layers', 15)} Capacidad de aceite por máquina</div>
        <div class="oil__caps-grid">
          ${OIL_CAPACITIES.map(([m, l, d]) => `<div class="oil__cap"><span>${esc(m)}</span><b>${esc(l)}</b>${srcTag(d)}</div>`).join('')}
        </div>
        <p class="wbox__note">${icon('alert', 14)} <strong>Nunca mezcles mineral y sintético.</strong> Etiqueta verde = mineral, etiqueta roja = sintético. S38, S48 y sus variantes -S se suministran con aceite; el S58-S debe llenarse antes de la puesta en marcha.</p>
      </div>
    </div>`;

  const paint = () => {
    const o = OILS[kind];
    el.querySelectorAll('[data-oil]').forEach(b => b.classList.toggle('is-active', b.dataset.oil === kind));
    el.querySelector('.oil__body').innerHTML = `
      <div class="oil__cards">
        <div class="oil__card oil__card--hl">
          <span class="oil__card-lbl">Primer cambio</span>
          <b>${o.first}</b>
          <small>Cuenta desde la puesta en marcha</small>
        </div>
        <div class="oil__card">
          <span class="oil__card-lbl">Cambios siguientes</span>
          <b>${o.then}</b>
          <small>Tras el primer cambio</small>
        </div>
        <div class="oil__card oil__card--sticker" style="--sticker:${o.color}">
          <span class="oil__card-lbl">Pegatina en el reductor</span>
          <b>Etiqueta ${o.sticker}</b>
          <small>Verde = mineral · roja = sintético</small>
        </div>
      </div>
      <div class="oil__list">
        <div class="oil__list-title">${icon('droplet', 14)} Aceites ${o.name.toLowerCase()}s recomendados ${srcTag(o.doc)}</div>
        <div class="oil__chips">${o.list.map(x => `<span class="oil__chip">${esc(x)}</span>`).join('')}</div>
        <p class="oil__list-note">${esc(o.listNote)}</p>
      </div>`;
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-oil]');
    if (b) { kind = b.dataset.oil; paint(); }
  });
  paint();
  return () => {};
}

// ============================================================== diorama
function mountDiorama(el) {
  let d;
  try {
    d = new Diorama(el, { preset: 's38' });
  } catch (err) {
    console.error(err);
    el.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo iniciar el simulador del hueco (WebGL no disponible).</p></div>`;
    return () => {};
  }
  return () => { try { d.dispose(); } catch {} };
}

// =========================================================== dispatcher
const MAP = {
  'viewer-s38': (el, opts) => mountViewerLite(el, opts.h || 440),
  calc: mountCalc,
  oil: mountOil,
  diorama: mountDiorama,
  torque: mountTorque,
  backlash: mountBacklash,
  chooser: mountChooser,
};

export function mountWidget(id, el, opts = {}) {
  const fn = MAP[id];
  if (!fn) {
    el.innerHTML = `<div class="wbox"><p class="wbox__note">Widget desconocido: <code>${esc(id)}</code></p></div>`;
    return () => {};
  }
  el.classList.add('widget', 'widget--' + id);
  try {
    return fn(el, opts) || (() => {});
  } catch (err) {
    console.error('Widget', id, err);
    el.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo cargar este widget.</p></div>`;
    return () => {};
  }
}
