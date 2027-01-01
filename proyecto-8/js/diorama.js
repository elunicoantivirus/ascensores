// ---------------------------------------------------------------------------
// diorama.js — Simulador del hueco de ascensor (Three.js).
// Muestra cabina, contrapeso, polea de tracción y freno; calcula la velocidad
// real con v = π · D · n / (60 · i) para cuatro combinaciones documentadas en
// las fichas del aula. Botones: Marcha ▲ / ▼, Corte de corriente, Reanudar.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { icon } from './icons.js';

export const DIORAMA_PRESETS = [
  { id: 's38', name: 'S38', label: 'S38 · 1/55 · Ø400', ratio: 55, D: 400, n: 1500, model: 's38', doc: 'ficha-s38', source: 'S38, relación 1/55, polea Ø400 mm, motor 4 polos a 1.500 rpm (tabla de la ficha S38).' },
  { id: 'lince', name: 'Lince', label: 'Lince · 1/37 · Ø360', ratio: 37, D: 360, n: 1500, model: 'lince', doc: 'ficha-lince', source: 'Lince, relación 1/37, polea Ø360 mm, motor 4/16 polos a 1.500 rpm (tabla de la ficha Lince).' },
  { id: 's58', name: 'S58', label: 'S58 · 1/39 · Ø480', ratio: 39, D: 480, n: 1500, model: 's58', doc: 'ficha-s58', source: 'S58, relación 1/39, polea Ø480 mm, motor 4 polos a 1.500 rpm (tabla de la ficha S58).' },
  { id: 'm50p', name: 'M50P', label: 'M50P · 1/53 · Ø250', ratio: 53, D: 250, n: 1500, model: 'm50p', doc: 'ficha-m50', source: 'M50P con polea 1:1, relación 1/53 y Ø250 mm, VVVF 4 polos a 1.500 rpm → 0,37 m/s y 274 kg (tabla de la ficha M50).' },
];

export function nominalSpeed(p) {
  return Math.PI * (p.D / 1000) * p.n / (60 * p.ratio);
}

const R_SHEAVE = 0.5;      // radio visual de la polea (m)
const CAB_MIN = 0.25;      // posición inferior de la cabina (m)
const TRAVEL = 5.7;        // recorrido útil (m)
const SHEAVE_Y = 8.95;     // centro de la polea (m)
const CW_MIN = 0.55;       // posición inferior del contrapeso (m)
const SHEAVE_Z = 0;
const ROPE_Z = [-0.05, 0, 0.05];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

function mat(color, { metalness = 0.45, roughness = 0.5, emissive = 0x000000, emissiveIntensity = 0, transparent = false, opacity = 1 } = {}) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity, transparent, opacity });
}

export class Diorama {
  constructor(container, opts = {}) {
    this.container = container;
    this.opts = { preset: 's38', ...opts };
    this.disposed = false;
    this.visible = true;
    this.raf = 0;
    this.paused = false;
    this.presetIndex = Math.max(0, DIORAMA_PRESETS.findIndex(p => p.id === this.opts.preset));
    this.preset = DIORAMA_PRESETS[this.presetIndex];
    this.vNom = nominalSpeed(this.preset);

    // Estado de la simulación
    this.sim = {
      powered: true, dir: 1, u: 0.015, f: 0, dwell: 0,
      brakeClosed: 0, angle: 0, px: 0, py: 0, t: 0,
    };

    container.innerHTML = this.template();
    this.el = {
      canvas: container.querySelector('.dio__canvas'),
      state: container.querySelector('.dio__state'),
      speed: container.querySelector('.dio__speed'),
      speedSub: container.querySelector('.dio__speed-sub'),
      presets: container.querySelector('.dio__presets'),
      btnUp: container.querySelector('[data-act="up"]'),
      btnDown: container.querySelector('[data-act="down"]'),
      btnCut: container.querySelector('[data-act="cut"]'),
      btnResume: container.querySelector('[data-act="resume"]'),
      stMotor: container.querySelector('[data-st="motor"]'),
      stSheave: container.querySelector('[data-st="sheave"]'),
      stFreno: container.querySelector('[data-st="freno"]'),
      stPos: container.querySelector('[data-st="pos"]'),
      formula: container.querySelector('.dio__formula b'),
      note: container.querySelector('.dio__note'),
    };

    this.renderPresets();
    this.bindUi();

    try {
      this.initThree();
    } catch (err) {
      console.error('Diorama WebGL:', err);
      const stage = container.querySelector('.dio__stage');
      stage.innerHTML = `<div class="dio__fallback">${icon('alert', 24)}<p>No se pudo iniciar el simulador WebGL en este navegador. Los datos y la fórmula siguen disponibles en los paneles inferiores.</p></div>`;
      this.webglFailed = true;
    }

    this.updateReadouts(true);
    this.buildFormula();
  }

