// Módulo 08 · Cables especiales: altas prestaciones, ascensor, generalista, cordón,
// especiales e inox (1 SOLO CABLES y 2 CABLES), equipos CYE y teoría NTP 155 / EN 12385.
// Los modelos 3D de cable y de equipo son esquemas didácticos generados por código.
import { createStage, THREE, TAU, disposeObject } from '../engine.js';
import { viewHead, buildTable, buildSeg, icon, h, esc, num } from '../ui.js';
import {
  CABLES_ALTAS, CABLES_ASCENSOR2, CABLES_GENERAL2, CABLES_CORDON2, CABLES_INOX,
  EXTRA_CABLES, ASCENSOR_CABLES, COMPENSATION_ROPE, CYE_EQUIPOS, NTP_THEORY, EN_12385_NOTES,
} from '../data.js';
import { M, box, cyl, sphere, torus, roundedBox, place, labelPlate, glow, pulse } from './accesorios/models_kit2.js';

const flatRow = (r) => (Array.isArray(r[0]) ? [...r[0], ...r[1]] : r);

function cableEntry(f, group) {
  return {
    kind: 'cable',
    group,
    id: `${group}:${f.id}`,
    name: f.name,
    sub: f.sub || '',
    source: f.source || '',
    cols: f.cols,
    rows: f.rows.map(flatRow),
    note: f.note || '',
  };
}

function equipEntry(item) {
  return {
    kind: 'equip',
    id: `eq:${item.id || item.name}`,
    name: item.name,
    sub: `Equipo de instalación y mantenimiento · ${item.pages}`,
    source: item.source,
    item,
  };
}

const TABS = [
  {
    id: 'altas',
    label: 'Altas prestaciones',
    sub: `${CABLES_ALTAS.length} familias`,
    desc: 'Cables de altas prestaciones del catálogo CYE (2 CABLES, pp. 19–27): antigiratorios, cordones compactados y alma plastificada, 1960–2160 N/mm².',
    entries: CABLES_ALTAS.map((f) => cableEntry(f, 'altas')),
  },
  {
    id: 'ascensor',
    label: 'Ascensor',
    sub: `${CABLES_ASCENSOR2.length + ASCENSOR_CABLES.length + 1} tablas`,
    desc: 'Cables de ascensor TYCLIFT (2 CABLES, pp. 29–30), suspensión 6×19 y 8×19 con alma textil (1 SOLO CABLES, p. 13) y cuerda Polyestil de compensación (p. 14).',
    entries: [...CABLES_ASCENSOR2, ...ASCENSOR_CABLES, COMPENSATION_ROPE].map((f) => cableEntry(f, 'ascensor')),
  },
  {
    id: 'general',
    label: 'Generalista',
    sub: `${CABLES_GENERAL2.length} familias`,
    desc: 'Cables de uso general del catálogo CYE (2 CABLES, pp. 32–39): antigiratorios 19×7 y 35(M)×7, 6×7 y 6×19 con alma FC o WSC, y 6×36WS.',
    entries: CABLES_GENERAL2.map((f) => cableEntry(f, 'general')),
  },
  {
    id: 'cordon',
    label: 'Cordón',
    sub: `${CABLES_CORDON2.length} familias`,
    desc: 'Cordones 1×7 y 1×19 de 1570 N/mm² (2 CABLES, p. 43), con alma de alambre y dirección de hélice indicada en la referencia.',
    entries: CABLES_CORDON2.map((f) => cableEntry(f, 'cordon')),
  },
  {
    id: 'especiales',
    label: 'Especiales e inox',
    sub: `${EXTRA_CABLES.length + CABLES_INOX.length} familias`,
    desc: 'Inoxidables AISI 316, cordones galvanizados, QS816 V, Q810 V, HYFIL R8 / C8, 35×7 Warrington Compacto, TK 16, TK 17, TK 12 y TK 16 EVOLUTION (1 SOLO CABLES, pp. 10–20) más los 6×7-WSC y 6×19-WSC inoxidables 1570 (2 CABLES, p. 41).',
    entries: [...EXTRA_CABLES, ...CABLES_INOX].map((f) => cableEntry(f, 'especiales')),
  },
  {
    id: 'equipos',
    label: 'Equipos CYE',
    sub: `${Object.keys(CYE_EQUIPOS).length} equipos`,
    desc: 'Tensiómetro Quick-Check, inspección no destructiva AMC LiftLC / AMC Belt, polipastos y cintas de amarre CYETEX (3 catalogo cye scensorista 2021, pp. 6–8).',
    entries: Object.values(CYE_EQUIPOS).map(equipEntry),
  },
  {
    id: 'teoria',
    label: 'Teoría',
    sub: 'NTP 155 + EN 12385',
    desc: 'Los 11 bloques de la NTP 155 (0 ntp_155.pdf) y los 8 bloques de propiedades EN 12385-2 / EN 12385-3 (2 CABLES, pp. 8–15).',
    entries: [{ kind: 'theory', id: 'theory', name: 'Cable 6×19 · esquema didáctico', sub: '6×19S-FC · 1570 N/mm²', source: '0 ntp_155.pdf · p. 1' }],
  },
];

/* ------------------------------------------------------------------ */
/*  Sección 2D del cable (textura)                                     */
/* ------------------------------------------------------------------ */

