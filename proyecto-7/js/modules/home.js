// Módulo 00 · Inicio: portada 3D, estado de progreso y acceso a los 13 módulos.
import { createStage, THREE, prefersReducedMotion } from '../engine.js';
import { buildRope } from '../lib/rope.js';
import { store, esc, icon } from '../ui.js';
import { SITE, DOCS, QUIZ, NTP_RULES } from '../data.js';
import { STATS, LIB_BLOCKS, LIB_ROWS } from '../lib/stats.js';

const MODULES = [
  {
    id: 'inicio',
    n: '00',
    title: 'Inicio',
    desc: 'Portada con el cable 6×19 en 3D, el estado de tu recorrido y el acceso directo a los trece módulos.',
  },
  {
    id: 'cable',
    n: '01',
    title: 'El cable de acero',
    desc: 'Generador procedural de 6×7 a 8×19, despiece por alambres, sección 2D y notación EN 12385.',
  },
  {
    id: 'torsion',
    n: '02',
    title: 'Torsión y enrollado',
    desc: 'Torsión Lang o cruzada, regla de la mano para arrollar en tambores y el fallo típico del tambor.',
  },
  {
    id: 'perrillos',
    n: '03',
    title: 'Perrillos y gaza',
    desc: 'Montaje paso a paso de la gaza con perrillos, separación 6–8 d, par de apriete y errores de montaje.',
  },
  {
    id: 'tensores',
    n: '04',
    title: 'Tensores y terminales',
    desc: 'TS-10, TS-13 y TS-8/AFL con muelle: despiece, apriete, flecha del muelle y terminales rígidos.',
  },
  {
    id: 'pesacargas',
    n: '05',
    title: 'Pesacargas VK-3',
    desc: 'Cabina, carga, alarmas AL-A / AL-C / AL-S, HOLD y la calibración con cabina vacía y peso conocido.',
  },
  {
    id: 'parada',
    n: '06',
    title: 'Parada TEMP2000',
    desc: 'Detecta patinaje de cables o falta de arranque: limitador, imán, detector, T1/T2 y el relé RL1.',
  },
  {
    id: 'accesorios',
    n: '07',
    title: 'Accesorios W+W',
    desc: `${STATS.wwPieces} piezas del catálogo W+W en 3D repartidas en ${STATS.wwSections - 1} apartados: coberturas de polea, faldones, puffer, pasamanos, encoder, iluminación de cabina, caja de foso, escalera y llave triangular.`,
  },
  {
    id: 'especiales',
    n: '08',
    title: 'Cables especiales',
    desc: 'Altas prestaciones, cables de ascensor, generalistas, cordones, inoxidables y equipos CYE con esquemas 3D de cable y cuatro modelos de equipo.',
  },
  {
    id: 'micelect',
    n: '09',
    title: 'Sensores Micelect',
    desc: 'Once sensores y nueve centrales de pesaje en 3D: ILC-CANopen, ILC2, ILC3, LMC, WR, HPS, MBS, CAB, VG, CCP, SPB, LM3D, MWR y LM-CAN.',
  },
  {
    id: 'biblioteca',
    n: '10',
    title: 'Biblioteca técnica',
    desc: `${LIB_BLOCKS} bloques de consulta con todas las tablas de los catálogos, fichas, manuales y la NTP 155 en un buscador único.`,
  },
  {
    id: 'reto',
    n: '11',
    title: 'Reto final',
    desc: '15 preguntas con explicación y referencia. Acierta 12 para marcar el reto como superado.',
  },
  {
    id: 'fuentes',
    n: '12',
    title: 'Fuentes',
    desc: 'Los 15 documentos originales, con su miniatura, tamaño, páginas y los módulos que alimentan.',
  },
];

