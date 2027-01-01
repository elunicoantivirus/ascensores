// Cine 2.0 de REDUCTOR·3D: 15 tomas en 6 capítulos sobre el visor real de la portada.
// Cada toma aplica un estado declarativo usando los controles reales de la portada
// (chips de modelo e interruptores de Rayos X, Despiece y Giro) y la API pública de
// Viewer3D (cámara, marcha/freno, selección de pieza y etiquetas). Los textos y las
// fuentes salen de las fichas, manuales y catálogos del aula (js/data/*.js).
import { createCine, nextFrames } from './cine.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------------ */
/* Adaptador: stage = #hero-viewer (Viewer3D real de la portada)       */
/* ------------------------------------------------------------------ */

function createHeroAdapter() {
  let hostEl = null;        // #c2Host
  let stageEl = null;       // #hero-viewer mientras está montado en el Cine
  let owner = null;         // Viewer3D al que pertenece stageEl
  let homeParent = null;    // padre original del stage en la portada
  let homeNext = null;      // hermano siguiente original
  let mounted = false;
  let wantMounted = false;  // mount() vigente (se deshace en onClose)

  const isOpen = () => !!(window.__CINE && window.__CINE.getState && window.__CINE.getState().open);
  const isHomeHash = () => {
    const h = location.hash || '';
    return h === '' || h === '#' || h === '#/';
  };

  // Visor vivo de la portada (no vale una referencia dispose()ada ni un stage despegado).
  function liveViewer() {
    const v = window.__P8_HERO;
    if (!v || v.disposed) return null;
    const el = document.getElementById('hero-viewer');
    if (!el || v.container !== el) return null;
    return { v, el };
  }

  function anyViewer() {
    const live = liveViewer();
    if (live) return live.v;
    if (owner && !owner.disposed) return owner;
    return null;
  }

  // Mueve #hero-viewer a #c2Host guardando su sitio original en la portada.
  function attachStage(live) {
    const ref = live || liveViewer();
    if (!ref || !hostEl) return false;
    const { v, el } = ref;
    if (mounted && stageEl === el && hostEl.contains(el)) { owner = v; return true; }
    if (stageEl && stageEl !== el && stageEl.parentNode === hostEl) stageEl.remove();
    if (stageEl !== el) {
      homeParent = el.parentNode;
      homeNext = el.nextSibling;
      stageEl = el;
    }
    owner = v;
    el.classList.add('is-cine2-stage');
    hostEl.appendChild(el);
    mounted = true;
    v.visible = true;
    v.resync();
    return true;
  }

  // Espera a que la portada tenga un visor vivo. Si el Cine se cerró, sale.
  async function waitViewer(timeoutMs) {
    const t0 = performance.now();
    while (performance.now() - t0 < timeoutMs) {
      if (window.__CINE && window.__CINE.getState && !window.__CINE.getState().open) return null;
      if (window.__CINE && window.__CINE.getState && window.__CINE.getState().exploring) return null;
      if (isHomeHash()) {
        const live = liveViewer();
        if (live) return live;
      } else {
        // La ruta por hash destruye la portada: volvemos a #/ sin salir del Cine.
        location.hash = '#/';
      }
      await nextFrames(2);
      await sleep(60);
    }
    return null;
  }

  async function ready() {
    if (!isHomeHash()) location.hash = '#/';
    const live = await waitViewer(7000);
    if (!live) return;
    if (wantMounted && hostEl && !hostEl.contains(live.el)) attachStage(live);
    else if (hostEl && hostEl.contains(live.el)) { owner = live.v; mounted = true; }
    live.v.visible = true;
    live.v.resync();
    await nextFrames(1);
  }

  async function mount(host) {
    hostEl = host || document.getElementById('c2Host');
    wantMounted = true;
    const live = liveViewer();
    // Al reanudar tras Explorar con navegación, la portada aún no existe:
    // mount no falla; ready() navegará a #/ y reenganchará el visor nuevo.
    if (live) {
      attachStage(live);
      await nextFrames(2);
      if (mounted && owner && !owner.disposed) owner.resync();
    }
  }

  async function unmount() {
    const el = stageEl;
    if (el) {
      el.classList.remove('is-cine2-stage');
      if (homeParent && homeParent.isConnected) {
        try {
          if (homeNext && homeNext.parentNode === homeParent) homeParent.insertBefore(el, homeNext);
          else homeParent.appendChild(el);
        } catch (e) { /* noop */ }
      }
    }
    const live = liveViewer();
    const v = (owner && !owner.disposed) ? owner : (live ? live.v : null);
    mounted = false;
    stageEl = null;
    owner = null;
    homeParent = null;
    homeNext = null;
    if (v && !v.disposed) {
      try { v.setLabels(false); } catch (e) { /* noop */ }
      try { v.selectPart(null, { silent: true }); } catch (e) { /* noop */ }
      try { v.setPaused(false); } catch (e) { /* noop */ }
      try { v.resync(); } catch (e) { /* noop */ }
      await nextFrames(1);
      if (!v.disposed) { try { v.resync(); } catch (e) { /* noop */ } }
    }
  }

  function setFrozen(frozen) {
    const v = anyViewer();
    if (!v || v.disposed) return;
    const on = !!frozen;
    // En el overlay el host siempre está a la vista; evita que el observer del
    // visor lo marque como oculto al moverlo y deje de renderizar al orbitar.
    if (!on && mounted) v.visible = !document.hidden;
    v.setPaused(on);
    // OrbitControls con damping seguiría moviendo la cámara tras congelar por la
    // inercia del giro automático o de la tween: se descarta el delta pendiente
    // para que la pausa quede realmente quieta.
    if (on && v.controls) {
      const c = v.controls;
      if (c._sphericalDelta && typeof c._sphericalDelta.set === 'function') c._sphericalDelta.set(0, 0, 0);
      if (c._panOffset && typeof c._panOffset.set === 'function') c._panOffset.set(0, 0, 0);
    }
  }

  function resize() {
    const v = anyViewer();
    if (v && !v.disposed) v.resync();
  }

  function onClose() {
    wantMounted = false;
    const v = anyViewer();
    if (!v || v.disposed) return;
    try { v.setLabels(false); } catch (e) { /* noop */ }
    try { v.selectPart(null, { silent: true }); } catch (e) { /* noop */ }
    try { v.setPaused(false); } catch (e) { /* noop */ }
    try { v.resync(); } catch (e) { /* noop */ }
  }

  async function exploreScroll() {
    await nextFrames(2);
    const el = document.getElementById('hero-viewer');
    if (!el) return;
    const head = document.querySelector('.site-header');
    const gap = (head ? head.getBoundingClientRect().height : 0) + 10;
    const y = Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - gap));
    const reduced = !!(window.__CINE && window.__CINE.getState && window.__CINE.getState().reduced);
    try { window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); }
    catch (e) { window.scrollTo(0, y); }
  }

  /* ------------------------------------------------------------ controles reales */

  const chipFor = (id) => document.querySelector(`.hero__chips [data-model="${id}"]`);
  const togFor = (name) => document.querySelector(`.hero__toggles [data-tog="${name}"]`);

  // Cambia de modelo con un clic real en el chip de la portada (setHeroModel) y
  // espera a que loadModel termine. Un modelo ya cargado no se recarga.
  async function applyModel(v, id, ctx) {
    if (!id) return;
    const chip = chipFor(id);
    if (!chip) throw new Error(`no se encontró el chip del modelo ${id} en la portada`);
    const hasError = v.errorEl && !v.errorEl.hidden;
    if (v.modelId !== id || (!v.loading && hasError)) chip.click();
    const t0 = performance.now();
    while (performance.now() - t0 < 12000) {
      if (ctx && ctx.isCurrent && !ctx.isCurrent()) return false;
      if (v.disposed) throw new Error('el visor 3D se cerró durante la carga del modelo');
      if (v.errorEl && !v.errorEl.hidden) throw new Error(`no se pudo cargar el modelo ${id}`);
      if (v.modelId === id && !v.loading && v.root) return true;
      await nextFrames(1);
      if (v.loading) await sleep(30);
    }
    throw new Error(`tiempo agotado cargando el modelo ${id}`);
  }

  async function apply(shot, ctx) {
    let live = liveViewer();
    if (!live) {
      // La portada pudo recrearse (navegación/reapertura): pedirla y esperar.
      await ready();
      if (ctx && ctx.isCurrent && !ctx.isCurrent()) return;
      live = liveViewer();
    }
    if (!live) throw new Error('el visor 3D de la portada no está disponible');
    const v = live.v;
    if (wantMounted && hostEl && !hostEl.contains(live.el)) attachStage(live);
    else if (mounted) { owner = v; v.visible = true; }
    v.resync();
    await nextFrames(1);
    if (ctx && ctx.isCurrent && !ctx.isCurrent()) return;

    await applyModel(v, shot.model, ctx);
    if (ctx && ctx.isCurrent && !ctx.isCurrent()) return;
    if (v.disposed) throw new Error('el visor 3D se cerró al preparar la toma');
    const reduced = !!(ctx && ctx.reduced);

    // Etiquetas de piezas (en la portada no tienen interruptor: API del visor).
    const wantLabels = !!shot.labels;
    if (!!v.state.labels !== wantLabels) v.setLabels(wantLabels);

    // Rayos X, Despiece y Giro con los interruptores reales de la portada.
    const wantXray = !!shot.xray;
    if (!!v.state.xray !== wantXray) {
      const b = togFor('xray');
      if (!b) throw new Error('no se encontró el interruptor Rayos X de la portada');
      b.click();
    }
    if (!!v.state.xray !== wantXray) throw new Error('el interruptor Rayos X no cambió el estado del visor');

    const wantExplode = shot.explode != null ? Number(shot.explode) : 0;
    const wantExplodeOn = wantExplode > 0.5;
    if ((v.state.explode > 0.5) !== wantExplodeOn) {
      const b = togFor('explode');
      if (!b) throw new Error('no se encontró el interruptor Despiece de la portada');
      b.click();
    }
    if (reduced) v.setExplode(wantExplodeOn ? 0.9 : 0, true);
    else if ((v.explodeTarget > 0.5) !== wantExplodeOn) v.setExplode(wantExplodeOn ? 0.9 : 0, false);

    const wantRot = !!shot.autoRotate;
    if (!!v.state.autoRotate !== wantRot) {
      const b = togFor('autoRotate');
      if (!b) throw new Error('no se encontró el interruptor Giro de la portada');
      b.click();
    }
    if (!!v.state.autoRotate !== wantRot) throw new Error('el interruptor Giro no cambió el estado del visor');

    // Marcha / corte de corriente y sentido de giro.
    v.setDirection(shot.direction === -1 ? -1 : 1);
    const wantRun = shot.running !== false;
    if (wantRun) {
      if (!v.state.running || !v.state.powered) v.resume();
    } else if (v.state.running || v.state.powered) {
      v.cutPower();
    }
    if (reduced) {
      // Movimiento reducido: freno y velocidad directamente en su posición final.
      v.brakeF = wantRun ? 1 : 0;
      v.applyBrake(true);
      if (!wantRun) { v.speed = 0; v.state.speed = 0; v.state.braking = false; }
      v.emit();
    }

    // Pieza resaltada.
    const part = shot.select || null;
    if (part && !v.parts.has(part)) throw new Error(`la pieza ${part} no existe en el modelo ${shot.model}`);
    v.selectPart(part, { silent: false });

    // Cámara: preset real del visor; instantáneo en movimiento reducido.
    if (shot.camera) v.cameraPreset(shot.camera, reduced);

    if (reduced) v.renderOnce();
    await nextFrames(1);
    if (ctx && ctx.isCurrent && !ctx.isCurrent()) return;
  }

  return { ready, mount, unmount, setFrozen, resize, apply, exploreScroll, onClose };
}

