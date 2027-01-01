// Motor 3D compartido por todos los módulos: escena, entorno, cámara orbital,
// etiquetas HTML ancladas a puntos 3D, tweens y utilidades de geometría.
import * as THREE from '../vendor/three.module.min.js';

export { THREE };

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t) => t * t * t;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/*  Entorno (IBL) procedural para metales                               */
/* ------------------------------------------------------------------ */

function buildEnvScene() {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(34, 20, 34),
    new THREE.MeshBasicMaterial({ color: 0x111924, side: THREE.BackSide })
  );
  s.add(room);
  const panel = (w, h, r, g, b, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    );
    m.material.color.setRGB(r, g, b);
    m.position.set(...pos);
    m.rotation.set(...rot);
    s.add(m);
    return m;
  };
  // Techo: softbox principal
  panel(13, 10, 5.4, 5.2, 4.9, [0, 9.6, 0], [Math.PI / 2, 0, 0]);
  // Laterales: ámbar cálido (izq.) y azul frío (der.)
  panel(9, 6, 4.0, 2.5, 1.1, [-16, 2, 1], [0, Math.PI / 2, 0]);
  panel(8, 7, 1.0, 2.3, 3.6, [16, 1.5, -1], [0, -Math.PI / 2, 0]);
  // Frontal y trasera
  panel(9, 3.2, 1.9, 2.0, 2.2, [0, 3, 16], [0, Math.PI, 0]);
  panel(10, 4, 0.8, 0.75, 0.65, [0, 2.5, -16], [0, 0, 0]);
  // Suelo oscuro
  panel(24, 24, 0.05, 0.06, 0.08, [0, -9.6, 0], [-Math.PI / 2, 0, 0]);
  return s;
}

/* ------------------------------------------------------------------ */
/*  Cámara orbital propia (sin dependencias externas)                   */
/* ------------------------------------------------------------------ */

class OrbitCam {
  constructor(camera, dom, { target, position, minRadius = 1.2, maxRadius = 60, minPhi = 0.15, maxPhi = Math.PI - 0.12 }) {
    this.camera = camera;
    this.dom = dom;
    this.minRadius = minRadius;
    this.maxRadius = maxRadius;
    this.minPhi = minPhi;
    this.maxPhi = maxPhi;
    this.autoRotate = false;
    this.autoRotateSpeed = 0.22;
    this.enabled = true;
    this.target = target.clone();
    this.goalTarget = target.clone();

    const off = new THREE.Vector3().subVectors(position, target);
    const sph = new THREE.Spherical().setFromVector3(off);
    this.theta = this.goalTheta = sph.theta;
    this.phi = this.goalPhi = clamp(sph.phi, minPhi, maxPhi);
    this.radius = this.goalRadius = clamp(sph.radius, minRadius, maxRadius);

    this.pointers = new Map();
    this.mode = null;
    this.pinch = null;
    this._right = new THREE.Vector3();
    this._up = new THREE.Vector3();

    this._onDown = (e) => this._pointerDown(e);
    this._onMove = (e) => this._pointerMove(e);
    this._onUp = (e) => this._pointerUp(e);
    this._onWheel = (e) => this._wheel(e);
    this._onCtx = (e) => e.preventDefault();
    dom.addEventListener('pointerdown', this._onDown);
    dom.addEventListener('pointermove', this._onMove);
    dom.addEventListener('pointerup', this._onUp);
    dom.addEventListener('pointercancel', this._onUp);
    dom.addEventListener('wheel', this._onWheel, { passive: false });
    dom.addEventListener('contextmenu', this._onCtx);
    dom.style.touchAction = 'none';
  }

