// Módulo 09 · Sensores y centrales Micelect (5 PESACARGAS DE CABLES.pdf, pp. 8–47).
// Cada ficha (11 sensores + 9 centrales/equipos) tiene su esquema 3D animado.
// Los modelos son esquemas didácticos generados por código, no planos acotados.
import { createStage, THREE, disposeObject } from '../engine.js';
import { viewHead, buildTable, buildSeg, icon, esc } from '../ui.js';
import { SENSORS_FULL, CONTROLLERS, OPTIONS_MATRIX, SENSORS_SUMMARY } from '../data.js';
import { M, box, cyl, sphere, torus, roundedBox, place, glow, pulse, labelPlate } from './accesorios/models_kit2.js';

/* ------------------------------------------------------------------ */
/*  Utilidades de dibujo / pantallas                                    */
/* ------------------------------------------------------------------ */

function makeScreen(wPx, hPx, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = wPx;
  c.height = hPx;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.05 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.castShadow = false;
  return { mesh, redraw(data) { drawFn(ctx, wPx, hPx, data); tex.needsUpdate = true; } };
}

function drawScreenBase(ctx, w, h, title, tone = '#39c6d6') {
  ctx.fillStyle = '#08131c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = tone;
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  if (title) {
    ctx.fillStyle = tone;
    ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, 12, 9);
  }
}

/** Segmentos de 7 barras para displays de 4 dígitos. */
function drawSevenSeg(ctx, x, y, w, h, ch, color = '#ff5a4a') {
  const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgecd', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd', '-': 'g', ' ': '' };
  const on = SEG[ch] || '';
  const t = Math.max(3, w * 0.13);
  ctx.strokeStyle = color;
  ctx.lineWidth = t;
  ctx.lineCap = 'round';
  const hh = h / 2;
  const segs = { a: [x + t, y, x + w - t, y], b: [x + w, y + t, x + w, y + hh - t], c: [x + w, y + hh + t, x + w, y + h - t], d: [x + t, y + h, x + w - t, y + h], e: [x, y + hh + t, x, y + h - t], f: [x, y + t, x, y + hh - t], g: [x + t, y + hh, x + w - t, y + hh] };
  for (const k of 'abcdefg') {
    const s = segs[k];
    ctx.globalAlpha = on.includes(k) ? 1 : 0.1;
    ctx.beginPath();
    ctx.moveTo(s[0], s[1]);
    ctx.lineTo(s[2], s[3]);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawNumber4(ctx, x, y, w, h, str, color) {
  const gap = w * 0.22;
  [...String(str).padStart(4, ' ').slice(-4)].forEach((ch, i) => drawSevenSeg(ctx, x + i * (w + gap), y, w, h, ch, color));
}

const WIRE_COLORS = {
  Negro: '#1b1f26', Amarillo: '#f2c531', Amarilla: '#f2c531', Malla: '#9aa5b1', Verde: '#2fa565', Rojo: '#d8423a', Marrón: '#7a4a2a',
  Blanco: '#e8edf2', Violeta: '#8b5cf6', Gris: '#8b95a1', Azul: '#3b82f6', Rosa: '#e879a6', 'Azul-Rojo': 'linear-gradient(90deg,#3b82f6 0 50%,#d8423a 50% 100%)',
  'Gris-Marrón': 'linear-gradient(90deg,#8b95a1 0 50%,#7a4a2a 50% 100%)',
};

/* ------------------------------------------------------------------ */
/*  Piezas comunes                                                      */
/* ------------------------------------------------------------------ */

function cable(radius, len, axis = 'y', pos = [0, 0, 0], mat) {
  const m = mat || M(0x9ca8b6, 0.34, 0.86);
  const rot = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : undefined;
  return cyl(radius, radius, len, m, { pos, rot }, 20);
}

function ledRow(rig, colors, x0, y, z, gap = 0.2, r = 0.045) {
  return colors.map((c, i) => {
    const m = glow(c, 1.2);
    rig.add(sphere(r, m, { pos: [x0 + i * gap, y, z] }, 12));
    return m;
  });
}

const STEEL = () => M(0xb2bdc9, 0.32, 0.88);
const DARK = () => M(0x24303d, 0.5, 0.45);
const GREY = () => M(0x4a5664, 0.5, 0.55);
const YELLOW = () => M(0xe0a100, 0.45, 0.3);
const BLACK = () => M(0x161b21, 0.85, 0.08);
const CABCOL = () => M(0x3a4756, 0.55, 0.35);

/** Carcasa de central / caja con bornas y placa. */
function enclosure(w, h, d, { color = 0xd5dbe2, rail = false, label = '', ledCols = [0x36d27a, 0xf5b301, 0xd8423a] } = {}) {
  const g = new THREE.Group();
  const body = M(color, 0.55, 0.15);
  const face = M(0x1d2732, 0.5, 0.25);
  g.add(roundedBox(w, h, d, 0.1, body, { pos: [0, 0, 0] }));
  g.add(roundedBox(w * 0.86, h * 0.66, 0.05, 0.06, face, { pos: [0, h * 0.05, d / 2 + 0.012] }));
  // bornas superiores e inferiores
  const nT = 8;
  for (let i = 0; i < nT; i++) {
    const x = -w * 0.38 + (i / (nT - 1)) * w * 0.76;
    g.add(box(w * 0.07, 0.13, d * 0.55, M(0x2e6b57, 0.6, 0.15), { pos: [x, h / 2 + 0.05, 0] }));
    g.add(box(w * 0.07, 0.13, d * 0.55, M(0x2e6b57, 0.6, 0.15), { pos: [x, -h / 2 - 0.05, 0] }));
  }
  const leds = ledRow(g, ledCols, -w * 0.28, -h * 0.28, d / 2 + 0.065, w * 0.13, 0.045);
  if (label) {
    const pl = labelPlate(label, w * 0.62, h * 0.2, { w: 640, h: 160, size: 84, bg: '#101820', fg: '#f3f7fb', border: '#f5b301' });
    pl.position.set(0, -h * 0.1, d / 2 + 0.04);
    g.add(pl);
  }
  if (rail) {
    const r = M(0x8e99a6, 0.4, 0.8);
    g.add(box(w + 0.9, 0.22, 0.14, r, { pos: [0, -h / 2 - 0.1, -d / 2 + 0.1] }));
    g.add(box(w + 0.9, 0.06, 0.3, r, { pos: [0, -h / 2 - 0.14, -d / 2 + 0.05] }));
    g.add(box(w + 0.9, 0.06, 0.3, r, { pos: [0, -h / 2 - 0.02, -d / 2 + 0.05] }));
  }
  return { g, leds };
}

/* ------------------------------------------------------------------ */
/*  Sensores                                                            */
/* ------------------------------------------------------------------ */

function buildIlc(kind) {
  const isCan = kind === 'ilc-canopen';
  const is3 = kind === 'ilc3';
  const isLmc = kind === 'lmc';
  const g = new THREE.Group();
  const rig = new THREE.Group();
  g.add(rig);
  const cableTop = new THREE.Group();
  const cableBot = new THREE.Group();
  g.add(cableTop, cableBot);
  const nCab = isLmc ? 2 : 3;
  const cabXs = nCab === 2 ? [-0.28, 0.28] : [-0.55, 0, 0.55];
  cabXs.forEach((x) => {
    cableTop.add(cable(0.1, 2.7, 'y', [x, 2.15, 0]));
    cableBot.add(cable(0.1, 2.7, 'y', [x, -2.15, 0]));
  });
  // cuerpo del sensor abrazando los cables
  const wBody = nCab === 2 ? 1.25 : nCab === 3 ? 1.95 : 1.9;
  rig.add(roundedBox(wBody, is3 ? 0.95 : 0.85, 0.95, 0.14, YELLOW(), { pos: [0, 0, 0] }));
  rig.add(roundedBox(wBody * 0.86, is3 ? 0.62 : 0.52, 0.08, 0.08, M(0x1b2530, 0.5, 0.25), { pos: [0, 0, 0.5] }));
  // bridas / tornillos Allen
  cabXs.forEach((x) => {
    rig.add(box(0.34, 0.1, 1.06, STEEL(), { pos: [x, 0.46, 0] }));
    rig.add(box(0.34, 0.1, 1.06, STEEL(), { pos: [x, -0.46, 0] }));
    rig.add(cyl(0.055, 0.055, 0.18, M(0x1b232c, 0.4, 0.7), { pos: [x, 0.56, 0.35] }, 6));
  });

  const lcd = is3
    ? makeScreen(300, 150, wBody * 0.62, 0.32, (ctx, w, h, d) => {
        ctx.fillStyle = '#090d10';
        ctx.fillRect(0, 0, w, h);
        drawNumber4(ctx, 26, 22, 38, 104, d.val, d.alarm ? '#ff6b5b' : '#ff5a4a');
      })
    : null;
  if (lcd) {
    lcd.mesh.position.set(-wBody * 0.12, 0.14, 0.552);
    rig.add(lcd.mesh);
  }
  const leds = ledRow(rig, isCan ? [0x36d27a, 0xf5b301] : is3 ? [0x36d27a, 0xf5b301, 0xd8423a] : [0x36d27a, 0xf5b301], is3 ? wBody * 0.24 : isCan ? 0.0 : -0.25, is3 ? 0.14 : 0.12, 0.555, 0.16, 0.05);

  // conector / prensaestopas
  if (isCan) {
    rig.add(roundedBox(0.34, 0.36, 0.3, 0.06, DARK(), { pos: [wBody / 2 + 0.16, 0.05, 0.05] }));
    for (let i = 0; i < 5; i++) rig.add(sphere(0.032, M(0xc9a227, 0.4, 0.8), { pos: [wBody / 2 + 0.34, -0.07 + i * 0.06, 0.05] }, 10));
  } else {
    rig.add(cyl(0.1, 0.1, 0.34, DARK(), { pos: [wBody / 2 + 0.12, -0.12, 0], rot: [0, 0, Math.PI / 2] }, 16));
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wBody / 2 + 0.28, -0.12, 0),
      new THREE.Vector3(wBody / 2 + 0.75, -0.6, 0.2),
      new THREE.Vector3(wBody / 2 + 0.9, -1.5, 0.25),
    ]);
    rig.add(new THREE.Mesh(new THREE.TubeGeometry(c, 26, 0.045, 8, false), BLACK()));
  }
  if (isLmc) {
    // mando separado conectado por cable
    const cmd = new THREE.Group();
    cmd.position.set(1.75, -1.05, 0.15);
    g.add(cmd);
    cmd.add(roundedBox(1.25, 1.5, 0.55, 0.1, M(0xd5dbe2, 0.55, 0.2)));
    cmd.add(roundedBox(1.0, 1.12, 0.06, 0.07, M(0x1d2732, 0.5, 0.25), { pos: [0, 0.06, 0.3] }));
    const pl = labelPlate('LMC', 0.7, 0.22, { bg: '#101820', border: '#f5b301', size: 90 });
    pl.position.set(0, 0.0, 0.34);
    cmd.add(pl);
    const cl = ledRow(cmd, [0x36d27a, 0xf5b301], -0.2, 0.34, 0.35, 0.18, 0.045);
    leds.push(...cl);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wBody / 2 + 0.28, -0.12, 0),
      new THREE.Vector3(wBody / 2 + 0.55, -0.85, 0.15),
      new THREE.Vector3(1.15, -0.95, 0.15),
    ]);
    rig.add(new THREE.Mesh(new THREE.TubeGeometry(c2, 24, 0.045, 8, false), BLACK()));
  }

  let acc = 0;
  let val = 3250;
  return {
    group: g,
    frame: { dir: [0.42, 0.24, 1], pad: 1.08, targetOffset: isLmc ? [0.55, -0.25, 0] : [0, 0.05, 0] },
    tags: [
      { text: isCan ? 'Sensor multi-cable · CANopen' : isLmc ? 'Sensor LMC sobre 2 cables' : `Sensor sobre ${nCab} cables`, anchor: [-wBody / 2 + 0.05, 0.52, 0.2], opts: { tone: 'amber', dx: -20, dy: -18 } },
      { text: is3 ? 'Display 4 dígitos · 3 alarmas' : isCan ? 'Salida digital CANopen' : 'Brida universal · calibración automática', anchor: [wBody * 0.1, -0.42, 0.55], opts: { tone: 'teal', dx: 8, dy: 26 } },
      isLmc
        ? { text: 'Unidad de control separada', anchor: [2.35, -0.35, 0.3], opts: { tone: 'plain', dx: 14, dy: -10 } }
        : { text: 'Esquema didáctico', anchor: [-wBody / 2, -0.9, 0.1], opts: { tone: 'plain', dx: -16, dy: 12 } },
    ],
    update(dt, t) {
      const k = Math.sin(t * 0.9);
      cableTop.position.y = k * 0.02;
      cableBot.position.y = -k * 0.02;
      rig.position.y = k * 0.035;
      leds.forEach((m, i) => (m.emissiveIntensity = 0.6 + 1.5 * pulse(t, isCan ? 4 + i : 2.2, i * 1.7)));
      if (is3 && lcd) {
        acc += dt;
        if (acc > 0.35) {
          acc = 0;
          val += 35;
          if (val > 3920) val = 2980;
          lcd.redraw({ val: String(val), alarm: val > 3800 });
        }
      }
    },
    status: is3 ? 'lectura simulada de carga en el display' : 'cables trabajando a tracción (esquema)',
  };
}