const adapter = createHeroAdapter();

/* ------------------------------------------------------------------ */
/* Guion                                                               */
/* ------------------------------------------------------------------ */

const CH = {
  que: 'Qué es un reductor',
  reduce: 'Cómo reduce',
  anatomia: 'Anatomía y variantes',
  freno: 'Freno y seguridad',
  mantener: 'Mantenimiento y medidas',
  elegir: 'Elegir y comparar',
};

// Campos del adaptador por toma: model, camera, xray, explode, autoRotate, labels,
// select, running, direction. Todos se aplican siempre, así que cada toma es
// determinista venga de donde venga la anterior.
const SPECS = [
  /* ---------------- 01 · Qué es un reductor ---------------- */
  {
    chapter: CH.que, duration: 14, settleMs: 1400,
    model: 's38', camera: 'iso', xray: false, explode: 0, autoRotate: true, labels: false,
    select: null, running: true, direction: 1,
    title: 'El músculo que sube la cabina',
    lede: 'Un reductor no genera movimiento: lo transforma.',
    text: 'En el aula hay siete máquinas reales de tres fabricantes, y todas hacen lo mismo: recibir el giro rápido de un motor y entregarlo lento y con mucho par en el eje de la polea. El S38 de Alberto Sassi es la puerta de entrada: 3.000 kg de carga estática (3.300 kg en el S38-S), relaciones de 1/71 a 2/57 y entre 0,39 y 1,93 m/s. La escena abre con el S38 real de la portada, en vista tres cuartos y con el eje en marcha.',
    idea: 'El motor da vueltas; el reductor las convierte en fuerza para izar la cabina.',
    source: 'Ficha técnica S38 / S38-S (2 pág.): carga estática, relaciones y aceite · Catálogo general Alberto Sassi (8 pág.): velocidades 0,39–1,93 m/s de la gama S38.',
    control: 'El chip S38 de la portada, vista tres cuartos y giro automático; el eje gira mientras la cámara orbita.',
    focus: [
      { label: 'S38 · S38-S', sub: '3.000 / 3.300 kg de carga estática' },
      { label: 'Relaciones', sub: '1/71 · 1/55 · 1/45 · 2/57' },
      { label: 'Velocidad', sub: '0,39–1,93 m/s' },
    ],
    captions: [
      'Un reductor no crea movimiento: lo transforma.',
      'Siete máquinas reales y nueve modelos 3D en el aula.',
      'El S38 admite 3.000 kg de carga estática; el S38-S, 3.300 kg.',
      'El eje gira y la cámara orbita: el Cine sigue reproduciendo.',
    ],
  },
  {
    chapter: CH.que, duration: 14, settleMs: 1400,
    model: 's48', camera: 'side', xray: false, explode: 0, autoRotate: false, labels: false,
    select: null, running: true, direction: 1,
    title: 'S48: el escalón intermedio',
    lede: 'Mismo esquema que el S38, con cárter y corona más grandes.',
    text: 'El S48 sube la carga estática a 3.100 kg (3.400 kg en el S48-S) y sus relaciones son 1/60, 1/47, 2/71 y 3/56. No tiene ficha propia entre los 13 PDF: sus datos vienen del catálogo Sassi y del manual común, y sus proporciones del plano S48. La escena cambia al chip S48 y pasa a vista lateral para comparar su cuerpo con el del S38.',
    idea: 'S48: más cuerpo, más carga y relaciones algo más cerradas que el S38.',
    source: 'Catálogo general Alberto Sassi: datos del S48 / S48-S · Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): pesos 243 / 252 kg y radio de corona 140 mm · Plano S48 (1 pág.): base 390 × 280 mm.',
    control: 'Clic real en el chip S48; vista lateral fija y eje en marcha.',
    focus: [
      { label: 'S48 · S48-S', sub: '3.100 / 3.400 kg de carga estática' },
      { label: 'Relaciones', sub: '1/60 · 1/47 · 2/71 · 3/56' },
      { label: 'Aceite', sub: '3,6 L' },
    ],
    captions: [
      'El S48 no tiene ficha propia: sus datos salen del catálogo y del manual común.',
      '3.100 kg en el S48 y 3.400 kg en el S48-S.',
      'Relaciones 1/60, 1/47, 2/71 y 3/56.',
      'La vista lateral deja ver el cárter más grande.',
    ],
  },

  /* ---------------- 02 · Cómo reduce ---------------- */
  {
    chapter: CH.reduce, duration: 15, settleMs: 1600,
    model: 's38', camera: 'left', xray: false, explode: 0.9, autoRotate: false, labels: true,
    select: 'tornillo', running: true, direction: 1,
    title: 'Sinfín y corona: una sola etapa',
    lede: 'Un tornillo helicoidal engrana con una corona de bronce y reduce en un solo salto.',
    text: 'El motor mueve el tornillo sinfín; cada vuelta completa del sinfín hace avanzar la corona un solo diente, y la corona arrastra el eje lento de la polea. Por eso el S38 con relación 1/55 necesita 55 vueltas de sinfín por cada vuelta de polea. La escena activa el despiece real, muestra las etiquetas de las piezas y resalta el tornillo sinfín.',
    idea: 'El sinfín gira muchas vueltas para que la corona avance un solo diente.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): juego radial sinfín-corona y radio de corona · Ficha S38 / S38-S: relaciones 1/71, 1/55, 1/45 y 2/57.',
    control: 'Chip S38, Despiece activado con su interruptor real y etiquetas de piezas visibles; tornillo sinfín resaltado en vista lateral izquierda.',
    focus: [
      { label: 'Tornillo sinfín', sub: 'eje rápido · recibe el giro del motor' },
      { label: 'Corona de bronce', sub: 'eje lento · un diente por vuelta' },
      { label: 'Relación 1/55', sub: '55 vueltas de sinfín = 1 de polea' },
    ],
    captions: [
      'El sinfín engrana con la corona de bronce.',
      'Una vuelta completa del sinfín avanza un solo diente.',
      'Con relación 1/55, la polea da una vuelta por cada 55 del sinfín.',
      'El despiece separa las seis piezas para verlo por dentro.',
    ],
  },
  {
    chapter: CH.reduce, duration: 15, settleMs: 1800,
    model: 's58', camera: 'rear', xray: true, explode: 0.9, autoRotate: true, labels: false,
    select: 'corona', running: true, direction: 1,
    title: 'Rayos X al S58',
    lede: 'El tope de gama Sassi: 4.000 kg y hasta 19,1 kW con VVVF.',
    text: 'El S58 admite 4.000 kg de carga estática, relaciones 1/61, 1/49, 1/39, 2/53 y 3/47, y velocidades de 0,51 a 3,49 m/s con poleas de Ø400 a Ø700 mm. Su corona tiene 160 mm de radio y el cárter lleva 5,5 L de aceite. En rayos X la carcasa se vuelve transparente y deja ver la corona resaltada mientras el conjunto gira.',
    idea: 'S58: 4.000 kg, corona de 160 mm de radio y hasta 19,1 kW en VVVF.',
    source: 'Ficha técnica S58 (2 pág.): 4.000 kg, relaciones, potencia VVVF 3,3–19,1 kW, velocidad 0,51–3,49 m/s y aceite 5,5 L · Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): radio de corona 160 mm.',
    control: 'Chip S58; Rayos X y Despiece activados con los interruptores reales, corona resaltada, giro automático y vista trasera.',
    focus: [
      { label: 'S58', sub: '4.000 kg · aceite 5,5 L' },
      { label: 'VVVF', sub: '3,3–19,1 kW con motor de 4 polos' },
      { label: 'Corona', sub: '160 mm de radio' },
    ],
    captions: [
      'El S58 es el reductor más grande de Sassi en el aula.',
      '4.000 kg de carga estática y 5,5 L de aceite.',
      'Con VVVF admite de 3,3 a 19,1 kW.',
      'Rayos X vuelve transparente la carcasa.',
    ],
  },
  {
    chapter: CH.reduce, duration: 14, settleMs: 1500,
    model: 'lince', camera: 'top', xray: false, explode: 0, autoRotate: false, labels: false,
    select: 'polea', running: true, direction: 1,
    title: 'Lince: el eje es vertical',
    lede: 'La polea va montada horizontalmente sobre la carcasa: el eje lento es vertical.',
    text: 'El Lince es el compacto de Sassi: su polea va montada horizontalmente sobre la carcasa (eje vertical) y el motor y su ventilador quedan en el frontal. Admite 2.500 kg, relaciones 1/37 y 1/49, 2,5 L de aceite y velocidades de 0,58 a 1,27 m/s. La escena cambia al chip Lince, enfoca desde arriba y resalta la polea.',
    idea: 'En el Lince la polea gira en horizontal: el eje lento es vertical.',
    source: 'Ficha técnica Lince (2 pág.): 2.500 kg, relaciones 1/37 y 1/49, velocidades 0,58–1,27 m/s, aceite 2,5 L y J = 0,011 kgm².',
    control: 'Chip Lince, vista superior real y polea resaltada; el eje gira sin giro automático de cámara.',
    focus: [
      { label: 'Lince', sub: '2.500 kg · aceite 2,5 L' },
      { label: 'Eje vertical', sub: 'polea horizontal sobre la carcasa' },
      { label: 'Relaciones', sub: '1/37 · 1/49' },
    ],
    captions: [
      'El Lince es el compacto de Sassi: polea horizontal sobre la carcasa.',
      'Su polea gira alrededor del eje vertical.',
      '2.500 kg y relaciones 1/37 y 1/49.',
      'Desde arriba se ve la polea plana sobre la carcasa.',
    ],
  },

  /* ---------------- 03 · Anatomía y variantes ---------------- */
  {
    chapter: CH.anatomia, duration: 15, settleMs: 1600,
    model: 'fay30', camera: 'front', xray: false, explode: 0.9, autoRotate: false, labels: true,
    select: 'volante', running: true, direction: 1,
    title: 'FAY 30: el volante naranja',
    lede: 'El manual escaneado que venía en caja, con su volante de cinco radios.',
    text: 'El FAY 30 y el FAY 30 S son reductores de tornillo sinfín de FAYMESA con licencia Alberto Sassi, y su manual escaneado no indica carga nominal, velocidad ni relación. Documenta el aceite (2,5 L), los pesos (206 a 228 kg en el FAY 30 y 213 a 235 kg en el FAY 30 S) y un volante de maniobra naranja de cinco radios. La escena carga el chip FAY 30, abre el despiece y resalta el volante.',
    idea: 'Del FAY 30 se sabe lo que documenta su manual; lo que no figura, no se inventa.',
    source: 'Manual FAY 30 / FAY 30 S, escaneado (16 PDF, cubierta y pp. 1–28), secciones de lubricación y mantenimiento, y pesos y pares de apriete: aceite 2,5 L y pesos 206–228 / 213–235 kg; el manual no incluye carga nominal, velocidad ni relación · Ficha del aula del FAY 30: volante de maniobra naranja de cinco radios.',
    control: 'Chip FAY 30, Despiece activado con su interruptor real y etiquetas visibles; volante de maniobra resaltado en vista frontal.',
    focus: [
      { label: 'FAY 30 · FAY 30 S', sub: 'pesos 206–228 / 213–235 kg' },
      { label: 'Volante naranja', sub: '5 radios · acoplado al eje lento' },
      { label: 'Carga nominal', sub: 'no indicada en el manual' },
    ],
    captions: [
      'El FAY 30 llega con un manual escaneado en caja.',
      'Pesa entre 206 y 228 kg; el FAY 30 S, entre 213 y 235 kg.',
      'Su manual no indica carga nominal, velocidad ni relación.',
      'El volante naranja de cinco radios sirve para maniobrar a mano.',
    ],
  },
  {
    chapter: CH.anatomia, duration: 14, settleMs: 1500,
    model: 'm50p', camera: 'side', xray: false, explode: 0.9, autoRotate: false, labels: false,
    select: 'tornillo', running: true, direction: 1,
    title: 'M50P: piñón y corona',
    lede: 'La familia M50 de Montanari es la única del aula que reduce sin tornillo sinfín.',
    text: 'En el M50 la reducción se hace con un piñón de ataque y una corona de ejes paralelos, no con tornillo sinfín. Su ficha es solo para montacargas: 750 kg de carga estática, 55 kg de peso, relaciones 1/53 y 1/41, y un par de 210 Nm. La escena carga el M50P, abre el despiece en vista lateral y resalta el piñón de ataque.',
    idea: 'M50P: ejes paralelos con piñón y corona; 750 kg solo para montacargas.',
    source: 'Ficha M50P / M50N (2 pág.): 750 kg, 55 kg, relaciones 1/53 y 1/41, par 210 Nm, rendimiento 0,56–0,57 a 1500 rpm y frenos Intorq y Warner.',
    control: 'Chip M50P, Despiece activado con su interruptor real; piñón de ataque resaltado en vista lateral.',
    focus: [
      { label: 'M50P · M50N', sub: '750 kg · solo montacargas' },
      { label: 'Piñón de ataque', sub: 'etapa paralela, no sinfín' },
      { label: 'Par 210 Nm', sub: 'relaciones 1/53 y 1/41' },
    ],
    captions: [
      'El M50 de Montanari no usa tornillo sinfín.',
      'Un piñón de ataque mueve una corona de ejes paralelos.',
      '750 kg de carga estática y 210 Nm de par.',
      'Su ficha lo destina solo a montacargas.',
    ],
  },
  {
    chapter: CH.anatomia, duration: 15, settleMs: 1700,
    model: 'm50n', camera: 'iso', xray: true, explode: 0, autoRotate: true, labels: false,
    select: 'tambor', running: true, direction: 1,
    title: 'M50N: tambor en vez de polea',
    lede: 'El mismo reductor con tambor de Ø215 mm para enrollar cable.',
    text: 'La variante M50N cambia la polea por un tambor estándar de Ø215 mm, una garganta y cuerda de Ø6 mm, con 19 m de recorrido. Con relación 1/53 y motor de 1,1 kW a 1500 rpm da 0,32 m/s y 146 kg de fuerza de tiro; con 1/41, 0,41 m/s y 119 kg. La escena cambia al chip M50N, activa Rayos X, resalta el tambor y deja la cámara girando alrededor.',
    idea: 'M50N: tambor de Ø215 mm y 19 m de cuerda para mover el montacargas.',
    source: 'Ficha M50P / M50N (2 pág.): tambor estándar Ø215 mm, 1 garganta, cuerda Ø6 mm, recorrido 19 m y fuerza de tiro con 1/53 y 1/41.',
    control: 'Chip M50N, Rayos X activado con su interruptor real, tambor resaltado, giro automático y vista tres cuartos.',
    focus: [
      { label: 'Tambor Ø215 mm', sub: '1 garganta · cuerda Ø6 mm' },
      { label: 'Recorrido 19 m', sub: 'de cuerda Ø6 mm en el tambor' },
      { label: 'Fuerza de tiro', sub: '146 kg con 1/53 · 119 kg con 1/41' },
    ],
    captions: [
      'El M50N sustituye la polea por un tambor de enrollamiento.',
      'Tambor de Ø215 mm, una garganta y cuerda de Ø6 mm.',
      'El recorrido del tambor es de 19 m.',
      'Con 1/53 a 1,1 kW: 0,32 m/s y 146 kg de tiro.',
    ],
  },

  /* ---------------- 04 · Freno y seguridad ---------------- */
  {
    chapter: CH.freno, duration: 15, settleMs: 1500,
    model: 's38', camera: 'iso', xray: false, explode: 0, autoRotate: false, labels: true,
    select: 'freno', running: true, direction: 1,
    title: 'Un freno que cierra sin corriente',
    lede: 'Si falla la alimentación, los resortes hacen el trabajo.',
    text: 'El freno electromagnético es de zapatas y tambor sobre el eje rápido: dos zapatas con forro de fricción apretadas por resortes. Con el electroimán alimentado las zapatas se abren y el eje gira; sin tensión, el resorte las cierra sobre el tambor y sujeta la carga. Por eso es un componente de seguridad: el fallo lo lleva a la posición segura. La escena muestra el S38 con etiquetas de piezas y el freno resaltado.',
    idea: 'Sin corriente, los resortes del freno cierran las zapatas: el fallo frena.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): freno electromagnético y regulación del frenado; forro mínimo 2,5 mm · Manual Montanari (parte en español, pp. 145–170 / PDF 9–34) y Manual FAY 30 (PDF pp. 20–21): mordazas a 2 mm y luz de 0,5/0,8 mm.',
    control: 'Chip S38, etiquetas de piezas visibles y freno resaltado en vista tres cuartos; el eje sigue en marcha.',
    focus: [
      { label: 'Freno de zapatas', sub: 'sobre el eje rápido' },
      { label: 'Resortes', sub: 'cierran sin tensión' },
      { label: 'Forro', sub: 'mín. 2,5 mm Sassi · 2 mm FAY/Montanari' },
    ],
    captions: [
      'El freno va sobre el eje rápido, entre el motor y el sinfín.',
      'Con tensión, el electroimán abre las zapatas.',
      'Sin tensión, los resortes las cierran sobre el tambor.',
      'Forro mínimo: 2,5 mm en Sassi; 2 mm en FAY 30 y Montanari.',
    ],
  },
  {
    chapter: CH.freno, duration: 14, settleMs: 2000,
    model: 's38', camera: 'front', xray: false, explode: 0, autoRotate: false, labels: false,
    select: 'freno', running: false, direction: 1,
    title: 'Corte de corriente: el freno actúa',
    lede: 'El motor deja de impulsar y las zapatas se cierran solas.',
    text: 'Al cortar la alimentación, el electroimán pierde fuerza y el resorte aprieta las zapatas contra el tambor: el eje rápido se detiene y con él la polea. En la escena se corta la corriente de verdad con el freno resaltado, y se ve cómo el giro se para y las zapatas cierran.',
    idea: 'Cortar la corriente es, en este freno, la orden de frenar.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): regulación del frenado y maniobra manual de emergencia · Ficha del aula: freno electromagnético normalmente cerrado · Manual FAY 30 (PDF pp. 20–21): regulación y ajuste del freno.',
    control: 'Corte de corriente real del visor sobre el S38 en vista frontal, con el freno resaltado; la escena se congela tras el frenado.',
    focus: [
      { label: 'Corte de corriente', sub: 'el electroimán pierde fuerza' },
      { label: 'Zapatas', sub: 'cierran sobre el tambor' },
      { label: 'Eje rápido', sub: 'se para y sujeta la polea' },
    ],
    captions: [
      'El corte deja al electroimán sin tensión.',
      'Los resortes cierran las zapatas contra el tambor.',
      'El eje rápido se detiene y la polea deja de girar.',
      'El freno es de seguridad: actúa aunque falle la corriente.',
    ],
  },
  {
    chapter: CH.freno, duration: 15, settleMs: 1500,
    model: 's48', camera: 'left', xray: true, explode: 0, autoRotate: false, labels: false,
    select: 'freno', running: true, direction: 1,
    title: 'Ajustar el freno: media vuelta',
    lede: 'Eliminar el roce y girar 180° el tornillo en las dos zapatas.',
    text: 'En el freno Sassi, la regulación empieza eliminando el roce y girando media vuelta (180°) el tornillo a la derecha, en ambas zapatas, para que abran a la vez. Nunca se aflojan los muelles. En el FAY 30 se regulan el tornillo 30 y la tuerca 31, y en apoyo la luz queda entre 0,5 y 0,8 mm.',
    idea: 'Media vuelta de 180° al tornillo, en las dos zapatas y sin tocar los muelles.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): regulación del frenado (eliminar el roce, media vuelta de 180° y apertura simultánea) · Manual FAY 30 (PDF pp. 20–21): tornillo 30, tuerca 31 y luz de 0,5/0,8 mm.',
    control: 'Chip S48, Rayos X activado con su interruptor real y freno resaltado en vista lateral izquierda.',
    focus: [
      { label: 'Media vuelta (180°)', sub: 'tornillo a la derecha, ambas zapatas' },
      { label: 'Apertura simultánea', sub: 'las dos zapatas a la vez' },
      { label: 'Muelles', sub: 'nunca se aflojan' },
      { label: 'FAY 30', sub: 'luz de 0,5 / 0,8 mm en apoyo' },
    ],
    captions: [
      'Primero se elimina el roce entre forro y tambor.',
      'Después, media vuelta de 180° al tornillo, a la derecha.',
      'Se hace en las dos zapatas para que abran a la vez.',
      'Los muelles no se aflojan nunca.',
    ],
  },

  /* ---------------- 05 · Mantenimiento y medidas ---------------- */
  {
    chapter: CH.mantener, duration: 15, settleMs: 1500,
    model: 's58', camera: 'front', xray: false, explode: 0, autoRotate: false, labels: true,
    select: 'carcasa', running: true, direction: 1,
    title: 'Aceite: mirilla a la mitad y 5,5 L',
    lede: 'El S58-S se entrega sin aceite; el resto pide mirilla y cantidad exacta.',
    text: 'El aceite del reductor lubrica, refrigera y protege el contacto deslizante entre sinfín y corona. En Sassi la mirilla debe quedar a la mitad: etiqueta verde para aceite mineral y roja para sintético, sin mezclarlos. El S58 lleva 5,5 L y el S58-S se suministra sin aceite, así que hay que llenarlo antes de arrancar; el S38 y el S48 sí vienen con aceite.',
    idea: 'Mirilla a la mitad, etiqueta verde o roja, y 5,5 L en el S58: el S58-S hay que llenarlo.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): engrase y cambios de aceite; etiqueta verde mineral / roja sintético y S58-S sin aceite · Ficha S58: aceite 5,5 L.',
    control: 'Chip S58 en vista frontal, etiquetas de piezas visibles y carcasa resaltada.',
    focus: [
      { label: 'Mirilla', sub: 'el aceite llega a la mitad' },
      { label: 'Etiqueta verde / roja', sub: 'mineral / sintético · no se mezclan' },
      { label: 'S58 · 5,5 L', sub: 'el S58-S se entrega sin aceite' },
    ],
    captions: [
      'La mirilla marca el nivel: el aceite debe llegar a la mitad.',
      'Etiqueta verde: mineral. Etiqueta roja: sintético. Nunca se mezclan.',
      'El S58 lleva 5,5 L; el S58-S se suministra sin aceite.',
      'El S38 y el S48 ya vienen con aceite en el cárter.',
    ],
  },
  {
    chapter: CH.mantener, duration: 15, settleMs: 1800,
    model: 's48', camera: 'front', xray: true, explode: 0.9, autoRotate: true, labels: false,
    select: 'corona', running: true, direction: 1,
    title: 'Juego radial: 0,3 mm al año',
    lede: 'La corona manda: 130, 140 o 160 mm de radio para medir el desgaste.',
    text: 'El juego radial entre sinfín y corona se mide con el radio de la corona: 130 mm en el S38, 140 mm en el S48 y 160 mm en el S58. En Sassi el máximo admisible es 0,3 mm y se revisa cada 3.000 horas o al menos una vez al año. El manual Montanari da otras referencias: 1,3–19 mm en el M50P y 2,5–40 mm en el Penta (3,5–40 mm en el Penta 830 con relación 1/60).',
    idea: 'En Sassi el juego radial no debe pasar de 0,3 mm, y se controla cada 3.000 h o una vez al año.',
    source: 'Manual Sassi (parte en español, pp. 5–20 / PDF 6–21): juego radial sinfín-corona máx. 0,3 mm cada 3.000 h o 1 vez al año; radios de corona 130 / 140 / 160 mm · Manual Montanari (parte en español, pp. 145–170 / PDF 9–34): holguras admisibles.',
    control: 'Chip S48, Despiece y Rayos X activados con sus interruptores reales; corona resaltada, giro automático y vista frontal.',
    focus: [
      { label: 'Máx. 0,3 mm', sub: 'juego radial sinfín-corona · Sassi' },
      { label: 'Cada 3.000 h', sub: 'o al menos una vez al año' },
      { label: 'Radio de corona', sub: '130 S38 · 140 S48 · 160 S58' },
    ],
    captions: [
      'El juego radial se mide entre el sinfín y la corona.',
      'En Sassi el máximo es 0,3 mm.',
      'Se revisa cada 3.000 horas o una vez al año.',
      'El radio de corona es 130, 140 o 160 mm según el modelo.',
    ],
  },

  /* ---------------- 06 · Elegir y comparar ---------------- */
  {
    chapter: CH.elegir, duration: 14, settleMs: 1600,
    model: 'penta', camera: 'rear', xray: false, explode: 0, autoRotate: true, labels: false,
    select: null, running: true, direction: 1,
    title: 'Penta: 250 kg y 3 L',
    lede: 'Penta: 250 kg y 3 L de aceite; el Penta 830 sube a 400 kg y 6 L.',
    text: 'El Penta de Montanari pesa 250 kg y lleva 3 L de aceite; el Penta 830 sube a 400 kg y 6 L, con relaciones 1/50, 1/43, 1/37, 2/50, 2/41, 3/43, 4/37 y 1/60. El manual documenta para el Penta 830 poleas de hasta Ø700 mm y no indica la carga nominal: para eso hay que ir a la placa del fabricante. La escena carga el chip Penta en vista trasera con giro automático.',
    idea: 'Penta: 250 kg y 3 L; el Penta 830, 400 kg, 6 L y poleas de hasta Ø700 mm.',
    source: 'Manual Montanari (parte en español, pp. 145–170 / PDF 9–34): pesos máximos (Penta 250 kg, Penta 830 400 kg), aceite 3 L / 6 L y relaciones del Penta 830 · polea de hasta Ø700 mm documentada para el Penta 830 · Lección 6 «Elige tu máquina»: la carga no indicada se consulta en la placa.',
    control: 'Chip Penta, vista trasera y giro automático activo; el eje en marcha.',
    focus: [
      { label: 'Penta · 250 kg', sub: '3 L de aceite' },
      { label: 'Penta 830 · 400 kg', sub: '6 L · relaciones 1/50 … 1/60' },
      { label: 'Polea ≤ Ø700 mm', sub: 'dato documentado del Penta 830' },
    ],
    captions: [
      'El Penta pesa 250 kg y lleva 3 L de aceite.',
      'El Penta 830 sube a 400 kg y 6 L.',
      'El manual documenta para el Penta 830 poleas de hasta Ø700 mm.',
      'La carga nominal no figura en el manual: se consulta en la placa.',
    ],
  },
  {
    chapter: CH.elegir, duration: 16, settleMs: 1800,
    model: 'penta830', camera: 'front', xray: false, explode: 0.9, autoRotate: true, labels: true,
    select: 'volante', running: true, direction: 1,
    title: 'Penta 830: seis litros y 400 kg',
    lede: 'Un último vistazo al más pesado del aula antes de tomar el control.',
    text: 'El Penta 830 cierra el recorrido: 400 kg de peso, 6 L de aceite sintético ISO VG 220 y relaciones como 1/50, 1/43, 1/37 y 1/60. Su primer arranque pide una vuelta completa de la polea con el volante y cuatro o cinco carreras de prueba (1/2, 1/4, vacía, 3/4 y llena). Con el despiece abierto se ven sus piezas; después puedes pulsar Explorar para manejarlo tú.',
    idea: 'Penta 830: 400 kg, 6 L y una vuelta completa de la polea con el volante antes del primer arranque.',
    source: 'Manual Montanari (parte en español, pp. 145–170 / PDF 9–34): Penta 830 400 kg, aceite 6 L sintético ISO VG 220, relaciones documentadas 1/50 · 1/43 · 1/37 · 2/50 · 2/41 · 3/43 · 4/37 · 1/60, polea hasta Ø700 mm y primer arranque con una vuelta completa de la polea con el volante y 4–5 carreras.',
    control: 'Chip Penta 830, Despiece activado con su interruptor real y etiquetas visibles; volante resaltado, giro automático y vista frontal. Al terminar, pulsa Explorar para manejar la escena real.',
    focus: [
      { label: 'Penta 830', sub: '400 kg · 6 L sintético ISO VG 220' },
      { label: 'Relaciones', sub: '1/50 · 1/43 · 1/37 … 1/60' },
      { label: 'Primer arranque', sub: '1 vuelta de la polea con el volante · 4–5 carreras' },
    ],
    captions: [
      'El Penta 830 es el modelo más pesado del aula: 400 kg.',
      'Lleva 6 L de aceite sintético ISO VG 220.',
      'Antes del primer arranque: una vuelta completa de la polea con el volante.',
      'Después, cuatro o cinco carreras de prueba.',
    ],
  },
];

