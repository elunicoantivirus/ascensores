// ---------------------------------------------------------------------------
// widgets-tools.js — Widgets de datos: pares de apriete, holguras y selector.
// ---------------------------------------------------------------------------
import { MACHINES } from './data.js';
import { icon } from './icons.js';
import { esc, srcTag } from './ui.js';

const fnum = (n, d = 1) => Number(n).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });

// ------------------------------------------------------------------ pares
const TORQUE = {
  montanari: { label: 'Montanari (TAB. 10, clase 8.8)', doc: 'manual-montanari', values: { M8: 25, M10: 50, M12: 86, M14: 135, M16: 215, M18: 290, M20: 410, M22: 560, M24: 710 } },
  fay: { label: 'FAY 30 (manual en caja, ISO 8.8)', doc: 'ficha-fay30', values: { M10: 50.1, M12: 84.8, M14: 135, M16: 205, M18: 283, M20: 400, M22: 532, M24: 691 } },
};
const BOLTS = ['M8', 'M10', 'M12', 'M14', 'M16', 'M18', 'M20', 'M22', 'M24'];

export function mountTorque(el) {
  let view = 'cmp';
  let bolt = 'M16';
  const render = () => {
    const rows = BOLTS.map(b => {
      const m = TORQUE.montanari.values[b];
      const f = TORQUE.fay.values[b];
      const max = 720;
      const wm = m ? (m / max) * 100 : 0;
      const wf = f ? (f / max) * 100 : 0;
      const active = b === bolt;
      const diff = m && f ? f - m : null;
      return `<button type="button" class="trq__row ${active ? 'is-active' : ''}" data-bolt="${b}" aria-pressed="${active}">
        <span class="trq__size">${b}</span>
        <span class="trq__bars">
          ${(view === 'cmp' || view === 'mont') ? `<span class="trq__bar trq__bar--m" style="width:${wm}%"><i>${m ? fnum(m, m % 1 ? 1 : 0) + ' Nm' : 'No figura'}</i></span>` : ''}
          ${(view === 'cmp' || view === 'fay') ? `<span class="trq__bar trq__bar--f" style="width:${wf}%"><i>${f ? fnum(f, f % 1 ? 1 : 0) + ' Nm' : 'No figura'}</i></span>` : ''}
        </span>
        <span class="trq__diff">${view === 'cmp' && diff !== null ? (diff === 0 ? 'igual' : `${diff > 0 ? '+' : '−'}${fnum(Math.abs(diff), 1)}`) : ''}</span>
      </button>`;
    }).join('');
    const m = TORQUE.montanari.values[bolt], f = TORQUE.fay.values[bolt];
    let detail = '';
    if (bolt === 'M8' || bolt === 'M14') {
      detail = bolt === 'M14'
        ? `Coinciden: <strong>M14 = 135 Nm</strong> en las dos tablas. Así se confirma que las diferencias del resto son de criterio del fabricante, no de error de lectura.`
        : `El manual FAY 30 no incluye M8; Montanari da <strong>M8 = 25 Nm</strong>.`;
    } else {
      detail = `M12: Montanari <strong>86</strong> · FAY 30 <strong>84,8</strong> · M16: Montanari <strong>215</strong> · FAY 30 <strong>205</strong> Nm. Para ${bolt}: Montanari <strong>${fnum(m, 0)}</strong> · FAY 30 <strong>${fnum(f, 1)}</strong> Nm. Cada manual manda sobre su marca.`;
    }
    el.innerHTML = `
      <div class="wbox trq">
        <div class="wbox__head">
          <div class="wbox__title">${icon('wrench', 18)} Pares de apriete · ISO 8.8</div>
          <div class="seg" role="group" aria-label="Vista de la tabla">
            <button type="button" class="seg__btn ${view === 'cmp' ? 'is-active' : ''}" data-view="cmp">Comparar</button>
            <button type="button" class="seg__btn ${view === 'mont' ? 'is-active' : ''}" data-view="mont">Montanari</button>
            <button type="button" class="seg__btn ${view === 'fay' ? 'is-active' : ''}" data-view="fay">FAY 30</button>
          </div>
        </div>
        <div class="trq__legend">
          <span><i class="dot dot--m"></i> Montanari TAB. 10 ${srcTag('manual-montanari')}</span>
          <span><i class="dot dot--f"></i> FAY 30 ${srcTag('ficha-fay30')}</span>
        </div>
        <div class="trq__rows">${rows}</div>
        <p class="trq__detail">${detail}</p>
        <p class="wbox__note">${icon('lightbulb', 14)} Pulsa una medida para destacarla. Montanari usa clase 8.8 con rosca ISO de paso grueso; el FAY 30 añade <strong>160 Nm</strong> para la tuerca de bloqueo del tornillo sinfín (GUK) y para la tuerca redonda de registro sobre el cojinete de empuje.</p>
      </div>`;
  };
  el.addEventListener('click', e => {
    const v = e.target.closest('[data-view]'); if (v) { view = v.dataset.view; render(); return; }
    const b = e.target.closest('[data-bolt]'); if (b) { bolt = b.dataset.bolt; render(); }
  });
  render();
  return () => {};
}