  template() {
    return `
      <div class="dio">
        <div class="dio__stage">
          <canvas class="dio__canvas" aria-label="Simulador 3D del hueco de ascensor"></canvas>
          <div class="dio__hud dio__hud--left">
            <span class="dio__state" data-kind="run"><i></i><span>En marcha ▲</span></span>
          </div>
          <div class="dio__hud dio__hud--right">
            <div class="dio__speed">0,57<small>m/s</small></div>
            <div class="dio__speed-sub">polea 27 rpm · motor 1.500 rpm</div>
          </div>
          <div class="dio__hint">${icon('mouse', 13)} Mueve el cursor para mirar · <b>Corte de corriente</b> aplica el freno</div>
        </div>

        <div class="dio__bar">
          <div class="dio__presets" role="group" aria-label="Máquina y relación"></div>
          <div class="dio__buttons">
            <button type="button" class="btn btn--sm btn--amber" data-act="up">${icon('arrow-up', 16)} Marcha ▲</button>
            <button type="button" class="btn btn--sm btn--blue" data-act="down">${icon('arrow-down', 16)} Marcha ▼</button>
            <button type="button" class="btn btn--sm btn--danger" data-act="cut">${icon('bolt', 16)} Corte de corriente</button>
            <button type="button" class="btn btn--sm btn--green" data-act="resume">${icon('play', 14)} Reanudar</button>
          </div>
        </div>

        <div class="dio__stats">
          <div class="dio__stat"><span>Motor</span><b data-st="motor">0 rpm</b></div>
          <div class="dio__stat"><span>Polea</span><b data-st="sheave">0 rpm</b></div>
          <div class="dio__stat"><span>Freno</span><b data-st="freno">Abierto</b></div>
          <div class="dio__stat"><span>Recorrido</span><b data-st="pos">1 %</b></div>
        </div>
        <div class="dio__formula">${icon('calculator', 14)} <span>v = π · D · n / (60 · i) =</span> <b>—</b></div>
        <p class="dio__note"></p>
      </div>`;
  }

  renderPresets() {
    this.el.presets.innerHTML = DIORAMA_PRESETS.map((p, i) =>
      `<button type="button" class="chip-btn ${i === this.presetIndex ? 'is-active' : ''}" data-preset="${p.id}" aria-pressed="${i === this.presetIndex}">${p.label}</button>`
    ).join('');
  }

