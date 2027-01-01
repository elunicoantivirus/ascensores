// Modelos 3D procedurales del catálogo W+W (parte D, secciones 1–5):
// chapa perforada, revestimiento de contrapeso, tela metálica, soporte de
// mantenimiento, faldón universal y encoder de árbol hueco.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate, circle, perfMaterial, glow, pulse } from './models_kit2.js';

/* ================================================================== */
/*  11 · Chapa perforada de aluminio (pp. 22–23)                       */
/* ================================================================== */

export function buildPerforated() {
  const g = new THREE.Group();
  const frameMat = M(0x5b6672, 0.5, 0.72);
  const alu = 0xb8c3ce;

  // bastidor de fondo con montantes
  g.add(box(0.12, 4.3, 0.14, frameMat, { pos: [-2.05, -0.1, -0.18] }));
  g.add(box(0.12, 4.3, 0.14, frameMat, { pos: [2.05, -0.1, -0.18] }));
  g.add(box(4.22, 0.12, 0.14, frameMat, { pos: [0, 1.98, -0.18] }));
  g.add(box(4.22, 0.12, 0.14, frameMat, { pos: [0, -2.18, -0.18] }));
  g.add(box(4.9, 0.08, 1.5, M(0x212a34, 0.86, 0.1), { pos: [0, -2.32, 0] }));

  // polea de contexto asomando entre las dos chapas
  const pulleyMat = M(0x4d5866, 0.42, 0.86);
  const pulley = cyl(0.72, 0.72, 0.22, pulleyMat, { pos: [0.02, 0.2, -0.62], rot: [Math.PI / 2, 0, 0] }, 48);
  g.add(pulley);
  g.add(cyl(0.62, 0.62, 0.26, M(0x0d1219, 0.7, 0.3), { pos: [0.02, 0.2, -0.62], rot: [Math.PI / 2, 0, 0] }, 40));
  [-0.4, -0.2, 0, 0.2, 0.4].forEach((r) => {
    g.add(box(0.035, 1.38, 0.3, M(0x9aa6b4, 0.34, 0.92), { pos: [0.02, 0.2, -0.62], rot: [0, 0, r] }));
  });

  // dos chapas de aluminio perforadas (agujeros 8 × 8 mm, trama 12 mm)
  const matL = perfMaterial(alu, { cols: 7, rows: 10, hole: '#0a0f16', roughness: 0.4, metalness: 0.78, side: THREE.DoubleSide });
  const matR = perfMaterial(alu, { cols: 7, rows: 10, hole: '#0a0f16', roughness: 0.4, metalness: 0.78, side: THREE.DoubleSide });
  const panelL = box(1.72, 2.9, 0.055, matL, { pos: [-0.92, 0.02, 0.02] });
  const panelR = box(1.72, 2.9, 0.055, matR, { pos: [0.92, 0.02, 0.02] });
  g.add(panelL, panelR);
  // marcos perimetrales de cada chapa
  const edgeMat = M(0x8e9aa7, 0.4, 0.82);
  [-0.92, 0.92].forEach((cx) => {
    g.add(box(1.76, 0.05, 0.075, edgeMat, { pos: [cx, 1.475, 0.02] }));
    g.add(box(1.76, 0.05, 0.075, edgeMat, { pos: [cx, -1.425, 0.02] }));
    g.add(box(0.05, 2.95, 0.075, edgeMat, { pos: [cx - 0.855, 0.02, 0.02] }));
    g.add(box(0.05, 2.95, 0.075, edgeMat, { pos: [cx + 0.855, 0.02, 0.02] }));
  });

  // escuadras galvanizadas 28 × 28 mm (varias a la derecha)
  const galv = M(0xb7c2cd, 0.38, 0.86);
  [-0.95, -0.35, 0.25, 0.85].forEach((y) => {
    g.add(box(0.42, 0.11, 0.05, galv, { pos: [1.94, y, 0.06] }));
    g.add(box(0.11, 0.42, 0.05, galv, { pos: [2.12, y + 0.16, 0.06] }));
    g.add(cyl(0.035, 0.035, 0.055, M(0xe4eaf1, 0.28, 0.95), { pos: [1.82, y, 0.085], rot: [Math.PI / 2, 0, 0] }, 12));
  });
  // placa de conexión de 60 mm
  g.add(roundedBox(0.4, 0.72, 0.045, 0.04, M(0xc7d1db, 0.36, 0.85), { pos: [-1.9, -0.45, 0.06] }));
  [0.28, 0.62].forEach((x) => {
    g.add(cyl(0.035, 0.035, 0.055, M(0xe4eaf1, 0.28, 0.95), { pos: [-1.9 + x - 0.28, -0.25, 0.09], rot: [Math.PI / 2, 0, 0] }, 12));
  });

  // marca de inspección: el paso de aire se visualiza con un halo que cruza la chapa
  const sweepMat = glow(0x69d4ff, 0.35, { transparent: true, opacity: 0.35 });
  const sweep = box(1.5, 0.05, 0.02, sweepMat, { pos: [-0.92, -1.1, 0.075], cast: false });
  g.add(sweep);

  return {
    group: g,
    frame: { dir: [0.32, 0.2, 1], pad: 1.12, targetOffset: [0, 0.02, 0] },
    tags: [
      { text: 'Agujeros 8 × 8 mm · trama 12 mm', anchor: [-0.75, 0.62, 0.1], opts: { tone: 'amber', dx: -32, dy: -26 } },
      { text: 'Aluminio t = 1 mm', anchor: [0.3, -1.18, 0.1], opts: { tone: 'plain', dx: 26, dy: 22 } },
      { text: 'Escuadra galvanizada 28 × 28 mm', anchor: [2.1, 0.6, 0.12], opts: { tone: 'teal', dx: 28, dy: -12 } },
      { text: 'Placa de conexión de 60 mm', anchor: [-1.9, 0.15, 0.12], opts: { tone: 'plain', dx: -28, dy: -10 } },
    ],
    status() {
      return 'trama 12 mm · aire sí, dedo no';
    },
    update(dt, t) {
      panelR.position.y = 0.02 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.8));
      const y = -1.15 + 2.3 * pulse(t, 0.45, -1.2);
      sweep.position.y = y;
      sweepMat.emissiveIntensity = 0.35 + 0.25 * pulse(t, 2.2);
    },
  };
}