  _pointerDown(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'mouse' && e.button > 2) return;
    this.dom.setPointerCapture?.(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) {
      this.mode = e.button === 2 || e.shiftKey ? 'pan' : 'rotate';
    } else if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.mode = 'pinch';
      this.pinch = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        radius: this.goalRadius,
        target: this.goalTarget.clone(),
      };
    }
    this.dom.classList.add('is-dragging');
  }

  _pointerMove(e) {
    if (!this.pointers.has(e.pointerId)) return;
    const p = this.pointers.get(e.pointerId);
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.mode === 'rotate' && this.pointers.size === 1) {
      this.goalTheta -= dx * 0.0058;
      this.goalPhi = clamp(this.goalPhi - dy * 0.0058, this.minPhi, this.maxPhi);
    } else if (this.mode === 'pan' && this.pointers.size === 1) {
      this._pan(dx, dy);
    } else if (this.mode === 'pinch' && this.pointers.size === 2 && this.pinch) {
      const [a, b] = [...this.pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      this.goalRadius = clamp((this.pinch.radius * this.pinch.dist) / dist, this.minRadius, this.maxRadius);
      this.goalTarget.copy(this.pinch.target);
      this._pan(mx - this.pinch.mx, my - this.pinch.my);
    }
  }

  _pointerUp(e) {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 0) {
      this.mode = null;
      this.pinch = null;
      this.dom.classList.remove('is-dragging');
    } else if (this.pointers.size === 1) {
      const only = [...this.pointers.values()][0];
      this.mode = 'rotate';
      this.pinch = null;
      this._lastTap = only;
    }
  }

  _wheel(e) {
    if (!this.enabled) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 28 : 1;
    this.goalRadius = clamp(this.goalRadius * Math.exp(e.deltaY * k * 0.0011), this.minRadius, this.maxRadius);
  }

  _pan(dx, dy) {
    const h = this.dom.clientHeight || 600;
    const scale = (2 * this.goalRadius * Math.tan((this.camera.fov * Math.PI) / 360)) / h;
    this._right.setFromMatrixColumn(this.camera.matrix, 0);
    this._up.setFromMatrixColumn(this.camera.matrix, 1);
    this.goalTarget.addScaledVector(this._right, -dx * scale);
    this.goalTarget.addScaledVector(this._up, dy * scale);
  }

  flyTo(position, target, { immediate = false } = {}) {
    const tgt = target ? target.clone() : this.goalTarget.clone();
    const off = new THREE.Vector3().subVectors(position, tgt);
    const sph = new THREE.Spherical().setFromVector3(off);
    const theta = sph.theta;
    const phi = clamp(sph.phi, this.minPhi, this.maxPhi);
    const radius = clamp(sph.radius, this.minRadius, this.maxRadius);
    if (immediate) {
      this.theta = this.goalTheta = theta;
      this.phi = this.goalPhi = phi;
      this.radius = this.goalRadius = radius;
      this.target.copy(tgt);
      this.goalTarget.copy(tgt);
    } else {
      // elige el equivalente más cercano en theta para girar por el lado corto
      let th = theta;
      while (th - this.goalTheta > Math.PI) th -= TAU;
      while (th - this.goalTheta < -Math.PI) th += TAU;
      this.goalTheta = th;
      this.goalPhi = phi;
      this.goalRadius = radius;
      this.goalTarget.copy(tgt);
    }
  }

  update(dt, allowAuto = true) {
    if (allowAuto && this.autoRotate) this.goalTheta += this.autoRotateSpeed * dt;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 8);
    this.theta += (this.goalTheta - this.theta) * k;
    this.phi += (this.goalPhi - this.phi) * k;
    this.radius += (this.goalRadius - this.radius) * k;
    this.target.lerp(this.goalTarget, k);
    const sp = Math.sin(this.phi);
    this.camera.position.set(
      this.target.x + this.radius * sp * Math.sin(this.theta),
      this.target.y + this.radius * Math.cos(this.phi),
      this.target.z + this.radius * sp * Math.cos(this.theta)
    );
    this.camera.lookAt(this.target);
  }

  dispose() {
    const dom = this.dom;
    dom.removeEventListener('pointerdown', this._onDown);
    dom.removeEventListener('pointermove', this._onMove);
    dom.removeEventListener('pointerup', this._onUp);
    dom.removeEventListener('pointercancel', this._onUp);
    dom.removeEventListener('wheel', this._onWheel);
    dom.removeEventListener('contextmenu', this._onCtx);
  }
}

/* ------------------------------------------------------------------ */
/*  Geometría: fusión de geometrías indexadas                           */
/* ------------------------------------------------------------------ */

