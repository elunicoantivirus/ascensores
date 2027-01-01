// Cine 2.0 de NÉUMA: 15 tomas en 6 capítulos sobre la escena real del laboratorio.
// Cada toma aplica el paso real del controlador y, cuando toca, pulsa botones reales
// de #labSide / #stageTools. Los textos y fuentes salen de data.js y de la documentación
// PVE ya verificada en el proyecto.
import { createCine, nextFrames } from './cine.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sideButton(act, val) {
  const scope = document.querySelector('#labSide');
  if (!scope) return null;
  const q = val !== undefined && val !== null ? `[data-act="${act}"][data-val="${val}"]` : `[data-act="${act}"]`;
  return scope.querySelector(q);
}

function toolButton(tool) {
  const scope = document.querySelector('#stageTools');
  return scope ? scope.querySelector(`[data-tool="${tool}"]`) : null;
}

function clickSide(act, val) {
  const b = sideButton(act, val);
  if (!b || b.disabled) return false;
  b.click();
  return true;
}

function clickTool(tool) {
  const b = toolButton(tool);
  if (!b || b.disabled) return false;
  b.click();
  return true;
}

function createLabAdapter() {
  let stage = null;
  let homeParent = null;
  let homeNext = null;
  let mounted = false;

  const ctrl = () => (window.__neuma && window.__neuma.controller) || null;
  const getLab = () => {
    const c = ctrl();
    return c && typeof c.getLab === 'function' ? c.getLab() : null;
  };

  function ensureLab() {
    const c = ctrl();
    if (!c) throw new Error('el laboratorio de Néuma no está inicializado');
    if (!c.getLab()) c.boot();
    const lab = c.getLab();
    if (!lab) throw new Error('no se pudo iniciar el laboratorio WebGL');
    return { c, lab };
  }

  async function ready() {
    if (!ctrl()) return;
    try { ensureLab(); } catch (err) { console.warn('[Cine P10]', err.message); }
  }

  async function mount(host) {
    const { lab } = ensureLab();
    lab.animateViews = true;
    const el = document.getElementById('labStage');
    if (!el) throw new Error('no se encontró #labStage en la página');
    if (!homeParent) {
      homeParent = el.parentNode;
      homeNext = el.nextSibling;
    }
    stage = el;
    host.appendChild(stage);
    stage.classList.add('is-cine2-stage');
    mounted = true;
    lab.resync();
    await nextFrames(2);
    if (mounted) lab.resync();
  }

  async function unmount() {
    const lab = getLab();
    const el = stage || document.getElementById('labStage');
    if (el && homeParent) {
      el.classList.remove('is-cine2-stage');
      if (homeNext && homeNext.parentNode === homeParent) homeParent.insertBefore(el, homeNext);
      else homeParent.appendChild(el);
    }
    mounted = false;
    if (lab) {
      lab.animateViews = false;
      try { lab.setPaused(false); } catch (e) { /* noop */ }
      lab.resync();
      await nextFrames(1);
      if (!mounted) lab.resize();
    }
  }

  function setFrozen(frozen) {
    const c = ctrl();
    if (c && typeof c.setPaused === 'function') c.setPaused(!!frozen);
    const lab = getLab();
    if (lab && !frozen && mounted) {
      lab._intersecting = true;
      lab.visible = !document.hidden;
    }
  }

  function resize() {
    const lab = getLab();
    if (!lab) return;
    if (mounted) lab.resync();
    else lab.resize();
  }

  async function apply(shot, ctx) {
    const { c } = ensureLab();
    const labNow = c.getLab();
    if (labNow) labNow.animateViews = !(ctx && ctx.reduced);
    // Reajusta el canvas antes de fijar la vista: resize() reencuadra la vista anterior
    // con autoFrame y cortaría la transición de cámara de la toma nueva.
    if (mounted) labNow.resync();
    c.openMode(shot.mode, { step: shot.step, reset: true });
    const lab = c.getLab();
    if (!lab) throw new Error('no se pudo iniciar el laboratorio WebGL');
    await nextFrames(2);
    if (ctx && !ctx.isCurrent()) return;

    // Ajustes de contexto con los controles reales del panel (solo si hacen falta).
    if (shot.ensureModel && c.state.modelId !== shot.ensureModel) {
      clickSide('model', shot.ensureModel);
      await nextFrames(1);
    }
    if (shot.ensureFormat && c.state.format !== shot.ensureFormat) {
      clickSide('format', shot.ensureFormat);
      await nextFrames(1);
    }
    if (ctx && !ctx.isCurrent()) return;

    for (const act of (shot.actions || [])) {
      if (ctx && !ctx.isCurrent()) return;
      if (act.wait) {
        await sleep(act.wait);
        continue;
      }
      if (act.tool) {
        if (act.tool === 'cut') { if (c.state.cutaway !== act.on) clickTool('cut'); }
        else if (act.tool === 'explode') { if (c.state.exploded !== act.on) clickTool('explode'); }
        else if (act.tool === 'rotate') { if (c.state.autoRotate !== act.on) clickTool('rotate'); }
        else clickTool(act.tool);
      } else if (act.side) {
        clickSide(act.side, act.val);
      }
      await nextFrames(1);
    }
    if (ctx && !ctx.isCurrent()) return;
    await nextFrames(1);
  }

  async function exploreScroll() {
    await nextFrames(2);
    // Deja el laboratorio justo bajo la cabecera fija para que la escena quede a la vista.
    const el = document.getElementById('labShell') || document.getElementById('lab');
    if (!el) return;
    const head = document.querySelector('.site-header');
    const gap = (head ? head.getBoundingClientRect().height : 0) + 10;
    const y = Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - gap));
    try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }

  return { ready, mount, unmount, setFrozen, resize, apply, exploreScroll };
}

