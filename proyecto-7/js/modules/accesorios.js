// Módulo 07 · Accesorios W+W: 38 piezas del catálogo general de componentes
// de ascensores (2018/19) modeladas en 3D, agrupadas por las 15 secciones del
// catálogo, con ficha, tablas de datos y acordeón por sección.
import { createStage, THREE, prefersReducedMotion, disposeObject } from '../engine.js';
import { viewHead, buildTable, esc, icon } from '../ui.js';
import { ACCESORIOS, WW_EXTRA, WW_SECTIONS } from '../data.js';
import { SPECS, CATALOG } from './accesorios/specs.js';
import { buildCover, buildApron, buildPuffer, buildHandrail } from './accesorios/models_a.js';
import { buildEncoder, buildCabinLed, buildPitBox, buildLadder } from './accesorios/models_b.js';
import { buildAcculube, buildKey } from './accesorios/models_c.js';
import {
  buildPerforated, buildCounterweight, buildMesh, buildMaintSupport, buildUniversalApron, buildHollowEncoder,
} from './accesorios/models_d.js';
import {
  buildSuspCable, buildJunctionBox, buildZargenLed, buildLineLed, buildCabinLed5, buildEmergencyNxg,
  buildSquareLed, buildTubeT8, buildFixled, buildSlimlicht, buildFixlicht,
} from './accesorios/models_e.js';
import {
  buildStopSwitch, buildMainSwitch, buildPhaseCtrl, buildPositionSwitch, buildGreaser, buildBattery,
  buildBuzzer, buildStufiklapp, buildTrikLapp, buildWarningSign, buildUnlockSticker,
} from './accesorios/models_f.js';

const BUILDERS = {
  cover: buildCover,
  apron: buildApron,
  puffer: buildPuffer,
  handrail: buildHandrail,
  encoder: buildEncoder,
  cabinled: buildCabinLed,
  pitbox: buildPitBox,
  ladder: buildLadder,
  acculube: buildAcculube,
  key: buildKey,
  perforated: buildPerforated,
  counterweight: buildCounterweight,
  mesh: buildMesh,
  maintSupport: buildMaintSupport,
  universalApron: buildUniversalApron,
  hollowEncoder: buildHollowEncoder,
  suspCable: buildSuspCable,
  junctionBox: buildJunctionBox,
  zargenled: buildZargenLed,
  lineLed: buildLineLed,
  cabinLed5: buildCabinLed5,
  emergencyNxg: buildEmergencyNxg,
  squareLed: buildSquareLed,
  tubeT8: buildTubeT8,
  fixled: buildFixled,
  slimlicht: buildSlimlicht,
  fixlicht: buildFixlicht,
  stopSwitch: buildStopSwitch,
  mainSwitch: buildMainSwitch,
  phaseCtrl: buildPhaseCtrl,
  positionSwitch: buildPositionSwitch,
  greaser: buildGreaser,
  battery: buildBattery,
  buzzer: buildBuzzer,
  stufiklapp: buildStufiklapp,
  trikLapp: buildTrikLapp,
  warningSign: buildWarningSign,
  unlockSticker: buildUnlockSticker,
};

// Las diez piezas originales guardan en `section` el título textual; aquí se
// asigna su número de sección para agruparlas con las 28 nuevas.
const SECTION_OF = {
  cover: 1, handrail: 2, puffer: 3, apron: 4, encoder: 5,
  cabinled: 8, pitbox: 10, acculube: 12, ladder: 13, key: 14,
};

const FLOOR_Y = -2.02;
const pad2 = (n) => String(n).padStart(2, '0');

