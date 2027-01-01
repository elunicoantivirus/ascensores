// Modelos 3D procedurales del catálogo W+W (parte A): cobertura de polea,
// faldón telescópico, soporte puffer y pasamanos inoxidable.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, circle, roundedBox, tube, ringSector, place, labelPlate } from './kit.js';

const RAD = Math.PI / 180;

/* ================================================================== */
/*  01 · Cobertura de polea de tracción                                */
/* ================================================================== */

export function buildCover() {
  const g = new THREE.Group();
  const floorMat = M(0x1c242e, 0.85, 0.1);

  // bastidor de apoyo en el suelo
  g.add(box(4.6, 0.1, 2.2, M(0x27313d, 0.7, 0.45), { pos: [0, -1.95, 0] }));

  // ---- polea acanalada ----
  const sheave = new THREE.Group();
  sheave.position.set(0, 0.12, 0);
  const steel = M(0x596573, 0.4, 0.88);
  const rimMat = M(0x8d99a8, 0.32, 0.92);
  sheave.add(cyl(1.07, 1.07, 0.42, steel, { rot: [Math.PI / 2, 0, 0] }, 64));
  [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25].forEach((z) => {
    sheave.add(cyl(1.23, 1.23, 0.042, rimMat, { pos: [0, 0, z], rot: [Math.PI / 2, 0, 0] }, 64));
  });
  sheave.add(cyl(0.36, 0.36, 0.62, steel, { rot: [Math.PI / 2, 0, 0] }, 40));
  sheave.add(cyl(0.17, 0.17, 0.78, M(0xd4dbe3, 0.3, 0.95), { rot: [Math.PI / 2, 0, 0] }, 28));
  // 6 radios macizos entre cubo y llanta (detrás de la cara visible)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26;
    const spoke = box(0.2, 0.86, 0.26, M(0x46515f, 0.45, 0.85), { pos: [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.02] });
    spoke.rotation.z = a - Math.PI / 2;
    sheave.add(spoke);
  }
  // marcas de giro en la cara de la polea (visibles por la abertura de la cobertura)
  const markMat = M(0xf5b301, 0.5, 0.4, { emissive: 0x8a5f00, emissiveIntensity: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26;
    [0.225, -0.225].forEach((z) => {
      sheave.add(box(0.1, 0.34, 0.03, markMat, { pos: [Math.cos(a) * 0.74, Math.sin(a) * 0.74, z], rot: [0, 0, a - Math.PI / 2] }));
      sheave.add(sphere(0.075, markMat, { pos: [Math.cos(a) * 0.98, Math.sin(a) * 0.98, z] }, 14));
    });
  }
  g.add(sheave);

  // ---- cables de maniobra: bajan por la tangente izquierda y rodean la polea ----
  const ropeMat = M(0x9aa6b4, 0.42, 0.9);
  [-0.2, -0.1, 0, 0.1, 0.2].forEach((z) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.155, 0.05, 10, 48, Math.PI), ropeMat);
    arc.position.set(0, 0.12, z);
    arc.castShadow = true;
    g.add(arc);
    g.add(cyl(0.05, 0.05, 2.02, ropeMat, { pos: [-1.155, 0.12 - 1.01, z] }, 14));
  });

  // ---- cobertura de aluminio: capó curvo + dos placas laterales ----
  const alu = M(COLORS.aluminum, 0.4, 0.82, { side: THREE.DoubleSide });
  const aluDark = M(0x9ea9b6, 0.44, 0.85, { side: THREE.DoubleSide });
  const a0 = 0.3 * Math.PI;
  const aLen = 1.4 * Math.PI;
  const hoodGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.84, 56, 1, true, a0, aLen);
  hoodGeo.rotateX(Math.PI / 2); // eje del cilindro → Z; θ=π pasa a ser la vertical superior
  hoodGeo.rotateY(Math.PI / 2); // compensa el giro para que θ=0,3π quede abajo-derecha
  const hood = new THREE.Mesh(hoodGeo, alu);
  hood.position.set(0, 0.12, 0);
  hood.castShadow = true;
  hood.receiveShadow = true;
  g.add(hood);

  // refuerzos curvos sobre el capó
  [-0.34, 0, 0.34].forEach((z) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.515, 0.045, 10, 72, aLen), aluDark);
    rib.rotation.z = a0;
    rib.position.set(0, 0.12, z);
    rib.castShadow = true;
    g.add(rib);
  });

  // placas laterales (corona de sector)
  const cheekF = ringSector(1.56, 1.08, a0, a0 + aLen, 0.06, alu, { pos: [0, 0.12, 0.44] });
  const cheekB = ringSector(1.56, 1.08, a0, a0 + aLen, 0.06, aluDark, { pos: [0, 0.12, -0.44] });
  g.add(cheekF, cheekB);

  // perforaciones de ventilación / inspección en la placa frontal
  const holeMat = M(0x0b1017, 0.9, 0.1);
  for (let i = 0; i < 13; i++) {
    const a = a0 + 0.09 + (i / 12) * (aLen - 0.18);
    g.add(cyl(0.05, 0.05, 0.025, holeMat, { pos: [Math.cos(a) * 1.33, 0.12 + Math.sin(a) * 1.33, 0.475], rot: [Math.PI / 2, 0, 0] }, 14));
  }

  // tornillos imperdibles (cabezas + arandelas) en el borde interior de la placa
  const boltMat = M(0xdfe6ee, 0.28, 0.96);
  const washerMat = M(0x9aa6b4, 0.35, 0.9);
  const boltAngles = [0.37, 0.55, 0.75, 0.92, 1.08, 1.25, 1.45, 1.63];
  boltAngles.forEach((k) => {
    const a = k * Math.PI;
    const x = Math.cos(a) * 1.17;
    const y = 0.12 + Math.sin(a) * 1.17;
    g.add(cyl(0.085, 0.085, 0.03, washerMat, { pos: [x, y, 0.485], rot: [Math.PI / 2, 0, 0] }, 20));
    g.add(cyl(0.055, 0.055, 0.07, boltMat, { pos: [x, y, 0.515], rot: [Math.PI / 2, 0, 0] }, 6));
  });

  // travesaño y tirantes de fijación
  const fab = M(0x36414e, 0.58, 0.6);
  g.add(box(3.3, 0.14, 0.5, fab, { pos: [0, 1.93, 0] }));
  [-0.72, 0.72].forEach((x) => {
    g.add(box(0.11, 0.32, 0.46, fab, { pos: [x, 1.7, 0] }));
    g.add(cyl(0.07, 0.07, 0.08, boltMat, { pos: [x, 1.93, 0.27], rot: [Math.PI / 2, 0, 0] }, 6));
  });
  // patas hasta el bastidor
  [-1.3, 1.3].forEach((x) => {
    g.add(box(0.09, 1.42, 0.12, fab, { pos: [x, -1.2, -0.78] }));
  });
  g.add(box(3.3, 0.1, 0.16, fab, { pos: [0, -0.53, -0.78] }));
  // pestaña inferior de la cobertura
  g.add(box(0.14, 0.3, 0.84, aluDark, { pos: [-1.34, 0.12 - 1.0, 0] }));
  g.add(box(0.14, 0.3, 0.84, aluDark, { pos: [1.34, 0.12 - 1.0, 0] }));

  return {
    group: g,
    frame: { dir: [0.24, 0.3, 1], pad: 1.1, targetOffset: [0.05, -0.02, 0] },
    tags: [
      { text: 'Cobertura de polea de tracción', anchor: [0.15, 1.9, 0.3], opts: { tone: 'amber', dx: 20, dy: -26 } },
      { text: 'Tornillos imperdibles · EN 81-20', anchor: [0.62, -0.92, 0.52], opts: { tone: 'teal', dx: 26, dy: 26 } },
      { text: 'Polea acanalada · 5 ranuras', anchor: [-0.5, -0.42, 0.3], opts: { tone: 'plain', dx: -24, dy: 40 } },
      { text: 'Cable de maniobra', anchor: [-1.15, -1.35, 0.2], opts: { tone: 'plain', dx: -22, dy: 4 } },
    ],
    update(dt, t) {
      sheave.rotation.z = -t * 0.8;
    },
  };
}

