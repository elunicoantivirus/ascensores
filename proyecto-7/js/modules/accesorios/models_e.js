// Modelos 3D procedurales del catálogo W+W (parte E, secciones 6–9):
// cable plano y suspensión, caja de conexión, iluminación de puerta de piso,
// iluminación de cabina y del hueco.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate, circle, glow, pulse, framedPanel } from './models_kit2.js';

const ledMat = (color, intensity = 1.6) => glow(color, intensity);

/* ================================================================== */
/*  17 · Cable plano + suspensión (pp. 64–69)                          */
/* ================================================================== */

export function buildSuspCable() {
  const g = new THREE.Group();

  // pared del hueco y anclaje superior
  g.add(box(3.6, 4.4, 0.16, M(0x4b5560, 0.86, 0.05), { pos: [0, -0.05, -0.7] }));
  g.add(box(4.4, 0.08, 1.6, M(0x222a34, 0.86, 0.08), { pos: [0, -2.24, -0.1] }));
  g.add(box(1.4, 0.22, 0.55, M(0x4d5866, 0.5, 0.72), { pos: [0, 2.05, -0.42] }));
  g.add(cyl(0.07, 0.07, 0.2, M(0xe2e8ef, 0.28, 0.95), { pos: [0, 2.05, -0.1], rot: [Math.PI / 2, 0, 0] }, 6));

  // grupo del cable colgante: pivota en el anclaje superior
  const cable = new THREE.Group();
  cable.position.set(0, 1.92, -0.05);
  const ribbonMat = M(0xf0c419, 0.56, 0.12);
  cable.add(roundedBox(0.68, 3.8, 0.09, 0.035, ribbonMat, { pos: [0, -1.9, 0] }));
  const wireColors = [0x7a4a1c, 0x1f5fa8, 0x2f9e64, 0x1b1f25, 0x8b95a1, 0xd9d2c2, 0xc2542f, 0x3d7fb5];
  wireColors.forEach((c, i) => {
    cable.add(box(0.055, 3.72, 0.014, M(c, 0.55, 0.25), { pos: [-0.25 + i * 0.071, -1.9, 0.05], cast: false }));
  });
  // marcado de longitud (cuentagotas): banda cada 0,5 m
  for (let i = 0; i < 7; i++) cable.add(box(0.68, 0.03, 0.1, M(0x222a34, 0.7, 0.2), { pos: [0, -0.35 - i * 0.52, 0], cast: false }));

  // conector inferior del cable plano
  const plug = new THREE.Group();
  plug.position.set(0, -3.9, 0);
  plug.add(roundedBox(0.62, 0.42, 0.3, 0.07, M(0x1b2129, 0.58, 0.3), {}));
  plug.add(roundedBox(0.44, 0.2, 0.06, 0.04, M(0xe0a100, 0.5, 0.3), { pos: [0, -0.02, 0.16] }));
  for (let i = 0; i < 6; i++) plug.add(cyl(0.024, 0.024, 0.12, M(0xd9a441, 0.32, 0.95), { pos: [-0.17 + i * 0.068, 0.27, 0], rot: [0, 0, 0] }, 8));
  cable.add(plug);
  g.add(cable);

  // suspensión 008001: dos cables de 7–10 y 8–11 mm con abrazadera (35 kg máx.)
  const susp = new THREE.Group();
  susp.position.set(0, 1.45, 0.02);
  susp.add(roundedBox(1.0, 0.42, 0.34, 0.09, M(0x2c343e, 0.5, 0.42), { pos: [0, 0, 0] }));
  susp.add(box(0.16, 0.5, 0.4, M(0x4d5866, 0.46, 0.75), { pos: [-0.3, 0, 0] }));
  susp.add(box(0.16, 0.5, 0.4, M(0x4d5866, 0.46, 0.75), { pos: [0.3, 0, 0] }));
  [-0.3, 0.3].forEach((x) => {
    susp.add(cyl(0.055, 0.055, 0.5, M(0xe2e8ef, 0.28, 0.95), { pos: [x, 0.02, 0.19], rot: [Math.PI / 2, 0, 0] }, 6));
    susp.add(torus(0.13, 0.035, M(0x9aa6b4, 0.38, 0.88), { pos: [x, 0.36, 0], rot: [0, Math.PI / 2, 0] }, 8, 28));
  });
  // dos cables de suspensión hacia el anclaje superior
  [-0.3, 0.3].forEach((x) => {
    susp.add(cyl(0.032, 0.032, 0.42, M(0xbfc9d3, 0.4, 0.88), { pos: [x, 0.46, 0], rot: [0, 0, x < 0 ? 0.14 : -0.14] }, 10));
  });
  g.add(susp);

  // etiqueta de la suspensión (PA6.6 sin halógeno)
  const plate = labelPlate('SUSPENSIÓN 008001 · 35 kg MÁX.', 1.5, 0.2, { w: 860, h: 112, size: 40, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(0.05, 0.95, 0.2);
  g.add(plate);

  return {
    group: g,
    frame: { dir: [0.3, 0.16, 1], pad: 1.12, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: 'Cable plano 051516 = 12G1 · 4,3 × 35 mm', anchor: (v) => cable.localToWorld(v.set(0.4, -1.25, 0.08)), opts: { tone: 'amber', dx: 28, dy: -20 } },
      { text: 'Suspensión 008001 · 35 kg máx.', anchor: [0.55, 1.5, 0.22], opts: { tone: 'teal', dx: 28, dy: 10 } },
      { text: '238 kg/km (cobre 115,2 kg/km) · hasta 80 m', anchor: (v) => cable.localToWorld(v.set(-0.42, -2.95, 0.08)), opts: { tone: 'plain', dx: -28, dy: 16 } },
      { text: 'Conector inferior del cable plano', anchor: (v) => cable.localToWorld(v.set(0.32, -3.92, 0.18)), opts: { tone: 'plain', dx: 26, dy: 22 } },
    ],
    status() {
      return '12G1 · 4,3 × 35 mm · 238 kg/km';
    },
    update(dt, t) {
      const sway = Math.sin(t * 0.85);
      cable.rotation.z = 0.035 * sway;
      cable.rotation.x = 0.02 * Math.sin(t * 0.62 + 0.8);
      susp.position.x = 0.02 * sway;
      susp.rotation.z = -0.02 * sway;
    },
  };
}

/* ================================================================== */
/*  18 · Caja de conexión HP80 (p. 70)                                 */
/* ================================================================== */

export function buildJunctionBox() {
  const g = new THREE.Group();

  // caja HP80 80 × 80 × 42 mm (escala de exposición)
  const shellMat = M(0x9aa6b3, 0.52, 0.35);
  const darkMat = M(0x232c36, 0.6, 0.35);
  const W = 2.8;
  const H = 2.8;
  const D = 0.85;
  g.add(box(W, H, 0.1, shellMat, { pos: [0, 0, -D / 2] }));
  g.add(box(0.12, H, D, shellMat, { pos: [-W / 2 + 0.06, 0, 0] }));
  g.add(box(0.12, H, D, shellMat, { pos: [W / 2 - 0.06, 0, 0] }));
  g.add(box(W, 0.12, D, shellMat, { pos: [0, H / 2 - 0.06, 0] }));
  g.add(box(W, 0.12, D, shellMat, { pos: [0, -H / 2 + 0.06, 0] }));
  // fondo interior más oscuro
  g.add(box(W - 0.24, H - 0.24, 0.03, M(0x39424d, 0.72, 0.2), { pos: [0, 0, -D / 2 + 0.06] }));

  // tapa abatible (bisagra a la izquierda)
  const lid = new THREE.Group();
  lid.position.set(-W / 2, 0, D / 2);
  const lidBody = roundedBox(W, H, 0.12, 0.16, M(0xb4bfca, 0.46, 0.42), { pos: [W / 2, 0, 0.02] });
  lid.add(lidBody);
  // junta IP54
  lid.add(roundedBox(W - 0.3, H - 0.3, 0.03, 0.1, M(0x1d242c, 0.75, 0.15), { pos: [W / 2, 0, 0.075] }));
  const lidLabel = labelPlate('HP80 · IP54 · 80×80×42', 1.7, 0.24, { w: 760, h: 110, size: 40, bg: '#10161d', border: '#f5b301' });
  lidLabel.position.set(W / 2, 0.75, 0.092);
  lid.add(lidLabel);
  const lidMark = labelPlate('DIN EN 60670 · Ui 400 V', 1.7, 0.2, { w: 760, h: 90, size: 34, bg: '#10161d', border: '#5fd0ff' });
  lidMark.position.set(W / 2, 0.45, 0.092);
  lid.add(lidMark);
  // cuatro tornillos de tapa
  [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]].forEach(([x, y]) => {
    lid.add(cyl(0.07, 0.07, 0.05, M(0xdfe5ec, 0.3, 0.92), { pos: [W / 2 + x, y, 0.09], rot: [Math.PI / 2, 0, 0] }, 12));
  });
  g.add(lid);

  // borne europeo de 5 salidas en el centro
  const term = new THREE.Group();
  term.position.set(0, -0.35, 0.02);
  term.add(roundedBox(1.9, 0.52, 0.5, 0.08, M(0x3c6ea8, 0.5, 0.28), {}));
  term.add(box(1.9, 0.06, 0.54, M(0xe0a100, 0.5, 0.35), { pos: [0, 0.16, 0.02] }));
  for (let i = 0; i < 5; i++) {
    const x = -0.72 + i * 0.36;
    term.add(cyl(0.07, 0.07, 0.06, M(0xe2e8ef, 0.28, 0.95), { pos: [x, 0.31, 0.02] }, 12));
    term.add(box(0.16, 0.012, 0.03, darkMat, { pos: [x, 0.32, 0.06], rot: [0, 0, 0.4] }));
  }
  g.add(term);

  // 7 collarines escalonados (Ø 5–16 mm) en paredes inferior y laterales
  const glMat = M(0x2a323c, 0.58, 0.3);
  const glRing = M(0x7f8b98, 0.42, 0.75);
  const glands = [];
  [-0.75, 0.75].forEach((y) => [-0.62, -0.2, 0.22, 0.64].forEach((x) => glands.push([x, y, 0, 'front'])));
  [-0.5, 0.5].forEach((y) => glands.push([-W / 2 + 0.06, y, 0.05, 'left']));
  glands.push([W / 2 - 0.06, 0, 0.05, 'right']);
  // sólo se dibujan los collarines de la pared visible del fondo (inferior) y laterales:
  const visibleGlands = [
    [-0.7, -H / 2 + 0.02, 0, 'bottom'],
    [-0.25, -H / 2 + 0.02, 0, 'bottom'],
    [0.25, -H / 2 + 0.02, 0, 'bottom'],
    [0.7, -H / 2 + 0.02, 0, 'bottom'],
    [-W / 2 + 0.02, 0.75, 0.05, 'left'],
    [-W / 2 + 0.02, -0.25, 0.05, 'left'],
    [W / 2 - 0.02, 0.1, 0.05, 'right'],
  ];
  visibleGlands.forEach(([x, y, z, side]) => {
    const gm = new THREE.Group();
    gm.add(cyl(0.1, 0.13, 0.26 + (Math.abs(x) > 0.5 ? 0.06 : 0), glMat, { pos: [0, 0.13, 0] }, 18));
    gm.add(cyl(0.15, 0.15, 0.07, glRing, { pos: [0, 0.2, 0] }, 18));
    if (side === 'bottom') place(gm, { pos: [x, -H / 2, z], rot: [Math.PI, 0, 0] });
    else if (side === 'left') place(gm, { pos: [x, y, z], rot: [0, 0, Math.PI / 2] });
    else place(gm, { pos: [x, y, z], rot: [0, 0, -Math.PI / 2] });
    g.add(gm);
  });

  // conductores: 5 entran, pasan por el borne y salen (con pulsos de señal)
  const wireDefs = [
    { c: 0x7a4a1c, z: 0.1 },
    { c: 0x1f5fa8, z: 0.14 },
    { c: 0xc9d24a, z: 0.18 },
    { c: 0x1b1f25, z: 0.22 },
    { c: 0x8b95a1, z: 0.26 },
  ];
  const wires = wireDefs.map((w, i) => {
    const m = M(w.c, 0.6, 0.22);
    const y0 = -H / 2 + 0.05;
    const p = [
      [-0.7 + i * 0.012, y0, 0.02], [-0.66 + i * 0.06, -0.95, 0.04], [-0.46 + i * 0.23, -0.62, 0.05],
      [-0.42 + i * 0.21, -0.5, 0.05], [-0.42 + i * 0.21, -0.2, 0.05], [-0.5 + i * 0.08, 0.4, 0.04], [-0.1 + i * 0.05, 0.95, 0.03],
    ];
    g.add(tube(p, 0.024, m, { segments: 32, radial: 8 }));
    return w.c;
  });
  // marcadores luminosos que recorren los hilos (señal)
  const markers = [0, 1, 2, 3, 4].map((i) => {
    const s = sphere(0.045, ledMat(0x5fd0ff, 1.4), { pos: [0, 0, 0] }, 10);
    g.add(s);
    return s;
  });

  return {
    group: g,
    frame: { dir: [0.3, 0.22, 1], pad: 1.1, targetOffset: [0, 0, 0] },
    tags: [
      { text: 'Caja HP80 · 80 × 80 × 42 mm', anchor: [-0.95, 1.38, 0.35], opts: { tone: 'amber', dx: -26, dy: -26 } },
      { text: 'IP54 · DIN EN 60670 · Ui 400 V', anchor: [0.9, -1.2, 0.42], opts: { tone: 'teal', dx: 26, dy: 10 } },
      { text: '7 collarines escalonados Ø 5–16 mm', anchor: [0.3, -1.62, 0.2], opts: { tone: 'plain', dx: 26, dy: 16 } },
      { text: 'Borne europeo de 5 salidas', anchor: [0.65, -0.2, 0.32], opts: { tone: 'plain', dx: 28, dy: 6 } },
    ],
    status() {
      return 'IP54 · 7 collarines · 5 vías';
    },
    update(dt, t) {
      const open = 0.5 + 0.5 * Math.sin(t * 0.55 - 1.1);
      lid.rotation.y = -0.12 - open * 2.35;
      markers.forEach((m, i) => {
        const ph = (t * 0.45 + i * 0.2) % 1;
        const x = -0.55 + i * 0.09 + ph * 0.55;
        m.position.set(x, -1.25 + ph * 2.1, 0.1 + (i % 2) * 0.05);
        m.visible = open > 0.55;
        m.material.emissiveIntensity = 1.2 + 0.6 * Math.sin(t * 6 + i);
      });
    },
  };
}