function drawSection(ctx, size, spec) {
  const c = size / 2;
  const R = size * 0.44;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0d141c';
  ctx.beginPath();
  ctx.arc(c, c, R * 1.06, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#f5b301';
  ctx.lineWidth = size * 0.018;
  ctx.beginPath();
  ctx.arc(c, c, R * 1.06, 0, TAU);
  ctx.stroke();
  const base = '#' + spec.color.toString(16).padStart(6, '0');
  const light = spec.metal > 0.4 ? '#e9eef4' : '#f3e6c8';
  // alma
  if (spec.core !== 'none') {
    const coreCol = spec.core === 'fc' ? '#c39a52' : spec.core === 'epi' ? '#2f7ea6' : spec.core === 'iwrc' ? '#8d98a5' : '#b8c2cd';
    const cr = spec.core === 'epi' ? 0.24 : spec.core === 'fc' ? 0.2 : 0.26;
    ctx.fillStyle = coreCol;
    ctx.beginPath();
    ctx.arc(c, c, R * cr, 0, TAU);
    ctx.fill();
    if (spec.core === 'iwrc') {
      ctx.fillStyle = '#5e6a77';
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        ctx.beginPath();
        ctx.arc(c + Math.cos(a) * R * 0.13, c + Math.sin(a) * R * 0.13, R * 0.075, 0, TAU);
        ctx.fill();
      }
    }
  }
  const n = Math.max(1, spec.strands);
  const single = n === 1;
  const rings = n <= 8 ? [n] : [Math.round(Math.sqrt(n) * 1.5), n - Math.round(Math.sqrt(n) * 1.5)];
  let idx = 0;
  const dot = (x, y, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = Math.max(1, size * 0.006);
    ctx.stroke();
  };
  if (single) {
    // cordón: alambre central + 6 (1×7) o 12 exteriores (1×19)
    const outer = spec.wires >= 19 ? 12 : 6;
    dot(c, c, R * 0.2, light);
    for (let k = 0; k < outer; k++) {
      const a = (k / outer) * TAU;
      dot(c + Math.cos(a) * R * 0.52, c + Math.sin(a) * R * 0.52, R * 0.19, base);
    }
    return;
  }
  if (n <= 8) {
    const orbit = spec.core === 'epi' ? R * 0.68 : R * 0.62;
    const sr = n === 6 ? R * 0.29 : R * 0.24;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + Math.PI / n;
      const x = c + Math.cos(a) * orbit;
      const y = c + Math.sin(a) * orbit;
      dot(x, y, sr, base);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      const inner = spec.wires >= 19 ? 6 : 3;
      for (let w = 0; w < inner; w++) {
        const wa = (w / inner) * TAU + k;
        ctx.beginPath();
        ctx.arc(x + Math.cos(wa) * sr * 0.5, y + Math.sin(wa) * sr * 0.5, sr * 0.2, 0, TAU);
        ctx.fill();
      }
    }
    return;
  }
  // muchas cordones (19, 34, 35, 37): dos coronas
  let r1 = 6;
  let r2 = n - 6;
  if (n >= 34) r1 = 11;
  if (n >= 34) r2 = n - 11;
  const or1 = R * (r2 > 0 ? 0.5 : 0.62);
  for (let k = 0; k < r1; k++) {
    const a = (k / r1) * TAU + Math.PI / r1;
    dot(c + Math.cos(a) * or1, c + Math.sin(a) * or1, Math.min(R * 0.16, (TAU * or1) / r1 * 0.42), base);
    idx++;
  }
  const or2 = R * 0.84;
  for (let k = 0; k < r2; k++) {
    const a = (k / r2) * TAU + Math.PI / r2;
    dot(c + Math.cos(a) * or2, c + Math.sin(a) * or2, Math.min(R * 0.115, (TAU * or2) / r2 * 0.42), base);
  }
}

/* ------------------------------------------------------------------ */
/*  Curva helicoidal para cordones y alambres                          */
/* ------------------------------------------------------------------ */

class HelixCurve extends THREE.Curve {
  constructor({ length, radius, turns, phase = 0, dir = 1, y0 = 0, z0 = 0 }) {
    super();
    this.length = length;
    this.radius = radius;
    this.turns = turns;
    this.phase = phase;
    this.dir = dir;
    this.y0 = y0;
    this.z0 = z0;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = this.phase + this.dir * t * this.turns * TAU;
    return target.set(-this.length / 2 + t * this.length, this.y0 + Math.cos(a) * this.radius, this.z0 + Math.sin(a) * this.radius);
  }
}

/* ------------------------------------------------------------------ */
/*  Esquema de cable                                                    */
/* ------------------------------------------------------------------ */

