// Generador procedural de cables de acero (alambres → cordones → cable).
// Eje del cable: Z. Radio del cable: 1 (el módulo escala el grupo a su gusto).
import * as THREE from '../../vendor/three.module.min.js';
import { mergeGeometries, TAU } from '../engine.js';

// Capas de alambres por cordón: [nº alambres, radio de la capa, radio del alambre] en fracciones del radio del cordón.
const LAYERS = {
  '1x7': [
    [1, 0, 0.3],
    [6, 0.63, 0.28],
  ],
  '1x19S': [
    [1, 0, 0.3],
    [9, 0.4, 0.135],
    [9, 0.8, 0.19],
  ],
  '1x19W': [
    [1, 0, 0.28],
    [6, 0.52, 0.2],
    [12, 0.8, 0.16],
  ],
  '1x25F': [
    [1, 0, 0.25],
    [6, 0.42, 0.17],
    [12, 0.64, 0.135],
    [6, 0.875, 0.115],
  ],
  '1x37': [
    [1, 0, 0.24],
    [6, 0.4, 0.16],
    [12, 0.65, 0.14],
    [18, 0.86, 0.132],
  ],
  '1x36WS': [
    [1, 0, 0.22],
    [7, 0.38, 0.145],
    [7, 0.62, 0.13],
    [7, 0.8, 0.115],
    [14, 0.915, 0.08],
  ],
};

export const CONSTRUCTIONS = {
  '6x7': { id: '6x7', strands: 6, layers: '1x7', wires: 7, label: '6×7', kind: 'Cable de 6 cordones (1×7)', wireName: '7 alambres', pitch: 5.6, note: 'Cable muy rígido y resistente a la abrasión; se usa en diámetros pequeños y para amarrar.' },
  '6x19': { id: '6x19', strands: 6, layers: '1x19S', wires: 19, label: '6×19S', kind: 'Cable de 6 cordones (1+9+9, Seale)', wireName: '19 alambres', pitch: 5.4, note: 'El caballo de batalla de la elevación: equilibrio entre flexibilidad y resistencia a la abrasión.' },
  '6x37': { id: '6x37', strands: 6, layers: '1x37', wires: 37, label: '6×37', kind: 'Cable de 6 cordones (1+6+12+18)', wireName: '37 alambres', pitch: 5.2, note: 'Más alambres y más finos: más flexible, pero menos resistente al desgaste que un 6×19.' },
  '8x19': { id: '8x19', strands: 8, layers: '1x19S', wires: 19, label: '8×19S', kind: 'Cable de 8 cordones (1+9+9, Seale)', wireName: '19 alambres', pitch: 6.4, note: 'Ocho cordones: mayor superficie de contacto con la polea y mejor comportamiento a fatiga por flexión. Típico de ascensor.' },
  '1x19': { id: '1x19', strands: 1, layers: '1x19W', wires: 19, label: '1×19 (cordón)', kind: 'Cordón de 19 alambres (1+6+12)', wireName: '19 alambres', pitch: 4.6, note: 'Un solo cordón: no es un cable, es el componente con el que se construyen los cables. Muy rígido.' },
  '1x7': { id: '1x7', strands: 1, layers: '1x7', wires: 7, label: '1×7 (cordón)', kind: 'Cordón de 7 alambres (1+6)', wireName: '7 alambres', pitch: 4.2, note: 'Cordón elemental: un alambre central y seis alrededor. Se usa como alma (WSC) o para cordones de cables antigiratorios.' },
};

export const FINISHES = {
  galvanizado: { label: 'Galvanizado', color: 0xaab4c0, roughness: 0.36, metalness: 0.92 },
  brillante: { label: 'Brillante', color: 0x9aa5b2, roughness: 0.24, metalness: 0.96 },
  negro: { label: 'Negro', color: 0x333b46, roughness: 0.4, metalness: 0.88 },
};

const layerCount = (name) => LAYERS[name].reduce((a, l) => a + l[0], 0);

function ringLayout(nStr) {
  if (nStr === 1) return { Rs: 0, rs: 1, Rc: 0, coreR: 0 };
  const Rs = nStr === 6 ? 2 / 3 : 1 / (1 + Math.sin(Math.PI / nStr));
  const rs = 1 - Rs;
  return { Rs, rs, Rc: Rs - rs, coreR: Rs - rs };
}