/* ================================================================== */
/*  19 · ZargenLED · luz de puerta de piso (pp. 72–73)                 */
/* ================================================================== */

function lightPool(color, opacity = 0.28) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.12, 0);
  shape.lineTo(0.12, 0);
  shape.lineTo(0.95, 1.7);
  shape.lineTo(-0.95, 1.7);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function buildZargenLed() {
  const g = new THREE.Group();

  // suelo y marco de puerta
  g.add(box(5.4, 0.1, 2.8, M(0x2a333e, 0.84, 0.12), { pos: [0, -2.02, 0] }));
  const frameMat = M(0x8d99a6, 0.4, 0.82);
  g.add(box(0.56, 4.2, 0.6, frameMat, { pos: [-1.72, -0.02, 0] }));
  g.add(box(0.5, 0.42, 0.6, frameMat, { pos: [1.62, 1.95, 0] }));
  g.add(box(4.2, 0.36, 0.6, frameMat, { pos: [-0.1, 2.06, 0] }));

  // ojo ZargenLED: Plexiglás con borde de acero inoxidable, 6 LED
  const eye = new THREE.Group();
  eye.position.set(-1.44, -1.28, 0.3);
  eye.add(roundedBox(0.52, 0.96, 0.12, 0.1, M(0xd7dfe7, 0.25, 0.86), {}));
  eye.add(roundedBox(0.4, 0.82, 0.06, 0.08, M(0xd9edf5, 0.18, 0.1, { transparent: true, opacity: 0.72 }), { pos: [0, 0, 0.07] }));
  g.add(eye);
  const leds = [];
  for (let i = 0; i < 6; i++) {
    const x = i % 2 ? 0.095 : -0.095;
    const y = -0.27 + Math.floor(i / 2) * 0.27;
    const m = ledMat(0xfff1cf, 0.15);
    eye.add(sphere(0.055, m, { pos: [x, y, 0.115] }, 12));
    leds.push(m);
  }
  // haz de luz sobre el suelo (50 lux a 25 cm del suelo)
  const pool = lightPool(0xffe3a8, 0.02);
  pool.position.set(-1.2, -1.955, 0.5);
  pool.rotation.z = 0.35;
  g.add(pool);

  // hoja de puerta que se abre y se cierra
  const leaf = new THREE.Group();
  leaf.position.set(0.55, 0, 0.28);
  leaf.add(roundedBox(2.1, 3.75, 0.08, 0.03, M(0xaeb9c6, 0.32, 0.82), {}));
  leaf.add(box(1.86, 2.2, 0.02, M(0x91a0ae, 0.25, 0.9), { pos: [0, 0.55, 0.05] }));
  leaf.add(box(0.07, 0.42, 0.07, M(0x2c343d, 0.5, 0.6), { pos: [-0.92, -0.05, 0.08] }));
  g.add(leaf);

  const tagLight = labelPlate('ZargenLED · 0,5 W · 6 LED', 1.1, 0.18, { w: 780, h: 112, size: 40, bg: '#0e141b', border: '#f5b301' });
  tagLight.position.set(-1.44, -0.68, 0.37);
  g.add(tagLight);

  return {
    group: g,
    frame: { dir: [0.26, 0.2, 1], pad: 1.1, targetOffset: [-0.15, 0, 0] },
    tags: [
      { text: '6 LED por ojo · 0,5 W', anchor: [-1.44, -0.72, 0.38], opts: { tone: 'amber', dx: -26, dy: -14 } },
      { text: '50 lux en el suelo de la puerta', anchor: [-0.95, -1.94, 1.25], opts: { tone: 'teal', dx: -20, dy: 26 } },
      { text: 'Atornillado a 25 cm del suelo', anchor: [-1.44, -1.72, 0.36], opts: { tone: 'plain', dx: -28, dy: 18 } },
      { text: 'Hasta 1,0 m de puerta (2,4 m con dos ojos)', anchor: [0.75, 1.5, 0.34], opts: { tone: 'plain', dx: 22, dy: -24 } },
    ],
    status() {
      return state.open > 0.5 ? 'puerta abierta · 50 lux' : 'puerta cerrada · en espera';
    },
    update(dt, t) {
      const open = 0.5 + 0.5 * Math.sin(t * 0.7 - 0.9);
      state.open = open;
      leaf.position.x = 0.55 + open * 1.25;
      const lit = open > 0.35 ? 1.9 : 0.15;
      leds.forEach((m, i) => {
        m.emissiveIntensity = lit + (open > 0.35 ? 0.25 * Math.sin(t * 5 + i) : 0);
      });
      pool.material.opacity = 0.03 + 0.27 * open;
    },
  };
}
const state = { open: 0 };