/* ================================================================== */
/*  12 · Revestimiento universal de contrapeso (pp. 24–25)             */
/* ================================================================== */

export function buildCounterweight() {
  const g = new THREE.Group();

  // pared del hueco y suelo
  g.add(box(4.6, 4.5, 0.22, M(0x4b5560, 0.86, 0.05), { pos: [0, 0, -0.85] }));
  g.add(box(4.9, 0.1, 2.4, M(0x222a34, 0.86, 0.08), { pos: [0, -2.18, 0] }));

  // guías del contrapeso
  const railMat = M(0x7d8996, 0.36, 0.88);
  [-0.95, 0.95].forEach((x) => g.add(box(0.14, 4.1, 0.2, railMat, { pos: [x, -0.1, -0.3] })));

  // contrapeso (pila de placas que sube y baja entre las guías)
  const cw = new THREE.Group();
  const plateMat = M(0x596573, 0.46, 0.8);
  for (let i = 0; i < 9; i++) cw.add(box(1.62, 0.24, 0.34, i % 2 ? plateMat : M(0x4d5866, 0.46, 0.8), { pos: [0, -1.0 + i * 0.3, 0] }));
  cw.add(box(0.12, 3.0, 0.08, M(0x9aa6b4, 0.3, 0.92), { pos: [0, 0.15, 0.2] }));
  [0.25, -0.25].forEach((z) => {
    cw.add(roundedBox(0.5, 0.34, 0.14, 0.05, M(0x3b4652, 0.5, 0.7), { pos: [-0.95, 2.75, z - 0.3] }));
    cw.add(roundedBox(0.5, 0.34, 0.14, 0.05, M(0x3b4652, 0.5, 0.7), { pos: [0.95, 2.75, z - 0.3] }));
  });
  g.add(cw);
  const ropeMat = M(0x9ca8b5, 0.4, 0.9);
  [-0.3, 0.3].forEach((x) => g.add(cyl(0.035, 0.035, 4.4, ropeMat, { pos: [x, 0.1, -0.12] }, 10)));

  // revestimiento: 2 paneles largos (0,31 m) + 2 cortos (0,15 m), 2,2 m de alto
  const perfLong = perfMaterial(0xbfc9d3, { cols: 3, rows: 22, hole: '#0b1118', roughness: 0.42, metalness: 0.78, side: THREE.DoubleSide });
  const perfShort = perfMaterial(0xbfc9d3, { cols: 2, rows: 22, hole: '#0b1118', roughness: 0.42, metalness: 0.78, side: THREE.DoubleSide });
  const panelH = 2.2;
  const panelY = -1.68 + panelH / 2; // 300 mm sobre el suelo
  const xs = [-1.52, -1.17, -0.9, -0.71];
  xs.forEach((x, i) => {
    const w = i < 2 ? 0.31 : 0.15;
    g.add(box(w, panelH, 0.04, i < 2 ? perfLong : perfShort, { pos: [x, panelY, 0.28] }));
  });
  // 3 estribos amplios con escuadras ajustables a la pared
  const strapMat = M(0x4d5866, 0.5, 0.72);
  [-1.45, -0.58, 0.3].forEach((y) => {
    g.add(box(1.16, 0.08, 0.09, strapMat, { pos: [-1.1, y, 0.3] }));
    g.add(box(0.09, 0.08, 0.95, strapMat, { pos: [-1.68, y, -0.16] }));
    g.add(box(0.09, 0.08, 0.95, strapMat, { pos: [-0.56, y, -0.16] }));
    g.add(box(0.26, 0.16, 0.05, M(0x9aa6b4, 0.4, 0.85), { pos: [-1.68, y, -0.66] }));
    g.add(box(0.26, 0.16, 0.05, M(0x9aa6b4, 0.4, 0.85), { pos: [-0.56, y, -0.66] }));
    [-1.68, -0.56].forEach((x) => {
      g.add(cyl(0.04, 0.04, 0.06, M(0xe2e8ef, 0.28, 0.95), { pos: [x, y, 0.31], rot: [Math.PI / 2, 0, 0] }, 6));
    });
  });
  // cota de 300 mm al suelo
  g.add(box(0.035, 0.3, 0.035, M(0xf5b301, 0.45, 0.4, { emissive: 0x6b4a00, emissiveIntensity: 0.35 }), { pos: [-1.9, -1.86, 0.3] }));

  return {
    group: g,
    frame: { dir: [0.35, 0.22, 1], pad: 1.08, targetOffset: [-0.15, 0.02, 0] },
    tags: [
      { text: 'Panel largo 2,2 × 0,31 m', anchor: [-1.35, 0.92, 0.34], opts: { tone: 'amber', dx: -30, dy: -24 } },
      { text: 'Panel corto 2,2 × 0,15 m', anchor: [-0.8, -0.25, 0.34], opts: { tone: 'plain', dx: -26, dy: 20 } },
      { text: '3 estribos + escuadras ajustables', anchor: [-1.1, 1.45, 0.36], opts: { tone: 'teal', dx: 6, dy: -34 } },
      { text: '300 mm al suelo', anchor: [-1.9, -1.86, 0.34], opts: { tone: 'plain', dx: -30, dy: 20 } },
      { text: 'Contrapeso entre guías', anchor: [1.25, 0.15, 0.2], opts: { tone: 'teal', dx: 32, dy: 0 } },
    ],
    status() {
      return 'cerramiento de 2,5 m · ajuste hasta 450 × 1600 mm';
    },
    update(dt, t) {
      cw.position.y = 0.5 * Math.sin(t * 0.75);
    },
  };
}

