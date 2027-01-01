// Modelos 3D procedurales del catálogo W+W (parte B): encoder incremental,
// iluminación CabinLED, caja de control de foso y escalera StufiKlapp.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, circle, roundedBox, tube, place, labelPlate } from './kit.js';

/* ================================================================== */
/*  05 · Encoder incremental                                           */
/* ================================================================== */

export function buildEncoder() {
  const g = new THREE.Group();

  // cuerpo del encoder (eje Z)
  const bodyMat = M(0x2b343f, 0.42, 0.55);
  const darkMat = M(0x1a2028, 0.55, 0.4);
  g.add(cyl(0.78, 0.78, 1.15, bodyMat, { pos: [0, 0.18, -0.12], rot: [Math.PI / 2, 0, 0] }, 48));
  g.add(cyl(0.81, 0.81, 0.12, darkMat, { pos: [0, 0.18, -0.75], rot: [Math.PI / 2, 0, 0] }, 48));
  // banda de identificación
  g.add(cyl(0.805, 0.805, 0.2, M(0xe0a100, 0.48, 0.35), { pos: [0, 0.18, 0.26], rot: [Math.PI / 2, 0, 0] }, 48));
  // ventilación trasera
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.add(box(0.09, 0.24, 0.03, M(0x11161c, 0.8, 0.2), { pos: [Math.cos(a) * 0.52, 0.18 + Math.sin(a) * 0.52, -0.82], rot: [0, 0, a + Math.PI / 2] }));
  }

  // brida de apriete cuadrada + 4 tornillos
  const flangeMat = M(0xc3ccd7, 0.36, 0.86);
  g.add(roundedBox(1.92, 1.92, 0.12, 0.2, flangeMat, { pos: [0, 0.18, 0.56] }));
  const boltMat = M(0xe6ebf1, 0.28, 0.96);
  [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(([x, y]) => {
    g.add(cyl(0.11, 0.11, 0.035, M(0x8d99a8, 0.38, 0.9), { pos: [x, 0.18 + y, 0.63], rot: [Math.PI / 2, 0, 0] }, 20));
    g.add(cyl(0.075, 0.075, 0.09, boltMat, { pos: [x, 0.18 + y, 0.67], rot: [Math.PI / 2, 0, 0] }, 6));
  });
  // anillo de centraje
  g.add(torus(0.42, 0.045, M(0x8d99a8, 0.4, 0.88), { pos: [0, 0.18, 0.625] }, 12, 48));

  // eje de arrastre con chavetero (gira)
  const shaft = new THREE.Group();
  shaft.position.set(0, 0.18, 0.62);
  const shaftMat = M(0xdfe5ec, 0.2, 0.97);
  shaft.add(cyl(0.17, 0.17, 0.8, shaftMat, { pos: [0, 0, 0.4], rot: [Math.PI / 2, 0, 0] }, 32));
  shaft.add(cyl(0.125, 0.125, 0.06, shaftMat, { pos: [0, 0, 0.83], rot: [Math.PI / 2, 0, 0] }, 28));
  shaft.add(box(0.085, 0.06, 0.52, M(0xe0a100, 0.34, 0.6, { emissive: 0x4a3200, emissiveIntensity: 0.3 }), { pos: [0, 0.185, 0.42] }));
  // marcadores excéntricos en la cara del eje (hacen visible el giro)
  const spinMark = M(0xf5b301, 0.4, 0.45, { emissive: 0x7a5400, emissiveIntensity: 0.45 });
  shaft.add(box(0.03, 0.21, 0.016, M(0x2a333e, 0.6, 0.3), { pos: [0, 0, 0.872] }));
  shaft.add(sphere(0.042, spinMark, { pos: [0.075, 0, 0.872] }, 14));
  // chapa antigiro (se mantiene fija)
  g.add(box(0.1, 0.28, 0.5, M(0xe0a100, 0.45, 0.4), { pos: [0, 0.43, 1.0] }));
  g.add(shaft);

  // LED de pulsos
  const ledMat = M(0x0f2a1c, 0.4, 0.2, { emissive: 0x35e07f, emissiveIntensity: 1.2 });
  g.add(sphere(0.085, ledMat, { pos: [0.58, 0.78, 0.64] }, 16));
  g.add(cyl(0.12, 0.12, 0.03, M(0x8d99a8, 0.4, 0.8), { pos: [0.58, 0.78, 0.628], rot: [Math.PI / 2, 0, 0] }, 18));
  const encPlate = labelPlate('ENCODER INCREMENTAL · 1024/2048 PPR', 1.35, 0.2, { w: 768, h: 104, size: 38, bg: '#0e141b', border: '#e0a100' });
  encPlate.position.set(0, -0.56, 0.628);
  g.add(encPlate);

  // prensaestopas y cable de 10 m con conector
  g.add(cyl(0.2, 0.24, 0.26, M(0x77838f, 0.45, 0.8), { pos: [0, 0.18, -0.94], rot: [Math.PI / 2, 0, 0] }, 24));
  const cableMat = M(0x252c35, 0.72, 0.15);
  g.add(tube([[0, 0.18, -1.07], [0.02, -0.25, -1.16], [0.26, -1.0, -1.05], [0.78, -1.58, -0.8], [1.28, -1.86, -0.55], [1.62, -1.88, -0.28]], 0.058, cableMat, { segments: 64, radial: 10 }));
  const plug = new THREE.Group();
  plug.add(roundedBox(0.5, 0.3, 0.26, 0.07, M(0x1b2129, 0.58, 0.3), {}));
  plug.add(cyl(0.075, 0.075, 0.22, M(0xc9d1da, 0.35, 0.85), { pos: [0.3, 0, 0], rot: [0, 0, Math.PI / 2] }, 18));
  for (let i = 0; i < 3; i++) plug.add(cyl(0.03, 0.03, 0.14, M(0xd9a441, 0.3, 0.95), { pos: [0.44, -0.07 + i * 0.07, 0], rot: [0, 0, Math.PI / 2] }, 10));
  place(plug, { pos: [1.72, -1.87, -0.15], rot: [0, 0.55, 0.08] });
  g.add(plug);

  return {
    group: g,
    frame: { dir: [0.36, 0.24, 1], pad: 1.14, targetOffset: [0.2, 0.05, 0] },
    tags: [
      { text: 'Eje de arrastre con chavetero', anchor: [0.12, 0.32, 1.38], opts: { tone: 'amber', dx: 26, dy: -28 } },
      { text: 'Brida de apriete · 4 tornillos', anchor: [0.72, 0.95, 0.64], opts: { tone: 'plain', dx: 24, dy: -16 } },
      { text: 'Cuerpo del encoder', anchor: [-0.82, 0.1, 0.1], opts: { tone: 'teal', dx: -24, dy: 6 } },
      { text: 'LED de pulsos', anchor: [0.58, 0.86, 0.66], opts: { tone: 'green', dx: 30, dy: -22 } },
      { text: 'Cable 10 m · 3×2×0,14 mm²', anchor: [0.82, -1.6, -0.78], opts: { tone: 'plain', dx: 24, dy: 26 } },
    ],
    status() {
      return '1024/2048 pulsos por vuelta';
    },
    update(dt, t) {
      shaft.rotation.z = t * 3.2;
      ledMat.emissiveIntensity = 0.55 + 1.5 * (Math.sin(t * 14) > 0 ? 1 : 0.12);
    },
  };
}