/* ================================================================== */
/*  20 · LineLED · luz empotrada en el marco (pp. 74–75)               */
/* ================================================================== */

export function buildLineLed() {
  const g = new THREE.Group();

  // suelo, pared y marco de puerta de acero inoxidable
  g.add(box(5.2, 0.1, 2.6, M(0x2a333e, 0.84, 0.12), { pos: [0, -2.02, 0] }));
  const inox = M(0xc7d0d9, 0.24, 0.92);
  g.add(box(0.46, 4.3, 0.7, inox, { pos: [-1.85, -0.02, 0] }));
  g.add(box(0.36, 4.3, 0.55, M(0xaeb9c6, 0.3, 0.88), { pos: [-1.96, -0.02, -0.06] }));
  g.add(box(4.3, 0.34, 0.7, inox, { pos: [-0.1, 2.08, 0] }));

  // lámpara LineLED (120 × 77 × 56 mm; perfil 36 × 42 mm) empotrada en el perfil
  const lamp = new THREE.Group();
  lamp.position.set(-1.52, 0.55, 0.38);
  lamp.add(roundedBox(0.5, 1.12, 0.5, 0.09, inox, {}));
  lamp.add(roundedBox(0.34, 0.94, 0.06, 0.06, M(0x1a222b, 0.5, 0.5), { pos: [0, 0, 0.25] }));
  g.add(lamp);
  const leds = [];
  for (let i = 0; i < 3; i++) {
    const m = ledMat(0xfff0cc, 0.12);
    lamp.add(box(0.2, 0.2, 0.05, m, { pos: [0, -0.29 + i * 0.29, 0.27] }));
    leds.push(m);
  }
  const pool = lightPool(0xffe8b5, 0.02);
  pool.position.set(-1.25, -1.955, 0.45);
  pool.rotation.z = 0.42;
  g.add(pool);

  // contactos de desplazamiento UE 100 (toman corriente del cable del hueco)
  [-0.22, 0.22].forEach((y) => {
    const c = new THREE.Group();
    c.position.set(-1.5, 1.75 + y, 0.28);
    c.add(cyl(0.08, 0.08, 0.22, M(0x2a323c, 0.56, 0.35), { rot: [Math.PI / 2, 0, 0] }, 16));
    c.add(cyl(0.04, 0.04, 0.14, M(0xd9a441, 0.32, 0.92), { pos: [0, 0, 0.14] }, 10));
    g.add(c);
  });
  const contactSpots = [ledMat(0x5fd0ff, 0.2), ledMat(0x5fd0ff, 0.2)];
  contactSpots.forEach((m, i) => g.add(sphere(0.045, m, { pos: [-1.5, 1.75 + (i ? 0.22 : -0.22), 0.42] }, 12)));

  // hoja de puerta
  const leaf = new THREE.Group();
  leaf.position.set(0.6, 0, 0.3);
  leaf.add(roundedBox(2.1, 3.76, 0.08, 0.03, M(0xa9b5c2, 0.34, 0.8), {}));
  leaf.add(box(1.86, 2.3, 0.02, M(0x8f9eac, 0.26, 0.88), { pos: [0, 0.5, 0.05] }));
  g.add(leaf);

  return {
    group: g,
    frame: { dir: [0.28, 0.2, 1], pad: 1.1, targetOffset: [-0.15, 0, 0] },
    tags: [
      { text: '3 LED de 1 W · 24 V DC', anchor: [-1.5, 0.95, 0.48], opts: { tone: 'amber', dx: -28, dy: -18 } },
      { text: '120 × 77 × 56 mm · perfil 36 × 42', anchor: [-1.22, 0.15, 0.42], opts: { tone: 'teal', dx: 26, dy: 14 } },
      { text: 'Inox pulido grano 240', anchor: [-1.86, -1.15, 0.34], opts: { tone: 'plain', dx: -28, dy: 18 } },
      { text: 'Contactos de desplazamiento (2)', anchor: [-1.5, 1.55, 0.32], opts: { tone: 'plain', dx: 28, dy: -12 } },
      { text: 'Hasta 2,6 m de altura · 10 lámparas por puerta', anchor: [0.8, 1.5, 0.36], opts: { tone: 'plain', dx: 22, dy: -28 } },
    ],
    status() {
      return state2.open > 0.5 ? '3 × 1 W encendida' : 'en espera · puerta cerrada';
    },
    update(dt, t) {
      const open = 0.5 + 0.5 * Math.sin(t * 0.68 - 1.0);
      state2.open = open;
      leaf.position.x = 0.6 + open * 1.3;
      const lit = open > 0.35 ? 2.0 : 0.12;
      leds.forEach((m, i) => {
        m.emissiveIntensity = lit + (open > 0.35 ? 0.2 * Math.sin(t * 6 + i * 0.8) : 0);
      });
      contactSpots.forEach((m, i) => {
        m.emissiveIntensity = open > 0.35 ? 1.2 + 0.9 * Math.sin(t * 8 + i * Math.PI) : 0.2;
      });
      pool.material.opacity = 0.03 + 0.27 * open;
    },
  };
}
const state2 = { open: 0 };