/* ================================================================== */
/*  13 · Tela metálica y tensores (pp. 26–31)                          */
/* ================================================================== */

export function buildMesh() {
  const g = new THREE.Group();

  // textura de malla 40 × 40 mm (rejilla fina sobre fondo transparente)
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 64, 64);
  x.strokeStyle = '#c8d2dc';
  x.lineWidth = 6;
  x.strokeRect(3, 3, 58, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const meshMat = (rx, ry) => {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, color: 0xd3dce5, roughness: 0.42, metalness: 0.78 });
  };

  // postes y travesaños del hueco
  const frameMat = M(0x556170, 0.48, 0.78);
  [-2.1, 0, 2.1].forEach((px) => g.add(box(0.14, 4.2, 0.16, frameMat, { pos: [px, -0.05, 0] })));
  g.add(box(4.4, 0.12, 0.16, frameMat, { pos: [0, 1.98, 0] }));
  g.add(box(4.4, 0.12, 0.16, frameMat, { pos: [0, -2.08, 0] }));
  g.add(box(5.0, 0.08, 2.2, M(0x212a34, 0.86, 0.08), { pos: [0, -2.26, -0.2] }));

  // paños de malla (40 × 40 mm) entre postes
  const panels = [];
  [-1.05, 1.05].forEach((cx, i) => {
    const p = box(1.92, 3.7, 0.02, meshMat(19, 37), { pos: [cx, -0.05, 0.03], cast: false });
    g.add(p);
    panels.push(p);
  });
  // banda inferior de malla 30 × 30 mm (más tupida: permite 120 mm)
  const fine = box(1.92, 0.48, 0.02, meshMat(32, 8), { pos: [1.05, -1.72, 0.05], cast: false });
  g.add(fine);

  // alambre tensor Ø 3 mm en el borde derecho + tensor 007606
  const wireMat = M(0xaeb9c6, 0.34, 0.92);
  g.add(cyl(0.028, 0.028, 3.7, wireMat, { pos: [2.02, -0.05, 0.1] }, 10));
  const tensor = new THREE.Group();
  tensor.position.set(2.02, 1.55, 0.1);
  tensor.add(cyl(0.085, 0.085, 0.5, M(0x9aa6b4, 0.36, 0.88), {}, 18));
  tensor.add(cyl(0.055, 0.055, 0.7, M(0xdde4eb, 0.3, 0.95), { pos: [0, 0, 0] }, 10));
  tensor.add(torus(0.085, 0.028, M(0x7c8896, 0.4, 0.85), { pos: [0, 0.32, 0], rot: [Math.PI / 2, 0, 0] }, 8, 24));
  tensor.add(torus(0.085, 0.028, M(0x7c8896, 0.4, 0.85), { pos: [0, -0.32, 0], rot: [Math.PI / 2, 0, 0] }, 8, 24));
  g.add(tensor);

  // ganchos de fijación (kit 052000) y amarre
  [0.85, -0.85].forEach((gy) => g.add(cyl(0.035, 0.035, 0.42, M(0xd9e0e7, 0.3, 0.95), { pos: [0, gy, 0.12], rot: [Math.PI / 2, 0, 0] }, 10)));

  // parte móvil (borde de cabina) que oscila dejando la holgura mínima
  const moving = box(0.3, 3.9, 0.5, M(0xe0a100, 0.5, 0.4, { emissive: 0x4a3200, emissiveIntensity: 0.25 }), { pos: [-2.42, -0.05, -0.25] });
  g.add(moving);
  // galga de holgura
  const gauge = box(0.24, 0.05, 0.04, glow(0x5fe08f, 1.0), { pos: [-2.12, 0.9, 0.2], cast: false });
  g.add(gauge);
  g.add(box(0.035, 0.36, 0.035, M(0x5fe08f, 0.5, 0.3, { emissive: 0x1e6b3d, emissiveIntensity: 0.5 }), { pos: [-2.24, 0.9, 0.2] }));

  return {
    group: g,
    frame: { dir: [0.28, 0.18, 1], pad: 1.12, targetOffset: [-0.1, 0, 0] },
    tags: [
      { text: 'Malla 40 × 40 mm · rollos de 25 m', anchor: [0.55, 1.1, 0.08], opts: { tone: 'amber', dx: 26, dy: -24 } },
      { text: 'Holgura ≥ 200 mm (malla 40 × 40)', anchor: [-2.24, 0.52, 0.22], opts: { tone: 'teal', dx: -28, dy: 22 } },
      { text: 'Malla 30 × 30: ≥ 120 mm', anchor: [1.3, -1.72, 0.1], opts: { tone: 'plain', dx: 28, dy: 20 } },
      { text: 'Tensor 007606 · alambre Ø 3 mm', anchor: [2.06, 1.95, 0.18], opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: 'Parte móvil', anchor: [-2.46, -1.15, 0.02], opts: { tone: 'plain', dx: -24, dy: 18 } },
    ],
    status() {
      return 'malla 40 × 40 · holgura mínima 200 mm';
    },
    update(dt, t) {
      moving.position.x = -2.48 + 0.06 * Math.sin(t * 1.2);
      tensor.rotation.y = 0.25 * Math.sin(t * 0.9);
      panels.forEach((p, i) => {
        p.position.z = 0.03 + 0.008 * Math.sin(t * 5 + i * 1.7);
      });
      gauge.material.emissiveIntensity = 0.7 + 0.5 * pulse(t, 3);
    },
  };
}