/* ================================================================== */
/*  02 · Faldón telescópico TekoS-265 (cuatro hojas)                   */
/* ================================================================== */

export function buildApron() {
  const g = new THREE.Group();
  const SILL_Y = 1.32;

  // pavimento del foso
  g.add(box(5.6, 0.08, 2.4, M(0x232c37, 0.86, 0.1), { pos: [0, -1.98, 0] }));

  // umbral / sill y guías de puerta
  const sillMat = M(0x8894a3, 0.42, 0.85);
  g.add(box(5.2, 0.15, 1.5, sillMat, { pos: [0, SILL_Y, 0] }));
  [-0.42, 0.42].forEach((z) => {
    g.add(box(5.2, 0.035, 0.09, M(0x1c242e, 0.6, 0.5), { pos: [0, SILL_Y + 0.09, z] }));
  });
  // hojas de puerta de cabina (cristal + perfil inferior)
  const glass = M(0x8fc3d6, 0.08, 0.15, { transparent: true, opacity: 0.24, roughness: 0.06 });
  const frameMat = M(0x9aa6b4, 0.36, 0.86);
  [-1.12, 1.12].forEach((x) => {
    g.add(box(2.14, 1.18, 0.045, glass, { pos: [x, SILL_Y + 0.67, 0.42], cast: false }));
    g.add(box(2.18, 0.1, 0.09, frameMat, { pos: [x, SILL_Y + 0.1, 0.42] }));
    g.add(box(0.06, 1.18, 0.08, frameMat, { pos: [x + Math.sign(x) * 1.07, SILL_Y + 0.67, 0.42] }));
  });

  // guías laterales fijas al umbral
  const guideMat = M(0x3d4855, 0.55, 0.62);
  [-2.52, 2.52].forEach((x) => {
    g.add(box(0.11, 2.75, 0.52, guideMat, { pos: [x, 0.0, 0.18] }));
    g.add(box(0.2, 0.14, 0.62, guideMat, { pos: [x, SILL_Y - 0.13, 0.18] }));
    g.add(cyl(0.055, 0.055, 0.07, M(0xd7dee6, 0.3, 0.95), { pos: [x, SILL_Y - 0.02, 0.5], rot: [Math.PI / 2, 0, 0] }, 6));
  });

  // cuatro hojas telescópicas (de exterior a interior)
  const PH = 1.22;
  const widths = [4.86, 4.58, 4.3, 4.02];
  const zs = [0.34, 0.25, 0.16, 0.07];
  const tones = [0xd2dae3, 0xbcc6d1, 0xa5b0bd, 0x8f9ba9];
  const plates = [];
  for (let i = 0; i < 4; i++) {
    const grp = new THREE.Group();
    const w = widths[i];
    const mat = M(tones[i], 0.38, 0.84);
    const matDark = M(new THREE.Color(tones[i]).multiplyScalar(0.8).getHex(), 0.42, 0.82);
    grp.add(box(w, PH, 0.055, mat, { pos: [0, 0, zs[i]] }));
    // refuerzo inferior y labio
    grp.add(box(w + 0.03, 0.11, 0.05, matDark, { pos: [0, -PH / 2 + 0.075, zs[i] + 0.045] }));
    grp.add(box(w - 0.16, 0.035, 0.03, M(0x161c24, 0.8, 0.15), { pos: [0, -PH / 2 - 0.005, zs[i] + 0.04] }));
    // nervios verticales
    [-1, 1].forEach((s) => {
      grp.add(box(0.055, PH - 0.24, 0.035, matDark, { pos: [s * (w / 2 - 0.14), 0.02, zs[i] + 0.045] }));
    });
    // tirador embutido en la hoja exterior
    if (i === 0) {
      grp.add(box(0.62, 0.07, 0.05, M(0x1d2630, 0.5, 0.6), { pos: [0, -0.1, zs[i] + 0.05] }));
    }
    g.add(grp);
    plates.push(grp);
  }

  const state = { ext: 0 };
  function applyExt(ext) {
    for (let i = 0; i < plates.length; i++) {
      const bottom = SILL_Y - 0.075 - PH - i * (0.1 + ext * 0.42);
      plates[i].position.y = bottom + PH / 2;
    }
  }
  applyExt(0);

  return {
    group: g,
    frame: { dir: [0.28, 0.22, 1], pad: 1.09, targetOffset: [0, -0.12, 0] },
    tags: [
      { text: 'Umbral de cabina', anchor: [2.1, SILL_Y, 0.45], opts: { tone: 'plain', dx: 18, dy: -34 } },
      { text: 'Guía lateral', anchor: [2.52, 0.62, 0.45], opts: { tone: 'plain', dx: 22, dy: 6 } },
      { text: 'Hoja exterior', anchor: [-1.75, 0.62, 0.38], opts: { tone: 'teal', dx: -22, dy: 18 } },
      {
        text: 'Hojas telescópicas (4)',
        anchor: (v) => {
          plates[3].getWorldPosition(v);
          v.z += 0.12;
          v.y -= 0.42;
          return v;
        },
        opts: { tone: 'amber', dx: 28, dy: 26 },
      },
    ],
    update(dt, t) {
      const ext = 0.5 - 0.5 * Math.cos(t * 0.85);
      state.ext = ext;
      applyExt(ext);
    },
  };
}