/* ------------------------------------------------------------------ */
/* Guion                                                               */
/* ------------------------------------------------------------------ */

const CH = {
  mecanica: 'Cómo funciona',
  formatos: 'Cabezal vs. Split',
  instalacion: 'Instalación y medidas',
  seguridad: 'Seguridad activa',
  acabados: 'Colores y acabados',
  modelos: 'Compara los modelos',
};

const SHOTS = [
  /* ---------------- 01 · Cómo funciona ---------------- */
  {
    chapter: CH.mecanica, mode: 'mecanica', step: 0, duration: 14, settleMs: 1100,
    title: 'Un pistón de aire',
    lede: 'La cabina no cuelga de cables: flota sobre una columna de aire.',
    text: 'La cabina sellada divide el conducto en dos cámaras. La bomba de vacío extrae aire de la cámara superior: allí baja la presión y la atmósfera, que empuja desde abajo, hace subir la cabina. Sin cables, contrapesos ni foso: el aire es el motor.',
    idea: 'El aire no tira hacia arriba: la presión atmosférica empuja desde abajo.',
    source: 'Dossier PVE30 · pág. 4 (principio de funcionamiento); vídeo PVE (0:52–0:55: sin foso ni sala de máquinas).',
    control: 'Corte activado con la herramienta real Corte; en Explorar puedes girar la escena y cambiar modelo o paradas.',
    focus: [
      { label: 'Bomba de vacío', sub: 'extrae aire de la cámara superior' },
      { label: 'Cabina sellada', sub: 'actúa como un pistón' },
      { label: 'Presión atmosférica', sub: 'empuja desde abajo' },
    ],
    actions: [{ tool: 'cut', on: true }],
  },
  {
    chapter: CH.mecanica, mode: 'mecanica', step: 1, duration: 16, settleMs: 1100,
    title: 'Subida: se hace vacío arriba',
    lede: 'La cabina sube sola mientras la bomba aspira el aire de arriba.',
    text: 'Al extraer aire de la cámara superior, la presión baja y la atmósfera empuja la cabina hacia arriba. Cuanto menor es la presión arriba, mayor es la fuerza neta que impulsa la cabina. En la escena la cabina sube sola mientras las partículas azules muestran la succión.',
    idea: 'Más vacío arriba significa más presión atmosférica empujando desde abajo.',
    source: 'Dossier PVE30 · pág. 4 (principio de funcionamiento); dossiers PVE · Especificaciones (velocidad).',
    control: 'Paso 2 del módulo 01 con Corte activado: la cabina inicia el ascenso real y abre puertas al llegar.',
    focus: [
      { label: 'Bomba de vacío', sub: 'aspira aire · baja la presión' },
      { label: 'Baja presión', sub: 'zona de succión' },
      { label: 'Atmósfera', sub: 'empuja hacia arriba' },
    ],
    actions: [{ tool: 'cut', on: true }],
  },
  {
    chapter: CH.mecanica, mode: 'mecanica', step: 2, duration: 16, settleMs: 1100,
    title: 'Bajada: entra aire controlado',
    lede: 'Para bajar no hace falta un motor de descenso: basta romper el vacío.',
    text: 'Una válvula deja entrar aire atmosférico en la cámara superior. El vacío se rompe poco a poco y la cabina desciende a velocidad controlada. La escena muestra ese aire entrando mientras la cabina baja sola desde la última planta.',
    idea: 'Bajar es tan simple como dejar entrar aire de forma controlada.',
    source: 'Dossier PVE30 · pág. 4 (funcionamiento); dossiers PVE · apartado Seguridad (descenso automático).',
    control: 'Paso 3 del módulo 01 con Corte activado: la cabina desciende y abre puertas al llegar.',
    focus: [
      { label: 'Entra aire atmosférico', sub: 'el vacío se rompe poco a poco' },
      { label: 'Cabina', sub: 'descenso a velocidad controlada' },
      { label: 'Sin motor de bajada', sub: 'solo una válvula de aire' },
    ],
    actions: [{ tool: 'cut', on: true }],
  },

  /* ---------------- 02 · Cabezal vs. Split ---------------- */
  {
    chapter: CH.formatos, mode: 'formatos', step: 0, duration: 13, settleMs: 1100,
    title: 'Formato Cabezal',
    lede: 'La bomba y el cuadro viven integrados sobre el cilindro.',
    text: 'En el formato Cabezal la bomba de vacío y el cuadro de maniobra van integrados en la parte superior del cilindro. Exige 2700 mm libres en la última planta y es la opción más silenciosa cuando hay altura de sobra. La escena activa el corte y enfoca el remate para que veas la bomba dentro.',
    idea: 'Cabezal: el vacío vive encima del conducto y pide 2700 mm libres arriba.',
    source: 'Dossiers PVE30 / PVE37 / PVE52 · Formatos de vacío (Cabezal: 2700 mm en la última planta).',
    control: 'Paso «Formato Cabezal»: corte activado y vista de remate automáticos.',
    focus: [
      { label: 'Bomba integrada en el cabezal', sub: '5 turbinas · 5 kW en el PVE37' },
      { label: 'Remate del cilindro', sub: 'exige 2700 mm libres en la última planta' },
    ],
    actions: [],
  },
  {
    chapter: CH.formatos, mode: 'formatos', step: 2, duration: 14, settleMs: 1200,
    ensureModel: 'pve37',
    title: 'Split: la bomba viaja por tubos',
    lede: 'Una caja remota libera el remate y gana 250 mm de altura libre.',
    text: 'En Split la bomba se traslada a una caja remota, hasta 10 m del cilindro, y se conecta con tubos de PVC de Ø 110 mm. Solo necesita 2450 mm libres en la última planta y libera el remate. El PVE30 usa 1 tubo; el PVE37 y el PVE52 usan 2, como los que ves aquí.',
    idea: 'Split: 250 mm menos de altura libre a cambio de una caja remota conectada por tubos.',
    source: 'Dossiers PVE30 / PVE37 / PVE52 · Formatos de vacío; Dossier PVE37 · pág. 5 y Dossier PVE30 · pág. 6 (tubos de PVC).',
    control: 'Paso «El tubo que marca la diferencia»: formato Split, vista de tubos y PVE37 con 2 tubos.',
    focus: [
      { label: 'Caja Split remota', sub: 'hasta 10 m del cilindro' },
      { label: 'Tubos PVC Ø 110 mm', sub: '2 tubos entre cilindro y caja' },
    ],
    actions: [],
  },

  /* ---------------- 03 · Instalación y medidas ---------------- */
  {
    chapter: CH.instalacion, mode: 'instalacion', step: 0, duration: 13, settleMs: 1200,
    ensureModel: 'pve37',
    title: 'Taladros alineados',
    lede: 'Un hueco circular por forjado y todos los ejes en la misma vertical.',
    text: 'Cada forjado necesita un hueco circular: Ø 810 mm en el PVE30, Ø 990 mm en el PVE37 y Ø 1389 mm en el PVE52. Con 3 o 4 paradas todos los huecos deben quedar alineados al 100 % para que el cilindro pase sin desviaciones. La planta baja reserva 2340 mm libres.',
    idea: 'El hueco manda: mismo diámetro en cada forjado y todos los ejes en la misma vertical.',
    source: 'Dossiers PVE30 / PVE37 / PVE52 · Requisitos de instalación; planos de instalación PVE30 / PVE52 · Detalle A.',
    control: 'Paso «Taladros alineados» con el PVE37 de 3 paradas.',
    focus: [
      { label: 'Hueco Ø 990 mm', sub: 'en cada forjado' },
      { label: 'Huecos alineados 100 %', sub: 'sin desviación entre plantas' },
      { label: 'Planta baja · 2340 mm', sub: 'altura libre mínima' },
    ],
    actions: [],
  },
  {
    chapter: CH.instalacion, mode: 'instalacion', step: 1, duration: 13, settleMs: 1400,
    ensureModel: 'pve37', ensureFormat: 'cabezal',
    title: 'Alturas mínimas',
    lede: '2340 mm abajo; 2700 mm arriba en Cabezal o 2450 mm en Split.',
    text: 'La planta baja necesita 2340 mm libres y la última planta 2700 mm en Cabezal o 2450 mm en Split. Cambia el formato en el panel para ver cómo se ajusta la altura de la última planta. El recorrido máximo documentado es de 15 m en el PVE37 (hasta 5 paradas) y de 10 m en el PVE30 y el PVE52.',
    idea: 'Planta baja 2340 mm; última planta 2700 mm en Cabezal o 2450 mm en Split.',
    source: 'Dossiers PVE37 / PVE52 · Requisitos de instalación; Ficha técnica PVE37 · pág. 2 (2–5 paradas, 15 m).',
    control: 'Paso «Alturas mínimas» en Cabezal sobre el PVE37; el panel permite cambiar a Split.',
    focus: [
      { label: 'Última planta · 2700 mm', sub: 'altura libre mínima · Cabezal' },
      { label: 'Planta baja · 2340 mm', sub: 'altura libre mínima' },
    ],
    actions: [],
  },
  {
    chapter: CH.instalacion, mode: 'instalacion', step: 2, duration: 14, settleMs: 1200,
    ensureModel: 'pve37',
    title: 'Vista en planta: el muro manda',
    lede: 'El borde del hueco nunca queda a menos de 120 mm de una pared.',
    text: 'Visto desde arriba, el borde del hueco no puede quedar a menos de 120 mm de ninguna pared; en el PVE52 la separación mínima sube a 150 mm. El barrido de la puerta de 90° también debe quedar libre de obstáculos. En planta el plano manda: primero se comprueba el muro y después se taladra.',
    idea: 'Antes de taladrar, mide la distancia mínima del hueco al muro: 120 mm, o 150 mm en el PVE52.',
    source: 'Dossiers PVE37 / PVE52 · Requisitos de instalación, punto 4; planos de instalación PVE30 / PVE52 · Vista A-A.',
    control: 'Paso «Vista en planta»: el laboratorio cambia a planta y bloquea corte, despiece y giro.',
    focus: [
      { label: 'Hueco Ø 990 mm', sub: 'en cada forjado' },
      { label: 'Mín. 120 mm a muro', sub: 'en ningún caso menos' },
      { label: 'Barrido de puerta 90°', sub: '0°, 90°, 180° y 270° en PVE37' },
    ],
    actions: [],
  },

  /* ---------------- 04 · Seguridad activa ---------------- */
  {
    chapter: CH.seguridad, mode: 'seguridad', step: 0, duration: 14, settleMs: 1000,
    title: 'Fallo de suministro',
    lede: 'Si se va la luz, la cabina baja sola hasta la planta inferior.',
    text: 'Si se va la luz, la cabina no se queda arriba: desciende automáticamente a la planta inferior y, en la simulación, abre las puertas al llegar. La escena pulsa «Corte de luz» y simula el descenso completo desde la última planta. Es una reconstrucción didáctica del comportamiento descrito en los dossiers.',
    idea: 'Sin suministro, la cabina desciende automáticamente hasta la planta inferior.',
    source: 'Dossiers PVE · apartado Seguridad (descenso automático por corte de suministro).',
    control: 'Pulsado «Corte de luz» en el panel real de Seguridad.',
    focus: [
      { label: 'Corte de suministro', sub: 'descenso automático a la planta inferior' },
      { label: 'Sin foso', sub: 'solera a nivel de suelo' },
    ],
    actions: [{ side: 'safety', val: 'power' }],
  },
  {
    chapter: CH.seguridad, mode: 'seguridad', step: 1, duration: 12, settleMs: 1000,
    title: 'Frenos de emergencia',
    lede: 'La cabina queda bloqueada en los primeros 5 cm de recorrido.',
    text: 'Ante una caída libre o un exceso de velocidad, los frenos de emergencia bloquean la cabina durante los primeros 5 cm de recorrido. La escena pulsa «Frenos de emergencia» y la cabina cae 5 cm antes de quedar retenida. Es una de las cinco redes de seguridad descritas en los dossiers.',
    idea: 'Los frenos de emergencia detienen la cabina en los primeros 5 cm.',
    source: 'Dossiers PVE · apartado Seguridad (frenos de emergencia: bloqueo en los primeros 5 cm).',
    control: 'Pulsado «Frenos de emergencia» con la cabina en la última planta.',
    focus: [
      { label: 'Frenos de emergencia', sub: 'bloqueo en los primeros 5 cm' },
    ],
    actions: [{ side: 'safety', val: 'brake' }],
  },
  {
    chapter: CH.seguridad, mode: 'seguridad', step: 2, duration: 15, settleMs: 1000,
    title: 'Sobrecarga, alarma y bloqueo',
    lede: 'Tres redes distintas actúan en cadena sobre la misma cabina.',
    text: 'La válvula limitadora de sobrecarga impide mover la cabina por encima de su carga máxima: 159 kg en el PVE30, 205 kg en el PVE37 y 238 kg en el PVE52. La escena dispara en cadena las tres emergencias reales: primero la sobrecarga, después la alarma con teléfono en cabina y por último el bloqueo mecánico en planta. La documentación concede 2 años de garantía desde la instalación.',
    idea: 'Tres redes: válvula para la sobrecarga, alarma con teléfono y anclaje mecánico en planta.',
    source: 'Dossiers PVE · apartado Seguridad (sobrecarga, alarma, teléfono y bloqueo en planta).',
    control: 'Pulsados «Sobrecarga», «Alarma + teléfono» y «Bloqueo en planta» en cadena sobre el panel real.',
    focus: [
      { label: 'Válvula limitadora', sub: 'impide mover la cabina con sobrecarga' },
      { label: 'Alarma + teléfono', sub: 'aviso acústico y comunicación en cabina' },
      { label: 'Bloqueo en planta', sub: 'anclaje mecánico al llegar al piso' },
    ],
    actions: [
      { side: 'safety', val: 'overload' },
      { wait: 1500 },
      { side: 'safety', val: 'alarm' },
      { wait: 350 },
      { side: 'safety', val: 'lock' },
    ],
  },

  /* ---------------- 05 · Colores y acabados ---------------- */
  {
    chapter: CH.acabados, mode: 'acabados', step: 0, duration: 13, settleMs: 1100,
    title: 'Estructura: 6 acabados',
    lede: 'Dos estándar y cuatro especiales para vestir pilares y aros.',
    text: 'La carta Colores 2020 reúne seis acabados de estructura: Blanco y Gris Azulado como estándar, y Gris Perla, Negro Mate, Silver y Bronce como especiales. La escena acaba de cambiar la estructura a Bronce con el botón real del panel. El PVE30 no figura en Colores 2020: sus acabados especiales son Gris Perla, Negro Mate y Bronce.',
    idea: 'Dos estándar (Blanco, Gris Azulado) y cuatro especiales (Gris Perla, Negro Mate, Silver, Bronce).',
    source: 'Colores 2020 · pág. 2 (estándar vs. especial; «Personalización»); Dossier PVE30 · acabados.',
    control: 'Pulsado «Bronce» en el selector real de Estructura.',
    focus: [
      { label: 'Estructura · Bronce', sub: 'acabado especial' },
      { label: 'Cabezal', sub: 'siempre en gris grafito' },
    ],
    actions: [{ side: 'color', val: 'bronce' }],
  },
  {
    chapter: CH.acabados, mode: 'acabados', step: 1, duration: 14, settleMs: 1200,
    title: 'Techo, moqueta y luz',
    lede: 'Espejo arriba, moqueta Brown abajo: la cabina cambia en vivo.',
    text: 'El techo puede ser Aluminio Cepillado o Espejo; el espejo amplía la sensación de altura y conduce la luz LED interior. Para el suelo hay tres moquetas vinílicas de alta resistencia: Metallic, Black y Brown, la trama marrón que la ficha del PVE37 llama «Louis Vuitton». La escena cambia techo y moqueta en vivo sobre la cabina; en Explorar puedes apagar la luz LED, girar la vista o exportar el modelo en GLB.',
    idea: 'Techo Espejo y moqueta Brown: dos cambios en vivo sobre la misma cabina.',
    source: 'Colores 2020 · pág. 2 (Personalización: techos y moquetas); Ficha técnica PVE37 (moqueta «Louis Vuitton»).',
    control: 'Paso «Techo de cabina» con corte y vista interior; pulsados «Espejo» y «Brown» en los selectores reales.',
    focus: [
      { label: 'Techo · Espejo', sub: 'efecto espejo · amplía la cabina' },
      { label: 'Moqueta · Brown', sub: 'trama marrón' },
      { label: 'Luz LED interior', sub: 'encendida · tono cálido' },
    ],
    actions: [
      { side: 'ceiling', val: 'espejo' },
      { side: 'floor', val: 'brown' },
    ],
  },

  /* ---------------- 06 · Compara los modelos ---------------- */
  {
    chapter: CH.modelos, mode: 'modelos', step: 0, duration: 15, settleMs: 1200,
    title: 'Tres tamaños, una idea',
    lede: 'PVE30, PVE37 y PVE52, uno al lado del otro y a escala real.',
    text: 'Los tres ascensores están a escala real: PVE30 (Ø 750 mm exterior, 159 kg, 1 persona), PVE37 (Ø 933 mm, 205 kg, 2 personas) y PVE52 (Ø 1316 mm, 238 kg, 3 personas y silla de ruedas). Los tres comparten cabina de 2007 mm de altura interior y cambian de velocidad: 0,15 m/s en el PVE30 y el PVE37, y 0,10 m/s en el PVE52. Cada uno pide su hueco en forjado: Ø 810, Ø 990 y Ø 1389 mm.',
    idea: 'Tres diámetros, tres capacidades y una misma altura interior de 2007 mm.',
    source: 'Dossier PVE30 · pág. 2 (159 kg, Ø 750 mm); Dossier PVE37 · Especificaciones (205 kg, Ø 933 mm); Dossier PVE52 · pág. 2 (238 kg, Ø 1316 mm).',
    control: 'Paso «Tres tamaños, una idea»: los tres modelos a escala con sus etiquetas y huecos.',
    focus: [
      { label: 'PVE30 · Ø 750 mm', sub: '159 kg · 1 persona' },
      { label: 'PVE37 · Ø 933 mm', sub: '205 kg · 2 personas' },
      { label: 'PVE52 · Ø 1316 mm', sub: '238 kg · 3 personas + silla de ruedas' },
    ],
    actions: [],
  },
  {
    chapter: CH.modelos, mode: 'modelos', step: 2, duration: 13, settleMs: 2000,
    title: 'Elige tu modelo',
    lede: 'El PVE52, en detalle: 238 kg, 6 turbinas y 813 mm de paso libre.',
    text: 'Los tres comparten la misma idea y se adaptan al espacio disponible: el PVE30 para una persona (159 kg, paso libre 508 mm), el PVE37 para dos (205 kg, silla plegable) y el PVE52 para tres personas o silla de ruedas (238 kg, paso libre 813 mm y 6 turbinas). La escena pulsa «Ver de cerca» en la ficha del PVE52 para enfocarlo. En Explorar puedes volver a «Ver los tres a la vez» o pulsar «Probar» para llevar un modelo al módulo 01.',
    idea: 'Elige por hueco, capacidad y paso: 159, 205 o 238 kg.',
    source: 'Dossier PVE52 · pág. 2 (238 kg, Ø 1316 mm, 6 turbinas); plano de instalación PVE52 · notas ⑤–⑧ (paso libre 813 mm); Dossier PVE30 · pág. 2 (159 kg).',
    control: 'Pulsado «Ver de cerca» en la ficha real del PVE52.',
    focus: [
      { label: 'PVE52 · Ø 1316 mm', sub: '238 kg · 3 personas y silla de ruedas' },
      { label: 'Paso libre 813 mm', sub: '6 turbinas · 6 kW · 0,10 m/s' },
    ],
    actions: [{ side: 'focus-model', val: '2' }],
  },
];

