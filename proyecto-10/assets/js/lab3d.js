import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createElevator } from './elevator.js';
import { MODELS, MODEL_ORDER, STRUCTURE_COLORS, FLOORS, CEILINGS } from './data.js';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

function fitDist(halfH, halfW, aspect, fov = 36, margin = 1.08) {
  const t = Math.tan(fov * DEG / 2);
  return Math.max(halfH / t, halfW / (t * Math.max(aspect, 0.45))) * margin;
}

// Altura visual real del conjunto: incluye la caja Split cuando el formato es remoto.
function rigTopY(rig) {
  let top = Math.max(rig.topSlabTop || 0, rig.topCeilingY || 0) + 0.1;
  if (rig.splitInfo) top = Math.max(top, rig.splitInfo.boxBase + rig.splitInfo.H + 0.14);
  return top;
}

// Encuadre de torre completa: deja libres la franja del HUD (arriba) y la tarjeta de guía (abajo).
function towerFrame(top, aspect, halfW, { frac, shift } = {}) {
  const narrow = aspect < 0.85;
  const fr = frac ?? (narrow ? 0.55 : 0.63);
  const sh = shift ?? (narrow ? 0.10 : 0.03);
  const halfH = top / (2 * fr);
  const d = fitDist(halfH, halfW, aspect, 36, 1.0);
  const viewH = 2 * d * Math.tan(18 * DEG);
  return { d, targetY: top * 0.5 - sh * viewH, viewH };
}

// Orbita alrededor de un centro visual pero mirando un punto desplazado: en pantallas estrechas
// eleva el objeto por encima de la tarjeta de guía sin mover el pivote real.
function topOrbit(center, d, azDeg, elDeg, sh) {
  const az = azDeg * DEG, el = elDeg * DEG;
  const e = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const up = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)];
  const off = (sh || 0) * 2 * d * Math.tan(18 * DEG);
  const target = [center[0] - up[0] * off, center[1] - up[1] * off, center[2] - up[2] * off];
  return { target, pos: [target[0] + e[0] * d, target[1] + e[1] * d, target[2] + e[2] * d] };
}

function makeArrow(color, opacity, clipPlane) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, clippingPlanes: [clipPlane] });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.3, 10), mat);
  shaft.position.y = 0.15;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.15, 14), mat);
  head.position.y = 0.375;
  g.add(shaft, head);
  g.userData.mat = mat;
  return g;
}

export class Lab3D {
  constructor(canvas, labelsLayer, opts = {}) {
    this.canvas = canvas;
    this.stage = canvas.parentElement;
    this.labelsLayer = labelsLayer;
    this.onTick = opts.onTick || null;
    this.width = 1; this.height = 1; this.visible = true; this._disposed = false;
    this._paused = false; this._intersecting = true;
    // Cine 2.0: encuadra las vistas animando desde la cámara actual (la página mantiene su corte directo).
    this.animateViews = false;
    this.rigs = []; this.rig = null; this.labels = []; this.currentView = 'default';
    this.config = null; this.explodeCur = 0; this.explodeTarget = 0; this.flow = 'none';
    this.safetyState = { brake: false, overload: false, lock: false, alarm: false };
    this.pipeFx = null; this.air = null; this.safety = null;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.localClippingEnabled = true;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    this.envTex = pmrem.fromScene(room, 0.04).texture;
    room.dispose && room.dispose();
    pmrem.dispose();
    scene.environment = this.envTex;
    scene.environmentIntensity = 0.95;

    const camera = new THREE.PerspectiveCamera(36, 1.6, 0.08, 140);
    camera.position.set(4.5, 4.2, 8.5);
    this.camera = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.085;
    controls.minDistance = 1.1; controls.maxDistance = 46;
    controls.maxPolarAngle = Math.PI * 0.53;
    controls.target.set(0, 2.2, 0);
    controls.addEventListener('start', () => { this.camTween = null; this.autoFrame = false; });
    this.controls = controls;

    // Luces
    scene.add(new THREE.HemisphereLight('#dbe8ff', '#2a2118', 0.55));
    const key = new THREE.DirectionalLight('#fff2e0', 2.35);
    key.position.set(5.5, 12, 8.5); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 1; key.shadow.camera.far = 42;
    key.shadow.camera.left = -7.5; key.shadow.camera.right = 7.5; key.shadow.camera.top = 9.5; key.shadow.camera.bottom = -5.5;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
    scene.add(key, key.target);
    this.keyLight = key;
    const fill = new THREE.DirectionalLight('#8db6ff', 0.8); fill.position.set(-7, 5, 5); scene.add(fill);
    const rim = new THREE.DirectionalLight('#ffc47e', 1.15); rim.position.set(-4, 8, -8); scene.add(rim);
    const front = new THREE.DirectionalLight('#ffffff', 0.35); front.position.set(1.5, 2.5, 9); scene.add(front);

    // Suelo escénico
    const groundMat = new THREE.MeshStandardMaterial({ color: '#12161d', roughness: 0.72, metalness: 0.25 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 72), groundMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.116; ground.receiveShadow = true;
    scene.add(ground); this.ground = ground;

    this.fxRoot = new THREE.Group(); scene.add(this.fxRoot);

    // Animación
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this._tick = this._tick.bind(this);
    this.raf = requestAnimationFrame(this._tick);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.stage);
    this.io = new IntersectionObserver(entries => {
      this._intersecting = !!entries[0].isIntersecting;
      this.visible = this._intersecting && !document.hidden;
    }, { rootMargin: '60px' });
    this.io.observe(this.stage);
    document.addEventListener('visibilitychange', this._onVis = () => {
      this.visible = document.hidden ? false : (this._intersecting !== false);
    });
    // Si el Cine está en pausa con un tween de cámara a medias y el usuario toca la escena,
    // se completa el encuadre antes de que OrbitControls reciba el pointerdown (así puede girar).
    this._onStageDown = () => { if (this._paused && this.camTween) this._finishCamTween(); };
    this.stage.addEventListener('pointerdown', this._onStageDown, true);
    this.resize();
  }

