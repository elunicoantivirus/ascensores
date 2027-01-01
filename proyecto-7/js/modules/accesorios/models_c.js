// Modelos 3D procedurales del catálogo W+W (parte C): Acculube (lubrificador
// de cables) y llave triangular de desbloqueo de emergencia.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate } from './kit.js';
import { buildRope } from '../../lib/rope.js';

/* ================================================================== */
/*  09 · Acculube · lubricador y limpiador de cables                   */
/* ================================================================== */

export function buildAcculube() {
  const g = new THREE.Group();

  // cable portador 6×19 vertical (radio de escena 0,085)
  const rope = buildRope({ construction: '6x19', lay: 'regular', dir: 'z', core: 'iwrc', finish: 'galvanizado', length: 46, tubularOuter: 44, tubularInner: 26, radialOuter: 6, radialInner: 5 });
  const ropeWrap = new THREE.Group();
  ropeWrap.add(rope.group);
  rope.group.rotation.x = -Math.PI / 2;
  rope.group.scale.setScalar(0.085);
  ropeWrap.position.set(-0.1, 0, 0.1);
  g.add(ropeWrap);

  // guía vertical y chapa de fondo
  const railMat = M(0x3e4956, 0.55, 0.62);
  g.add(box(0.16, 4.2, 0.24, railMat, { pos: [0.62, 0, -0.78] }));
  g.add(box(5.0, 0.08, 2.6, M(0x222a34, 0.88, 0.08), { pos: [0, -1.99, 0] }));

  // depósito de lubricante
  const tankMat = M(0x39434f, 0.5, 0.45);
  g.add(roundedBox(1.22, 0.98, 0.8, 0.14, tankMat, { pos: [0.78, 1.28, 0.05] }));
  // ventana de nivel con lubricante
  const oilMat = M(0xe6a21a, 0.28, 0.1, { emissive: 0xc27a00, emissiveIntensity: 0.35, transparent: true, opacity: 0.92 });
  g.add(roundedBox(0.86, 0.5, 0.05, 0.07, oilMat, { pos: [0.78, 1.24, 0.47] }));
  g.add(roundedBox(0.94, 0.06, 0.06, 0.02, M(0x8d99a8, 0.4, 0.85), { pos: [0.78, 1.55, 0.47] }));
  g.add(cyl(0.19, 0.19, 0.15, M(0xd9a441, 0.35, 0.65), { pos: [0.78, 1.83, 0.05] }, 28));
  g.add(cyl(0.12, 0.12, 0.06, M(0x2a333e, 0.5, 0.5), { pos: [0.78, 1.92, 0.05] }, 28));
  const tagTank = labelPlate('DRAKALUBE · 125 ml', 0.7, 0.15, { w: 560, h: 104, size: 42, bg: '#10161d', border: '#f5b301' });
  tagTank.position.set(0.78, 0.86, 0.47);
  g.add(tagTank);

  // escuadra de montaje a la guía
  g.add(box(0.95, 0.17, 0.34, railMat, { pos: [0.36, 1.05, -0.52] }));
  g.add(box(0.36, 0.44, 0.36, M(0x66727f, 0.5, 0.7), { pos: [0.62, 1.05, -0.78] }));
  g.add(cyl(0.07, 0.07, 0.1, M(0xdfe5ec, 0.3, 0.95), { pos: [0.82, 1.05, -0.78], rot: [0, 0, Math.PI / 2] }, 6));
  g.add(box(0.2, 0.12, 0.42, railMat, { pos: [0.62, 1.05, -0.95] }));

  // conducto de alimentación del depósito a los cepillos
  g.add(tube([[0.32, 0.86, 0.1], [0.2, 0.78, 0.14], [0.08, 0.66, 0.16], [0.02, 0.58, 0.16]], 0.035, M(0xb9c3ce, 0.38, 0.85), { segments: 24, radial: 10 }));

  // bloque de cepillos aplicadores (dos fieltros a ambos lados del cable)
  g.add(roundedBox(0.98, 0.36, 0.64, 0.1, M(0x4a5563, 0.5, 0.6), { pos: [-0.02, 0.5, 0.1] }));
  const feltMat = M(0x9c8866, 0.96, 0.02);
  [-1, 1].forEach((s) => {
    g.add(box(0.17, 0.3, 0.5, feltMat, { pos: [-0.1 + s * 0.22, 0.5, 0.1] }));
    g.add(box(0.05, 0.4, 0.56, M(0x77838f, 0.45, 0.75), { pos: [-0.1 + s * 0.47, 0.5, 0.1] }));
  });
  // cepillo limpiador inferior
  const brushMat = M(0x3a2f22, 0.95, 0.02);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    g.add(cyl(0.03, 0.03, 0.16, brushMat, { pos: [-0.1 + Math.cos(a) * 0.17, 0.02, 0.1 + Math.sin(a) * 0.17], rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }, 8));
  }
  g.add(torus(0.25, 0.035, M(0x6e7b89, 0.45, 0.75), { pos: [-0.1, 0.12, 0.1], rot: [Math.PI / 2, 0, 0] }, 10, 40));

  // gotas de lubricante que caen a los cepillos
  const drops = [];
  for (let i = 0; i < 3; i++) {
    const dm = M(0xf2b01e, 0.2, 0.05, { emissive: 0xd18a00, emissiveIntensity: 0.6, transparent: true, opacity: 0.95 });
    const d = sphere(0.055, dm, { pos: [0.02, 0.72, 0.16] }, 14);
    d.scale.set(1, 1.35, 1);
    g.add(d);
    drops.push(d);
  }

  // brillo de aceite que baja por el cable
  const film = [];
  for (let i = 0; i < 3; i++) {
    const fm = M(0xf5b301, 0.25, 0.1, { emissive: 0xe09a00, emissiveIntensity: 0.9, transparent: true, opacity: 0.5 });
    const ring = torus(0.105, 0.022, fm, { pos: [-0.1, 0.2, 0.1], rot: [Math.PI / 2, 0, 0] }, 8, 36);
    g.add(ring);
    film.push(ring);
  }

  return {
    group: g,
    frame: { dir: [0.3, 0.22, 1], pad: 1.1, targetOffset: [0.1, 0.02, 0] },
    tags: [
      { text: 'Cartucho Drakalube 125 ml', anchor: [1.05, 1.84, 0.3], opts: { tone: 'amber', dx: 26, dy: -26 } },
      { text: 'Cepillos aplicadores 70 / 100 mm', anchor: [0.42, 0.58, 0.42], opts: { tone: 'teal', dx: 32, dy: 18 } },
      { text: 'Cable portador 6×19', anchor: [-0.1, -0.95, 0.2], opts: { tone: 'plain', dx: -30, dy: 8 } },
      { text: 'Escuadra de montaje a guía', anchor: [0.62, 1.25, -0.7], opts: { tone: 'plain', dx: 30, dy: 4 } },
    ],
    status() {
      return 'lubricación en dosis pequeñas y uniformes';
    },
    update(dt, t) {
      drops.forEach((d, i) => {
        const ph = (t * 1.05 + i * 0.33) % 1;
        d.position.set(0.02 - ph * 0.06, 0.72 - ph * 0.2, 0.16);
        d.material.opacity = 0.95 * (1 - Math.max(0, (ph - 0.75) / 0.25));
      });
      film.forEach((ring, i) => {
        const ph = (t * 0.3 + i * 0.33) % 1;
        ring.position.y = 0.12 - ph * 1.55;
        ring.material.opacity = 0.55 * (1 - ph) * Math.min(1, ph * 8);
      });
    },
  };
}