/* ------------------------------------------------------------------ */
/* Tema y CSS embebido                                                 */
/* ------------------------------------------------------------------ */

const THEME = {
  accent: '#d7192d',
  accent2: '#d99a2b',
  onAccent: '#ffffff',
  sheetBg: '#fbf9f4',
  sheetFg: '#15171c',
  sheetMut: '#6c6f75',
  sheetLine: 'rgba(21,23,28,.16)',
  sheetSoft: 'rgba(21,23,28,.055)',
  footBg: '#f4f0e7',
  font: "'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, 'Cascadia Mono', Consolas, monospace",
};

const CSS = `
.c2-host .lab-stage{position:absolute;inset:0;width:100%;height:100%;min-height:0;max-height:none;border-radius:0;background:radial-gradient(ellipse at 50% 34%,#24334a 0%,#121b29 46%,#070b12 100%)}
.c2-host .lab-stage .stage-tools,
.c2-host .lab-stage .stage-hud,
.c2-host .lab-stage .stage-legend,
.c2-host .lab-stage .guide-card,
.c2-host .lab-stage .stage-toast,
.c2-host .lab-stage .stage-loading{display:none!important}
.c2-host .lab-stage::before{opacity:.55}
.c2-host .labels-layer{z-index:4}
`;

const SUMMARY = {
  title: 'Lo esencial del Cine Néuma',
  lede: 'Quince tomas en seis capítulos: del pistón de aire al catálogo. Repite el recorrido, salta a un capítulo o pasa a explorar la escena real con sus controles.',
  ideas: [
    { chapter: 'Cómo funciona', start: 0, text: 'El aire es el motor: se extrae arriba para subir y se deja entrar para bajar.' },
    { chapter: 'Cabezal vs. Split', start: 3, text: 'Cabezal pide 2700 mm; Split libera el remate con 2450 mm y una caja remota unida por tubos de PVC.' },
    { chapter: 'Instalación y medidas', start: 5, text: 'Huecos alineados, 2340 mm en planta baja, 2700/2450 mm arriba y 120 mm (150 mm en PVE52) al muro.' },
    { chapter: 'Seguridad activa', start: 8, text: 'Cinco redes: corte de luz, frenos en 5 cm, sobrecarga, alarma con teléfono y bloqueo en planta.' },
    { chapter: 'Colores y acabados', start: 11, text: '6 estructuras, 2 techos, 3 moquetas vinílicas y luz LED interior.' },
    { chapter: 'Compara los modelos', start: 13, text: 'PVE30, PVE37 y PVE52: 159, 205 y 238 kg; Ø 750, 933 y 1316 mm; misma cabina de 2007 mm.' },
  ],
  source: 'Textos y cotas proceden de los dossiers, fichas, planos y la carta Colores 2020 citados en cada toma. La escena 3D del laboratorio es una reconstrucción didáctica de acceso abierto en la web.',
};

export function createCineP10() {
  return createCine({
    project: 'NÉUMA',
    brand: 'Néuma',
    label: 'Cine',
    shots: SHOTS,
    adapter: createLabAdapter(),
    theme: THEME,
    summary: SUMMARY,
    css: CSS,
  });
}