  // Congela el tiempo de la escena (cámara, despiece, cabina, efectos) sin apagar el render:
  // el usuario puede seguir orbitando a mano mientras el Cine está en pausa.
  setPaused(paused) {
    const p = !!paused;
    if (this._paused === p) return;
    this._paused = p;
    if (!p) {
      this.clock.getDelta();
      this.visible = !document.hidden && this._intersecting !== false;
    }
  }

  // Llama el Cine al montar el escenario en su capa: el contenedor es visible aunque el
  // IntersectionObserver de la página aún no haya vuelto a medir.
  resync() {
    this._intersecting = true;
    this.visible = !document.hidden;
    this.resize();
  }

  _finishCamTween() {
    const tw = this.camTween; if (!tw) return;
    this.camera.position.copy(tw.toP);
    this.controls.target.copy(tw.toT);
    this.camera.lookAt(this.controls.target);
    this.controls.enabled = tw.enable;
    this.camTween = null;
    if (tw.enable) this.controls.update();
  }

  resize() {
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    if (w < 20 || h < 20) return;
    this.width = w; this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this._avoidCache = null;
    this.labels.forEach(l => { l.bw = 0; l.bh = 0; });
    if (this.autoFrame && this.config) this.setView(this.currentView, { immediate: true });
  }