/* ================================================================== */
/*  10 · Llave triangular EN 81 (DIN 22417)                            */
/* ================================================================== */

export function buildKey() {
  const g = new THREE.Group();

  // panel de puerta / cerradura de fondo
  g.add(box(4.8, 4.4, 0.16, M(0x3b4654, 0.7, 0.28), { pos: [0, 0.05, -0.95] }));
  g.add(box(4.8, 0.03, 0.02, M(0x2a333e, 0.7, 0.3), { pos: [0, 1.45, -0.86] }));
  g.add(box(4.8, 0.03, 0.02, M(0x2a333e, 0.7, 0.3), { pos: [0, -1.35, -0.86] }));

  // escudo de cerradura triangular (contexto)
  const lock = new THREE.Group();
  lock.position.set(1.42, -0.2, 0.25);
  lock.rotation.y = -0.3;
  lock.add(roundedBox(0.98, 0.98, 0.12, 0.14, M(0xb7c2ce, 0.36, 0.86), {}));
  lock.add(roundedBox(0.82, 0.82, 0.05, 0.1, M(0x4d5866, 0.45, 0.78), { pos: [0, 0, 0.075] }));
  const triShape = new THREE.Shape();
  const triR = 0.24;
  [0, 1, 2].forEach((i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    const x = Math.cos(a) * triR;
    const y = Math.sin(a) * triR;
    if (i === 0) triShape.moveTo(x, y);
    else triShape.lineTo(x, y);
  });
  triShape.closePath();
  const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  const holeMesh = new THREE.Mesh(triGeo, M(0x080c12, 0.9, 0.1));
  holeMesh.position.set(0, 0, 0.085);
  lock.add(holeMesh);
  // arandela embellecedora
  const ring = torus(0.36, 0.03, M(0xdfe5ec, 0.3, 0.92), { pos: [0, 0, 0.105] }, 10, 48);
  lock.add(ring);
  const lockPlate = labelPlate('DESBLOQUEO DE EMERGENCIA', 0.86, 0.15, { w: 900, h: 140, size: 52, bg: '#10161d', border: '#f5b301' });
  lockPlate.position.set(0, -0.62, 0.03);
  lock.add(lockPlate);
  [-0.38, 0.38].forEach((x) => {
    [-0.4, 0.4].forEach((y) => {
      lock.add(cyl(0.045, 0.045, 0.05, M(0xe6ebf1, 0.3, 0.95), { pos: [x, y, 0.08], rot: [Math.PI / 2, 0, 0] }, 6));
    });
  });
  g.add(lock);

  // ---- llave triangular ----
  const key = new THREE.Group();
  key.position.set(-0.35, 0.08, 0.28);
  const steel = M(0xd2dae3, 0.26, 0.95);
  const steelDim = M(0x9ea9b6, 0.36, 0.9);

  // cabeza triangular con agujero (extruida en XY, centrada en Z)
  const headShape = new THREE.Shape();
  const HR = 0.52;
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    const x = Math.cos(a) * HR;
    const y = Math.sin(a) * HR;
    if (i === 0) headShape.moveTo(x, y);
    else headShape.lineTo(x, y);
  }
  headShape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, -0.08, 0.11, 0, TAU, true);
  headShape.holes.push(hole);
  const headGeo = new THREE.ExtrudeGeometry(headShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  headGeo.translate(0, 0, -0.08);
  headGeo.computeVertexNormals();
  const head = new THREE.Mesh(headGeo, M(0xc4ced9, 0.3, 0.93));
  head.position.set(0, -1.62, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  key.add(head);

  // cuello y tubo
  key.add(cyl(0.17, 0.17, 0.14, steelDim, { pos: [0, -1.22, 0] }, 28));
  key.add(cyl(0.1, 0.1, 2.9, steel, { pos: [0, 0.24, 0] }, 28));
  // refuerzo longitudinal estriado
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    key.add(box(0.03, 2.5, 0.03, steelDim, { pos: [Math.cos(a) * 0.095, 0.24, Math.sin(a) * 0.095] }));
  }
  // manija en T (móvil)
  key.add(cyl(0.17, 0.17, 0.24, steelDim, { pos: [0, 1.7, 0] }, 28));
  key.add(cyl(0.112, 0.112, 1.62, steel, { pos: [0, 1.74, 0], rot: [0, 0, Math.PI / 2] }, 28));
  [-0.81, 0.81].forEach((x) => key.add(sphere(0.122, steel, { pos: [x, 1.74, 0] }, 22)));
  // anillo de llavero
  key.add(torus(0.16, 0.032, steelDim, { pos: [0, -2.2, 0] }, 10, 36));
  key.rotation.z = 0.3;
  key.rotation.y = 0.18;
  g.add(key);

  const baseY = key.position.y;

  return {
    group: g,
    frame: { dir: [-0.22, 0.2, 1], pad: 1.12, targetOffset: [0.08, 0.02, 0] },
    tags: [
      { text: 'Cabeza triangular M5', anchor: (v) => key.localToWorld(v.set(0.2, -1.56, 0.16)), opts: { tone: 'amber', dx: -34, dy: 42 } },
      { text: 'Tubo de acero de 100 mm', anchor: (v) => key.localToWorld(v.set(0.16, 0.35, 0.12)), opts: { tone: 'teal', dx: 36, dy: 6 } },
      { text: 'Manija móvil', anchor: (v) => key.localToWorld(v.set(0.62, 1.74, 0.14)), opts: { tone: 'plain', dx: 30, dy: -30 } },
      { text: 'Cerradura DIN 22417', anchor: [1.42, 0.26, 0.32], opts: { tone: 'plain', dx: 30, dy: -24 } },
    ],
    status() {
      return 'M5 · 100 mm · DIN 22417';
    },
    update(dt, t) {
      key.position.y = baseY + 0.06 * Math.sin(t * 1.6);
      key.rotation.y = 0.18 + 0.16 * Math.sin(t * 0.7);
    },
  };
}
