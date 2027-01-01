import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createElevator } from './elevator.js';
import { MODELS, STRUCTURE_COLORS, CEILINGS } from './data.js';

const DEG = Math.PI / 180;
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export class Hero3D {
  constructor(canvas, els = {}) {
    this.canvas = canvas;
    this.frame = canvas.parentElement;
    this.els = els;
    this.visible = true;
    this._disposed = false;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = renderer;

    const scene = new THREE.Scene(); this.scene = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    this.envTex = pmrem.fromScene(room, 0.04).texture; room.dispose && room.dispose(); pmrem.dispose();
    scene.environment = this.envTex; scene.environmentIntensity = 1.0;

    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60);
    this.camera = camera;
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.07;
    controls.enableZoom = false; controls.enablePan = false;
    controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.55;
    controls.minPolarAngle = Math.PI * 0.3; controls.maxPolarAngle = Math.PI * 0.52;
    controls.target.set(0, 2.72, 0);
    this.controls = controls;

    scene.add(new THREE.HemisphereLight('#dce9ff', '#1a1510', 0.62));
    const key = new THREE.DirectionalLight('#fff1de', 2.7);
    key.position.set(5, 10, 8); key.castShadow = true; key.shadow.mapSize.set(1536, 1536);
    key.shadow.camera.near = 1; key.shadow.camera.far = 30; key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 8; key.shadow.camera.bottom = -3;
    key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; scene.add(key);
    const fill = new THREE.DirectionalLight('#84b4ff', 0.95); fill.position.set(-6, 4, 4); scene.add(fill);
    const rim = new THREE.DirectionalLight('#ffc174', 1.45); rim.position.set(-3, 7, -7); scene.add(rim);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: '#10141b', roughness: 0.68, metalness: 0.3 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.115; ground.receiveShadow = true; scene.add(ground);
    // Anillo escénico
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: '#d99a2b', transparent: true, opacity: 0.55 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = -0.1; scene.add(ring);

    const rig = createElevator({
      model: MODELS.pve37, stops: 2, format: 'cabezal', compact: false, slabs: false, plan: false,
      color: STRUCTURE_COLORS.find(c => c.id === 'gris-azulado'), ceiling: CEILINGS[0], floor: 'metallic', led: true, slabSize: 2.6
    });
    // El modelo del hero lleva el aro dorado de marca
    rig.materials.matStructure.color.set('#7d8794');
    scene.add(rig.root); this.rig = rig;

    // Cámara de baja presión sobre la cabina
    const zoneMat = new THREE.MeshBasicMaterial({ color: '#3aa5ff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
    this.zone = new THREE.Mesh(new THREE.CylinderGeometry(rig.Rg - 0.012, rig.Rg - 0.012, 1, 64, 1, true), zoneMat);
    this.zone.renderOrder = 4; scene.add(this.zone);
    // Puntos de aire
    const N = 70; const pos = new Float32Array(N * 3); this.pPts = [];
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < N; i++) this.pPts.push({ a: rnd() * 6.283, r: 0.2 + rnd() * 0.75, t: rnd(), sp: 0.5 + rnd() * 0.8, sw: 0.6 + rnd() * 1.2 });
    const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: '#66c6ff', size: 0.045, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
    this.points = new THREE.Points(pGeo, pMat); this.points.frustumCulled = false; scene.add(this.points);
    this.pPos = pos; this.pGeo = pGeo;

    this.reduced = reduced;
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(this.frame);
    this.io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting && !document.hidden; }, { rootMargin: '40px' }); this.io.observe(this.frame);
    this.onVis = () => { if (document.hidden) this.visible = false; };
    document.addEventListener('visibilitychange', this.onVis);
    this.resize(); this.reframe(true);
    this._tick = this._tick.bind(this);
    this.raf = requestAnimationFrame(this._tick);
  }

  resize() {
    const w = this.frame.clientWidth, h = this.frame.clientHeight;
    if (w < 20 || h < 20) return;
    this.width = w; this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.reframe(false);
  }

  reframe(initial) {
    const a = this.camera.aspect;
    const t = Math.tan((this.camera.fov * DEG) / 2);
    const halfH = 2.98, halfW = Math.max(this.rig.R * 2.2, 1.18);
    const d = Math.max(halfH / t, halfW / (t * Math.max(a, 0.55))) * 1.04;
    const target = this.controls.target;
    let dir = new THREE.Vector3(0.42, 0.12, 0.9).normalize();
    if (!initial) dir = this.camera.position.clone().sub(target).normalize();
    this.camera.position.copy(target).addScaledVector(dir, d);
    this.camera.lookAt(target);
    this.controls.update();
  }

  _tick() {
    if (this._disposed) return;
    this.raf = requestAnimationFrame(this._tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.visible) return;
    this.elapsed += dt * (this.reduced ? 0.3 : 1);
    const t = this.elapsed;
    const rig = this.rig;

    // Ciclo de viaje: 15 s (subida, pausa, bajada, pausa)
    const cycle = 16; const ph = (t % cycle) / cycle;
    let p;
    if (ph < 0.38) p = smooth(ph / 0.38);
    else if (ph < 0.5) p = 1;
    else if (ph < 0.88) p = 1 - smooth((ph - 0.5) / 0.38);
    else p = 0;
    const y = rig.levels[0] + (rig.levels[1] - rig.levels[0]) * p;
    rig.setCabinY(y);
    rig.setDoorOpen((ph > 0.89 || ph < 0.09));
    rig.update(dt);

    // Zona de baja presión
    const zBottom = y + rig.intH + 0.1, zTop = rig.topY - 0.08;
    const zh = Math.max(0.1, zTop - zBottom);
    this.zone.scale.y = zh; this.zone.position.y = zBottom + zh / 2;
    this.zone.material.opacity = 0.08 + 0.1 * (0.6 + 0.4 * Math.sin(t * 1.4));

    // Partículas
    const pos = this.pPos;
    for (let i = 0; i < this.pPts.length; i++) {
      const p0 = this.pPts[i];
      p0.t += p0.sp * dt * 0.3; if (p0.t > 1) p0.t -= 1;
      p0.a += p0.sw * dt * 0.35;
      const tt = p0.t; const rr = rig.Rg * 0.8 * p0.r * (1 - 0.5 * tt);
      pos[i * 3] = Math.sin(p0.a) * rr; pos[i * 3 + 1] = zBottom + tt * zh; pos[i * 3 + 2] = Math.cos(p0.a) * rr;
    }
    this.pGeo.attributes.position.needsUpdate = true;

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    // HUD del hero (indicador cualitativo: los documentos no publican una curva de presión)
    if (this.els.pressure) {
      const movingUp = ph < 0.38 && p > 0.02, movingDown = ph >= 0.5 && ph < 0.88 && p < 0.98;
      this.els.pressure.textContent = movingUp ? 'Baja presión ↑' : movingDown ? 'Entra aire ↓' : p > 0.96 ? 'Vacío · cabina arriba' : 'En reposo';
      if (this.els.gauge) this.els.gauge.style.width = `${14 + 82 * p}%`;
      if (this.els.floor) this.els.floor.textContent = p > 0.96 && !movingDown ? 'Cabina · planta 02' : p < 0.04 && !movingUp ? 'Cabina · planta 01' : (movingUp ? 'Cabina · subiendo ↑' : 'Cabina · bajando ↓');
    }
  }

  dispose() {
    this._disposed = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect();
    document.removeEventListener('visibilitychange', this.onVis);
    this.rig.dispose(); this.controls.dispose(); this.renderer.dispose(); this.envTex.dispose();
  }
}