function schematicSpec(entry) {
  const name = entry.name || '';
  const sub = entry.sub || '';
  const txt = `${name} ${sub}`.toLowerCase();
  let color = 0xb9c3cf;
  let metal = 0.86;
  let rough = 0.3;
  let finish = 'galvanizado';
  if (txt.includes('inox')) {
    color = 0xe3eaf1;
    finish = 'inoxidable';
  } else if (txt.includes('negro')) {
    color = 0x3b434d;
    finish = 'negro';
  } else if (txt.includes('polyestil') || txt.includes('cuerda de fibra')) {
    color = 0xd6bd86;
    metal = 0.05;
    rough = 0.9;
    finish = 'fibra';
  } else if (txt.includes('compact')) {
    color = 0xa4afbc;
  }
  let strands = 0;
  let wires = 0;
  let approx = false;
  let m = name.match(/(\d+)\s*(?:\(M\)|\(W\))?\s*[×x]\s*K7/i) || name.match(/(\d+)\s*W\s*[×x]\s*K7/i);
  if (m) {
    strands = +m[1];
    wires = 7;
  }
  if (!strands) {
    m = name.match(/(\d+)\s*(?:\(M\)|\(W\))?\s*[×x]\s*(\d+)/);
    if (m) {
      strands = +m[1];
      wires = +m[2];
    }
  }
  if (!strands) {
    m = sub.match(/(\d+)\s*cordones/);
    if (m) {
      strands = +m[1];
      wires = 19;
    }
  }
  if (!strands) {
    m = sub.match(/(\d+)\s*[×x]\s*(\d+)/);
    if (m) {
      strands = +m[1];
      wires = +m[2];
    }
  }
  if (!strands) {
    strands = 6;
    wires = 19;
    approx = true;
  }
  if (strands === 1 && /\(/.test(name)) {
    // 35(M)×7, 34(W)×K7: el paréntesis no es un cordón
  }
  if (strands > 1 && strands < 5 && !/^\d+×\d/.test(name) && !/cord/i.test(sub)) strands = Math.max(6, strands);
  let core = 'none';
  if (txt.includes('polyestil')) core = 'none';
  else if (txt.includes('iwrc') || txt.includes('alma 6×7-wsc') || txt.includes('alma 5×7')) core = 'iwrc';
  else if (txt.includes('epiwrc') || txt.includes('pwrc') || txt.includes('plastificada')) core = 'epi';
  else if (txt.includes('wsc') || txt.includes('alma 1×7') || txt.includes('alma 1×19') || txt.includes('alma de alambre')) core = 'wsc';
  else if (txt.includes('fc') || txt.includes('textil') || txt.includes('polipropileno')) core = 'fc';
  const single = strands === 1;
  const anti = /antigiratorio/.test(txt) && !single;
  return { strands, wires, core, single, anti, color, metal, rough, finish, approx, fiber: /polyestil/.test(txt) };
}

function coreLabel(core, single) {
  if (core === 'fc') return 'Alma textil (FC)';
  if (core === 'iwrc') return 'Alma IWRC';
  if (core === 'wsc') return single ? 'Alma de alambre' : 'Alma WSC';
  if (core === 'epi') return 'Alma plastificada';
  return '';
}

function buildCable(entry) {
  const spec = schematicSpec(entry);
  const g = new THREE.Group();
  const spin = new THREE.Group();
  g.add(spin);
  const L = 6.4;
  const R = 1.0;
  const steel = new THREE.MeshStandardMaterial({ color: spec.color, roughness: spec.rough, metalness: spec.metal });
  const dark = M(0x49545f, 0.42, 0.7);

  // alma
  if (spec.core === 'fc') {
    const c = cyl(R * 0.34, R * 0.34, L * 0.99, M(0xb28d4f, 0.82, 0.05), { rot: [0, 0, Math.PI / 2] });
    spin.add(c);
  } else if (spec.core === 'wsc') {
    spin.add(cyl(R * 0.32, R * 0.32, L * 0.99, steel, { rot: [0, 0, Math.PI / 2] }));
  } else if (spec.core === 'iwrc') {
    spin.add(cyl(R * 0.2, R * 0.2, L * 0.99, steel, { rot: [0, 0, Math.PI / 2] }));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const curve = new HelixCurve({ length: L * 0.99, radius: R * 0.16, turns: 2.2, y0: Math.cos(a) * R * 0.22, z0: Math.sin(a) * R * 0.22 });
      const geo = new THREE.TubeGeometry(curve, 90, R * 0.09, 6, false);
      const mesh = new THREE.Mesh(geo, steel);
      mesh.castShadow = true;
      spin.add(mesh);
    }
  } else if (spec.core === 'epi') {
    spin.add(cyl(R * 0.5, R * 0.5, L * 0.99, M(0x24506b, 0.55, 0.12), { rot: [0, 0, Math.PI / 2] }));
    spin.add(cyl(R * 0.4, R * 0.4, L * 0.995, steel, { rot: [0, 0, Math.PI / 2] }));
  } else {
    // cuerda de fibra: alma central fina
    spin.add(cyl(R * 0.16, R * 0.16, L * 0.99, steel, { rot: [0, 0, Math.PI / 2] }));
  }

  // cordones / alambres
  const n = Math.max(1, spec.strands);
  let orbit;
  let tubeR;
  let turns;
  if (spec.single) {
    orbit = R * 0.34;
    tubeR = R * 0.27;
    turns = 2.6;
  } else if (n <= 8) {
    orbit = spec.core === 'epi' ? R * 0.68 : R * 0.64;
    tubeR = n === 6 ? R * 0.3 : R * 0.24;
    turns = spec.single ? 2.4 : 1.35;
  } else if (n <= 19) {
    orbit = R * 0.86;
    tubeR = R * 0.17;
    turns = 1.05;
  } else {
    orbit = R * 0.82;
    tubeR = R * 0.135;
    turns = 0.85;
  }
  const segs = n > 19 ? 130 : 110;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const dir = spec.anti && i % 2 ? -1 : 1;
    const curve = new HelixCurve({
      length: L * 0.985,
      radius: orbit,
      turns: turns * dir,
      y0: Math.cos(a) * orbit,
      z0: Math.sin(a) * orbit,
    });
    const geo = new THREE.TubeGeometry(curve, segs, tubeR, n > 19 ? 5 : 8, false);
    const mesh = new THREE.Mesh(geo, steel);
    mesh.castShadow = true;
    spin.add(mesh);
  }

  // casquillos de los extremos y cara de sección
  for (const sx of [-1, 1]) {
    const fer = cyl(R * 1.06, R * 1.06, 0.14, dark, { pos: [sx * (L / 2 + 0.04), 0, 0], rot: [0, 0, Math.PI / 2] }, 40);
    g.add(fer);
  }
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  drawSection(c.getContext('2d'), 256, spec);
  const secTex = new THREE.CanvasTexture(c);
  secTex.colorSpace = THREE.SRGBColorSpace;
  secTex.anisotropy = 4;
  const secMat = new THREE.MeshStandardMaterial({ map: secTex, roughness: 0.6, metalness: 0.15, emissive: 0xffffff, emissiveMap: secTex, emissiveIntensity: 0.25 });
  const sec = new THREE.Mesh(new THREE.CircleGeometry(R * 1.0, 44), secMat);
  sec.rotation.y = Math.PI / 2;
  sec.position.x = L / 2 + 0.115;
  g.add(sec);

  // anillos de barrido (esquema de carga / fatigación)
  const ringMat = glow(0xf5b301, 1.5);
  const rings = [0, 1].map(() => {
    const r = torus(R * 1.16, 0.028, ringMat, { rot: [0, Math.PI / 2, 0] }, 10, 60);
    r.castShadow = false;
    g.add(r);
    return r;
  });

  g.rotation.set(0.1, -0.55, 0.14);

  const built = {
    kind: 'cable',
    group: g,
    frame: { dir: [0.3, 0.26, 1], pad: 1.12, targetOffset: [0, 0, 0] },
    tags: [
      {
        text: spec.single ? `Cordón 1×${spec.wires}` : `${spec.strands} cordones${spec.wires ? ` × ${spec.wires}` : ''}`,
        anchor: (v) => spin.localToWorld(v.set(-0.6, 0.92, 0.3)),
        opts: { tone: 'amber', dx: 14, dy: -18 },
      },
      ...(coreLabel(spec.core, spec.single)
        ? [{ text: coreLabel(spec.core, spec.single), anchor: (v) => spin.localToWorld(v.set(0.4, -0.86, -0.1)), opts: { tone: 'teal', dx: 12, dy: 20 } }]
        : []),
      {
        text: spec.fiber ? 'Cuerda de fibra · sin alma metálica' : spec.approx ? 'Esquema didáctico · construcción aproximada' : 'Esquema didáctico',
        anchor: (v) => g.localToWorld(v.set(L / 2 + 0.2, -0.85, 0.05)),
        opts: { tone: 'plain', dx: 10, dy: 12 },
      },
    ],
    update(dt, t) {
      spin.rotation.x += dt * 0.42;
      rings.forEach((r, i) => {
        const k = ((t * 0.22 + i * 0.5) % 1);
        r.position.x = -L / 2 + k * L;
        const s = 0.92 + 0.08 * Math.sin(k * Math.PI);
        r.scale.set(1, 1, s);
        r.visible = k < 0.98;
      });
    },
    status: `${spec.strands === 1 ? 'cordón' : `${spec.strands} cordones`}${spec.core !== 'none' ? ` · ${coreLabel(spec.core, spec.single).toLowerCase()}` : ''} · ${spec.finish}${spec.approx ? ' · aprox.' : ''}`,
  };
  return built;
}

/* ------------------------------------------------------------------ */
/*  Pantallas dinámicas para los equipos                                */
/* ------------------------------------------------------------------ */

function makeScreen(wPx, hPx, w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = wPx;
  c.height = hPx;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.05 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.castShadow = false;
  const api = {
    mesh,
    redraw(data) {
      drawFn(ctx, wPx, hPx, data);
      tex.needsUpdate = true;
    },
  };
  return api;
}

function lcdBg(ctx, w, h, title) {
  ctx.fillStyle = '#0a1620';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#39c6d6';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  if (title) {
    ctx.fillStyle = '#7fe3ee';
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, 16, 12);
  }
}

/* ------------------------------------------------------------------ */
/*  Equipos CYE: Quick-Check, AMC, polipastos, cintas CYETEX            */
/* ------------------------------------------------------------------ */

