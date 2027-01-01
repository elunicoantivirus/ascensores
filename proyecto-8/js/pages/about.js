// ---------------------------------------------------------------------------
// pages/about.js — El proyecto: cómo se hizo, fuentes, reglas de datos y
// publicación en GitHub Pages.
// ---------------------------------------------------------------------------
import { DOCS, MACHINES, MODEL_ORDER, LESSONS, BADGES, DOC_TYPES, BRANDS, getDoc } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal, srcTag } from '../ui.js';

const ORIGINALS = {
  'manual-sassi-es': 'ALBERTO_SASSI_Manual_de_uso_Reductores_2018_Digital - (11-05-18).pdf',
  'catalogo-sassi': 'Catalogo_ALBERTO_SASSI.pdf',
  'catalogo-sassi-arollamiento': 'SASSI AROLLAMIENTO.pdf',
  'ficha-lince': 'Ficha Lince.pdf',
  'ficha-lince-om': 'Ficha Lince OM.pdf',
  'ficha-s38': 'Ficha_S38.pdf',
  'ficha-s58': 'Ficha_S58.pdf',
  'ficha-fay30': 'manual maquina sassy en caja.pdf',
  'manual-montanari': 'maquina montanari.pdf',
  'ficha-m50': 'maquina montaplatos.PDF',
  'plano-s38': 'S38_mcn_2017.pdf',
  'plano-s38s': 'S38s_mcn.pdf',
  'plano-s48': 'S48_dq.pdf',
};

const NOTES = {
  'manual-sassi-es': 'Parte en español en pp. 5–20 (PDF 6–21); el resto son otros idiomas.',
  'catalogo-sassi': 'Catálogo general con la gama S38/S48/S58 y la variante S58 con tambor (p. 7).',
  'catalogo-sassi-arollamiento': 'Duplicado exacto (mismo MD5) de catalogo-sassi.pdf.',
  'ficha-lince': '1 hoja a doble cara con tablas de velocidad y carga descompensada.',
  'ficha-lince-om': 'La misma ficha del Lince en turco; datos y tablas coinciden.',
  'ficha-s38': 'Datos S38 / S38-S y tablas de velocidad con 4/16 polos y VVVF.',
  'ficha-s58': 'Datos S58 / S58-S y tablas de velocidad.',
  'ficha-fay30': 'Escaneo de 16 PDF (dos páginas impresas cada uno: cubierta y pp. 1–28), girado y de baja calidad. No indica carga, velocidad ni relación.',
  'manual-montanari': 'Mayormente italiano; capítulo en español en pp. 145–170 (PDF 9–34).',
  'ficha-m50': 'M50P y M50N (montacargas): datos, frenos, tambor y tablas de tiro.',
  'plano-s38': 'Plano acotado del S38 con cuerpo reforzado (A3 1:6, rev. 2017; cotas en mm).',
  'plano-s38s': 'Plano acotado del S38-S (16/11/15; cotas en mm).',
  'plano-s48': 'Plano acotado del S48 (A3 1:6, rev. 2017; cotas en mm).',
};