/**
 * Construye un cable de acero.
 * @returns {{group: THREE.Group, strandGroups: THREE.Group[], coreGroup: THREE.Group|null, wireCount: number, materials: object, layout: object}}
 */
export function buildRope({
  construction = '6x19',
  lay = 'regular', // 'regular' (cruzado) | 'lang'
  dir = 'z', // 'z' (derecha) | 's' (izquierda)
  core = 'iwrc', // 'fc' | 'iwrc'
  finish = 'galvanizado',
  length = 13,
  tubularOuter = 72,
  tubularInner = 44,
  radialOuter = 6,
  radialInner = 5,
  focus = null, // { strand, layer, wire } → alambre resaltado aparte
} = {}) {
  const cfg = CONSTRUCTIONS[construction] || CONSTRUCTIONS['6x19'];
  const fin = FINISHES[finish] || FINISHES.galvanizado;
  const nStr = cfg.strands;
  const single = nStr === 1;
  const layers = LAYERS[cfg.layers];
  const { Rs, rs, coreR } = ringLayout(nStr);
  const dirSign = dir === 'z' ? 1 : -1;
  const wireSign = single ? dirSign : lay === 'lang' ? dirSign : -dirSign;

  const kS = (dirSign * TAU) / cfg.pitch;
  const kW = (wireSign * TAU) / (cfg.pitch * (cfg.layers === '1x37' || cfg.layers === '1x36WS' ? 0.5 : 0.42));

  const steel = new THREE.MeshStandardMaterial({ color: fin.color, roughness: fin.roughness, metalness: fin.metalness });
  const steelInner = new THREE.MeshStandardMaterial({ color: new THREE.Color(fin.color).multiplyScalar(0.78), roughness: fin.roughness + 0.06, metalness: fin.metalness });
  const fiberMat = new THREE.MeshStandardMaterial({ color: 0x7b6a52, roughness: 0.96, metalness: 0.02 });
  const focusMat = new THREE.MeshStandardMaterial({ color: 0xffc933, emissive: 0xf5b301, emissiveIntensity: 0.55, roughness: 0.28, metalness: 0.85 });
  const focusGeoms = [];

  const group = new THREE.Group();
  group.name = 'rope';

  const samples = Math.max(18, Math.round(tubularOuter / 2));
  const z0 = -length / 2;
  const z1 = length / 2;

  // ---- construcción de un cordón ----
  function buildStrand({ strandIndex = -1, cx = 0, cy = 0, radius = rs, kStrand = 0, kWire = kW, phaseStrand = 0, isCore = false }) {
    const geomsOuter = [];
    const geomsInner = [];
    let wireCount = 0;

    for (let li = 0; li < layers.length; li++) {
      const [count, ring, wr] = layers[li];
      const rho = ring * radius;
      const rw = wr * radius;
      const outerLayer = li === layers.length - 1;
      const tubular = outerLayer ? (isCore ? 36 : tubularOuter) : isCore ? 26 : tubularInner;
      const radial = outerLayer ? (isCore ? 4 : radialOuter) : isCore ? 3 : radialInner;
      const nSamples = isCore ? Math.max(10, Math.round(tubular / 2)) : samples;
      const phaseLayer = (li * Math.PI) / Math.max(1, count) + phaseStrand * 0.7;

      for (let j = 0; j < count; j++) {
        wireCount++;
        const psi0 = phaseLayer + (j * TAU) / count;
        const pts = [];
        for (let s = 0; s < nSamples; s++) {
          const z = z0 + ((z1 - z0) * s) / (nSamples - 1);
          const Phi = phaseStrand + kStrand * z;
          const c = Math.cos(Phi);
          const sn = Math.sin(Phi);
          const cxs = cx + Rs * c;
          const cys = cy + Rs * sn;
          const Psi = psi0 + kWire * z;
          const cp = Math.cos(Psi);
          const sp = Math.sin(Psi);
          // N = (cos Φ, sin Φ, 0) ; B = (-sin Φ, cos Φ, 0)
          const wx = cxs + rho * (cp * c - sp * sn);
          const wy = cys + rho * (cp * sn + sp * c);
          pts.push(new THREE.Vector3(wx, wy, z));
        }
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
        const isFocus = focus && !isCore && strandIndex === focus.strand && li === focus.layer && j === focus.wire;
        if (isFocus) {
          const gF = new THREE.TubeGeometry(curve, tubular * 2, rw * 1.06, (radialOuter || 6) + 2, false);
          focusGeoms.push(gF);
          continue;
        }
        const g = new THREE.TubeGeometry(curve, tubular, rw * 0.995, radial, false);
        (outerLayer ? geomsOuter : geomsInner).push(g);

        // Tapas esféricas de los extremos (sección de corte cerrada)
        const capA = new THREE.SphereGeometry(rw, radial + 2, 4);
        capA.translate(pts[0].x, pts[0].y, z0);
        const capB = new THREE.SphereGeometry(rw, radial + 2, 4);
        capB.translate(pts[pts.length - 1].x, pts[pts.length - 1].y, z1);
        (outerLayer ? geomsOuter : geomsInner).push(capA, capB);
      }
    }

    const gOut = new THREE.Group();
    const meshOuter = new THREE.Mesh(mergeGeometries(geomsOuter), steel);
    meshOuter.castShadow = true;
    meshOuter.receiveShadow = true;
    gOut.add(meshOuter);
    if (geomsInner.length) {
      const meshInner = new THREE.Mesh(mergeGeometries(geomsInner), steelInner);
      meshInner.castShadow = false;
      gOut.add(meshInner);
    }
    gOut.userData.wireCount = wireCount;
    return gOut;
  }

  // ---- cordones externos ----
  const strandGroups = [];
  for (let i = 0; i < nStr; i++) {
    const phase = (i * TAU) / (nStr || 1) + Math.PI / 6;
    const sg = single
      ? buildStrand({ strandIndex: 0, cx: 0, cy: 0, radius: 1, kStrand: 0, kWire: kW, phaseStrand: 0.4 })
      : buildStrand({ strandIndex: i, cx: 0, cy: 0, radius: rs, kStrand: kS, phaseStrand: phase });
    sg.userData.baseAngle = phase;
    sg.userData.index = i;
    if (!single) {
      // el cordón se construye centrado en el eje y se desplaza a su posición radial
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      // construimos con phaseStrand = phase directamente, por lo que ya está en su sitio
      void c; void s;
    }
    group.add(sg);
    strandGroups.push(sg);
  }

  // ---- alma ----
  let coreGroup = null;
  if (!single && coreR > 0) {
    coreGroup = new THREE.Group();
    coreGroup.name = 'core';
    if (core === 'fc') {
      const geoms = [];
      const R = coreR * 0.9;
      const body = new THREE.CylinderGeometry(R, R, length * 0.999, 20, 1, false);
      body.rotateX(Math.PI / 2);
      // fibras trenzadas
      const fibers = 11;
      for (let f = 0; f < fibers; f++) {
        const a0 = (f * TAU) / fibers;
        const pts = [];
        for (let s = 0; s < 28; s++) {
          const z = z0 + ((z1 - z0) * s) / 27;
          const a = a0 + (dirSign * TAU * 2.2 * z) / length;
          pts.push(new THREE.Vector3(Math.cos(a) * R * 1.01, Math.sin(a) * R * 1.01, z));
        }
        geoms.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, R * 0.13, 4, false));
      }
      const mesh = new THREE.Mesh(mergeGeometries([body, ...geoms]), fiberMat);
      mesh.castShadow = true;
      coreGroup.add(mesh);
    } else {
      // IWRC: 7 cordones de 7 alambres (1 + 6)
      const coreStrandR = coreR / 3;
      const kCore = (dirSign * TAU) / (cfg.pitch * 0.62);
      const kWireCore = kCore;
      for (let ci = 0; ci < 7; ci++) {
        const ang = (ci * TAU) / 6 + 0.3;
        const g = buildStrand({
          cx: ci === 0 ? 0 : Math.cos(ang) * 2 * coreStrandR,
          cy: ci === 0 ? 0 : Math.sin(ang) * 2 * coreStrandR,
          radius: coreStrandR,
          kStrand: ci === 0 ? 0 : kCore,
          kWire: kWireCore,
          phaseStrand: ci === 0 ? 0 : ang,
          isCore: true,
        });
        coreGroup.add(g);
      }
    }
    group.add(coreGroup);
  }

  const wireCount = single ? strandGroups[0].userData.wireCount : strandGroups.length * strandGroups[0].userData.wireCount + (coreGroup && core === 'iwrc' ? 49 : 0);

  let focusMesh = null;
  if (focusGeoms.length) {
    focusMesh = new THREE.Mesh(mergeGeometries(focusGeoms), focusMat);
    focusMesh.castShadow = true;
    group.add(focusMesh);
  }

  return {
    group,
    strandGroups,
    coreGroup,
    focusMesh,
    wireCount,
    materials: { steel, steelInner, fiber: fiberMat, focus: focusMat },
    layout: { Rs, rs, coreR, nStr, single, layers, kS, kW, dirSign, wireSign },
    construction: cfg,
    length,
  };
}