/* ================================================================== */
/*  21 · CabinLED5 · empotrada en techo de cabina (pp. 84–87)          */
/* ================================================================== */

export function buildCabinLed5() {
  const g = new THREE.Group();

  // techo de cabina
  g.add(box(5.2, 0.18, 3.8, M(0xaab4bf, 0.62, 0.3), { pos: [0, 1.86, -0.1] }));
  g.add(box(5.2, 0.03, 0.03, M(0x6c7784, 0.6, 0.3), { pos: [0, 1.76, -0.1] }));
  [-1.2, 1.2].forEach((x) => g.add(box(0.03, 0.03, 3.8, M(0x6c7784, 0.6, 0.3), { pos: [x, 1.76, -0.1] })));

  // dos lámparas empotradas (recorte 66–70 mm; una con anillo de extensión 70–84)
  const diffs = [];
  const lamps = [[-1.25, 0.45, false], [1.0, -0.35, true]];
  lamps.forEach(([x, z, ext]) => {
    g.add(cyl(0.62, 0.62, 0.05, M(0x262f3a, 0.6, 0.45), { pos: [x, 1.75, z] }, 56));
    g.add(cyl(0.54, 0.54, 0.1, M(0x9ba6b3, 0.38, 0.82), { pos: [x, 1.7, z] }, 56));
    if (ext) g.add(cyl(0.68, 0.68, 0.06, M(0xb7c2cd, 0.34, 0.86), { pos: [x, 1.74, z] }, 56));
    const dm = glow(0xfff0d2, 1.1, { roughness: 0.35, metalness: 0.05 });
    const diff = circle(0.48, dm, { pos: [x, 1.642, z], rot: [Math.PI / 2, 0, 0] }, 48);
    g.add(diff);
    diffs.push(dm);
  });

  // fuente / driver y cableado
  g.add(roundedBox(1.0, 0.3, 0.62, 0.08, M(0x2c343e, 0.52, 0.45), { pos: [1.65, 1.64, 0.9] }));
  const drv = labelPlate('100–240 V AC → 24 V DC · 50 W', 0.94, 0.16, { w: 720, h: 110, size: 40, bg: '#10161d', border: '#5fd0ff' });
  drv.position.set(1.65, 1.48, 0.9);
  drv.rotation.x = Math.PI / 2;
  g.add(drv);
  const cab = M(0x252c35, 0.72, 0.15);
  g.add(tube([[-1.25, 1.68, 0.45], [-0.2, 1.72, 0.7], [1.0, 1.68, -0.35], [1.65, 1.64, 0.9]], 0.035, cab, { segments: 40, radial: 8 }));

  return {
    group: g,
    frame: { dir: [0.3, -0.2, 1], pad: 1.08, targetOffset: [0, 0.08, 0] },
    tags: [
      { text: 'Recorte 66–70 mm (70–84 con anillo de extensión)', anchor: [-1.25, 1.62, 0.95], opts: { tone: 'amber', dx: -26, dy: 26 } },
      { text: 'Máx. 6 lámparas por fuente de 50 W', anchor: [1.65, 1.42, 1.18], opts: { tone: 'teal', dx: 22, dy: 24 } },
      { text: 'Distribuidor 020442: 100–240 V AC → 24 V DC · 60 W', anchor: [1.3, 1.62, 0.35], opts: { tone: 'plain', dx: 26, dy: 16 } },
      { text: 'Hasta 1,0 m²: 2 · 1,5 m²: 4 · 2,0 m²: 6', anchor: [-0.85, 1.76, -1.45], opts: { tone: 'plain', dx: -26, dy: 22 } },
    ],
    status() {
      return '24 V DC · 2 lámparas de muestra';
    },
    update(dt, t) {
      const b = 0.75 + 0.45 * pulse(t, 1.1);
      diffs.forEach((m, i) => {
        m.emissiveIntensity = b + 0.08 * Math.sin(t * 3 + i * 2);
      });
    },
  };
}

/* ================================================================== */
/*  22 · NSG · luz de emergencia (pp. 92–94)                           */
/* ================================================================== */