/* ================================================================== */
/*  03 · Soporte puffer + puffer                                       */
/* ================================================================== */

export function buildPuffer() {
  const g = new THREE.Group();
  const floorY = -2.0;

  // placa base y anclajes
  const baseMat = M(0x3c4754, 0.55, 0.65);
  g.add(box(1.85, 0.12, 1.5, baseMat, { pos: [0, floorY + 0.06, 0] }));
  const boltMat = M(0xd6dde5, 0.3, 0.95);
  [[-0.72, -0.56], [0.72, -0.56], [-0.72, 0.56], [0.72, 0.56]].forEach(([x, z]) => {
    g.add(cyl(0.17, 0.17, 0.035, M(0x8e9aa8, 0.4, 0.85), { pos: [x, floorY + 0.135, z] }, 20));
    g.add(cyl(0.095, 0.095, 0.13, boltMat, { pos: [x, floorY + 0.2, z] }, 6));
  });

  // poste fijo con taladros de regulación
  const postMat = M(0x4f5b69, 0.55, 0.62);
  g.add(box(1.3, 0.12, 1.05, postMat, { pos: [0, floorY + 0.18, 0] }));
  g.add(box(0.54, 1.5, 0.44, postMat, { pos: [0, floorY + 0.24 + 0.75, 0] }));
  const holeMat = M(0x0c1118, 0.85, 0.1);
  [-0.56, -0.32, -0.08, 0.16, 0.4].forEach((dy) => {
    g.add(cyl(0.05, 0.05, 0.02, holeMat, { pos: [0, floorY + 0.98 + dy, 0.225], rot: [Math.PI / 2, 0, 0] }, 16));
  });

  // manguito deslizante + placa superior
  const sleeve = box(0.66, 0.6, 0.52, M(0x6a7787, 0.5, 0.65), { pos: [0, -0.3, 0] });
  g.add(sleeve);
  g.add(box(0.98, 0.13, 0.82, M(0x7d8a99, 0.45, 0.7), { pos: [0, 0.06, 0] }));

  // pasador de bloqueo con anilla
  const pinY = -0.32;
  g.add(cyl(0.06, 0.06, 1.02, boltMat, { pos: [0, pinY, 0], rot: [0, 0, Math.PI / 2] }, 18));
  g.add(sphere(0.085, boltMat, { pos: [0.53, pinY, 0] }, 18));
  g.add(torus(0.085, 0.026, M(0xcfd7e0, 0.3, 0.95), { pos: [0.62, pinY - 0.02, 0], rot: [0, Math.PI / 2, 0] }, 8, 24));
  g.add(sphere(0.07, boltMat, { pos: [-0.53, pinY, 0] }, 16));

  // ---- puffer de poliuretano (grupo con base en y = 0) ----
  const BUF_Y = 0.125;
  const BUF_H = 1.0;
  const buf = new THREE.Group();
  buf.position.set(0, BUF_Y, 0);
  const poly = M(0xd99a12, 0.52, 0.12);
  const polyDark = M(0xb87d08, 0.58, 0.12);
  buf.add(cyl(0.54, 0.58, 0.1, polyDark, { pos: [0, 0.05, 0] }, 40));
  buf.add(cyl(0.4, 0.5, 0.8, poly, { pos: [0, 0.46, 0] }, 40));
  [0.2, 0.37, 0.54, 0.71].forEach((y, i) => {
    const r = 0.44 + (3 - i) * 0.02;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 48), polyDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, y, 0);
    ring.castShadow = true;
    buf.add(ring);
  });
  buf.add(cyl(0.57, 0.57, 0.075, M(0x9ba7b5, 0.38, 0.88), { pos: [0, 0.94, 0] }, 40));
  buf.add(cyl(0.1, 0.1, 0.07, boltMat, { pos: [0, 1.0, 0] }, 6));
  g.add(buf);

  // ---- placa de impacto (baja, comprime y sube) ----
  const imp = new THREE.Group();
  imp.add(box(1.55, 0.16, 1.25, M(0xe0a100, 0.5, 0.35), { pos: [0, 0.08, 0] }));
  imp.add(box(1.22, 0.2, 0.96, M(0x3b4653, 0.55, 0.6), { pos: [0, 0.26, 0] }));
  // franja de aviso en el canto
  imp.add(box(1.57, 0.05, 0.22, M(0x1a2028, 0.7, 0.15), { pos: [0, 0.08, 0.52] }));
  g.add(imp);

  const state = { c: 0 };
  function applyCompression(c) {
    state.c = c;
    buf.scale.y = 1 - 0.32 * c;
    const top = BUF_Y + BUF_H * (1 - 0.32 * c);
    const gap = 0.8 * (1 - c);
    imp.position.y = top + gap;
  }
  applyCompression(0);

  return {
    group: g,
    frame: { dir: [0.44, 0.28, 1], pad: 1.07, targetOffset: [0, 0.02, 0] },
    tags: [
      {
        text: 'Placa de impacto',
        anchor: (v) => {
          imp.getWorldPosition(v);
          v.x += 0.55;
          v.y += 0.28;
          v.z += 0.35;
          return v;
        },
        opts: { tone: 'amber', dx: 24, dy: -18 },
      },
      { text: 'Puffer de poliuretano', anchor: [0.36, 0.6, 0.56], opts: { tone: 'teal', dx: 28, dy: 10 } },
      { text: 'Soporte regulable · 5 tamaños', anchor: [-0.34, -1.05, 0.24], opts: { tone: 'plain', dx: -26, dy: 16 } },
      { text: 'Anclaje al foso', anchor: [0.72, floorY + 0.16, 0.6], opts: { tone: 'plain', dx: 24, dy: 26 } },
    ],
    update(dt, t) {
      const ph = (t % 3.8) / 3.8;
      let c = 0;
      if (ph < 0.22) c = ph / 0.22;
      else if (ph < 0.56) c = 1;
      else if (ph < 0.78) c = 1 - (ph - 0.56) / 0.22;
      c = c * c * (3 - 2 * c);
      applyCompression(c);
    },
  };
}

