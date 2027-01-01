// Módulo 10 · Biblioteca técnica: todas las tablas y fichas de los documentos, con buscador y filtros.
import { viewHead, buildTable, esc, h, icon } from '../ui.js';
import {
  TYCLIFT, GENERAL_CABLES, CABLES_ALTAS, CABLES_ASCENSOR2, ASCENSOR_CABLES, COMPENSATION_ROPE,
  CABLES_GENERAL2, CABLES_CORDON2, EXTRA_CABLES, CABLES_INOX,
  CLIPS_B, CLIPS_A, CLIPS_B_PULG, CLIPS_DIM, CLIPS_MAINT,
  TENSORES, TERMINALS, SPRING, RIGID, ACCESORIOS, SENSORS, SENSORS_FULL, CONTROLLERS,
  OPTIONS_MATRIX, SENSORS_SUMMARY, CYE_EQUIPOS, NTP_THEORY, EN_12385_NOTES, NTP_RULES, VK3_MANUAL,
} from '../data.js';
import { WW_TABLES } from '../data_ww.js';
import { LIB_BLOCKS, LIB_ROWS } from '../lib/stats.js';

const CATS = [
  { id: 'all', label: 'Todo' },
  { id: 'ascensor', label: 'Cables de ascensor' },
  { id: 'altas', label: 'Altas prestaciones' },
  { id: 'general', label: 'Cables generales' },
  { id: 'especiales', label: 'Especiales e inox' },
  { id: 'perrillos', label: 'Perrillos' },
  { id: 'tensores', label: 'Tensores' },
  { id: 'terminales', label: 'Terminales' },
  { id: 'sensores', label: 'Sensores y centrales' },
  { id: 'equipos', label: 'Equipos y teoría' },
  { id: 'vk3', label: 'Pesacargas VK-3' },
  { id: 'accesorios', label: 'Accesorios W+W' },
  { id: 'normas', label: 'NTP 155' },
];

const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function rowsText(rows = []) {
  return rows.map((r) => (Array.isArray(r) ? r.join(' ') : String(r))).join(' ');
}

const WIRE_HEX = {
  negro: '#1b1f26', amarillo: '#f5c518', amarilla: '#f5c518', malla: '#9aa7b5', verde: '#3fbf7f',
  rojo: '#e2554f', 'marrón': '#9a5b2e', marron: '#9a5b2e', blanco: '#eef2f7', violeta: '#9b6bd6',
  gris: '#8a95a3', azul: '#3f7fdc', rosa: '#e58bb0', 'azul-rojo': '#7a59c9', 'gris-marrón': '#77665a',
  'gris-marron': '#77665a',
};