function buildQuickCheck() {
  const g = new THREE.Group();
  const yellow = M(0xe0a100, 0.45, 0.32);
  const dark = M(0x1c242e, 0.5, 0.35);
  const steel = M(0xb2bdc9, 0.3, 0.9);
  const rubber = M(0x161b21, 0.85, 0.08);

  // cable vertical
  g.add(cyl(0.085, 0.085, 5.4, M(0x9aa6b4, 0.35, 0.85), { pos: [-0.02, 0, 0] }, 18));

  // cuerpo del tensiómetro y empuñadura
  const rig = new THREE.Group();
  g.add(rig);
  rig.add(roundedBox(1.1, 1.55, 0.42, 0.12, yellow, { pos: [1.02, 0.18, 0.12] }));
  rig.add(cyl(0.2, 0.22, 1.1, rubber, { pos: [1.7, 0.05, 0.12] }, 24));
  rig.add(box(0.24, 0.9, 0.3, yellow, { pos: [1.5, 0.1, 0.12] }));
  rig.add(box(0.78, 0.54, 0.06, dark, { pos: [0.95, 0.46, 0.36] }));

  // tres poleas del juego tipo S
  const pulleys = [];
  [[-0.26, 0.56], [0.26, 0.04], [-0.26, -0.5]].forEach(([px, py]) => {
    const w = cyl(0.22, 0.22, 0.16, steel, { pos: [px, py, 0.12], rot: [Math.PI / 2, 0, 0] }, 28);
    rig.add(w);
    pulleys.push(w);
    rig.add(cyl(0.07, 0.07, 0.24, dark, { pos: [px, py, 0.12], rot: [Math.PI / 2, 0, 0] }, 16));
  });
  // puentes de unión al cuerpo
  rig.add(box(0.52, 0.14, 0.22, M(0x3a4552, 0.45, 0.6), { pos: [0.38, 0.56, 0.12] }));
  rig.add(box(0.52, 0.14, 0.22, M(0x3a4552, 0.45, 0.6), { pos: [0.38, -0.5, 0.12] }));
  rig.add(box(0.5, 0.72, 0.16, M(0x3a4552, 0.45, 0.6), { pos: [0.5, 0.04, 0.12] }));

  const leds = [glow(0x36d27a, 1.4), glow(0xf5b301, 1.4)];
  leds.forEach((m, i) => rig.add(sphere(0.045, m, { pos: [0.72 + i * 0.2, -0.28, 0.37] }, 12)));

  const lcd = makeScreen(256, 160, 0.66, 0.41, (ctx, w, h, d) => {
    lcdBg(ctx, w, h, 'TENSIÓN');
    ctx.fillStyle = '#eaf7ff';
    ctx.font = '800 54px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.kg, w - 18, 84);
    ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7fe3ee';
    ctx.fillText('kg', 18, 86);
    // barra de límites
    ctx.fillStyle = '#16303f';
    ctx.fillRect(16, 126, w - 32, 16);
    ctx.fillStyle = d.alert ? '#ff6b5b' : '#39c6d6';
    ctx.fillRect(16, 126, (w - 32) * d.bar, 16);
    ctx.strokeStyle = '#f5b301';
    ctx.lineWidth = 3;
    const lim = 16 + (w - 32) * 0.72;
    ctx.beginPath();
    ctx.moveTo(lim, 120);
    ctx.lineTo(lim, 146);
    ctx.stroke();
  });
  lcd.mesh.position.set(0.95, 0.46, 0.395);
  rig.add(lcd.mesh);

  // placa
  const plate = labelPlate('DILLON QUICK-CHECK', 0.92, 0.15, { w: 900, h: 130, size: 46, bg: '#12181f', border: '#f5b301' });
  plate.position.set(1.02, -0.46, 0.34);
  rig.add(plate);

  let acc = 0;
  return {
    kind: 'equip',
    group: g,
    frame: { dir: [0.28, 0.25, 1], pad: 1.12, targetOffset: [0.25, 0, 0] },
    tags: [
      { text: 'Cable de tracción', anchor: [-0.02, 1.9, 0], opts: { tone: 'plain', dx: -18, dy: -10 } },
      { text: 'Juego de poleas tipo S', anchor: [-0.26, 0.56, 0.22], opts: { tone: 'teal', dx: -22, dy: -14 } },
      { text: 'LCD dot-graphic · ±3 % capacidad', anchor: [1.0, 0.72, 0.42], opts: { tone: 'amber', dx: 20, dy: -14 } },
      { text: 'Esquema didáctico', anchor: [1.9, -0.7, 0.3], opts: { tone: 'plain', dx: 16, dy: 14 } },
    ],
    update(dt, t) {
      rig.position.y = Math.sin(t * 1.3) * 0.1;
      pulleys.forEach((p, i) => (p.rotation.z = Math.sin(t * 1.1 + i) * 0.25));
      acc += dt;
      const kg = Math.round(1180 + Math.sin(t * 0.9) * 180);
      leds[0].emissiveIntensity = 1.1 + 0.5 * pulse(t, 3);
      leds[1].emissiveIntensity = kg > 1300 ? 2.2 : 0.25;
      if (acc > 0.12) {
        acc = 0;
        lcd.redraw({ kg: String(kg), bar: 0.55 + 0.35 * (kg / 1400), alert: kg > 1300 });
      }
    },
    status: () => 'medición ≈ 5 s · 20 tamaños precalibrados',
  };
}

