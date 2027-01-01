// Módulo 12 · Fuentes: los 15 documentos originales, miniaturas y módulos que alimentan.
import { viewHead, esc, icon } from '../ui.js';
import { DOCS } from '../data.js';
import { STATS } from '../lib/stats.js';

const MODULE_LABELS = {
  cable: { n: '01', label: 'El cable de acero' },
  torsion: { n: '02', label: 'Torsión y enrollado' },
  perrillos: { n: '03', label: 'Perrillos y gaza' },
  tensores: { n: '04', label: 'Tensores y terminales' },
  pesacargas: { n: '05', label: 'Pesacargas VK-3' },
  parada: { n: '06', label: 'Parada TEMP2000' },
  accesorios: { n: '07', label: 'Accesorios W+W' },
  especiales: { n: '08', label: 'Cables especiales' },
  micelect: { n: '09', label: 'Sensores Micelect' },
  biblioteca: { n: '10', label: 'Biblioteca técnica' },
};

const WIDE = new Set(['pasos-gaza', 'antipatinaje']);
// etiquetas de filtro más cortas que el tipo exacto
const CHIP_GROUPS = [
  { id: 'all', label: 'Todos', match: () => true },
  { id: 'norma', label: 'Normas', match: (d) => d.kind === 'Norma técnica' },
  { id: 'catalogo', label: 'Catálogos', match: (d) => d.kind.startsWith('Catálogo') },
  { id: 'ficha', label: 'Fichas técnicas', match: (d) => d.kind === 'Ficha técnica' },
  { id: 'manual', label: 'Manuales', match: (d) => d.kind === 'Manual' },
  { id: 'esquema', label: 'Esquemas', match: (d) => d.kind === 'Esquema' },
];

