// Cine 2.0 de CABLES 3D: 15 tomas en 5 capítulos sobre las escenas reales de los módulos.
// Cada toma monta su módulo en sitio (sin cambiar de ruta ni destruir el Cine) y
// acciona los controles reales del panel o de la escena. Los datos y las fuentes
// salen de data.js, de los módulos y de la documentación ya verificada del proyecto.
import { createCine, nextFrames } from './cine.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------------ */
/*  Ayudantes sobre los controles reales                               */
/* ------------------------------------------------------------------ */

const STAGE_WRAP = {
  cable: 'rope-wrap',
  torsion: 'lay-wrap',
  perrillos: 'clip-wrap',
  tensores: 'tensor-wrap',
  pesacargas: 'load-wrap',
  parada: 'stop-wrap',
  accesorios: 'acc-wrap',
  especiales: 'esp-wrap',
  micelect: 'mi-wrap',
};

const $ = (sel, root = document) => (root ? root.querySelector(sel) : null);

function need(sel, root = document) {
  const el = typeof sel === 'string' ? $(sel, root) : sel;
  if (!el) throw new Error(`control no encontrado: ${sel}`);
  return el;
}

function clickNeed(sel, root = document) {
  const el = need(sel, root);
  if (el.disabled) throw new Error(`control deshabilitado: ${sel}`);
  el.click();
  return el;
}

function isOn(sel) {
  const el = $(sel);
  return !!el && (el.classList.contains('is-on') || el.getAttribute('aria-pressed') === 'true');
}

function toggle(sel, want) {
  const b = need(sel);
  if (isOn(sel) !== !!want) {
    if (b.disabled) throw new Error(`control deshabilitado: ${sel}`);
    b.click();
  }
  return b;
}

function setSeg(hostSel, value) {
  const host = need(hostSel);
  const b = host.querySelector(`.seg button[data-value="${value}"]`) || host.querySelector(`button[data-value="${value}"]`);
  if (!b) throw new Error(`opción no encontrada: ${hostSel} → ${value}`);
  if (b.getAttribute('aria-pressed') !== 'true') {
    if (b.disabled) throw new Error(`opción deshabilitada: ${hostSel} → ${value}`);
    b.click();
  }
  return b;
}