export function buildEmergencyNxg() {
  const g = new THREE.Group();

  // pared
  g.add(box(4.8, 4.5, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.55] }));
  // armario NSG (ABS V0) con frente y tapa de batería entreabierta
  const abs = M(0xd3dae1, 0.55, 0.12);
  g.add(roundedBox(2.5, 2.5, 0.6, 0.12, abs, { pos: [0, 0.1, 0] }));
  g.add(roundedBox(2.26, 2.26, 0.06, 0.1, M(0xe4e9ee, 0.5, 0.1), { pos: [0, 0.1, 0.32] }));
  const brand = labelPlate('NSG · EMERGENCY LIGHTING', 1.9, 0.24, { w: 900, h: 114, size: 42, bg: '#10161d', border: '#f5b301' });
  brand.position.set(0, 1.0, 0.36);
  g.add(brand);
  const spec = labelPlate('110–240 V AC · 2 W · IP20', 1.7, 0.2, { w: 820, h: 98, size: 36, bg: '#10161d', border: '#5fd0ff' });
  spec.position.set(0, 0.68, 0.36);
  g.add(spec);

  // LEDs de estado: red (verde) y batería (ámbar); salidas 1 y 2
  const ledMains = ledMat(0x33d17a, 0.25);
  const ledBatt = ledMat(0xf5b301, 0.25);
  g.add(sphere(0.075, ledMains, { pos: [-0.85, 0.35, 0.37] }, 16));
  g.add(sphere(0.075, ledBatt, { pos: [-0.55, 0.35, 0.37] }, 16));
  const out1 = ledMat(0x5fd0ff, 0.4);
  const out2 = ledMat(0x5fe08f, 0.4);
  g.add(sphere(0.075, out1, { pos: [0.35, 0.35, 0.37] }, 16));
  g.add(sphere(0.075, out2, { pos: [0.65, 0.35, 0.37] }, 16));
  const outTag1 = labelPlate('OUT 1', 0.3, 0.1, { w: 240, h: 80, size: 48, bg: '#0e141b', border: '#5fd0ff' });
  outTag1.position.set(0.35, 0.17, 0.36);
  g.add(outTag1);
  const outTag2 = labelPlate('OUT 2', 0.3, 0.1, { h: 80, w: 240, size: 48, bg: '#0e141b', border: '#5fe08f' });
  outTag2.position.set(0.65, 0.17, 0.36);
  g.add(outTag2);

  // compartimento de batería (Li-ion 3,7 V 1,5 Ah) con puerta entreabierta
  const battDoor = new THREE.Group();
  battDoor.position.set(0, -0.62, 0.37);
  battDoor.add(roundedBox(1.6, 0.62, 0.05, 0.06, M(0xc2cbd4, 0.52, 0.15), { pos: [0, 0, 0.04] }));
  g.add(battDoor);
  const batt = roundedBox(1.42, 0.5, 0.26, 0.08, M(0x2c4a7a, 0.5, 0.3), { pos: [0, -0.72, 0.1] });
  g.add(batt);
  [-0.5, 0.5].forEach((x) => g.add(cyl(0.05, 0.05, 0.16, M(0xd9a441, 0.3, 0.95), { pos: [x, -0.72, 0.3], rot: [Math.PI / 2, 0, 0] }, 12)));
  const battTag = labelPlate('Li-ion 3,7 V · 1,5 Ah', 1.15, 0.18, { w: 720, h: 110, size: 42, bg: '#0e141b', border: '#f5b301' });
  battTag.position.set(0, -0.48, 0.42);
  g.add(battTag);

  // cabezal de luz de emergencia con dos lentes (6000 K)
  g.add(cyl(0.3, 0.34, 0.2, M(0x1d242c, 0.6, 0.4), { pos: [0, 1.62, 0.05] }, 24));
  const head = new THREE.Group();
  head.position.set(0, 1.95, 0.05);
  head.add(roundedBox(2.0, 0.56, 0.42, 0.12, M(0xd3dae1, 0.52, 0.12), {}));
  const heads = [];
  [-0.62, 0.62].forEach((x) => {
    const m = ledMat(0xfff4dc, 0.15);
    head.add(cyl(0.25, 0.25, 0.1, M(0x9aa6b4, 0.36, 0.85), { pos: [x, 0, 0.22], rot: [Math.PI / 2, 0, 0] }, 28));
    head.add(circle(0.2, m, { pos: [x, 0, 0.275] }, 28));
    heads.push(m);
  });
  g.add(head);

  // línea de 2 m H03VVH2-F 2×0,75 mm²
  g.add(cyl(0.09, 0.11, 0.26, M(0x2a323c, 0.58, 0.3), { pos: [0, -1.28, 0.05] }, 18));
  g.add(tube([[0, -1.4, 0.05], [0.15, -1.85, 0.1], [0.8, -2.1, 0.25], [1.9, -2.0, 0.2]], 0.065, M(0x252c35, 0.7, 0.15), { segments: 40, radial: 10 }));

  return {
    group: g,
    frame: { dir: [0.28, 0.2, 1], pad: 1.1, targetOffset: [0, 0.1, 0] },
    tags: [
      { text: 'Output 2 ininterrumpida', anchor: [0.85, 0.42, 0.4], opts: { tone: 'amber', dx: 26, dy: -20 } },
      { text: 'Li-ion 3,7 V · 1,5 Ah · 0,19 A a 230 V', anchor: [-0.95, -0.82, 0.42], opts: { tone: 'teal', dx: -26, dy: 18 } },
      { text: '> 4 h clase I · > 2,5 h clase II', anchor: [0.95, 2.12, 0.24], opts: { tone: 'plain', dx: 26, dy: -14 } },
      { text: '110–240 V AC · 2 W · IP20 · ABS V0', anchor: [-1.28, 0.5, 0.34], opts: { tone: 'plain', dx: -26, dy: -10 } },
    ],
    status() {
      return state3.mains ? 'red 230 V · batería cargando' : 'fallo de red · luz en batería';
    },
    update(dt, t) {
      const cyc = t % 9;
      const mains = cyc < 5.5;
      state3.mains = mains;
      ledMains.emissiveIntensity = mains ? 1.8 : 0.1;
      ledBatt.emissiveIntensity = mains ? 0.25 : 1.8;
      out1.emissiveIntensity = mains ? 0.5 : 1.8 + 0.5 * Math.sin(t * 10);
      out2.emissiveIntensity = 1.8 + 0.4 * Math.sin(t * 3);
      heads.forEach((m, i) => {
        m.emissiveIntensity = mains ? 0.12 : 2.0 + 0.25 * Math.sin(t * 7 + i);
      });
      battDoor.rotation.x = -0.12 * (0.5 + 0.5 * Math.sin(t * 0.6));
    },
  };
}
const state3 = { mains: true };

/* ================================================================== */
/*  23 · SQUARE-LED · paneles de techo (pp. 100–103)                   */
/* ================================================================== */

