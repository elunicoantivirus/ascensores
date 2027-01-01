// ---------------------------------------------------------------------------
// viewer.js — Visor 3D reutilizable (Three.js + GLTFLoader + OrbitControls).
// Carga los GLB de models/, añade despiece, rayos X, etiquetas, selección de
// piezas, animación de marcha/freno y captura de imagen.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MODELS_META, getHotspot, getPartInfo, getModelMeta } from './data.js';
import { icon } from './icons.js';

const MODEL_URL = id => new URL(`models/${id}.glb`, document.baseURI).href;
const loader = new GLTFLoader();
const gltfCache = new Map();

// Abierto con doble clic (file://) el navegador bloquea fetch, así que los GLB
// se cargan como scripts clásicos local/glb/<id>.js (gzip + base64) que genera
// `npm run local` y se descomprimen con DecompressionStream. Por HTTP se
// descargan de models/ con GLTFLoader.load como siempre.
const localGlbScripts = new Map();
function loadLocalGlb(id) {
  if (!localGlbScripts.has(id)) {
    localGlbScripts.set(id, new Promise((resolve, reject) => {
      const fail = () => {
        localGlbScripts.delete(id);
        reject(new Error(`No se pudo cargar local/glb/${id}.js (ejecuta npm run local)`));
      };
      const ready = () => {
        try {
          const b64 = window.__P8_GLB && window.__P8_GLB[id];
          if (!b64) { fail(); return; }
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          if (typeof DecompressionStream !== 'function') { fail(); return; }
          const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
          new Response(stream).arrayBuffer().then(resolve, fail);
        } catch { fail(); }
      };
      if (window.__P8_GLB && window.__P8_GLB[id]) { ready(); return; }
      const s = document.createElement('script');
      s.src = new URL(`local/glb/${id}.js`, document.baseURI).href;
      s.onload = ready;
      s.onerror = fail;
      document.head.appendChild(s);
    }));
  }
  return localGlbScripts.get(id);
}

function loadGLTF(url, id) {
  if (!gltfCache.has(url)) {
    gltfCache.set(url, new Promise((resolve, reject) => {
      const fail = err => { gltfCache.delete(url); reject(err); };
      if (location.protocol === 'file:') {
        loadLocalGlb(id).then(buf => loader.parse(buf, '', resolve, fail), fail);
      } else {
        loader.load(url, resolve, undefined, fail);
      }
    }));
  }
  return gltfCache.get(url);
}