/* ================================================================== */
/*  06 · CabinLED · luz LED de cabina empotrada en techo               */
/* ================================================================== */

export function buildCabinLed() {
  const g = new THREE.Group();
  const LAMP_Y = 1.56;
  const LAMP_Z = 0.3;

  // techo de cabina
  const ceilMat = M(0xaab4bf, 0.62, 0.3);
  g.add(box(5.2, 0.18, 3.9, ceilMat, { pos: [0, 1.76, -0.1] }));
  // junta de paneles del techo
  [-1.1, 1.1].forEach((x) => {
    g.add(box(0.025, 0.02, 3.9, M(0x6c7784, 0.6, 0.3), { pos: [x, 1.666, -0.1] }));
  });
  g.add(box(5.2, 0.02, 0.025, M(0x6c7784, 0.6, 0.3), { pos: [0, 1.666, -0.1] }));

  // recorte y anillo de extensión
  g.add(cyl(1.02, 1.02, 0.05, M(0x262f3a, 0.6, 0.45), { pos: [0, 1.66, LAMP_Z] }, 56));
  g.add(cyl(0.9, 0.9, 0.09, M(0x9ba6b3, 0.38, 0.82), { pos: [0, LAMP_Y + 0.08, LAMP_Z] }, 56));
  // anillo embellecedor (marco inox)
  g.add(torus(0.73, 0.085, M(0xdfe5ec, 0.28, 0.85), { pos: [0, LAMP_Y, LAMP_Z], rot: [Math.PI / 2, 0, 0] }, 16, 64));
  // cámara interior oscura
  g.add(cyl(0.68, 0.68, 0.05, M(0x3a4450, 0.5, 0.5), { pos: [0, LAMP_Y + 0.02, LAMP_Z] }, 48));

  // lente domo y LEDs
  const lensMat = M(0xfff3d6, 0.22, 0.05, { emissive: 0xffdf9e, emissiveIntensity: 1.5, transparent: true, opacity: 0.93 });
  const lens = sphere(0.64, lensMat, { pos: [0, LAMP_Y - 0.02, LAMP_Z] }, 40);
  lens.scale.set(1, 0.25, 1);
  g.add(lens);
  const ledMats = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    const lm = M(0xfff7e2, 0.3, 0.1, { emissive: 0xfff1cf, emissiveIntensity: 2.2 });
    ledMats.push(lm);
    g.add(sphere(0.07, lm, { pos: [Math.cos(a) * 0.46, LAMP_Y - 0.075, LAMP_Z + Math.sin(a) * 0.46] }, 12));
  }

  // haz de luz (cono aditivo) y charco de luz en el suelo
  const coneMat = new THREE.MeshBasicMaterial({ color: 0xffe2ab, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.95, 3.25, 48, 1, true), coneMat);
  cone.position.set(0, LAMP_Y - 1.66, LAMP_Z);
  g.add(cone);
  const poolMat = new THREE.MeshBasicMaterial({ color: 0xffe2ab, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.85, 48), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, -1.985, LAMP_Z);
  g.add(pool);

  // luz puntual cálida
  const light = new THREE.PointLight(0xffe4ae, 24, 8, 2);
  light.position.set(0, LAMP_Y - 0.35, LAMP_Z);
  g.add(light);

  // placa de datos en el techo
  const plate = labelPlate('CABINLED · LED 1 W · 120° · 24 V DC', 1.9, 0.24, { w: 900, h: 110, size: 40, bg: '#0f151c', border: '#dfe5ec' });
  plate.position.set(-1.15, 1.655, 1.1);
  plate.rotation.x = Math.PI / 2;
  g.add(plate);

  return {
    group: g,
    frame: { dir: [0.36, -0.16, 1], pad: 1.18, targetOffset: [0, -0.05, 0] },
    tags: [
      { text: 'CabinLED · LED 1 W', anchor: [0.6, LAMP_Y, LAMP_Z + 0.55], opts: { tone: 'amber', dx: 30, dy: 30 } },
      { text: 'Anillo embellecedor inox', anchor: [-0.72, LAMP_Y + 0.02, LAMP_Z + 0.42], opts: { tone: 'teal', dx: -32, dy: 28 } },
      { text: 'Techo de cabina · recorte 12–59 mm', anchor: [-1.75, 1.7, 1.35], opts: { tone: 'plain', dx: -18, dy: -26 } },
      { text: 'Haz de 120°', anchor: [0.98, -0.68, LAMP_Z + 0.5], opts: { tone: 'plain', dx: 30, dy: 6 } },
    ],
    status() {
      return 'blanco 5600–6500 K · 3 polos';
    },
    update(dt, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 1.7);
      lensMat.emissiveIntensity = 1.25 + 0.55 * k;
      coneMat.opacity = 0.055 + 0.03 * k;
      poolMat.opacity = 0.1 + 0.06 * k;
      light.intensity = 20 + 9 * k;
      ledMats.forEach((m, i) => {
        m.emissiveIntensity = 1.7 + 0.7 * Math.sin(t * 1.7 + i * 0.7);
      });
    },
  };
}