  _disposeRoot(root) {
    root.traverse(o => {
      if (o.geometry) { try { o.geometry.dispose(); } catch (e) { /* noop */ } }
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(m => { if (m && !m.userData?.shared) { try { m.dispose(); } catch (e) { /* noop */ } } });
      }
    });
  }

  clearFx() {
    while (this.fxRoot.children.length) {
      const c = this.fxRoot.children.pop();
      this._disposeRoot(c);
    }
    this.air = null; this.pipeFx = null; this.safety = null;
  }

  clearContent() {
    this.rigs.forEach(r => { this.scene.remove(r.root); r.dispose(); this._disposeRoot(r.root); });
    this.rigs = []; this.rig = null;
    this.clearFx();
    this.setLabels([]);
    this.flow = 'none';
    this.safetyState = { brake: false, overload: false, lock: false, alarm: false };
  }

  build(config) {
    this.clearContent();
    this.config = { ...config };
    const mode = config.mode || 'mecanica';
    const color = STRUCTURE_COLORS.find(c => c.id === config.colorId) || STRUCTURE_COLORS[1];
    const ceiling = CEILINGS.find(c => c.id === config.ceilingId) || CEILINGS[0];
    const floor = config.floorId || 'metallic';
    const base = { color, ceiling, floor, led: config.led !== false };

    if (mode === 'modelos') {
      const widths = MODEL_ORDER.map(id => MODELS[id].outerDia / 1000);
      const gap = 0.52;
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * 2;
      let cursor = -totalW / 2;
      const centers = widths.map(w => { const c = cursor + w / 2; cursor += w + gap; return c; });
      MODEL_ORDER.forEach((id, i) => {
        const rig = createElevator({ ...base, model: MODELS[id], stops: 2, format: 'cabezal', compact: false, slabs: false, clipPlane: undefined, plan: false, slabSize: 2.6 });
        rig.root.position.x = centers[i];
        this.scene.add(rig.root); this.rigs.push(rig);
      });
      this.rig = this.rigs[1];
      this.compareCenters = centers; this.totalW = totalW; this.totalH = this.rigs[0].topSlabTop + 0.1;
      this.keyLight.shadow.camera.left = -5; this.keyLight.shadow.camera.right = 5; this.keyLight.shadow.camera.bottom = -3; this.keyLight.shadow.camera.top = 9;
      this.keyLight.shadow.camera.updateProjectionMatrix();
    } else {
      const model = MODELS[config.modelId] || MODELS.pve37;
      const maxStop = Math.max(...model.stops);
      const stops = Math.min(maxStop, Math.max(2, config.stops || 3));
      const compact = mode === 'instalacion';
      const fmt = config.format || 'cabezal';
      // En "formatos" el formato Split necesita el forjado superior (la caja se apoya en él);
      // el Cabezal se muestra sin forjados para que la bomba del remate quede a la vista.
      const showSlabs = ['mecanica', 'instalacion'].includes(mode) || (mode === 'formatos' && fmt === 'split');
      const rig = createElevator({
        ...base, model, stops, format: config.format || 'cabezal', compact, slabs: showSlabs,
        clipPlane: undefined, plan: mode === 'instalacion', slabSize: compact ? 3.95 : 3.65
      });
      this.scene.add(rig.root); this.rigs = [rig]; this.rig = rig;
      this.keyLight.shadow.camera.left = -6.5; this.keyLight.shadow.camera.right = 6.5; this.keyLight.shadow.camera.bottom = -4; this.keyLight.shadow.camera.top = 11;
      this.keyLight.shadow.camera.updateProjectionMatrix();
      if (mode === 'instalacion') {
        rig.setPlanMode(!!config.planView);
        rig.setSlabsVisible(true);
        rig.setAnchorVisible(!config.planView);
      }
      this.setCutaway(!!config.cutaway && !(mode === 'instalacion' && config.planView));
      this.explodeCur = config.exploded ? 1 : 0; this.explodeTarget = config.exploded ? 1 : 0;
      rig.applyExplode(this.explodeCur);
      if (mode === 'mecanica') this.buildAirFx(rig);
      if (mode === 'formatos' && (config.format || 'cabezal') === 'split') this.buildPipeFx(rig);
      if (mode === 'formatos' && (config.format || 'cabezal') === 'cabezal') this.buildPumpGlow(rig);
      if (mode === 'seguridad') this.buildSafetyFx(rig);
      if (mode === 'acabados') { rig.setDoorOpen(true); rig.setActiveFloor(0); }
    }
  }

  getRig() { return this.rig; }

  getAnchor(name, rig = this.rig) { return rig ? rig.anchors[name] : null; }

  setView(view = 'default', { immediate = false } = {}) {
    this.currentView = view;
    const p = this.getPreset(view);
    this.autoFrame = true;
    this.flyTo(p.pos, p.target, { immediate, up: p.up, enable: p.enable, duration: 0.85 });
  }

  getPreset(view) {
    const aspect = this.camera.aspect || 1.6;
    const mode = this.config.mode;
    if (mode === 'modelos') {
      if (typeof view === 'string' && view.startsWith('focus-')) {
        const i = Math.max(0, Math.min(this.rigs.length - 1, parseInt(view.slice(6), 10) || 0));
        const fr = this.rigs[i];
        const cx = fr.root.position.x;
        const f = towerFrame(rigTopY(fr), aspect, Math.max(fr.R * 2.6, 1.25), { frac: aspect < 0.85 ? 0.55 : 0.70 });
        const ft = [cx, f.targetY, 0];
        return { target: ft, pos: this._orbit(ft, f.d, 16, 8), up: [0, 1, 0], enable: true };
      }
      const top = this.totalH;
      const f = towerFrame(top, aspect, (this.totalW + 1.0) / 2, { frac: aspect < 0.85 ? 0.50 : 0.66 });
      const target = [0, f.targetY, 0];
      return { target, pos: this._orbit(target, f.d, 9, 7), up: [0, 1, 0], enable: true };
    }
    const rig = this.rig;
    const H = Math.max(rig.topSlabTop, rig.topCeilingY) + 0.12;
    if (mode === 'instalacion' && view === 'planta') {
      const S = rig.planSize;
      const narrow = aspect < 0.85;
      const frac = narrow ? 0.54 : 0.66;
      const d = fitDist(S / (2 * frac), S / 2, aspect, 36, 1.0);
      const viewH = 2 * d * Math.tan(18 * DEG);
      const zoff = (narrow ? 0.10 : 0.035) * viewH;
      return { target: [0, 0, zoff], pos: [0, d, zoff + 0.0001], up: [0, 0, -1], enable: false };
    }
    if (mode === 'mecanica') {
      if (view === 'detail') {
        const d = fitDist(1.45, Math.max(rig.R * 2.2, 1.5), aspect, 36, 1.04);
        const target = [0, 1.42, 0];
        return { target, pos: this._orbit(target, d, 21, 7), up: [0, 1, 0], enable: true };
      }
      const top = rigTopY(rig);
      const halfW = Math.max((rig.slabSize || 3.65) * 0.5 + 0.12, 1.9);
      const f = towerFrame(top, aspect, halfW);
      const target = [0, f.targetY, 0];
      return { target, pos: this._orbit(target, f.d, 26, 9), up: [0, 1, 0], enable: true };
    }
    if (mode === 'formatos') {
      if (view === 'top' || view === 'tubes') {
        const split = rig.format === 'split' && !!rig.splitInfo;
        const box = split ? rig.splitInfo : null;
        const topBase = rig.topCeilingY;
        const narrow = aspect < 0.85;
        const fr = narrow ? 0.56 : 0.95;
        const sh = narrow ? 0.10 : 0;
        if (view === 'tubes' && split) {
          const cx = (Math.abs(box.boxX) + rig.R) * 0.42;
          const c2 = [-cx, topBase + 0.05, 0];
          const hw2 = Math.max(1.8, Math.abs(box.boxX) * 0.86 + box.W * 0.55 + 0.4);
          const d2 = fitDist(1.0 / fr, hw2, aspect, 36, 1.05);
          const o2 = topOrbit(c2, d2, 16, 17, sh);
          return { target: o2.target, pos: o2.pos, up: [0, 1, 0], enable: true };
        }
        const c1 = [split ? (box.boxX + rig.R) * 0.5 : 0, topBase + 0.08, 0];
        const hw1 = split ? Math.max(1.38, (Math.abs(box.boxX) + rig.R) * 0.62 + box.W * 0.55) : Math.max(rig.R * 2.6, 1.2);
        const d1 = fitDist((split ? 1.0 : 0.92) / fr, hw1, aspect, 36, 1.05);
        const o1 = topOrbit(c1, d1, 20, 16, sh);
        return { target: o1.target, pos: o1.pos, up: [0, 1, 0], enable: true };
      }
      const top = rigTopY(rig);
      const split = rig.format === 'split';
      const halfW = split ? Math.max((rig.slabSize || 3.65) * 0.5 + 0.12, 2.0) : Math.max(rig.R * 3.2, 2.0);
      const f = towerFrame(top, aspect, halfW);
      const target = [split ? -0.1 - rig.R * 0.22 : 0, f.targetY, 0];
      return { target, pos: this._orbit(target, f.d, 24, 11), up: [0, 1, 0], enable: true };
    }
    if (mode === 'instalacion') {
      const top = rigTopY(rig);
      const split = rig.format === 'split';
      const halfW = Math.max((rig.slabSize || 3.95) * 0.5 + 0.12, 2.15);
      const f = towerFrame(top, aspect, halfW);
      const target = [split ? -0.14 : 0, f.targetY, 0];
      return { target, pos: this._orbit(target, f.d, 22, 8), up: [0, 1, 0], enable: true };
    }
    if (mode === 'seguridad') {
      const top = rigTopY(rig);
      const split = !!rig.splitInfo;
      const halfW = split
        ? Math.max(Math.abs(rig.splitInfo.boxX) + rig.splitInfo.W * 0.5, rig.R * 2.2) + 0.15
        : Math.max(rig.R * 2.6, 1.4);
      const f = towerFrame(top, aspect, halfW);
      const target = [split ? (rig.splitInfo.boxX - rig.splitInfo.W * 0.5 + rig.R) * 0.5 : 0, f.targetY, 0];
      return { target, pos: this._orbit(target, f.d, 17, 8), up: [0, 1, 0], enable: true };
    }
    // acabados
    if (aspect < 0.85) {
      // En vertical (móvil) la tarjeta de guía ocupa el tercio inferior: encuadramos la torre en la franja libre.
      const f = towerFrame(rigTopY(rig), aspect, Math.max(rig.R * 2.3, 1.35), { frac: view === 'floor' ? 0.52 : 0.54 });
      const target = [0, f.targetY, 0];
      const az = view === 'interior' ? 15 : view === 'floor' ? 19 : 21;
      const el = view === 'interior' ? 9 : view === 'floor' ? 17 : 8;
      return { target, pos: this._orbit(target, f.d, az, el), up: [0, 1, 0], enable: true };
    }
    if (view === 'interior') {
      const d = fitDist(0.95, Math.max(rig.R * 2.1, 1.45), aspect, 36, 1.06);
      const target = [0, 1.38, 0];
      return { target, pos: this._orbit(target, d, 15, 5), up: [0, 1, 0], enable: true };
    }
    if (view === 'floor') {
      const d = fitDist(0.8, Math.max(rig.R * 1.95, 1.25), aspect, 36, 1.06);
      const target = [0, 0.72, 0];
      return { target, pos: this._orbit(target, d, 19, 20), up: [0, 1, 0], enable: true };
    }
    const d = fitDist(1.5, Math.max(rig.R * 2.25, 1.3), aspect, 36, 1.06);
    const target = [0, 1.3, 0];
    return { target, pos: this._orbit(target, d, 21, 4.5), up: [0, 1, 0], enable: true };
  }

  focusModel(index) {
    const i = Math.max(0, Math.min(this.rigs.length - 1, index));
    this.currentView = `focus-${i}`;
    const p = this.getPreset(this.currentView);
    this.autoFrame = true;
    this.flyTo(p.pos, p.target, { up: p.up, enable: p.enable, duration: 0.85 });
  }

  setAutoRotate(on) {
    this.controls.autoRotate = !!on;
    this.controls.autoRotateSpeed = 0.72;
  }

  _orbit(target, d, azDeg, elDeg) {
    const az = azDeg * DEG, el = elDeg * DEG;
    return [target[0] + Math.sin(az) * Math.cos(el) * d, target[1] + Math.sin(el) * d, target[2] + Math.cos(az) * Math.cos(el) * d];
  }

  flyTo(pos, target, { immediate = false, up = [0, 1, 0], enable = true, duration = 0.8 } = {}) {
    const upChanged = Math.abs(this.camera.up.x - up[0]) + Math.abs(this.camera.up.y - up[1]) + Math.abs(this.camera.up.z - up[2]) > 0.01;
    if (immediate || (!this.camTween && !this.animateViews) || upChanged) {
      this.camera.up.set(up[0], up[1], up[2]);
      this.camera.position.set(pos[0], pos[1], pos[2]);
      this.controls.target.set(target[0], target[1], target[2]);
      this.camera.lookAt(this.controls.target);
      this.controls.enabled = enable;
      this.camTween = null;
      if (enable) this.controls.update();
      return;
    }
    this.camTween = {
      fromP: this.camera.position.clone(), fromT: this.controls.target.clone(),
      toP: new THREE.Vector3(pos[0], pos[1], pos[2]), toT: new THREE.Vector3(target[0], target[1], target[2]),
      t: 0, dur: duration, enable
    };
    this.controls.enabled = false;
  }

  setCutaway(on) {
    this.rigs.forEach(r => r.setCutaway(!!on && !(this.config.mode === 'instalacion' && r.planGroup && r.planGroup.visible)));
  }

  setExploded(on) {
    this.explodeTarget = on ? 1 : 0;
    if (on) this.rigs.forEach(r => { if (r.planGroup) r.setPlanMode(false); });
  }

  setPlan(on) {
    const rig = this.rig; if (!rig || !rig.planGroup) return;
    rig.setPlanMode(!!on);
    rig.setAnchorVisible(!on);
    if (on) { this.explodeCur = 0; this.explodeTarget = 0; rig.applyExplode(0); rig.setCutaway(false); }
  }

  setFlow(flow) { this.flow = flow || 'none'; }

  setSafetyState(s) { Object.assign(this.safetyState, s || {}); }

  // ---------- Efectos ----------
  buildAirFx(rig) {
    const air = { group: new THREE.Group() };
    this.fxRoot.add(air.group);
    const zoneGeo = new THREE.CylinderGeometry(rig.Rg - 0.011, rig.Rg - 0.011, 1, 64, 1, true);
    const zoneMat = new THREE.MeshBasicMaterial({ color: '#3aa5ff', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [rig.clipPlane] });
    air.zone = new THREE.Mesh(zoneGeo, zoneMat); air.zone.renderOrder = 4; air.group.add(air.zone);
    air.light = new THREE.PointLight('#4fb7ff', 0.9, 6, 2); air.group.add(air.light);

    const N = 150;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const data = [];
    let seed = 17;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < N; i++) {
      data.push({ ang: rnd() * TAU, r: 0.22 + rnd() * 0.72, t: rnd(), sp: 0.65 + rnd() * 0.8, sw: (rnd() > 0.5 ? 1 : -1) * (0.7 + rnd() * 1.3), sway: rnd() * TAU });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pMat = new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, clippingPlanes: [rig.clipPlane] });
    air.points = new THREE.Points(geo, pMat); air.points.frustumCulled = false; air.points.renderOrder = 5;
    air.group.add(air.points);
    air.data = data; air.pos = pos; air.col = col; air.geo = geo;

    // Flechas de fuerza
    air.atm = [makeArrow('#ffb05c', 0.85, rig.clipPlane), makeArrow('#ffb05c', 0.85, rig.clipPlane)];
    air.low = [makeArrow('#59bdff', 0.9, rig.clipPlane), makeArrow('#59bdff', 0.9, rig.clipPlane)];
    [...air.atm, ...air.low].forEach(a => air.group.add(a));
    this.air = air;
  }

  updateAir(dt, t) {
    const air = this.air, rig = this.rig;
    if (!air || !rig) return;
    const flow = this.flow;
    const cy = rig.cabin.position.y;
    const cTop = cy + rig.intH + 0.1;
    const zoneTop = rig.topY - 0.09;
    const zoneBottom = Math.min(cTop, zoneTop - 0.12);
    const h = Math.max(0.12, zoneTop - zoneBottom);
    air.zone.position.y = zoneBottom + h / 2; air.zone.scale.y = h;
    air.zone.material.opacity = flow === 'ascent' ? 0.19 : flow === 'descent' ? 0.12 : 0.07;
    air.light.position.set(0, zoneBottom + h * 0.55, 0);
    air.light.intensity = (flow === 'ascent' ? 1.5 : flow === 'descent' ? 0.8 : 0.45);

    const belowVis = cy > 0.6;
    const atmOpacity = flow === 'ascent' ? 0.95 : flow === 'descent' ? 0.5 : 0.7;
    air.atm.forEach((a, i) => {
      a.visible = belowVis; const s = i === 0 ? -1 : 1;
      a.position.set(s * (rig.R + 0.34), cy + 0.26, 0.1);
      a.userData.mat.opacity = atmOpacity;
      a.scale.setScalar(1 + 0.04 * Math.sin(t * 5 + i));
    });
    const lowY = Math.min(zoneBottom + 0.1, zoneTop - 0.45);
    air.low.forEach((a, i) => {
      a.visible = h > 0.45; const s = i === 0 ? -1 : 1;
      a.position.set(s * (rig.R + 0.3), lowY, 0.1);
      a.userData.mat.opacity = flow === 'ascent' ? 0.95 : flow === 'descent' ? 0.4 : 0.75;
      a.scale.setScalar(0.85 + 0.05 * Math.sin(t * 6 + i));
    });

    const { data, pos, col } = air;
    const N = data.length;
    for (let i = 0; i < N; i++) {
      const p = data[i];
      if (flow === 'ascent') {
        p.t += p.sp * dt / h; p.ang += p.sw * dt * (0.6 + p.t * 2.0);
        if (p.t > 1) { p.t = 0; p.r = 0.3 + Math.random() * 0.65; p.sp = 0.65 + Math.random() * 0.8; }
      } else if (flow === 'descent') {
        p.t -= p.sp * dt * 0.8 / h; p.ang += p.sw * dt * (1.2 - p.t * 1.1);
        if (p.t < 0) { p.t = 1; p.r = 0.35 + Math.random() * 0.6; }
      } else {
        p.t += dt * 0.022 * p.sp; p.ang += p.sw * dt * 0.2;
        if (p.t > 1) p.t -= 1;
      }
      const tt = Math.max(0, Math.min(1, p.t));
      let radial, rCol, gCol, bCol, boost = 1;
      if (flow === 'ascent') {
        radial = 1 - 0.72 * Math.pow(tt, 2.0);
        rCol = 0.24; gCol = 0.68 + 0.2 * tt; bCol = 1.0; boost = 0.7 + 0.5 * tt;
      } else if (flow === 'descent') {
        radial = 0.22 + 0.76 * Math.min(1, tt * 1.15);
        rCol = 0.62; gCol = 0.86; bCol = 1.0; boost = 0.75 + 0.35 * tt;
      } else {
        radial = p.r; rCol = 0.45; gCol = 0.78; bCol = 1.0; boost = 0.55;
      }
      const a = p.ang;
      const rr = rig.Rg * 0.8 * radial * (0.9 + 0.1 * Math.sin(t * 1.3 + p.sway));
      pos[i * 3] = Math.sin(a) * rr;
      pos[i * 3 + 1] = zoneBottom + tt * h;
      pos[i * 3 + 2] = Math.cos(a) * rr;
      col[i * 3] = rCol * boost; col[i * 3 + 1] = gCol * boost; col[i * 3 + 2] = bCol * boost;
    }
    air.geo.attributes.position.needsUpdate = true;
    air.geo.attributes.color.needsUpdate = true;
    air.points.material.opacity = flow === 'none' ? 0.32 : 0.95;
  }

  buildPipeFx(rig) {
    if (!rig.splitInfo) return;
    const fx = { spheres: [] };
    const mat = new THREE.MeshBasicMaterial({ color: '#69d2ff', transparent: true, opacity: 0.95, depthWrite: false, clippingPlanes: [rig.clipPlane] });
    rig.splitInfo.curves.forEach((curve, cIdx) => {
      for (let j = 0; j < 7; j++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mat);
        m.renderOrder = 6; this.fxRoot.add(m);
        fx.spheres.push({ mesh: m, curve, offset: (j / 7 + cIdx * 0.11) % 1 });
      }
    });
    this.pipeFx = fx;
  }

  buildPumpGlow(rig) {
    const light = new THREE.PointLight('#59bdff', 0, 3.2, 2);
    const a = rig.anchors.pump; light.position.copy(a.position);
    this.fxRoot.add(light);
    this.pipeFx = { pumpLight: light };
  }

  buildSafetyFx(rig) {
    const s = { brake: [], lock: [], group: new THREE.Group() };
    this.fxRoot.add(s.group);
    const matRed = new THREE.MeshStandardMaterial({ color: '#ff3b32', emissive: '#ff1e1e', emissiveIntensity: 1.4, metalness: 0.45, roughness: 0.32 });
    const matGreen = new THREE.MeshStandardMaterial({ color: '#3fe0a4', emissive: '#16b57d', emissiveIntensity: 1.0, metalness: 0.3, roughness: 0.35 });
    const matRing = new THREE.MeshStandardMaterial({ color: '#ff453a', emissive: '#ff1d15', emissiveIntensity: 1.5, transparent: true, opacity: 0.9, metalness: 0.3, roughness: 0.3 });
    const angles = [Math.PI - 0.6, Math.PI + 0.6];
    angles.forEach(a => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.11), matRed);
      b.rotation.y = a; b.visible = false; s.brake.push({ mesh: b, angle: a }); s.group.add(b);
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.12), matGreen);
      l.rotation.y = a; l.visible = false; s.lock.push({ mesh: l, angle: a }); s.group.add(l);
    });
    s.overloadRing = new THREE.Mesh(new THREE.TorusGeometry(rig.Rc + 0.1, 0.034, 10, 72), matRing);
    s.overloadRing.rotation.x = Math.PI / 2; s.overloadRing.visible = false; s.group.add(s.overloadRing);
    s.beaconMat = new THREE.MeshBasicMaterial({ color: '#ff4a3d', transparent: true, opacity: 0.85 });
    s.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), s.beaconMat); s.beacon.visible = false; s.group.add(s.beacon);
    s.light = new THREE.PointLight('#ff3b30', 0, 7, 2); s.group.add(s.light);
    this.safety = s; this.safetyMats = [matRed, matGreen, matRing, s.beaconMat];
  }

  updateSafetyFx(dt, t) {
    const s = this.safety, rig = this.rig; if (!s || !rig) return;
    const st = this.safetyState;
    const cy = rig.cabin.position.y;
    s.brake.forEach(it => {
      it.mesh.visible = !!st.brake;
      const r = rig.R + 0.02;
      it.mesh.position.set(Math.sin(it.angle) * r, cy + rig.intH - 0.02, Math.cos(it.angle) * r);
      it.mesh.scale.setScalar(1 + 0.08 * Math.sin(t * 12));
    });
    s.lock.forEach(it => {
      it.mesh.visible = !!st.lock;
      const r = rig.R + 0.035;
      it.mesh.position.set(Math.sin(it.angle) * r, rig.levels[rig._lockFloor ?? 0] + 0.2, Math.cos(it.angle) * r);
    });
    s.overloadRing.visible = !!st.overload;
    s.overloadRing.position.y = cy + 0.09;
    const ps = 1 + 0.025 * Math.sin(t * 11);
    s.overloadRing.scale.set(ps, ps, 1);
    s.overloadRing.material.emissiveIntensity = 1.2 + 0.8 * Math.sin(t * 9);
    s.beacon.visible = !!st.alarm;
    s.beacon.position.set(Math.sin(0.9) * (rig.R + 0.04), cy + 1.82, Math.cos(0.9) * (rig.R + 0.04));
    const blink = 0.55 + 0.45 * Math.sin(t * 14);
    s.beaconMat.opacity = blink;
    s.light.position.copy(s.beacon.position);
    s.light.intensity = st.alarm ? 2.5 + 3 * blink : 0;
  }

  updateEffects(dt, t) {
    const mode = this.config.mode;
    if (mode === 'mecanica') this.updateAir(dt, t);
    if (mode === 'formatos') {
      const rig = this.rig;
      if (rig.format === 'split') {
        const pulse = 0.5 + 0.45 * Math.sin(t * 5);
        rig.setPipeGlow(pulse);
        if (this.pipeFx) this.pipeFx.spheres.forEach(sp => {
          const u = (sp.offset + t * 0.19) % 1;
          const pt = sp.curve.getPointAt(u);
          sp.mesh.position.copy(pt);
          const s = 0.75 + 0.35 * Math.sin(u * Math.PI);
          sp.mesh.scale.setScalar(s);
        });
      } else if (this.pipeFx?.pumpLight) {
        this.pipeFx.pumpLight.intensity = 0.8 + 0.6 * Math.sin(t * 5);
      }
    }
    if (mode === 'seguridad') this.updateSafetyFx(dt, t);
  }

  // ---------- Etiquetas HTML ----------
  setLabels(list) {
    this.labelsLayer.innerHTML = '';
    this.labels = (list || []).map(item => {
      const el = document.createElement('div');
      el.className = `tag3d tone-${item.tone || 'light'}${item.className ? ' ' + item.className : ''}${item.compact ? ' tag-compact' : ''}${item.side === 'left' ? ' side-left' : ''}`;
      const dot = document.createElement('span'); dot.className = 'tag3d-dot';
      const box = document.createElement('span'); box.className = 'tag3d-box';
      const b = document.createElement('b'); b.textContent = item.text; box.appendChild(b);
      if (item.sub) { const sm = document.createElement('small'); sm.textContent = item.sub; box.appendChild(sm); }
      el.append(dot, box);
      if (item.hidden) el.classList.add('is-hidden');
      this.labelsLayer.appendChild(el);
      return { ...item, el, boxEl: box, prefSide: item.side === 'left' ? 'left' : 'right', bw: 0, bh: 0 };
    });
    this._avoidCache = null;
  }

  // Zonas de la interfaz que no deben tapar una etiqueta (HUD, herramientas, guía y leyenda).
  _labelAvoid() {
    const now = performance.now();
    if (this._avoidCache && now - this._avoidT < 220) return this._avoidCache;
    const sr = this.stage.getBoundingClientRect();
    const out = [];
    ['stageHud', 'stageTools', 'guideCard', 'stageLegend'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      out.push({ l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top });
    });
    this._avoidCache = out; this._avoidT = now;
    return out;
  }

  updateLabels() {
    if (!this.labels.length) return;
    const v = new THREE.Vector3();
    const w = this.width, h = this.height;
    const avoid = this._labelAvoid();
    const placed = [];
    const overlap = (a, rects, pad) => {
      let s = 0;
      for (const b of rects) {
        const ox = Math.min(a.r, b.r + pad) - Math.max(a.l, b.l - pad);
        const oy = Math.min(a.b, b.b + pad) - Math.max(a.t, b.t - pad);
        if (ox > 0 && oy > 0) s += ox * oy;
      }
      return s;
    };
    this.labels.forEach(l => {
      l.anchor.getWorldPosition(v);
      v.project(this.camera);
      const behind = v.z > 1 || v.z < -1;
      const x = (v.x * 0.5 + 0.5) * w + (l.offset ? l.offset[0] : 0);
      const y = (-v.y * 0.5 + 0.5) * h + (l.offset ? l.offset[1] : 0);
      if (behind || l.forceHide || x < -26 || x > w + 26 || y < -8 || y > h + 8) {
        l.el.classList.add('is-hidden'); return;
      }
      const box = l.boxEl;
      if (!l.bw || !l.bh) { l.bw = box.offsetWidth || 120; l.bh = box.offsetHeight || 28; }
      const bw = l.bw, bh = l.bh;
      const pref = l.prefSide || 'right';
      const other = pref === 'left' ? 'right' : 'left';
      // Candidatos: lado pedido, lado contrario y desplazamientos verticales de la caja (el punto no se mueve).
      const step = bh + 8;
      const cands = [
        [pref, 0], [other, 0],
        [pref, -step], [pref, step],
        [other, -step], [other, step],
        [pref, -step * 2], [pref, step * 2], [other, -step * 2], [other, step * 2]
      ];
      let best = null, bestScore = Infinity;
      for (const [side, dy] of cands) {
        const bx = side === 'left' ? x - 6 - bw : x + 6;
        const by = y + dy - bh / 2;
        const rect = { l: bx, t: by, r: bx + bw, b: by + bh };
        const outX = Math.max(0, 4 - rect.l) + Math.max(0, rect.r - (w - 4));
        const outY = Math.max(0, 4 - rect.t) + Math.max(0, rect.b - (h - 4));
        const score = overlap(rect, avoid, 8) * 3 + overlap(rect, placed, 4) * 3
          + Math.abs(dy) * 0.6 + (side === pref ? 0 : 8)
          + outX * bh * 6 + outY * bw * 6;
        if (score < bestScore) { bestScore = score; best = { side, dy, rect }; if (score === 0) break; }
      }
      l.el.classList.remove('is-hidden');
      l.el.classList.toggle('side-left', best.side === 'left');
      l.el.style.transform = best.side === 'left'
        ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(calc(-100% + 4.5px), -50%)`
        : `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-4.5px, -50%)`;
      box.style.transform = best.dy ? `translateY(${best.dy.toFixed(1)}px)` : '';
      placed.push(best.rect);
    });
  }

  // ---------- Bucle ----------
  _tick() {
    if (this._disposed) return;
    this.raf = requestAnimationFrame(this._tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.visible) return;
    if (this._paused) {
      // En pausa solo se atiende el orbitado manual; nada de autoRotate ni animaciones.
      const ar = this.controls.autoRotate;
      this.controls.autoRotate = false;
      if (!this.camTween && this.controls.enabled) this.controls.update();
      this.controls.autoRotate = ar;
      this.updateLabels();
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this.elapsed += dt; const t = this.elapsed;

    // Tween de cámara
    if (this.camTween) {
      const tw = this.camTween;
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      const k = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - Math.pow(-2 * tw.t + 2, 3) / 2;
      this.camera.position.lerpVectors(tw.fromP, tw.toP, k);
      this.controls.target.lerpVectors(tw.fromT, tw.toT, k);
      this.camera.lookAt(this.controls.target);
      if (tw.t >= 1) { this.camTween = null; this.controls.enabled = tw.enable; if (tw.enable) this.controls.update(); }
    } else if (this.controls.enabled) {
      this.controls.update();
    }

    // Despiece animado
    if (Math.abs(this.explodeCur - this.explodeTarget) > 0.0005) {
      this.explodeCur += (this.explodeTarget - this.explodeCur) * Math.min(1, dt * 5.5);
      this.rigs.forEach(r => r.applyExplode(this.explodeCur));
    }

    this.rigs.forEach(r => r.update(dt));
    this.updateEffects(dt, t);
    if (this.onTick) this.onTick(dt, t);
    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
  }

  getRendererInfo() {
    const gl = this.renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return { renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown', width: this.width, height: this.height };
  }

  dispose() {
    this._disposed = true; cancelAnimationFrame(this.raf);
    this.ro.disconnect(); this.io.disconnect();
    document.removeEventListener('visibilitychange', this._onVis);
    this.stage.removeEventListener('pointerdown', this._onStageDown, true);
    this.clearContent();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.envTex) this.envTex.dispose();
  }
}