function buildWr() {
  const g = new THREE.Group();
  g.add(cable(0.11, 5.6, 'y', [0, 0, 0]));
  const rig = new THREE.Group();
  g.add(rig);
  // mordaza en dos mitades
  rig.add(roundedBox(0.86, 0.95, 0.4, 0.1, CABCOL(), { pos: [0, 0, 0.34] }));
  rig.add(roundedBox(0.86, 0.95, 0.4, 0.1, CABCOL(), { pos: [0, 0, -0.34] }));
  rig.add(cyl(0.085, 0.085, 0.32, DARK(), { pos: [0, 0.52, 0] }, 6));
  rig.add(cyl(0.085, 0.085, 0.32, DARK(), { pos: [0, -0.52, 0] }, 6));
  rig.add(box(0.5, 0.3, 0.05, M(0x111a22, 0.45, 0.2), { pos: [0, 0.05, 0.56] }));
  const pl = labelPlate('WR', 0.42, 0.16, { bg: '#101820', border: '#f5b301', size: 96 });
  pl.position.set(0, 0.05, 0.59);
  rig.add(pl);
  const led = ledRow(rig, [0x36d27a], 0.0, -0.28, 0.575, 0.1, 0.045)[0];
  const c = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, -0.15, 0.34),
    new THREE.Vector3(1.15, -0.9, 0.4),
    new THREE.Vector3(1.55, -2.2, 0.35),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.05, 8, false), BLACK()));
  return {
    group: g,
    frame: { dir: [0.36, 0.22, 1], pad: 1.05, targetOffset: [0.1, 0, 0] },
    tags: [
      { text: 'Sensor WR · 1 por cable', anchor: [-0.45, 0.46, 0.3], opts: { tone: 'amber', dx: -22, dy: -16 } },
      { text: 'Hasta 1.000 kg · 150 % RC', anchor: [0.45, -0.36, 0.42], opts: { tone: 'teal', dx: 16, dy: 18 } },
      { text: 'Cable de señal a la central MWR', anchor: [1.5, -1.7, 0.35], opts: { tone: 'plain', dx: 14, dy: 10 } },
    ],
    update(dt, t) {
      rig.position.y = Math.sin(t * 1.1) * 0.03;
      led.emissiveIntensity = 0.7 + 1.5 * pulse(t, 3.2);
    },
    status: 'sensor individual midiendo la tensión de un cable',
  };
}

