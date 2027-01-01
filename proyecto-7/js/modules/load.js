// Módulo 05 · Pesacargas VK-3: cabina, contrapeso, umbrales de alarma y HOLD.
import { createStage, THREE, TAU, clamp, damp, disposeObject } from '../engine.js';
import { viewHead, buildTable, buildSlider, icon, esc, num, h } from '../ui.js';
import { VK3, SENSORS } from '../data.js';
import { mountVk3Manual } from './vk3manual.js';

const FLOOR_Y = -2.75;
const CABIN = { w: 2.1, d: 1.6, h: 2.2, baseY: -2.45 };
const TRAVEL = 0.95;
const SHEAVE = { x: 0.56, y: 3.05, r: 0.63, rg: 0.56, t: 0.74 };
const CW = { x: 1.12, h: 1.75, baseY: -1.1, w: 0.36, d: 0.42 };
const PERSON_KG = 75;
const BAR_MAX = 800;

export function mount(root) {
  const m = VK3.alarms;
  const alarmRows = [
    ['AL-A', 'Auxiliar', `${m.aux} kg`, 'Relé sin función fija: lámpara, zumbador, carga mínima…'],
    ['AL-C', 'Completo', `${m.full} kg`, 'Conmuta el relé cuando la carga alcanza la carga completa.'],
    ['AL-S', 'Sobrecarga', `${m.overload} kg`, 'Conmuta el relé cuando la carga supera el umbral de sobrepeso (110 % de la nominal).'],
  ];

  root.innerHTML = `
    ${viewHead({
      num: '05',
      kicker: 'Seguridad',
      tone: 'teal',
      title: 'Pesacargas VK-3: <em>cuánto pesa la cabina</em>',
      lead: 'Un pesacargas evita que el ascensor arranque pasado de peso y avisa al cuadro de maniobra. Mueve la carga, pon el ascensor en marcha y comprueba qué hace HOLD con la medición, el display de cabina y los relés.',
      source: '5 1 MNUAL PESACARGAS · Manual VK-3 · 5 PESACARGAS DE CABLES · catálogo Micelect',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="load-wrap">
          <canvas id="load-canvas" aria-label="Simulación 3D de una cabina de ascensor con pesacargas VK-3"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="load-hud"></span>
          </div>
          <div class="stage-bottom" id="load-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Cabina y carga</div><span class="pill pill--amber">VK-3 · 630 kg</span></div>
          <div class="panel-body">
            <div id="load-ctrl"></div>
            <div class="seg-display" id="load-display" aria-live="off">
              <span class="digits" id="load-digits">0</span><small>kg</small>
            </div>
            <div class="led-row" id="load-leds">
              <span class="led led--amber" id="led-alc"><i></i>AL-C</span>
              <span class="led" id="led-als"><i></i>AL-S</span>
              <span class="led led--amber" id="led-ala"><i></i>AL-A</span>
              <span class="led led--amber" id="led-hold"><i></i>HOLD</span>
              <span class="led led--green" id="led-marcha"><i></i>MARCHA</span>
            </div>
            <div>
              <div class="field-label" style="margin-bottom:8px"><span>Zona de carga</span><span class="pill" id="load-state-pill">—</span></div>
              <div class="threshold-bar" id="load-bar">
                <i id="load-bar-fill"></i>
                <b style="left:${((m.aux / BAR_MAX) * 100).toFixed(2)}%" title="AL-A ${m.aux} kg"></b>
                <b style="left:${((m.full / BAR_MAX) * 100).toFixed(2)}%" title="AL-C ${m.full} kg"></b>
                <b style="left:${((m.overload / BAR_MAX) * 100).toFixed(2)}%" title="AL-S ${m.overload} kg"></b>
              </div>
              <div class="threshold-legend">
                <span style="left:${((m.aux / BAR_MAX) * 100).toFixed(2)}%">${m.aux}</span>
                <span style="left:${((m.full / BAR_MAX) * 100).toFixed(2)}%">${m.full}</span>
                <span style="left:${((m.overload / BAR_MAX) * 100).toFixed(2)}%">${m.overload}</span>
              </div>
            </div>
            <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))">
              <div class="stat stat--amber"><div class="stat-k">Peso leído</div><div class="stat-v" id="load-kg">0<small>kg</small></div><div class="stat-s">display de cabina</div></div>
              <div class="stat stat--teal"><div class="stat-k">Carga nominal</div><div class="stat-v" id="load-pct">0<small>%</small></div><div class="stat-s">de ${m.full} kg</div></div>
            </div>
            <p class="note">El display de cabina y el relé de cada alarma se actualizan con la lectura efectiva. Con <b>HOLD</b> activo, la lectura queda congelada y el display parpadea.</p>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Menú del VK-3</div><span class="pill pill--teal">9 opciones</span></div>
          <div class="panel-body">
            <div id="load-menu"></div>
            <p class="note">Acceso mediante la clave <b>CLAV</b>. Las alarmas se programan con el teclado; la calibración normal se hace con la cabina vacía (<b>CErO</b>) y después con un peso conocido (<b>PESO</b>).</p>
          </div>
        </section>
      </aside>
    </div>

    <div class="two-col" style="margin-top:20px">
      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Lógica de alarmas del VK-3</div><span class="pill pill--amber">AL-A · AL-C · AL-S</span></div>
          <div class="panel-body">
            <div id="load-alarms"></div>
            <div class="callout callout--teal" style="margin-top:14px"><strong>Un relé, una orden.</strong> El relé de <b>completo</b> (AL-C) suele avisar al cuadro de maniobra de que la cabina va llena; el de <b>sobrecarga</b> (AL-S) impide el cierre de puertas y la marcha. El <b>auxiliar</b> (AL-A) no tiene función fija: lámpara, zumbador, carga mínima…</div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>HOLD: medir con el ascensor quieto</div><span class="pill pill--red">Importante</span></div>
          <div class="panel-body">
            <div class="callout"><strong>Con el ascensor en marcha, la medida del peso no es buena.</strong> Por eso el VK-3 tiene la entrada HOLD: al activarla, la medición del peso queda bloqueada, el display de cabina parpadea y los relés, junto con el display de cabina, conservan su estado hasta que se desactiva HOLD, lo que debe ocurrir después de detenerse el ascensor.</div>
            <div class="callout callout--red"><strong>En esta simulación:</strong> si pulsas Marcha sin HOLD verás cómo la lectura oscila y puede disparar falsas alarmas. Activa HOLD antes de mover la cabina, detén la marcha y vuelve a desactivar HOLD.</div>
            <div class="kv" style="margin-top:4px">
              <dt>Modo de bajo consumo</dt><dd>reduce el consumo del equipo cuando está parado</dd>
              <dt>Compensación de cadena</dt><dd>CAdE · hasta 50 kg</dd>
              <dt>Calibración con peso</dt><dd>PESO · recomendado ≥ 50 % de la carga completa</dd>
            </div>
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Pesaje en cables · sensores Micelect</div><span class="pill pill--teal">Catálogo</span></div>
        <div class="panel-body">
          <div id="load-sensors"></div>
          <p class="note" style="margin-top:10px">El VK-3 es la unidad de control; el sensor que mide la tensión de los cables pertenece a la familia ILC / LMC / WR / HPS. Fuente: ${esc(SENSORS.source)}.</p>
        </div>
      </section>
    </div>

    <div id="load-vk3-manual"></div>`;

  /* ------------------------------------------------------------------ */
  /*  Paneles de datos                                                    */
  /* ------------------------------------------------------------------ */

  root.querySelector('#load-menu').appendChild(
    buildTable({ cols: ['Menú', 'Función'], rows: VK3.menu, source: VK3.source }, { maxHeight: true })
  );
  root.querySelector('#load-alarms').appendChild(
    buildTable({ cols: ['Alarma', 'Nombre', 'Umbral', 'Qué hace'], rows: alarmRows, source: VK3.source })
  );
  root.querySelector('#load-sensors').appendChild(buildTable(SENSORS, { source: SENSORS.source, maxHeight: true }));
  const cleanupManual = mountVk3Manual(root.querySelector('#load-vk3-manual'));

  /* ------------------------------------------------------------------ */
  /*  Estado                                                              */
  /* ------------------------------------------------------------------ */

  const state = {
    mass: 0,
    moving: false,
    hold: false,
    frozen: 0,
    frozenLeds: { alc: false, als: false, ala: false },
    live: 0,
    lift: 0,
    phase: 0,
    autoRotate: false,
  };

  const ledsFor = (v) => ({
    alc: v >= m.full,
    als: v >= m.overload,
    ala: v >= m.aux,
  });

  /* ------------------------------------------------------------------ */
  /*  Escena                                                              */
  /* ------------------------------------------------------------------ */

  const canvas = root.querySelector('#load-canvas');
  const hud = root.querySelector('#load-hud');
  const actionsEl = root.querySelector('#load-actions');
  const displayEl = root.querySelector('#load-display');
  const digitsEl = root.querySelector('#load-digits');
  const kgEl = root.querySelector('#load-kg');
  const pctEl = root.querySelector('#load-pct');
  const barFill = root.querySelector('#load-bar-fill');
  const statePill = root.querySelector('#load-state-pill');
  const ledEls = {
    alc: root.querySelector('#led-alc'),
    als: root.querySelector('#led-als'),
    ala: root.querySelector('#led-ala'),
    hold: root.querySelector('#led-hold'),
    marcha: root.querySelector('#led-marcha'),
  };

  const stage = createStage(canvas, {
    fov: 34,
    position: [5.2, 1.6, 8.4],
    target: [0.5, 0.35, 0],
    floor: true,
    floorY: FLOOR_Y,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.12,
    minRadius: 4,
    maxRadius: 40,
    exposure: 1.07,
  });

  const matSteel = new THREE.MeshStandardMaterial({ color: 0x2a3949, roughness: 0.55, metalness: 0.7 });
  const matSteelDark = new THREE.MeshStandardMaterial({ color: 0x151f2b, roughness: 0.6, metalness: 0.65 });
  const matBright = new THREE.MeshStandardMaterial({ color: 0xb9c4d1, roughness: 0.28, metalness: 0.92 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0x8cc4dd, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide,
  });
  const matAmber = new THREE.MeshStandardMaterial({ color: 0xf5b301, roughness: 0.4, metalness: 0.45, emissive: 0x3a2a00, emissiveIntensity: 0.5 });
  const matRope = new THREE.MeshStandardMaterial({ color: 0x9aa6b4, roughness: 0.35, metalness: 0.9 });

  function box(w, h2, d, mat, x = 0, y = 0, z = 0, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    return mesh;
  }

  /* ---------- estructura del hueco ---------- */
  const world = new THREE.Group();
  stage.add(world);

  const railL = box(0.1, 5.2, 0.16, matSteelDark, -1.32, 0.35, -0.95);
  const railR = box(0.1, 5.2, 0.16, matSteelDark, 1.98, 0.35, -0.95);
  const topBeam = box(4.35, 0.18, 0.34, matSteel, 0.35, 3.95, -0.95);
  const machinePlate = box(1.45, 1.35, 0.1, matSteelDark, SHEAVE.x, 3.05, -0.62);
  world.add(railL, railR, topBeam, machinePlate);
  // zócalo de máquina
  world.add(box(1.5, 0.16, 0.9, matSteel, SHEAVE.x, 3.12, -1.25));

  /* ---------- polea de tracción ---------- */
  const sheave = new THREE.Group();
  sheave.position.set(SHEAVE.x, SHEAVE.y, 0);
  {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(SHEAVE.r, SHEAVE.r, SHEAVE.t, 48, 1), matSteel);
    wheel.rotation.x = Math.PI / 2;
    wheel.castShadow = true;
    sheave.add(wheel);
    for (let i = 0; i < 5; i++) {
      const spoke = box(0.1, SHEAVE.r * 1.55, SHEAVE.t * 0.72, matSteelDark);
      spoke.rotation.z = (i / 5) * Math.PI;
      sheave.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, SHEAVE.t + 0.14, 24), matBright);
    hub.rotation.x = Math.PI / 2;
    hub.castShadow = true;
    sheave.add(hub);
    for (const z of [-0.3, -0.1, 0.1, 0.3]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(SHEAVE.rg + 0.012, 0.028, 8, 48), matSteelDark);
      ring.position.z = z;
      sheave.add(ring);
    }
    const mark = box(0.12, 0.3, 0.05, matAmber, 0, SHEAVE.rg * 0.55, SHEAVE.t / 2 + 0.02, false);
    sheave.add(mark);
  }
  world.add(sheave);

  /* ---------- cables ---------- */
  const ROPE_Z = [-0.3, -0.1, 0.1, 0.3];
  const ropeGeo = new THREE.CylinderGeometry(0.027, 0.027, 1, 8);
  ropeGeo.translate(0, -0.5, 0);
  const ropeCabin = [];
  const ropeCw = [];
  for (const z of ROPE_Z) {
    // lado cabina: tangente izquierda de la polea (x = 0)
    const rc = new THREE.Mesh(ropeGeo, matRope);
    rc.position.set(0, SHEAVE.y, z);
    rc.castShadow = true;
    world.add(rc);
    ropeCabin.push(rc);
    // lado contrapeso: tangente derecha (x = 1.12)
    const rw = new THREE.Mesh(ropeGeo, matRope);
    rw.position.set(CW.x, SHEAVE.y, z);
    world.add(rw);
    ropeCw.push(rw);
    // arco superior sobre la polea
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI - (Math.PI * i) / 20;
      pts.push(new THREE.Vector3(SHEAVE.x + Math.cos(a) * SHEAVE.rg, SHEAVE.y + Math.sin(a) * SHEAVE.rg, z));
    }
    const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.027, 6, false), matRope);
    arc.castShadow = true;
    world.add(arc);
  }

  /* ---------- cabina ---------- */
  const cabin = new THREE.Group();
  cabin.position.set(0, CABIN.baseY, 0);
  world.add(cabin);
  {
    const w = CABIN.w, d = CABIN.d, hh = CABIN.h;
    // suelo y techo
    cabin.add(box(w, 0.08, d, matSteel, 0, 0.04, 0));
    const edge = box(w, 0.025, 0.03, matAmber, 0, 0.085, d / 2 + 0.01, false);
    cabin.add(edge);
    cabin.add(box(w, 0.08, d, matSteel, 0, hh - 0.04, 0));
    // refuerzo del techo
    cabin.add(box(0.5, 0.07, 0.9, matSteelDark, 0, hh + 0.035, 0));
    // postes
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cabin.add(box(0.075, hh - 0.1, 0.075, matSteel, sx * (w / 2 - 0.0375), hh / 2, sz * (d / 2 - 0.0375)));
    }
    // paneles de vidrio: trasera, laterales y frente
    cabin.add(box(w - 0.08, hh - 0.16, 0.02, matGlass, 0, hh / 2, -d / 2 + 0.02, false));
    cabin.add(box(0.02, hh - 0.16, d - 0.08, matGlass, -w / 2 + 0.02, hh / 2, 0, false));
    cabin.add(box(0.02, hh - 0.16, d - 0.08, matGlass, w / 2 - 0.02, hh / 2, 0, false));
    // frente: dos hojas con junta central
    const leafW = (w - 0.12) / 2;
    cabin.add(box(leafW - 0.012, hh - 0.16, 0.02, matGlass, -leafW / 2 - 0.01, hh / 2, d / 2 - 0.02, false));
    cabin.add(box(leafW - 0.012, hh - 0.16, 0.02, matGlass, leafW / 2 + 0.01, hh / 2, d / 2 - 0.02, false));
    // riel superior de puertas
    cabin.add(box(w - 0.05, 0.05, 0.07, matSteelDark, 0, hh - 0.13, d / 2 - 0.03));
    // barandilla interior
    cabin.add(box(w - 0.28, 0.035, 0.035, matBright, 0, 0.95, -d / 2 + 0.12, false));
  }

  /* ---------- pasajeros y caja de carga ---------- */
  const persons = [];
  const crate = new THREE.Group();
  {
    const cols = 3;
    const xs = [-0.58, 0, 0.58];
    const zs = [-0.5, -0.15, 0.2, 0.55];
    const palette = [0xd9a441, 0x3f8f9c, 0xb85c5c, 0x7d8fae, 0x8f9e6b, 0xc98b5a];
    const mats = palette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0.05 }));
    const headMat = new THREE.MeshStandardMaterial({ color: 0xd9c2a6, roughness: 0.8, metalness: 0.02 });
    const bodyGeo = new THREE.CapsuleGeometry(0.108, 0.44, 4, 10);
    const headGeo = new THREE.SphereGeometry(0.092, 14, 10);
    const slots = [];
    for (const z of zs) for (const x of xs) slots.push([x, z]);
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group();
      const mat = mats[i % mats.length];
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.4;
      body.scale.y = 1.12;
      body.castShadow = true;
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = 0.9;
      head.castShadow = true;
      g.add(body, head);
      g.position.set(slots[i][0], 0.08, slots[i][1]);
      g.visible = false;
      cabin.add(g);
      persons.push(g);
    }
    // caja de carga fraccionada
    const crateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.34, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xb0793c, roughness: 0.78, metalness: 0.08 })
    );
    crateMesh.position.y = 0.17;
    crateMesh.castShadow = true;
    crate.add(crateMesh);
    crate.position.set(slots[10][0], 0.08, slots[10][1]);
    crate.visible = false;
    cabin.add(crate);
  }

  /* ---------- contrapeso ---------- */
  const counterweight = new THREE.Group();
  counterweight.position.set(CW.x, CW.baseY, 0);
  world.add(counterweight);
  {
    const nSlabs = 6;
    const slabH = (CW.h - 0.1) / nSlabs;
    for (let i = 0; i < nSlabs; i++) {
      counterweight.add(box(CW.w, slabH - 0.025, CW.d, matSteelDark, 0, 0.05 + slabH * (i + 0.5), 0));
    }
    counterweight.add(box(CW.w + 0.06, 0.05, CW.d + 0.04, matAmber, 0, CW.h - 0.02, 0));
    counterweight.add(box(CW.w + 0.06, 0.04, CW.d + 0.04, matSteel, 0, 0.03, 0));
    // horquilla superior
    counterweight.add(box(0.07, 0.16, 0.07, matBright, 0, CW.h + 0.08, 0));
  }

  /* ---------- cuadro VK-3 con display dibujado ---------- */
  const panelCanvas = document.createElement('canvas');
  panelCanvas.width = 440;
  panelCanvas.height = 520;
  const pctx = panelCanvas.getContext('2d');
  const panelTex = new THREE.CanvasTexture(panelCanvas);
  panelTex.colorSpace = THREE.SRGBColorSpace;
  const panelBox = new THREE.Group();
  panelBox.position.set(2.62, 1.55, -0.2);
  {
    const body = box(1.08, 1.28, 0.24, matSteel, 0, 0, 0);
    panelBox.add(body);
    const bezel = box(1.14, 0.05, 0.3, matSteelDark, 0, 0.64, 0);
    panelBox.add(bezel);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 1.11),
      new THREE.MeshBasicMaterial({ map: panelTex, toneMapped: false })
    );
    face.position.z = 0.125;
    panelBox.add(face);
    // soporte al bastidor
    panelBox.add(box(0.1, 0.1, 0.95, matSteel, 0, 0.3, -0.55));
  }
  world.add(panelBox);

  function drawPanel(val, leds, blinkOff) {
    const c = pctx;
    const W = panelCanvas.width;
    const H = panelCanvas.height;
    c.clearRect(0, 0, W, H);
    // fondo
    c.fillStyle = '#0c1520';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2c4057';
    c.lineWidth = 10;
    c.strokeRect(8, 8, W - 16, H - 16);
    // cabecera
    c.fillStyle = '#f5b301';
    c.font = 'bold 44px Consolas, "Courier New", monospace';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText('VK-3', 34, 56);
    c.fillStyle = '#7d8fa6';
    c.font = 'bold 22px Consolas, "Courier New", monospace';
    c.textAlign = 'right';
    c.fillText('PESACARGAS', W - 34, 58);
    // display
    const dx = 34, dy = 92, dw = W - 68, dh = 190;
    c.fillStyle = '#04080d';
    c.fillRect(dx, dy, dw, dh);
    c.strokeStyle = '#1d3045';
    c.lineWidth = 4;
    c.strokeRect(dx, dy, dw, dh);
    const txt = String(Math.max(0, Math.round(val))).padStart(3, ' ').slice(-3);
    c.font = 'bold 168px Consolas, "Courier New", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const midX = dx + dw / 2;
    const midY = dy + dh / 2 + 6;
    const slot = 98;
    // fondo de segmentos apagados, dígito a dígito
    for (let i = 0; i < 3; i++) {
      const x = midX + (i - 1) * slot;
      c.fillStyle = '#2b2108';
      c.fillText('8', x, midY);
      if (!blinkOff && txt[i] !== ' ') {
        c.fillStyle = '#ffb800';
        c.shadowColor = 'rgba(255,184,0,.65)';
        c.shadowBlur = 22;
        c.fillText(txt[i], x, midY);
        c.shadowBlur = 0;
      }
    }
    c.fillStyle = '#7d8fa6';
    c.font = 'bold 30px Consolas, "Courier New", monospace';
    c.textAlign = 'right';
    c.fillText('kg', W - 46, dy + dh - 24);
    // LEDs
    const ledDefs = [
      ['AL-C', leds.alc, '#ffb301'],
      ['AL-S', leds.als, '#ff4d4d'],
      ['AL-A', leds.ala, '#39c6d6'],
    ];
    const y0 = 330;
    ledDefs.forEach(([name, on, color], i) => {
      const x = 64 + i * 128;
      c.beginPath();
      c.arc(x, y0, 20, 0, TAU);
      c.fillStyle = on ? color : '#1b2836';
      c.fill();
      if (on) {
        c.shadowColor = color;
        c.shadowBlur = 24;
        c.fill();
        c.shadowBlur = 0;
      }
      c.strokeStyle = '#31465d';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = on ? '#eef4fb' : '#64758a';
      c.font = 'bold 26px Consolas, "Courier New", monospace';
      c.textAlign = 'center';
      c.fillText(name, x, y0 + 48);
    });
    // estado HOLD / MARCHA
    c.font = 'bold 26px Consolas, "Courier New", monospace';
    c.textAlign = 'left';
    if (state.hold) {
      c.fillStyle = '#f5b301';
      c.fillRect(36, 428, 150, 44);
      c.fillStyle = '#1a1405';
      c.fillText('HOLD', 48, 452);
    } else {
      c.strokeStyle = '#31465d';
      c.lineWidth = 3;
      c.strokeRect(36, 428, 150, 44);
      c.fillStyle = '#64758a';
      c.fillText('HOLD', 48, 452);
    }
    if (state.moving) {
      c.fillStyle = '#4fd18b';
      c.fillRect(W - 190, 428, 154, 44);
      c.fillStyle = '#04210f';
      c.fillText('MARCHA', W - 180, 452);
    } else {
      c.strokeStyle = '#31465d';
      c.lineWidth = 3;
      c.strokeRect(W - 190, 428, 154, 44);
      c.fillStyle = '#64758a';
      c.fillText('MARCHA', W - 180, 452);
    }
    panelTex.needsUpdate = true;
  }

  /* ---------- etiquetas ---------- */
  stage.addTag('Polea de tracción', (v) => v.set(SHEAVE.x - 0.1, SHEAVE.y + SHEAVE.r + 0.02, 0.1), { tone: 'amber', dx: -225, dy: -30 });
  stage.addTag('Cables de suspensión', (v) => v.set(0, 2.62, 0.3), { tone: 'teal', dx: -140, dy: -6 });
  stage.addTag('Cabina', (v) => v.set(-CABIN.w / 2 + 0.1, cabin.position.y + CABIN.h - 0.25, 0.8), { tone: 'amber', dx: -70, dy: 26 });
  stage.addTag('Contrapeso', (v) => v.set(CW.x + CW.w / 2, counterweight.position.y + CW.h - 0.2, 0.25), { tone: 'teal', dx: 18, dy: -8 });
  stage.addTag('Cuadro VK-3', (v) => v.set(panelBox.position.x, panelBox.position.y + 0.66, 0.1), { tone: 'amber', dx: -18, dy: -26 });

  /* ------------------------------------------------------------------ */
  /*  Controles HTML                                                      */
  /* ------------------------------------------------------------------ */

  const slider = buildSlider({
    id: 'load-slider',
    label: 'Carga en la cabina',
    min: 0,
    max: 800,
    step: 5,
    value: 0,
    format: (v) => `${num(v, 0)} kg`,
    help: 'Cada figura representa 75 kg. La caja completa la carga fraccionada.',
    onInput: (v) => {
      state.mass = v;
      setPassengers();
    },
  });
  root.querySelector('#load-ctrl').appendChild(slider);

  function setPassengers() {
    const full = Math.min(10, Math.floor(state.mass / PERSON_KG));
    const rem = state.mass - full * PERSON_KG;
    persons.forEach((p, i) => {
      p.visible = i < full;
    });
    if (rem > 0.5) {
      crate.visible = true;
      const k = clamp(rem / PERSON_KG, 0, 1);
      const sy = 0.4 + 0.6 * k;
      crate.scale.set(0.8 + 0.2 * k, sy, 1);
      crate.children[0].position.y = 0.17;
    } else {
      crate.visible = false;
    }
  }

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

  const btnMarcha = makeAction('load-marcha', `${icon('play')} Marcha`, () => {
    state.moving = !state.moving;
    if (state.moving) state.phase = 0;
    btnMarcha.classList.toggle('is-on', state.moving);
    btnMarcha.innerHTML = state.moving ? `${icon('pause')} Parar marcha` : `${icon('play')} Marcha`;
  });
  const btnHold = makeAction('load-hold', `${icon('hand')} HOLD`, () => {
    state.hold = !state.hold;
    if (state.hold) {
      state.frozen = state.live;
      state.frozenLeds = ledsFor(state.frozen);
    }
    btnHold.classList.toggle('is-on', state.hold);
  });
  makeAction('load-view', `${icon('eye')} Restablecer vista`, () => {
    stage.flyToObject(world, { pad: 1.04, dir: [0.5, 0.24, 1], targetOffset: new THREE.Vector3(-0.05, 0.05, 0) });
  });

  /* ------------------------------------------------------------------ */
  /*  Actualización de interfaz                                           */
  /* ------------------------------------------------------------------ */

  let lastSig = '';
  let lastPanelSig = '';
  let lastLeds = { alc: null, als: null, ala: null, hold: null, marcha: null };
  let lastStateLabel = '';

  function updateUi(val, leds, blinkOff) {
    const v = Math.round(val);
    const sig = `${v}|${leds.alc}|${leds.als}|${leds.ala}|${state.hold}|${state.moving}|${blinkOff}`;
    // LEDs
    if (lastLeds.alc !== leds.alc) { ledEls.alc.classList.toggle('on', leds.alc); lastLeds.alc = leds.alc; }
    if (lastLeds.als !== leds.als) { ledEls.als.classList.toggle('on', leds.als); lastLeds.als = leds.als; }
    if (lastLeds.ala !== leds.ala) { ledEls.ala.classList.toggle('on', leds.ala); lastLeds.ala = leds.ala; }
    if (lastLeds.hold !== state.hold) { ledEls.hold.classList.toggle('on', state.hold); lastLeds.hold = state.hold; }
    if (lastLeds.marcha !== state.moving) { ledEls.marcha.classList.toggle('on', state.moving); lastLeds.marcha = state.moving; }

    let label, tone;
    if (v >= m.overload) { label = 'Sobrecarga'; tone = 'pill--red'; }
    else if (v >= m.full) { label = 'Completo'; tone = 'pill--amber'; }
    else if (v >= m.aux) { label = 'Normal'; tone = 'pill--green'; }
    else { label = 'Carga ligera'; tone = 'pill--teal'; }
    const stateSig = `${label}|${tone}`;
    if (lastStateLabel !== stateSig) {
      lastStateLabel = stateSig;
      statePill.textContent = label;
      statePill.className = `pill ${tone}`;
      root.querySelector('#load-bar').className = `threshold-bar ${tone === 'pill--red' ? 'is-red' : tone === 'pill--amber' ? 'is-amber' : tone === 'pill--green' ? 'is-green' : 'is-teal'}`;
    }

    if (sig !== lastSig) {
      lastSig = sig;
      digitsEl.textContent = String(v);
      digitsEl.style.opacity = blinkOff ? '0.12' : '1';
      displayEl.classList.toggle('is-hold', state.hold);
      kgEl.innerHTML = `${v}<small>kg</small>`;
      pctEl.innerHTML = `${Math.round((v / m.full) * 100)}<small>%</small>`;
      barFill.style.width = `${clamp((v / BAR_MAX) * 100, 0, 100)}%`;
      const holdTxt = state.hold ? '<span class="sep"></span>HOLD' : '';
      hud.innerHTML = `<b>VK-3</b><span class="sep"></span>${v} kg<span class="sep"></span>${label}${holdTxt}`;
    }

    const panelSig = `${v}|${leds.alc ? 1 : 0}${leds.als ? 1 : 0}${leds.ala ? 1 : 0}|${blinkOff ? 1 : 0}|${state.hold ? 1 : 0}|${state.moving ? 1 : 0}`;
    if (panelSig !== lastPanelSig) {
      lastPanelSig = panelSig;
      drawPanel(v, leds, blinkOff);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Bucle                                                               */
  /* ------------------------------------------------------------------ */

  let uiTick = 0;
  stage.onFrame((dt, t) => {
    // traslación de la cabina
    if (state.moving) state.phase += dt * 0.9;
    const targetLift = state.moving ? (1 - Math.cos(state.phase)) / 2 : 0;
    state.lift = damp(state.lift, targetLift, 2.6, dt);
    if (Math.abs(state.lift - targetLift) < 0.0006) state.lift = targetLift;

    const lift = state.lift;
    const cabinY = CABIN.baseY + lift * TRAVEL;
    cabin.position.y = cabinY;
    counterweight.position.y = CW.baseY - lift * TRAVEL;
    sheave.rotation.z = -(lift * TRAVEL) / SHEAVE.rg;

    const roofY = cabinY + CABIN.h + 0.07;
    const cwTop = counterweight.position.y + CW.h + 0.16;
    for (const rc of ropeCabin) rc.scale.y = Math.max(0.05, SHEAVE.y - roofY);
    for (const rw of ropeCw) rw.scale.y = Math.max(0.05, SHEAVE.y - cwTop);

    // lectura
    let val;
    if (state.hold) val = state.frozen;
    else if (state.moving) val = Math.max(0, Math.round(state.mass + Math.sin(t * 7.3 + 1) * 38 + Math.sin(t * 17.1) * 18));
    else val = Math.round(state.mass);
    state.live = val;
    const leds = state.hold ? state.frozenLeds : ledsFor(val);
    const blinkOff = state.hold && Math.floor(t * 2.2) % 2 === 0;
    // mientras la cabina se mueve, la lectura cambia deprisa: refrescar UI cada frame
    updateUi(val, leds, blinkOff);
  });

  /* ---------- arranque ---------- */
  setPassengers();
  drawPanel(0, ledsFor(0), false);
  updateUi(0, ledsFor(0), false);
  stage.flyToObject(world, { pad: 1.04, dir: [0.5, 0.24, 1], targetOffset: new THREE.Vector3(-0.05, 0.05, 0), immediate: true });
  stage.start();

  // pequeñas animaciones de los botones
  const st = root.querySelector('#load-display');

  return () => {
    cleanupManual?.();
    stage.dispose();
  };
}