/* ================================================================== */
/*  14 · Soporte de mantenimiento (pp. 36–37)                          */
/* ================================================================== */

export function buildMaintSupport() {
  const g = new THREE.Group();

  // guía y pared
  g.add(box(0.16, 4.5, 0.22, M(0x76838f, 0.38, 0.86), { pos: [0.95, -0.05, -0.1] }));
  g.add(box(3.6, 4.5, 0.16, M(0x4b5560, 0.86, 0.05), { pos: [-0.1, -0.05, -0.55] }));
  g.add(box(4.2, 0.08, 1.9, M(0x222a34, 0.86, 0.08), { pos: [-0.1, -2.26, -0.1] }));

  // carro sobre la guía
  const car = new THREE.Group();
  car.position.set(0.55, 0.35, 0);
  const steel = M(0x7c8896, 0.42, 0.85);
  car.add(box(0.56, 0.72, 0.42, M(0x4d5866, 0.46, 0.78), { pos: [0.3, 0, 0] }));
  car.add(cyl(0.08, 0.08, 0.1, M(0xe2e8ef, 0.28, 0.95), { pos: [0.58, 0.2, 0.16], rot: [Math.PI / 2, 0, 0] }, 6));
  car.add(cyl(0.08, 0.08, 0.1, M(0xe2e8ef, 0.28, 0.95), { pos: [0.58, -0.2, 0.16], rot: [Math.PI / 2, 0, 0] }, 6));
  g.add(car);

  // plataforma plegable (pivota en el carro)
  const plat = new THREE.Group();
  plat.position.set(0.24, 0.35, 0.1);
  const deckMat = M(0x8d99a6, 0.52, 0.72);
  plat.add(box(1.75, 0.09, 0.86, deckMat, { pos: [-0.95, 0, 0] }));
  plat.add(box(1.75, 0.12, 0.05, M(0x66727f, 0.5, 0.75), { pos: [-0.95, 0.11, 0.42] }));
  for (let i = 0; i < 6; i++) plat.add(box(0.05, 0.035, 0.8, M(0x4f5a67, 0.6, 0.65), { pos: [-0.16 - i * 0.3, 0.06, 0] }));
  // refuerzos triangulares
  plat.add(box(0.9, 0.08, 0.06, steel, { pos: [-0.45, -0.16, -0.38] }));
  plat.add(box(0.08, 0.5, 0.06, steel, { pos: [-0.06, -0.24, -0.38] }));
  // barandilla abatible
  plat.add(box(0.06, 0.85, 0.06, M(0xf5b301, 0.45, 0.4), { pos: [-1.76, 0.42, 0.38] }));
  plat.add(box(0.06, 0.85, 0.06, M(0xf5b301, 0.45, 0.4), { pos: [-0.3, 0.42, 0.38] }));
  plat.add(box(1.52, 0.055, 0.055, M(0xf5b301, 0.45, 0.4), { pos: [-1.03, 0.84, 0.38] }));
  g.add(plat);

  // perno de retención (bloquea en vertical) y dos interruptores de seguridad
  const pin = cyl(0.07, 0.07, 0.36, M(0xe2e8ef, 0.26, 0.96), { pos: [0.42, 0.36, 0.32], rot: [Math.PI / 2, 0, 0] }, 16);
  g.add(pin);
  const swV = glow(0x33d17a, 0.25);
  const swH = glow(0xf5b301, 0.25);
  g.add(box(0.24, 0.18, 0.14, M(0x2a333e, 0.6, 0.4), { pos: [0.82, 0.86, 0.02] }));
  g.add(sphere(0.055, swV, { pos: [0.82, 0.86, 0.1] }, 14));
  g.add(box(0.24, 0.18, 0.14, M(0x2a333e, 0.6, 0.4), { pos: [-0.12, 1.02, 0.02] }));
  g.add(sphere(0.055, swH, { pos: [-0.12, 1.02, 0.1] }, 14));

  // puffer obligatorio en el foso (EN 81-21 5.7.2.1)
  const puffer = new THREE.Group();
  puffer.position.set(-0.55, -1.98, 0.1);
  puffer.add(cyl(0.22, 0.26, 0.34, M(0xf5b301, 0.5, 0.35), { pos: [0, 0.17, 0] }, 24));
  puffer.add(cyl(0.16, 0.16, 0.42, M(0x222a34, 0.62, 0.4), { pos: [0, 0.55, 0] }, 20));
  puffer.add(cyl(0.24, 0.24, 0.06, M(0x161c24, 0.5, 0.5), { pos: [0, 0.78, 0] }, 24));
  g.add(puffer);

  const plate = labelPlate('SOPORTE DE MANTENIMIENTO · EN 81-21', 1.5, 0.22, { w: 900, h: 120, size: 40, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(-0.15, -0.92, -0.46);
  g.add(plate);

  return {
    group: g,
    frame: { dir: [0.32, 0.2, 1], pad: 1.12, targetOffset: [-0.25, 0.05, 0] },
    tags: [
      { text: 'Plataforma: refugio temporal EN 81-21', anchor: (v) => plat.localToWorld(v.set(-0.95, 0.12, 0.42)), opts: { tone: 'amber', dx: -24, dy: -26 } },
      { text: 'Dos interruptores de seguridad', anchor: [0.82, 0.86, 0.16], opts: { tone: 'teal', dx: 30, dy: -16 } },
      { text: 'Plegado: 140 mm de altura', anchor: [0.55, 1.35, 0.18], opts: { tone: 'plain', dx: -34, dy: -14 } },
      { text: '2000 kg por soporte · 1 m/s', anchor: [-0.55, -1.25, -0.38], opts: { tone: 'plain', dx: -34, dy: 22 } },
      { text: 'Puffer obligatorio (EN 81-21 5.7.2.1)', anchor: [-0.55, -1.2, 0.3], opts: { tone: 'teal', dx: 12, dy: 28 } },
    ],
    status() {
      return 'soporte de mantenimiento · plegable';
    },
    update(dt, t) {
      const s = 0.5 + 0.5 * Math.sin(t * 0.75 - 0.9);
      const p = Math.min(1, Math.max(0, (s - 0.12) / 0.76));
      const e = p * p * (3 - 2 * p);
      plat.rotation.z = -e * 1.52;
      swV.emissiveIntensity = p > 0.85 ? 1.8 : 0.2;
      swH.emissiveIntensity = p < 0.15 ? 1.8 : 0.2;
      pin.position.z = 0.32 - 0.14 * (p > 0.85 ? 1 : 0);
    },
  };
}

/* ================================================================== */
/*  15 · Faldón universal (pp. 52–53)                                  */
/* ================================================================== */

export function buildUniversalApron() {
  const g = new THREE.Group();

  // umbral de cabina y guías de puerta
  const sillY = 0.78;
  g.add(box(4.6, 0.2, 1.0, M(0x7a8693, 0.5, 0.76), { pos: [0, sillY, 0] }));
  g.add(box(4.6, 0.3, 0.16, M(0x3c4753, 0.55, 0.66), { pos: [0, sillY - 0.22, -0.5] }));

  // hojas de puerta corredera (contexto)
  const doorMat = M(0xaeb9c6, 0.32, 0.82);
  const leafL = roundedBox(1.5, 1.55, 0.07, 0.04, doorMat, { pos: [-0.86, sillY + 0.9, 0.38] });
  const leafR = roundedBox(1.5, 1.55, 0.07, 0.04, doorMat, { pos: [0.86, sillY + 0.9, 0.38] });
  g.add(leafL, leafR);
  [-1.5, 1.5].forEach((x) => g.add(box(0.1, 1.9, 0.1, M(0x46515f, 0.5, 0.7), { pos: [x, 1.6, 0.38] })));
  g.add(box(0.06, 0.3, 0.06, M(0x2c343d, 0.5, 0.6), { pos: [-0.22, 1.35, 0.44] }));
  g.add(box(0.06, 0.3, 0.06, M(0x2c343d, 0.5, 0.6), { pos: [0.22, 1.35, 0.44] }));

  // faldón universal siempre desplegado (chapa con dos series de taladros y junta central)
  const apron = new THREE.Group();
  apron.position.set(0, sillY - 0.1, 0.55);
  const apronMat = M(0x8e9aa7, 0.44, 0.8);
  apron.add(box(3.3, 2.05, 0.05, apronMat, { pos: [0, -1.025, 0] }));
  apron.add(box(3.34, 0.08, 0.08, M(0x6a7683, 0.46, 0.76), { pos: [0, 0.02, 0] }));
  // refuerzo inferior en L
  apron.add(box(3.3, 0.09, 0.14, M(0x6a7683, 0.46, 0.76), { pos: [0, -2.03, 0.04] }));
  // dos series de taladros (regulación de longitud en pasos de 50 mm)
  const holeMat = M(0x0c1118, 0.85, 0.1);
  [-1.15, -0.4, 0.4, 1.15].forEach((x) => {
    for (let i = 0; i < 11; i++) {
      apron.add(cyl(0.032, 0.032, 0.03, holeMat, { pos: [x, 0.78 - i * 0.15, 0.03], rot: [Math.PI / 2, 0, 0] }, 10));
      apron.add(cyl(0.022, 0.022, 0.035, holeMat, { pos: [x + 0.12, 0.78 - i * 0.15, 0.03], rot: [Math.PI / 2, 0, 0] }, 8));
    }
  });
  // chapa de ventilación complementaria (p. 53)
  const vent = roundedBox(0.95, 0.62, 0.04, 0.04, M(0x747f8c, 0.5, 0.72), { pos: [0.95, -0.72, 0.06] });
  apron.add(vent);
  for (let i = 0; i < 5; i++) apron.add(box(0.72, 0.035, 0.03, holeMat, { pos: [0.95, -0.52 - i * 0.1, 0.085] }));
  g.add(apron);

  // cinta luminosa de cota (longitud fija)
  const measure = box(3.3, 0.045, 0.03, glow(0x5fd0ff, 0.8), { pos: [0, -1.62, 0.08], cast: false });
  apron.add(measure);

  return {
    group: g,
    frame: { dir: [0.3, 0.2, 1], pad: 1.08, targetOffset: [0, 0.12, 0] },
    tags: [
      { text: 'Siempre desplegado · sin mecanismo', anchor: (v) => apron.localToWorld(v.set(-0.7, -0.15, 0.1)), opts: { tone: 'amber', dx: -30, dy: -22 } },
      { text: 'Longitud = anchura de puerta + 50 mm', anchor: [0.55, 1.42, 0.42], opts: { tone: 'teal', dx: 24, dy: -22 } },
      { text: '750–2400 mm en pasos de 50 mm', anchor: (v) => apron.localToWorld(v.set(-1.25, -1.16, 0.1)), opts: { tone: 'plain', dx: -26, dy: 20 } },
      { text: 'Chapa de ventilación (p. 53)', anchor: (v) => apron.localToWorld(v.set(1.42, -0.72, 0.1)), opts: { tone: 'plain', dx: 26, dy: 14 } },
    ],
    status() {
      return 'fijo · longitud según puerta';
    },
    update(dt, t) {
      const open = 0.5 + 0.5 * Math.sin(t * 0.9);
      leafL.position.x = -0.86 - open * 0.55;
      leafR.position.x = 0.86 + open * 0.55;
      measure.material.emissiveIntensity = 0.5 + 0.5 * pulse(t, 2.4);
    },
  };
}

/* ================================================================== */
/*  16 · Encoder de árbol hueco (p. 62)                                */
/* ================================================================== */

export function buildHollowEncoder() {
  const g = new THREE.Group();

  // eje hueco pasante (gira con el encoder)
  const shaftMat = M(0xc9d2dc, 0.24, 0.95);
  const shaft = cyl(0.34, 0.34, 3.0, shaftMat, { pos: [0, 0, 0.1], rot: [Math.PI / 2, 0, 0] }, 40);
  g.add(shaft);
  const keyway = box(0.14, 0.07, 0.9, M(0x3b4652, 0.5, 0.7), { pos: [0, 0.35, 0.65] });
  g.add(keyway);

  // rotor: disco de 4 pistas que gira dentro de la carcasa
  const rotor = new THREE.Group();
  rotor.position.set(0, 0, 0.05);
  rotor.add(cyl(0.92, 0.92, 0.16, M(0x1b222b, 0.55, 0.4), { rot: [Math.PI / 2, 0, 0] }, 56));
  // 4 pistas concéntricas (push-pull incrementales)
  const trackColors = [0xf5b301, 0x5fd0ff, 0x5fe08f, 0xff7a6b];
  trackColors.forEach((c, i) => {
    const r = 0.78 - i * 0.16;
    rotor.add(torus(r, 0.032, glow(c, 0.85), { pos: [0, 0, 0.1] }, 8, 56));
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      rotor.add(box(0.075, 0.075, 0.035, glow(c, 0.5), { pos: [Math.cos(a) * r, Math.sin(a) * r, 0.125], rot: [0, 0, a] }));
    }
  });
  rotor.add(cyl(0.2, 0.2, 0.24, M(0x46515f, 0.45, 0.82), { rot: [Math.PI / 2, 0, 0] }, 28));
  g.add(rotor);

  // carcasa estática: placa trasera, anillo frontal y cuerpo con ventana
  // (corte parcial orientado hacia la cámara para dejar ver el disco de pistas)
  const bodyMat = M(0x2b343f, 0.42, 0.55);
  g.add(cyl(1.12, 1.12, 0.08, bodyMat, { pos: [0, 0, -0.12], rot: [Math.PI / 2, 0, 0] }, 56));
  const bodyGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.46, 56, 1, true, 0.55, 1.45 * Math.PI);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.material.side = THREE.DoubleSide;
  body.position.set(0, 0, 0.16);
  body.rotation.z = 2.75; // abre la ventana hacia la cámara (+Z, algo +X)
  body.castShadow = true;
  g.add(body);
  g.add(torus(1.04, 0.08, M(0x9aa6b4, 0.36, 0.86), { pos: [0, 0, 0.4] }, 14, 56));
  g.add(cyl(0.52, 0.52, 0.32, bodyMat, { pos: [0, 0.05, 0.08], rot: [Math.PI / 2, 0, 0] }, 32));
  // brida antigiro con muesca
  g.add(roundedBox(0.42, 0.26, 0.34, 0.06, M(0xe0a100, 0.46, 0.42), { pos: [0, 1.15, 0.16] }));

  // 4 LED de canal sobre una regleta y placa superior
  g.add(box(1.3, 0.24, 0.08, M(0x141a21, 0.62, 0.4), { pos: [0, 1.2, 0.16] }));
  const leds = trackColors.map((c, i) => {
    const m = glow(c, 0.4);
    g.add(sphere(0.06, m, { pos: [-0.42 + i * 0.28, 1.2, 0.22] }, 14));
    return m;
  });
  const tagPlate = labelPlate('HOLLOW SHAFT · IP65 · 200 kHz', 1.24, 0.17, { w: 900, h: 110, size: 42, bg: '#0e141b', border: '#5fd0ff' });
  tagPlate.position.set(0, 1.42, 0.17);
  g.add(tagPlate);

  // prensaestopas y cable de 10 m
  g.add(cyl(0.17, 0.21, 0.3, M(0x77838f, 0.45, 0.8), { pos: [0.78, -0.78, 0.55], rot: [Math.PI / 2, 0.6, 0] }, 22));
  const cableMat = M(0x252c35, 0.72, 0.15);
  g.add(tube([[1.05, -1.0, 0.62], [1.4, -1.45, 0.5], [1.65, -1.85, 0.1], [1.5, -2.05, -0.5]], 0.07, cableMat, { segments: 40, radial: 10 }));

  // soporte de contexto
  g.add(box(0.12, 3.2, 0.12, M(0x5b6672, 0.5, 0.72), { pos: [-1.55, -0.4, -0.15] }));
  g.add(box(1.1, 0.12, 0.12, M(0x5b6672, 0.5, 0.72), { pos: [-1.05, 0.95, -0.15] }));

  return {
    group: g,
    frame: { dir: [0.36, 0.24, 1], pad: 1.12, targetOffset: [0.05, 0.08, 0] },
    tags: [
      { text: 'Se cala directo en el eje (árbol hueco)', anchor: [0.5, 0.45, 1.15], opts: { tone: 'amber', dx: 28, dy: -22 } },
      { text: '4 pistas push-pull incrementales', anchor: [-0.62, -0.5, 0.2], opts: { tone: 'teal', dx: -30, dy: 20 } },
      { text: 'IP65 · hasta 200 kHz', anchor: [1.12, 0.55, 0.5], opts: { tone: 'plain', dx: 28, dy: -8 } },
      { text: '4,75–30 V DC · 40 mA en vacío', anchor: [0.95, -1.35, 0.72], opts: { tone: 'plain', dx: 26, dy: 18 } },
    ],
    status() {
      return '200 kHz · 4 pistas · IP65';
    },
    update(dt, t) {
      rotor.rotation.z = t * 2.2;
      keyway.rotation.z = t * 2.2;
      leds.forEach((m, i) => {
        m.emissiveIntensity = Math.sin(t * 9 + (i * Math.PI) / 2) > 0 ? 2.0 : 0.25;
      });
    },
  };
}