/* ================================================================== */
/*  07 · Caja de control para el foso IP54                             */
/* ================================================================== */

export function buildPitBox() {
  const g = new THREE.Group();

  // pared del foso
  g.add(box(4.8, 4.6, 0.22, M(0x4a545f, 0.86, 0.08), { pos: [0, 0.1, -0.62] }));
  [-0.9, 0.75, 1.9].forEach((y) => {
    g.add(box(4.8, 0.025, 0.025, M(0x343d47, 0.9, 0.05), { pos: [0, y, -0.5] }));
  });
  g.add(box(5.8, 0.08, 2.4, M(0x232b35, 0.88, 0.08), { pos: [0, -1.98, 0] }));

  // caja amarilla IP54
  const yl = M(0xe1a400, 0.48, 0.3);
  const ylDark = M(0xc98f00, 0.5, 0.32);
  g.add(roundedBox(2.36, 2.86, 0.64, 0.14, yl, { pos: [0, 0.12, -0.14] }));
  g.add(roundedBox(2.12, 2.62, 0.07, 0.1, ylDark, { pos: [0, 0.12, 0.2] }));
  // bisagras y tornillos de tapa
  const steel = M(0xd6dde5, 0.3, 0.95);
  [[-0.94, 1.36], [0.94, 1.36], [-0.94, -1.12], [0.94, -1.12]].forEach(([x, y]) => {
    g.add(cyl(0.06, 0.06, 0.06, steel, { pos: [x, y, 0.25], rot: [Math.PI / 2, 0, 0] }, 16));
  });
  [-0.45, 0.45].forEach((y) => {
    g.add(box(0.11, 0.3, 0.08, M(0x77838f, 0.45, 0.8), { pos: [1.2, y, 0.08] }));
  });
  const plate = labelPlate('CAJA DE FOSO · IP54', 1.55, 0.25, { w: 820, h: 130, size: 56, bg: '#0f151c', border: '#f5b301' });
  plate.position.set(0, 1.06, 0.245);
  g.add(plate);

  // ---- paro de emergencia (seta roja, pulsar-girar) ----
  const estop = new THREE.Group();
  estop.position.set(-0.48, 0.34, 0.24);
  estop.add(cyl(0.36, 0.36, 0.1, M(0xf5b301, 0.45, 0.35), { rot: [Math.PI / 2, 0, 0] }, 32));
  estop.add(cyl(0.27, 0.27, 0.035, M(0x14181e, 0.6, 0.25), { pos: [0, 0, 0.062], rot: [Math.PI / 2, 0, 0] }, 32));
  estop.add(cyl(0.185, 0.185, 0.055, steel, { pos: [0, 0, 0.105], rot: [Math.PI / 2, 0, 0] }, 28));
  const redMat = M(0xd92f2a, 0.34, 0.18, { emissive: 0x5e0c0a, emissiveIntensity: 0.35 });
  estop.add(cyl(0.14, 0.14, 0.2, M(0x8f1c18, 0.45, 0.25), { pos: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] }, 28));
  const cap = sphere(0.285, redMat, { pos: [0, 0, 0.32] }, 36);
  cap.scale.set(1, 1, 0.42);
  estop.add(cap);
  g.add(estop);

  // ---- pulsador de alarma ----
  const alarm = new THREE.Group();
  alarm.position.set(0.48, 0.34, 0.24);
  alarm.add(cyl(0.3, 0.3, 0.09, M(0x2a333e, 0.48, 0.55), { rot: [Math.PI / 2, 0, 0] }, 32));
  alarm.add(cyl(0.2, 0.2, 0.11, M(0x1c222a, 0.5, 0.3), { pos: [0, 0, 0.1], rot: [Math.PI / 2, 0, 0] }, 28));
  alarm.add(cyl(0.075, 0.075, 0.03, M(0xe24a3f, 0.4, 0.2, { emissive: 0x8f1b14, emissiveIntensity: 0.5 }), { pos: [0, 0, 0.165], rot: [Math.PI / 2, 0, 0] }, 20));
  g.add(alarm);

  // ---- botón de luz del hueco (variante) ----
  const lightBtn = new THREE.Group();
  lightBtn.position.set(-0.48, -0.46, 0.24);
  lightBtn.add(cyl(0.25, 0.25, 0.08, M(0x2a333e, 0.48, 0.55), { rot: [Math.PI / 2, 0, 0] }, 28));
  lightBtn.add(cyl(0.16, 0.16, 0.1, M(0xe8edf2, 0.4, 0.25), { pos: [0, 0, 0.09], rot: [Math.PI / 2, 0, 0] }, 26));
  g.add(lightBtn);
  const plate2 = labelPlate('LUZ HUECO', 0.52, 0.11, { w: 320, h: 68, size: 38, bg: '#10161d', border: '#8d99a8', emissive: 0.25 });
  plate2.position.set(-0.48, -0.79, 0.25);
  g.add(plate2);

  // LED de estado
  const ledMat = M(0x2a1a12, 0.4, 0.2, { emissive: 0xff7a3a, emissiveIntensity: 0.4 });
  g.add(cyl(0.085, 0.085, 0.05, M(0x8d99a8, 0.4, 0.8), { pos: [0.48, -0.5, 0.245], rot: [Math.PI / 2, 0, 0] }, 20));
  g.add(sphere(0.07, ledMat, { pos: [0.48, -0.5, 0.28] }, 16));
  const plate3 = labelPlate('MARCHA', 0.52, 0.11, { w: 320, h: 68, size: 38, bg: '#10161d', border: '#8d99a8', emissive: 0.25 });
  plate3.position.set(0.48, -0.79, 0.25);
  g.add(plate3);

  // prensaestopas y cable de alimentación
  g.add(cyl(0.17, 0.17, 0.2, M(0x77838f, 0.45, 0.8), { pos: [0, -1.46, -0.12] }, 24));
  const cableMat = M(0x1f252d, 0.72, 0.15);
  g.add(tube([[0, -1.55, -0.12], [0.02, -1.74, -0.18], [0.36, -1.9, -0.1], [1.1, -1.94, 0.0], [2.2, -1.94, 0.1]], 0.065, cableMat, { segments: 56, radial: 10 }));

  const state = { press: 0 };
  function applyPress(p) {
    state.press = p;
    estop.position.z = 0.24 - 0.105 * p;
    const march = p < 0.05;
    ledMat.emissive.setHex(march ? 0x2fd47a : 0xff5a34);
    ledMat.emissiveIntensity = march ? 1.5 : 1.8;
  }
  applyPress(0);

  return {
    group: g,
    frame: { dir: [0.3, 0.14, 1], pad: 1.07, targetOffset: [0, 0.02, 0] },
    tags: [
      { text: 'Caja IP54', anchor: [-0.95, 1.0, 0.36], opts: { tone: 'amber', dx: -28, dy: -28 } },
      {
        text: 'Paro de emergencia · 1NC EN 81',
        anchor: (v) => {
          estop.getWorldPosition(v);
          v.z += 0.34;
          v.x += 0.12;
          return v;
        },
        opts: { tone: 'red', dx: 30, dy: -34 },
      },
      { text: 'Pulsador de alarma', anchor: [0.62, 0.48, 0.42], opts: { tone: 'teal', dx: 30, dy: 26 } },
      { text: 'Prensaestopas y cable', anchor: [0.25, -1.62, 0.05], opts: { tone: 'plain', dx: 34, dy: 14 } },
    ],
    status() {
      return state.press > 0.5 ? 'PARO pulsado · circuito 1NC abierto' : 'en marcha · LED verde';
    },
    update(dt, t) {
      const ph = (t % 5.2) / 5.2;
      let p = 0;
      if (ph > 0.3 && ph < 0.325) p = (ph - 0.3) / 0.025;
      else if (ph >= 0.325 && ph < 0.72) p = 1;
      else if (ph >= 0.72 && ph < 0.745) p = 1 - (ph - 0.72) / 0.025;
      p = Math.max(0, Math.min(1, p));
      if (Math.abs(p - state.press) > 0.001) applyPress(p);
    },
  };
}