// Cada toma expone apply(ctx) con el contrato del núcleo; el adaptador ejecuta la
// misma aplicación declarativa cuando el núcleo llama a adapter.apply(shot, ctx).
const SHOTS = SPECS.map((spec) => ({
  ...spec,
  apply(ctx) { return adapter.apply(this, ctx); },
}));

/* ------------------------------------------------------------------ */
/* Tema oscuro de marca (tokens de css/style.css)                      */
/* ------------------------------------------------------------------ */

const THEME = {
  accent: '#ffb703',
  accent2: '#6ea3ff',
  onAccent: '#171100',
  sheetBg: '#0e1522',
  sheetFg: '#f3f6fb',
  sheetMut: '#9fb0c5',
  sheetLine: 'rgba(255,255,255,.13)',
  sheetSoft: 'rgba(255,255,255,.055)',
  footBg: 'rgba(255,255,255,.035)',
  font: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace",
};

// CSS acotado a .c2-host: el stage ocupa todo el hueco del Cine y se ocultan los
// overlays internos del visor (carga, pista y error). En Explorar no aplica, así
// que los controles reales de la portada quedan intactos.
const CSS = `
.c2-host > .hero__stage.viewer{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;border-radius:0!important;background:transparent!important}
.c2-host .viewer__hint,
.c2-host .viewer__loading,
.c2-host .viewer__error{display:none!important}
.c2-host .viewer__labels{z-index:4}
.c2-host .vlabel{pointer-events:none}
`;