export function buildSquareLed() {
  const g = new THREE.Group();

  // techo
  g.add(box(5.0, 0.16, 3.8, M(0xaab4bf, 0.62, 0.3), { pos: [0, 1.84, 0] }));
  g.add(box(5.0, 0.03, 0.03, M(0x6c7784, 0.6, 0.3), { pos: [0, 1.74, -0.9] }));
  g.add(box(0.03, 0.03, 3.8, M(0x6c7784, 0.6, 0.3), { pos: [-1.4, 1.74, 0] }));

  // AB 300 × 600 × 16 mm montado en superficie
  const ab = new THREE.Group();
  ab.position.set(0.55, 1.62, 0.75);
  ab.add(roundedBox(3.0, 0.11, 1.5, 0.08, M(0xdfe5ec, 0.46, 0.34), {}));
  const abMat = glow(0xfff3da, 1.0, { roughness: 0.4, metalness: 0.02 });
  const abDiff = new THREE.Mesh(new THREE.PlaneGeometry(2.78, 1.28), abMat);
  abDiff.rotation.x = Math.PI / 2;
  abDiff.position.set(0, -0.062, 0);
  ab.add(abDiff);
  // 4 agujeros Ø 8 mm + 1 agujero Ø 51 mm (balasto)
  [[-1.32, -0.6], [1.32, -0.6], [-1.32, 0.6], [1.32, 0.6]].forEach(([x, z]) => {
    ab.add(cyl(0.05, 0.05, 0.02, M(0x1a212a, 0.8, 0.2), { pos: [x, -0.065, z] }, 12));
  });
  ab.add(cyl(0.19, 0.19, 0.018, M(0x1a212a, 0.8, 0.2), { pos: [0, -0.062, 0] }, 24));
  ab.add(cyl(0.14, 0.14, 0.02, M(0xd9a441, 0.4, 0.7), { pos: [0, -0.064, 0] }, 24));
  g.add(ab);

  // EB Ø 240 empotrado en el techo
  const eb = new THREE.Group();
  eb.position.set(-1.45, 1.7, -0.85);
  eb.add(cyl(0.82, 0.82, 0.07, M(0xb7c2cd, 0.36, 0.85), {}, 56));
  eb.add(cyl(0.74, 0.74, 0.04, M(0x2a333e, 0.6, 0.4), { pos: [0, -0.05, 0] }, 56));
  const ebMat = glow(0xfff1d6, 0.9, { roughness: 0.4, metalness: 0.02 });
  eb.add(circle(0.66, ebMat, { pos: [0, -0.075, 0], rot: [Math.PI / 2, 0, 0] }, 56));
  g.add(eb);

  // EB 200 × 200 empotrado (referencia 020316–020318)
  const eb2 = new THREE.Group();
  eb2.position.set(-1.4, 1.73, 0.95);
  eb2.add(roundedBox(1.25, 0.07, 1.25, 0.1, M(0xb7c2cd, 0.36, 0.85), {}));
  const eb2Mat = glow(0xfff1d6, 0.75, { roughness: 0.4, metalness: 0.02 });
  const eb2Diff = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), eb2Mat);
  eb2Diff.rotation.x = Math.PI / 2;
  eb2Diff.position.set(0, -0.04, 0);
  eb2.add(eb2Diff);
  g.add(eb2);

  return {
    group: g,
    frame: { dir: [0.28, -0.16, 1], pad: 1.08, targetOffset: [0, 0.06, 0] },
    tags: [
      { text: 'AB 300 × 600 × 16 mm · 39 W · 24 V DC', anchor: [0.55, 1.55, 1.55], opts: { tone: 'amber', dx: 22, dy: 24 } },
      { text: '1 unidad = 700 lux · 2420 lm (blanco)', anchor: [1.85, 1.52, 0.2], opts: { tone: 'teal', dx: 24, dy: 22 } },
      { text: 'Recorte AB: 4 agujeros Ø 8 + 1 Ø 51 mm', anchor: [-0.72, 1.52, 0.55], opts: { tone: 'plain', dx: -26, dy: 24 } },
      { text: 'EB Ø240 empotrar · 1× = 220 lux', anchor: [-1.45, 1.6, -0.4], opts: { tone: 'plain', dx: -30, dy: 22 } },
      { text: 'EB 200 × 200 · 2× = 350 lux', anchor: [-1.4, 1.64, 1.62], opts: { tone: 'plain', dx: -26, dy: 18 } },
    ],
    status() {
      return '39 W · 2420 lm · 700 lux (AB 300×600)';
    },
    update(dt, t) {
      const cyc = 0.5 + 0.5 * Math.sin(t * 0.6);
      ab.position.y = 1.62 - 0.16 * Math.max(0, cyc - 0.55) / 0.45;
      const on = 0.55 + 0.45 * pulse(t, 1.3);
      abMat.emissiveIntensity = 0.5 + 1.2 * on;
      ebMat.emissiveIntensity = 0.45 + 0.9 * (0.5 + 0.5 * Math.sin(t * 1.3 + 1.2));
      eb2Mat.emissiveIntensity = 0.4 + 0.8 * (0.5 + 0.5 * Math.sin(t * 1.3 + 2.4));
    },
  };
}

/* ================================================================== */
/*  24 · Tubo LED T8 · G13 (pp. 104–106)                               */
/* ================================================================== */

export function buildTubeT8() {
  const g = new THREE.Group();

  // techo y perfil portador
  g.add(box(4.6, 0.14, 2.4, M(0x9fa9b5, 0.62, 0.32), { pos: [0, 2.18, 0] }));
  g.add(box(3.9, 0.14, 0.72, M(0xd3dae1, 0.5, 0.38), { pos: [0, 2.02, 0.05] }));
  // portalámparas G13 a ambos extremos
  [-1.86, 1.86].forEach((x) => {
    g.add(roundedBox(0.34, 0.5, 0.5, 0.08, M(0x2c343e, 0.55, 0.4), { pos: [x, 1.76, 0.05] }));
    g.add(cyl(0.11, 0.11, 0.12, M(0xd9dee4, 0.4, 0.5), { pos: [x, 1.62, 0.05] }, 20));
  });
  // perfil: borne de 2,5 mm² y agujeros de fijación 14 × 6 mm
  [-1.0, 1.0].forEach((x) => g.add(box(0.26, 0.02, 0.1, M(0x1a212a, 0.8, 0.2), { pos: [x, 1.945, 0.05] })));

  // tubo T8: Ø 26 mm, 1500 mm, gira 180° respecto al eje X
  const tubeGroup = new THREE.Group();
  tubeGroup.position.set(0, 1.6, 0.05);
  const glass = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, roughness: 0.28, metalness: 0.05, transparent: true, opacity: 0.82, emissive: 0xfff0d0, emissiveIntensity: 0.05 });
  const shellT = cyl(0.18, 0.18, 3.32, glass, { rot: [0, 0, Math.PI / 2] }, 36);
  tubeGroup.add(shellT);
  const coreMat = glow(0xfff4dc, 0.2);
  const core = cyl(0.09, 0.09, 3.1, coreMat, { rot: [0, 0, Math.PI / 2] }, 24);
  tubeGroup.add(core);
  // bandas de rotulación (hacen visible el giro de 180°)
  [-1.25, 1.25].forEach((x) => {
    const band = cyl(0.185, 0.185, 0.34, M(0x33404d, 0.55, 0.35), { pos: [x, 0, 0], rot: [0, 0, Math.PI / 2] }, 28);
    tubeGroup.add(band);
    tubeGroup.add(box(0.3, 0.03, 0.18, M(0xf5b301, 0.5, 0.4), { pos: [x, 0.176, 0] }));
  });
  [-1.68, 1.68].forEach((x) => {
    tubeGroup.add(cyl(0.175, 0.175, 0.12, M(0xe3e7ec, 0.34, 0.7), { pos: [x, 0, 0], rot: [0, 0, Math.PI / 2] }, 24));
  });
  [-0.05, 0.05].forEach((z) => tubeGroup.add(cyl(0.022, 0.022, 0.1, M(0xd9a441, 0.32, 0.92), { pos: [1.76, 0, z] }, 8)));
  g.add(tubeGroup);

  return {
    group: g,
    frame: { dir: [0.3, 0.22, 1], pad: 1.08, targetOffset: [0, 0.12, 0] },
    tags: [
      { text: 'G13 · Ø 26 mm · 220–240 V AC', anchor: [1.86, 1.95, 0.3], opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: '24 W · 2520 lm · 1500 mm', anchor: [0.3, 1.4, 0.24], opts: { tone: 'amber', dx: 26, dy: 22 } },
      { text: '4000 K · 105 lm/W · > 80 Ra', anchor: [-0.7, 1.81, 0.24], opts: { tone: 'teal', dx: -28, dy: -22 } },
      { text: 'Giro de 180° en el portalámparas', anchor: [-1.86, 1.55, 0.3], opts: { tone: 'plain', dx: -22, dy: 22 } },
    ],
    status() {
      return state4.on ? 'encendido · 24 W · 2520 lm' : 'instalación: giro de 180°';
    },
    update(dt, t) {
      const cyc = t % 7;
      let spin = 0;
      let on = false;
      if (cyc < 2) spin = (cyc / 2) * Math.PI;
      else if (cyc < 5.4) { spin = Math.PI; on = true; }
      else if (cyc < 6.4) { spin = Math.PI; on = false; }
      else { spin = Math.PI * (1 - (cyc - 6.4)); on = false; }
      state4.on = on;
      tubeGroup.rotation.x = spin;
      coreMat.emissiveIntensity = on ? 2.2 + 0.15 * Math.sin(t * 12) : 0.15;
      glass.emissiveIntensity = on ? 0.55 : 0.03;
    },
  };
}
const state4 = { on: false };