function buildHps() {
  const g = new THREE.Group();
  // cinta plana / cable grueso
  g.add(cable(0.2, 6.2, 'y', [0, 0, 0]));
  g.add(box(1.5, 6.3, 0.04, M(0x1a2028, 0.9, 0.05), { pos: [0.02, 0, -0.2] }));
  const rig = new THREE.Group();
  g.add(rig);
  rig.add(roundedBox(1.45, 1.35, 1.05, 0.16, YELLOW(), { pos: [0, 0, 0] }));
  rig.add(roundedBox(1.18, 0.78, 0.08, 0.08, M(0x1b2530, 0.5, 0.25), { pos: [0, 0.08, 0.55] }));
  rig.add(box(1.55, 0.12, 1.15, STEEL(), { pos: [0, 0.7, 0] }));
  rig.add(box(1.55, 0.12, 1.15, STEEL(), { pos: [0, -0.7, 0] }));
  for (const sx of [-0.62, 0.62]) {
    rig.add(cyl(0.07, 0.07, 0.22, DARK(), { pos: [sx, 0.8, 0.2] }, 6));
    rig.add(cyl(0.07, 0.07, 0.22, DARK(), { pos: [sx, -0.8, 0.2] }, 6));
  }
  const pl = labelPlate('HPS 5.000', 0.9, 0.24, { bg: '#101820', border: '#f5b301', size: 72 });
  pl.position.set(0, -0.2, 0.6);
  rig.add(pl);
  const leds = ledRow(rig, [0x36d27a, 0xf5b301], -0.3, 0.34, 0.6, 0.2, 0.05);
  // muelle / célula en el puente
  rig.add(cyl(0.16, 0.16, 0.9, STEEL(), { pos: [0, 0, -0.62], rot: [0, 0, Math.PI / 2] }, 20));
  return {
    group: g,
    frame: { dir: [0.5, 0.22, 1], pad: 1.08, targetOffset: [0, 0, -0.05] },
    tags: [
      { text: 'Cuerpo único sobre cable o cinta plana', anchor: [-0.7, 0.78, 0.3], opts: { tone: 'amber', dx: -18, dy: -18 } },
      { text: '500 / 1.000 / 5.000 kg por sensor', anchor: [0.72, -0.5, 0.6], opts: { tone: 'teal', dx: 16, dy: 16 } },
      { text: 'Esquema didáctico', anchor: [-0.2, -2.1, 0.2], opts: { tone: 'plain', dx: -14, dy: 10 } },
    ],
    update(dt, t) {
      const k = Math.sin(t * 1.4);
      rig.position.y = k * 0.025;
      rig.rotation.z = k * 0.006;
      leds.forEach((m, i) => (m.emissiveIntensity = 0.7 + 1.5 * pulse(t, 3 + i, i)));
    },
    status: 'tracción oscilante sobre la cinta (esquema)',
  };
}

function buildMbs() {
  const g = new THREE.Group();
  const xs = [-1.1, 0, 1.1];
  xs.forEach((x) => g.add(cable(0.095, 5.3, 'y', [x, 0, 0])));
  const rigs = xs.map((x) => {
    const r = new THREE.Group();
    g.add(r);
    r.add(roundedBox(0.82, 0.82, 0.72, 0.12, CABCOL()));
    r.add(box(0.94, 0.1, 0.8, STEEL(), { pos: [0, 0.44, 0] }));
    r.add(box(0.94, 0.1, 0.8, STEEL(), { pos: [0, -0.44, 0] }));
    r.add(cyl(0.11, 0.11, 0.2, DARK(), { pos: [x === 1.1 ? 0.42 : -0.42, -0.2, 0.2], rot: [0, 0, Math.PI / 2] }, 16));
    const lm = glow(0x36d27a, 1.2);
    r.add(sphere(0.045, lm, { pos: [0, 0.2, 0.4] }, 12));
    r.position.x = x;
    return { r, lm };
  });
  // central separada
  const cmd = new THREE.Group();
  cmd.position.set(0, 1.65, -0.55);
  g.add(cmd);
  const enc = enclosure(1.8, 1.05, 0.55, { label: 'MBS', rail: true });
  cmd.add(enc.g);
  xs.forEach((x, i) => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.35, 0.2),
      new THREE.Vector3(x * 0.85, -1.2, -0.05),
      new THREE.Vector3(x * 0.7, -1.55, -0.5),
      new THREE.Vector3(x * 0.62, 1.32, -0.55),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 36, 0.035, 8, false), BLACK()));
  });
  return {
    group: g,
    frame: { dir: [0.34, 0.26, 1], pad: 1.08, targetOffset: [0, 0.35, 0] },
    tags: [
      { text: 'Varios cuerpos sensores sobre los cables', anchor: [-1.1, -0.55, 0.36], opts: { tone: 'amber', dx: -24, dy: 14 } },
      { text: 'Central separada', anchor: [0.95, 1.98, -0.4], opts: { tone: 'teal', dx: 16, dy: -8 } },
      { text: 'Esquema didáctico', anchor: [1.1, 0.5, 0.3], opts: { tone: 'plain', dx: 20, dy: -6 } },
    ],
    update(dt, t) {
      rigs.forEach(({ r, lm }, i) => {
        r.position.y = Math.sin(t * 0.9 + i * 0.5) * 0.03;
        lm.emissiveIntensity = 0.6 + 1.5 * pulse(t, 2.6, i * 1.1);
      });
      enc.leds.forEach((m, i) => (m.emissiveIntensity = 0.6 + 1.4 * pulse(t, 2, i)));
    },
    status: 'conjunto multi-cuerpo (esquema)',
  };
}

function buildCab() {
  const g = new THREE.Group();
  const rig = new THREE.Group();
  g.add(rig);
  // bastidor y cabina
  rig.add(roundedBox(3.4, 2.3, 2.5, 0.14, M(0x596776, 0.55, 0.4), { pos: [0, 1.9, 0] }));
  rig.add(roundedBox(2.7, 0.9, 0.08, 0.08, M(0x0f1a24, 0.3, 0.3, { emissive: 0x1b3a4a, emissiveIntensity: 0.6 }), { pos: [0, 2.05, 1.26] }));
  rig.add(box(3.55, 0.16, 2.65, STEEL(), { pos: [0, 3.08, 0] }));
  // plataforma inferior que apoya sobre los sensores
  const plat = new THREE.Group();
  g.add(plat);
  plat.add(box(3.7, 0.18, 2.8, DARK(), { pos: [0, 0.56, 0] }));
  const sensors = [];
  for (const sx of [-1.25, 1.25]) for (const sz of [-0.85, 0.85]) {
    const s = new THREE.Group();
    s.position.set(sx, 0.2, sz);
    plat.add(s);
    s.add(roundedBox(0.62, 0.42, 0.62, 0.08, YELLOW()));
    s.add(box(0.68, 0.09, 0.68, STEEL(), { pos: [0, 0.24, 0] }));
    s.add(box(0.68, 0.09, 0.68, STEEL(), { pos: [0, -0.24, 0] }));
    sensors.push(s);
  }
  // hueco / foso
  plat.add(box(4.4, 0.14, 3.4, M(0x2d3640, 0.7, 0.3), { pos: [0, -0.02, 0] }));
  return {
    group: g,
    frame: { dir: [0.42, 0.3, 1], pad: 1.1, targetOffset: [0, 1.35, 0] },
    tags: [
      { text: 'Cabina', anchor: [1.72, 2.35, 0.6], opts: { tone: 'plain', dx: 18, dy: -10 } },
      { text: '4 sensores CAB 800 bajo la cabina', anchor: [-1.25, 0.5, 0.45], opts: { tone: 'amber', dx: -28, dy: 22 } },
      { text: 'Central LMCAB · hasta 8 sensores', anchor: [1.3, -0.05, 1.2], opts: { tone: 'teal', dx: 14, dy: 14 } },
    ],
    update(dt, t) {
      const load = 0.5 + 0.5 * Math.sin(t * 0.8);
      plat.position.y = load * 0.09;
      sensors.forEach((s, i) => s.scale.set(1, 1 - 0.04 * load * (0.7 + 0.3 * Math.sin(i + t)), 1));
    },
    status: 'carga variable comprimiendo los sensores de cabina (esquema)',
  };
}