const SUMMARY = {
  title: 'Lo esencial del Cine',
  lede: 'Quince tomas en seis capítulos sobre el visor real: del S38 al Penta 830, con freno, aceite y medidas.',
  ideas: [
    { chapter: CH.que, start: 0, text: 'El reductor cambia giro rápido por giro lento con par: el S38 admite 3.000 kg y el S48, 3.100 kg.' },
    { chapter: CH.reduce, start: 2, text: 'El sinfín engrana con la corona en una etapa; el S58 llega a 4.000 kg y 19,1 kW con VVVF.' },
    { chapter: CH.anatomia, start: 5, text: 'El FAY 30 lleva volante naranja y el M50P, piñón y corona (750 kg); el M50N, tambor de Ø215 mm.' },
    { chapter: CH.freno, start: 8, text: 'Freno cerrado en reposo: sin corriente, los resortes cierran las zapatas; forro mínimo 2,5 mm en Sassi.' },
    { chapter: CH.mantener, start: 11, text: 'Aceite a media mirilla (5,5 L en S58); juego radial Sassi máximo 0,3 mm cada 3.000 h o al año.' },
    { chapter: CH.elegir, start: 13, text: 'El Penta pesa 250 kg con 3 L y el Penta 830, 400 kg con 6 L y polea de hasta Ø700 mm.' },
  ],
  source: 'Cifras de las fichas S38, S58 y Lince, los manuales Sassi, Montanari y FAY 30 y el catálogo Sassi citados en cada toma. Modelos 3D didácticos; lo no indicado se marca como no indicado.',
};

export function createCineP8() {
  return createCine({
    project: 'REDUCTOR·3D',
    brand: 'REDUCTOR·3D',
    label: 'Cine',
    shots: SHOTS,
    adapter,
    theme: THEME,
    summary: SUMMARY,
    css: CSS,
  });
}
