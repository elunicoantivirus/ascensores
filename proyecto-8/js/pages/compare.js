// ---------------------------------------------------------------------------
// pages/compare.js — Tabla comparativa, gráfico de aceite y selector por carga.
// ---------------------------------------------------------------------------
import { MACHINES, BRANDS, getDoc } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal, srcTag } from '../ui.js';
import { mountWidget } from '../widgets.js';

const ND = '<span class="nd">No indicado</span>';

const ROWS = [
  {
    id: 'lince', name: 'Lince', brand: 'sassi', load: '2.500 kg', ratio: '1/37 · 1/49', oil: '2,5 L', oilNum: 2.5, weight: ND, speed: '0,58–1,27 m/s', power: '4/16: 3,5–4,8 kW · VVVF: 2,2–5,1 kW', docs: ['ficha-lince'],
  },
  {
    id: 's38', name: 'S38 / S38-S', brand: 'sassi', load: '3.000 / 3.300 kg', ratio: '1/71 · 1/55 · 1/45 · 2/57', oil: '3,5 L', oilNum: 3.5, weight: '192 / 199 kg', speed: '0,39–1,93 m/s', power: '4/16: 4,0–5,5 · 6/24: 2,9–3,3 · VVVF: 3,3–7,3 kW', docs: ['ficha-s38'],
  },
  {
    id: 's48', name: 'S48 / S48-S', brand: 'sassi', load: '3.100 / 3.400 kg', ratio: '1/60 · 1/47 · 2/71 · 3/56', oil: '3,6 L', oilNum: 3.6, weight: '243 / 252 kg', speed: '0,52–2,94 m/s', power: '4/16: 3,5–7,3 · 6/24: 2,9–4,0 · VVVF: 3,3–11,4 kW', docs: ['catalogo-sassi'],
  },
  {
    id: 's58', name: 'S58 / S58-S', brand: 'sassi', load: '4.000 kg', ratio: '1/61 · 1/49 · 1/39 · 2/53 · 3/47', oil: '5,5 L', oilNum: 5.5, weight: '281 kg (S58-S)', speed: '0,51–3,49 m/s', power: '4/16: 4,0–11,0 · 6/24: 2,9–6,6 · VVVF: 3,3–19,1 kW', docs: ['ficha-s58'],
  },
  {
    id: 'fay30', name: 'FAY 30 / FAY 30 S', brand: 'faymesa', load: ND, ratio: ND, oil: '2,5 L', oilNum: 2.5, weight: '206–228 / 213–235 kg', speed: ND, power: ND, docs: ['ficha-fay30'],
  },
  {
    id: 'm50', name: 'M50P / M50N', brand: 'montanari', load: '750 kg <small>(solo montacargas)</small>', ratio: '1/53 · 1/41', oil: '1,0 L', oilNum: 1.0, weight: '55 kg', speed: '0,21–0,71 m/s <small>(tablas)</small>', power: '0,75–1,1 kW <small>(tablas de tiro)</small>', docs: ['ficha-m50'],
  },
  {
    id: 'penta', name: 'Penta / Penta 830', brand: 'montanari', load: ND, ratio: 'Penta 830: 1/50 · 1/43 · 1/37 · 2/50 · 2/41 · 3/43 · 4/37 · 1/60', oil: '3 L / 6 L', oilNum: 6, oilText: '3 L / 6 L', weight: '250 / 400 kg', speed: ND, power: ND, docs: ['manual-montanari'],
  },
];

// Barras de aceite (máquina -> litros). Penta se dibuja con su versión 830 (6 L) y se anota el Penta (3 L).
const OIL_BARS = [
  { name: 'Penta 830', machine: 'penta', brand: 'montanari', l: 6, label: '6 L', sub: 'Penta: 3 L', doc: 'manual-montanari' },
  { name: 'S58 / S58-S', machine: 's58', brand: 'sassi', l: 5.5, label: '5,5 L', doc: 'ficha-s58' },
  { name: 'S48 / S48-S', machine: 's48', brand: 'sassi', l: 3.6, label: '3,6 L', doc: 'catalogo-sassi' },
  { name: 'S38 / S38-S', machine: 's38', brand: 'sassi', l: 3.5, label: '3,5 L', doc: 'ficha-s38' },
  { name: 'FAY 30 / 30 S', machine: 'fay30', brand: 'faymesa', l: 2.5, label: '2,5 L', doc: 'ficha-fay30' },
  { name: 'Lince', machine: 'lince', brand: 'sassi', l: 2.5, label: '2,5 L', doc: 'ficha-lince' },
  { name: 'M50P / M50N', machine: 'm50', brand: 'montanari', l: 1.0, label: '1,0 L', doc: 'ficha-m50' },
];