function buildVg() {
  const g = new THREE.Group();
  // viga I
  const viga = M(0x6f7c8a, 0.5, 0.7);
  g.add(box(5.4, 0.16, 1.0, viga, { pos: [0, 2.35, 0] }));
  g.add(box(5.4, 0.16, 1.0, viga, { pos: [0, 1.65, 0] }));
  g.add(box(5.4, 0.62, 0.16, viga, { pos: [0, 2.0, 0] }));
  for (const sx of [-2.5, 2.5]) g.add(cyl(0.09, 0.09, 0.9, DARK(), { pos: [sx, 2.75, 0] }, 14));
  // sensor bajo la viga
  const rig = new THREE.Group();
  rig.position.set(0, 1.38, 0);
  g.add(rig);
  rig.add(roundedBox(1.35, 0.3, 0.95, 0.08, CABCOL()));
  rig.add(cyl(0.09, 0.09, 0.24, DARK(), { pos: [-0.45, 0.2, 0.28] }, 14));
  rig.add(cyl(0.09, 0.09, 0.24, DARK(), { pos: [0.45, 0.2, 0.28] }, 14));
  rig.add(cyl(0.09, 0.09, 0.24, STEEL(), { pos: [-0.45, -0.25, 0.28] }, 14));
  rig.add(cyl(0.09, 0.09, 0.24, STEEL(), { pos: [0.45, -0.25, 0.28] }, 14));
  const pl = labelPlate('VG · BEAM SENSOR', 1.0, 0.17, { bg: '#101820', border: '#f5b301', size: 58 });
  pl.position.set(0, 0, 0.49);
  rig.add(pl);
  const lm = glow(0x36d27a, 1.3);
  rig.add(sphere(0.05, lm, { pos: [0.58, -0.02, 0.48] }, 12));
  // masas calibradas colgando
  const mass = new THREE.Group();
  mass.position.set(0, 0.35, 0);
  g.add(mass);
  mass.add(cyl(0.025, 0.025, 0.9, STEEL(), { pos: [0, 0.75, 0] }, 10));
  mass.add(torus(0.1, 0.03, STEEL(), { pos: [0, 1.18, 0] }, 10, 24));
  mass.add(cyl(0.42, 0.42, 0.2, M(0x39434f, 0.5, 0.6), { pos: [0, 0.1, 0] }, 28));
  mass.add(cyl(0.42, 0.42, 0.2, M(0x39434f, 0.5, 0.6), { pos: [0, -0.12, 0] }, 28));
  const wire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.62, 1.34, 0.1),
    new THREE.Vector3(1.2, 1.1, 0.4),
    new THREE.Vector3(1.45, 0.2, 0.6),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 24, 0.035, 8, false), BLACK()));
  return {
    group: g,
    frame: { dir: [0.36, 0.18, 1], pad: 1.1, targetOffset: [0, 1.15, 0] },
    tags: [
      { text: 'Viga o perfil rígido (U, I o chapa plegada)', anchor: [-2.2, 2.5, 0.4], opts: { tone: 'plain', dx: -10, dy: -18 } },
      { text: 'Sensor de viga VG', anchor: [0.7, 1.42, 0.48], opts: { tone: 'amber', dx: 22, dy: 12 } },
      { text: 'Masas calibradas · capacidad ilimitada', anchor: [0.42, 0.0, 0.3], opts: { tone: 'teal', dx: 22, dy: 22 } },
    ],
    update(dt, t) {
      mass.position.y = 0.35 + Math.sin(t * 2.1) * 0.03;
      mass.rotation.z = Math.sin(t * 1.3) * 0.035;
      rig.scale.y = 1 - Math.sin(t * 2.1) * 0.012;
      lm.emissiveIntensity = 0.7 + 1.3 * pulse(t, 3.5);
    },
    status: 'viga flexionando con la masa calibrada (esquema)',
  };
}

function buildCcp() {
  const g = new THREE.Group();
  const rig = new THREE.Group();
  g.add(rig);
  // bancada / chasis
  rig.add(box(4.4, 0.18, 2.2, M(0x5d6a78, 0.55, 0.6), { pos: [0, 0.05, 0] }));
  rig.add(box(0.2, 1.2, 2.0, M(0x5d6a78, 0.55, 0.6), { pos: [-2.0, 0.7, 0] }));
  rig.add(box(0.2, 1.2, 2.0, M(0x5d6a78, 0.55, 0.6), { pos: [2.0, 0.7, 0] }));
  // dos cuerpos sensores CCP
  const cells = [-0.95, 0.95].map((x) => {
    const c = new THREE.Group();
    c.position.set(x, 0.42, 0);
    rig.add(c);
    c.add(roundedBox(0.95, 0.5, 1.25, 0.1, YELLOW()));
    c.add(box(1.02, 0.1, 1.32, STEEL(), { pos: [0, 0.22, 0] }));
    c.add(box(1.02, 0.1, 1.32, STEEL(), { pos: [0, -0.22, 0] }));
    const l = glow(0x36d27a, 1.2);
    c.add(sphere(0.05, l, { pos: [0, 0, 0.66] }, 12));
    return { c, l };
  });
  // plataforma superior con carga (máquina)
  const top = new THREE.Group();
  top.position.set(0, 0.82, 0);
  rig.add(top);
  top.add(box(3.7, 0.18, 1.9, DARK(), { pos: [0, 0, 0] }));
  top.add(roundedBox(1.8, 1.2, 1.3, 0.12, M(0x41505f, 0.5, 0.5), { pos: [0, 0.7, 0] }));
  top.add(box(0.5, 0.14, 0.5, YELLOW(), { pos: [-0.4, 1.34, 0] }));
  return {
    group: g,
    frame: { dir: [0.44, 0.26, 1], pad: 1.1, targetOffset: [0, 0.65, 0] },
    tags: [
      { text: 'Carga sobre la plataforma', anchor: [0.9, 1.55, 0.2], opts: { tone: 'plain', dx: 18, dy: -12 } },
      { text: 'Sensores CCP bajo la bancada', anchor: [-0.95, 0.5, 0.72], opts: { tone: 'amber', dx: -26, dy: 20 } },
      { text: '2.000 / 4.000 kg · 1:1, 2:1 y 4:1', anchor: [1.2, 0.2, 0.7], opts: { tone: 'teal', dx: 18, dy: 16 } },
    ],
    update(dt, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 1.05);
      top.position.y = 0.82 - k * 0.035;
      cells.forEach(({ c, l }, i) => {
        c.scale.y = 1 - k * 0.035;
        l.emissiveIntensity = 0.7 + 1.4 * pulse(t, 3, i * 1.2);
      });
    },
    status: 'bancada cargada sobre dos sensores CCP (esquema)',
  };
}

function buildSpb() {
  const g = new THREE.Group();
  // central hidráulica: cilindro y pistón
  const rig = new THREE.Group();
  g.add(rig);
  rig.add(cyl(0.42, 0.42, 3.4, M(0x3b4856, 0.5, 0.6), { pos: [-1.25, 0, 0] }, 32));
  rig.add(cyl(0.48, 0.48, 0.24, STEEL(), { pos: [-1.25, 1.68, 0] }, 32));
  rig.add(cyl(0.48, 0.48, 0.24, STEEL(), { pos: [-1.25, -1.68, 0] }, 32));
  const piston = cyl(0.16, 0.16, 2.4, M(0xc8d1da, 0.25, 0.92), { pos: [-1.25, 2.7, 0] }, 24);
  g.add(piston);
  const pistonHead = box(1.1, 0.2, 1.1, DARK(), { pos: [-1.25, 3.9, 0] });
  g.add(pistonHead);
  // conducto de presión al presostato
  const pipe = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.83, 1.1, 0),
    new THREE.Vector3(-0.3, 1.25, 0.15),
    new THREE.Vector3(0.1, 0.9, 0.2),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(pipe, 20, 0.085, 10, false), STEEL()));
  // caja SPB con display de presión
  const boxG = new THREE.Group();
  boxG.position.set(0, 0.55, 0.2);
  g.add(boxG);
  boxG.add(roundedBox(1.3, 1.25, 0.62, 0.12, YELLOW()));
  boxG.add(roundedBox(1.06, 0.88, 0.06, 0.07, M(0x14202a, 0.45, 0.2), { pos: [0, 0.06, 0.33] }));
  const lcd = makeScreen(300, 150, 0.86, 0.43, (ctx, w, h, d) => {
    drawScreenBase(ctx, w, h, 'PRESION');
    ctx.fillStyle = d.alarm ? '#ff6b5b' : '#eaf7ff';
    ctx.font = '800 58px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.bar, w / 2, 92);
  });
  lcd.mesh.position.set(0, 0.12, 0.37);
  boxG.add(lcd.mesh);
  const leds = ledRow(boxG, [0x36d27a, 0xd8423a], -0.3, -0.38, 0.37, 0.6, 0.055);
  boxG.add(cyl(0.11, 0.11, 0.3, STEEL(), { pos: [0, -0.74, 0] }, 18));
  boxG.add(cyl(0.16, 0.16, 0.1, DARK(), { pos: [0, -0.9, 0], rot: [Math.PI / 2, 0, 0] }, 6));
  const pl = labelPlate('SPB', 0.42, 0.16, { bg: '#101820', border: '#f5b301', size: 96 });
  pl.position.set(0.36, -0.38, 0.37);
  boxG.add(pl);
  let acc = 0;
  return {
    group: g,
    frame: { dir: [0.36, 0.2, 1], pad: 1.08, targetOffset: [-0.2, 1.15, 0] },
    tags: [
      { text: 'Cilindro hidráulico', anchor: [-1.8, 1.2, 0.3], opts: { tone: 'plain', dx: -20, dy: -8 } },
      { text: 'Presostato electrónico SPB', anchor: [0.7, 1.0, 0.5], opts: { tone: 'amber', dx: 20, dy: -12 } },
      { text: 'Display de presión real · 2 alarmas', anchor: [0.65, -0.25, 0.52], opts: { tone: 'teal', dx: 20, dy: 18 } },
    ],
    update(dt, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 0.85);
      piston.position.y = 2.55 + k * 0.55;
      pistonHead.position.y = 3.75 + k * 0.55;
      leds[1].emissiveIntensity = k > 0.8 ? 0.6 + 1.8 * pulse(t, 6) : 0.2;
      leds[0].emissiveIntensity = 0.7 + 1.2 * pulse(t, 2.4);
      acc += dt;
      if (acc > 0.15) {
        acc = 0;
        const bar = Math.round(28 + k * 34);
        lcd.redraw({ bar: `${bar} bar`, alarm: k > 0.8 });
      }
    },
    status: 'pistón subiendo y bajando · presión simulada en bar',
  };
}