export function mergeGeometries(geoms) {
  let vCount = 0;
  let iCount = 0;
  for (const g of geoms) {
    vCount += g.attributes.position.count;
    iCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(vCount * 3);
  const nor = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const idx = new Uint32Array(iCount);
  let vo = 0;
  let io = 0;
  for (const g of geoms) {
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
    const n = g.attributes.position.count;
    const gi = g.index ? g.index.array : null;
    if (gi) {
      for (let k = 0; k < gi.length; k++) idx[io + k] = gi[k] + vo;
      io += gi.length;
    } else {
      for (let k = 0; k < n; k++) idx[io + k] = k + vo;
      io += n;
    }
    vo += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  out.computeBoundingBox();
  return out;
}

/** Tubo a lo largo de una polilínea (Catmull-Rom centrípeta). */
export function tubeFromPoints(points, radius, tubular = 64, radial = 6, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.TubeGeometry(curve, tubular, radius, radial, closed);
}

/** Caja con esquinas redondeadas en el plano XY, extruida en Z. */
export function roundedPlate(w, h, depth, r = 0.12, bevel = 0.04) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/*  Escena                                                              */
/* ------------------------------------------------------------------ */

export function createStage(canvas, opts = {}) {
  const {
    fov = 40,
    position = [7, 4.5, 10],
    target = [0, 0, 0],
    floor = true,
    floorY = -2.4,
    autoRotate = false,
    autoRotateSpeed = 0.22,
    shadow = true,
    exposure = 1.05,
    minRadius = 1.2,
    maxRadius = 60,
  } = opts;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    const wrap = canvas.parentElement;
    if (wrap) {
      wrap.classList.add('no-webgl');
      const msg = document.createElement('div');
      msg.className = 'webgl-fallback';
      msg.innerHTML = '<strong>No se pudo iniciar WebGL.</strong><span>El navegador o la tarjeta gráfica no soportan esta vista 3D. Los paneles de teoría y las tablas siguen disponibles.</span>';
      wrap.appendChild(msg);
    }
    throw err;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = !!shadow;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = buildEnvScene();
  const envRT = pmrem.fromScene(envScene, 0.035);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 300);
  camera.position.set(...position);

  const hemi = new THREE.HemisphereLight(0xbcd6ff, 0x1b140d, 0.35);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff0da, 2.2);
  key.position.set(6, 10, 7);
  if (shadow) {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 42;
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.03;
  }
  scene.add(key);
  scene.add(key.target);
  const rim = new THREE.DirectionalLight(0x74d2ff, 1.15);
  rim.position.set(-7, 5, -6);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffb066, 0.4);
  fill.position.set(-5, -1, 7);
  scene.add(fill);

  let floorMesh = null;
  let grid = null;
  if (floor) {
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x060a10, roughness: 1, metalness: 0 });
    floorMat.envMapIntensity = 0.25;
    floorMesh = new THREE.Mesh(new THREE.CircleGeometry(30, 72), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = floorY;
    floorMesh.receiveShadow = !!shadow;
    scene.add(floorMesh);
    grid = new THREE.PolarGridHelper(17, 12, 6, 72, 0x22354a, 0x101a26);
    grid.position.y = floorY + 0.012;
    grid.material.transparent = true;
    grid.material.opacity = 0.42;
    grid.material.depthWrite = false;
    scene.add(grid);
  }

  const controls = new OrbitCam(camera, canvas, {
    target: new THREE.Vector3(...target),
    position: new THREE.Vector3(...position),
    minRadius,
    maxRadius,
  });
  controls.autoRotate = autoRotate;
  controls.autoRotateSpeed = autoRotateSpeed;

  /* ---------- etiquetas HTML ---------- */
  const wrap = canvas.parentElement;
  let tagLayer = wrap ? wrap.querySelector('.tags') : null;
  if (wrap && !tagLayer) {
    tagLayer = document.createElement('div');
    tagLayer.className = 'tags';
    wrap.appendChild(tagLayer);
  }
  const tags = [];
  const _v = new THREE.Vector3();
  let W = 1;
  let H = 1;

  function addTag(text, anchor, { tone = 'amber', dx = 0, dy = 0, visible = true } = {}) {
    const el = document.createElement('div');
    el.className = `tag tag--${tone}`;
    const dot = document.createElement('i');
    dot.className = 'tag-dot';
    const span = document.createElement('span');
    span.className = 'tag-txt';
    span.textContent = text;
    el.append(dot, span);
    tagLayer?.appendChild(el);
    const handle = {
      el,
      visible,
      dx,
      dy,
      anchor,
      setText(t) {
        span.textContent = t;
      },
      setVisible(v) {
        handle.visible = !!v;
        el.style.display = handle.visible ? '' : 'none';
      },
      setTone(t) {
        el.className = `tag tag--${t}`;
      },
      setOffset(x, y) {
        handle.dx = x;
        handle.dy = y;
      },
      setAnchor(a) {
        handle.anchor = a;
      },
      remove() {
        el.remove();
        const i = tags.indexOf(handle);
        if (i >= 0) tags.splice(i, 1);
      },
    };
    tags.push(handle);
    return handle;
  }

  function updateTags() {
    if (!tagLayer) return;
    const visible = [];
    for (const t of tags) {
      if (!t.visible || t.anchor == null) continue;
      let a = t.anchor;
      if (typeof a === 'function') a = a(_v);
      else if (a.isObject3D) a.getWorldPosition(_v);
      else _v.copy(a);
      _v.project(camera);
      const on = _v.z > -1 && _v.z < 1;
      if (!on) {
        t.el.style.display = 'none';
        continue;
      }
      t.el.style.display = '';
      visible.push({
        t,
        x: (_v.x * 0.5 + 0.5) * W + t.dx,
        y: (-_v.y * 0.5 + 0.5) * H + t.dy,
        w: t.el.offsetWidth,
        h: t.el.offsetHeight,
      });
    }
    // mantener cada etiqueta dentro del escenario (importante en móvil)
    const pad = 6;
    const clampY = (p) => {
      p.y = Math.max(p.h / 2 + pad, Math.min(H - p.h / 2 - pad, p.y));
    };
    for (const p of visible) {
      p.x = Math.max(pad, Math.min(W - p.w - pad, p.x));
      clampY(p);
    }
    // separar etiquetas que se solapan (escenarios pequeños con muchas etiquetas)
    const gap = 4;
    for (let iter = 0; iter < 14; iter++) {
      let moved = false;
      for (let i = 0; i < visible.length; i++) {
        const a = visible[i];
        for (let j = i + 1; j < visible.length; j++) {
          const b = visible[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          if (ox <= 0) continue;
          const oy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
          if (oy + gap <= 0) continue;
          const dir = b.y >= a.y ? 1 : -1;
          const shift = (oy + gap) / 2 + 0.5;
          a.y -= dir * shift;
          b.y += dir * shift;
          clampY(a);
          clampY(b);
          moved = true;
        }
      }
      if (!moved) break;
    }
    for (const p of visible) {
      p.t.el.style.left = `${p.x.toFixed(1)}px`;
      p.t.el.style.top = `${p.y.toFixed(1)}px`;
    }
  }

  /* ---------- bucle, tweens y tamaño ---------- */
  const updaters = [];
  const tweens = [];
  let raf = 0;
  let running = false;
  let paused = false;
  let last = performance.now();
  let elapsed = 0;
  let inView = true;
  const resumeFns = [];

  const applySize = (w, h) => {
    W = w;
    H = h;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };

  const resize = () => {
    const w = Math.max(2, canvas.clientWidth || wrap?.clientWidth || 640);
    const h = Math.max(2, canvas.clientHeight || wrap?.clientHeight || 400);
    if (w === W && h === H) return;
    applySize(w, h);
  };

  const resync = () => {
    const w = Math.max(2, canvas.clientWidth || wrap?.clientWidth || 640);
    const h = Math.max(2, canvas.clientHeight || wrap?.clientHeight || 400);
    applySize(w, h);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(wrap || canvas);
  resize();

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 }
  );
  io.observe(canvas);

  function tween({ from = 0, to = 1, dur = 0.6, delay = 0, ease = easeInOut, update, complete }) {
    const tw = { t: -delay, from, to, dur: Math.max(0.001, dur), ease, update, complete, dead: false };
    tweens.push(tw);
    return {
      cancel() {
        tw.dead = true;
      },
    };
  }

  function after(delay, fn) {
    return tween({ dur: 0.001, delay, update: () => {}, complete: fn });
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!inView) return;
    if (paused) {
      controls.update(dt, false);
      updateTags();
      renderer.render(scene, camera);
      return;
    }
    elapsed += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      if (tw.dead) {
        tweens.splice(i, 1);
        continue;
      }
      tw.t += dt;
      if (tw.t < 0) continue;
      const k = clamp(tw.t / tw.dur, 0, 1);
      tw.update?.(lerp(tw.from, tw.to, tw.ease(k)), k);
      if (k >= 1) {
        tw.dead = true;
        tweens.splice(i, 1);
        tw.complete?.();
      }
    }
    for (const fn of updaters) fn(dt, elapsed);
    controls.update(dt, true);
    updateTags();
    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function setPaused(value) {
    const next = !!value;
    if (next === paused) return;
    paused = next;
    if (!paused) {
      last = performance.now();
      for (const fn of resumeFns.slice()) {
        try { fn(); } catch (e) { console.warn('[engine] onResume', e); }
      }
    }
  }

  function onResume(fn) {
    if (typeof fn !== 'function') return () => {};
    resumeFns.push(fn);
    return () => {
      const i = resumeFns.indexOf(fn);
      if (i >= 0) resumeFns.splice(i, 1);
    };
  }

  function flyToObject(obj, { pad = 1.25, dir = [0.55, 0.35, 1], immediate = false, targetOffset = null } = {}) {
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const aspect = Math.max(0.45, W / H);
    const vfov = (camera.fov * Math.PI) / 180;
    const fitH = sphere.radius / Math.sin(vfov / 2);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const fitW = sphere.radius / Math.sin(hfov / 2);
    const r = Math.max(fitH, fitW) * pad;
    const d = new THREE.Vector3(...dir).normalize();
    const tgt = sphere.center.clone();
    if (targetOffset) tgt.add(targetOffset);
    controls.flyTo(tgt.clone().addScaledVector(d, r), tgt, { immediate });
  }

  function dispose() {
    stop();
    resumeFns.length = 0;
    if (wrap && wrap.__stage === api) delete wrap.__stage;
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    canvas.classList.remove('is-dragging');
    scene.traverse((o) => {
      if (o.isMesh || o.isLine || o.isPoints) {
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          for (const key of Object.keys(m)) {
            const val = m[key];
            if (val && val.isTexture) val.dispose();
          }
          m.dispose?.();
        }
      }
    });
    envRT.dispose();
    renderer.dispose();
    for (const t of tags) t.el.remove();
    tags.length = 0;
    tagLayer?.replaceChildren();
  }

  const api = {
    THREE,
    scene,
    camera,
    renderer,
    controls,
    key,
    rim,
    floorMesh,
    grid,
    get size() {
      return { w: W, h: H };
    },
    get elapsed() {
      return elapsed;
    },
    get paused() {
      return paused;
    },
    add(obj) {
      scene.add(obj);
      return obj;
    },
    remove(obj) {
      scene.remove(obj);
    },
    onFrame(fn) {
      updaters.push(fn);
      return () => {
        const i = updaters.indexOf(fn);
        if (i >= 0) updaters.splice(i, 1);
      };
    },
    onResume,
    addTag,
    tween,
    after,
    start,
    stop,
    setPaused,
    resize,
    resync,
    flyToObject,
    dispose,
  };
  if (wrap) wrap.__stage = api;
  return api;
}

/** Libera geometrías y materiales de un subárbol (para reconstrucciones). */
export function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.isMesh || o.isLine || o.isPoints) {
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        for (const key of Object.keys(m)) {
          const val = m[key];
          if (val && val.isTexture) val.dispose();
        }
        m.dispose?.();
      }
    }
  });
  obj.parent?.remove(obj);
}

export function makeSteel(THREE, color = 0xc3cbd6, roughness = 0.3, metalness = 0.92) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