export function mount(root, ctx) {
  const visited = new Set(store.get('visited', ['inicio']));
  const done = new Set(store.get('done', []));
  const best = store.get('quizBest', null);
  const docsCount = DOCS.length;
  const pdfCount = DOCS.filter((d) => d.file.toLowerCase().endsWith('.pdf')).length;

  root.innerHTML = `
    <section class="hero">
      <div class="hero-copy panel">
        <div class="kicker">Cables 3D · ${esc(SITE.tagline)}</div>
        <h1>Cables de acero y ascensores, <em>en 3D</em></h1>
        <p>${docsCount} documentos técnicos convertidos en ${STATS.modules} módulos navegables: cables generados alambre a alambre, perrillos, tensores, pesacargas, parada antipatinaje, accesorios W+W, cables especiales, sensores Micelect y toda la biblioteca. Sin conexión, sin build step, listo para GitHub Pages.</p>
        <div class="hero-actions">
          <a class="btn btn--primary" href="#/cable">${icon('cube')} Empezar por el cable</a>
          <a class="btn btn--teal" href="#/reto">${icon('play')} Ir al reto</a>
          <a class="btn btn--ghost" href="#/biblioteca">${icon('book')} Biblioteca</a>
        </div>
        <div class="hero-badges">
          <span class="pill pill--amber">${docsCount} documentos</span>
          <span class="pill pill--teal">${STATS.modules} módulos</span>
          <span class="pill">${LIB_BLOCKS} bloques de consulta</span>
          <span class="pill pill--green">${QUIZ.length} preguntas</span>
        </div>
        <div class="hero-figure">
          <div><b>${pdfCount}</b>PDF + 1 PNG</div>
          <div><b>${LIB_ROWS}</b>filas de datos</div>
          <div><b>${NTP_RULES.length}</b>reglas NTP 155</div>
          <div><b>${best ? `${best.score}/${best.total}` : '—'}</b>mejor en el reto</div>
        </div>
      </div>

      <section class="hero-stage panel" aria-label="Vista 3D del cable">
        <div class="stage-wrap hero-stage-wrap">
          <canvas id="hero-canvas" aria-label="Cable de acero 6×19 rotando en 3D"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="hero-hud"></span>
          </div>
        </div>
      </section>
    </section>

    <div class="section-head">
      <div>
        <h2>Los ${STATS.modules} módulos</h2>
        <p>Empieza por donde quieras; cada uno es autocontenido y guarda su estado en este navegador.</p>
      </div>
      <span class="pill pill--teal">${Math.min(visited.size, STATS.modules)} de ${STATS.modules} visitados${done.size ? ` · ${done.size} ${done.size === 1 ? 'reto superado' : 'retos superados'}` : ''}</span>
    </div>
    <div class="module-grid" id="module-grid"></div>

    <div class="two-col" style="margin-top:26px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Por qué está hecho así</div></div>
        <div class="panel-body">
          <div class="callout callout--teal"><strong>Generado, no pintado.</strong> El cable 3D se construye alambre a alambre a partir de la construcción y la torsión elegidas (6×7, 6×19, 6×37, 8×19…), no a partir de un modelo prefabricado: por eso el despiece, la sección y la notación encajan entre sí.</div>
          <div class="callout" style="margin-top:12px"><strong>Los datos son de los documentos.</strong> Diámetros, sección, rotura, par de apriete, umbrales de alarma y temporizadores proceden de los documentos de la carpeta <span class="mono">CABLES</span>; cada tabla y cada cifra cita su fuente.</div>
          <div class="callout callout--quiet" style="margin-top:12px"><strong>Estático de verdad.</strong> No hay build step ni dependencias externas: Three.js va empaquetado y el routing es por hash. Se sirve tal cual desde <span class="mono">docs/</span> en GitHub Pages.</div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Recorrido sugerido</div><span class="pill pill--amber">Si no sabes por dónde empezar</span></div>
        <div class="panel-body">
          <ol class="steps-route">
            <li><a href="#/cable">01 · El cable</a> — cómo está hecho y cómo se nombra.</li>
            <li><a href="#/torsion">02 · Torsión y enrollado</a> — Lang o cruzado, y la regla de la mano.</li>
            <li><a href="#/perrillos">03 · Perrillos y gaza</a> — el montaje que no admite errores.</li>
            <li><a href="#/tensores">04 · Tensores</a> — cómo se tensa y mide el cable.</li>
            <li><a href="#/pesacargas">05 · Pesacargas</a> y <a href="#/parada">06 · Parada</a> — la seguridad del ascensor.</li>
            <li><a href="#/accesorios">07 · Accesorios W+W</a> — cobertura de polea, faldón, puffer, luces, caja de foso, escalera, llave triangular.</li>
            <li><a href="#/especiales">08 · Cables especiales</a> — altas prestaciones, inoxidables, cordones y equipos CYE.</li>
            <li><a href="#/micelect">09 · Sensores Micelect</a> — sensores y centrales de pesaje en 3D.</li>
            <li><a href="#/biblioteca">10 · Biblioteca</a> — todas las tablas para consultar.</li>
            <li><a href="#/reto">11 · Reto</a> — comprueba lo aprendido.</li>
          </ol>
        </div>
      </section>
    </div>`;

  /* ------------------------------------------------------------------ */
  /*  Tarjetas de módulos                                                 */
  /* ------------------------------------------------------------------ */

  const grid = root.querySelector('#module-grid');
  const statusFor = (m) => {
    if (m.id === 'reto' && done.has('reto')) return { txt: 'superado', cls: 'mod-card--done' };
    if (visited.has(m.id)) return { txt: 'visitado', cls: 'mod-card--visited' };
    return { txt: 'pendiente', cls: 'mod-card--new' };
  };

  MODULES.forEach((m) => {
    const st = statusFor(m);
    const card = document.createElement('a');
    card.className = `mod-card ${st.cls} ${done.has(m.id) ? 'is-done' : ''}`;
    card.href = `#/${m.id}`;
    card.innerHTML = `
      <span class="mod-top"><span class="n">${m.n}</span><span class="mod-state">${esc(st.txt)}</span></span>
      <h3>${esc(m.title)}</h3>
      <p>${esc(m.desc)}</p>
      <span class="go">${st.txt === 'superado' ? '✓ ' : ''}Abrir módulo ${icon('arrow')}</span>`;
    card.addEventListener('click', (e) => {
      if (!ctx?.navigate) return;
      e.preventDefault();
      ctx.navigate(m.id);
    });
    grid.appendChild(card);
  });

  /* ------------------------------------------------------------------ */
  /*  Escena 3D                                                         */
  /* ------------------------------------------------------------------ */

  const canvas = root.querySelector('#hero-canvas');
  const hud = root.querySelector('#hero-hud');
  const auto = !prefersReducedMotion();

  const stage = createStage(canvas, {
    fov: 36,
    position: [3.6, 1.4, 5.4],
    target: [0, 0, 0],
    floor: false,
    shadow: false,
    autoRotate: auto,
    autoRotateSpeed: 0.3,
    minRadius: 3,
    maxRadius: 26,
    exposure: 1.08,
  });

  const rope = buildRope({
    construction: '6x19',
    lay: 'regular',
    dir: 'z',
    core: 'iwrc',
    finish: 'galvanizado',
    length: 13,
  });
  const g = rope.group;
  g.scale.setScalar(0.6);
  g.rotation.set(0.16, Math.PI / 2 - 0.22, 0.52);
  stage.add(g);
  hud.innerHTML = `<b>6×19S – IWRC · sZ</b><span class="sep"></span>alambre a alambre<span class="sep"></span>${rope.wireCount} alambres`;

  stage.addTag('Cordón exterior', (v) => v.set(0.42, 0.38, 0.3), { tone: 'amber', dx: 14, dy: -26 });
  stage.addTag('Alma IWRC', (v) => v.set(-0.45, -0.36, 0.22), { tone: 'teal', dx: -16, dy: 30 });

  stage.flyToObject(g, { pad: 1.06, dir: [0.1, 0.16, 1], targetOffset: new THREE.Vector3(0, 0.02, 0), immediate: true });
  stage.start();

  return () => {
    stage.dispose();
  };
}