const VIS_FAST = 10.5;   // rad/s visuales del eje rápido
const VIS_SLOW = 1.05;   // rad/s visuales del eje lento
const FOV = 31;
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const PRESETS = {
  iso: [1.22, 0.66, 2.05], front: [0.06, 0.2, 1.0], side: [1.0, 0.26, 0.1],
  left: [-1.0, 0.26, 0.16], top: [0.02, 1.0, 0.32], rear: [-0.55, 0.5, -1.0],
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class Viewer3D {
  constructor(container, opts = {}) {
    this.container = container;
    this.opts = {
      model: 's38', mini: false, labels: true, autoRotate: true, running: true, explode: 0,
      xray: false, hint: '', preset: 'iso', ...opts,
    };
    this.meta = getModelMeta(this.opts.model);
    this.modelId = this.opts.model;
    this.disposed = false;
    this.visible = true;
    this.loading = true;
    this.parts = new Map();
    this.meshes = [];
    this.spins = [];
    this.shoes = [];
    this.levers = [];
    this.markers = [];
    this.selected = null;
    this.hoverId = null;
    this.speed = 0;
    this.brakeF = this.opts.running ? 1 : 0;
    this.explodeCur = clamp(this.opts.explode, 0, 1);
    this.explodeTarget = this.explodeCur;
    this.tween = null;
    this.labelTick = 0;
    this.pointer = { down: false, x: 0, y: 0, moved: 0 };
    this.dragging = false;
    // Reloj de escena congelable: la pausa detiene simulación, tween y autogiro,
    // pero el bucle sigue renderizando para poder orbitar.
    this.paused = false;
    this.clock = 0;
    this.state = {
      running: !!this.opts.running, powered: !!this.opts.running,
      direction: 1, speed: 0, brake: this.opts.running ? 1 : 0, braking: false,
      explode: this.explodeCur, xray: !!this.opts.xray, labels: !!this.opts.labels,
      autoRotate: !!this.opts.autoRotate, loaded: false, model: this.opts.model, paused: false,
    };

    // DOM
    container.classList.add('viewer');
    container.innerHTML = `
      <canvas class="viewer__canvas" aria-label="Visor 3D del reductor"></canvas>
      <div class="viewer__labels" aria-hidden="true"></div>
      <div class="viewer__hint">${this.opts.hint ? `<span>${icon('mouse', 14)} ${this.opts.hint}</span>` : ''}</div>
      <div class="viewer__loading"><span class="spinner"></span><span>Cargando modelo 3D…</span></div>
      <div class="viewer__error" hidden></div>
    `;
    this.canvas = container.querySelector('canvas');
    this.labelsEl = container.querySelector('.viewer__labels');
    this.loadingEl = container.querySelector('.viewer__loading');
    this.errorEl = container.querySelector('.viewer__error');
    this.hintEl = container.querySelector('.viewer__hint');

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;

    // Escena
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0e14, 0.035);
    this.scene = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = this.envRT.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
    this.camera.position.set(1.8, 1.2, 2.8);

    // Luces
    scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x11161d, 0.55));
    const key = new THREE.DirectionalLight(0xfff2dd, 2.7);
    key.position.set(2.6, 4.2, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -1.8; key.shadow.camera.right = 1.8;
    key.shadow.camera.top = 1.8; key.shadow.camera.bottom = -1.8;
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 12;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.018; key.shadow.radius = 3;
    scene.add(key); scene.add(key.target);
    this.keyLight = key;
    const fill = new THREE.DirectionalLight(0x6fa8ff, 1.25); fill.position.set(-3.2, 1.8, 2.0); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffb703, 1.5); rim.position.set(-1.6, 2.2, -3.2); scene.add(rim);

    // Suelo: captador de sombras + rejilla polar
    const ground = new THREE.Mesh(new THREE.CircleGeometry(5.5, 64), new THREE.MeshStandardMaterial({ color: 0x0b1017, roughness: 0.92, metalness: 0.15 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.002; ground.receiveShadow = true; scene.add(ground);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.34, color: 0x000000 });
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), shadowMat);
    catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.0; catcher.receiveShadow = true; scene.add(catcher);
    const polar = new THREE.PolarGridHelper(1.55, 8, 4, 72, 0x33455e, 0x1c2736);
    polar.position.y = 0.002; polar.material.transparent = true; polar.material.opacity = 0.55; polar.material.depthWrite = false; scene.add(polar);
    this.polar = polar;

    // Grupo del modelo
    this.modelGroup = new THREE.Group();
    scene.add(this.modelGroup);

    // Controles
    const controls = new OrbitControls(this.camera, this.canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.85; controls.zoomSpeed = 0.85; controls.panSpeed = 0.7;
    controls.enablePan = !this.opts.mini;
    controls.minDistance = 0.55; controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minPolarAngle = 0.05;
    controls.autoRotateSpeed = 0.85;
    controls.target.set(0, 0.4, 0);
    controls.addEventListener('start', () => { this.dragging = true; this.tween = null; this.userActive = this.clock; this.updateAutoRotate(); });
    controls.addEventListener('end', () => { this.dragging = false; this.userActive = this.clock; this.updateAutoRotate(); });
    this.controls = controls;

    this.raycaster = new THREE.Raycaster();
    this.tmpV = new THREE.Vector3();
    this.tmpQ = new THREE.Quaternion();
    this.tmpQ2 = new THREE.Quaternion();
    this.tmpBox = new THREE.Box3();

    this._onPointerDown = e => { this.pointer.down = true; this.pointer.x = e.clientX; this.pointer.y = e.clientY; this.pointer.moved = 0; };
    this._onPointerMove = e => {
      if (this.pointer.down) this.pointer.moved = Math.max(this.pointer.moved, Math.hypot(e.clientX - this.pointer.x, e.clientY - this.pointer.y));
    };
    this._onPointerUp = e => {
      if (!this.pointer.down) return;
      this.pointer.down = false;
      if (this.pointer.moved > 6) return;
      const rect = this.canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pick(nx, ny);
    };
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', () => { this.pointer.down = false; });

    // Observers
    this.resize = this.resize.bind(this);
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(container);
    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(entries => {
        const vis = entries.some(en => en.isIntersecting);
        this.visible = vis;
        if (vis) this.startLoop(); else this.stopLoop();
      }, { threshold: 0.01 });
      this.io.observe(container);
    }
    this._onVis = () => { if (document.visibilityState === 'visible' && this.visible) this.startLoop(); else this.stopLoop(); };
    document.addEventListener('visibilitychange', this._onVis);

    this.resize();
    this.updateAutoRotate();
    this.lastT = performance.now();
    this.startLoop();
    this.loadModel(this.opts.model);
  }

  // ------------------------------------------------------------------ carga
  async loadModel(modelId) {
    const meta = getModelMeta(modelId);
    if (!meta) { this.showError('Modelo desconocido: ' + modelId); return; }
    this.modelId = modelId; this.meta = meta; this.state.model = modelId;
    this.loading = true; this.errorEl.hidden = true; this.loadingEl.hidden = false;
    this.clearModel();
    this.markers = []; this.labelsEl.innerHTML = '';
    try {
      const gltf = await loadGLTF(MODEL_URL(modelId), modelId);
      if (this.disposed) return;
      // Si mientras cargaba se pidió otro modelo, ignorar
      if (this.modelId !== modelId) return;
      const root = gltf.scene.clone(true);
      this.root = root;
      this.attachModel(root, modelId, meta);
      this.modelGroup.add(root);
      // esperar un frame para medir caja
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      this.fit = { center: sphere.center.clone(), radius: Math.max(sphere.radius, 0.35), box };
      this.polar.position.x = sphere.center.x; this.polar.position.z = sphere.center.z;
      this.groundY = Math.min(0, box.min.y);
      this.polar.position.y = this.groundY + 0.003;
      this.keyLight.target.position.copy(sphere.center);
      this.applyExplode(true);
      this.applyMaterials();
      this.applyBrake(true);
      this.cameraPreset(this.opts.preset || 'iso', true);
      this.loading = false; this.state.loaded = true;
      this.loadingEl.hidden = true;
      this.emit();
      this.opts.onLoad && this.opts.onLoad(this);
    } catch (err) {
      console.error('Viewer3D:', err);
      if (this.modelId === modelId) this.showError('No se pudo cargar <code>models/' + modelId + '.glb</code>. Comprueba que el archivo existe; si abres la web con doble clic, regenera el paquete local con <code>npm run local</code>.');
    }
  }

  showError(html) {
    this.loading = false; this.loadingEl.hidden = true;
    this.errorEl.hidden = false;
    this.errorEl.innerHTML = `<div>${icon('alert', 22)}<p>${html}</p><button class="btn btn--sm" data-retry>Reintentar</button></div>`;
    const btn = this.errorEl.querySelector('[data-retry]');
    if (btn) btn.onclick = () => this.loadModel(this.modelId);
  }

  clearModel() {
    if (this.root) {
      this.root.traverse(o => { if (o.isMesh && o.material && o.material.dispose) o.material.dispose(); });
      this.modelGroup.remove(this.root);
    }
    this.root = null; this.parts.clear(); this.meshes = []; this.spins = []; this.shoes = []; this.levers = [];
    this.selected = null; this.markers.forEach(m => m.el && m.el.remove());
  }

  attachModel(root, modelId, meta) {
    const parts = this.parts;
    root.traverse(o => {
      if (o.name && o.name.startsWith('part_')) {
        const id = o.name.slice(5);
        parts.set(id, {
          id, node: o, base: o.position.clone(),
          vec: new THREE.Vector3().fromArray(meta.explode[id] || o.userData.explode || [0, 0, 0]),
        });
      }
    });
    root.traverse(o => {
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true;
        o.material = o.material.clone();
        const m = o.material;
        o.userData.orig = {
          emissive: m.emissive.getHex(), emissiveIntensity: m.emissiveIntensity,
          transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite, castShadow: true,
        };
        let p = o.parent, pid = '';
        while (p) { if (p.name && p.name.startsWith('part_')) { pid = p.name.slice(5); break; } p = p.parent; }
        o.userData.partId = pid;
        this.meshes.push(o);
      }
      const n = o.name || '';
      if (n.startsWith('spin_')) {
        const key = n.slice(5);
        const meta2 = getModelMeta(modelId);
        let axis = AXIS.x, omega = -VIS_SLOW, kind = 'slow';
        if (key === 'tornillo') { axis = AXIS.z; omega = VIS_FAST; kind = 'fast'; }
        else if (key === 'tambor_freno') { axis = AXIS.z; omega = VIS_FAST; kind = 'fast'; }
        else if (key === 'ventilador') { axis = AXIS.z; omega = VIS_FAST * 1.25; kind = 'fan'; }
        else if (meta2.slowAxisY && meta2.slowAxisY.includes(key)) { axis = AXIS.y; omega = -VIS_SLOW; kind = 'slowY'; }
        else if (key === 'volante') { axis = AXIS.x; omega = -VIS_SLOW * 0.85; kind = 'slow'; }
        this.spins.push({ node: o, key, axis, omega, kind, q0: o.quaternion.clone(), angle: 0 });
      }
      if (n === 'freno_zapata_a' || n === 'freno_zapata_b') {
        let sign = n.endsWith('_a') ? 1 : -1;
        let vec = Array.isArray(o.userData.brakeOpen) ? new THREE.Vector3().fromArray(o.userData.brakeOpen) : new THREE.Vector3(sign * 0.021, 0, 0);
        this.shoes.push({ node: o, base: o.position.clone(), vec });
      }
      if (n === 'freno_palanca') {
        const ang = modelId === 'lince' ? -0.2 : (modelId === 'm50p' || modelId === 'm50n') ? -0.22 : -0.26;
        this.levers.push({ node: o, q0: o.quaternion.clone(), angle: ang });
      }
    });

    // Etiquetas HTML de hotspots
    const seen = new Set();
    const list = [];
    root.traverse(o => {
      if (!o.name || !o.name.startsWith('mk_')) return;
      if (seen.has(o.name)) return; seen.add(o.name);
      list.push(o);
    });
    for (const o of list) {
      const info = getHotspot(modelId, o.name);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'vlabel' + (info.priority ? ' vlabel--main' : ' vlabel--sec');
      el.dataset.mk = o.name;
      el.innerHTML = `<span class="vlabel__dot"></span><span class="vlabel__txt">${info.title}</span>`;
      el.addEventListener('click', ev => {
        ev.stopPropagation();
        if (this.opts.mini && this.opts.onPick) { this.opts.onPick(info.piece, info); return; }
        this.selectPart(info.piece, { source: 'label', hotspot: info });
      });
      this.labelsEl.appendChild(el);
      this.markers.push({ name: o.name, obj: o, info, el, behind: false });
    }
    this.labelsEl.style.display = this.state.labels && !this.opts.mini ? '' : 'none';
  }

  // -------------------------------------------------------------- selección
  pick(nx, ny) {
    if (!this.root) return;
    this.raycaster.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const hits = this.raycaster.intersectObjects(this.meshes, false);
    const skipShell = this.state.xray || this.opts.mini;
    let chosen = '';
    for (const h of hits) {
      const pid = h.object.userData.partId;
      if (!pid) continue;
      if (!chosen) chosen = pid;
      if (skipShell && pid === 'carcasa') continue;   // con rayos X o en modo reto, el clic atraviesa la carcasa
      chosen = pid; break;
    }
    if (!chosen) {
      if (!this.opts.mini) this.selectPart(null, { source: 'click' });
      return;
    }
    if (this.opts.mini && this.opts.onPick) { this.selectPart(chosen, { silent: true }); this.opts.onPick(chosen); return; }
    this.selectPart(chosen, { source: 'click', toggle: true });
  }

  selectPart(partId, { silent = false, toggle = false, source = 'api', hotspot = null } = {}) {
    if (partId && toggle && this.selected === partId) partId = null;
    this.selected = partId || null;
    this.applyMaterials();
    this.markers.forEach(m => m.el.classList.toggle('is-active', !!partId && m.info.piece === partId));
    if (!silent) {
      const info = partId ? getPartInfo(this.modelId, partId) : null;
      this.opts.onSelect && this.opts.onSelect(partId, info, { source, hotspot, modelId: this.modelId });
    }
  }

  applyMaterials() {
    const xray = this.state.xray;
    for (const mesh of this.meshes) {
      const u = mesh.userData.orig; if (!u) continue;
      const m = mesh.material;
      const sel = this.selected && mesh.userData.partId === this.selected;
      const xr = xray && mesh.userData.partId === 'carcasa';
      const newTransparent = xr ? true : u.transparent;
      const newOpacity = xr ? 0.12 : u.opacity;
      const newDepth = xr ? false : u.depthWrite;
      const emHex = sel ? 0xffb703 : u.emissive;
      const emInt = sel ? (xr ? 0.85 : 0.42) : u.emissiveIntensity;
      if (m.transparent !== newTransparent) { m.transparent = newTransparent; m.needsUpdate = true; }
      m.opacity = newOpacity; m.depthWrite = newDepth;
      m.emissive.setHex(emHex); m.emissiveIntensity = emInt;
      mesh.castShadow = xr ? false : u.castShadow;
    }
  }

  applyExplode(force = false) {
    const ez = easeInOut(this.explodeCur);
    const changed = force || Math.abs(ez - (this._lastEz ?? -1)) > 0.0002;
    if (!changed) return;
    this._lastEz = ez;
    for (const p of this.parts.values()) {
      p.node.position.copy(p.base).addScaledVector(p.vec, ez);
    }
  }

  applyBrake(force = false) {
    const f = this.brakeF;
    if (!force && Math.abs(f - (this._lastBrakeF ?? -1)) < 0.002) return;
    this._lastBrakeF = f;
    for (const sh of this.shoes) sh.node.position.copy(sh.base).addScaledVector(sh.vec, f);
    for (const lv of this.levers) {
      this.tmpQ.setFromAxisAngle(AXIS.z, lv.angle * f);
      lv.node.quaternion.copy(this.tmpQ).multiply(lv.q0);
    }
  }

  // --------------------------------------------------------------- controles
  setExplode(v, instant = false) {
    this.explodeTarget = clamp(v, 0, 1); this.state.explode = this.explodeTarget;
    if (instant) {
      this.explodeCur = this.explodeTarget;
      this.applyExplode(true);
      this.renderOnce();
    }
    this.emit();
  }
  setXray(on) { this.state.xray = !!on; this.applyMaterials(); this.emit(); }
  setLabels(on) {
    this.state.labels = !!on;
    this.labelsEl.style.display = on && !this.opts.mini ? '' : 'none';
    this.emit();
  }
  setAutoRotate(on) { this.state.autoRotate = !!on; this.userActive = 0; this.updateAutoRotate(); this.emit(); }
  updateAutoRotate() {
    if (!this.controls) return;
    const idle = !this.paused && this.state.autoRotate && !this.dragging && !this.tween && (!this.userActive || this.clock - this.userActive > 1600);
    this.controls.autoRotate = !!idle;
  }
  setRunning(on) {
    on = !!on;
    if (on) {
      this.state.running = true; this.state.powered = true; this.state.braking = false;
    } else {
      if (this.state.running && this.state.powered) this.state.braking = true;
      this.state.running = false;
    }
    this.emit();
  }
  cutPower() {
    if (!this.state.running && !this.state.powered) return;
    this.cutAt = this.clock;
    this.state.running = false; this.state.powered = false; this.state.braking = true;
    this.emit();
  }
  resume() {
    this.state.running = true; this.state.powered = true; this.state.braking = false;
    this.emit();
  }
  setDirection(d) { this.state.direction = d >= 0 ? 1 : -1; this.emit(); }

  cameraPreset(name = 'iso', instant = false) {
    if (!this.fit) return;
    const dir = new THREE.Vector3().fromArray(PRESETS[name] || PRESETS.iso).normalize();
    const aspect = this.camera.aspect || 1.6;
    const halfV = THREE.MathUtils.degToRad(FOV / 2);
    const halfH = Math.atan(Math.tan(halfV) * aspect);
    const dist = this.fit.radius / Math.sin(Math.min(halfV, halfH)) * (name === 'top' ? 0.92 : 0.98) * (this.opts.mini ? 1.0 : 1.03);
    const center = this.fit.center.clone();
    const pos = center.clone().addScaledVector(dir, dist);
    if (name === 'top') center.z -= this.fit.radius * 0.04;
    if (instant) {
      this.camera.position.copy(pos); this.controls.target.copy(center); this.controls.update();
      this.tween = null; return;
    }
    this.tween = { p0: this.camera.position.clone(), p1: pos, t0: this.controls.target.clone(), t1: center, start: this.clock, dur: 650 };
    this.controls.autoRotate = false;
  }

  // ------------------------------------------------------------------ pausa
  setPaused(v) {
    v = !!v;
    if (this.paused === v) return;
    this.paused = v;
    this.state.paused = v;
    if (!v) this.resync();
    else { this.updateAutoRotate(); this.renderOnce(); }
    this.emit();
  }

  resync() {
    if (this.disposed) return;
    this.lastT = performance.now();
    this.resize();
    this.updateAutoRotate();
    if (this.visible && !document.hidden) this.startLoop();
    this.renderOnce();
  }

  renderOnce() {
    if (this.disposed || !this.renderer || !this.scene || !this.camera) return;
    this.renderer.render(this.scene, this.camera);
  }

  screenshot() {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  }

  // ------------------------------------------------------------------ bucle
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.size = { w, h };
  }

  startLoop() {
    if (this.disposed || this.raf) return;
    this.lastT = performance.now();
    const tick = now => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      this.raf = requestAnimationFrame(tick);
      this.step(now);
    };
    this.raf = requestAnimationFrame(tick);
  }
  stopLoop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; }

  step(now) {
    const realDt = Math.min(0.05, Math.max(0.001, (now - this.lastT) / 1000));
    this.lastT = now;
    const paused = this.paused;
    const dt = paused ? 0 : realDt;
    if (!paused) this.clock += realDt * 1000;

    // Velocidad y freno
    const st = this.state;
    const target = st.running ? st.direction : 0;
    const rate = st.braking ? 5.0 : 2.4;
    const diff = target - this.speed;
    this.speed += clamp(diff, -rate * dt, rate * dt);
    if (!st.running && Math.abs(this.speed) < 0.003) {
      this.speed = 0;
      if (st.braking) { st.braking = false; this.emit(); }
    }
    const bT = st.running ? 1 : 0;
    this.brakeF += (bT - this.brakeF) * (1 - Math.exp(-dt * (st.running ? 7.5 : 11)));
    if (this.brakeF > 0.998) this.brakeF = 1; if (this.brakeF < 0.002) this.brakeF = 0;
    st.brake = this.brakeF;
    st.speed = Math.abs(this.speed);
    const moving = Math.abs(this.speed) > 0.004;
    // Girar piezas
    if (moving && !this.loading) {
      for (const s of this.spins) {
        s.angle += this.speed * s.omega * dt;
        this.tmpQ.setFromAxisAngle(s.axis, s.angle);
        s.node.quaternion.copy(this.tmpQ).multiply(s.q0);
      }
    }
    this.applyBrake();

    // Despiece
    if (Math.abs(this.explodeCur - this.explodeTarget) > 0.0004) {
      this.explodeCur += (this.explodeTarget - this.explodeCur) * (1 - Math.exp(-dt * 7));
      this.applyExplode();
    } else if (this.explodeCur !== this.explodeTarget) {
      this.explodeCur = this.explodeTarget; this.applyExplode();
    }

    // Auto-rotación tras inactividad
    if (!paused && st.autoRotate && !this.dragging && !this.tween && this.userActive && this.clock - this.userActive > 1600) {
      this.userActive = 0; this.controls.autoRotate = true;
    }

    // Tween de cámara
    if (!paused && this.tween) {
      const tw = this.tween, t = clamp((this.clock - tw.start) / tw.dur, 0, 1), e = easeInOut(t);
      this.camera.position.lerpVectors(tw.p0, tw.p1, e);
      this.controls.target.lerpVectors(tw.t0, tw.t1, e);
      if (t >= 1) { this.tween = null; if (st.autoRotate) this.updateAutoRotate(); }
    }

    // En pausa se pasa el tiempo real para que el orbitado con damping siga respondiendo;
    // el autogiro está desactivado mientras `paused` es true.
    this.controls.update(realDt);
    this.renderer.render(this.scene, this.camera);
    if (st.labels && !this.opts.mini && this.root) this.updateLabels(now);
  }

  updateLabels(now) {
    const doOcc = (this.labelTick++ % 8) === 0;
    const { w, h } = this.size || { w: 1, h: 1 };
    for (const m of this.markers) {
      m.obj.getWorldPosition(this.tmpV);
      const dist = this.tmpV.distanceTo(this.camera.position);
      this.tmpV.project(this.camera);
      const off = this.tmpV.z > 1 || this.tmpV.z < -1 || Math.abs(this.tmpV.x) > 1.08 || Math.abs(this.tmpV.y) > 1.08;
      if (off) { m.el.style.display = 'none'; continue; }
      m.el.style.display = '';
      const x = (this.tmpV.x * 0.5 + 0.5) * w, y = (-this.tmpV.y * 0.5 + 0.5) * h;
      m.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (doOcc) {
        let behind = false;
        if (!this.state.xray) {
          this.raycaster.set(this.camera.position, this.tmpV.copy(m.obj.getWorldPosition(new THREE.Vector3())).sub(this.camera.position).normalize());
          const hits = this.raycaster.intersectObjects(this.meshes, false);
          if (hits.length && hits[0].distance < dist - 0.035) behind = true;
        }
        m.behind = behind;
        m.el.classList.toggle('is-behind', behind);
      }
    }
  }

  emit() {
    this.opts.onState && this.opts.onState({ ...this.state });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    this.ro && this.ro.disconnect();
    this.io && this.io.disconnect();
    document.removeEventListener('visibilitychange', this._onVis);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.clearModel();
    try { this.envRT && this.envRT.dispose(); } catch {}
    try { this.polar && this.polar.dispose && this.polar.dispose(); } catch {}
    try { this.controls && this.controls.dispose(); } catch {}
    try { this.renderer.dispose(); } catch {}
    try { this.renderer.forceContextLoss && this.renderer.forceContextLoss(); } catch {}
    this.container.innerHTML = '';
  }
}

export function viewerTemplate(extraClass = '', attrs = '') {
  return `<div class="viewer-shell ${extraClass}" ${attrs}></div>`;
}