export function mount(root) {
  root.innerHTML = `
    ${viewHead({
      num: '10',
      kicker: 'Consulta',
      tone: 'teal',
      title: 'Biblioteca técnica: <em>todas las tablas</em>',
      lead: 'Las tablas, fichas y bloques de teoría de los 15 documentos, reunidos y buscables: cables de ascensor y de uso general, altas prestaciones, inoxidables, perrillos con sus cotas, tensores, terminales, sensores y centrales Micelect, equipos CYE, el manual del VK-3, el catálogo W+W y las reglas de la NTP 155. Escribe un diámetro, una referencia o una palabra para filtrar.',
      source: `${LIB_BLOCKS} bloques de consulta · ${LIB_ROWS} filas de datos · catálogos, fichas, manual y normas · ${NTP_RULES.length} reglas de oro`,
    })}

    <section class="panel lib-toolbar">
      <div class="lib-search">
        <span class="lib-search-icon">${icon('book')}</span>
        <input id="lib-search" type="search" placeholder="Buscar: 13 mm, M-18, IWRC, 88 N·m, Y1TYL, VK-3…" autocomplete="off" spellcheck="false" aria-label="Buscar en las tablas">
        <button type="button" class="btn btn--ghost btn--sm" id="lib-clear" hidden>Limpiar</button>
      </div>
      <div class="chip-row" id="lib-cats" role="group" aria-label="Filtrar por familia"></div>
      <div class="lib-status"><span id="lib-count"></span><span class="dim" id="lib-tip">Se filtra por título, descripción y celdas de cada tabla.</span></div>
    </section>

    <div class="lib-list" id="lib-list"></div>
    <div class="callout callout--quiet lib-empty" id="lib-empty" hidden>
      <strong>Sin resultados.</strong> No hay ninguna tabla que coincida con esa búsqueda. Prueba con un diámetro (por ejemplo <strong>13</strong>), una referencia o una palabra más corta.
    </div>`;

  const listEl = root.querySelector('#lib-list');
  const searchEl = root.querySelector('#lib-search');
  const clearEl = root.querySelector('#lib-clear');
  const catsEl = root.querySelector('#lib-cats');
  const countEl = root.querySelector('#lib-count');
  const emptyEl = root.querySelector('#lib-empty');

  /* ------------------------------------------------------------------ */
  /*  Construcción de bloques                                             */
  /* ------------------------------------------------------------------ */

  const blocks = []; // { el, cat, haystack }
  const groups = []; // { el, countEl, blocks: [] }
  let activeCat = 'all';

  function makeGroup(id, title, desc) {
    const section = h(`<section class="lib-group" data-group="${esc(id)}">
      <div class="lib-group-head">
        <div>
          <h2>${esc(title)}</h2>
          <p>${desc}</p>
        </div>
        <span class="pill pill--teal" data-count>0</span>
      </div>
      <div class="lib-group-body"></div>
    </section>`);
    listEl.appendChild(section);
    const g = { el: section, title, body: section.querySelector('.lib-group-body'), countEl: section.querySelector('[data-count]'), blocks: [], id };
    groups.push(g);
    return g;
  }

  function addBlock(group, cat, el, haystack) {
    group.body.appendChild(el);
    const block = { el, cat, haystack: norm(`${group.title} ${haystack}`), group };
    blocks.push(block);
    group.blocks.push(block);
    return block;
  }

  function addTableCard(group, cat, spec, fallbackSource, extra = '', tableOpts = {}) {
    const source = spec.source || fallbackSource;
    const fullSpec = { ...spec, source };
    const title = spec.name || spec.title || '';
    const card = h(`<article class="panel lib-card">
      <div class="panel-head">
        <div class="lib-card-title">
          <h3>${esc(title)}</h3>
          ${spec.sub ? `<p>${esc(spec.sub)}</p>` : ''}
          ${spec.desc ? `<p>${esc(spec.desc)}</p>` : ''}
        </div>
        <span class="pill pill--amber">${spec.rows.length} ${spec.rows.length === 1 ? 'fila' : 'filas'}</span>
      </div>
      <div class="panel-body">
        <div data-table></div>
        ${spec.note ? `<div class="callout callout--teal" style="margin-top:12px"><strong>Nota del fabricante.</strong> ${esc(spec.note)}</div>` : ''}
        ${extra}
      </div>
    </article>`);
    card.querySelector('[data-table]').appendChild(buildTable(fullSpec, { maxHeight: true, ...tableOpts }));
    const haystack = [title, spec.sub, spec.desc, spec.note, spec.cols.join(' '), rowsText(spec.rows), source].join(' ');
    return addBlock(group, cat, card, haystack);
  }

  /* ---------- 1 · Cables de ascensor ---------- */
  {
    const g = makeGroup(
      'ascensor',
      'Cables de ascensor · TYCLIFT y 2 CABLES',
      'Catálogo ascensorista CYE 2021 (TYCLIFT) y catálogo de cables de ascensor con alma textil (T.D. / T.I.). Referencias, diámetros, sección metálica, rotura mínima y peso, más la cuerda de compensación Polyestil.'
    );
    TYCLIFT.forEach((it) => addTableCard(g, 'ascensor', it, '3 catalogo cye scensorista 2021'));
    CABLES_ASCENSOR2.forEach((it) => addTableCard(g, 'ascensor', it, '2 CABLES'));
    ASCENSOR_CABLES.forEach((it) => addTableCard(g, 'ascensor', it, '2 CABLES'));
    addTableCard(g, 'ascensor', COMPENSATION_ROPE, '1 SOLO CABLES');
  }

  /* ---------- 2 · Cables de altas prestaciones ---------- */
  {
    const g = makeGroup(
      'altas',
      'Cables de altas prestaciones · CYE (2 CABLES)',
      'VEROTOP, VEROSTAR, VEROPRO, VEROPOWER, VEROSTEEL, VEROTECH y TYCFORM: cordones compactados, almas IWRC o plastificadas, 1960 y 2160 N/mm².'
    );
    CABLES_ALTAS.forEach((it) => addTableCard(g, 'altas', it, '2 CABLES'));
  }

  /* ---------- 3 · Cables de uso general ---------- */
  {
    const g = makeGroup(
      'general',
      'Cables de uso general · Bezabala y CYE',
      'Catálogo de cables galvanizados y negros para elevación y transporte (1 SOLO CABLES) y familias de uso general CYE de 6×7 a 6×36WS con doble calidad.'
    );
    GENERAL_CABLES.forEach((it) => addTableCard(g, 'general', it, '1 SOLO CABLES'));
    CABLES_GENERAL2.forEach((it) => addTableCard(g, 'general', it, '2 CABLES'));
  }

  /* ---------- 4 · Cables especiales e inoxidables ---------- */
  {
    const g = makeGroup(
      'especiales',
      'Cables especiales, inoxidables y cordones',
      'Inoxidables AISI 316, cordones galvanizados e inoxidables, QS816, Q810, HYFIL, 35×7 Warrington compacto, familia TK y los inoxidables 6×7-WSC y 6×19-WSC del catálogo CYE.'
    );
    CABLES_INOX.forEach((it) => addTableCard(g, 'especiales', it, '2 CABLES'));
    EXTRA_CABLES.forEach((it) => addTableCard(g, 'especiales', it, '1 SOLO CABLES'));
    CABLES_CORDON2.forEach((it) => addTableCard(g, 'especiales', it, '2 CABLES'));
  }

  /* ---------- 5 · Perrillos ---------- */
  {
    const g = makeGroup(
      'perrillos',
      'Perrillos sujetacables · EN 13411-5',
      'Green Pin® tipo B (forjados, puente ranurado) y tipo A (maleables, antes DIN 1142): nº mínimo, gaza y par de apriete; cotas y pesos de Green Pin, tipo A, DIN 741 y NF 00026; y mantenimiento.'
    );
    addTableCard(
      g, 'perrillos',
      { cols: ['Pulgada', ...CLIPS_B.cols], rows: CLIPS_B.rows.map((r, i) => [CLIPS_B_PULG[i], ...r]) },
      '4 PERRILLOS SUJETACABLES · p. 2 · Tabla 1'
    );
    addTableCard(g, 'perrillos', CLIPS_A, '4 PERRILLOS SUJETACABLES · p. 3 · Tabla 2');
    Object.values(CLIPS_DIM).filter((v) => v && Array.isArray(v.rows)).forEach((dim) => {
      const extra = `<div class="callout callout--quiet" style="margin-bottom:12px"><b>Norma:</b> ${esc(dim.norm)}<br><b>Material:</b> ${esc(dim.material)}<br><b>Acabado:</b> ${esc(dim.finish)}</div>`;
      addTableCard(g, 'perrillos', { name: dim.name, sub: dim.sub, cols: dim.cols, rows: dim.rows, source: dim.source }, CLIPS_DIM.source, extra);
    });
    {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>Montaje, reapriete e inspección</h3>
            <p>Pasos de montaje, calendario de reapriete según el número de ciclos e inspecciones; usos prohibidos.</p>
          </div>
          <span class="pill pill--red">Seguridad</span>
        </div>
        <div class="panel-body">
          <h4 class="mi-sub" style="margin-top:0">Montaje</h4>
          <div data-montaje></div>
          <h4 class="mi-sub">Reapriete e inspección</h4>
          <div data-reapriete></div>
          <h4 class="mi-sub">No usar en</h4>
          <ul class="mi-notes">${CLIPS_MAINT.prohibido.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          <div class="callout callout--red" style="margin-top:12px">${esc(CLIPS_MAINT.nota)}</div>
        </div>
      </article>`);
      card.querySelector('[data-montaje]').appendChild(buildTable({ cols: ['Figura', 'Qué hacer'], rows: CLIPS_MAINT.montaje, source: CLIPS_MAINT.source }, { textWrap: true }));
      card.querySelector('[data-reapriete]').appendChild(buildTable({ cols: ['Momento', 'Acción'], rows: CLIPS_MAINT.reapriete }, { textWrap: true }));
      addBlock(g, 'perrillos', card, ['Montaje reapriete inspección perrillos sujetacables', rowsText(CLIPS_MAINT.montaje), rowsText(CLIPS_MAINT.reapriete), CLIPS_MAINT.prohibido.join(' '), CLIPS_MAINT.nota, CLIPS_MAINT.source].join(' '));
    }
  }

  /* ---------- 6 · Tensores ---------- */
  {
    const g = makeGroup(
      'tensores',
      'Tensores y terminales rígidos',
      'Fichas de los tensores TS-10, TS-13 y TS-8/AFL, muelle de compresión del TS-8/AFL (grupos A y B, DIN 17223-B) y cotas de los terminales rígidos R06–R15.'
    );
    addTableCard(
      g,
      'tensores',
      {
        name: 'Fichas de tensor · TS-10, TS-13 y TS-8/AFL',
        sub: 'Modelos sin muelle (TS-10 y TS-13) y con muelle de aflojamiento (TS-8/AFL); fichas FT0005, FT0011 y FT0009.',
        cols: ['Modelo', 'Cable Ø (mm)', 'Rosca', 'Espárrago', 'Cazoleta', 'Dimensiones', 'Ficha'],
        rows: Object.values(TENSORES).map((t) => [
          t.name,
          `${t.range[0]}–${t.range[1]}`,
          t.thread,
          t.rod,
          t.plate.replace(/^Cazoleta:\s*/, ''),
          t.dims,
          t.ficha,
        ]),
        note: 'Cazoletas de chapa decapada DD11 con soldadura por laminación robotizada y zincado electrolítico; normativa UNE-EN 81-1 (9.2.3).',
      },
      '4 2 TENSOR 1 · 4 3 TENSOR 2 · 4 4 TENSOR 3',
      '',
      { textWrap: true }
    );
    addTableCard(g, 'tensores', { ...SPRING, name: 'Muelle del tensor TS-8/AFL · grupos A y B' }, '4 4 TENSOR 3.pdf');
    addTableCard(g, 'tensores', RIGID, '4 5 TENSORES.pdf');
  }

  /* ---------- 7 · Terminales (eficacia) ---------- */
  {
    const g = makeGroup('terminales', 'Eficacia de los terminales', esc(TERMINALS.desc));
    const card = h(`<article class="panel lib-card">
      <div class="panel-head">
        <div class="lib-card-title">
          <h3>Eficacia respecto a la carga de rotura mínima (CRM)</h3>
          <p>Un terminal del 100 % no introduce pérdidas en el conjunto; por debajo, el fabricante descuenta esa parte de la carga de rotura.</p>
        </div>
        <span class="pill pill--amber">${TERMINALS.groups.reduce((n, x) => n + x.items.length, 0)} terminales</span>
      </div>
      <div class="panel-body">
        <div class="term-groups" data-term></div>
        <div class="term-legend">
          <span><i class="dot dot--teal"></i>100 % · sin pérdidas</span>
          <span><i class="dot dot--amber"></i>80–90 % · pérdida moderada</span>
          <span><i class="dot dot--red"></i>50 % · solo para usos concretos</span>
        </div>
        <div data-term-table style="margin-top:14px"></div>
      </div>
    </article>`);
    const host = card.querySelector('[data-term]');
    const rows = [];
    TERMINALS.groups.forEach((gr) => {
      const box = h(`<div class="term-group"><h4>${esc(gr.name)}</h4><div class="term-rows"></div></div>`);
      gr.items.forEach(([label, pct]) => {
        const tone = pct >= 100 ? 'teal' : pct >= 80 ? 'amber' : 'red';
        const row = h(`<div class="term-row">
          <span class="term-name">${esc(label)}</span>
          <div class="bar-meter ${tone === 'teal' ? 'bar-meter--teal' : tone === 'amber' ? 'bar-meter--amber' : 'bar-meter--red'}"><i style="width:${pct}%"></i></div>
          <output class="term-pct term-pct--${tone}">${pct} %</output>
        </div>`);
        box.querySelector('.term-rows').appendChild(row);
        rows.push([label, pct]);
      });
      host.appendChild(box);
    });
    card.querySelector('[data-term-table]').appendChild(
      buildTable({ cols: ['Terminal', 'Eficacia (% CRM)'], rows, source: TERMINALS.source }, { maxHeight: true })
    );
    const haystack = [TERMINALS.desc, rowsText(rows), TERMINALS.source].join(' ');
    addBlock(g, 'terminales', card, haystack);
  }

  /* ---------- 8 · Sensores y centrales Micelect ---------- */
  {
    const g = makeGroup(
      'sensores',
      'Sensores y centrales de pesaje · Micelect',
      'Fichas de los 11 sensores (ILC-CANopen, ILC2, ILC3, LMC, WR, HPS, MBS, CAB, VG, CCP y SPB), las 9 centrales y equipos (LM3D, LMCAB, MWR-4, MWR-8, LM-CAN, FA, cajas USB, indicadores y RTS), la matriz de opciones y el resumen del catálogo.'
    );
    addTableCard(g, 'sensores', { ...SENSORS, name: 'Sensores Micelect · load weighing devices (resumen del catálogo)' }, SENSORS.source);
    SENSORS_FULL.forEach((s) => {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.kind)} · ${esc(s.pages)}</p>
          </div>
          <span class="pill pill--teal">${esc(s.id)}</span>
        </div>
        <div class="panel-body">
          <p class="small" style="color:#c9d5e2;line-height:1.55;margin:0 0 12px">${esc(s.summary)}</p>
          <div data-specs></div>
          <div data-sizes></div>
          <div data-table></div>
          ${s.wiring ? `<div class="mi-wiring" style="margin-top:12px"><h4 class="mi-sub">Cableado</h4>${wiringHtml(s.wiring)}</div>` : ''}
          ${(s.notes || []).map((n) => `<div class="callout callout--quiet" style="margin-top:10px">${esc(n)}</div>`).join('')}
        </div>
      </article>`);
      card.querySelector('[data-specs]').appendChild(buildTable({ cols: ['Especificación', 'Valor'], rows: s.specs, source: s.source }, { maxHeight: true, textWrap: true }));
      if (s.sizes) {
        const hostS = card.querySelector('[data-sizes]');
        hostS.style.marginTop = '12px';
        hostS.appendChild(h(`<h4 class="mi-sub" style="margin-top:0">${esc(s.sizes.title || 'Medidas')}</h4>`));
        hostS.appendChild(buildTable({ cols: s.sizes.cols, rows: s.sizes.rows, source: s.sizes.source || s.source }, { maxHeight: true }));
        if (s.sizes.note) hostS.appendChild(h(`<p class="note" style="margin-top:6px">${esc(s.sizes.note)}</p>`));
      }
      if (s.table) {
        const hostT = card.querySelector('[data-table]');
        hostT.style.marginTop = '12px';
        hostT.appendChild(h(`<h4 class="mi-sub" style="margin-top:0">${esc(s.table.title || 'Tabla')}</h4>`));
        hostT.appendChild(buildTable({ cols: s.table.cols, rows: s.table.rows, source: s.table.source || s.source }, { maxHeight: true }));
      }
      const haystack = [
        s.name, s.kind, s.id, s.summary, s.source,
        rowsText(s.specs), s.sizes ? `${s.sizes.title || ''} ${s.sizes.cols.join(' ')} ${rowsText(s.sizes.rows)} ${s.sizes.note || ''}` : '',
        s.table ? `${s.table.title || ''} ${s.table.cols.join(' ')} ${rowsText(s.table.rows)}` : '',
        Array.isArray(s.wiring) ? s.wiring.map((w) => w.join(' ')).join(' ') : s.wiring || '',
        (s.notes || []).join(' '),
      ].join(' ');
      addBlock(g, 'sensores', card, haystack);
    });
    CONTROLLERS.forEach((c) => {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>${esc(c.name)}</h3>
            <p>${esc(c.kind)} · ${esc(c.pages)}</p>
          </div>
          <span class="pill pill--amber">${esc(c.id)}</span>
        </div>
        <div class="panel-body">
          <p class="small" style="color:#c9d5e2;line-height:1.55;margin:0 0 12px">${esc(c.summary)}</p>
          <div data-specs></div>
          ${c.sizes ? '<div data-sizes style="margin-top:12px"></div>' : ''}
          ${c.note ? `<div class="callout callout--amber" style="margin-top:12px"><strong>Nota de discrepancia.</strong> ${esc(c.note)}</div>` : ''}
        </div>
      </article>`);
      card.querySelector('[data-specs]').appendChild(buildTable({ cols: ['Especificación', 'Valor'], rows: c.specs, source: c.source }, { maxHeight: true, textWrap: true }));
      if (c.sizes) {
        const hostS = card.querySelector('[data-sizes]');
        hostS.appendChild(h(`<h4 class="mi-sub" style="margin-top:0">${esc(c.sizes.title || 'Medidas')}</h4>`));
        hostS.appendChild(buildTable({ cols: c.sizes.cols, rows: c.sizes.rows, source: c.sizes.source || c.source }, { maxHeight: true }));
        if (c.sizes.note) hostS.appendChild(h(`<p class="note" style="margin-top:6px">${esc(c.sizes.note)}</p>`));
      }
      const haystack = [
        c.name, c.kind, c.id, c.summary, c.source, c.note || '',
        rowsText(c.specs),
        c.sizes ? `${c.sizes.title || ''} ${c.sizes.cols.join(' ')} ${rowsText(c.sizes.rows)} ${c.sizes.note || ''}` : '',
      ].join(' ');
      addBlock(g, 'sensores', card, haystack);
    });
    addTableCard(
      g, 'sensores',
      { name: OPTIONS_MATRIX.title, sub: 'Disponibilidad de cada opción en LM3D, LMCAB, MWR-4, MWR-8 y LM-CAN.', cols: OPTIONS_MATRIX.cols, rows: OPTIONS_MATRIX.rows, note: OPTIONS_MATRIX.note, source: OPTIONS_MATRIX.source },
      OPTIONS_MATRIX.source
    );
    addTableCard(
      g, 'sensores',
      { name: 'Resumen de sensores y centrales', sub: 'Qué mide o hace cada equipo del catálogo, en una sola tabla.', cols: ['Equipo', 'Tipo', 'Datos'], rows: SENSORS_SUMMARY, source: '5 PESACARGAS DE CABLES.pdf · catálogo Micelect' },
      '5 PESACARGAS DE CABLES.pdf',
      '',
      { textWrap: true }
    );
  }

  /* ---------- 9 · Equipos CYE y teoría ---------- */
  {
    const g = makeGroup(
      'equipos',
      'Equipos de taller, NTP 155 y guía EN 12385',
      'Tensiómetro Dillon Quick-Check, inspección NDT AMC LiftLC / Belt, polipastos y cintas CYETEX (catálogo CYE 2021), los 11 bloques de teoría de la NTP 155 y los 8 bloques de la guía EN 12385-2/3.'
    );
    Object.values(CYE_EQUIPOS).forEach((eq) => {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>${esc(eq.name)}</h3>
            <p>Catálogo ascensorista CYE 2021 · ${esc(eq.pages)}</p>
          </div>
          <span class="pill pill--amber">${eq.specs.length} filas</span>
        </div>
        <div class="panel-body">
          <p class="small" style="color:#c9d5e2;line-height:1.55;margin:0 0 12px">${esc(eq.summary)}</p>
          <div data-specs></div>
          ${(eq.notes || []).map((n) => `<div class="callout callout--quiet" style="margin-top:10px">${esc(n)}</div>`).join('')}
        </div>
      </article>`);
      card.querySelector('[data-specs]').appendChild(buildTable({ cols: ['Especificación', 'Valor'], rows: eq.specs, source: eq.source }, { maxHeight: true, textWrap: true }));
      addBlock(g, 'equipos', card, [eq.name, eq.summary, eq.pages, eq.source, rowsText(eq.specs), (eq.notes || []).join(' ')].join(' '));
    });
    NTP_THEORY.forEach((b, i) => {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>${String(i + 1).padStart(2, '0')} · ${esc(b.title)}</h3>
            <p>0 ntp_155.pdf · ${esc(b.pages)}</p>
          </div>
          <span class="pill pill--teal">NTP 155</span>
        </div>
        <div class="panel-body">
          ${b.body.map((p) => `<p class="small" style="color:#c9d5e2;line-height:1.55;margin:0 0 8px">${esc(p)}</p>`).join('')}
          <div class="callout callout--teal"><strong>Idea clave.</strong> ${esc(b.key)}</div>
        </div>
      </article>`);
      addBlock(g, 'equipos', card, [b.title, b.pages, b.body.join(' '), b.key, 'NTP 155'].join(' '));
    });
    EN_12385_NOTES.blocks.forEach((b) => {
      const card = h(`<article class="panel lib-card">
        <div class="panel-head">
          <div class="lib-card-title">
            <h3>${esc(b.title)}</h3>
            <p>${esc(EN_12385_NOTES.source)} · ${esc(b.pages)}</p>
          </div>
          <span class="pill">EN 12385</span>
        </div>
        <div class="panel-body">
          <p class="small" style="color:#c9d5e2;line-height:1.55;margin:0">${esc(b.body)}</p>
        </div>
      </article>`);
      addBlock(g, 'equipos', card, [b.title, b.pages, b.body, EN_12385_NOTES.source].join(' '));
    });
  }

  /* ---------- 10 · Manual del pesacargas VK-3 ---------- */
  {
    const g = makeGroup(
      'vk3',
      'Manual del pesacargas VK-3 · Micelect (rev. abril 2002)',
      'Tablas del manual transcrito de 5 1 MNUAL PESACARGAS.pdf (pp. 1–8): alarmas, configuración ConF, alimentación, mensajes de error y cotas del equipo. El resto del manual está en el módulo 05 · Pesacargas VK-3.'
    );
    const M = VK3_MANUAL;
    addTableCard(g, 'vk3', { name: 'Alarmas: AL C, AL S y AL A', sub: 'Parámetros del menú y significado de cada alarma.', cols: ['Parámetro', 'Alarma', 'Significado'], rows: M.alarms.rows, note: M.alarms.note, source: M.alarms.source }, M.alarms.source, '', { textWrap: true });
    addTableCard(g, 'vk3', { name: 'Configuración de la salida de display y los relés (ConF)', sub: M.aux.cade, cols: M.aux.conf.cols, rows: M.aux.conf.rows, source: M.aux.source }, M.aux.source, '', { textWrap: true });
    addTableCard(g, 'vk3', { name: 'Alimentación del equipo', cols: M.power.cols, rows: M.power.rows, source: M.power.source }, M.power.source, '', { textWrap: true });
    addTableCard(g, 'vk3', { name: 'Mensajes de error (Err1–Err5)', cols: M.errors.cols, rows: M.errors.rows, note: M.errors.note, source: M.errors.source }, M.errors.source, '', { textWrap: true });
    addTableCard(g, 'vk3', { name: 'Cotas del equipo (mm)', cols: M.dims.cols, rows: M.dims.rows, note: M.dims.note, source: M.dims.source }, M.dims.source);
  }

  /* ---------- 11 · Accesorios W+W ---------- */
  {
    const g = makeGroup(
      'accesorios',
      'Catálogo de accesorios · W+W',
      'Índice de las 15 secciones del catálogo general de componentes de ascensores (edición 2018/19) y las 66 tablas de producto y fichas repartidas por sus páginas. Los modelos 3D de las piezas están en el módulo 07 · Accesorios W+W.'
    );
    addTableCard(
      g, 'accesorios',
      { ...ACCESORIOS, name: 'Catálogo W+W · índice de secciones', sub: 'Las 15 secciones del catálogo de 180 páginas, con el rango de páginas y qué incluye cada una.' },
      '6 CATALOGO DE ACCESORIOS.pdf',
      '<p class="note" style="margin-top:12px">Las piezas con modelo 3D están en <a href="#/accesorios">07 · Accesorios W+W</a>.</p>',
      { textWrap: true }
    );
    WW_TABLES.forEach((t) => {
      addTableCard(g, 'accesorios', { name: t.title, cols: t.cols, rows: t.rows, note: t.note, source: t.source }, t.source, '', { textWrap: true });
    });
  }

  /* ---------- 12 · NTP 155 ---------- */
  {
    const g = makeGroup(
      'normas',
      'Reglas de oro · NTP 155',
      'Los doce números que resumen la NTP 155 y la OGSHT: coeficiente de seguridad, poleas, tambores, perrillos, revisiones y criterios de sustitución.'
    );
    const card = h(`<article class="panel lib-card">
      <div class="panel-head">
        <div class="lib-card-title">
          <h3>NTP 155 · Cables de acero (INSHT)</h3>
          <p>Resumen numérico de la nota técnica y de las referencias que cita (OGSHT art. 103.3, 112.2 y 112.6).</p>
        </div>
        <span class="pill pill--amber">${NTP_RULES.length} reglas</span>
      </div>
      <div class="panel-body"><div class="rule-grid" data-rules></div></div>
    </article>`);
    const host = card.querySelector('[data-rules]');
    NTP_RULES.forEach((r, i) => {
      host.appendChild(
        h(`<div class="rule-card" data-rule>
          <div class="rule-top"><span class="rule-n">${String(i + 1).padStart(2, '0')}</span><span class="rule-big">${esc(r.big)}</span><span class="rule-unit">${esc(r.unit)}</span></div>
          <h4>${esc(r.title)}</h4>
          <p>${esc(r.text)}</p>
        </div>`)
      );
    });
    const haystack = ['NTP 155 reglas', ...NTP_RULES.map((r) => `${r.title} ${r.big} ${r.unit} ${r.text}`)].join(' ');
    addBlock(g, 'normas', card, haystack);
  }

  /* ------------------------------------------------------------------ */
  /*  Filtros                                                             */
  /* ------------------------------------------------------------------ */

  CATS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.cat = c.id;
    b.textContent = c.label;
    b.setAttribute('aria-pressed', String(c.id === activeCat));
    b.addEventListener('click', () => {
      activeCat = c.id;
      catsEl.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === activeCat)));
      apply();
    });
    catsEl.appendChild(b);
  });

  function apply() {
    const q = norm(searchEl.value.trim());
    const terms = q.split(/\s+/).filter(Boolean);
    let shown = 0;
    const total = blocks.length;
    groups.forEach((g) => {
      let gCount = 0;
      g.blocks.forEach((b) => {
        const catOk = activeCat === 'all' || b.cat === activeCat;
        const textOk = terms.every((t) => b.haystack.includes(t));
        const visible = catOk && textOk;
        b.el.hidden = !visible;
        if (visible) {
          gCount++;
          shown++;
        }
      });
      g.el.hidden = gCount === 0;
      g.countEl.textContent = `${gCount} ${gCount === 1 ? 'bloque' : 'bloques'}`;
    });
    countEl.textContent = `Mostrando ${shown} de ${total} bloques de consulta`;
    emptyEl.hidden = shown > 0;
    clearEl.hidden = searchEl.value.length === 0;
  }

  let searchTimer = 0;
  searchEl.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(apply, 70);
  });
  clearEl.addEventListener('click', () => {
    searchEl.value = '';
    apply();
    searchEl.focus();
  });

  apply();

  return () => {
    clearTimeout(searchTimer);
  };
}

function wiringHtml(wiring) {
  if (typeof wiring === 'string') return `<p class="small" style="color:#c9d5e2;line-height:1.55;margin:0">${esc(wiring)}</p>`;
  return `<ul class="mi-wires">${wiring
    .map(([label, color]) => {
      const hex = WIRE_HEX[String(color).toLowerCase()] || '#8a95a3';
      return `<li><i style="background:${hex}"></i><span><b>${esc(label)}</b> · ${esc(color)}</span></li>`;
    })
    .join('')}</ul>`;
}