export function mount(root) {
  const totalPages = DOCS.reduce((n, d) => n + d.pages, 0);
  const pdfCount = DOCS.filter((d) => d.file.toLowerCase().endsWith('.pdf')).length;

  root.innerHTML = `
    ${viewHead({
      num: '12',
      kicker: 'Fuentes',
      tone: 'teal',
      title: 'Fuentes: <em>los 15 documentos</em>',
      lead: 'Todo lo que ves en el sitio sale de estos archivos de la carpeta CABLES. Aquí están las miniaturas de la primera página, el tamaño, las páginas y los módulos que utiliza cada uno. Los originales no se han modificado.',
      source: `${DOCS.length} documentos · ${pdfCount} PDF + ${DOCS.length - pdfCount} PNG · ${totalPages} páginas · carpeta CABLES`,
    })}

    <div class="stats" style="margin-bottom:20px">
      <div class="stat stat--amber"><div class="stat-k">Documentos</div><div class="stat-v">${DOCS.length}<small>fuentes</small></div><div class="stat-s">${pdfCount} PDF y ${DOCS.length - pdfCount} esquema PNG</div></div>
      <div class="stat stat--teal"><div class="stat-k">Páginas</div><div class="stat-v">${totalPages}<small>pág.</small></div><div class="stat-s">catálogos, fichas, manual y norma</div></div>
      <div class="stat stat--green"><div class="stat-k">Módulos</div><div class="stat-v">${STATS.modules}<small>módulos</small></div><div class="stat-s">9 temáticos + biblioteca, inicio, reto y fuentes</div></div>
      <div class="stat stat--green"><div class="stat-k">Cobertura 3D</div><div class="stat-v">15/15<small>documentos</small></div><div class="stat-s">cada documento alimenta al menos un módulo con modelo 3D</div></div>
    </div>

    <div class="section-head" style="margin-top:0">
      <div>
        <h2>Biblioteca de originales</h2>
        <p>Cada ficha enlaza a los módulos donde se explota su contenido. Las miniaturas son la primera página del documento.</p>
      </div>
      <div class="chip-row" id="src-chips" role="group" aria-label="Filtrar documentos por tipo"></div>
    </div>

    <div class="doc-grid" id="doc-grid"></div>
    <div class="callout callout--quiet lib-empty" id="doc-empty" hidden><strong>Nada por aquí.</strong> No hay documentos de ese tipo.</div>

    <div class="two-col" style="margin-top:22px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Cómo se han usado</div></div>
        <div class="panel-body">
          <div class="kv">
            <dt>Texto y datos</dt><dd>Extraídos de los PDF y del esquema PNG; cada tabla del sitio indica documento y página.</dd>
            <dt>Miniaturas</dt><dd>Primera página de cada documento, reducida a JPG para que el sitio cargue rápido.</dd>
            <dt>Modelos 3D</dt><dd>Generados por código (Three.js): no hay mallas externas ni descargas.</dd>
            <dt>Fuente de los gráficos</dt><dd>Los planos originales (TEMP2000, pasos de gaza) se han redibujado en SVG o Canvas para poder interactuar con ellos.</dd>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Créditos y alcance</div><span class="pill">Didáctico</span></div>
        <div class="panel-body">
          <div class="callout callout--teal"><strong>Material didáctico.</strong> El sitio resume y explica documentación técnica de sus autores y fabricantes (INSHT, CYE, Bezabala, Geham, Green Pin, Micelect, W+W, Electromegom). Las marcas, planos y catálogos pertenecen a sus titulares.</div>
          <div class="callout callout--red" style="margin-top:12px"><strong>No sustituye al fabricante.</strong> Antes de instalar, tensar, calibrar o modificar un equipo, sigue el manual y el plano original. Las cifras de los módulos son las de los documentos; los tiempos T1/T2 del TEMP2000 son ajustables en la simulación y no figuran en el plano.</div>
          <div class="callout callout--quiet" style="margin-top:12px"><strong>Carpeta CABLES.</strong> Los 15 archivos originales se conservan intactos en <span class="mono">CABLES/</span>, fuera de <span class="mono">docs/</span>.</div>
        </div>
      </section>
    </div>`;

  const grid = root.querySelector('#doc-grid');
  const chipsEl = root.querySelector('#src-chips');
  const emptyEl = root.querySelector('#doc-empty');
  let active = 'all';

  DOCS.forEach((d) => {
    const wide = WIDE.has(d.slug);
    const card = document.createElement('article');
    card.className = 'doc-card';
    card.dataset.kind = d.kind;
    const links = d.modules.length
      ? d.modules
          .map((id) => {
            const m = MODULE_LABELS[id];
            return m ? `<a href="#/${id}">${m.n} · ${esc(m.label)}</a>` : '';
          })
          .join('')
      : '<span>Consulta · sin módulo 3D</span>';
    card.innerHTML = `
      <div class="doc-thumb ${wide ? 'doc-thumb--wide' : ''}">
        <img src="assets/thumbs/${esc(d.slug)}.jpg" alt="Primera página de ${esc(d.title)}" loading="lazy" width="${wide ? 480 : 420}" height="${wide ? 340 : 593}">
      </div>
      <div class="doc-info">
        <div class="doc-meta">
          <span class="pill pill--amber">${esc(d.kind)}</span>
          <span class="pill">${d.pages} ${d.pages === 1 ? 'pág.' : 'págs.'}</span>
          <span class="pill pill--teal">${esc(d.size)}</span>
        </div>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.desc)}</p>
        <div class="doc-file">${icon('book')} CABLES/${esc(d.file)}</div>
        <div class="doc-links">${links}</div>
      </div>`;
    grid.appendChild(card);
  });

  function apply() {
    const grp = CHIP_GROUPS.find((c) => c.id === active) || CHIP_GROUPS[0];
    let shown = 0;
    grid.querySelectorAll('.doc-card').forEach((card) => {
      const ok = grp.match({ kind: card.dataset.kind });
      card.hidden = !ok;
      if (ok) shown++;
    });
    emptyEl.hidden = shown > 0;
  }

  CHIP_GROUPS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.cat = c.id;
    b.textContent = c.label;
    b.setAttribute('aria-pressed', String(c.id === active));
    b.addEventListener('click', () => {
      active = c.id;
      chipsEl.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === active)));
      apply();
    });
    chipsEl.appendChild(b);
  });

  apply();
}