/* ------------------------------------------------------------------ */
/*  Centrales y equipos                                                 */
/* ------------------------------------------------------------------ */

function buildCentral(item, variant) {
  const g = new THREE.Group();
  const rig = new THREE.Group();
  g.add(rig);
  const enc = enclosure(2.5, 1.7, 0.8, {
    label: variant === 'lm3d' ? 'LM3D' : variant === 'lmcab' ? 'LMCAB' : variant === 'lmcan' ? 'LM-CAN' : variant === 'fa' ? 'FA' : variant === 'mwr4' ? 'MWR-4' : 'MWR-8',
    rail: variant === 'lm3d' || variant === 'lmcan' || variant === 'mwr4',
    color: variant === 'lmcan' ? 0x2c3e50 : variant === 'fa' ? 0x3c4b5a : 0xd5dbe2,
  });
  rig.add(enc.g);
  const relayCount = variant === 'lmcab' ? 2 : variant === 'lmcan' || variant === 'fa' ? 0 : 3;
  const relays = [];
  for (let i = 0; i < relayCount; i++) {
    const r = new THREE.Group();
    r.position.set(-0.62 + i * 0.62, 0.55, 0.44);
    rig.add(r);
    r.add(box(0.46, 0.42, 0.34, M(0x2b5fa8, 0.5, 0.2)));
    r.add(box(0.3, 0.1, 0.04, M(0x101820, 0.5, 0.2), { pos: [0, 0.08, 0.18] }));
    relays.push(r);
  }
  // cables de entrada / salida
  const leads = [];
  const nLeads = variant === 'mwr4' ? 4 : variant === 'mwr8' ? 8 : variant === 'lmcab' ? 6 : variant === 'lmcan' ? 2 : variant === 'fa' ? 2 : 3;
  for (let i = 0; i < nLeads; i++) {
    const x = -0.95 + (i / Math.max(1, nLeads - 1)) * 1.9;
    const isSensor = (variant === 'mwr4' || variant === 'mwr8') && i < (variant === 'mwr4' ? 4 : 8);
    const yTop = isSensor ? 1.65 : 1.35;
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x * 0.9, yTop, 0),
      new THREE.Vector3(x, yTop + 0.55, 0.15),
      new THREE.Vector3(x * 1.05, yTop + 1.2, variant === 'fa' ? 0.3 : 0.05),
    ]);
    rig.add(new THREE.Mesh(new THREE.TubeGeometry(c, 18, isSensor ? 0.05 : 0.04, 8, false), isSensor ? BLACK() : i % 3 === 0 ? M(0xd8423a, 0.6, 0.1) : i % 3 === 1 ? BLACK() : M(0x2f8f5b, 0.6, 0.1)));
    if (isSensor) {
      const cap = cyl(0.13, 0.13, 0.24, STEEL(), { pos: [x * 1.05, yTop + 1.25, 0.05] }, 18);
      rig.add(cap);
      if (variant === 'mwr8' && i >= 4) cap.visible = true;
    }
    leads.push(x);
  }
  // etiqueta de variante en la parte superior
  if (variant === 'fa') {
    rig.add(cyl(0.07, 0.07, 0.5, STEEL(), { pos: [-0.6, 1.06, 0.1] }, 14));
    rig.add(sphere(0.18, M(0x161b21, 0.8, 0.1), { pos: [0.6, 0.95, 0.3] }, 18));
  }
  if (variant === 'lmcan') {
    for (let i = 0; i < 5; i++) rig.add(sphere(0.04, M(0xe0a100, 0.4, 0.8), { pos: [1.35, -0.2 + i * 0.09, 0.14] }, 10));
    rig.add(roundedBox(0.3, 0.42, 0.32, 0.05, DARK(), { pos: [1.35, 0.3, 0.05] }));
  }
  const relayState = relays.map(() => 0);
  let acc = 0;
  return {
    group: g,
    frame: { dir: [0.34, 0.22, 1], pad: 1.12, targetOffset: [0, 0.55, 0] },
    tags: [
      { text: item.name, anchor: [0.8, 0.82, 0.45], opts: { tone: 'amber', dx: 22, dy: -16 } },
      { text: variant === 'mwr4' || variant === 'mwr8' ? `Entradas de sensores WR` : variant === 'lmcab' ? 'Hasta 8 sensores CAB 800' : variant === 'lmcan' ? 'Comunicación CANopen' : variant === 'fa' ? '230 Vac → 30 Vdc' : '3 relés · 250 V 3 A', anchor: [-0.8, -0.95, 0.42], opts: { tone: 'teal', dx: -20, dy: 20 } },
      { text: item.id === 'mwr8' ? 'Discrepancia 4 / 8 sensores (ver nota)' : 'Esquema didáctico', anchor: [1.3, -0.92, 0.3], opts: { tone: 'plain', dx: 18, dy: 14 } },
    ],
    update(dt, t) {
      rig.position.y = Math.sin(t * 1.1) * 0.015;
      enc.leds.forEach((m, i) => (m.emissiveIntensity = 0.5 + 1.6 * pulse(t, 2 + i * 0.7, i * 1.3)));
      acc += dt;
      if (acc > 0.7) {
        acc = 0;
        const pick = Math.floor(t * 0.4) % Math.max(1, relays.length);
        relays.forEach((r, i) => {
          r.position.z = 0.44 + (i === pick ? 0.07 : 0);
        });
      }
    },
    status: variant === 'lmcan' ? 'trama CANopen parpadeando (esquema)' : 'relés y LEDs conmutando (esquema)',
  };
}