function buildAMC() {
  const g = new THREE.Group();
  const steel = M(0xb2bdc9, 0.32, 0.88);
  const dark = M(0x24303d, 0.48, 0.45);
  const magnet = M(0x9a3f36, 0.5, 0.45);

  // cable horizontal
  g.add(cyl(0.11, 0.11, 6.2, M(0x8f9baa, 0.36, 0.86), { pos: [0, 0.1, 0], rot: [0, 0, Math.PI / 2] }, 20));
  g.add(cyl(0.16, 0.16, 0.12, dark, { pos: [-3.1, 0.1, 0], rot: [0, 0, Math.PI / 2] }, 20));
  g.add(cyl(0.16, 0.16, 0.12, dark, { pos: [3.1, 0.1, 0], rot: [0, 0, Math.PI / 2] }, 20));

  const rig = new THREE.Group();
  g.add(rig);
  // cabezal magnético-inductivo alrededor del cable
  rig.add(roundedBox(0.95, 0.34, 0.78, 0.1, dark, { pos: [-1.0, 0.48, 0] }));
  rig.add(roundedBox(0.95, 0.34, 0.78, 0.1, dark, { pos: [-1.0, -0.28, 0] }));
  rig.add(box(0.6, 0.2, 0.62, magnet, { pos: [-1.0, 0.72, 0] }));
  rig.add(box(0.6, 0.2, 0.62, magnet, { pos: [-1.0, -0.52, 0] }));
  rig.add(cyl(0.05, 0.05, 0.9, steel, { pos: [-1.42, 0.1, 0.25] }, 14));
  rig.add(cyl(0.05, 0.05, 0.9, steel, { pos: [-1.42, 0.1, -0.25] }, 14));
  const ledM = glow(0x39c6d6, 1.6);
  for (let i = 0; i < 3; i++) rig.add(sphere(0.045, ledM, { pos: [-1.28 + i * 0.27, 0.5, 0.4] }, 12));
  rig.add(box(0.52, 0.26, 0.06, M(0x0d141c, 0.5, 0.2), { pos: [-1.0, 0.48, 0.41] }));

  // cable de conexión al equipo portátil DLH
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, -0.28, 0),
    new THREE.Vector3(-0.2, -0.9, 0.25),
    new THREE.Vector3(0.35, -1.05, 0.45),
    new THREE.Vector3(0.72, -0.78, 0.5),
  ]);
  const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cable, 36, 0.045, 8, false), M(0x14181d, 0.8, 0.08));
  rig.add(cableMesh);

  // unidad móvil DLH
  rig.add(roundedBox(1.0, 0.62, 0.28, 0.1, M(0x2a3745, 0.45, 0.4), { pos: [1.15, -0.72, 0.42] }));
  rig.add(box(0.5, 0.34, 0.05, M(0x0b1620, 0.4, 0.2), { pos: [0.95, -0.66, 0.58] }));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) rig.add(sphere(0.045, glow(0xf5b301, 0.4), { pos: [1.28 + c * 0.15, -0.58 - r * 0.16, 0.58] }, 10));
  const wave = makeScreen(256, 160, 0.46, 0.3, (ctx, w, h, d) => {
    lcdBg(ctx, w, h, 'NDT · LF');
    ctx.strokeStyle = '#39c6d6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= w - 24; i += 4) {
      const x = 12 + i;
      const y = 96 + Math.sin((i + d.shift) * 0.09) * 26 * Math.exp(-i * 0.004) + Math.sin((i + d.shift) * 0.31) * 6;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#f5b301';
    ctx.fillRect(16, 138, (w - 32) * d.scan, 8);
  });
  wave.mesh.position.set(0.95, -0.66, 0.605);
  rig.add(wave.mesh);

  let acc = 0;
  return {
    kind: 'equip',
    group: g,
    frame: { dir: [0.25, 0.28, 1], pad: 1.08, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: 'Imanes NdFeB + bobinas / Hall', anchor: [-1.0, 0.86, 0.1], opts: { tone: 'amber', dx: -14, dy: -22 } },
      { text: 'Cabezal NDT · hasta 7 cables', anchor: [-1.45, -0.5, 0.2], opts: { tone: 'teal', dx: -26, dy: 16 } },
      { text: 'Unidad móvil DLH · 2,5 kS/s · 12 bits', anchor: [1.3, -1.05, 0.5], opts: { tone: 'plain', dx: 12, dy: 18 } },
      { text: 'Esquema didáctico', anchor: [1.6, 0.4, 0], opts: { tone: 'plain', dx: 20, dy: -8 } },
    ],
    update(dt, t) {
      rig.position.x = Math.sin(t * 0.55) * 1.35;
      ledM.emissiveIntensity = 1.0 + 1.2 * pulse(t, 7);
      acc += dt;
      if (acc > 0.09) {
        acc = 0;
        const ph = (t * 0.55) % TAU;
        wave.redraw({ shift: (t * 120) % 628, scan: 0.5 + 0.45 * Math.sin(ph) });
      }
    },
    status: () => 'escaneo magneto-inductivo (esquema)',
  };
}

function buildHoist() {
  const g = new THREE.Group();
  const steel = M(0xb2bdc9, 0.32, 0.88);
  const dark = M(0x33404d, 0.48, 0.55);
  const yellow = M(0xe0a100, 0.45, 0.3);
  const chainM = M(0x7f8b98, 0.38, 0.85);

  // gancho superior fijo y cuerpo
  g.add(torus(0.24, 0.065, steel, { pos: [0, 2.25, 0], rot: [0, 0, 0] }, 12, 36));
  g.add(cyl(0.08, 0.08, 0.45, steel, { pos: [0, 1.92, 0] }, 14));
  g.add(roundedBox(1.15, 0.86, 0.6, 0.14, yellow, { pos: [0, 1.3, 0] }));
  g.add(box(1.22, 0.14, 0.66, dark, { pos: [0, 1.72, 0] }));
  g.add(cyl(0.26, 0.26, 0.68, steel, { pos: [0.42, 1.24, 0], rot: [Math.PI / 2, 0, 0] }, 28));
  g.add(cyl(0.26, 0.26, 0.68, steel, { pos: [-0.42, 1.24, 0], rot: [Math.PI / 2, 0, 0] }, 28));

  // palanca (PLH-S2) con empuñadura
  const lever = new THREE.Group();
  lever.position.set(0.5, 1.5, 0.34);
  g.add(lever);
  const bar = cyl(0.06, 0.07, 1.45, steel, { pos: [0.6, 0, 0], rot: [0, 0, Math.PI / 2] }, 16);
  lever.add(bar);
  lever.add(cyl(0.12, 0.12, 0.42, M(0x161b21, 0.85, 0.08), { pos: [1.28, 0, 0], rot: [0, 0, Math.PI / 2] }, 18));

  // cadena de carga: eslabones animados
  const links = [];
  for (let i = 0; i < 14; i++) {
    const link = torus(0.085, 0.03, chainM, { pos: [0.12, 0, 0] }, 8, 18);
    link.rotation.y = i % 2 ? Math.PI / 2 : 0;
    g.add(link);
    links.push(link);
  }
  // gancho inferior
  const hook = new THREE.Group();
  g.add(hook);
  hook.add(torus(0.2, 0.06, steel, { pos: [0, -0.18, 0] }, 12, 32));
  hook.add(cyl(0.07, 0.07, 0.24, steel, { pos: [0, 0.12, 0] }, 14));
  // carga ligera
  hook.add(roundedBox(0.7, 0.42, 0.5, 0.08, M(0x3d4a58, 0.6, 0.3), { pos: [0, -0.58, 0] }));

  // segunda cadena de retorno (lado fijo)
  for (let i = 0; i < 9; i++) {
    const l = torus(0.08, 0.028, chainM, { pos: [-0.2, 1.0 - i * 0.17, -0.12] }, 8, 16);
    l.rotation.y = i % 2 ? Math.PI / 2 : 0;
    g.add(l);
  }

  return {
    kind: 'equip',
    group: g,
    frame: { dir: [0.3, 0.24, 1], pad: 1.24, targetOffset: [0.05, -0.18, 0] },
    tags: [
      { text: 'Freno automático', anchor: [0.62, 1.62, 0.32], opts: { tone: 'amber', dx: 24, dy: -14 } },
      { text: 'Palanca · PLH-S2 / cadena · PCB-S2', anchor: [1.9, 1.72, 0.3], opts: { tone: 'teal', dx: 8, dy: -10 } },
      { text: 'Cadena EN 818-7 · gancho con rodamiento', anchor: [0.15, -0.35, 0.1], opts: { tone: 'plain', dx: 26, dy: 16 } },
      { text: 'Esquema didáctico', anchor: [-0.6, 2.2, 0], opts: { tone: 'plain', dx: -18, dy: 6 } },
    ],
    update(dt, t) {
      const ph = 0.5 + 0.5 * Math.sin(t * 0.7);
      const hookY = -1.55 + ph * 0.62;
      hook.position.y = hookY;
      links.forEach((l, i) => {
        const y = 0.86 - ((i * 0.17 + t * 0.32) % 2.55);
        l.position.y = y;
        l.visible = y > hookY + 0.12;
        l.rotation.z = Math.sin(t * 2 + i) * 0.12;
      });
      lever.rotation.z = 0.16 + 0.5 * Math.sin(t * 1.15);
    },
    status: () => 'elevación oscilante de la carga (esquema)',
  };
}