function setSelect(sel, value) {
  const el = need(sel);
  if (String(el.value) !== String(value)) {
    el.value = String(value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return el;
}

function setSlider(sel, value) {
  const el = need(sel);
  el.value = String(value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  return el;
}

function setChecked(sel, want) {
  const el = need(sel);
  if (el.checked !== !!want) el.click();
  return el;
}

function chooseStopScenario(value) {
  const id = `#stop-scn-${value}`;
  const b = need(id);
  if (b.getAttribute('aria-pressed') === 'true') {
    // El segmento activo ignora el clic: pasa por otro escenario para reiniciar timers.
    const alt = value === 'normal' ? 'slip' : 'normal';
    clickNeed(`#stop-scn-${alt}`);
  }
  clickNeed(id);
}

async function waitFor(predicate, ctx, timeout = 7000, interval = 70) {
  const t0 = performance.now();
  while (performance.now() - t0 < timeout) {
    if (!ctx.isCurrent()) return false;
    if (predicate()) return true;
    await sleep(interval);
  }
  if (!ctx.isCurrent()) return false;
  return predicate();
}

/* ------------------------------------------------------------------ */
/*  Adaptador: monta el módulo de la toma en sitio y mueve su wrap      */
/*  (canvas + capas) al host del Cine; al desmontar lo devuelve a su    */
/*  panel real dentro de #view.                                         */
/* ------------------------------------------------------------------ */

function createP7Adapter(app) {
  let hostEl = null;
  let stageEl = null;
  let homeParent = null;
  let homeNext = null;
  let adapterModule = null;
  let mounted = false;

  function detachStage() {
    if (stageEl && stageEl.parentNode === hostEl) hostEl.removeChild(stageEl);
  }

  async function ensureModule(moduleId, ctx) {
    if (!hostEl) throw new Error('el host del Cine no está montado');
    const wrapId = STAGE_WRAP[moduleId];
    if (!wrapId) throw new Error(`el módulo ${moduleId} no tiene escena 3D`);

    // Reutiliza el módulo solo si sigue siendo el actual, su wrap es el mismo y vive en el host.
    if (adapterModule === moduleId && app.currentId() === moduleId) {
      const currentWrap = document.getElementById(wrapId);
      if (currentWrap && currentWrap === stageEl && currentWrap.parentNode === hostEl) {
        currentWrap.__stage?.resync?.();
        return currentWrap;
      }
    }

    detachStage();
    stageEl = null;
    homeParent = null;
    homeNext = null;
    adapterModule = null;

    const ok = await app.renderInPlace(moduleId);
    if (!ctx.isCurrent()) return null;
    if (!ok) throw new Error(`no se pudo montar el módulo ${moduleId}`);

    const wrap = document.getElementById(wrapId);
    if (!wrap) throw new Error(`no se encontró #${wrapId} tras montar ${moduleId}`);
    if (!wrap.__stage) throw new Error(`el módulo ${moduleId} no expone un stage WebGL`);

    homeParent = wrap.parentNode;
    homeNext = wrap.nextSibling;
    hostEl.appendChild(wrap);
    stageEl = wrap;
    adapterModule = moduleId;

    wrap.__stage.setPaused?.(false);
    wrap.__stage.resync?.();
    await nextFrames(2);
    if (!ctx.isCurrent()) return null;
    if (stageEl !== wrap) return null;
    wrap.__stage.resync?.();
    return wrap;
  }

  async function mount(host) {
    hostEl = host;
    mounted = true;
    await nextFrames(1);
  }

  async function unmount() {
    const el = stageEl;
    const parent = homeParent;
    const next = homeNext;
    if (el && parent) {
      try { el.__stage?.setPaused?.(false); } catch (e) { /* noop */ }
      if (next && next.parentNode === parent) parent.insertBefore(el, next);
      else parent.appendChild(el);
    }
    stageEl = null;
    homeParent = null;
    homeNext = null;
    adapterModule = null;
    mounted = false;
    if (el) {
      await nextFrames(1);
      if (!mounted) {
        try { el.__stage?.resync?.(); } catch (e) { /* noop */ }
        try { el.__stage?.resize?.(); } catch (e) { /* noop */ }
      }
    }
  }

  function setFrozen(frozen) {
    try { stageEl?.__stage?.setPaused?.(!!frozen); } catch (e) { /* noop */ }
  }

  function resize() {
    if (mounted && stageEl) {
      try { stageEl.__stage?.resync?.(); } catch (e) { /* noop */ }
    }
  }

  async function apply(shot, ctx) {
    const wrap = await ensureModule(shot.moduleId, ctx);
    if (!ctx.isCurrent() || !wrap) return;
    await shot.apply?.(ctx);
  }

  async function exploreScroll() {
    await nextFrames(2);
    const id = app.currentId();
    const wrapId = STAGE_WRAP[id];
    const el = wrapId ? document.getElementById(wrapId) : null;
    if (!el) return;
    const topbar = document.querySelector('.topbar');
    const hr = topbar ? topbar.getBoundingClientRect().height : 0;
    const gap = (hr > 0 ? hr : 0) + 10;
    const y = Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - gap));
    try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }

  function onClose() {
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  }

  return { mount, unmount, setFrozen, resize, apply, exploreScroll, onClose };
}

/* ------------------------------------------------------------------ */
/*  Guion                                                              */
/* ------------------------------------------------------------------ */

const CH = {
  cable: 'El cable',
  torsion: 'Torsión y amarre',
  tensores: 'Tensores y muelle',
  seguridad: 'Carga y seguridad',
  catalogo: 'Catálogo y taller',
};

const SHOTS = [
  /* ---------------- 01 · El cable ---------------- */
  {
    chapter: CH.cable, moduleId: 'cable', duration: 15, settleMs: 1300,
    title: 'Un cable son 163 alambres',
    lede: 'Alambre, cordón y cable: tres escalas trenzadas en una sola pieza.',
    text: 'Un cable de acero no es un alambre grueso: es una máquina trenzada de alambre, cordón y cable. En la construcción 6×19S con alma IWRC, seis cordones de 19 alambres rodean un alma 7×7, así que el conjunto suma 163 alambres. La ficha lo escribe como 6×19S – IWRC – sZ (cruzado, derecha) y la escena lo despieza para separar los cordones del alma.',
    idea: 'El cable de acero se construye por escalas: alambre, cordón y cable.',
    source: '2 CABLES · pp. 8–11 · NTP 155 · CYE 2021',
    control: 'Auto-rotar desactivado y Despiece activado sobre la construcción 6×19S con alma IWRC: los cordones se separan y la ficha muestra 163 alambres.',
    focus: [
      { label: 'Seis cordones', sub: '6×19S · 19 alambres por cordón' },
      { label: 'Alma IWRC 7×7', sub: '49 alambres · 163 en total' },
      { label: 'Notación sZ', sub: 'cruzado, derecha' },
    ],
    captions: [
      'Alambre, cordón y cable: tres escalas en una sola pieza.',
      '6×19S: seis cordones de 19 alambres alrededor del alma.',
      'El alma IWRC 7×7 suma 49 alambres: 163 en total.',
    ],
    async apply(ctx) {
      setSeg('#rope-ctrl', '6x19');
      setSeg('#rope-ctrl', 'z');
      setSeg('#rope-ctrl', 'regular');
      setSeg('#rope-ctrl', 'iwrc');
      setSeg('#rope-ctrl', 'galvanizado');
      toggle('#rope-auto', false);
      toggle('#rope-explode', true);
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.cable, moduleId: 'cable', duration: 14, settleMs: 1300,
    title: 'Ocho cordones, 201 alambres',
    lede: 'El 8×19S cambia seis cordones por ocho y mejora el contacto con la polea.',
    text: 'La construcción 8×19S multiplica los cordones externos: ocho en vez de seis, con 19 alambres cada uno. Con el alma IWRC 7×7 el conjunto suma 201 alambres; la nota del catálogo destaca mayor superficie de contacto con la polea y mejor comportamiento a fatiga por flexión, y lo señala como típico de ascensor. El arrollamiento Lang con sentido z da la notación 8×19S – IWRC – zZ (Lang, derecha).',
    idea: 'Ocho cordones en arrollamiento Lang: 8×19S – IWRC – zZ suma 201 alambres.',
    source: '2 CABLES · pp. 8–11 · NTP 155 · CYE 2021',
    control: 'Cambio real a 8×19S con arrollamiento Lang y sentido z; Despiece desactivado para ver el conjunto compacto y la notación 8×19S – IWRC – zZ.',
    focus: [
      { label: 'Ocho cordones', sub: '8×19S · 201 alambres con el alma' },
      { label: 'Arrollamiento Lang', sub: 'zZ · derecha' },
      { label: 'Típico de ascensor', sub: 'mayor superficie de contacto con la polea' },
    ],
    captions: [
      'Ocho cordones en vez de seis.',
      '8×19S con alma IWRC: 201 alambres.',
      'Arrollamiento Lang y sentido z: notación zZ.',
    ],
    async apply(ctx) {
      setSeg('#rope-ctrl', '8x19');
      setSeg('#rope-ctrl', 'z');
      setSeg('#rope-ctrl', 'lang');
      setSeg('#rope-ctrl', 'iwrc');
      setSeg('#rope-ctrl', 'galvanizado');
      toggle('#rope-auto', false);
      toggle('#rope-explode', false);
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.cable, moduleId: 'cable', duration: 13, settleMs: 1300,
    title: '1×19: el cordón, no el cable',
    lede: 'Un solo cordón de 19 alambres: la pieza con la que se construyen los cables.',
    text: 'El 1×19 es un cordón único de 19 alambres en capas 1+6+12. No es un cable completo: es el componente con el que se construyen los cables y resulta muy rígido. La escena lo muestra como cordón Z (derecha), sin alma, y resalta en ámbar un alambre de la capa exterior.',
    idea: 'El 1×19 no es un cable: es un cordón rígido, el componente básico de los cables.',
    source: '2 CABLES · pp. 8–11 · NTP 155 · CYE 2021',
    control: 'Cambio a 1×19 y Señalar alambre activado: el cordón queda con un alambre exterior en ámbar y la ficha suma «alambre señalado».',
    focus: [
      { label: 'Cordón 1×19', sub: '19 alambres · capas 1+6+12' },
      { label: 'Alambre señalado', sub: 'capa exterior en ámbar' },
      { label: 'Sin alma', sub: 'no es un cable completo · muy rígido' },
    ],
    captions: [
      '1×19: un solo cordón, no un cable completo.',
      'Diecinueve alambres en capas 1+6+12.',
      'Un alambre exterior queda señalado en ámbar.',
    ],
    async apply(ctx) {
      setSeg('#rope-ctrl', '1x19');
      setSeg('#rope-ctrl', 'z');
      toggle('#rope-auto', false);
      toggle('#rope-explode', false);
      toggle('#rope-focus', true);
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },

  /* ---------------- 02 · Torsión y amarre ---------------- */
  {
    chapter: CH.torsion, moduleId: 'torsion', duration: 14, settleMs: 1200,
    title: 'Torsión Z, entrada por arriba',
    lede: 'La regla de la mano: el cable derecho (Z) entra por arriba con la mano izquierda y palma abajo.',
    text: 'Con el cable de torsión derecha (Z) entrando por arriba, la regla de la mano marca mano izquierda con la palma hacia abajo. El cable avanza de izquierda a derecha (I → D) mientras el tambor acanalado lo enrolla; con el avance al 55 % la ficha marca 5,0 vueltas. Las otras tres combinaciones de sentido y entrada tienen su propia mano y su propio sentido de avance en la tabla.',
    idea: 'Cable Z por arriba: mano izquierda, palma abajo y avance I → D.',
    source: '1 SOLO CABLES · p. 10 · 2 CABLES · p. 13 · NTP 155 · p. 3',
    control: 'Sentido Z, entrada por arriba y avance del bobinado al 55 %: la mano izquierda con palma ↓ marca I → D y el tambor queda a 5,0 vueltas.',
    focus: [
      { label: 'Cable derecho (Z)', sub: 'sentido de torsión z' },
      { label: 'Mano izquierda · palma ↓', sub: 'avance I → D' },
      { label: '5,0 vueltas', sub: '55 % del bobinado' },
    ],
    captions: [
      'Cable derecho (Z) y entrada por arriba.',
      'Mano izquierda con la palma hacia abajo.',
      'El cable avanza de izquierda a derecha: I → D.',
    ],
    async apply(ctx) {
      setSeg('#lay-ctrl', 'z');
      setSeg('#lay-ctrl', 'top');
      setChecked('#lay-ctrl .switch input[type="checkbox"]', false);
      setSlider('#lay-ctrl input[type="range"]', 55);
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.torsion, moduleId: 'torsion', duration: 15, settleMs: 1200,
    title: 'Tambor mal calibrado',
    lede: 'Forzar el tambor como mal calibrado tiñe el cable de rojo y avisa en el HUD.',
    text: 'El interruptor «Forzar tambor mal calibrado» simula un tambor que no respeta la regla de enrollado: el cable y el tiro pasan a rojo y el HUD muestra «Mal calibrado». Con la entrada por debajo y el avance al 70 %, la lectura da 6,4 vueltas y la mano izquierda con palma hacia arriba. La tabla de cuatro casos sigue visible para contrastar mano, palma y avance con el resto de combinaciones.',
    idea: 'Forzar el tambor mal calibrado tiñe el cable de rojo y cambia el aviso del HUD a «Mal calibrado».',
    source: '1 SOLO CABLES · p. 10 · 2 CABLES · p. 13 · NTP 155 · p. 3',
    control: 'Entrada por debajo con el interruptor «Forzar tambor mal calibrado» activo y avance al 70 %: cable rojo y aviso «Mal calibrado».',
    focus: [
      { label: 'Mal calibrado', sub: 'interruptor «Forzar tambor mal calibrado» activo' },
      { label: 'Mano izquierda · palma ↑', sub: 'avance D → I' },
      { label: '6,4 vueltas', sub: '70 % del bobinado' },
    ],
    captions: [
      'Tambor forzado como mal calibrado.',
      'El cable se tiñe de rojo y el HUD lo avisa.',
      'Con 70 % de avance: 6,4 vueltas, mano izquierda y palma arriba.',
    ],
    async apply(ctx) {
      setSeg('#lay-ctrl', 'z');
      setSeg('#lay-ctrl', 'bottom');
      setChecked('#lay-ctrl .switch input[type="checkbox"]', true);
      setSlider('#lay-ctrl input[type="range"]', 70);
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.torsion, moduleId: 'perrillos', duration: 15, settleMs: 1900,
    title: 'Ø 16 mm: paso 4, tensar y apretar',
    lede: 'Tres perrillos, gaza de 305 mm y un par de apriete de 129 N·m.',
    text: 'Para un cable de 16 mm, la tabla Tipo B pide un mínimo de tres perrillos, una gaza de 305 mm y un par de apriete de 129 N·m (95 ft·lb). La separación entre perrillos se calcula como 6 a 8 veces el diámetro, es decir, entre 96 y 128 mm para Ø 16 mm. En el paso 4 el módulo tensa y aprieta los tres perrillos y recuerda que, antes de usar el cable, hay que apretar una vez más.',
    idea: 'Con Ø 16 mm: tres perrillos, 305 mm de gaza y 129 N·m; antes de usar, un apriete más.',
    source: '4 PERRILLOS SUJETACABLES · pp. 1–3 · 4 1 PASOS UNIONALMA SOLA · NTP 155 · p. 4',
    control: 'Diámetro de 16 mm en la tabla Tipo B y pulsación real del paso 4 «Tensar y apretar»: los perrillos que faltan bajan y todos se aprietan al par de la tabla.',
    focus: [
      { label: 'Ø 16 mm · 3 perrillos', sub: 'Tipo B · EN 13411-5' },
      { label: 'Gaza 305 mm', sub: 'longitud recomendada por el fabricante' },
      { label: 'Par 129 N·m', sub: '95 ft·lb · antes de usar, apretar una vez más' },
    ],
    captions: [
      'Cable de Ø 16 mm: tres perrillos como mínimo.',
      'Gaza de 305 mm y separación de 6 a 8 diámetros.',
      'Paso 4: tensar y apretar a 129 N·m.',
    ],
    async apply(ctx) {
      setSelect('#clip-d', '8');
      toggle('#clip-auto', false);
      toggle('#clip-bad', false);
      clickNeed('.step-btn[data-step="3"]');
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },

  /* ---------------- 03 · Tensores y muelle ---------------- */
  {
    chapter: CH.tensores, moduleId: 'tensores', duration: 14, settleMs: 1600,
    title: 'TS-10: cuña, cazoleta y espárrago M-18',
    lede: 'Un tensor para cable de 10–12 mm, despiezado pieza a pieza.',
    text: 'El TS-10 es un tensor de cable 10–12 mm sin muelle: una cuña de aluminio dentro de la cazoleta muerde el cable y un espárrago calibrado M-18 lo tensa. La ficha FT0005_Rev.01 da una cazoleta de 172 mm, 57,5 mm de altura y una longitud total opcional de 432 mm con espárrago de 260 mm. En la escena el conjunto está despiezado y la pieza 2, la cazoleta del cable 10–12, queda seleccionada.',
    idea: 'TS-10: cuña y cazoleta de 172 mm sujetan el cable; el espárrago M-18 lo tensa.',
    source: '4 2 TENSOR 1.pdf · ficha FT0005_Rev.01 (TS-10)',
    control: 'Modelo TS-10, Despiece activado y pieza 2 seleccionada en la lista real: la cazoleta queda resaltada y el HUD la identifica como «Cazoleta cable 10–12».',
    focus: [
      { label: 'TS-10', sub: 'cable 10–12 mm · rosca M-18' },
      { label: 'Cazoleta 172 mm', sub: 'chapa decapada de 4 mm DD11' },
      { label: 'Total 432 mm', sub: 'con espárrago de 260 mm (opcional)' },
    ],
    captions: [
      'TS-10: tensor para cable de 10–12 mm.',
      'Despiece abierto y pieza 2 seleccionada: la cazoleta.',
      'Cazoleta de 172 mm y espárrago M-18 para 432 mm totales.',
    ],
    async apply(ctx) {
      setSeg('#tensor-model-seg', 'TS10');
      toggle('#tensor-auto', false);
      toggle('#tensor-explode', true);
      const part = need('#tensor-parts .part[data-part="2"]');
      if (!part.classList.contains('is-on')) {
        if (part.disabled) throw new Error('pieza 2 deshabilitada');
        part.click();
      }
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.tensores, moduleId: 'tensores', duration: 13, settleMs: 1400,
    title: 'TS-8/AFL: el muelle del grupo A',
    lede: 'Flecha de 40 mm: 33,2 kgf, 326 N y un muelle que baja de 125 a 85 mm.',
    text: 'El TS-8/AFL es el tensor para cable de 8–9 mm con muelle y rosca M-14. En el grupo A el muelle mide 125 mm libres, tiene una constante aproximada de 0,83 kg/mm y admite 64 mm de flecha máxima; comprimido 40 mm, ejerce 33,2 kgf (326 N) y su longitud baja a 85,0 mm. La ficha FT0009_Rev.01 recoge las cotas del tensor: cazoleta de 155 mm, altura 46,8 mm y 485 mm totales con espárrago opcional.',
    idea: 'En el grupo A, 40 mm de compresión dan 33,2 kgf y dejan el muelle en 85,0 mm.',
    source: '4 4 TENSOR 3.pdf · ficha FT0009_Rev.01 (TS-8/AFL) · tabla del muelle, grupo A',
    control: 'Cambio al modelo TS-8/AFL y flecha del muelle del grupo A llevada a 40 mm: la lectura da 33,2 kgf, 85,0 mm y 63 % de la flecha máxima.',
    focus: [
      { label: 'TS-8/AFL', sub: 'cable 8–9 mm · M-14 · con muelle' },
      { label: 'Grupo A · flecha 40 mm', sub: 'de 64 mm máximos' },
      { label: '33,2 kgf · 326 N', sub: 'longitud 85,0 mm desde 125 mm libres' },
    ],
    captions: [
      'TS-8/AFL: tensor 8–9 mm con muelle y rosca M-14.',
      'Grupo A: constante 0,83 kg/mm y 64 mm de flecha máxima.',
      'A 40 mm de compresión: 33,2 kgf y 85,0 mm de longitud.',
    ],
    async apply(ctx) {
      setSeg('#tensor-model-seg', 'TS8');
      setSeg('#tensor-spring-ctrl', 'A');
      setSlider('#tensor-spring-ctrl input[type="range"]', 40);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },

  /* ---------------- 04 · Carga y seguridad ---------------- */
  {
    chapter: CH.seguridad, moduleId: 'pesacargas', duration: 14, settleMs: 1300,
    title: 'VK-3: 455 kg con HOLD',
    lede: 'La cabina se mueve, pero el display de cabina queda congelado en 455 kg.',
    text: 'El VK-3 vigila tres umbrales: AL-A auxiliar en 315 kg, AL-C completo en 630 kg y AL-S sobrecarga en 693 kg. Con 455 kg la lectura cae en zona Normal y enciende AL-A; al activar HOLD y dar marcha, la cabina se mueve mientras el display queda congelado en 455 kg. El manual del VK-3, revisión de abril de 2002, recoge el ajuste de cero, el ajuste con peso conocido y la compensación de cadena de hasta 50 kg.',
    idea: 'Con 455 kg el VK-3 está en Normal y enciende AL-A; HOLD congela el display aunque la cabina se mueva.',
    source: '5 1 MNUAL PESACARGAS.pdf · Manual VK-3 (Micelect, rev. abril 2002) · umbrales AL-A 315 kg, AL-C 630 kg y AL-S 693 kg',
    control: 'Carga a 455 kg, HOLD activado y Marcha encendida: el display de cabina queda fijo en 455 kg, con AL-A encendida y la cabina en movimiento.',
    focus: [
      { label: 'Lectura 455 kg', sub: 'zona Normal · AL-A encendida' },
      { label: 'HOLD', sub: 'congela el display de cabina' },
      { label: 'Marcha', sub: 'la cabina se mueve con la lectura fija' },
    ],
    captions: [
      '455 kg: zona Normal, con AL-A encendida.',
      'HOLD congela la lectura en 455 kg.',
      'La marcha mueve la cabina mientras el display sigue fijo.',
    ],
    async apply(ctx) {
      toggle('#load-hold', false);
      toggle('#load-marcha', false);
      setSlider('#load-slider', 455);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
      toggle('#load-hold', true);
      toggle('#load-marcha', true);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.seguridad, moduleId: 'pesacargas', duration: 13, settleMs: 1200,
    title: '720 kg: zona de sobrecarga',
    lede: 'Por encima de 693 kg el VK-3 pasa a Sobrecarga y enciende las tres alarmas.',
    text: 'Con 720 kg la lectura supera el umbral de sobrecarga AL-S de 693 kg y el VK-3 pasa a la zona Sobrecarga. Por encima de 630 kg ya está activo AL-C (completo), mientras AL-A sigue encendido desde 315 kg. Sin HOLD ni marcha, el display refleja directamente la carga seleccionada: 720 kg y un 114 % de la carga nominal de 630 kg.',
    idea: 'Con 720 kg el VK-3 está en Sobrecarga: AL-A, AL-C y AL-S encendidas.',
    source: '5 1 MNUAL PESACARGAS.pdf · Manual VK-3 (Micelect, rev. abril 2002) · umbrales AL-A 315 kg, AL-C 630 kg y AL-S 693 kg',
    control: 'Carga a 720 kg con HOLD y marcha desactivados: display 720 kg, zona Sobrecarga y LEDs AL-A, AL-C y AL-S encendidos.',
    focus: [
      { label: '720 kg', sub: 'zona Sobrecarga · umbral AL-S 693 kg' },
      { label: 'AL-C 630 kg', sub: 'completo · LED encendido' },
      { label: 'AL-A 315 kg', sub: 'auxiliar · LED encendido' },
      { label: 'Sin HOLD', sub: 'el display sigue la carga seleccionada' },
    ],
    captions: [
      '720 kg supera los 693 kg de AL-S.',
      'La zona pasa a Sobrecarga.',
      'AL-A, AL-C y AL-S quedan encendidas.',
    ],
    async apply(ctx) {
      toggle('#load-hold', false);
      toggle('#load-marcha', false);
      setSlider('#load-slider', 720);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.seguridad, moduleId: 'parada', duration: 13, settleMs: 1100,
    title: 'Cables que patinan: parada por T1',
    lede: 'La polea gira, el limitador no, y el imán deja de pasar por el detector.',
    text: 'Si los cables patinan, la polea de tracción gira pero el limitador de velocidad no: el imán deja de pasar por delante del detector. El TEMP2000 cuenta entonces el retardo T1 sin imán; con T1 ajustado a 1,5 s agota su tiempo, abre RL1 y muestra «Parada por T1 · los cables patinan». Al abrir RL1 se corta la serie de seguridades y la marcha queda detenida.',
    idea: 'Si el imán no pasa, T1 vence a los 1,5 s y RL1 abre la serie de seguridades.',
    source: '7 ANTIPATINAJE MEGOM · plano TEMP2000.C01 Rev. 1.0 · Electromegom (T1: retardo sin imán)',
    control: 'Escenario «Patinan cables» con T1 = 1,5 s: la simulación cuenta el retardo y abre RL1 hasta mostrar «Parada por T1».',
    focus: [
      { label: 'T1 = 1,5 s', sub: 'retardo sin imán' },
      { label: 'Cables patinan', sub: 'la polea gira, el limitador no' },
      { label: 'RL1 abierto', sub: 'Parada por T1' },
    ],
    captions: [
      'Los cables patinan: la polea gira y el limitador no.',
      'Sin imán, el TEMP2000 cuenta el retardo T1.',
      'A los 1,5 s abre RL1: parada por T1.',
    ],
    async apply(ctx) {
      setSlider('#stop-t1-slider', 1.5);
      chooseStopScenario('slip');
      const ok = await waitFor(() => {
        const hud = $('#stop-hud')?.textContent || '';
        const st = $('#stop-state')?.textContent || '';
        return hud.includes('RL1 ABIERTO') && st.includes('Parada por T1');
      }, ctx, 7000);
      if (!ctx.isCurrent()) return;
      if (!ok) throw new Error('el escenario «Patinan cables» no abrió RL1 por T1');
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.seguridad, moduleId: 'parada', duration: 14, settleMs: 1100,
    title: 'Detector bloqueado en imán: parada por T2',
    lede: 'El imán se queda delante del detector y el TEMP2000 lo interpreta como que no arranca.',
    text: 'Si el imán se queda parado delante del detector, el limitador puede girar pero el sensor no ve pasar el pulso. El TEMP2000 vigila el retardo T2 con imán presente: con T2 ajustado a 1,0 s vence el tiempo, abre RL1 y muestra «Parada por T2 · detector bloqueado en imán». El escenario reproduce esa parada indebida provocada por el detector hasta dejar la marcha cortada.',
    idea: 'Con el imán bloqueado delante, T2 vence a 1,0 s y abre RL1 aunque el limitador gire.',
    source: '7 ANTIPATINAJE MEGOM · plano TEMP2000.C01 Rev. 1.0 · Electromegom (T2: retardo con imán presente)',
    control: 'Escenario «Detector bloqueado en imán» con T2 = 1,0 s: el retardo vence y el HUD queda en RL1 ABIERTO con «Parada por T2».',
    focus: [
      { label: 'T2 = 1,0 s', sub: 'retardo con imán presente' },
      { label: 'Detector bloqueado', sub: 'el imán se queda parado delante' },
      { label: 'RL1 abierto', sub: 'Parada por T2' },
    ],
    captions: [
      'El imán se queda parado delante del detector.',
      'El TEMP2000 cuenta el retardo T2 con imán presente.',
      'A 1,0 s abre RL1: parada por T2.',
    ],
    async apply(ctx) {
      setSlider('#stop-t2-slider', 1.0);
      chooseStopScenario('stuck');
      const ok = await waitFor(() => {
        const hud = $('#stop-hud')?.textContent || '';
        const st = $('#stop-state')?.textContent || '';
        return hud.includes('RL1 ABIERTO') && st.includes('Parada por T2') && st.includes('detector bloqueado en imán');
      }, ctx, 7000);
      if (!ctx.isCurrent()) return;
      if (!ok) throw new Error('el escenario «Detector bloqueado en imán» no abrió RL1 por T2');
      await nextFrames(1);
      if (!ctx.isCurrent()) return;
    },
  },

  /* ---------------- 05 · Catálogo y taller ---------------- */
  {
    chapter: CH.catalogo, moduleId: 'accesorios', duration: 13, settleMs: 1300,
    title: 'Caja de foso IP54: paro y alarma',
    lede: 'Una caja para el foso con seta de paro EN 81 y botón de alarma, de 5 a 82 m de cable.',
    text: 'La caja de control para el foso IP54 reúne el paro de emergencia conforme a EN 81 (1NC) y un botón de alarma, con variantes 1NO o 1NC según la referencia. El catálogo W+W añade variantes con botón de luz del hueco (1NO), enchufes DE, F+B, UK, CH o AU y cable de alimentación de 5 a 82 m, con secciones de 1,0, 1,5 y 2,5 mm². Las referencias 018420–018427 corresponden a la alarma 1NC y 018400–018407 a la alarma 1NO, en las páginas 128–139.',
    idea: 'La caja de foso IP54 lleva paro EN 81 (1NC) y alarma; el catálogo cubre de 5 a 82 m de cable.',
    source: '6 CATALOGO DE ACCESORIOS.pdf · pp. 128–139 (caja de control para el foso IP54)',
    control: 'Pulsada «Caja de foso» en la lista real del catálogo: se reconstruye el modelo, se abre su ficha y se resalta la entrada.',
    focus: [
      { label: 'IP54', sub: 'grado de protección' },
      { label: 'Paro EN 81 · 1NC', sub: 'corta el circuito de seguridad' },
      { label: 'Alarma 1NO o 1NC', sub: 'según referencia' },
      { label: 'Cable de 5 a 82 m', sub: 'secciones de 1,0 · 1,5 y 2,5 mm²' },
    ],
    captions: [
      'Caja de control para el foso, IP54.',
      'Paro conforme a EN 81 (1NC) y botón de alarma.',
      'Referencias 018420–018427 y 018400–018407.',
    ],
    async apply(ctx) {
      clickNeed('#acc-list button.part[data-id="pitbox"]');
      toggle('#acc-auto', false);
      toggle('#acc-pause', false);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.catalogo, moduleId: 'especiales', duration: 14, settleMs: 1400,
    title: 'TYCLIFT 6MC: una sola fila',
    lede: '6×19S-IWRC con alma 6×7-WSC y 1770 N/mm² en la tabla de ascensor.',
    text: 'TYCLIFT 6MC es un cable de ascensor 6×19S-IWRC con alma 6×7-WSC y 1770 N/mm², conforme a UNE-EN 12385-5. La tabla de 2 CABLES (página 29) trae una única fila: referencia Y1TYL60SGD06, Ø 6 mm, sección metálica de 16,2 mm², rotura mínima de 22,7 kN y peso de 14,4 kg/100 m. El módulo anota que coincide con la ficha TYCLIFT 6MC del catálogo ascensorista 2021 (página 5).',
    idea: 'TYCLIFT 6MC: 6×19S-IWRC, 1770 N/mm² y una fila de Ø 6 mm que resiste 22,7 kN.',
    source: '2 CABLES · p. 29 (TYCLIFT 6MC) · catálogo ascensorista 2021 · p. 5',
    control: 'Pestaña Ascensor y primera familia del desplegable: la ficha muestra TYCLIFT 6MC con su única fila Y1TYL60SGD06 y la nota de coincidencia con el catálogo 2021.',
    focus: [
      { label: 'TYCLIFT 6MC', sub: '6×19S-IWRC · alma 6×7-WSC' },
      { label: '1770 N/mm²', sub: 'UNE-EN 12385-5' },
      { label: 'Y1TYL60SGD06', sub: 'Ø 6 mm · 16,2 mm² · 22,7 kN · 14,4 kg/100 m' },
    ],
    captions: [
      'Pestaña Ascensor: TYCLIFT 6MC.',
      '6×19S-IWRC con alma 6×7-WSC y 1770 N/mm².',
      'Y1TYL60SGD06: Ø 6 mm, 22,7 kN de rotura mínima.',
    ],
    async apply(ctx) {
      setSeg('#esp-tabs', 'ascensor');
      setSelect('#esp-family', '0');
      toggle('#esp-auto', false);
      toggle('#esp-pause', false);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
  {
    chapter: CH.catalogo, moduleId: 'micelect', duration: 13, settleMs: 1400,
    title: 'ILC3: tres alarmas y RS-485',
    lede: 'El sensor multi-cable Micelect con display de 4 dígitos y alimentación universal.',
    text: 'El ILC3 es un sensor inteligente para cables con display de 4 dígitos, memoria EEPROM y hasta tres alarmas: presencia, completo y sobrecarga. Añade salida RS-485, salida analógica opcional y alimentación universal de 24–230 Vdc-ac. Ocupa las páginas 12–13 del catálogo de pesacargas, dentro del grupo de 11 sensores Micelect.',
    idea: 'ILC3: tres alarmas, display de 4 dígitos, RS-485 y 24–230 Vdc-ac en un sensor multi-cable.',
    source: '5 PESACARGAS DE CABLES.pdf · pp. 12–13 (ILC3)',
    control: 'Grupo Sensores y opción ILC3 seleccionada en el desplegable real: la ficha y el modelo cambian al sensor multi-cable de tres alarmas.',
    focus: [
      { label: 'ILC3', sub: 'sensor multi-cable · 3 alarmas' },
      { label: 'Display 4 dígitos', sub: 'memoria EEPROM' },
      { label: 'RS-485', sub: 'salida analógica opcional' },
      { label: '24–230 Vdc-ac', sub: 'alimentación universal' },
    ],
    captions: [
      'Sensores Micelect: ficha ILC3.',
      'Tres alarmas: presencia, completo y sobrecarga.',
      'Display de 4 dígitos, RS-485 y 24–230 Vdc-ac.',
    ],
    async apply(ctx) {
      setSeg('#mi-tabs', 'sensores');
      setSelect('#mi-item', '2');
      toggle('#mi-auto', false);
      toggle('#mi-pause', false);
      await nextFrames(2);
      if (!ctx.isCurrent()) return;
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Tema, CSS embebido y resumen                                       */
/* ------------------------------------------------------------------ */

const THEME = {
  accent: '#f5b301',
  accent2: '#39c6d6',
  onAccent: '#1a1400',
  sheetBg: '#0b121b',
  sheetFg: '#e6edf5',
  sheetMut: '#93a4b8',
  sheetLine: 'rgba(230,237,245,.14)',
  sheetSoft: 'rgba(255,255,255,.05)',
  footBg: '#0d141d',
  font: "'Segoe UI', 'Bahnschrift', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
  mono: "'Cascadia Mono', Consolas, 'SFMono-Regular', ui-monospace, Menlo, monospace",
};

const CSS = `
.c2-host .stage-wrap{position:absolute;inset:0;width:100%;height:100%!important;min-height:0;max-height:none;border-radius:0;background:radial-gradient(ellipse at 50% 38%,rgba(57,198,214,.07),transparent 62%),radial-gradient(ellipse at 50% 110%,rgba(245,179,1,.06),transparent 55%),#080d14}
.c2-host .stage-wrap canvas{width:100%;height:100%}
.c2-host .stage-top,.c2-host .stage-bottom,.c2-host .hint,.c2-host .hud{display:none!important}
.c2-host .tags{z-index:4}
`;

const SUMMARY = {
  title: 'Lo esencial del Cine Cables 3D',
  lede: 'Quince tomas en cinco capítulos: del cable por dentro al catálogo Micelect. Repite el recorrido, salta a un capítulo o pasa a explorar las escenas reales con sus controles.',
  ideas: [
    { chapter: 'El cable', start: 0, text: 'Alambre, cordón y cable: 6×19S con alma IWRC suma 163 alambres; 8×19S en Lang llega a 201 y el 1×19 es solo el cordón.' },
    { chapter: 'Torsión y amarre', start: 3, text: 'La torsión Z por arriba pide mano izquierda, palma abajo y avance I → D; un tambor mal calibrado se delata en rojo. En la gaza de Ø 16 mm, tres perrillos a 129 N·m.' },
    { chapter: 'Tensores y muelle', start: 6, text: 'El TS-10 sujeta cable de 10–12 mm con cazoleta de 172 mm y espárrago M-18; el TS-8/AFL con muelle del grupo A da 33,2 kgf a 40 mm de flecha.' },
    { chapter: 'Carga y seguridad', start: 8, text: 'El VK-3 congela la lectura con HOLD a 455 kg y pasa a Sobrecarga con 720 kg; el TEMP2000 para por T1 si los cables patinan y por T2 si el detector queda bloqueado.' },
    { chapter: 'Catálogo y taller', start: 12, text: 'La caja de foso IP54, el cable TYCLIFT 6MC y el sensor ILC3 muestran cómo elegir piezas con la ficha y la tabla delante.' },
  ],
  source: 'Textos, cifras y fuentes proceden de los datos y documentos citados en cada toma (2 CABLES, 1 SOLO CABLES, NTP 155, catálogo W+W, tensor y VK-3, plano TEMP2000 y catálogo Micelect). Las escenas 3D son reconstrucciones didácticas de Cables 3D.',
};

export function createCineP7({ app } = {}) {
  return createCine({
    project: 'CABLES 3D',
    brand: 'Cables 3D',
    label: 'Cine',
    shots: SHOTS,
    adapter: createP7Adapter(app),
    theme: THEME,
    summary: SUMMARY,
    css: CSS,
  });
}