/* ================================================================== */
/*  04 · Pasamanos de acero inoxidable                                 */
/* ================================================================== */

export function buildHandrail() {
  const g = new THREE.Group();

  // pared de cabina y panel de fondo
  g.add(box(5.4, 3.9, 0.16, M(0x46515e, 0.78, 0.18), { pos: [0, 0.1, -0.56] }));
  g.add(roundedBox(4.85, 1.7, 0.06, 0.14, M(0x54606e, 0.66, 0.28), { pos: [0, 0.28, -0.44] }));
  // zócalo inferior
  g.add(box(5.4, 0.14, 0.2, M(0x2c3540, 0.6, 0.5), { pos: [0, -1.78, -0.42] }));
  g.add(box(5.4, 0.05, 0.22, M(0xb9c3ce, 0.3, 0.9), { pos: [0, -1.7, -0.42] }));

  const steel = M(0xd9e0e8, 0.2, 0.96);
  const steelDim = M(0xaab5c2, 0.32, 0.9);
  const RAIL_Y = 0.36;
  const RAIL_Z = 0.02;
  const WALL_Z = -0.4;

  // barra principal
  g.add(cyl(0.086, 0.086, 4.4, steel, { pos: [0, RAIL_Y, RAIL_Z], rot: [0, 0, Math.PI / 2] }, 36));
  // tapas terminales y collarines
  [-2.2, 2.2].forEach((x) => {
    g.add(sphere(0.093, steel, { pos: [x, RAIL_Y, RAIL_Z] }, 24));
  });
  [-2.11, 2.11].forEach((x) => {
    g.add(cyl(0.098, 0.098, 0.055, steelDim, { pos: [x, RAIL_Y, RAIL_Z], rot: [0, 0, Math.PI / 2] }, 28));
  });

  // tres soportes (a partir de 1100 mm el catálogo entrega tres fijaciones)
  [-1.62, 0, 1.62].forEach((x) => {
    // roseta en pared
    g.add(cyl(0.17, 0.17, 0.045, steelDim, { pos: [x, RAIL_Y, WALL_Z + 0.025], rot: [Math.PI / 2, 0, 0] }, 28));
    // brazo separador
    g.add(cyl(0.062, 0.062, 0.44, steel, { pos: [x, RAIL_Y, WALL_Z + 0.24], rot: [Math.PI / 2, 0, 0] }, 20));
    // abrazadera sobre el tubo
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.034, 12, 32), steelDim);
    clamp.rotation.y = Math.PI / 2;
    clamp.position.set(x, RAIL_Y, RAIL_Z);
    clamp.castShadow = true;
    g.add(clamp);
    // tornillo M8 autobloqueante (cabeza en la roseta)
    g.add(cyl(0.045, 0.045, 0.05, M(0xeef2f6, 0.25, 0.95), { pos: [x, RAIL_Y + 0.12, WALL_Z + 0.055], rot: [Math.PI / 2, 0, 0] }, 6));
    // prisionero M5 por debajo
    g.add(cyl(0.028, 0.028, 0.07, M(0x6c7886, 0.4, 0.85), { pos: [x, RAIL_Y - 0.11, RAIL_Z] }, 10));
  });

  // placa de características discreta
  const plate = labelPlate('PASAMANOS INOX · Ø30 mm · 1200 mm', 1.55, 0.19, { w: 768, h: 96, size: 40, bg: '#10161e', border: '#8d99a8' });
  plate.position.set(-1.42, -1.28, -0.4);
  g.add(plate);

  // brillos que recorren el tubo (reflejo del inox pulido)
  const glints = [];
  for (let i = 0; i < 2; i++) {
    const gm = new THREE.MeshBasicMaterial({ color: 0xd6ebff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.3, 24, 1, true), gm);
    band.rotation.z = Math.PI / 2;
    band.position.set(0, RAIL_Y, RAIL_Z);
    g.add(band);
    glints.push(band);
  }

  return {
    group: g,
    frame: { dir: [-0.24, 0.2, 1], pad: 1.08, targetOffset: [0, 0.15, 0] },
    tags: [
      { text: 'Tubo inox Ø 30 mm', anchor: [0.95, RAIL_Y + 0.1, RAIL_Z + 0.05], opts: { tone: 'amber', dx: 24, dy: -28 } },
      { text: 'A pared: 40 mm', anchor: [-0.82, RAIL_Y, -0.2], opts: { tone: 'teal', dx: -18, dy: 46 } },
      { text: 'Soporte con tornillo M8', anchor: [1.62, RAIL_Y - 0.12, WALL_Z + 0.05], opts: { tone: 'plain', dx: 26, dy: 34 } },
      { text: 'Tapa terminal inox', anchor: [-2.2, RAIL_Y, RAIL_Z], opts: { tone: 'plain', dx: -18, dy: -32 } },
    ],
    update(dt, t) {
      glints.forEach((band, i) => {
        const ph = (t * 0.24 + i * 0.5) % 1;
        band.position.x = -1.95 + ph * 3.9;
        band.material.opacity = 0.5 * Math.sin(ph * Math.PI);
      });
    },
  };
}