/**
 * Sección transversal 2D (unidades: radio del cable = 1).
 * Devuelve la lista de alambres y almas: { x, y, r, kind, strand, layer, core }.
 */
export function sectionLayout({ construction = '6x19', lay = 'regular', dir = 'z', core = 'iwrc' } = {}) {
  const cfg = CONSTRUCTIONS[construction] || CONSTRUCTIONS['6x19'];
  const nStr = cfg.strands;
  const layers = LAYERS[cfg.layers];
  const { Rs, rs, coreR } = ringLayout(nStr);
  const dirSign = dir === 'z' ? 1 : -1;
  const single = nStr === 1;
  const wireSign = single ? dirSign : lay === 'lang' ? dirSign : -dirSign;
  const list = [];

  function addStrand(centerX, centerY, radius, strandIdx, isCorePart = false, phaseStrand = 0) {
    // El alambre exterior de cada cordón se dibuja tangente al círculo circunscrito.
    for (let li = 0; li < layers.length; li++) {
      const [count, ring, wr] = layers[li];
      for (let j = 0; j < count; j++) {
        const rho = ring * radius;
        const rw = wr * radius;
        let a = (j * TAU) / count + li * 0.5;
        const isCenter = li === 0 && count === 1;
        // el cordón se gira para que su alambre exterior quede en la dirección radial
        if (!isCenter) a += 0;
        const px = isCenter ? centerX : centerX + rho * Math.cos(a + phaseStrand);
        const py = isCenter ? centerY : centerY + rho * Math.sin(a + phaseStrand);
        list.push({
          x: px, y: py, r: rw,
          kind: isCorePart ? 'core' : 'wire',
          strand: isCorePart ? -1 : strandIdx, layer: li, wire: j, wireSign, dirSign, isCenter,
        });
      }
    }
  }

  if (nStr === 1) {
    addStrand(0, 0, 1, 0, false, 0.35);
  } else {
    for (let i = 0; i < nStr; i++) {
      const phase = (i * TAU) / nStr + Math.PI / 6;
      addStrand(Rs * Math.cos(phase), Rs * Math.sin(phase), rs, i, false, phase);
    }
    if (core === 'iwrc') {
      const coreStrandR = coreR / 3;
      for (let ci = 0; ci < 7; ci++) {
        const ang = (ci * TAU) / 6 + 0.3;
        const cxp = ci === 0 ? 0 : Math.cos(ang) * 2 * coreStrandR;
        const cyp = ci === 0 ? 0 : Math.sin(ang) * 2 * coreStrandR;
        addStrand(cxp, cyp, coreStrandR, 0, true, ang);
      }
    } else {
      list.push({ x: 0, y: 0, r: coreR * 0.94, kind: 'fiber', strand: -1, layer: -1 });
    }
  }
  return { wires: list, Rs, rs, coreR, nStr, single: nStr === 1, layers };
}

/** Notación legible: 6×19S – IWRC – sZ */
export function ropeNotation({ construction, lay, dir, core }) {
  const cfg = CONSTRUCTIONS[construction] || CONSTRUCTIONS['6x19'];
  if (cfg.strands === 1) {
    return `${cfg.label} · ${dir === 'z' ? 'Z (derecha)' : 'S (izquierda)'}`;
  }
  const d1 = dir === 'z' ? 'Z' : 's';
  const d2 = lay === 'lang' ? (dir === 'z' ? 'Z' : 's') : dir === 'z' ? 'Z' : 'S';
  // notación EN: primera letra = alambres del cordón, segunda = cordones del cable
  const code = (dir === 'z' ? (lay === 'lang' ? 'zZ' : 'sZ') : lay === 'lang' ? 'sS' : 'zS');
  const coreTxt = core === 'fc' ? 'FC' : 'IWRC';
  return `${cfg.label} – ${coreTxt} – ${code} (${lay === 'lang' ? 'Lang' : 'cruzado'}, ${dir === 'z' ? 'derecha' : 'izquierda'})`;
}