export function aboutPage() {
  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>El proyecto</span></nav>
        <span class="eyebrow">${icon('layers', 14)} Cómo se hizo</span>
        <h1>De trece PDF a un aula 3D, sin inventar un dato</h1>
        <p class="lead">Esta web convierte los ${DOCS.length} documentos de la carpeta <code>MAQUINAS/</code> en ${MACHINES.length} fichas de máquinas, ${MODEL_ORDER.length} modelos 3D interactivos, un simulador del hueco, un comparador y ${LESSONS.length} lecciones con retos. Es <strong>100 % estática</strong>: HTML, CSS y módulos JavaScript, sin backend ni compilación obligatoria, lista para GitHub Pages.</p>
        <div class="about-facts">
          <div><b>${DOCS.length}</b><span>PDF de partida</span></div>
          <div><b>${MACHINES.length}</b><span>máquinas</span></div>
          <div><b>${MODEL_ORDER.length}</b><span>modelos GLB</span></div>
          <div><b>${LESSONS.length}</b><span>lecciones</span></div>
          <div><b>${BADGES.length}</b><span>insignias</span></div>
          <div><b>0</b><span>servidores o cuentas</span></div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('compass', 14)} El proceso</span>
            <h2>Cinco pasos, de la carpeta al navegador</h2>
          </div>
        </div>
        <ol class="about-steps">
          <li class="reveal">
            <span class="about-steps__n">01</span>
            <div class="about-steps__ico">${icon('file', 22)}</div>
            <h3>Leer los PDF</h3>
            <p>Se extrajo el texto de los ${DOCS.length} archivos de <code>MAQUINAS/</code> para localizar cargas, relaciones, potencias, aceites, pares de apriete, holguras y procedimientos. FAY 30 es un escaneo y se revisó con OCR y a ojo; las páginas en otros idiomas se contrastaron con las tablas numéricas.</p>
          </li>
          <li class="reveal">
            <span class="about-steps__n">02</span>
            <div class="about-steps__ico">${icon('search', 22)}</div>
            <h3>Convertir en datos con fuente</h3>
            <p>Cada cifra y cada frase técnica salió de su documento. Los archivos de <code>js/data/</code> guardan la ficha de cada máquina, las piezas de cada modelo, las lecciones y los enlaces a la página o apartado del PDF. Lo que el manual no dice se marca como <strong>No indicado</strong>.</p>
          </li>
          <li class="reveal">
            <span class="about-steps__n">03</span>
            <div class="about-steps__ico">${icon('box', 22)}</div>
            <h3>Modelar en 3D</h3>
            <p>Los ${MODEL_ORDER.length} modelos se construyeron como módulos Three.js con geometría procedural (cajas redondeadas, cilindros, extrusiones) y se exportaron a GLB con <code>GLTFExporter</code>. Cada pieza tiene su nodo <code>part_*</code>, cada giro su nodo <code>spin_*</code> y las etiquetas se anclan en nodos <code>mk_*</code>. El script <code>npm run models</code> los regenera.</p>
          </li>
          <li class="reveal">
            <span class="about-steps__n">04</span>
            <div class="about-steps__ico">${icon('layers', 22)}</div>
            <h3>Visor, diorama y lecciones</h3>
            <p>El visor 3D usa <code>OrbitControls</code>, <code>GLTFLoader</code> y <code>RoomEnvironment</code> vendorizados. Añade despiece, rayos X, resaltado de pieza, animación de marcha y freno electromagnético con corte de corriente. El diorama simula el hueco con la fórmula real de cada ficha. Las lecciones mezclan texto, widgets y retos con clic en el 3D.</p>
          </li>
          <li class="reveal">
            <span class="about-steps__n">05</span>
            <div class="about-steps__ico">${icon('download', 22)}</div>
            <h3>Publicar sin build</h3>
            <p>La web final son archivos estáticos con rutas relativas, navegación por hash (<code>#/…</code>) y un <code>importmap</code> que apunta a <code>vendor/three/</code>. No necesita Node ni base de datos en producción: se sube la carpeta y listo.</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('book', 14)} Trazabilidad</span>
            <h2>Los ${DOCS.length} documentos y sus archivos originales</h2>
            <p>Cada PDF se copió a <code>docs/</code> con un nombre limpio (sin espacios, seguro para URL) y se le hizo una portada real con su primera página. Los nombres originales de <code>MAQUINAS/</code> se conservan en <code>tools/prepare-docs.mjs</code>.</p>
          </div>
          <a class="btn btn--ghost" href="#/docs">${icon('book', 15)} Abrir biblioteca</a>
        </div>
        <div class="about-docs">
          <div class="table-wrap">
            <table class="table about-docs__table">
              <thead><tr><th scope="col">Documento del aula</th><th scope="col">Archivo original en MAQUINAS/</th><th scope="col">Tipo</th><th scope="col">Pág.</th><th scope="col">Nota</th></tr></thead>
              <tbody>
                ${DOCS.map(d => `<tr>
                  <th scope="row"><a href="#/docs/${d.id}">${esc(d.short)}</a><small>${esc(d.title)}</small></th>
                  <td><code>${esc(ORIGINALS[d.id] || d.slug + '.pdf')}</code></td>
                  <td><span class="chip" style="--chip:${DOC_TYPES[d.type].color}">${esc(DOC_TYPES[d.type].label)}</span></td>
                  <td>${d.pages}</td>
                  <td>${esc(NOTES[d.id] || '')}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="two-col">
          <div class="panel">
            <div class="panel__head"><h2>${icon('alert', 20)} Reglas de datos</h2></div>
            <ul class="facts">
              <li><strong>Nada se inventa.</strong> Toda cifra sale de un PDF del aula o se marca como <span class="nd">No indicado</span> o <span class="nd">No figura</span>.</li>
              <li><strong>FAY 30 / FAY 30 S:</strong> el manual escaneado no indica carga nominal, velocidad ni relación de reducción. Aporta información general y normas, repuestos y embalaje, pesos, izado, alineación sobre bastidor (casos A–E), puesta en marcha y aceite, instalación eléctrica AC2/AC1, regulación y ajuste del freno, maniobra manual de emergencia, controles periódicos, tuerca redonda de registro, tacodinamo/encoder y esquema eléctrico de dos velocidades.</li>
              <li><strong>Planos:</strong> las cotas de S38, S38-S y S48 (en mm) se muestran como tablas en las fichas de máquina; los modelos 3D siguen siendo esquemáticos y no se reescalan a esas medidas.</li>
              <li><strong>Penta / Penta 830:</strong> no indica carga nominal. Sí da pesos, aceite, relaciones del Penta 830, holguras, pares y el procedimiento de primer arranque.</li>
              <li><strong>Lince:</strong> no indica peso del reductor ni par. Sí da carga máxima (2.500 kg), relaciones, potencias, aceite J y tablas de velocidad.</li>
              <li><strong>M50P / M50N:</strong> es un reductor de <strong>piñón y corona</strong> (ejes paralelos), no de tornillo sinfín, y la ficha lo destina a <strong>montacargas</strong>; su carga de 750 kg no vale como ascensor de pasajeros.</li>
              <li><strong>Duplicados y variantes:</strong> <em>Sassi Arollamiento</em> es idéntico a <em>Catálogo Sassi</em>; <em>Ficha Lince OM</em> es la misma ficha en turco. Se conservan los 13 para no perder ningún archivo original.</li>
            </ul>
            <div class="panel__docs">${['ficha-fay30', 'manual-montanari', 'ficha-m50', 'ficha-lince', 'catalogo-sassi-arollamiento'].map(id => srcTag(id)).join('')}</div>
          </div>
          <div class="panel">
            <div class="panel__head"><h2>${icon('lightbulb', 20)} Límites y honestidad</h2></div>
            <ul class="facts">
              <li><strong>Los modelos 3D son esquemáticos.</strong> Sirven para entender piezas, movimiento y despiece; no son planos de taller ni reproducen cotas exactas. No se usan para fabricar ni para intervenir una máquina real.</li>
              <li><strong>Las portadas</strong> de los documentos son la primera página real de cada PDF, extraída con PyMuPDF; no hay ilustraciones generadas.</li>
              <li><strong>Datos de seguridad:</strong> antes de manipular un reductor real manda siempre el manual del fabricante y la placa de la máquina. Esta aula es material divulgativo.</li>
              <li><strong>Progreso local:</strong> solo en <code>localStorage</code> de este navegador. No se envía nada a ningún servidor.</li>
              <li><strong>Fuentes y licencias:</strong> los manuales, fichas, planos y marcas pertenecen a sus fabricantes (Alberto Sassi Spain, FAYMESA, Montanari Giulio &amp; C.) y se muestran con fines educativos.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="publish">
          <div class="publish__copy">
            <span class="eyebrow">${icon('download', 14)} Publicar en GitHub Pages</span>
            <h2>Tu aula en Internet en cinco minutos</h2>
            <p>El proyecto ya está preparado: todas las rutas son relativas al documento (funciona en <code>https://usuario.github.io/repo/</code>), la navegación va por hash y el <code>importmap</code> de Three.js usa rutas locales de <code>vendor/</code>. El archivo <code>.nojekyll</code> evita que GitHub procese la carpeta con Jekyll.</p>
            <ol class="pub-steps">
              <li><strong>Crea un repositorio</strong> en GitHub (por ejemplo <code>reductor-3d</code>).</li>
              <li><strong>Sube el contenido</strong> de esta carpeta a la raíz del repositorio: <code>index.html</code>, <code>css/</code>, <code>js/</code>, <code>models/</code>, <code>assets/</code>, <code>docs/</code>, <code>vendor/</code>, <code>.nojekyll</code> y, si quieres que un clon del repositorio también funcione con doble clic, <code>local/</code>. No hace falta subir <code>MAQUINAS/</code>, <code>tools/</code>, <code>node_modules/</code> ni <code>package.json</code>.</li>
              <li><strong>Activa Pages:</strong> Settings → Pages → Source: <em>Deploy from a branch</em> → Branch: <code>main</code> / <code>(root)</code> → Save.</li>
              <li><strong>Abre la URL</strong> <code>https://&lt;tu-usuario&gt;.github.io/&lt;repo&gt;/</code>. En un minuto o dos estará publicada.</li>
            </ol>
            <div class="pub-note">${icon('check', 15)} <span>En local puedes abrir <code>index.html</code> con doble clic (<code>file://</code>): el aula detecta el protocolo y carga el paquete <code>local/</code> (app + Three.js, GLB y fuentes incrustadas), sin servidor ni instalar nada. Si prefieres servirla por HTTP, usa <code>npm run serve</code> o <code>python -m http.server</code>.</span></div>
          </div>
          <div class="publish__side">
            <div class="publish__card">
              <h3>${icon('code', 16)} Comandos de desarrollo</h3>
              <pre><code>npm install          <span># dependencias de desarrollo</span>
npm run serve        <span># servidor local (puerto 8080)</span>
npm run local        <span># regenera el paquete para doble clic (local/)</span>
npm run docs         <span># copia los PDF de MAQUINAS/ a docs/</span>
npm run models       <span># regenera los 9 GLB y las portadas</span>
npm run thumbs       <span># regenera las miniaturas 3D</span>
npm run test         <span># prueba completa con Chrome headless</span></code></pre>
              <p>Requiere Node 18+ y Google Chrome instalado para las herramientas de captura y pruebas. <code>npm run models</code>, <code>npm run thumbs</code> y <code>npm run local</code> solo hacen falta si cambias los modelos, los datos o el código.</p>
            </div>
            <div class="publish__card">
              <h3>${icon('box', 16)} Stack del aula</h3>
              <ul class="pub-stack">
                <li>HTML semántico + CSS a medida (tema oscuro industrial)</li>
                <li>Módulos ES nativos, router por hash</li>
                <li>Paquete <code>local/</code> para abrir con doble clic (<code>file://</code>)</li>
                <li>Three.js r188 vendorizado (<code>vendor/three/</code>)</li>
                <li>GLB generados con <code>GLTFExporter</code></li>
                <li>Fuentes variables locales: Space Grotesk, Inter, JetBrains Mono</li>
                <li>Progreso en <code>localStorage</code>, sin cookies ni analítica</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container cta__inner reveal">
        <div>
          <span class="eyebrow">${icon('play', 14)} Ahora sí</span>
          <h2>Abre una máquina y ponla en marcha</h2>
          <p>Ya conoces el cómo y el porqué. Entra en la ficha del S38, activa los rayos X y corta la corriente para ver cerrarse el freno.</p>
        </div>
        <div class="cta__actions">
          <a class="btn btn--primary btn--lg" href="#/maquina/s38">${icon('box', 16)} Abrir el S38</a>
          <a class="btn btn--ghost btn--lg" href="#/ruta">${icon('map', 16)} Empezar la ruta</a>
        </div>
      </div>
    </section>`;

  return {
    title: 'El proyecto',
    nav: 'proyecto',
    html,
    mount(root) {
      const cleanup = setupReveal(root);
      return () => { try { cleanup(); } catch {} };
    },
  };
}