/* ================================================================== */
/*  25 · W+W FixLED IP65 · tira LED (pp. 110–111)                      */
/* ================================================================== */

export function buildFixled() {
  const g = new THREE.Group();

  // pared del hueco y suelo
  g.add(box(4.8, 4.5, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.62] }));
  g.add(box(5.2, 0.08, 1.9, M(0x222a34, 0.86, 0.08), { pos: [0, -2.22, -0.1] }));

  // tira LED IP65 en 5 tramos de 1 m (secciones empalmables)
  const segMats = [];
  for (let i = 0; i < 5; i++) {
    const y = -1.5 + i * 0.72;
    const prof = roundedBox(0.3, 0.7, 0.16, 0.05, M(0x47525f, 0.52, 0.6), { pos: [0, y, -0.48] });
    g.add(prof);
    const m = glow(0xfff2d8, 0.2);
    const strip = box(0.2, 0.6, 0.04, m, { pos: [0, y, -0.38], cast: false });
    g.add(strip);
    segMats.push(m);
    // abrazadera de fijación (una por tramo)
    g.add(box(0.36, 0.06, 0.2, M(0xd9e0e7, 0.36, 0.82), { pos: [0, y + 0.3, -0.49] }));
    // conector entre tramos
    if (i < 4) g.add(box(0.12, 0.06, 0.12, M(0xe0a100, 0.5, 0.35), { pos: [0, y + 0.36, -0.42] }));
  }

  // rectificador con fusible y cable de 10 m
  g.add(roundedBox(1.05, 0.72, 0.42, 0.09, M(0x2b343f, 0.52, 0.45), { pos: [1.45, -1.6, -0.35] }));
  g.add(cyl(0.07, 0.07, 0.42, M(0xe0a100, 0.4, 0.6), { pos: [1.22, -1.45, -0.12], rot: [Math.PI / 2, 0, 0] }, 14));
  g.add(cyl(0.075, 0.075, 0.06, M(0xe2e8ef, 0.3, 0.95), { pos: [1.22, -1.45, 0.1], rot: [Math.PI / 2, 0, 0] }, 14));
  const psuTag = labelPlate('RECTIFICADOR + FUSIBLE', 0.96, 0.17, { w: 720, h: 112, size: 40, bg: '#0e141b', border: '#f5b301' });
  psuTag.position.set(1.45, -1.62, -0.12);
  g.add(psuTag);
  const cableMat = M(0x252c35, 0.7, 0.15);
  g.add(tube([[0.95, -1.75, -0.35], [0.6, -2.05, -0.28], [0.25, -2.12, -0.3], [-0.1, -1.8, -0.45]], 0.05, cableMat, { segments: 32, radial: 8 }));
  g.add(tube([[1.45, -1.24, -0.35], [1.45, -0.6, -0.4], [1.45, -0.3, -0.45], [1.45, -0.25, -0.46]], 0.045, cableMat, { segments: 20, radial: 8 }));
  // bobina de cable apilado (10 m)
  for (let i = 0; i < 3; i++) {
    g.add(torus(0.38 + i * 0.04, 0.045, M(0x2d353f, 0.7, 0.15), { pos: [-1.45, -1.85, -0.4], rot: [0, 0, 0.2 * i] }, 8, 32));
  }

  return {
    group: g,
    frame: { dir: [0.32, 0.16, 1], pad: 1.1, targetOffset: [0.1, 0.05, 0] },
    tags: [
      { text: 'Tira LED IP65 · 60 LED/m · 2 en paralelo', anchor: [0.35, 1.5, -0.34], opts: { tone: 'amber', dx: 28, dy: -22 } },
      { text: 'Secciones de 1 m · longitudes de 1 a 50 m', anchor: [-0.48, 0.3, -0.38], opts: { tone: 'teal', dx: -28, dy: 4 } },
      { text: 'Rectificador con fusible · cable de 10 m', anchor: [1.5, -1.25, -0.14], opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: 'Base de cálculo: ≈ 6,4 m² por tira', anchor: [-1.45, -1.4, -0.42], opts: { tone: 'plain', dx: -26, dy: 12 } },
    ],
    status() {
      return 'tira IP65 · 60 LED/m · tramos de 1 m';
    },
    update(dt, t) {
      segMats.forEach((m, i) => {
        const w = 0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.7);
        m.emissiveIntensity = 0.25 + 1.7 * Math.pow(w, 2.2);
      });
    },
  };
}

/* ================================================================== */
/*  26 · SlimLicht · 2 polos IP20 (pp. 112–115)                        */
/* ================================================================== */

export function buildSlimlicht() {
  const g = new THREE.Group();

  // pared y suelo
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.62] }));
  g.add(box(5.2, 0.08, 1.8, M(0x222a34, 0.86, 0.08), { pos: [0, -2.24, -0.12] }));

  // 3 lámparas SlimLicht separadas 2 m (2,0 en escala 1:1) con cable de interconexión
  const mats = [];
  const ys = [1.35, 0.1, -1.15];
  ys.forEach((y, i) => {
    const lamp = new THREE.Group();
    lamp.position.set(0, y, -0.35);
    lamp.add(roundedBox(2.5, 0.26, 0.42, 0.08, M(0xe6ebef, 0.5, 0.32), {}));
    lamp.add(box(2.28, 0.12, 0.03, M(0x8f9ba8, 0.5, 0.6), { pos: [0, 0.14, 0.1] }));
    const m = glow(0xf4fbff, 0.25);
    lamp.add(box(2.18, 0.15, 0.04, m, { pos: [0, -0.01, 0.21], cast: false }));
    [-1.22, 1.22].forEach((x) => lamp.add(cyl(0.08, 0.08, 0.16, M(0x2c343e, 0.56, 0.4), { pos: [x, 0, 0], rot: [0, 0, Math.PI / 2] }, 14)));
    g.add(lamp);
    mats.push(m);
  });
  // cables de interconexión de 2 m entre lámparas
  const cableMat = M(0xd8dde2, 0.62, 0.12);
  const links = [[ys[0], ys[1]], [ys[1], ys[2]]].map(([y0, y1]) => {
    const t = tube([[1.3, y0, -0.35], [1.72, y0 - 0.12, -0.33], [1.78, (y0 + y1) / 2, -0.33], [1.72, y1 + 0.12, -0.33], [1.3, y1, -0.35]], 0.04, cableMat, { segments: 32, radial: 8 });
    g.add(t);
    return t;
  });
  // alimentación de 10 m hacia la caja de registro superior
  g.add(tube([[-1.3, ys[0], -0.35], [-1.75, 1.5, -0.34], [-1.82, 1.95, -0.34], [-1.1, 2.12, -0.36], [-0.6, 2.08, -0.38]], 0.05, cableMat, { segments: 36, radial: 8 }));
  g.add(roundedBox(0.72, 0.5, 0.22, 0.07, M(0x2b343f, 0.55, 0.4), { pos: [-0.42, 2.06, -0.42] }));

  // puntos de luz viajeros (señal encadenada)
  const dots = [0, 1].map(() => {
    const m = sphere(0.07, glow(0x9fe3ff, 1.4), {}, 12);
    g.add(m);
    return m;
  });

  return {
    group: g,
    frame: { dir: [0.32, 0.18, 1], pad: 1.08, targetOffset: [0.05, 0.02, 0] },
    tags: [
      { text: '2 polos · IP20 · 24 W por lámpara', anchor: [1.25, 1.5, -0.18], opts: { tone: 'amber', dx: 28, dy: -22 } },
      { text: 'Separación 2 m · 50 lux hasta 6 m²', anchor: [1.78, 0.72, -0.3], opts: { tone: 'teal', dx: 26, dy: 10 } },
      { text: 'Cable de 2 m entre lámparas + 10 m de alimentación', anchor: [-1.8, 1.72, -0.3], opts: { tone: 'plain', dx: -26, dy: -14 } },
      { text: '006535: 2 lámparas · 5 m de cable', anchor: [-1.25, -2.1, -0.3], opts: { tone: 'plain', dx: -24, dy: 20 } },
    ],
    status() {
      return '24 W · 50 lux hasta 6 m² · sin canal';
    },
    update(dt, t) {
      const cyc = t % 6;
      mats.forEach((m, i) => {
        const on = cyc > i * 0.55 + 0.2;
        const target = on ? 1.9 : 0.15;
        m.emissiveIntensity += (target - m.emissiveIntensity) * Math.min(1, dt * 7);
        m.emissiveIntensity += on ? 0.04 * Math.sin(t * 9 + i) : 0;
      });
      links.forEach(() => {});
      dots.forEach((d, i) => {
        const ph = (t * 0.6 + i * 0.5) % 1;
        const y0 = ys[i];
        const y1 = ys[i + 1];
        const y = y0 + (y1 - y0) * ph;
        const bulge = Math.sin(ph * Math.PI);
        d.position.set(1.3 + 0.48 * bulge, y, -0.3);
        d.material.emissiveIntensity = 1.2 + 0.8 * Math.sin(t * 8 + i);
      });
    },
  };
}