function buildUsb() {
  const g = new THREE.Group();
  const boxes = [
    { w: 1.55, label: 'P-USB-BOX-001 · 8 USB', n: 8, pos: [-1.35, 0.3, 0] },
    { w: 1.55, label: 'P-USB-BOX-002 · 16 USB', n: 16, pos: [0.35, 0.3, 0] },
    { w: 1.55, label: 'P-BOX-001 · 8×5 pines', n: 8, pos: [2.05, 0.3, 0], round: true },
  ];
  const leds = [];
  boxes.forEach((b) => {
    const r = new THREE.Group();
    r.position.set(...b.pos);
    g.add(r);
    r.add(roundedBox(b.w, 0.9, 0.65, 0.09, M(0xcdd5dd, 0.55, 0.25)));
    r.add(roundedBox(b.w * 0.86, 0.5, 0.05, 0.05, M(0x17212b, 0.5, 0.2), { pos: [0, 0.04, 0.34] }));
    const cols = Math.ceil(b.n / 2);
    for (let i = 0; i < b.n; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = -b.w * 0.36 + (col / Math.max(1, cols - 1)) * b.w * 0.72;
      if (b.round) r.add(cyl(0.055, 0.055, 0.08, M(0x0c141c, 0.5, 0.3), { pos: [x, 0.13 - row * 0.17, 0.37], rot: [Math.PI / 2, 0, 0] }, 12));
      else r.add(box(0.075, 0.075, 0.06, M(0x0c141c, 0.5, 0.3), { pos: [x, 0.13 - row * 0.17, 0.37] }));
    }
    const pl = labelPlate(b.label, b.w * 0.9, 0.2, { size: 56, bg: '#101820', border: '#f5b301' });
    pl.position.set(0, -0.3, 0.345);
    r.add(pl);
    leds.push(ledRow(r, [0x36d27a], b.w * 0.36, 0.36, 0.345, 0.1, 0.04)[0]);
    // cable USB hacia el PC
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(b.pos[0], -0.18, 0),
      new THREE.Vector3(b.pos[0] + 0.1, -0.75, 0.25),
      new THREE.Vector3(-0.2, -1.05, 0.35),
      new THREE.Vector3(0.6, -0.85, 0.4),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.04, 8, false), BLACK()));
  });
  return {
    group: g,
    frame: { dir: [0.32, 0.24, 1], pad: 1.1, targetOffset: [0.2, 0, 0] },
    tags: [
      { text: 'Cajas de conexión USB', anchor: [-1.9, 0.82, 0.2], opts: { tone: 'amber', dx: -18, dy: -16 } },
      { text: '8 / 16 puertos USB · 8 entradas de 5 pines', anchor: [0.3, -0.28, 0.42], opts: { tone: 'teal', dx: 0, dy: 26 } },
      { text: 'Esquema didáctico', anchor: [2.9, 0.7, 0.1], opts: { tone: 'plain', dx: 8, dy: -8 } },
    ],
    update(dt, t) {
      leds.forEach((m, i) => (m.emissiveIntensity = 0.5 + 1.6 * pulse(t, 3 + i, i * 2)));
    },
    status: 'puertos USB con actividad simulada',
  };
}

function buildIndicadores() {
  const g = new THREE.Group();
  const rig = new THREE.Group();
  g.add(rig);
  // panel de cabina con 4 indicadores ML / MP / LPM / PL
  rig.add(roundedBox(4.4, 2.4, 0.16, 0.1, M(0xc8d0d8, 0.5, 0.5), { pos: [0, 1.2, -0.12] }));
  const models = ['ML BASIC', 'MP PROGRESSIVE', 'LPM PROGRESSIVE', 'PL BASIC'];
  const screens = [];
  models.forEach((name, i) => {
    const x = -1.6 + i * 1.07;
    const grp = new THREE.Group();
    grp.position.set(x, 1.35, 0);
    rig.add(grp);
    grp.add(roundedBox(0.86, 1.5, 0.18, 0.09, M(0x222c37, 0.5, 0.35), { pos: [0, 0, 0.08] }));
    const progressive = i === 1 || i === 2;
    const scr = makeScreen(200, 260, 0.62, 0.8, (ctx, w, h, d) => {
      ctx.fillStyle = '#070d13';
      ctx.fillRect(0, 0, w, h);
      if (d.prog) {
        // figura humana por porciones progresivas
        const parts = [
          [0, -86, 44, 44, 'circle'], // cabeza
          [0, -28, 78, 54, 'torso'],
          [0, 32, 66, 46, 'torso'],
          [-25, 88, 26, 62, 'leg'], [25, 88, 26, 62, 'leg'],
        ];
        const lit = d.level;
        parts.forEach((p, k) => {
          ctx.fillStyle = k < lit ? (d.over ? '#ff5a4a' : '#36d27a') : 'rgba(120,140,160,0.18)';
          ctx.beginPath();
          if (p[4] === 'circle') ctx.arc(w / 2 + p[0], h / 2 + p[1], p[2] / 2, 0, Math.PI * 2);
          else if (p[4] === 'leg') ctx.roundRect(w / 2 + p[0] - p[2] / 2, h / 2 + p[1] - p[3] / 2, p[2], p[3], 10);
          else ctx.roundRect(w / 2 + p[0] - p[2] / 2, h / 2 + p[1] - p[3] / 2, p[2], p[3], 14);
          ctx.fill();
        });
      } else {
        // BASIC: barra + parpadeo + zumbador
        const rows = 5;
        for (let k = 0; k < rows; k++) {
          ctx.fillStyle = k < d.level ? (d.over ? '#ff5a4a' : d.on ? '#f5b301' : '#5a4a12') : 'rgba(120,140,160,0.16)';
          ctx.beginPath();
          ctx.roundRect(38, 28 + k * 38, w - 76, 24, 8);
          ctx.fill();
        }
        ctx.fillStyle = d.over ? '#ff5a4a' : '#7f93a8';
        ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.over ? 'SOBRECARGA' : d.on ? 'ALARMA' : 'EN PESO', w / 2, h - 12);
      }
    });
    scr.mesh.position.set(0, 0.08, 0.24);
    grp.add(scr.mesh);
    const pl = labelPlate(name, 0.82, 0.2, { size: 62, bg: '#101820', border: '#f5b301' });
    pl.position.set(0, -0.88, 0.2);
    grp.add(pl);
    screens.push({ scr, progressive, i });
  });
  let acc = 0;
  return {
    group: g,
    frame: { dir: [0.3, 0.2, 1], pad: 1.1, targetOffset: [0, 0.45, 0] },
    tags: [
      { text: 'BASIC: parpadeo + zumbador', anchor: [-1.6, 2.3, 0.2], opts: { tone: 'amber', dx: -14, dy: -18 } },
      { text: 'PROGRESSIVE: figura humana por porciones', anchor: [0.3, 2.2, 0.2], opts: { tone: 'teal', dx: 10, dy: -24 } },
      { text: '2 hilos sin polaridad', anchor: [-2.3, 0.35, 0.1], opts: { tone: 'plain', dx: -16, dy: 14 } },
      { text: 'Esquema didáctico', anchor: [2.25, 0.35, 0.1], opts: { tone: 'plain', dx: 12, dy: 14 } },
    ],
    update(dt, t) {
      acc += dt;
      if (acc < 0.1) return;
      acc = 0;
      screens.forEach(({ scr, progressive }, k) => {
        const cyc = (t * 0.22 + k * 0.17) % 1;
        const level = Math.min(5, Math.floor(cyc * 6));
        const over = cyc > 0.86;
        scr.redraw({ prog: progressive, level, over, on: Math.floor(t * 3 + k) % 2 === 0 });
      });
    },
    status: 'indicadores de cabina en secuencia de carga (esquema)',
  };
}