  setPreset(id) {
    const i = DIORAMA_PRESETS.findIndex(p => p.id === id);
    if (i < 0 || i === this.presetIndex) return;
    this.presetIndex = i; this.preset = DIORAMA_PRESETS[i];
    this.vNom = nominalSpeed(this.preset);
    this.el.presets.querySelectorAll('[data-preset]').forEach(b => {
      const on = b.dataset.preset === id;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on));
    });
    this.buildFormula();
    this.updateReadouts(true);
    this.opts.onPreset && this.opts.onPreset(this.preset);
  }

  buildFormula() {
    const p = this.preset;
    const v = nominalSpeed(p);
    const nSheave = p.n / p.ratio;
    this.el.formula.textContent = `π · ${(p.D / 1000).toFixed(3).replace('.', ',')} m · ${p.n} / (60 · ${p.ratio}) = ${v.toFixed(2).replace('.', ',')} m/s`;
    this.el.note.innerHTML = `<strong>${p.name}</strong> · ${p.source} La polea da <strong>${nSheave.toFixed(1).replace('.', ',')} rpm</strong> y la cabina se mueve a <strong>${v.toFixed(2).replace('.', ',')} m/s</strong>.`;
  }

  bindUi() {
    this.el.presets.addEventListener('click', e => {
      const b = e.target.closest('[data-preset]');
      if (b) this.setPreset(b.dataset.preset);
    });
    this.el.btnUp.addEventListener('click', () => this.command(1));
    this.el.btnDown.addEventListener('click', () => this.command(-1));
    this.el.btnCut.addEventListener('click', () => this.cutPower());
    this.el.btnResume.addEventListener('click', () => this.resume());

    this._onKey = e => { /* accesible por botones; sin atajos globales */ };
    this._onMove = e => {
      const r = this.el.canvas.getBoundingClientRect();
      if (!r.width) return;
      this.sim.px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      this.sim.py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    this._onLeave = () => { this.sim.px = 0; this.sim.py = 0; };
    this.el.canvas.addEventListener('pointermove', this._onMove);
    this.el.canvas.addEventListener('pointerleave', this._onLeave);
  }

  // ------------------------------------------------------------- acciones
  command(d) {
    const s = this.sim;
    if (!s.powered) return;           // con corriente cortada hay que pulsar Reanudar
    s.dir = d >= 0 ? 1 : -1;
    s.dwell = 0;
    this.updateReadouts(true);
  }

  cutPower() {
    const s = this.sim;
    if (!s.powered) return;
    s.powered = false; s.dwell = 0;
    this.updateReadouts(true);
  }

  resume() {
    const s = this.sim;
    if (s.powered) return;
    s.powered = true; s.dwell = 0;
    this.updateReadouts(true);
  }

  // --------------------------------------------------------------- Three
  initThree() {
    const renderer = new THREE.WebGLRenderer({ canvas: this.el.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 80);
    this.camTarget = new THREE.Vector3(0, 4.55, 0);

    // Luces
    scene.add(new THREE.HemisphereLight(0xbcd7ff, 0x0a0f16, 1.0));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.7);
    key.position.set(5.5, 12, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -4.5; key.shadow.camera.right = 4.5;
    key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    key.shadow.camera.near = 1; key.shadow.camera.far = 30;
    key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x4b8bf5, 1.5); rim.position.set(-6, 5, -3); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffb703, 0.85); fill.position.set(-4.5, 2.5, 7); scene.add(fill);

    this.buildShaft();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.container);
    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(entries => {
        this.visible = entries.some(en => en.isIntersecting);
        if (this.visible) this.startLoop(); else this.stopLoop();
      }, { threshold: 0.01 });
      this.io.observe(this.container);
    }
    this._onVis = () => { if (document.visibilityState === 'visible' && this.visible) this.startLoop(); else this.stopLoop(); };
    document.addEventListener('visibilitychange', this._onVis);
    this.last = performance.now();
    this.startLoop();
  }

  buildShaft() {
    const scene = this.scene;
    const mSteel = mat(0x27313f, { metalness: 0.65, roughness: 0.42 });
    const mSteelDark = mat(0x161d28, { metalness: 0.55, roughness: 0.55 });
    const mSteelLight = mat(0x8e9aab, { metalness: 0.75, roughness: 0.32 });
    const mBlue = mat(0x1d2c44, { metalness: 0.55, roughness: 0.45 });
    const mAmber = mat(0xffb703, { metalness: 0.45, roughness: 0.35, emissive: 0xffb703, emissiveIntensity: 0.22 });
    const mRope = mat(0xdfe6ef, { metalness: 0.85, roughness: 0.3 });
    const mGlass = mat(0x0d1622, { metalness: 0.3, roughness: 0.2 });
    const mLightPanel = mat(0xffe6ad, { emissive: 0xffd27a, emissiveIntensity: 1.5, roughness: 0.6, metalness: 0 });
    const mCyan = mat(0x6fd3ff, { emissive: 0x2fa8e0, emissiveIntensity: 0.85, roughness: 0.4, metalness: 0.2 });

    const add = (parent, geo, m, x = 0, y = 0, z = 0, cast = true, recv = true) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast; mesh.receiveShadow = recv;
      parent.add(mesh);
      return mesh;
    };

    // ---- Hueco / paredes
    const shaft = new THREE.Group(); scene.add(shaft);
    add(shaft, new THREE.BoxGeometry(3.9, 10.1, 0.16), mSteelDark, 0, 2.9, -1.22, false, true);      // fondo
    add(shaft, new THREE.BoxGeometry(0.16, 10.1, 2.7), mat(0x111822, { metalness: 0.4, roughness: 0.7 }), -1.97, 2.9, -0.15, false, true);
    add(shaft, new THREE.BoxGeometry(0.16, 10.1, 2.7), mat(0x111822, { metalness: 0.4, roughness: 0.7 }), 1.97, 2.9, -0.15, false, true);
    add(shaft, new THREE.BoxGeometry(4.1, 0.14, 2.9), mSteelDark, 0, -0.07, -0.1, false, true);      // foso
    add(shaft, new THREE.BoxGeometry(4.0, 0.05, 0.09), mAmber, 0, 0.03, -1.03, false, false);        // zócalo

    // Pilastras verticales del fondo
    for (const x of [-1.72, 1.72]) add(shaft, new THREE.BoxGeometry(0.1, 9.9, 0.12), mSteel, x, 4.95, -1.1, false, false);

    // Plantas: nivel, puertas de piso y banda de piso
    const landings = [CAB_MIN, CAB_MIN + TRAVEL / 3, CAB_MIN + (2 * TRAVEL) / 3, CAB_MIN + TRAVEL];
    for (const ly of landings) {
      // umbral / banda amarilla
      add(shaft, new THREE.BoxGeometry(3.7, 0.045, 0.05), mAmber, 0, ly - 0.03, -1.1, false, false);
      // puertas de piso (cerradas)
      add(shaft, new THREE.BoxGeometry(1.08, 2.02, 0.045), mat(0x2c3a4f, { metalness: 0.6, roughness: 0.4 }), -0.5, ly + 1.01, -1.1, false, true);
      add(shaft, new THREE.BoxGeometry(0.03, 2.02, 0.055), mat(0x0b1017, { metalness: 0.3, roughness: 0.7 }), -0.5, ly + 1.01, -1.095, false, false);
      add(shaft, new THREE.BoxGeometry(1.26, 0.05, 0.07), mSteelLight, -0.5, ly + 2.06, -1.1, false, false);
      add(shaft, new THREE.BoxGeometry(0.05, 2.1, 0.07), mSteelLight, -1.105, ly + 1.03, -1.1, false, false);
      add(shaft, new THREE.BoxGeometry(0.05, 2.1, 0.07), mSteelLight, 0.105, ly + 1.03, -1.1, false, false);
      // indicador de planta
      add(shaft, new THREE.BoxGeometry(0.16, 0.07, 0.03), mCyan, -0.5, ly + 2.22, -1.09, false, false);
    }

    // Guías
    for (const x of [-1.04, 0.04]) add(shaft, new THREE.BoxGeometry(0.045, TRAVEL + 2.6, 0.05), mSteelLight, x, CAB_MIN + TRAVEL / 2 + 1.0, -0.62, false, false);
    for (const x of [0.26, 0.74]) add(shaft, new THREE.BoxGeometry(0.04, TRAVEL + 2.4, 0.05), mSteelLight, x, CW_MIN + TRAVEL / 2 + 0.9, -0.36, false, false);

    // Viga superior, soporte y motor
    add(shaft, new THREE.BoxGeometry(4.0, 0.16, 0.42), mSteel, 0, 9.72, -0.12, true, true);
    add(shaft, new THREE.BoxGeometry(0.12, 0.62, 0.22), mSteelDark, -0.3, 9.34, -0.18);
    add(shaft, new THREE.BoxGeometry(0.12, 0.62, 0.22), mSteelDark, 0.3, 9.34, -0.18);
    add(shaft, new THREE.BoxGeometry(1.0, 0.72, 0.5), mat(0x1b2431, { metalness: 0.6, roughness: 0.45 }), 0.06, SHEAVE_Y, -0.46); // caja reductora
    // motor (cilindro horizontal con aletas)
    const motor = new THREE.Group(); motor.position.set(0.66, SHEAVE_Y - 0.02, -0.46); shaft.add(motor);
    const motorMat = mat(0x33465e, { metalness: 0.6, roughness: 0.38 });
    const motorBody = add(motor, new THREE.CylinderGeometry(0.22, 0.22, 0.72, 22), motorMat, 0.36, 0, 0);
    motorBody.rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const fin = add(motor, new THREE.TorusGeometry(0.235, 0.018, 6, 20), mSteelLight, 0.12 + i * 0.12, 0, 0);
      fin.rotation.y = Math.PI / 2;
    }
    add(shaft, new THREE.BoxGeometry(0.1, 0.1, 0.6), mSteelDark, 0.66, SHEAVE_Y + 0.26, -0.3);

    // ---- Polea de tracción
    const sheave = new THREE.Group(); sheave.position.set(0, SHEAVE_Y, SHEAVE_Z); scene.add(sheave);
    this.sheave = sheave;
    const sheaveMat = mat(0xe0a800, { metalness: 0.55, roughness: 0.34, emissive: 0x4a3400, emissiveIntensity: 0.25 });
    const disc = add(sheave, new THREE.CylinderGeometry(R_SHEAVE, R_SHEAVE, 0.15, 44), sheaveMat, 0, 0, 0);
    disc.rotation.x = Math.PI / 2;
    for (const dz of [-0.058, 0, 0.058]) {
      const groove = add(sheave, new THREE.TorusGeometry(R_SHEAVE + 0.006, 0.011, 6, 48), mat(0x4a3a0e, { metalness: 0.6, roughness: 0.5 }), 0, 0, dz);
      groove.castShadow = false;
    }
    for (const dz of [-0.085, 0.085]) {
      const flange = add(sheave, new THREE.CylinderGeometry(0.535, 0.535, 0.022, 44), mSteelLight, 0, 0, dz);
      flange.rotation.x = Math.PI / 2;
    }
    // radios y marca para ver el giro
    for (let i = 0; i < 3; i++) {
      const spoke = add(sheave, new THREE.BoxGeometry(0.86, 0.05, 0.03), mat(0x3a2c06, { metalness: 0.5, roughness: 0.5 }), 0, 0, 0.092);
      spoke.rotation.z = (i * Math.PI) / 3 + 0.35;
      const spoke2 = add(sheave, new THREE.BoxGeometry(0.86, 0.05, 0.03), mat(0x3a2c06, { metalness: 0.5, roughness: 0.5 }), 0, 0, -0.092);
      spoke2.rotation.z = (i * Math.PI) / 3 + 0.35;
    }
    const mark = add(sheave, new THREE.BoxGeometry(0.08, 0.08, 0.06), mat(0xff5a3c, { emissive: 0xff4a2a, emissiveIntensity: 0.7, roughness: 0.4 }), 0.34, 0.25, 0.1);
    mark.castShadow = false;
    add(sheave, new THREE.CylinderGeometry(0.075, 0.075, 0.36, 16), mSteelLight, 0, 0, -0.02).rotation.x = Math.PI / 2;

    // Tambor de freno y zapatas (no giran)
    const brake = new THREE.Group(); brake.position.set(0, SHEAVE_Y, 0.17); scene.add(brake);
    const drum = add(brake, new THREE.CylinderGeometry(0.3, 0.3, 0.11, 36), mat(0x6c7686, { metalness: 0.8, roughness: 0.3 }), 0, 0, 0);
    drum.rotation.x = Math.PI / 2; drum.castShadow = false;
    this.drum = drum;
    const drumMark = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.05), mat(0xffb703, { emissive: 0xffb703, emissiveIntensity: 0.6, roughness: 0.4 }));
    drumMark.position.set(0.19, 0.062, 0.03); drum.add(drumMark);
    const drumMark2 = drumMark.clone(); drumMark2.position.set(-0.19, 0.062, -0.03); drum.add(drumMark2);
    add(brake, new THREE.TorusGeometry(0.4, 0.035, 8, 30, Math.PI * 0.74), mSteelDark, 0, 0, -0.065, false, false).rotation.z = Math.PI * 0.13;
    add(brake, new THREE.BoxGeometry(0.1, 0.36, 0.16), mSteelDark, 0.5, 0, -0.08, false, false);
    this.pads = [];
    for (const sign of [1, -1]) {
      const padGroup = new THREE.Group(); brake.add(padGroup);
      const pad = add(padGroup, new THREE.BoxGeometry(0.07, 0.3, 0.14), mat(0xb23a2a, { metalness: 0.2, roughness: 0.75 }), 0, 0, 0);
      add(padGroup, new THREE.BoxGeometry(0.05, 0.4, 0.1), mSteelLight, sign * 0.07, 0, 0);
      add(padGroup, new THREE.BoxGeometry(0.44, 0.05, 0.08), mSteelLight, sign * 0.28, 0.2, 0);
      add(padGroup, new THREE.BoxGeometry(0.44, 0.05, 0.08), mSteelLight, sign * 0.28, -0.2, 0);
      padGroup.position.x = sign * (0.3 + 0.035 + 0.055);
      this.pads.push({ group: padGroup, sign });
    }
    add(brake, new THREE.BoxGeometry(0.26, 0.24, 0.2), mat(0x2c3644, { metalness: 0.5, roughness: 0.5 }), 1, 0.34, -0.06, false, false);
    this.brakeLed = add(brake, new THREE.BoxGeometry(0.07, 0.07, 0.04), mat(0x22c55e, { emissive: 0x22c55e, emissiveIntensity: 1.6 }), 1, 0.34, 0.055, false, false);

    // Cables: tramos verticales (cilindros) + arco sobre la polea
    this.ropes = [];
    for (const side of ['cab', 'cw']) {
      for (const dz of ROPE_Z) {
        const geo = new THREE.CylinderGeometry(0.011, 0.011, 1, 6);
        const m = new THREE.Mesh(geo, mRope);
        m.castShadow = false; scene.add(m);
        this.ropes.push({ mesh: m, side, z: dz });
      }
    }
    for (const dz of ROPE_Z) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(R_SHEAVE, 0.011, 6, 40, Math.PI), mRope);
      arc.position.set(0, SHEAVE_Y, SHEAVE_Z + dz);
      arc.castShadow = false; scene.add(arc);
    }

    // ---- Cabina
    const cab = new THREE.Group(); scene.add(cab); this.cab = cab;
    const cw = 1.02, cd = 1.0, ch = 2.02;
    add(cab, new THREE.BoxGeometry(cw, 0.07, cd), mSteelDark, 0, 0.035, 0);                       // suelo
    add(cab, new THREE.BoxGeometry(cw, 0.06, cd), mSteel, 0, ch - 0.03, 0);                       // techo
    add(cab, new THREE.BoxGeometry(cw, ch, 0.05), mBlue, 0, ch / 2, -cd / 2 + 0.025);              // trasera
    add(cab, new THREE.BoxGeometry(0.05, ch, cd), mBlue, -cw / 2 + 0.025, ch / 2, 0);              // laterales
    add(cab, new THREE.BoxGeometry(0.05, ch, cd), mBlue, cw / 2 - 0.025, ch / 2, 0);
    for (const x of [-cw / 2, cw / 2]) for (const z of [-cd / 2, cd / 2]) {
      add(cab, new THREE.BoxGeometry(0.055, ch + 0.02, 0.055), mSteelLight, x, ch / 2, z);
    }
    // Pasamanos y luz interior
    add(cab, new THREE.BoxGeometry(cw - 0.14, 0.03, 0.03), mAmber, 0, 1.02, -cd / 2 + 0.07, false, false);
    add(cab, new THREE.BoxGeometry(cw - 0.26, 0.025, 0.05), mLightPanel, 0, ch - 0.085, 0.1, false, false);
    add(cab, new THREE.PlaneGeometry(cw - 0.24, 0.75), mLightPanel, 0, 1.55, -cd / 2 + 0.052, false, false);
    // Puertas cerradas (dos hojas) con ventanilla
    for (const s of [-1, 1]) {
      add(cab, new THREE.BoxGeometry(cw / 2 - 0.07, ch - 0.14, 0.04), mat(0x30435c, { metalness: 0.6, roughness: 0.35 }), s * (cw / 4 - 0.035 + 0.0), (ch - 0.07) / 2 + 0.035, cd / 2 - 0.03);
      add(cab, new THREE.PlaneGeometry(0.3, 0.56), mGlass, s * (cw / 4 - 0.035), 1.38, cd / 2 - 0.006, false, false);
      add(cab, new THREE.PlaneGeometry(0.07, 0.3), mAmber, s * 0.07, 1.05, cd / 2 - 0.006, false, false);
    }
    // Gancho de cables en el techo
    add(cab, new THREE.BoxGeometry(0.14, 0.1, 0.14), mSteelLight, 0, ch + 0.05, 0);
    add(cab, new THREE.BoxGeometry(0.18, 0.04, 0.22), mSteel, 0, ch + 0.11, 0);

    // ---- Contrapeso
    const cwg = new THREE.Group(); scene.add(cwg); this.cwg = cwg;
    for (const x of [-0.2, 0.2]) for (const z of [-0.12, 0.12]) add(cwg, new THREE.BoxGeometry(0.035, 2.0, 0.035), mSteelLight, x, 1.0, z);
    for (let i = 0; i < 6; i++) {
      add(cwg, new THREE.BoxGeometry(0.39, 0.15, 0.22), mat(0x4a5566 + i * 0x030405, { metalness: 0.75, roughness: 0.38 }), 0, 0.17 + i * 0.2, 0);
    }
    for (const y of [0.06, 1.94]) add(cwg, new THREE.BoxGeometry(0.44, 0.05, 0.26), mSteel, 0, y, 0);
    add(cwg, new THREE.BoxGeometry(0.14, 0.1, 0.1), mSteelLight, 0, 2.05, 0);

    // Punto de luz cálido dentro de la cabina (sigue a la cabina)
    const lamp = new THREE.PointLight(0xffd489, 1.1, 2.6, 2);
    lamp.position.set(0, 1.8, 0); cab.add(lamp); this.lamp = lamp;

    // Rejilla de suelo sutil
    const grid = new THREE.GridHelper(9, 18, 0x2f4664, 0x1a2636);
    grid.position.set(0, 0.0, 0.6); grid.material.transparent = true; grid.material.opacity = 0.35;
    scene.add(grid);

    this.applySim(0);
  }

  resize() {
    if (!this.renderer) return;
    const w = this.el.canvas.clientWidth || this.container.clientWidth;
    const h = this.el.canvas.clientHeight || 380;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const dH = (10.2 / 2) / Math.tan(vFov / 2);
    const dW = (4.6 / 2) / (Math.tan(vFov / 2) * aspect);
    this.camDist = Math.max(dH, dW) * 1.02;
    this.size = { w, h };
    if (!this.raf) this.renderOnce();
  }

  renderOnce() {
    if (!this.renderer) return;
    this.updateCamera(1);
    this.renderer.render(this.scene, this.camera);
  }

  updateCamera(k) {
    const s = this.sim;
    const px = this.camDist * 0.17 + s.px * 0.55;
    const py = this.camDist * 0.055 - s.py * 0.25;
    this.camera.position.set(px, this.camTarget.y + py, this.camDist);
    this.camera.lookAt(this.camTarget);
  }

  startLoop() {
    if (this.disposed || this.raf || !this.renderer) return;
    this.last = performance.now();
    const tick = now => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
      this.last = now;
      if (!this.paused) this.step(dt);
      this.updateCamera();
      this.renderer.render(this.scene, this.camera);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stopLoop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; }

  // ------------------------------------------------------------------ pausa
  setPaused(v) {
    v = !!v;
    if (this.paused === v) return;
    this.paused = v;
    if (!v) this.resync();
    else this.renderOnce();
  }

  resync() {
    if (this.disposed || !this.renderer) return;
    this.last = performance.now();
    this.resize();
    if (this.visible && !document.hidden) this.startLoop();
    this.renderOnce();
  }

  // ---------------------------------------------------------- simulación
  step(dt) {
    const s = this.sim;
    s.t += dt;
    const vNom = this.vNom;
    const travel = TRAVEL;

    // ¿Estamos llegando al final del recorrido?
    const remaining = s.dir > 0 ? 1 - s.u : s.u;           // fracción 0..1 hasta el tope
    const remainingM = remaining * travel;
    let target = 0;
    if (s.powered) {
      if (s.dwell > 0) {
        s.dwell -= dt;
        target = 0;
        if (s.dwell <= 0) { s.dir = -s.dir; s.dwell = 0; }
      } else {
        target = Math.min(1, Math.max(0.09, remainingM / 0.85));
      }
    }
    // Rampa de velocidad (VVVF) o deceleración por freno
    if (target > s.f) s.f = Math.min(target, s.f + 0.85 * dt);
    else s.f = Math.max(target, s.f - (s.powered ? 0.85 : 2.6) * dt);
    if (s.f < 0.0005) s.f = 0;

    // Avance de la cabina
    if (s.f > 0 && s.dwell <= 0) {
      s.u += s.dir * s.f * vNom * dt / travel;
      if (s.u >= 1) { s.u = 1; if (s.dir > 0) s.dwell = 0.75; }
      if (s.u <= 0) { s.u = 0; if (s.dir < 0) s.dwell = 0.75; }
    }

    // Freno: cerrado si no hay corriente
    s.brakeClosed = damp(s.brakeClosed, s.powered ? 0 : 1, 11, dt);

    // Giro visual de la polea
    s.angle -= s.dir * s.f * vNom * dt / R_SHEAVE;

    this.applySim(dt);
    s._roAcc = (s._roAcc || 0) + dt;
    if (s._roAcc > 0.08) { s._roAcc = 0; this.updateReadouts(); }
  }

  applySim() {
    const s = this.sim;
    const cy = CAB_MIN + s.u * TRAVEL;
    this.cab.position.set(-R_SHEAVE, cy, 0);
    const cwy = CW_MIN + (1 - s.u) * TRAVEL;
    this.cwg.position.set(R_SHEAVE, cwy, 0);
    this.sheave.rotation.z = s.angle;
    if (this.drum) this.drum.rotation.y = s.angle;

    // Zapatas: se separan (abren) con corriente, cierran al cortar
    const open = 1 - s.brakeClosed;
    for (const p of this.pads) {
      p.group.position.x = p.sign * (0.3 + 0.035 + 0.055 + 0.075 * open);
    }
    const ledCol = s.powered ? 0x22c55e : 0xef4444;
    this.brakeLed.material.color.setHex(ledCol);
    this.brakeLed.material.emissive.setHex(ledCol);
    this.brakeLed.material.emissiveIntensity = s.powered ? 1.5 : (0.8 + 0.8 * Math.abs(Math.sin(s.t * 7)));
    this.lamp.intensity = s.powered ? 1.15 : 0.28;

    // Cables verticales
    const cabTop = cy + 2.12;
    const cwTop = cwy + 2.11;
    for (const r of this.ropes) {
      const y1 = r.side === 'cab' ? cabTop : cwTop;
      const y2 = SHEAVE_Y;
      const len = Math.max(0.05, y2 - y1);
      const x = r.side === 'cab' ? -R_SHEAVE : R_SHEAVE;
      r.mesh.position.set(x, (y1 + y2) / 2, r.z);
      r.mesh.scale.y = len;
    }
  }

  updateReadouts(force = false) {
    const s = this.sim;
    const p = this.preset;
    const v = s.f * this.vNom;
    const nMotor = Math.round(s.f * p.n);
    const nSheave = s.f * p.n / p.ratio;
    const pos = Math.round(s.u * 100);

    // HUD
    let kind = 'run';
    let label = '';
    if (!s.powered) {
      kind = s.f > 0.02 ? 'cut' : 'brake';
      label = s.f > 0.02 ? '¡Corte de corriente! Frenando…' : 'Sin corriente · freno cerrado';
    } else if (s.dwell > 0 || s.f < 0.02) {
      kind = 'stop'; label = s.f > 0.02 ? 'Parada · puertas' : `Listo · marcha ${s.dir > 0 ? '▲' : '▼'}`;
    } else {
      label = `En marcha ${s.dir > 0 ? '▲' : '▼'}`;
    }
    this.el.state.dataset.kind = kind;
    this.el.state.innerHTML = `<i>${kind === 'cut' ? '!' : kind === 'stop' ? '■' : (s.dir > 0 ? '▲' : '▼')}</i><span>${label}</span>`;

    const dirTxt = s.f > 0.02 ? (s.dir > 0 ? '▲' : '▼') : '';
    this.el.speed.innerHTML = `${v.toFixed(2).replace('.', ',')}<small>m/s ${dirTxt}</small>`;
    this.el.speedSub.textContent = `polea ${nSheave.toFixed(1).replace('.', ',')} rpm · motor ${nMotor.toLocaleString('es-ES')} rpm`;

    // Estadísticas
    this.el.stMotor.textContent = `${nMotor.toLocaleString('es-ES')} rpm`;
    this.el.stSheave.textContent = `${nSheave.toFixed(1).replace('.', ',')} rpm`;
    const freno = s.brakeClosed > 0.92 ? 'Cerrado (sujeta)' : s.brakeClosed < 0.25 ? 'Abierto (electroimán)' : s.brakeClosed > (this._lastBrake || 0) ? 'Cerrándose…' : 'Abriéndose…';
    this._lastBrake = s.brakeClosed;
    this.el.stFreno.textContent = freno;
    this.el.stFreno.dataset.closed = s.brakeClosed > 0.5 ? '1' : '0';
    this.el.stPos.textContent = `${pos} % ${s.dir > 0 ? '▲' : '▼'}`;

    // Botones
    const canDir = s.powered;
    this.el.btnUp.disabled = !canDir;
    this.el.btnDown.disabled = !canDir;
    this.el.btnCut.disabled = s.powered === false;
    this.el.btnResume.disabled = s.powered === true;
    this.el.btnUp.classList.toggle('is-active', canDir && s.dir > 0 && (s.f > 0.03 || s.dwell > 0));
    this.el.btnDown.classList.toggle('is-active', canDir && s.dir < 0 && (s.f > 0.03 || s.dwell > 0));

    // Formula viva
    if (this.el.formula) {
      this.el.formula.textContent = `π · ${(p.D / 1000).toFixed(3).replace('.', ',')} m · ${Math.round(s.f * p.n).toLocaleString('es-ES')} / (60 · ${p.ratio}) = ${v.toFixed(2).replace('.', ',')} m/s`;
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
    document.removeEventListener('visibilitychange', this._onVis);
    if (this.el && this.el.canvas) {
      this.el.canvas.removeEventListener('pointermove', this._onMove);
      this.el.canvas.removeEventListener('pointerleave', this._onLeave);
    }
    if (this.scene) {
      this.scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
          else o.material.dispose();
        }
      });
    }
    if (this.renderer) {
      try { this.renderer.dispose(); } catch {}
      try { this.renderer.forceContextLoss && this.renderer.forceContextLoss(); } catch {}
    }
    this.container.innerHTML = '';
  }
}