/* ================================================================== */
/*  08 · Escalera de foso StufiKlapp                                   */
/* ================================================================== */

export function buildLadder() {
  const g = new THREE.Group();
  const WALL_Z = -0.82;

  // pared del foso y suelo
  g.add(box(5.4, 4.9, 0.22, M(0x4a545f, 0.86, 0.08), { pos: [0, 0.25, WALL_Z - 0.11] }));
  [0.65, -0.65, 1.95, -1.95].forEach((y) => {
    g.add(box(5.4, 0.026, 0.026, M(0x343d47, 0.9, 0.05), { pos: [0, y, WALL_Z + 0.015] }));
  });
  g.add(box(5.8, 0.08, 2.8, M(0x232b35, 0.88, 0.08), { pos: [0, -2.0, 0] }));

  // largueros
  const railMat = M(0xb7c2ce, 0.36, 0.84);
  const capMat = M(0x222a33, 0.55, 0.4);
  const RX = 0.8;
  const TOP = 2.12;
  const BOT = -1.99;
  const H = TOP - BOT;
  [-RX, RX].forEach((x) => {
    g.add(box(0.15, H, 0.24, railMat, { pos: [x, (TOP + BOT) / 2, 0] }));
    g.add(box(0.18, 0.1, 0.27, capMat, { pos: [x, TOP + 0.04, 0] }));
    g.add(box(0.18, 0.1, 0.27, capMat, { pos: [x, BOT - 0.04, 0] }));
    // refuerzo posterior
    g.add(box(0.07, H - 0.3, 0.07, M(0x6e7b89, 0.45, 0.75), { pos: [x, (TOP + BOT) / 2, -0.15] }));
  });

  // peldaños (30 mm de anchura nominal) con bandas antideslizantes
  const rungMat = M(0xd7dee6, 0.3, 0.88);
  const gripMat = M(0x1b2129, 0.82, 0.15);
  const rungs = [];
  const N = 10;
  for (let i = 0; i < N; i++) {
    const y = -1.68 + i * 0.395;
    g.add(cyl(0.078, 0.078, RX * 2 - 0.08, rungMat, { pos: [0, y, 0.02], rot: [0, 0, Math.PI / 2] }, 22));
    [-0.56, -0.28, 0, 0.28, 0.56].forEach((x) => {
      g.add(cyl(0.086, 0.086, 0.055, gripMat, { pos: [x, y, 0.02], rot: [0, 0, Math.PI / 2] }, 22));
    });
    // casquillo de unión al larguero
    [-RX + 0.04, RX - 0.04].forEach((x) => {
      g.add(cyl(0.115, 0.115, 0.07, capMat, { pos: [x, y, 0.02], rot: [0, 0, Math.PI / 2] }, 20));
    });
    rungs.push(y);
  }

  // soportes murales con placa y anclajes
  const steel = M(0xd6dde5, 0.3, 0.95);
  [1.25, -1.1].forEach((y) => {
    g.add(box(RX * 2 + 0.5, 0.12, 0.09, M(0x5a6674, 0.5, 0.7), { pos: [0, y, -0.34] }));
    [-RX, RX].forEach((x) => {
      g.add(box(0.42, 0.46, 0.06, M(0x77838f, 0.45, 0.8), { pos: [x, y, WALL_Z + 0.04] }));
      [-0.12, 0.12].forEach((dy) => {
        g.add(cyl(0.045, 0.045, 0.05, steel, { pos: [x, y + dy, WALL_Z + 0.1], rot: [Math.PI / 2, 0, 0] }, 6));
      });
    });
    // tirante en diagonal
    g.add(box(0.07, 0.75, 0.07, M(0x5a6674, 0.5, 0.7), { pos: [0, y + 0.34, -0.42], rot: [0.62, 0, 0] }));
  });

  // baliza de presencia / control de escalera plegada
  const BX = RX + 0.28;
  const beaconMat = M(0x0f2a1c, 0.4, 0.2, { emissive: 0x35e07f, emissiveIntensity: 1.3 });
  g.add(box(0.3, 0.14, 0.1, M(0x1d242c, 0.6, 0.3), { pos: [BX, 1.25, -0.25] }));
  g.add(sphere(0.075, beaconMat, { pos: [BX, 1.25, -0.18] }, 18));
  // halo y luz verde que pulsan sobre la pared y el larguero
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x35e07f, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const halo = circle(0.5, haloMat, { pos: [BX, 1.25, -0.155] });
  g.add(halo);
  const beaconLight = new THREE.PointLight(0x35e07f, 6, 5.5, 2);
  beaconLight.position.set(BX, 1.25, 0.15);
  g.add(beaconLight);

  // letrero en la pared
  const plate = labelPlate('STUFIKLAPP · ESCALERA DE FOSO · PELDAÑOS 30 mm', 2.9, 0.26, { w: 1100, h: 100, size: 44, bg: '#0f151c', border: '#f5b301' });
  plate.position.set(0, 2.42, WALL_Z + 0.03);
  g.add(plate);

  return {
    group: g,
    frame: { dir: [0.46, 0.12, 1], pad: 1.09, targetOffset: [0, 0.0, 0] },
    tags: [
      { text: 'Larguero de aluminio', anchor: [-RX - 0.04, 1.55, 0.14], opts: { tone: 'amber', dx: -28, dy: -14 } },
      { text: 'Peldaño antideslizante · 30 mm', anchor: [0.32, -0.5, 0.12], opts: { tone: 'teal', dx: 34, dy: 12 } },
      { text: 'Soporte mural con anclajes', anchor: [RX + 0.05, 1.25, -0.3], opts: { tone: 'plain', dx: 30, dy: -22 } },
      { text: 'Salida: sobrepasar 1,10 m', anchor: [0, TOP + 0.05, 0.1], opts: { tone: 'plain', dx: 40, dy: -34 } },
    ],
    status() {
      return '10 peldaños · plegada 115 × 125';
    },
    update(dt, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 2.2);
      beaconMat.emissiveIntensity = 0.6 + 1.2 * k;
      haloMat.opacity = 0.06 + 0.3 * k;
      halo.scale.setScalar(0.85 + 0.3 * k);
      beaconLight.intensity = 1.5 + 8 * k;
    },
  };
}