function buildCyetex() {
  const g = new THREE.Group();
  const wood = M(0x8a6a45, 0.8, 0.05);
  const woodDark = M(0x6d5335, 0.82, 0.05);
  const orange = M(0xee7a1b, 0.72, 0.06);
  const steel = M(0xb2bdc9, 0.32, 0.88);

  // carga: caja de madera
  g.add(box(2.5, 1.6, 1.8, wood, { pos: [0, 0.2, 0] }));
  for (let i = -1; i <= 1; i++) g.add(box(2.54, 0.07, 1.84, woodDark, { pos: [0, 0.2 + i * 0.52, 0] }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.12, 1.66, 0.12, woodDark, { pos: [sx * 1.2, 0.2, sz * 0.86] }));

  // dos cintas de amarre alrededor de la caja
  const straps = [];
  for (const sx of [-0.72, 0.72]) {
    const sg = new THREE.Group();
    g.add(sg);
    const wS = 0.2;
    sg.add(box(wS, 0.05, 1.92, orange, { pos: [sx, 1.02, 0] }));
    sg.add(box(wS, 0.05, 1.92, orange, { pos: [sx, -0.62, 0] }));
    sg.add(box(wS, 1.7, 0.05, orange, { pos: [sx, 0.2, 0.92] }));
    sg.add(box(wS, 1.7, 0.05, orange, { pos: [sx, 0.2, -0.92] }));
    straps.push(sg);
  }

  // trinquete con palanca
  g.add(roundedBox(0.44, 0.2, 0.24, 0.05, steel, { pos: [-0.72, 1.12, 0.3] }));
  const lever = new THREE.Group();
  lever.position.set(-0.72, 1.16, 0.3);
  g.add(lever);
  lever.add(cyl(0.035, 0.035, 0.62, steel, { pos: [0.3, 0, 0], rot: [0, 0, Math.PI / 2] }, 14));
  lever.add(cyl(0.07, 0.07, 0.24, M(0x161b21, 0.85, 0.08), { pos: [0.62, 0, 0], rot: [0, 0, Math.PI / 2] }, 16));
  g.add(roundedBox(0.36, 0.16, 0.2, 0.04, steel, { pos: [0.72, 1.1, 0.3] }));

  return {
    kind: 'equip',
    group: g,
    frame: { dir: [0.34, 0.3, 1], pad: 1.12, targetOffset: [0, 0.2, 0] },
    tags: [
      { text: 'Cinta 100 % poliéster', anchor: [0.72, 1.04, 0.92], opts: { tone: 'amber', dx: 24, dy: -18 } },
      { text: 'Trinquete de acero anticorrosión', anchor: [-0.72, 1.2, 0.36], opts: { tone: 'teal', dx: -26, dy: -16 } },
      { text: 'EN 12195-2 · sujeción de cargas', anchor: [1.25, -0.45, 0.9], opts: { tone: 'plain', dx: 18, dy: 16 } },
      { text: 'Esquema didáctico', anchor: [-1.25, 0.95, 0], opts: { tone: 'plain', dx: -20, dy: 4 } },
    ],
    update(dt, t) {
      const tension = 0.5 + 0.5 * Math.sin(t * 1.5);
      lever.rotation.z = 0.2 + 0.55 * tension;
      straps.forEach((s, i) => {
        const k = 1 + 0.012 * Math.sin(t * 1.5 + i * 0.6);
        s.scale.set(1, k, 1);
      });
    },
    status: () => 'trinquete tensando la cinta (esquema)',
  };
}

const EQUIP_BUILDERS = { quickcheck: buildQuickCheck, amc: buildAMC, hoists: buildHoist, cyetex: buildCyetex };

function buildEquip(item) {
  const fn = EQUIP_BUILDERS[item.id];
  if (!fn) throw new Error(`Equipo CYE sin constructor 3D: ${item.id || item.name}`);
  return fn(item);
}

/* ------------------------------------------------------------------ */
/*  Montaje del módulo                                                  */
/* ------------------------------------------------------------------ */