// --------------------------------------------------------------- holguras
const BACKLASH = [
  { id: 'sassi', group: 'Alberto Sassi · tornillo sinfín', label: 'S38 / S48 / S58 (todas)', min: 0, max: 0.3, unit: 'mm', compare: true, methodLabel: 'Método Sassi · comparador', method: 'Con comparador en la polea, al radio de la corona (S38 130 mm · S48 140 mm · S58 160 mm), sin cables y con el freno cerrado. Girar la polea a derecha e izquierda: la lectura no debe superar <strong>0,3 mm</strong>.', doc: 'manual-sassi-es' },
  { id: 'fay30-gt560', group: 'FAYMESA · FAY 30 / FAY 30 S', label: 'FAY 30 · polea Ø > 560 mm', min: 0, max: 0.3, unit: 'mm', compare: true, methodLabel: 'Método FAY 30 · comparador', method: 'Sin cables, comparador sobre la carcasa tocando la polea en el radio de corona desde el eje lento y freno cerrado; mover la polea a izquierda y derecha. Con polea <strong>Ø &gt; 560 mm</strong> el juego no debe superar <strong>0,3 mm</strong>.', doc: 'ficha-fay30' },
  { id: 'fay30-le560', group: 'FAYMESA · FAY 30 / FAY 30 S', label: 'FAY 30 · polea Ø ≤ 560 mm', min: 0, max: 0.5, unit: 'mm', compare: true, methodLabel: 'Método FAY 30 · comparador', method: 'Mismo método con comparador. Con polea <strong>Ø ≤ 560 mm</strong> el juego admisible sube a <strong>0,5 mm</strong>.', doc: 'ficha-fay30' },
  { id: 'm50p', group: 'Montanari', label: 'M50P (todas las relaciones)', min: 1.3, max: 19, unit: 'mm', method: 'Marcas en la polea freno o en el volante: abrir el freno a mano, girar en sentido horario hasta notar la presión de los dientes, marcar; girar antihorario hasta notar el otro flanco, marcar y medir el arco.', doc: 'manual-montanari' },
  { id: 'm61', label: 'M61 (todas)', min: 2.0, max: 30, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm65', label: 'M65 · M68 · M73 · M75 · M76 (todas)', min: 2.0, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'penta', label: 'Penta (todas las relaciones)', min: 2.5, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'penta830', label: 'Penta 830 · resto de relaciones', min: 2.5, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'penta830-60', label: 'Penta 830 · relación 1/60', min: 3.5, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm83', label: 'M83 / M85 · 1/69 y 1/60', min: 3.5, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm83b', label: 'M83 / M85 · resto', min: 2.5, max: 40, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm93', label: 'M93 / M95 (todas)', min: 4, max: 44, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm98', label: 'M98 (todas)', min: 5, max: 44, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm104', label: 'M104 (todas)', min: 5, max: 54, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
  { id: 'm109', label: 'M109 (todas)', min: 8, max: 60, unit: 'mm', group: 'Montanari', method: 'Mismo método de marcas; comparar el arco con la TAB. 9 del manual.', doc: 'manual-montanari' },
];

export function mountBacklash(el) {
  let id = 'sassi';
  const render = () => {
    const cur = BACKLASH.find(b => b.id === id) || BACKLASH[0];
    const chips = BACKLASH.map(b => `<button type="button" class="chip-btn ${b.id === id ? 'is-active' : ''}" data-bl="${b.id}" aria-pressed="${b.id === id}">${esc(b.label)}</button>`).join('');
    let gauge, range;
    if (cur.compare) {
      range = `máx. <strong>${fnum(cur.max, 1)} mm</strong>`;
      const pct = cur.max / 1.2 * 100;
      gauge = `<div class="gauge gauge--sassi" aria-hidden="true"><span class="gauge__ok" style="width:${pct}%"></span><span class="gauge__limit" style="left:${pct}%"></span></div>
        <div class="gauge__scale"><span>0</span><span>${fnum(cur.max, 1)} mm · límite</span><span>1,2 mm</span></div>`;
    } else {
      range = `<strong>${fnum(cur.min, 1)} – ${fnum(cur.max, 0)} mm</strong>`;
      const a = cur.min / 65 * 100, b = cur.max / 65 * 100;
      gauge = `<div class="gauge" aria-hidden="true"><span class="gauge__ok" style="left:${a}%;width:${b - a}%"></span><span class="gauge__limit" style="left:${a}%"></span><span class="gauge__limit" style="left:${b}%"></span></div>
        <div class="gauge__scale"><span>0</span><span>${fnum(cur.min, 1)} mm</span><span>${fnum(cur.max, 0)} mm</span><span>65 mm</span></div>`;
    }
    el.innerHTML = `
      <div class="wbox bl">
        <div class="wbox__head">
          <div class="wbox__title">${icon('sliders', 18)} Juego sinfín-corona admisible</div>
          <div class="wbox__tag">cada 3.000 h o 1 vez al año</div>
        </div>
        <div class="bl__chips">${chips}</div>
        <div class="bl__out">
          <div class="bl__big">
            <span class="bl__label">Límite para ${esc(cur.label)}</span>
            <span class="bl__range">${range}</span>
            ${gauge}
          </div>
          <div class="bl__method">
            <div class="bl__mlabel">${cur.methodLabel || 'Método Montanari · marcas en el volante'}</div>
            <p>${cur.method}</p>
            ${srcTag(cur.doc)}
          </div>
        </div>
        <p class="wbox__note">${icon('alert', 14)} Si el juego medido supera el máximo, <strong>no se ajusta</strong>: hay que contactar al fabricante (Sassi, FAYMESA o Montanari) con el número de serie o la matrícula punzonada en la carcasa.</p>
      </div>`;
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-bl]'); if (b) { id = b.dataset.bl; render(); } });
  render();
  return () => {};
}

// -------------------------------------------------------------- selector
export function mountChooser(el) {
  let load = 3000;
  let mode = 'pass';   // pass | service
  const items = MACHINES.map(m => ({ m, kg: m.chooser.loadKg, txt: m.chooser.loadText }));

  el.innerHTML = `
    <div class="wbox chooser">
      <div class="chooser__controls">
        <div class="chooser__mode seg" role="group" aria-label="Tipo de instalación">
          <button type="button" class="seg__btn ${mode === 'pass' ? 'is-active' : ''}" data-mode="pass">Ascensor de pasajeros</button>
          <button type="button" class="seg__btn ${mode === 'service' ? 'is-active' : ''}" data-mode="service">Montacargas</button>
        </div>
        <label class="chooser__slider">
          <span class="chooser__slabel">Carga a izar <b data-charge>${fnum(load, 0)} kg</b></span>
          <input type="range" min="500" max="4500" step="100" value="${load}" aria-label="Carga a izar en kilogramos">
          <span class="chooser__ticks"><span>500</span><span>1.500</span><span>2.500</span><span>3.500</span><span>4.500</span></span>
        </label>
      </div>
      <div class="chooser__verdict">${icon('compass', 18)}<p></p></div>
      <div class="chooser__list"></div>
      <p class="wbox__note">${icon('info', 14)} Criterio: carga estática máxima documentada en los PDF del aula. Antes de elegir hay que comprobar velocidad (v = π·D·n / 60·i), potencia según motor 4/16, 6/24 o VVVF, peso y hueco. FAY 30 y Penta no indican carga nominal.</p>
    </div>`;

  const paint = () => {
    const res = items.map(it => {
      let st, why;
      if (it.m.id === 'm50') {
        if (mode === 'pass') { st = 'no'; why = 'Solo montacargas: no vale para ascensores de pasajeros.'; }
        else if (load <= it.kg) { st = 'ok'; why = `Carga estática ${it.kg} kg (montacargas).`; }
        else { st = 'short'; why = `Solo ${it.kg} kg documentados.`; }
      } else if (it.kg === null) {
        st = 'nodata'; why = 'Carga nominal no indicada en el manual: consultar la placa del equipo.';
      } else if (it.kg >= load) {
        st = 'ok'; why = `${it.txt}.`;
      } else {
        st = 'short'; why = `Máximo documentado ${fnum(it.kg, 0)} kg: se queda ${fnum(load - it.kg, 0)} kg corto.`;
      }
      return { ...it, st, why };
    });
    const order = { ok: 0, nodata: 1, short: 2, no: 3 };
    res.sort((a, b) => order[a.st] - order[b.st] || (a.kg ?? 9e9) - (b.kg ?? 9e9));
    const fit = res.filter(r => r.st === 'ok');
    let verdict;
    if (fit.length) {
      const best = fit[0];
      verdict = mode === 'service'
        ? `Para ${fnum(load, 0)} kg de montacargas, la máquina documentada que cumple es <strong>${esc(best.m.name)}</strong>.`
        : `Para ${fnum(load, 0)} kg en un ascensor de pasajeros, la opción más ajustada con dato documentado es <strong>${esc(best.m.name)}</strong> (${esc(best.txt)}).${fit.length > 1 ? ` También cumplen: ${fit.slice(1).map(f => esc(f.m.short)).join(', ')}.` : ''}`;
    } else if (res.some(r => r.st === 'nodata')) {
      verdict = `Ninguna máquina del aula con carga documentada llega a ${fnum(load, 0)} kg. FAY 30 y Penta / Penta 830 no indican su carga en el manual: habría que consultar su placa.`;
    } else {
      verdict = `Ninguna máquina del aula documenta ${fnum(load, 0)} kg. Si la instalación es de esa carga, consulta al fabricante: no se debe suponer.`;
    }
    const badge = { ok: ['Cumple', 'ok'], nodata: ['Sin dato', 'warn'], short: ['Se queda corta', 'off'], no: ['No aplica', 'off'] };
    el.querySelector('.chooser__verdict p').innerHTML = verdict;
    el.querySelector('[data-charge]').textContent = `${fnum(load, 0)} kg`;
    el.querySelector('.chooser__list').innerHTML = res.map(r => {
      const [txt, cls] = badge[r.st];
      const m = r.m;
      return `<a class="ch__row ch__row--${r.st}" href="#/maquina/${m.id}">
        <span class="ch__badge ch__badge--${cls}">${icon(r.st === 'ok' ? 'check' : r.st === 'short' ? 'x' : r.st === 'no' ? 'lock' : 'alert', 13)} ${txt}</span>
        <span class="ch__main">
          <strong>${esc(m.name)}</strong>
          <small>${esc(m.brand)} · ${esc(r.why)}</small>
        </span>
        <span class="ch__meta"><span>${esc((m.quick.find(q => /Aceite/i.test(q.label))?.value || '—') + ' aceite')}</span><span>${esc(m.quick.find(q => /Relaci/i.test(q.label))?.value.split('·')[0].trim() || '—')}</span></span>
        <span class="ch__go">${icon('chevron-right', 16)}</span>
      </a>`;
    }).join('');
  };

  el.addEventListener('input', e => {
    const r = e.target.closest('input[type="range"]');
    if (r) { load = Number(r.value); paint(); }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-mode]');
    if (b) {
      mode = b.dataset.mode;
      el.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('is-active', x.dataset.mode === mode));
      paint();
    }
  });
  paint();
  return () => {};
}