function buildRts() {
  const g = new THREE.Group();
  // 6 cables con barras de equilibrado y consola táctil
  const xs = [-1.25, -0.75, -0.25, 0.25, 0.75, 1.25];
  const cables = xs.map((x, i) => {
    const c = cyl(0.045, 0.045, 5.6, M(0x9aa6b4, 0.35, 0.86), { pos: [x, 0.4, 0] }, 16);
    g.add(c);
    // tensor / mordaza
    g.add(roundedBox(0.22, 0.3, 0.22, 0.05, i % 2 ? YELLOW() : STEEL(), { pos: [x, 2.1, 0] }));
    return c;
  });
  // viga superior de equilibrado
  g.add(box(3.1, 0.18, 0.35, DARK(), { pos: [0, 3.32, 0] }));
  // barra de carga inferior
  const beam = new THREE.Group();
  beam.position.set(0, -2.35, 0);
  g.add(beam);
  beam.add(box(3.1, 0.22, 0.42, DARK(), { pos: [0, 0, 0] }));
  xs.forEach((x) => {
    beam.add(cyl(0.075, 0.075, 0.2, STEEL(), { pos: [x, 0.14, 0] }, 16));
    beam.add(sphere(0.05, glow(0x36d27a, 1.6), { pos: [x, 0.26, 0.12] }, 12));
  });
  // consola con pantalla táctil
  const consoleG = new THREE.Group();
  consoleG.position.set(2.35, 0.35, 0.5);
  consoleG.rotation.y = -0.32;
  g.add(consoleG);
  consoleG.add(roundedBox(1.55, 1.95, 0.32, 0.1, M(0xcdd5dd, 0.5, 0.25)));
  consoleG.add(roundedBox(1.3, 1.55, 0.05, 0.06, M(0x0f1922, 0.4, 0.2), { pos: [0, 0.08, 0.18] }));
  const scr = makeScreen(280, 340, 1.18, 1.42, (ctx, w, h, d) => {
    drawScreenBase(ctx, w, h, 'RTS · TENSIONES', '#39c6d6');
    const bw = 26;
    d.bars.forEach((b, i) => {
      const x = 24 + i * 38;
      ctx.fillStyle = '#16303f';
      ctx.fillRect(x, 46, bw, 230);
      ctx.fillStyle = b.color;
      ctx.fillRect(x, 46 + 230 * (1 - b.v), bw, 230 * b.v);
      ctx.fillStyle = '#f5b301';
      ctx.fillRect(x - 4, 46 + 230 * (1 - 0.74) - 2, bw + 8, 2);
      ctx.fillStyle = '#9fc4d6';
      ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), x + bw / 2, 300);
    });
    ctx.fillStyle = '#7fe3ee';
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('6 idiomas · táctil', 16, 318);
  });
  scr.mesh.position.set(0, 0.08, 0.225);
  consoleG.add(scr.mesh);
  // cables de la consola a los sensores WRT
  const cw = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.62, 0.1, 0.4),
    new THREE.Vector3(1.5, -0.7, 0.4),
    new THREE.Vector3(1.25, -1.7, 0.25),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cw, 26, 0.04, 8, false), BLACK()));
  let acc = 0;
  let tt = 0;
  return {
    group: g,
    frame: { dir: [0.34, 0.2, 1], pad: 1.08, targetOffset: [0.55, 0.45, 0] },
    tags: [
      { text: 'Hasta 12 cables (RTS) · 24 (RTS RF)', anchor: [-1.25, 2.6, 0.25], opts: { tone: 'amber', dx: -22, dy: -10 } },
      { text: 'Barras y mordazas de equilibrado', anchor: [-0.5, -2.2, 0.3], opts: { tone: 'teal', dx: -22, dy: 22 } },
      { text: 'Consola táctil · 6 idiomas', anchor: [2.5, 1.55, 0.55], opts: { tone: 'plain', dx: 12, dy: -10 } },
      { text: 'Esquema didáctico', anchor: [2.6, -0.75, 0.45], opts: { tone: 'plain', dx: 10, dy: 10 } },
    ],
    update(dt, t) {
      tt = t;
      beam.position.y = -2.35 + Math.sin(t * 0.9) * 0.05;
      beam.rotation.z = Math.sin(t * 0.45) * 0.002;
      acc += dt;
      if (acc > 0.16) {
        acc = 0;
        const bars = xs.map((x, i) => {
          const target = 0.55 + 0.25 * Math.sin(t * 0.55 + i * 0.8);
          const v = 0.42 + 0.36 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.1)) * 0.6 + target * 0.3;
          return { v: Math.min(1, Math.max(0.1, v)), color: v > 0.86 ? '#ff6b5b' : '#39c6d6' };
        });
        scr.redraw({ bars });
      }
    },
    status: `equilibrando tensiones entre 6 cables (esquema · t=${tt.toFixed(1)} s)`,
  };
}

function buildModel(item) {
  switch (item.id) {
    case 'ilc-canopen':
    case 'ilc2':
    case 'ilc3':
    case 'lmc':
      return buildIlc(item.id);
    case 'wr':
      return buildWr();
    case 'hps':
      return buildHps();
    case 'mbs':
      return buildMbs();
    case 'cab':
      return buildCab();
    case 'vg':
      return buildVg();
    case 'ccp':
      return buildCcp();
    case 'spb':
      return buildSpb();
    case 'usb':
      return buildUsb();
    case 'indicadores':
      return buildIndicadores();
    case 'rts':
      return buildRts();
    default:
      return buildCentral(item, item.id);
  }
}

/* ------------------------------------------------------------------ */
/*  Montaje del módulo                                                  */
/* ------------------------------------------------------------------ */

const GROUPS = [
  { id: 'sensores', label: 'Sensores', items: SENSORS_FULL.map((s) => ({ ...s, isSensor: true })) },
  { id: 'centrales', label: 'Centrales y equipos', items: CONTROLLERS.map((c) => ({ ...c, isSensor: false })) },
];