/* ================================================================== */
/*  27 · FixLicht 3 polos (pp. 116–123)                                */
/* ================================================================== */

export function buildFixlicht() {
  const g = new THREE.Group();

  // pared y suelo
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0.05, -0.68] }));
  g.add(box(5.2, 0.08, 1.8, M(0x222a34, 0.86, 0.08), { pos: [0, -2.26, -0.15] }));

  // dos lámparas FixLicht (120 cm, 36 W, EVG) separadas por una interconexión
  const mats = [];
  const ys = [0.85, -0.95];
  ys.forEach((y, i) => {
    const lamp = new THREE.Group();
    lamp.position.set(-0.15, y, -0.3);
    lamp.add(roundedBox(3.35, 0.44, 0.46, 0.09, M(0xdde3e9, 0.5, 0.35), {}));
    lamp.add(box(3.0, 0.1, 0.06, M(0x7f8b98, 0.46, 0.72), { pos: [0, 0.2, 0.2] }));
    const m = glow(0xf6fbff, 0.2);
    lamp.add(box(2.86, 0.16, 0.05, m, { pos: [0, -0.03, 0.235], cast: false }));
    // tubo interior con protección
    lamp.add(cyl(0.13, 0.13, 2.74, glow(0xfff6e2, 0.12), { pos: [0, -0.02, 0.16], rot: [0, 0, Math.PI / 2] }, 24));
    // portalámparas y prensaestopas a ambos extremos
    [-1.68, 1.68].forEach((x) => {
      lamp.add(roundedBox(0.26, 0.36, 0.4, 0.07, M(0x2c343e, 0.55, 0.4), { pos: [x, 0, 0] }));
      lamp.add(cyl(0.09, 0.09, 0.2, M(0x4c5763, 0.5, 0.5), { pos: [x, 0, -0.22], rot: [Math.PI / 2, 0, 0] }, 16));
    });
    g.add(lamp);
    mats.push(m);
  });
  // interconexión de 3 polos (fase, neutro, tierra) entre lámparas
  const wire3 = M(0x252c35, 0.62, 0.15);
  const cablePts = [[1.58, ys[0], -0.52], [1.95, ys[0] - 0.25, -0.52], [2.02, -0.05, -0.52], [1.95, ys[1] + 0.25, -0.52], [1.58, ys[1], -0.52]];
  g.add(tube(cablePts, 0.075, wire3, { segments: 36, radial: 10 }));
  // alimentación superior hacia caja de derivación
  g.add(tube([[-1.85, ys[0], -0.52], [-2.05, 1.35, -0.5], [-1.9, 1.85, -0.48], [-1.2, 2.05, -0.46]], 0.065, wire3, { segments: 30, radial: 10 }));
  g.add(roundedBox(0.8, 0.56, 0.26, 0.08, M(0x2b343f, 0.55, 0.42), { pos: [-1.02, 2.02, -0.45] }));
  // regleta de 3 polos con PE
  const tb = new THREE.Group();
  tb.position.set(-1.02, 2.02, -0.3);
  tb.add(roundedBox(0.6, 0.36, 0.12, 0.05, M(0x3c6ea8, 0.5, 0.3), {}));
  [0xc97a2b, 0x3d7fb5, 0x9ccf4a].forEach((c, i) => tb.add(box(0.09, 0.26, 0.05, M(c, 0.55, 0.25), { pos: [-0.18 + i * 0.18, 0, 0.08] })));
  g.add(tb);

  // marca de altura de columna (regla) con 48 lámparas
  const ruler = new THREE.Group();
  ruler.position.set(2.25, 0.1, -0.56);
  ruler.add(box(0.05, 3.9, 0.05, M(0xd9e0e7, 0.4, 0.75), {}));
  for (let i = 0; i < 9; i++) ruler.add(box(i % 3 === 0 ? 0.24 : 0.14, 0.035, 0.05, M(0xd9e0e7, 0.4, 0.75), { pos: [-0.08, -1.95 + i * 0.4875, 0] }));
  g.add(ruler);

  return {
    group: g,
    frame: { dir: [0.32, 0.16, 1], pad: 1.08, targetOffset: [0.02, 0.02, 0] },
    tags: [
      { text: 'Lámpara 120 cm · 36 W · balasto electrónico', anchor: [-1.3, ys[0] + 0.26, -0.06], opts: { tone: 'amber', dx: -26, dy: -24 } },
      { text: '3 polos con tierra · IP20 / IP54', anchor: [0.4, -0.8, -0.4], opts: { tone: 'teal', dx: 26, dy: 12 } },
      { text: 'Hasta 48 lámparas · 154,5 m (IP20)', anchor: [2.25, 1.8, -0.5], opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: 'Separación 2 m entre lámparas · 50 lux', anchor: [2.02, -0.05, -0.46], opts: { tone: 'plain', dx: 26, dy: 20 } },
      { text: 'Tubo 051022 · 3350 lm', anchor: [0.55, ys[1] - 0.26, -0.06], opts: { tone: 'plain', dx: 16, dy: 24 } },
    ],
    status() {
      return '36 W · 120 cm · 3 polos con PE';
    },
    update(dt, t) {
      const cyc = t % 6;
      mats.forEach((m, i) => {
        const on = cyc > 0.25 + i * 0.6;
        m.emissiveIntensity += ((on ? 1.8 : 0.15) - m.emissiveIntensity) * Math.min(1, dt * 8);
      });
    },
  };
}