export function comparePage() {
  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>Comparar</span></nav>
        <span class="eyebrow">${icon('compare', 14)} Comparador</span>
        <h1>Todas las máquinas, de un vistazo</h1>
        <p class="lead">Carga estática, relaciones, aceite, peso, velocidad y potencia según los documentos del aula. Las casillas marcadas como <span class="nd">No indicado</span> son datos que el manual no da: no se han rellenado con suposiciones.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="cmp-wrap">
          <div class="cmp-scroll">
            <table class="cmp">
              <thead>
                <tr><th>Máquina</th><th>Carga estática</th><th>Relaciones</th><th>Aceite</th><th>Peso</th><th>Velocidad</th><th>Potencia</th></tr>
              </thead>
              <tbody>
                ${ROWS.map(r => `<tr>
                  <td class="cmp__name">
                    <a href="#/maquina/${r.id}"><span class="dot dot--brand" style="--c:${BRANDS[r.brand].color}"></span><strong>${esc(r.name)}</strong></a>
                    <small>${esc(BRANDS[r.brand].name)}</small>
                  </td>
                  <td data-th="Carga estática">${r.load}</td>
                  <td data-th="Relaciones">${r.ratio}</td>
                  <td data-th="Aceite"><strong>${esc(r.oil)}</strong></td>
                  <td data-th="Peso">${r.weight}</td>
                  <td data-th="Velocidad">${r.speed}</td>
                  <td data-th="Potencia">${r.power}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <p class="cmp-foot">${icon('info', 14)} Fuentes: fichas y catálogo de Alberto Sassi, manual escaneado FAY 30, ficha M50 y manual Montanari (parte en español). Pulsa el nombre de una máquina para ver sus tablas completas con enlace a cada página del PDF. <span class="nd">No indicado</span> = el documento del aula no lo recoge.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="two-col">
          <div class="panel">
            <div class="panel__head">
              <h2>${icon('droplet', 20)} Capacidad de aceite</h2>
              <span class="panel__sub">litros por cárter</span>
            </div>
            <div class="bars">
              ${OIL_BARS.map(b => `<div class="bars__row">
                <a class="bars__name" href="#/maquina/${b.machine}">${esc(b.name)}</a>
                <div class="bars__track"><span class="bars__fill" style="--w:${(b.l / 6) * 100}%;--c:${BRANDS[b.brand].color}"></span></div>
                <span class="bars__val">${esc(b.label)}${b.sub ? ` <small>(${esc(b.sub)})</small>` : ''}</span>
              </div>`).join('')}
            </div>
            <p class="panel__note">${icon('lightbulb', 14)} El Penta 830 (6 L) es el que más aceite lleva y el M50 (1 L) el que menos. El Penta normal lleva 3 L. La variante S58-S se suministra sin aceite: se llena antes de la puesta en marcha.</p>
          </div>

          <div class="panel panel--facts">
            <div class="panel__head">
              <h2>${icon('lightbulb', 20)} Lo que conviene recordar</h2>
            </div>
            <ul class="facts">
              <li><strong>Más carga no siempre es más aceite.</strong> El S58 (4.000 kg) lleva 5,5 L, pero el Penta 830 (400 kg de peso propio) lleva 6 L por su construcción y refrigeración.</li>
              <li><strong>El aceite se cuenta en horas la primera vez</strong> (350 h mineral / 700 h sintético) y en meses después (12–18 / 24–36).</li>
              <li><strong>Un motor no basta para comparar.</strong> El mismo reductor admite potencias muy distintas según sea 4/16 polos, 6/24 o VVVF.</li>
              <li><strong>El M50 es otra liga:</strong> 750 kg y 55 kg de peso, exclusivo de montacargas; reduce con piñón y corona, no con tornillo sinfín.</li>
              <li><strong>FAY 30 y Penta:</strong> su carga nominal no está en el manual en español. Si la necesitas, va en la placa del reductor.</li>
            </ul>
            <div class="panel__docs">
              ${['manual-sassi-es', 'ficha-s38', 'ficha-s58', 'ficha-lince', 'ficha-fay30', 'manual-montanari', 'ficha-m50'].map(id => srcTag(id)).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head">
          <div>
            <span class="eyebrow">${icon('compass', 14)} Selector por carga</span>
            <h2>¿Qué máquina necesitas?</h2>
            <p>Mueve la carga y elige el tipo de instalación. El selector solo usa la carga estática máxima documentada en los PDF del aula y te dice, máquina por máquina, si cumple, se queda corta o no tiene dato.</p>
          </div>
        </div>
        <div id="cmp-chooser" class="reveal"></div>
      </div>
    </section>
  `;

  return {
    title: 'Comparar',
    nav: 'comparar',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      const chooser = root.querySelector('#cmp-chooser');
      if (chooser) cleanups.push(mountWidget('chooser', chooser));
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