export function mount(root) {
  const totalItems = SENSORS_FULL.length + CONTROLLERS.length;
  root.innerHTML = `
    ${viewHead({
      num: '09',
      kicker: 'Catálogo',
      tone: 'teal',
      title: 'Sensores y centrales <em>Micelect</em>',
      lead: 'Los 11 sensores y las 9 centrales y equipos de pesaje Micelect, con sus especificaciones, cotas, cableados y notas tal como aparecen en el catálogo: limitadores de carga, sensores de cabina, viga, bancada, presostato hidráulico, fuentes, cajas USB, indicadores y el sistema RTS.',
      source: '5 PESACARGAS DE CABLES.pdf · pp. 8–47',
    })}

    <div class="stats" style="margin-bottom:20px">
      <div class="stat stat--amber"><div class="stat-k">Sensores</div><div class="stat-v">${SENSORS_FULL.length}<small>fichas</small></div><div class="stat-s">de cables, cabina, viga, bancada y presostato</div></div>
      <div class="stat stat--teal"><div class="stat-k">Centrales y equipos</div><div class="stat-v">${CONTROLLERS.length}<small>fichas</small></div><div class="stat-s">LM3D, LMCAB, MWR-4/8, LM-CAN, FA, cajas USB, indicadores y RTS</div></div>
      <div class="stat stat--green"><div class="stat-k">Opciones comparadas</div><div class="stat-v">${OPTIONS_MATRIX.rows.length}<small>filas</small></div><div class="stat-s">matriz de las cinco centrales del catálogo</div></div>
      <div class="stat"><div class="stat-k">Resumen rápido</div><div class="stat-v">${SENSORS_SUMMARY.length}<small>equipos</small></div><div class="stat-s">tabla de un vistazo con capacidades y funciones</div></div>
    </div>

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="mi-wrap">
          <canvas id="mi-canvas" aria-label="Esquema 3D del sensor o central Micelect seleccionado"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="mi-hud"></span>
          </div>
          <div class="stage-bottom" id="mi-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Fichas</div><span class="pill pill--teal" id="mi-count-pill"></span></div>
          <div class="panel-body">
            <div id="mi-tabs"></div>
            <label class="field" id="mi-item-field" style="margin-top:14px">
              <div class="field-label"><span>Sensor / central</span><output id="mi-item-out"></output></div>
              <select id="mi-item"></select>
            </label>
          </div>
        </section>

        <section class="panel" id="mi-ficha">
          <div class="panel-head"><div class="panel-title"><i></i><span id="mi-ficha-title">Ficha</span></div><span class="pill pill--amber" id="mi-ficha-pill"></span></div>
          <div class="panel-body">
            <p class="note" id="mi-ficha-kind" style="margin:0 0 6px"></p>
            <p class="small" id="mi-ficha-summary" style="color:#c9d5e2;line-height:1.5;margin:0 0 10px"></p>
            <div id="mi-ficha-specs"></div>
            <div id="mi-ficha-extra"></div>
          </div>
        </section>
      </aside>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>${esc(OPTIONS_MATRIX.title)}</div><span class="pill pill--amber">${OPTIONS_MATRIX.rows.length} filas</span></div>
        <div class="panel-body">
          <p class="note" style="margin:0 0 10px">${esc(OPTIONS_MATRIX.note)}</p>
          <div id="mi-options"></div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Resumen de sensores y equipos</div><span class="pill pill--teal">${SENSORS_SUMMARY.length} equipos</span></div>
        <div class="panel-body">
          <p class="note" style="margin:0 0 10px">Síntesis de capacidades y funciones de cada equipo según el catálogo (5 PESACARGAS DE CABLES.pdf).</p>
          <div id="mi-summary"></div>
          <div class="callout callout--teal" style="margin-top:12px"><strong>Modelos 3D.</strong> Todos los esquemas del escenario son ilustraciones didácticas generadas por código: las proporciones se aproximan y no son planos acotados. Las cotas reales están en las tablas de cada ficha.</div>
        </div>
      </section>
    </div>`;

  root.querySelector('#mi-options').appendChild(
    buildTable({ cols: OPTIONS_MATRIX.cols, rows: OPTIONS_MATRIX.rows, source: OPTIONS_MATRIX.source }, { maxHeight: true, textWrap: true })
  );
  root.querySelector('#mi-summary').appendChild(
    buildTable({ cols: ['Equipo', 'Tipo', 'Datos clave'], rows: SENSORS_SUMMARY }, { maxHeight: true, textWrap: true })
  );

  const state = { groupId: 'sensores', idx: 0, paused: false, autoRotate: false, t: 0, hudAcc: 0, lastHud: '' };
  const canvas = root.querySelector('#mi-canvas');
  const hud = root.querySelector('#mi-hud');
  const actionsEl = root.querySelector('#mi-actions');
  const tabsHost = root.querySelector('#mi-tabs');
  const itemField = root.querySelector('#mi-item-field');
  const itemSel = root.querySelector('#mi-item');
  const itemOut = root.querySelector('#mi-item-out');
  const fichaTitle = root.querySelector('#mi-ficha-title');
  const fichaPill = root.querySelector('#mi-ficha-pill');
  const fichaKind = root.querySelector('#mi-ficha-kind');
  const fichaSummary = root.querySelector('#mi-ficha-summary');
  const fichaSpecs = root.querySelector('#mi-ficha-specs');
  const fichaExtra = root.querySelector('#mi-ficha-extra');
  const countPill = root.querySelector('#mi-count-pill');

  const stage = createStage(canvas, {
    fov: 36,
    position: [4.6, 2.8, 8.6],
    target: [0, 0.4, 0],
    floor: true,
    floorY: -2.35,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.28,
    minRadius: 3,
    maxRadius: 38,
    exposure: 1.06,
  });

  let current = null;

  function clearModel() {
    if (!current) return;
    current.tags.forEach((t) => t.remove());
    if (current.group.parent) disposeObject(current.group);
    current = null;
  }

  function frameModel(immediate = false) {
    if (!current) return;
    const f = current.frame || {};
    const off = f.targetOffset || [0, 0, 0];
    stage.flyToObject(current.group, {
      pad: f.pad ?? 1.1,
      dir: f.dir || [0.34, 0.24, 1],
      immediate,
      targetOffset: new THREE.Vector3(off[0], off[1], off[2]),
    });
  }

  function updateHud(force = false) {
    if (!current) return;
    const grp = GROUPS.find((x) => x.id === state.groupId);
    const item = grp.items[state.idx];
    const status = typeof current.status === 'function' ? current.status() : current.status || '';
    const html = `<b>${esc(item.name)}</b>${state.paused ? '<span class="sep"></span>en pausa' : status ? `<span class="sep"></span>${esc(status)}` : ''}`;
    if (force || html !== state.lastHud) {
      state.lastHud = html;
      hud.innerHTML = html;
    }
  }

  function makeAction(id, label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost btn--sm';
    b.id = id;
    b.innerHTML = label;
    b.addEventListener('click', onClick);
    actionsEl.appendChild(b);
    return b;
  }
  const btnPause = makeAction('mi-pause', `${icon('pause')} Pausar`, () => {
    state.paused = !state.paused;
    btnPause.classList.toggle('is-on', state.paused);
    btnPause.innerHTML = state.paused ? `${icon('play')} Reanudar` : `${icon('pause')} Pausar`;
    updateHud(true);
  });
  const btnAuto = makeAction('mi-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });
  makeAction('mi-view', `${icon('eye')} Restablecer vista`, () => frameModel(false));

  const tabSeg = buildSeg({
    value: 'sensores',
    cls: 'seg--teal',
    ariaLabel: 'Grupos de fichas Micelect',
    options: GROUPS.map((g) => ({ value: g.id, label: g.label, sub: `${g.items.length} fichas` })),
    onChange: (v) => setGroup(v),
  });
  tabsHost.appendChild(tabSeg);

  function wireList(wiring) {
    if (!wiring) return '';
    if (!Array.isArray(wiring)) return `<p class="small" style="margin:0;color:#c9d5e2">${esc(wiring)}</p>`;
    return `<div class="mi-wires">${wiring
      .map(([label, color]) => `<span class="mi-wire"><i style="background:${WIRE_COLORS[color] || '#8b95a1'}"></i>${esc(label)} <small>${esc(color)}</small></span>`)
      .join('')}</div>`;
  }

  function renderFicha(item) {
    fichaTitle.textContent = item.name;
    fichaKind.textContent = `${item.kind} · ${item.pages} · ${item.source}`;
    fichaSummary.textContent = item.summary;
    fichaPill.textContent = `${item.specs.length} datos`;
    fichaSpecs.replaceChildren();
    fichaSpecs.appendChild(
      buildTable({ cols: ['Especificación', 'Valor'], rows: item.specs, source: item.source }, { maxHeight: true, textWrap: true })
    );
    let extra = '';
    if (item.note) extra += `<div class="callout" style="margin-top:12px"><strong>Nota de discrepancia.</strong> ${esc(item.note)}</div>`;
    if (item.sizes) {
      extra += `<h4 class="mi-sub">${esc(item.sizes.title)}</h4><div id="mi-sizes"></div>`;
      if (item.sizes.note) extra += `<p class="note" style="margin-top:6px">${esc(item.sizes.note)}</p>`;
    }
    if (item.wiring) {
      extra += `<h4 class="mi-sub">Cableado</h4>${wireList(item.wiring)}`;
    }
    if (item.table) {
      extra += `<h4 class="mi-sub">${esc(item.table.title)}</h4><div id="mi-table"></div>`;
    }
    if (item.notes?.length) {
      extra += `<ul class="mi-notes">${item.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
    }
    extra += `<p class="note" style="margin-top:10px">Fuente: ${esc(item.source)}</p>`;
    fichaExtra.innerHTML = extra;
    if (item.sizes) {
      fichaExtra.querySelector('#mi-sizes').appendChild(
        buildTable({ cols: item.sizes.cols, rows: item.sizes.rows }, { maxHeight: true, textWrap: true })
      );
    }
    if (item.table) {
      fichaExtra.querySelector('#mi-table').appendChild(
        buildTable({ cols: item.table.cols, rows: item.table.rows }, { maxHeight: true, textWrap: true })
      );
    }
  }

  function selectItem(idx, immediate = false) {
    const grp = GROUPS.find((g) => g.id === state.groupId);
    state.idx = Math.max(0, Math.min(grp.items.length - 1, idx));
    const item = grp.items[state.idx];
    itemSel.value = String(state.idx);
    itemOut.textContent = `${state.idx + 1}/${grp.items.length}`;

    clearModel();
    const built = buildModel(item);
    const tagHandles = built.tags.map((t) => {
      const anchor = Array.isArray(t.anchor) ? new THREE.Vector3(t.anchor[0], t.anchor[1], t.anchor[2]) : t.anchor;
      return stage.addTag(t.text, anchor, t.opts || {});
    });
    stage.add(built.group);
    current = { group: built.group, frame: built.frame, update: built.update, status: built.status, tags: tagHandles };
    renderFicha(item);
    frameModel(immediate);
    updateHud(true);
  }

  function setGroup(gid) {
    state.groupId = gid;
    tabSeg.setValue(gid);
    const grp = GROUPS.find((g) => g.id === gid);
    itemSel.replaceChildren();
    grp.items.forEach((it, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = it.name;
      itemSel.appendChild(o);
    });
    countPill.textContent = `${grp.items.length} fichas`;
    selectItem(0, true);
  }

  itemSel.addEventListener('change', () => selectItem(Number(itemSel.value)));

  stage.onFrame((dt) => {
    if (!current) return;
    if (!state.paused) {
      state.t += dt;
      current.update?.(dt, state.t);
    }
    state.hudAcc += dt;
    if (state.hudAcc > 0.15) {
      state.hudAcc = 0;
      updateHud(false);
    }
  });

  setGroup('sensores');
  stage.start();

  return () => {
    clearModel();
    stage.dispose();
  };
}
