// ---------------------------------------------------------------------------
// pages/home.js — Portada del aula: hero con visor 3D, máquinas, diorama,
// ruta de aprendizaje y pipeline de construcción.
// ---------------------------------------------------------------------------
import { MACHINES, LESSONS, MODELS_META, MODEL_ORDER, MACHINE_BY_ID, BRANDS, DOCS, getMachine } from '../data.js';
import { icon } from '../icons.js';
import { esc, machineCard, setupReveal, fmtInt } from '../ui.js';
import { store } from '../store.js';
import { Viewer3D } from '../viewer.js';
import { Diorama } from '../diorama.js';

const SHORT = { s38: 'S38', s48: 'S48', s58: 'S58', lince: 'Lince', fay30: 'FAY 30', m50p: 'M50P', m50n: 'M50N', penta: 'Penta', penta830: 'Penta 830' };

export function homePage() {
  const st = store.state;
  const lessonsHtml = LESSONS.map(l => {
    const s = st.lessons[l.id];
    const done = s && s.done;
    return `<a class="lcard-link reveal ${done ? 'is-done' : ''}" href="#/leccion/${l.id}">
      <span class="lcard-link__num">${String(l.num).padStart(2, '0')}</span>
      <span class="lcard-link__ico">${icon(l.icon, 22)}</span>
      <span class="lcard-link__body">
        <strong>${esc(l.title)}</strong>
        <small>${esc(l.subtitle)}</small>
      </span>
      <span class="lcard-link__meta">${done ? `<span class="st st--done">${icon('check', 12)} Completada</span>` : `<span class="muted">${l.minutes} min</span>`} ${icon('arrow-right', 16)}</span>
    </a>`;
  }).join('');

  const stats = [
    { n: String(DOCS.length), l: 'documentos originales', i: 'file' },
    { n: String(MACHINES.length), l: 'máquinas reales', i: 'gear' },
    { n: String(MODEL_ORDER.length), l: 'modelos 3D interactivos', i: 'box' },
    { n: String(LESSONS.length), l: 'lecciones con retos', i: 'compass' },
  ];

  const html = `
    <section class="hero">
      <div class="container hero__grid">
        <div class="hero__copy">
          <span class="eyebrow">${icon('sparkles', 14)} Aula interactiva · 13 PDF convertidos en 3D</span>
          <h1>Aprende cómo se mueve un ascensor, <span class="hl">pieza a pieza</span>.</h1>
          <p class="lead">Abre reductores reales de ascensor, gira su polea, corta la corriente para ver actuar al freno y descubre por qué un tornillo sinfín puede con una cabina de 4.000 kg. Todo sale de los manuales, fichas y planos originales de <strong>Alberto Sassi</strong>, <strong>FAYMESA</strong> y <strong>Montanari</strong>.</p>
          <div class="hero__cta">
            <a class="btn btn--primary btn--lg" href="#/leccion/anatomia">${icon('play', 16)} Empezar la ruta</a>
            <a class="btn btn--ghost btn--lg" href="#/maquinas">${icon('grid', 16)} Ver las 7 máquinas</a>
          </div>
          <ul class="hero__meta">
            <li>${icon('check', 14)} 100 % estático: se publica en GitHub Pages</li>
            <li>${icon('check', 14)} Sin registro: tu progreso se guarda en el navegador</li>
            <li>${icon('check', 14)} Cada dato, con enlace a su PDF original</li>
          </ul>
        </div>

        <div class="hero__viewer-wrap">
          <div class="hero__card">
            <div class="hero__card-top">
              <div class="hero__card-title"><span class="live-dot"></span> Visor 3D en vivo</div>
              <div class="hero__card-hint">${icon('mouse', 13)} Arrastra · rueda · clic en las piezas</div>
            </div>
            <div class="hero__stage" id="hero-viewer"></div>
            <div class="hero__modelbar">
              <div class="hero__chips" role="group" aria-label="Elegir modelo 3D">
                ${MODEL_ORDER.map(id => `<button type="button" class="chip-btn ${id === 's38' ? 'is-active' : ''}" data-model="${id}" aria-pressed="${id === 's38'}">${SHORT[id]}</button>`).join('')}
              </div>
              <div class="hero__card-foot">
                <div class="hero__caption">
                  <strong id="hero-model-name">S38 · S38-S</strong>
                  <span id="hero-model-sub">Alberto Sassi · 3.000 / 3.300 kg · aceite 3,5 L</span>
                </div>
                <div class="hero__toggles">
                  <button type="button" class="tgl" data-tog="xray" aria-pressed="false">${icon('eye', 14)} <span>Rayos X</span></button>
                  <button type="button" class="tgl" data-tog="explode" aria-pressed="false">${icon('layers', 14)} <span>Despiece</span></button>
                  <button type="button" class="tgl is-on" data-tog="autoRotate" aria-pressed="true">${icon('rotate', 14)} <span>Giro</span></button>
                </div>
              </div>
              <a class="hero__link" id="hero-model-link" href="#/maquina/s38">Abrir la ficha del S38 ${icon('arrow-right', 14)}</a>
            </div>
          </div>
          <div class="hero__float hero__float--a"><b>v = π·D·n / (60·i)</b><span>0,40 m · 1.500 rpm · 1/55 → 0,57 m/s</span></div>
          <div class="hero__float hero__float--b">${icon('octagon', 16)}<span><b>Sin corriente</b> el freno se cierra solo</span></div>
        </div>
      </div>
      <div class="container">
        <div class="stats reveal">
          ${stats.map(s => `<div class="stat"><span class="stat__ico">${icon(s.i, 20)}</span><b class="stat__n">${s.n}</b><span class="stat__l">${s.l}</span></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="sec-head">
          <div>
            <span class="eyebrow">${icon('grid', 14)} Catálogo vivo</span>
            <h2>Siete máquinas, nueve modelos 3D</h2>
            <p>De los compactos Sassi de tornillo sinfín a los robustos Penta de Montanari. Elige una máquina para abrir su visor, su ficha técnica con fuentes y sus documentos originales.</p>
          </div>
          <a class="btn btn--ghost" href="#/maquinas">Todas las máquinas ${icon('arrow-right', 16)}</a>
        </div>
        <div class="mgrid">
          ${MACHINES.map(machineCard).join('')}
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head">
          <div>
            <span class="eyebrow">${icon('building', 14)} Simulador del hueco</span>
            <h2>Corta la corriente y mira actuar al freno</h2>
            <p>Una cabina, un contrapeso y una polea de tracción. Cambia entre combinaciones reales de las fichas, pulsa <strong>Marcha ▲ / ▼</strong> y comprueba qué pasa al pulsar <strong>Corte de corriente</strong>: el motor deja de impulsar, las zapatas se cierran y la cabina se detiene.</p>
          </div>
          <a class="btn btn--ghost" href="#/leccion/freno">Lección 4: El freno ${icon('arrow-right', 16)}</a>
        </div>
        <div class="home-dio reveal" id="home-dio"></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="sec-head">
          <div>
            <span class="eyebrow">${icon('compass', 14)} Ruta de aprendizaje</span>
            <h2>Seis lecciones para entenderlo todo</h2>
            <p>De la anatomía básica al criterio para elegir máquina. Cada lección combina explicaciones breves, widgets interactivos y un reto final: necesitas un 70 % para superarlo.</p>
          </div>
          <a class="btn btn--ghost" href="#/ruta">Ver la ruta completa ${icon('arrow-right', 16)}</a>
        </div>
        <div class="lcards-list">
          ${lessonsHtml}
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head">
          <div>
            <span class="eyebrow">${icon('layers', 14)} Cómo se hizo</span>
            <h2>De los PDF al 3D, sin inventar un solo dato</h2>
            <p>Los 13 archivos de <code>MAQUINAS/</code> se leyeron, se convirtieron en 9 modelos 3D esquemáticos y se enlazaron con cada cifra. Lo que no está en el manual, se dice.</p>
          </div>
          <a class="btn btn--ghost" href="#/proyecto">El proyecto y cómo publicarlo ${icon('arrow-right', 16)}</a>
        </div>
        <ol class="pipe">
          <li class="pipe__step reveal"><span class="pipe__num">01</span><div class="pipe__ico">${icon('file', 22)}</div><h3>13 documentos originales</h3><p>Manuales Sassi y Montanari, fichas de S38, S58, Lince y M50, catálogo, planos y el manual FAY 30 escaneado que venía en caja.</p></li>
          <li class="pipe__step reveal"><span class="pipe__num">02</span><div class="pipe__ico">${icon('search', 22)}</div><h3>Datos con fuente</h3><p>Cada carga, relación, aceite, par o holgura se extrae del PDF y enlaza a su página. Los huecos se marcan como «No indicado».</p></li>
          <li class="pipe__step reveal"><span class="pipe__num">03</span><div class="pipe__ico">${icon('box', 22)}</div><h3>9 modelos 3D</h3><p>Generados con Three.js a partir de la geometría de cada máquina: polea o tambor, corona, sinfín o piñón, motor, freno y carcasa, con piezas y marcadores con nombre.</p></li>
          <li class="pipe__step reveal"><span class="pipe__num">04</span><div class="pipe__ico">${icon('layers', 22)}</div><h3>Aula estática</h3><p>Visor con rayos X, despiece y simulación; diorama del hueco; comparador; biblioteca de PDF; lecciones con widgets y retos; progreso e insignias en tu navegador.</p></li>
          <li class="pipe__step reveal"><span class="pipe__num">05</span><div class="pipe__ico">${icon('download', 22)}</div><h3>Lista para GitHub Pages</h3><p>HTML, CSS y módulos ES sin compilación. Se sube la carpeta y funciona en la raíz o en una subcarpeta, con todas las rutas relativas.</p></li>
        </ol>
      </div>
    </section>

    <section class="cta">
      <div class="container cta__inner reveal">
        <div>
          <span class="eyebrow">${icon('play', 14)} Empieza en 2 minutos</span>
          <h2>¿Listo para abrir tu primer reductor?</h2>
          <p>La lección 1 empieza con el S38 en 3D: gíralo, actívalo en rayos X y localiza sus seis piezas clave. No hace falta instalar nada.</p>
        </div>
        <div class="cta__actions">
          <a class="btn btn--primary btn--lg" href="#/leccion/anatomia">${icon('play', 16)} Abrir la lección 1</a>
          <a class="btn btn--ghost btn--lg" href="#/docs">${icon('book', 16)} Explorar la biblioteca</a>
        </div>
      </div>
    </section>
  `;

  return {
    title: 'Inicio',
    nav: 'home',
    html,
    mount(root) {
      const cleanups = [];
      cleanups.push(setupReveal(root));

      // ---- Visor del hero
      const stage = root.querySelector('#hero-viewer');
      const chips = root.querySelectorAll('[data-model]');
      const nameEl = root.querySelector('#hero-model-name');
      const subEl = root.querySelector('#hero-model-sub');
      const linkEl = root.querySelector('#hero-model-link');
      const togBtns = root.querySelectorAll('.hero__toggles [data-tog]');
      let heroViewer = null;
      try {
        heroViewer = new Viewer3D(stage, {
          model: 's38', labels: false, autoRotate: true, running: true, hint: '',
          onState: st => {
            togBtns.forEach(b => {
              const k = b.dataset.tog;
              const on = k === 'explode' ? st.explode > 0.5 : !!st[k];
              b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
            });
          },
        });
        // Referencia viva para Cine 2.0 (se limpia en el cleanup antes de dispose()).
        window.__P8_HERO = heroViewer;
      } catch (err) {
        console.error(err);
        stage.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo iniciar el visor 3D (WebGL no disponible en este navegador).</p></div>`;
      }

      const setHeroModel = id => {
        const meta = MODELS_META[id]; if (!meta) return;
        const m = getMachine(meta.machine);
        chips.forEach(c => { const on = c.dataset.model === id; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
        nameEl.textContent = m ? m.name : meta.label;
        subEl.textContent = `${meta.brand} · ${m ? m.quick.slice(0, 2).map(q => q.value).join(' · ') : ''}`;
        if (m) { linkEl.href = `#/maquina/${m.id}`; linkEl.innerHTML = `Abrir la ficha de ${esc(m.short)} ${icon('arrow-right', 14)}`; }
        if (heroViewer) heroViewer.loadModel(id);
      };

      const onHeroClick = e => {
        const chip = e.target.closest('[data-model]');
        if (chip) { setHeroModel(chip.dataset.model); return; }
        const tog = e.target.closest('.hero__toggles [data-tog]');
        if (tog && heroViewer) {
          const k = tog.dataset.tog;
          if (k === 'xray') heroViewer.setXray(!heroViewer.state.xray);
          else if (k === 'explode') heroViewer.setExplode(heroViewer.state.explode > 0.5 ? 0 : 0.9);
          else if (k === 'autoRotate') heroViewer.setAutoRotate(!heroViewer.state.autoRotate);
        }
      };
      root.querySelector('.hero__viewer-wrap').addEventListener('click', onHeroClick);
      cleanups.push(() => {
        if (heroViewer) {
          if (window.__P8_HERO === heroViewer) window.__P8_HERO = null;
          heroViewer.dispose();
        }
      });

      // ---- Diorama
      const dioEl = root.querySelector('#home-dio');
      let dio = null;
      try {
        dio = new Diorama(dioEl, { preset: 's38' });
      } catch (err) {
        console.error(err);
        dioEl.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo iniciar el simulador del hueco (WebGL no disponible).</p></div>`;
      }
      cleanups.push(() => { if (dio) dio.dispose(); });

      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