export function mount(root, ctx) {
  // Orden estable por sección del catálogo (el mismo de la lista y del acordeón),
  // para que la numeración 01–38 coincida en lista, HUD y ficha.
  const byId = new Map([...SPECS, ...WW_EXTRA].map((s) => [s.id, s]));
  const seenIds = new Set();
  const ALL = [];
  WW_SECTIONS.forEach((sec) => {
    (sec.models || []).forEach((id) => {
      if (byId.has(id) && BUILDERS[id] && !seenIds.has(id)) {
        seenIds.add(id);
        ALL.push(byId.get(id));
      }
    });
  });
  [...SPECS, ...WW_EXTRA].forEach((s) => {
    if (BUILDERS[s.id] && !seenIds.has(s.id)) {
      seenIds.add(s.id);
      ALL.push(s);
    }
  });
  const secByNum = new Map(WW_SECTIONS.map((s) => [s.num, s]));
  const sectionNumber = (spec) => (typeof spec.section === 'number' ? spec.section : SECTION_OF[spec.id]);
  const sectionOf = (spec) => secByNum.get(sectionNumber(spec)) || null;
  const secTableCount = WW_SECTIONS.reduce((n, s) => n + (s.tables?.length || 0), 0);

  root.innerHTML = `
    ${viewHead({
      num: '07',
      kicker: 'Accesorios de ascensor',
      tone: 'teal',
      title: 'Accesorios W+W: <em>el catálogo, en 3D</em>',
      lead: `El catálogo general de componentes W+W (edición 2018/19, ${CATALOG.pages} páginas) reúne cubiertas, faldones, buffers, iluminación, cajas de foso, escaleras, señalización y controles. Aquí están modeladas y animadas ${ALL.length} de sus piezas: las ${SPECS.length} originales y ${WW_EXTRA.length} nuevas que completan los 14 apartados de producto. Elige una en la lista, en el acordeón por secciones o en el desplegable de la ficha, y gírala con el ratón.`,
      source: `${CATALOG.file} · ${CATALOG.sections} apartados · ${CATALOG.pages} páginas`,
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="acc-wrap">
          <canvas id="acc-canvas" aria-label="Modelo 3D del accesorio seleccionado"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="acc-hud"></span>
          </div>
          <div class="stage-bottom" id="acc-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Piezas del catálogo</div><span class="pill pill--amber" id="acc-count-pill">${ALL.length} modelos</span></div>
          <div class="panel-body">
            <div class="parts acc-list-scroll" id="acc-list" role="group" aria-label="Elegir accesorio del catálogo"></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Ficha de la pieza</div><span class="pill pill--teal" id="acc-sec-pill"></span></div>
          <div class="panel-body" id="acc-ficha"></div>
        </section>
      </aside>
    </div>

    <section class="panel" style="margin-top:20px">
      <div class="panel-head"><div class="panel-title"><i></i>Las 15 secciones del catálogo, una a una</div><span class="pill pill--amber">${CATALOG.pages} páginas · ${secTableCount} tablas</span></div>
      <div class="panel-body">
        <p class="note" style="margin:0 0 12px">Cada apartado se despliega con su resumen, los grupos de producto, las piezas modeladas (botón para verlas en 3D) y sus tablas. Los apartados 1–14 tienen al menos una pieza modelada; el 15 es documental.</p>
        <div id="acc-accordion"></div>
        <details class="acc-sec" style="margin-top:12px">
          <summary>Índice resumido de las 15 secciones (pp. 4–5)</summary>
          <div class="acc-sec-body"><div id="acc-toc"></div></div>
        </details>
      </div>
    </section>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Qué resuelve cada familia</div><span class="pill pill--teal">Lectura rápida</span></div>
        <div class="panel-body">
          <div class="callout"><strong>Protección y cerramiento.</strong> La cobertura de polea evita atrapamientos (EN 81-20 5.5.7a) con tornillos imperdibles; las chapas perforadas de aluminio (agujeros 8 × 8 mm, trama 12 mm) y el revestimiento del contrapeso cierran el hueco con paso de aire; la tela metálica 40 × 40 exige ≥ 200 mm a las partes móviles; el faldón TekoS-265 se pliega en cuatro hojas y el faldón universal se monta siempre desplegado.</div>
          <div class="callout callout--teal"><strong>Iluminación.</strong> ZargenLED y LineLED dan 50 lux en la puerta de piso (ZargenLED: 6 LED, 0,5 W; LineLED: 3 × 1 W, 24 V DC, inox 240); CabinLED5, NSG, SQUARE-LED, tubo T8 y las tiras y lámparas del hueco (FixLED IP65, SlimLicht 2 polos, FixLicht 3 polos) cubren cabina y hueco.</div>
          <div class="callout callout--green"><strong>Control, seguridad y mantenimiento.</strong> El puffer admite 2000 kg por soporte y 1 m/s; el soporte de mantenimiento es refugio temporal EN 81-21; el encoder de árbol hueco da 4 pistas push-pull hasta 200 kHz; paro STOP-PK, interruptor principal bloqueable, controlador de fases, PS22r, engrasadores, acumulador 12 V, pito y sirena, escaleras StufiKlapp / TRI-KLAPP y la señalización completan el catálogo.</div>
          <p class="note" style="margin-top:10px">Los ${ALL.length} modelos cubren los 14 apartados de producto (1–14). El apartado 15, «Observaciones generales y contactos», no tiene producto: su contenido está en el acordeón y en la Biblioteca.</p>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Sigue por aquí</div></div>
        <div class="panel-body">
          <div class="btn-row">
            <a class="btn btn--teal" href="#/biblioteca">${icon('book')} Biblioteca técnica</a>
            <a class="btn btn--ghost" href="#/fuentes">${icon('book')} Fuentes · 15 documentos</a>
            <a class="btn btn--ghost" href="#/reto">${icon('play')} Ir al reto</a>
          </div>
          <p class="note" style="margin-top:10px">Los datos de cada ficha citan la página del catálogo. La tabla completa de las 15 secciones está en la <a href="#/biblioteca">Biblioteca</a>, bloque «Catálogo W+W · índice de secciones», y todas las tablas del catálogo están en «Biblioteca · tablas».</p>
        </div>
      </section>
    </div>`;

  /* ---------------- estado ---------------- */
  const state = {
    id: ALL[0].id,
    autoRotate: false,
    paused: false,
    t: 0,
    hudAcc: 0,
    lastStatus: '',
  };
  let current = null;

  const canvas = root.querySelector('#acc-canvas');
  const hud = root.querySelector('#acc-hud');
  const actionsEl = root.querySelector('#acc-actions');
  const listEl = root.querySelector('#acc-list');
  const fichaEl = root.querySelector('#acc-ficha');
  const secPill = root.querySelector('#acc-sec-pill');
  const countPill = root.querySelector('#acc-count-pill');
  const accordionEl = root.querySelector('#acc-accordion');
  const wrapEl = root.querySelector('#acc-wrap');

  /* ---------------- escena ---------------- */
  const stage = createStage(canvas, {
    fov: 36,
    position: [4.4, 2.8, 9.2],
    target: [0, 0.1, 0],
    floor: true,
    floorY: FLOOR_Y,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.32,
    minRadius: 3.2,
    maxRadius: 42,
    exposure: 1.08,
  });

  /* ---------------- índice de piezas ---------------- */
  const indexOf = (id) => ALL.findIndex((s) => s.id === id);

  /* ---------------- acordeón por secciones ---------------- */
  const secEls = new Map();
  const chipBtns = new Map();
  const MODELS_BY_ID = new Map(ALL.map((m) => [m.id, m]));

  function jumpToStage() {
    wrapEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  WW_SECTIONS.forEach((sec) => {
    const det = document.createElement('details');
    det.className = 'acc-sec';
    det.dataset.sec = sec.id;
    const nModels = (sec.models || []).filter((id) => MODELS_BY_ID.has(id) && BUILDERS[id]).length;
    const nTables = (sec.tables || []).length;

    const sum = document.createElement('summary');
    sum.innerHTML = `<span class="part-n">${pad2(sec.num)}</span><span style="flex:1 1 220px;min-width:0">${esc(sec.title)}</span><span class="pill pill--quiet">${esc(sec.pages)}</span>${nModels ? `<span class="pill pill--amber">${nModels} ${nModels === 1 ? 'modelo' : 'modelos'}</span>` : ''}${nTables ? `<span class="pill pill--teal">${nTables} ${nTables === 1 ? 'tabla' : 'tablas'}</span>` : ''}`;
    det.appendChild(sum);

    const body = document.createElement('div');
    body.className = 'acc-sec-body';
    if (sec.intro) {
      const p = document.createElement('p');
      p.className = 'note';
      p.style.margin = '10px 0 8px';
      p.textContent = sec.intro;
      body.appendChild(p);
    }
    if (sec.groups?.length) {
      const ul = document.createElement('ul');
      sec.groups.forEach((g) => {
        const li = document.createElement('li');
        li.textContent = g;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
    const models = (sec.models || []).filter((id) => MODELS_BY_ID.has(id) && BUILDERS[id]);
    if (models.length) {
      const h4 = document.createElement('h4');
      h4.textContent = 'Piezas modeladas en 3D · pulsa para verlas';
      body.appendChild(h4);
      const row = document.createElement('div');
      row.className = 'chip-row';
      models.forEach((id) => {
        const spec = MODELS_BY_ID.get(id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.dataset.model = id;
        b.setAttribute('aria-pressed', 'false');
        b.title = `${spec.title} · ${spec.pages}`;
        b.innerHTML = `${esc(spec.label)} <span style="opacity:.65">· ${esc(spec.sub)}</span>`;
        b.addEventListener('click', () => {
          selectModel(id);
          jumpToStage();
        });
        row.appendChild(b);
        chipBtns.set(id, b);
      });
      body.appendChild(row);
    }
    (sec.tables || []).forEach((tb) => {
      const h4 = document.createElement('h4');
      h4.textContent = tb.title || 'Tabla';
      body.appendChild(h4);
      if (tb.note) {
        const n = document.createElement('p');
        n.className = 'note';
        n.style.margin = '0 0 6px';
        n.textContent = tb.note;
        body.appendChild(n);
      }
      body.appendChild(
        buildTable(
          { cols: tb.cols, rows: tb.rows, source: `${CATALOG.file} · ${sec.pages}` },
          { maxHeight: true, textWrap: true }
        )
      );
    });
    det.appendChild(body);
    accordionEl.appendChild(det);
    secEls.set(sec.id, det);
  });

  // índice resumido del catálogo (pp. 4–5)
  root.querySelector('#acc-toc').appendChild(buildTable(ACCESORIOS, { textWrap: true }));

  /* ---------------- lista de piezas (agrupada por sección) ---------------- */
  const itemBtns = new Map();
  function addListItem(spec) {
    const idx = indexOf(spec.id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'part';
    b.dataset.id = spec.id;
    b.innerHTML = `<span class="part-n">${pad2(idx + 1)}</span><span style="min-width:0;flex:1"><b style="display:block;font-size:13px;color:inherit;font-weight:650">${esc(spec.label)}</b><small>${esc(spec.sub)}</small></span>`;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => selectModel(spec.id));
    listEl.appendChild(b);
    itemBtns.set(spec.id, b);
  }
  const placed = new Set();
  WW_SECTIONS.forEach((sec) => {
    const models = (sec.models || []).filter((id) => MODELS_BY_ID.has(id) && BUILDERS[id] && !placed.has(id));
    if (!models.length) return;
    const head = document.createElement('div');
    head.className = 'acc-group-label';
    head.textContent = `${pad2(sec.num)} · ${sec.title}`;
    listEl.appendChild(head);
    models.forEach((id) => { placed.add(id); addListItem(MODELS_BY_ID.get(id)); });
  });
  ALL.forEach((spec) => {
    if (!placed.has(spec.id) && BUILDERS[spec.id]) addListItem(spec);
  });

  function centerInList(btn) {
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const lr = listEl.getBoundingClientRect();
    if (r.top < lr.top + 4) listEl.scrollTop -= lr.top + 4 - r.top;
    else if (r.bottom > lr.bottom - 4) listEl.scrollTop += r.bottom - lr.bottom + 4;
  }

  /* ---------------- acciones de la escena ---------------- */
  function makeAction(id, label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost';
    b.id = id;
    b.innerHTML = label;
    b.addEventListener('click', onClick);
    actionsEl.appendChild(b);
    return b;
  }
  const btnPause = makeAction('acc-pause', `${icon('pause')} Pausar animación`, () => {
    state.paused = !state.paused;
    btnPause.classList.toggle('is-on', state.paused);
    btnPause.innerHTML = state.paused ? `${icon('play')} Reanudar animación` : `${icon('pause')} Pausar animación`;
    updateHud(true);
  });
  const btnAuto = makeAction('acc-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });
  makeAction('acc-view', `${icon('eye')} Restablecer vista`, () => frameModel(false));

  /* ---------------- construcción / limpieza ---------------- */
  function clearModel() {
    if (!current) return;
    current.tagHandles.forEach((t) => t.remove());
    if (current.group.parent) disposeObject(current.group);
    current = null;
  }

  function frameModel(immediate = false) {
    if (!current) return;
    const f = current.frame || {};
    const off = f.targetOffset || [0, 0, 0];
    stage.flyToObject(current.group, {
      pad: f.pad ?? 1.12,
      dir: f.dir || [0.35, 0.28, 1],
      immediate,
      targetOffset: new THREE.Vector3(off[0], off[1], off[2]),
    });
  }

  function updateHud(force = false) {
    if (!current) return;
    const idx = indexOf(current.id);
    const spec = ALL[idx];
    let status = current.status ? current.status() : '';
    if (state.paused) status = 'animación en pausa';
    const html = `<b>${idx + 1}/${ALL.length} · ${esc(spec.label)}</b>${status ? `<span class="sep"></span>${esc(status)}` : ''}`;
    if (force || html !== state.lastStatus) {
      state.lastStatus = html;
      hud.innerHTML = html;
    }
  }

  function renderFicha(spec, idx) {
    const sec = sectionOf(spec);
    const secLabel = sec ? `Sección ${pad2(sec.num)} · ${esc(sec.title)} · ` : '';
    const tb = spec.table || { rows: [], cols: ['Concepto', 'Valor'] };
    fichaEl.innerHTML = `
      <div class="kicker" style="margin-bottom:6px">Pieza ${pad2(idx + 1)} de ${ALL.length} · ${secLabel}${esc(spec.pages)}</div>
      <h3 style="margin:0 0 8px;font-size:17px;line-height:1.25;color:#eef3f8">${esc(spec.title)}</h3>
      <p style="font-size:13px;line-height:1.55;color:#cfdae6;margin:0">${esc(spec.desc)}</p>
      <div class="kv" style="margin-top:12px">
        ${spec.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}
      </div>
      <div class="callout callout--teal" style="margin-top:12px"><strong>Clave.</strong> ${esc(spec.key)}</div>
      <details class="acc-details" style="margin-top:10px">
        <summary style="cursor:pointer;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--teal)">Datos de la tabla · ${tb.rows.length} filas</summary>
        <div class="acc-table" data-acc-table style="margin-top:10px"></div>
      </details>`;
    const host = fichaEl.querySelector('[data-acc-table]');
    host.appendChild(
      buildTable(
        { cols: tb.cols || ['Concepto', 'Valor'], rows: tb.rows, source: `${CATALOG.file} · ${spec.pages}` },
        { textWrap: true }
      )
    );
    if (tb.note) {
      const n = document.createElement('p');
      n.className = 'note';
      n.style.marginTop = '8px';
      n.textContent = tb.note;
      host.appendChild(n);
    }
    if (sec) {
      secPill.textContent = `Sección ${pad2(sec.num)}`;
      secPill.title = `${sec.title} · ${sec.pages}`;
    } else {
      secPill.textContent = spec.section || '';
      secPill.title = spec.pages;
    }
  }

  function selectModel(id) {
    if (!BUILDERS[id]) id = ALL[0].id;
    clearModel();
    state.id = id;
    state.t = 0;
    state.hudAcc = 0;
    const idx = indexOf(id);
    const spec = ALL[idx];

    const built = BUILDERS[id]();
    const tagHandles = [];
    (built.tags || []).forEach((t) => {
      const anchor = Array.isArray(t.anchor) ? new THREE.Vector3(t.anchor[0], t.anchor[1], t.anchor[2]) : t.anchor;
      tagHandles.push(stage.addTag(t.text, anchor, t.opts || {}));
    });
    stage.add(built.group);
    current = { id, group: built.group, frame: built.frame, update: built.update, status: built.status, tagHandles };

    itemBtns.forEach((b, k) => {
      const on = k === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    chipBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === id)));
    const sec = sectionOf(spec);
    if (sec) {
      const det = secEls.get(sec.id);
      if (det) det.open = true;
    }
    centerInList(itemBtns.get(id));

    renderFicha(spec, idx);
    frameModel(true);
    updateHud(true);
    if (ctx?.toast && built.tags?.length === 0) ctx.toast('Sin etiquetas para esta pieza');
  }

  /* ---------------- bucle ---------------- */
  stage.onFrame((dt) => {
    if (!current) return;
    if (!state.paused) {
      state.t += dt;
      current.update?.(dt, state.t);
    }
    state.hudAcc += dt;
    if (state.hudAcc > 0.12) {
      state.hudAcc = 0;
      updateHud(false);
    }
  });

  /* ---------------- arranque ---------------- */
  countPill.textContent = `${ALL.length} modelos · 14 apartados`;
  selectModel(ALL[0].id);
  stage.start();

  return () => {
    clearModel();
    stage.dispose();
  };
}