export function mount(root) {
  const cableTables = TABS.filter((t) => t.entries[0].kind === 'cable');
  const totalCableTables = cableTables.reduce((n, t) => n + t.entries.length, 0);
  const totalRows = cableTables.reduce((n, t) => n + t.entries.reduce((m, e) => m + e.rows.length, 0), 0);
  const totalTheory = NTP_THEORY.length + EN_12385_NOTES.blocks.length;

  root.innerHTML = `
    ${viewHead({
      num: '08',
      kicker: 'Catálogo',
      tone: 'teal',
      title: 'Cables especiales: <em>altas prestaciones, ascensor e inox</em>',
      lead: 'Todo el catálogo de cables que faltaba en un solo módulo: altas prestaciones, TYCLIFT, generalista, cordones, inoxidables y series especiales, con las tablas completas de 1 SOLO CABLES y 2 CABLES. Incluye los equipos CYE de instalación y la teoría de la NTP 155 y la EN 12385.',
      source: '1 SOLO CABLES · 2 CABLES · 3 catalogo cye scensorista 2021 · 0 ntp_155.pdf',
    })}

    <div class="stats" style="margin-bottom:20px">
      <div class="stat stat--amber"><div class="stat-k">Tablas de cable</div><div class="stat-v">${totalCableTables}<small>tablas</small></div><div class="stat-s">altas prestaciones, ascensor, generalista, cordón, especiales e inox</div></div>
      <div class="stat stat--teal"><div class="stat-k">Filas medidas</div><div class="stat-v" id="esp-stat-rows">${totalRows}<small>filas</small></div><div class="stat-s">copiadas literalmente de los catálogos, con su página</div></div>
      <div class="stat stat--green"><div class="stat-k">Equipos CYE</div><div class="stat-v">${Object.keys(CYE_EQUIPOS).length}<small>equipos</small></div><div class="stat-s">Quick-Check, AMC, polipastos y cintas CYETEX</div></div>
      <div class="stat"><div class="stat-k">Teoría</div><div class="stat-v">${totalTheory}<small>bloques</small></div><div class="stat-s">${NTP_THEORY.length} de la NTP 155 + ${EN_12385_NOTES.blocks.length} de EN 12385-2/3</div></div>
    </div>

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="esp-wrap">
          <canvas id="esp-canvas" aria-label="Esquema 3D del cable o equipo seleccionado"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="esp-hud"></span>
          </div>
          <div class="stage-bottom" id="esp-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Catálogo</div><span class="pill pill--teal" id="esp-count-pill"></span></div>
          <div class="panel-body">
            <div id="esp-tabs"></div>
            <label class="field" id="esp-family-field" style="margin-top:14px">
              <div class="field-label"><span>Familia / equipo</span><output id="esp-family-out"></output></div>
              <select id="esp-family"></select>
            </label>
            <p class="note" id="esp-tab-desc" style="margin-top:10px"></p>
          </div>
        </section>

        <section class="panel" id="esp-ficha">
          <div class="panel-head"><div class="panel-title"><i></i><span id="esp-ficha-title">Ficha</span></div><span class="pill pill--amber" id="esp-rows-pill"></span></div>
          <div class="panel-body">
            <p class="small" id="esp-ficha-sub" style="color:#c9d5e2;line-height:1.5;margin:0 0 4px"></p>
            <div id="esp-ficha-table" style="margin-top:10px"></div>
            <div id="esp-ficha-note"></div>
          </div>
        </section>
      </aside>
    </div>

    <div id="esp-teoria" style="margin-top:20px" hidden>
      <div class="two-col">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>NTP 155 · Cables de acero</div><span class="pill pill--amber">${NTP_THEORY.length} bloques</span></div>
          <div class="panel-body" id="esp-ntp" style="display:flex;flex-direction:column;gap:8px"></div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>EN 12385-2 y EN 12385-3</div><span class="pill pill--teal">${EN_12385_NOTES.blocks.length} bloques</span></div>
          <div class="panel-body">
            <p class="note" style="margin:0 0 10px">${esc(EN_12385_NOTES.source)}</p>
            <div id="esp-en" style="display:flex;flex-direction:column;gap:8px"></div>
          </div>
        </section>
      </div>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Cómo leer las tablas</div></div>
        <div class="panel-body">
          <div class="kv">
            <dt>Origen</dt><dd>Cada tabla cita el catálogo y la página; en <span class="mono">1 SOLO CABLES</span> se indica también la página impresa.</dd>
            <dt>Peso</dt><dd>Las columnas de altas prestaciones van en <b>kg/m</b>; el resto de tablas CYE, en <b>kg/100 m</b> (lo fija la cabecera de cada página).</dd>
            <dt>Calidades</dt><dd>Las tablas de doble calidad conservan el orden del catálogo: referencias y cargas para cada resistencia.</dd>
            <dt>Valores literales</dt><dd>Algunas rarezas del catálogo se copian tal cual y se avisa en la nota de la tabla; no se reinterpretan unidades.</dd>
            <dt>Modelos 3D</dt><dd>Son esquemas didácticos generados por código: la construcción se aproxima a partir del nombre y la descripción de cada familia.</dd>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Dónde sigue</div></div>
        <div class="panel-body">
          <div class="callout callout--teal"><strong>Todos los datos, buscables.</strong> Las ${totalCableTables} tablas de cable y los ${totalTheory} bloques de teoría están también en la <a href="#/biblioteca">biblioteca técnica</a>.</div>
          <div class="callout" style="margin-top:12px"><strong>Del cable al pesaje.</strong> Los sensores y centrales Micelect que aparecen en la teoría de mantenimiento tienen su propio módulo en <a href="#/micelect">09 · Sensores Micelect</a>.</div>
          <div class="callout callout--quiet" style="margin-top:12px"><strong>Construcción paso a paso.</strong> Para ver cómo se trenzan los cordones y qué significa 6×19, 8×19 o 35×7, abre <a href="#/cable">01 · El cable de acero</a>.</div>
        </div>
      </section>
    </div>`;

  /* ---------------- teoría ---------------- */
  const ntpHost = root.querySelector('#esp-ntp');
  NTP_THEORY.forEach((b, i) => {
    const d = h(`<details class="acc-sec"${i === 0 ? ' open' : ''}>
      <summary><span class="acc-group-n">${String(i + 1).padStart(2, '0')}</span> ${esc(b.title)} <small>· ${esc(b.pages)}</small></summary>
      <div class="acc-sec-body">
        ${b.body.map((p) => `<p style="margin:0 0 6px;font-size:13px;line-height:1.55;color:#cfdae6">${esc(p)}</p>`).join('')}
        <div class="callout callout--teal" style="margin-top:8px"><strong>Idea clave.</strong> ${esc(b.key)}</div>
      </div>
    </details>`);
    ntpHost.appendChild(d);
  });
  const enHost = root.querySelector('#esp-en');
  EN_12385_NOTES.blocks.forEach((b, i) => {
    const d = h(`<details class="acc-sec"${i === 0 ? ' open' : ''}>
      <summary>${esc(b.title)} <small>· ${esc(b.pages)}</small></summary>
      <div class="acc-sec-body"><p style="margin:0;font-size:13px;line-height:1.55;color:#cfdae6">${esc(b.body)}</p></div>
    </details>`);
    enHost.appendChild(d);
  });

  /* ---------------- estado y DOM ---------------- */
  const state = { tabId: 'altas', idx: 0, paused: false, autoRotate: false, t: 0, hudAcc: 0, lastHud: '' };
  const canvas = root.querySelector('#esp-canvas');
  const hud = root.querySelector('#esp-hud');
  const actionsEl = root.querySelector('#esp-actions');
  const tabsHost = root.querySelector('#esp-tabs');
  const familyField = root.querySelector('#esp-family-field');
  const familySel = root.querySelector('#esp-family');
  const familyOut = root.querySelector('#esp-family-out');
  const tabDesc = root.querySelector('#esp-tab-desc');
  const fichaPanel = root.querySelector('#esp-ficha');
  const fichaTitle = root.querySelector('#esp-ficha-title');
  const fichaSub = root.querySelector('#esp-ficha-sub');
  const fichaTable = root.querySelector('#esp-ficha-table');
  const fichaNote = root.querySelector('#esp-ficha-note');
  const rowsPill = root.querySelector('#esp-rows-pill');
  const countPill = root.querySelector('#esp-count-pill');
  const teoriaEl = root.querySelector('#esp-teoria');

  const stage = createStage(canvas, {
    fov: 36,
    position: [4.6, 2.8, 8.6],
    target: [0, 0.1, 0],
    floor: true,
    floorY: -1.85,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.28,
    minRadius: 3.2,
    maxRadius: 36,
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
      pad: f.pad ?? 1.12,
      dir: f.dir || [0.3, 0.26, 1],
      immediate,
      targetOffset: new THREE.Vector3(off[0], off[1], off[2]),
    });
  }

  function updateHud(force = false) {
    if (!current) return;
    const tab = TABS.find((t) => t.id === state.tabId);
    const entry = tab.entries[state.idx];
    const status = typeof current.status === 'function' ? current.status() : current.status || '';
    const html = `<b>${esc(tab.label)} · ${esc(entry.name)}</b>${state.paused ? '<span class="sep"></span>en pausa' : status ? `<span class="sep"></span>${esc(status)}` : ''}`;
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
  const btnPause = makeAction('esp-pause', `${icon('pause')} Pausar`, () => {
    state.paused = !state.paused;
    btnPause.classList.toggle('is-on', state.paused);
    btnPause.innerHTML = state.paused ? `${icon('play')} Reanudar` : `${icon('pause')} Pausar`;
    updateHud(true);
  });
  const btnAuto = makeAction('esp-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });
  makeAction('esp-view', `${icon('eye')} Restablecer vista`, () => frameModel(false));

  /* ---------------- pestañas ---------------- */
  const tabSeg = buildSeg({
    value: 'altas',
    cls: 'seg--teal',
    ariaLabel: 'Secciones del catálogo de cables especiales',
    options: TABS.map((t) => ({ value: t.id, label: t.label, sub: t.sub })),
    onChange: (v) => setTab(v),
  });
  tabsHost.appendChild(tabSeg);

  /* ---------------- ficha ---------------- */
  function renderCableFicha(entry, tab) {
    fichaPanel.hidden = false;
    fichaTitle.textContent = entry.name;
    fichaSub.textContent = entry.sub || '';
    rowsPill.textContent = `${entry.rows.length} ${entry.rows.length === 1 ? 'fila' : 'filas'}`;
    rowsPill.hidden = false;
    fichaTable.replaceChildren();
    fichaTable.appendChild(
      buildTable(
        { cols: entry.cols, rows: entry.rows, source: entry.source },
        { maxHeight: true, textWrap: true }
      )
    );
    fichaNote.innerHTML = entry.note
      ? `<div class="callout callout--teal" style="margin-top:10px"><strong>Nota del catálogo.</strong> ${esc(entry.note)}</div>`
      : '';
    if (entry.note) fichaNote.querySelector('.callout').insertAdjacentHTML('beforeend', `<div class="note" style="margin-top:6px">${esc(entry.source)}</div>`);
  }

  function renderEquipFicha(entry) {
    const it = entry.item;
    fichaPanel.hidden = false;
    fichaTitle.textContent = it.name;
    fichaSub.textContent = it.summary;
    rowsPill.textContent = `${it.specs.length} datos`;
    rowsPill.hidden = false;
    fichaTable.replaceChildren();
    fichaTable.appendChild(
      buildTable(
        { cols: ['Especificación', 'Valor'], rows: it.specs, source: it.source },
        { maxHeight: true, textWrap: true }
      )
    );
    fichaNote.innerHTML = `${(it.notes || []).map((n) => `<div class="callout callout--quiet" style="margin-top:10px">${esc(n)}</div>`).join('')}`;
  }

  /* ---------------- selección ---------------- */
  function selectEntry(idx, immediate = false) {
    const tab = TABS.find((t) => t.id === state.tabId);
    state.idx = Math.max(0, Math.min(tab.entries.length - 1, idx));
    const entry = tab.entries[state.idx];
    familySel.value = String(state.idx);
    familyOut.textContent = `${state.idx + 1}/${tab.entries.length}`;

    clearModel();
    const built = entry.kind === 'cable' ? buildCable(entry) : entry.kind === 'equip' ? buildEquip(entry.item) : buildCable(entry);
    const tagHandles = built.tags.map((t) => {
      const anchor = Array.isArray(t.anchor) ? new THREE.Vector3(t.anchor[0], t.anchor[1], t.anchor[2]) : t.anchor;
      return stage.addTag(t.text, anchor, t.opts || {});
    });
    stage.add(built.group);
    current = { group: built.group, frame: built.frame, update: built.update, status: built.status, tags: tagHandles };

    if (entry.kind === 'cable') renderCableFicha(entry, tab);
    else if (entry.kind === 'equip') renderEquipFicha(entry);
    else {
      fichaPanel.hidden = false;
      fichaTitle.textContent = 'Teoría · NTP 155 y EN 12385';
      fichaSub.textContent = 'Los 11 bloques de la NTP 155 y los 8 bloques de la norma EN 12385-2 / EN 12385-3 están desplegados debajo del escenario.';
      rowsPill.textContent = `${totalTheory} bloques`;
      rowsPill.hidden = false;
      fichaTable.replaceChildren();
      fichaNote.innerHTML = `<div class="callout callout--teal" style="margin-top:10px"><strong>Modelo 3D.</strong> El escenario muestra un esquema didáctico de cable 6×19S-FC para acompañar la lectura de la teoría.</div>`;
    }
    frameModel(immediate);
    updateHud(true);
  }

  function setTab(tabId) {
    state.tabId = tabId;
    tabSeg.setValue(tabId);
    const tab = TABS.find((t) => t.id === tabId);
    state.idx = 0;
    tabDesc.innerHTML = `<strong>${esc(tab.label)}.</strong> ${esc(tab.desc)}`;
    const isTheory = tab.entries[0].kind === 'theory';
    teoriaEl.hidden = !isTheory;
    familyField.hidden = isTheory;
    familySel.replaceChildren();
    tab.entries.forEach((e, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = e.name + (e.kind === 'cable' ? ` · ${e.rows.length} filas` : '');
      familySel.appendChild(o);
    });
    countPill.textContent = isTheory ? `${tab.entries.length} sección` : `${tab.entries.length} ${tab.entries.length === 1 ? 'tabla' : tab.entries.length <= 6 && tab.id === 'equipos' ? 'equipos' : 'familias'}`;
    selectEntry(0, true);
  }

  familySel.addEventListener('change', () => selectEntry(Number(familySel.value)));

  /* ---------------- bucle ---------------- */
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

  /* ---------------- arranque ---------------- */
  setTab('altas');
  stage.start();

  return () => {
    clearModel();
    stage.dispose();
  };
}
