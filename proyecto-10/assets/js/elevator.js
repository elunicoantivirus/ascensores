import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const DOOR_HALF = Math.PI / 4;
const floorTexCache = new Map();

function smoothstep(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }

export function getFloorTexture(id) {
  if (floorTexCache.has(id)) return floorTexCache.get(id);
  const pal = {
    metallic: ['#8b8f92', '#c7cacc', '#5e6266', '#a9adb0'],
    black: ['#17181b', '#34363b', '#0c0d0f', '#25272b'],
    brown: ['#6f5136', '#a17c55', '#46311f', '#84633f']
  }[id] || ['#8b8f92', '#c7cacc', '#5e6266', '#a9adb0'];
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = pal[0]; g.fillRect(0, 0, 512, 512);
  const cell = id === 'brown' ? 64 : 32;
  let seed = id === 'metallic' ? 11 : id === 'black' ? 29 : 47;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let y = 0; y < 512; y += cell) {
    for (let x = 0; x < 512; x += cell) {
      const ix = x / cell, iy = y / cell;
      const even = (ix + iy) % 2 === 0;
      if (id === 'brown') {
        // Trama tipo damero / Louis Vuitton
        g.fillStyle = even ? pal[3] : pal[0];
        g.fillRect(x, y, cell, cell);
        g.strokeStyle = 'rgba(32,20,10,.35)'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
        g.fillStyle = even ? 'rgba(226,196,150,.22)' : 'rgba(30,18,8,.25)';
        g.fillRect(x + 16, y + 16, cell - 32, cell - 32);
      } else {
        g.fillStyle = even ? pal[1] : pal[2];
        g.globalAlpha = id === 'black' ? 0.55 : 0.5;
        g.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        g.globalAlpha = 1;
        g.fillStyle = even ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)';
        for (let k = 0; k < 4; k++) g.fillRect(x + 4, y + 5 + k * 6, cell - 8, 2);
      }
    }
  }
  // Fibra fina
  g.globalAlpha = 0.18;
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 512, y = rnd() * 512, l = 2 + rnd() * 7;
    g.strokeStyle = rnd() > 0.5 ? '#ffffff' : '#000000';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * 0.35); g.stroke();
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  floorTexCache.set(id, tex);
  return tex;
}

function buildSlabGeometry(size, holeR, thickness) {
  const s = size / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-s, -s); shape.lineTo(s, -s); shape.lineTo(s, s); shape.lineTo(-s, s); shape.closePath();
  if (holeR > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, TAU, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 64 });
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeDoorGeometry(radius, height) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 20, 1, true, -DOOR_HALF, DOOR_HALF * 2);
  geo.translate(-radius * Math.sin(DOOR_HALF), 0, -radius * Math.cos(DOOR_HALF));
  return geo;
}

function buildSwingSector(hinge, leafLen, radius, openAngle) {
  const pts = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const a = openAngle * (i / n);
    const vx = -leafLen * Math.cos(a);
    const vz = leafLen * Math.sin(a);
    pts.push(new THREE.Vector3(hinge.x + vx, 0, hinge.z + vz));
  }
  const center = new THREE.Vector3(hinge.x, 0, hinge.z);
  const arr = [];
  for (let i = 0; i < n; i++) {
    arr.push(center.x, 0, center.z, pts[i].x, 0, pts[i].z, pts[i + 1].x, 0, pts[i + 1].z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  geo.computeVertexNormals();
  return { geo, arcPts: pts };
}

export function createElevator(opts = {}) {
  const model = opts.model;
  const stops = Math.max(2, Math.min(opts.stops || 2, 5));
  const format = opts.format === 'split' ? 'split' : 'cabezal';
  const compact = !!opts.compact;
  const showSlabs = opts.slabs !== false;
  const slabSize = opts.slabSize || 3.8;
  const colorDef = opts.color || { hex: '#d7d9dc', metalness: 0.35, roughness: 0.35 };
  const ceilingDef = opts.ceiling || { hex: '#b4b7ba', metalness: 0.85, roughness: 0.32 };
  const floorId = opts.floor || 'metallic';
  const led = opts.led !== false;
  const withPlan = opts.plan !== false;
  const clipPlane = opts.clipPlane || new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e6);

  const R = model.outerDia / 2000;
  const Rhole = model.perfDia / 2000;
  const Rg = R - 0.006;            // vidrio exterior del conducto
  const Rc = R - 0.028;            // vidrio de cabina
  const Rinner = Rc - 0.025;       // suelo interior
  const slabT = compact ? 0.14 : 0.16;
  const floorStep = compact ? (model.lowerMin / 1000 + slabT) : 2.88;
  const intH = model.intHeight / 1000;
  const doorH = model.doorHeight / 1000;
  const doorTop = model.doorTop / 1000;
  const headroom = (format === 'cabezal' ? model.upperMinHead : model.upperMinSplit) / 1000;
  const levels = Array.from({ length: stops }, (_, i) => i * floorStep);
  const topFloor = levels[stops - 1];
  const topCeilingY = topFloor + headroom;
  const topSlabTop = topCeilingY + slabT;
  const topY = topCeilingY - 0.055;

  const root = new THREE.Group(); root.name = `Ascensor_${model.name}_${format}`;
  const elevatorGroup = new THREE.Group(); elevatorGroup.name = 'Estructura';
  root.add(elevatorGroup);

  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };

  const clip = (m) => { m.clippingPlanes = [clipPlane]; return m; };
  const std = (params, clipped = true) => track(clipped ? clip(new THREE.MeshStandardMaterial(params)) : new THREE.MeshStandardMaterial(params));
  const phys = (params) => track(clip(new THREE.MeshPhysicalMaterial(params)));

  // Materiales principales
  const matStructure = std({ color: colorDef.hex, metalness: colorDef.metalness, roughness: colorDef.roughness, envMapIntensity: 1.1 });
  const matStructureDark = std({ color: '#2a2d33', metalness: 0.55, roughness: 0.45 });
  const matGraphite = std({ color: '#1d2026', metalness: 0.45, roughness: 0.42 });
  const matSteel = std({ color: '#c4c7cb', metalness: 0.92, roughness: 0.24 });
  const matRubber = std({ color: '#15171a', metalness: 0.05, roughness: 0.82 });
  const matPVC = std({ color: '#e8e5dc', metalness: 0.05, roughness: 0.42 });
  const matGlassOuter = phys({ color: '#d5e9ef', metalness: 0.0, roughness: 0.04, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.25 });
  const matGlassCabin = phys({ color: '#bfe0e8', metalness: 0.0, roughness: 0.04, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 });
  const matGlassDoor = phys({ color: '#d8e8ec', metalness: 0.0, roughness: 0.03, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.3 });
  matGlassOuter.renderOrder = 2; matGlassCabin.renderOrder = 1; matGlassDoor.renderOrder = 3;
  const matSlab = std({ color: '#d6d1c7', metalness: 0.0, roughness: 0.92 }, false);
  const matSlabEdge = std({ color: '#b8b2a6', metalness: 0.0, roughness: 0.95 }, false);
  const matFloor = std({ map: getFloorTexture(floorId), color: '#ffffff', roughness: 0.86, metalness: 0.02 }, true);
  const matCeiling = std({ color: ceilingDef.hex, metalness: ceilingDef.metalness, roughness: ceilingDef.roughness, envMapIntensity: 1.2 });
  const matLed = std({ color: '#fff4dc', emissive: '#ffd89a', emissiveIntensity: led ? 2.4 : 0.0, roughness: 0.4, metalness: 0 });
  matRubber.side = THREE.DoubleSide;

  function addMesh(parent, geo, mat, opts = {}) {
    track(geo);
    const m = new THREE.Mesh(geo, mat);
    if (opts.pos) m.position.set(...opts.pos);
    if (opts.rot) m.rotation.set(...opts.rot);
    if (opts.name) m.name = opts.name;
    m.castShadow = opts.cast !== false;
    m.receiveShadow = opts.receive !== false;
    if (opts.renderOrder) m.renderOrder = opts.renderOrder;
    parent.add(m);
    return m;
  }

  // ------------------------------------------------------------------
  // 1. Conducto exterior
  // ------------------------------------------------------------------
  const shellH = topY - 0.035;
  const shaftGlass = addMesh(elevatorGroup,
    new THREE.CylinderGeometry(Rg, Rg, shellH, 72, 1, true, DOOR_HALF, TAU - DOOR_HALF * 2),
    matGlassOuter, { pos: [0, 0.035 + shellH / 2, 0], cast: false, receive: false, name: 'Vidrio_conducto' });
  shaftGlass.renderOrder = 2;

  // Aros de estructura
  const ringYs = new Set();
  const spacing = 0.66;
  for (let y = 0.045; y < topY - 0.12; y += spacing) ringYs.add(+y.toFixed(3));
  ringYs.add(+(topY - 0.025).toFixed(3));
  levels.forEach(l => { ringYs.add(+(l + 0.015).toFixed(3)); });
  const sortedRings = [...ringYs].sort((a, b) => a - b);
  sortedRings.forEach((y, i) => {
    const isMain = i === 0 || i === sortedRings.length - 1 || levels.some(l => Math.abs(y - l - 0.015) < 0.02);
    addMesh(elevatorGroup, new THREE.TorusGeometry(R + 0.004, isMain ? 0.022 : 0.013, 10, 76), matStructure, { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_estructura' });
  });
  // Zócalo / base
  addMesh(elevatorGroup, new THREE.CylinderGeometry(R + 0.028, R + 0.034, 0.055, 72), matStructureDark, { pos: [0, 0.028, 0], name: 'Zocalo' });
  addMesh(elevatorGroup, new THREE.TorusGeometry(R + 0.018, 0.018, 10, 76), matStructure, { pos: [0, 0.058, 0], rot: [Math.PI / 2, 0, 0] });

  // 3 columnas a 120° (dejando libre el arco de la puerta)
  [Math.PI / 3, Math.PI, Math.PI * 5 / 3].forEach((a, i) => {
    const col = addMesh(elevatorGroup, new RoundedBoxGeometry(0.042, topY - 0.03, 0.036, 2, 0.009), matStructure, {
      pos: [Math.sin(a) * (R - 0.004), (topY - 0.03) / 2 + 0.02, Math.cos(a) * (R - 0.004)],
      rot: [0, a, 0], name: 'Columna_' + (i + 1)
    });
    // pequeños herrajes en cada planta
    levels.forEach(l => {
      if (l + 0.35 < topY) addMesh(elevatorGroup, new RoundedBoxGeometry(0.06, 0.07, 0.05, 2, 0.01), matStructureDark, { pos: [Math.sin(a) * (R - 0.004), l + 0.33, Math.cos(a) * (R - 0.004)], rot: [0, a, 0], name: 'Herraje' });
    });
  });

  // Guías verticales interiores (2 rieles visibles en corte)
  [-0.45, 0.45].forEach((sx, i) => {
    const a = sx < 0 ? Math.PI - 0.6 : Math.PI + 0.6;
    addMesh(elevatorGroup, new THREE.BoxGeometry(0.026, topY - 0.25, 0.026), matSteel, { pos: [Math.sin(a) * (R - 0.055), (topY - 0.25) / 2 + 0.05, Math.cos(a) * (R - 0.055)], name: 'Guia_' + (i + 1) });
  });

  // ------------------------------------------------------------------
  // 2. Forjados
  // ------------------------------------------------------------------
  const slabsGroup = new THREE.Group(); slabsGroup.name = 'Forjados'; elevatorGroup.add(slabsGroup);
  if (showSlabs) {
    // terreno / solera inferior
    const ground = addMesh(slabsGroup, new THREE.BoxGeometry(slabSize + 0.6, 0.1, slabSize + 0.6), matSlab, { pos: [0, -0.06, 0], name: 'Solera' });
    ground.receiveShadow = true;
    for (let i = 1; i < stops; i++) {
      const slab = addMesh(slabsGroup, buildSlabGeometry(slabSize, Rhole + 0.004, slabT), matSlab, { pos: [0, levels[i], 0], name: `Forjado_${i}` });
      slab.material = matSlab; slab.receiveShadow = true;
      // canto / labio del hueco
      addMesh(slabsGroup, new THREE.TorusGeometry(Rhole + 0.008, 0.016, 8, 72), matSlabEdge, { pos: [0, levels[i] - slabT - 0.006, 0], rot: [Math.PI / 2, 0, 0], name: 'Canto_hueco' });
    }
    // forjado superior (ático)
    addMesh(slabsGroup, buildSlabGeometry(slabSize, Rhole + 0.004, slabT), matSlab, { pos: [0, topSlabTop, 0], name: 'Forjado_superior' });
    addMesh(slabsGroup, new THREE.TorusGeometry(Rhole + 0.008, 0.016, 8, 72), matSlabEdge, { pos: [0, topCeilingY - 0.004, 0], rot: [Math.PI / 2, 0, 0], name: 'Canto_hueco_superior' });
  } else {
    // Peana circular cuando no se muestran forjados
    addMesh(slabsGroup, new THREE.CylinderGeometry(R + 0.24, R + 0.28, 0.1, 72), matSlabEdge, { pos: [0, -0.05, 0], name: 'Peana' });
    addMesh(slabsGroup, new THREE.TorusGeometry(R + 0.19, 0.018, 8, 72), matStructureDark, { pos: [0, 0.006, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_peana' });
  }

  // ------------------------------------------------------------------
  // 3. Remate superior: Cabezal o Split
  // ------------------------------------------------------------------
  const anchors = {};
  function anchor(name, parent, pos) {
    const o = new THREE.Object3D(); o.position.set(pos[0], pos[1], pos[2]); parent.add(o); anchors[name] = o; return o;
  }
  anchor('base', elevatorGroup, [R + 0.05, 0.12, 0.18]);
  anchor('top', elevatorGroup, [R + 0.08, topY - 0.1, 0.1]);
  anchor('door', elevatorGroup, [0, doorH * 0.55, R + 0.06]);
  anchor('midShaft', elevatorGroup, [-R - 0.06, (topY + topFloor) / 2, 0.08]);

  const pumpAnchors = {};
  // Fase 3: piezas internas de la bomba de vacío que se separan en el despiece
  const pumpParts = [];
  if (format === 'cabezal') {
    // Tapa superior integrada
    addMesh(elevatorGroup, new THREE.CylinderGeometry(R * 0.965, R * 0.995, 0.12, 64), matGraphite, { pos: [0, topY - 0.06, 0], name: 'Tapa_cabezal' });
    addMesh(elevatorGroup, new THREE.TorusGeometry(R + 0.012, 0.024, 10, 76), matStructure, { pos: [0, topY - 0.015, 0], rot: [Math.PI / 2, 0, 0], name: 'Corona_cabezal' });
    addMesh(elevatorGroup, new THREE.CylinderGeometry(R * 0.52, R * 0.62, 0.045, 40), matGraphite, { pos: [0, topY + 0.012, 0], name: 'Sombrerete' });
    // Rejillas de ventilación del cabezal
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      const m = addMesh(elevatorGroup, new RoundedBoxGeometry(0.06, 0.055, 0.012, 2, 0.004), matStructureDark, { pos: [Math.sin(a) * (R * 0.975), topY - 0.065, Math.cos(a) * (R * 0.975)], rot: [0, a, 0], name: 'Rejilla' });
      m.castShadow = false;
    }
    // Bomba de vacío dentro de la cámara superior
    const pump = new THREE.Group(); pump.name = 'Bomba_vacio'; pump.position.set(0, topY - 0.32, 0); elevatorGroup.add(pump);
    const pumpBody = addMesh(pump, new THREE.CylinderGeometry(Math.min(R * 0.56, 0.27), Math.min(R * 0.56, 0.27), 0.17, 32), matGraphite, { pos: [0, 0.08, 0], name: 'Cuerpo_bomba' });
    const pumpRing = addMesh(pump, new THREE.TorusGeometry(Math.min(R * 0.57, 0.275), 0.022, 8, 40), matStructure, { pos: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_bomba' });
    const nTurbinas = model.turbines < 5 ? 3 : 5;
    const turbinaR = Math.min(R * 0.33, 0.17);
    for (let i = 0; i < nTurbinas; i++) {
      const a = (i / nTurbinas) * TAU;
      const turbina = addMesh(pump, new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16), matSteel, { pos: [Math.sin(a) * turbinaR, -0.025, Math.cos(a) * turbinaR], name: 'Turbina' });
      pumpParts.push({ obj: turbina, base: turbina.position.clone(), lift: -0.07, radial: 0.07, angle: a, r: turbinaR });
    }
    const pumpColector = addMesh(pump, new THREE.CylinderGeometry(0.06, 0.09, 0.09, 20), matSteel, { pos: [0, -0.05, 0], name: 'Colector' });
    pumpParts.push(
      { obj: pumpBody, base: pumpBody.position.clone(), lift: 0.05 },
      { obj: pumpRing, base: pumpRing.position.clone(), lift: 0.11 },
      { obj: pumpColector, base: pumpColector.position.clone(), lift: -0.15 },
    );
    // Anclas hijas de cada pieza: las etiquetas siguen el movimiento del despiece
    anchor('pumpBody', pumpBody, [0, 0.07, 0]);
    anchor('pumpRing', pumpRing, [Math.min(R * 0.57, 0.275), 0, 0]);
    anchor('pumpTurbinas', pumpParts[0].obj, [0, 0.02, 0]);
    anchor('pumpColector', pumpColector, [0, -0.02, 0]);
    anchors.pump = anchor('pump', elevatorGroup, [0, topY - 0.28, 0.0]);
    anchors.pumpTop = anchor('pumpTop', elevatorGroup, [0, topY + 0.06, 0]);
  } else {
    // Remate simple + caja Split remota
    addMesh(elevatorGroup, new THREE.CylinderGeometry(R * 0.955, R * 0.985, 0.075, 64), matGraphite, { pos: [0, topY - 0.035, 0], name: 'Remate_split' });
    addMesh(elevatorGroup, new THREE.TorusGeometry(R + 0.008, 0.02, 10, 76), matStructure, { pos: [0, topY - 0.02, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_remate' });
    const dims = (model.splitBox.match(/[\d.,]+/g) || ['840', '450', '680']).slice(0, 3).map(n => parseFloat(n.replace(',', '.')) / 1000);
    const [W, D, H] = [dims[0], dims[1], dims[2]];
    const boxX = -(R + 0.17 + W / 2);
    const boxBase = topSlabTop;
    const boxGroup = new THREE.Group(); boxGroup.name = 'Caja_split'; boxGroup.position.set(boxX, boxBase, 0); elevatorGroup.add(boxGroup);
    addMesh(boxGroup, new RoundedBoxGeometry(W, H, D, 4, 0.035), matGraphite, { pos: [0, H / 2, 0], name: 'Caja_split_cuerpo' });
    // Panel frontal con rejillas
    addMesh(boxGroup, new RoundedBoxGeometry(W * 0.82, H * 0.62, 0.03, 2, 0.02), std({ color: '#2c313a', metalness: 0.5, roughness: 0.38 }), { pos: [0, H * 0.54, D / 2 + 0.008], name: 'Panel_split' });
    for (let i = 0; i < 5; i++) addMesh(boxGroup, new RoundedBoxGeometry(W * 0.6, 0.016, 0.02, 2, 0.006), matStructureDark, { pos: [0, H * 0.34 + i * H * 0.085, D / 2 + 0.03], cast: false, name: 'Rejilla_split' });
    addMesh(boxGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.016, 24), std({ color: '#1b1e23', metalness: 0.6, roughness: 0.2 }), { pos: [W * 0.31, H * 0.6, D / 2 + 0.035], rot: [Math.PI / 2, 0, 0], name: 'Piloto_split' });
    // Patas
    [[-W * 0.36, -D * 0.32], [W * 0.36, -D * 0.32], [-W * 0.36, D * 0.32], [W * 0.36, D * 0.32]].forEach(([px, pz]) => addMesh(boxGroup, new THREE.BoxGeometry(0.05, 0.04, 0.05), matStructureDark, { pos: [px, 0.02, pz], name: 'Pata_split' }));
    // Conductos de PVC de 110 mm
    const pipeMat = track(clip(new THREE.MeshStandardMaterial({ color: '#eae7df', metalness: 0.05, roughness: 0.4, emissive: '#000000', emissiveIntensity: 0 })));
    const nPipes = model.splitPipes;
    const pipeZs = nPipes === 1 ? [0] : [-0.085, 0.085];
    const pipeAnchors = [];
    const pipeCurves = [];
    pipeZs.forEach((zo, idx) => {
      const boxIn = boxX + W / 2 + 0.015;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, topY - 0.035, zo),
        new THREE.Vector3(0.1, topCeilingY - 0.015, zo),
        new THREE.Vector3(0.085, topSlabTop + 0.14, zo),
        new THREE.Vector3((boxIn + 0.16 + 0.1) / 2, topSlabTop + 0.15, zo),
        new THREE.Vector3(boxIn + 0.05, topSlabTop + H * 0.55, zo * 0.85),
        new THREE.Vector3(boxIn - 0.015, topSlabTop + H * 0.55, zo * 0.75)
      ], false, 'catmullrom', 0.25);
      const tube = addMesh(elevatorGroup, new THREE.TubeGeometry(curve, 44, 0.055, 12, false), pipeMat, { name: 'Tubo_PVC_' + (idx + 1) });
      pipeAnchors.push(tube);
      pipeCurves.push(curve);
      // bridas
      addMesh(elevatorGroup, new THREE.TorusGeometry(0.062, 0.012, 8, 20), matSteel, { pos: [0.1, topY - 0.035, zo], rot: [Math.PI / 2, 0, 0], name: 'Brida' });
      addMesh(elevatorGroup, new THREE.TorusGeometry(0.064, 0.013, 8, 20), matSteel, { pos: [boxIn + 0.015, topSlabTop + H * 0.55, zo * 0.8], rot: [0, 0, Math.PI / 2], name: 'Brida_split' });
    });
    // pequeñas tomas en el falso techo
    addMesh(elevatorGroup, new THREE.CylinderGeometry(0.16, 0.19, 0.06, 32), matGraphite, { pos: [0.1, topY - 0.01, 0], name: 'Colector_split' });
    anchors.splitBox = anchor('splitBox', boxGroup, [0, H + 0.03, 0]);
    anchors.pipe = anchor('pipe', elevatorGroup, [(0.1 + boxX + W / 2) / 2, topSlabTop + 0.22, 0]);
    anchors.pipeMid = anchor('pipeMid', elevatorGroup, [0.1, topSlabTop + 0.15, 0]);
    const _boxX = boxX, _W = W, _D = D, _H = H, _boxBase = boxBase;
    pumpAnchors.split = { boxX: _boxX, W: _W, D: _D, H: _H, boxBase: _boxBase, pipeMat, pipeAnchors, curves: pipeCurves };
  }

  // ------------------------------------------------------------------
  // 4. Puertas de planta (una por parada)
  // ------------------------------------------------------------------
  const doorGeo = makeDoorGeometry(Rg - 0.003, doorH);
  const floorDoors = [];
  for (let i = 0; i < stops; i++) {
    const a = DOOR_HALF;
    const hx = Math.sin(a) * (Rg - 0.003), hz = Math.cos(a) * (Rg - 0.003);
    const grp = new THREE.Group(); grp.name = 'Puerta_planta_' + (i + 1);
    grp.position.set(hx, levels[i] + 0.03 + doorH / 2, hz);
    const leaf = new THREE.Mesh(doorGeo, matGlassDoor); leaf.renderOrder = 3; leaf.castShadow = false; grp.add(leaf);
    const handle = addMesh(grp, new RoundedBoxGeometry(0.026, 0.52, 0.03, 2, 0.012), matSteel, { pos: [-1.12 * Rg, -0.06, 0.055], rot: [0, -0.25, 0], name: 'Manilla' });
    // tirador interior
    addMesh(grp, new RoundedBoxGeometry(0.022, 0.36, 0.026, 2, 0.01), matSteel, { pos: [-1.12 * Rg, 0.02, -0.045], rot: [0, -0.25, 0], name: 'Tirador' });
    // bisagras
    addMesh(grp, new THREE.CylinderGeometry(0.016, 0.016, 0.14, 12), matStructure, { pos: [0, 0.72, 0], name: 'Bisagra' });
    addMesh(grp, new THREE.CylinderGeometry(0.016, 0.016, 0.14, 12), matStructure, { pos: [0, -0.72, 0], name: 'Bisagra' });
    elevatorGroup.add(grp);
    floorDoors.push(grp);
  }

  // ------------------------------------------------------------------
  // 5. Cabina
  // ------------------------------------------------------------------
  const cabin = new THREE.Group(); cabin.name = 'Cabina'; cabin.position.set(0, 0, 0); elevatorGroup.add(cabin);
  addMesh(cabin, new THREE.CylinderGeometry(Rc + 0.006, Rc + 0.012, 0.055, 64), matStructureDark, { pos: [0, 0.036, 0], name: 'Bastidor_cabina' });
  const floorMesh = addMesh(cabin, new THREE.CircleGeometry(Rinner + 0.012, 64), matFloor, { pos: [0, 0.068, 0], rot: [-Math.PI / 2, 0, 0], name: 'Suelo_cabina' });
  floorMesh.material.side = THREE.DoubleSide;
  addMesh(cabin, new THREE.TorusGeometry(Rinner + 0.013, 0.013, 8, 72), matStructure, { pos: [0, 0.07, 0], rot: [Math.PI / 2, 0, 0], name: 'Perfil_suelo' });
  // vidrio panorámico de cabina (270°)
  const cabGlassH = intH - 0.11;
  const cabGlass = addMesh(cabin, new THREE.CylinderGeometry(Rc, Rc, cabGlassH, 72, 1, true, DOOR_HALF, TAU - DOOR_HALF * 2), matGlassCabin, { pos: [0, 0.07 + cabGlassH / 2, 0], cast: false, receive: false, name: 'Vidrio_cabina' });
  cabGlass.renderOrder = 1;
  // aros de cabina
  [0.09, 0.76, 1.40, intH - 0.02].forEach(y => addMesh(cabin, new THREE.TorusGeometry(Rc + 0.008, 0.014, 8, 72), matStructure, { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_cabina' }));
  // jambas de puerta de cabina
  [-DOOR_HALF, DOOR_HALF].forEach(a => addMesh(cabin, new RoundedBoxGeometry(0.032, cabGlassH + 0.03, 0.032, 2, 0.008), matStructure, { pos: [Math.sin(a) * (Rc + 0.002), 0.07 + cabGlassH / 2, Math.cos(a) * (Rc + 0.002)], rot: [0, a, 0], name: 'Jamba_cabina' }));
  // techo de cabina
  addMesh(cabin, new THREE.CircleGeometry(Rinner + 0.018, 64), matCeiling, { pos: [0, intH, 0], rot: [Math.PI / 2, 0, 0], name: 'Techo_cabina' }).material.side = THREE.DoubleSide;
  addMesh(cabin, new THREE.TorusGeometry(Rc + 0.004, 0.02, 10, 72), matStructure, { pos: [0, intH, 0], rot: [Math.PI / 2, 0, 0], name: 'Aro_techo' });
  // techo técnico + junta de sellado
  addMesh(cabin, new THREE.CylinderGeometry(Rc + 0.025, Rc + 0.018, 0.045, 64), matGraphite, { pos: [0, intH + 0.04, 0], name: 'Tapa_tecnica' });
  addMesh(cabin, new THREE.TorusGeometry(R - 0.013, 0.025, 12, 80), matRubber, { pos: [0, intH + 0.058, 0], rot: [Math.PI / 2, 0, 0], name: 'Junta_sellado_superior' });
  addMesh(cabin, new THREE.TorusGeometry(Rc + 0.03, 0.016, 10, 72), matRubber, { pos: [0, 0.118, 0], rot: [Math.PI / 2, 0, 0], name: 'Junta_sellado_inferior' });
  // luz LED
  addMesh(cabin, new THREE.TorusGeometry(Rinner * 0.7, 0.014, 8, 64), matLed, { pos: [0, intH - 0.016, 0], rot: [Math.PI / 2, 0, 0], cast: false, receive: false, name: 'Aro_LED' });
  const ledLight = new THREE.PointLight('#ffe2b4', led ? 2.4 : 0, 4.5, 2);
  ledLight.position.set(0, intH - 0.25, 0); cabin.add(ledLight);
  // difusor central
  addMesh(cabin, new THREE.CircleGeometry(Rinner * 0.2, 32), matCeiling, { pos: [0, intH - 0.004, 0], rot: [Math.PI / 2, 0, 0], cast: false, name: 'Difusor' });

  // Puerta de cabina
  const cabinDoor = new THREE.Group(); cabinDoor.name = 'Puerta_cabina';
  const cHx = Math.sin(DOOR_HALF) * (Rc - 0.002), cHz = Math.cos(DOOR_HALF) * (Rc - 0.002);
  cabinDoor.position.set(cHx, 0.1 + (doorH - 0.05) / 2, cHz);
  const cDoorGeo = track(makeDoorGeometry(Rc - 0.002, doorH - 0.05));
  const cLeaf = new THREE.Mesh(cDoorGeo, matGlassDoor); cLeaf.renderOrder = 3; cabinDoor.add(cLeaf);
  addMesh(cabinDoor, new RoundedBoxGeometry(0.024, 0.48, 0.028, 2, 0.01), matSteel, { pos: [-1.12 * Rc, -0.05, 0.05], rot: [0, -0.25, 0], name: 'Manilla_cabina' });
  cabin.add(cabinDoor);

  // Panel de control interior
  const panel = new THREE.Group(); panel.name = 'Panel_control';
  const pAng = 0.86;
  panel.position.set(Math.sin(pAng) * (Rinner - 0.025), 1.15, Math.cos(pAng) * (Rinner - 0.025));
  panel.lookAt(0, 1.15, 0);
  cabin.add(panel);
  addMesh(panel, new RoundedBoxGeometry(0.13, 0.46, 0.028, 3, 0.012), matGraphite, { pos: [0, 0, 0], name: 'Panel_cuerpo' });
  addMesh(panel, new RoundedBoxGeometry(0.105, 0.41, 0.012, 2, 0.01), track(clip(new THREE.MeshStandardMaterial({ color: '#30353d', metalness: 0.65, roughness: 0.28 }))), { pos: [0, 0, 0.018], name: 'Panel_placa' });
  const buttons = [];
  for (let i = 0; i < stops; i++) {
    const b = addMesh(panel, new THREE.CylinderGeometry(0.016, 0.016, 0.012, 20), track(clip(new THREE.MeshStandardMaterial({ color: '#d9dde2', emissive: '#000000', roughness: 0.35, metalness: 0.3 }))), { pos: [0, 0.12 - i * 0.068, 0.03], rot: [Math.PI / 2, 0, 0], name: 'Boton_' + (i + 1), cast: false });
    buttons.push(b);
  }
  addMesh(panel, new THREE.CylinderGeometry(0.02, 0.02, 0.014, 20), track(clip(new THREE.MeshStandardMaterial({ color: '#c92a2a', emissive: '#5a0d0d', emissiveIntensity: 0.5, roughness: 0.4 }))), { pos: [0, -0.165, 0.031], rot: [Math.PI / 2, 0, 0], name: 'Boton_alarma', cast: false });
  // Teléfono / intercomunicador
  addMesh(panel, new RoundedBoxGeometry(0.05, 0.09, 0.032, 2, 0.012), matSteel, { pos: [0.105, 0.05, 0.0], name: 'Telefono' });

  // Asiento plegable (PVE37)
  if (model.id === 'pve37') {
    const seat = new THREE.Group(); seat.name = 'Asiento_plegable'; cabin.add(seat);
    addMesh(seat, new RoundedBoxGeometry(0.34, 0.035, 0.2, 3, 0.014), std({ color: '#6b4c33', metalness: 0.1, roughness: 0.62 }), { pos: [0, 0.53, -(Rinner - 0.12)], name: 'Asiento' });
    addMesh(seat, new THREE.BoxGeometry(0.04, 0.3, 0.03), matSteel, { pos: [-0.12, 0.37, -(Rinner - 0.03)], rot: [-0.3, 0, 0], name: 'Soporte_asiento' });
    addMesh(seat, new THREE.BoxGeometry(0.04, 0.3, 0.03), matSteel, { pos: [0.12, 0.37, -(Rinner - 0.03)], rot: [-0.3, 0, 0], name: 'Soporte_asiento' });
  }

  // Anclajes dinámicos
  anchor('cabinCenter', cabin, [0, 1.05, 0]);
  anchor('cabinTop', cabin, [0, intH + 0.08, 0]);
  anchor('cabinSeal', cabin, [R - 0.012, intH + 0.07, 0.0]);
  anchor('cabinFloor', cabin, [0, 0.08, 0]);
  anchor('cabinBack', cabin, [0, 1.2, -Rinner + 0.02]);
  anchor('cabinCeiling', cabin, [0, intH - 0.03, 0.18]);
  anchor('cabinLamp', cabin, [Rinner * 0.55, intH - 0.05, 0.1]);
  anchor('pressureTop', elevatorGroup, [0, (topFloor + topY) / 2 + 0.1, 0]);

  // ------------------------------------------------------------------
  // 6. Gancho de anclaje (para instalación)
  // ------------------------------------------------------------------
  const anchorGroup = new THREE.Group(); anchorGroup.name = 'Punto_anclaje'; anchorGroup.visible = false; elevatorGroup.add(anchorGroup);
  const hookPos = [Math.min(0.55, R * 0.7), topCeilingY - 0.09, -0.3];
  addMesh(anchorGroup, new THREE.TorusGeometry(0.055, 0.014, 10, 24), std({ color: '#d99a2b', metalness: 0.8, roughness: 0.28 }), { pos: hookPos, rot: [Math.PI / 2, 0, 0.4], name: 'Gancho' });
  addMesh(anchorGroup, new THREE.CylinderGeometry(0.035, 0.05, 0.035, 16), matSteel, { pos: [hookPos[0], topCeilingY - 0.02, hookPos[2]], name: 'Anclaje_techo' });
  anchors.hook = anchor('hook', elevatorGroup, [hookPos[0] + 0.06, hookPos[1] + 0.02, hookPos[2]]);

  // ------------------------------------------------------------------
  // 7. Grupo de planta (Vista A-A)
  // ------------------------------------------------------------------
  let planGroup = null;
  if (withPlan) {
    planGroup = new THREE.Group(); planGroup.name = 'Vista_planta'; planGroup.visible = false; root.add(planGroup);
    const plateSize = Math.max(2.8, Math.max(Rhole * 2 + model.wallClear / 1000 + 0.14, 1.25) * 2 + 1.5);
    addMesh(planGroup, buildSlabGeometry(plateSize, Rhole, 0.035), matSlab, { pos: [0, 0.035, 0], name: 'Placa_forjado_planta' });
    addMesh(planGroup, new THREE.TorusGeometry(Rhole, 0.018, 10, 80), std({ color: '#3c8c6f', metalness: 0.3, roughness: 0.4 }, false), { pos: [0, 0.068, 0], rot: [Math.PI / 2, 0, 0], name: 'Perforacion' });
    // Huella del cilindro
    addMesh(planGroup, new THREE.CircleGeometry(R, 64), std({ color: colorDef.hex, metalness: colorDef.metalness, roughness: Math.max(0.4, colorDef.roughness) }, false), { pos: [0, 0.047, 0], rot: [-Math.PI / 2, 0, 0], name: 'Huella_cilindro' });
    addMesh(planGroup, new THREE.TorusGeometry(R, 0.02, 10, 72), std({ color: '#30343b', metalness: 0.5, roughness: 0.45 }, false), { pos: [0, 0.075, 0], rot: [Math.PI / 2, 0, 0], name: 'Borde_cilindro' });
    // Columnas en planta
    [Math.PI / 3, Math.PI, Math.PI * 5 / 3].forEach(a => addMesh(planGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.12, 16), std({ color: colorDef.hex, metalness: colorDef.metalness, roughness: 0.4 }, false), { pos: [Math.sin(a) * (R - 0.03), 0.085, Math.cos(a) * (R - 0.03)], name: 'Columna_planta' }));
    // Muros en L: cara interior a wallClear del borde del hueco
    const wallT = 0.14, wallH = 0.42, wallLen = plateSize - 0.25;
    const wallInner = Rhole + model.wallClear / 1000;
    const matWall = std({ color: '#c9c3b7', metalness: 0.0, roughness: 0.9 }, false);
    const matWallTop = std({ color: '#ded9cf', metalness: 0.0, roughness: 0.92 }, false);
    const backWall = addMesh(planGroup, new THREE.BoxGeometry(wallLen, wallH, wallT), matWall, { pos: [wallT / 2, 0.06 + wallH / 2, -(wallInner + wallT / 2)], name: 'Muro_fondo' });
    const leftWall = addMesh(planGroup, new THREE.BoxGeometry(wallT, wallH, wallLen), matWall, { pos: [-(wallInner + wallT / 2), 0.06 + wallH / 2, wallT / 2], name: 'Muro_izquierdo' });
    // zócalo visual superior
    addMesh(planGroup, new THREE.BoxGeometry(wallLen, 0.012, wallT), matWallTop, { pos: [wallT / 2, 0.06 + wallH + 0.006, -(wallInner + wallT / 2)], cast: false, name: 'Muro_fondo_remate' });
    addMesh(planGroup, new THREE.BoxGeometry(wallT, 0.012, wallLen), matWallTop, { pos: [-(wallInner + wallT / 2), 0.06 + wallH + 0.006, wallT / 2], cast: false, name: 'Muro_izquierdo_remate' });
    // Barrido de puerta de 90°
    const hx = Math.sin(DOOR_HALF) * Rg, hz = Math.cos(DOOR_HALF) * Rg;
    const leafLen = 2 * Rg * Math.sin(DOOR_HALF);
    const openAngle = 86 * Math.PI / 180;
    const { geo: swGeo, arcPts } = buildSwingSector({ x: hx, z: hz }, leafLen, Rg, openAngle);
    track(swGeo);
    const swMat = track(new THREE.MeshBasicMaterial({ color: '#3c8c6f', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    const sweep = new THREE.Mesh(swGeo, swMat); sweep.position.y = 0.085; sweep.renderOrder = 4; planGroup.add(sweep);
    const dashedMat = (color, opacity = 1) => track(new THREE.LineDashedMaterial({ color, dashSize: 0.045, gapSize: 0.03, transparent: opacity < 1, opacity }));
    const arcGeo = track(new THREE.BufferGeometry().setFromPoints(arcPts.map(p => new THREE.Vector3(p.x, 0.09, p.z))));
    const arcLine = new THREE.Line(arcGeo, dashedMat('#2f8f6c')); arcLine.computeLineDistances(); planGroup.add(arcLine);
    // hoja abierta (recta) y hoja cerrada
    const openEnd = arcPts[arcPts.length - 1];
    const openLineGeo = track(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(hx, 0.1, hz), new THREE.Vector3(openEnd.x, 0.1, openEnd.z)]));
    const openDoorLine = new THREE.Line(openLineGeo, track(new THREE.LineBasicMaterial({ color: '#1c6f53' }))); planGroup.add(openDoorLine);
    const closedEnd = new THREE.Vector3(hx - leafLen, 0.1, hz);
    const closedLine = new THREE.Line(track(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(hx, 0.1, hz), closedEnd])), dashedMat('#4a4f57'));
    closedLine.computeLineDistances(); planGroup.add(closedLine);
    // bisagra
    addMesh(planGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.16, 20), std({ color: '#15171c', metalness: 0.5, roughness: 0.4 }, false), { pos: [hx, 0.12, hz], name: 'Bisagra_planta' });
    // Línea de cota separación a muro (naranja)
    const dimZ = 0.36, yDim = 0.105;
    const wallFaceX = -(Rhole + model.wallClear / 1000);
    const dimPts = [
      new THREE.Vector3(-Rhole, yDim, dimZ), new THREE.Vector3(wallFaceX, yDim, dimZ),
      new THREE.Vector3(-Rhole, yDim, dimZ - 0.07), new THREE.Vector3(-Rhole, yDim, dimZ + 0.07),
      new THREE.Vector3(wallFaceX, yDim, dimZ - 0.07), new THREE.Vector3(wallFaceX, yDim, dimZ + 0.07)
    ];
    const dimGeo = track(new THREE.BufferGeometry().setFromPoints(dimPts));
    const dimLines = new THREE.LineSegments(dimGeo, track(new THREE.LineBasicMaterial({ color: '#e07a2f' })));
    planGroup.add(dimLines);
    anchor('wallDim', planGroup, [(wallFaceX - Rhole) / 2, 0.15, dimZ]);
    anchor('planDoor', planGroup, [openEnd.x * 0.75, 0.2, openEnd.z * 0.75]);
    anchor('planHole', planGroup, [-Rhole - 0.01, 0.15, -0.32]);
    anchor('planCenter', planGroup, [0, 0.2, 0]);
    anchor('planWallCorner', planGroup, [wallFaceX, 0.35, -(wallFaceX)]);
    anchor('planHoleFront', planGroup, [0.02, 0.15, Rhole + 0.02]);
    anchors.planGroup = planGroup;
  }

  // ------------------------------------------------------------------
  // Despiece (vista explosionada)
  // ------------------------------------------------------------------
  const exp = { radial: [], rings: [], lift: [], glass: null, topSlab: null, slabs: [], pumpParts };
  const direct = elevatorGroup.children;
  direct.forEach(ch => {
    const n = ch.name || '';
    if (n === 'Vidrio_conducto') exp.glass = ch;
    if (n === 'Aro_estructura' || n === 'Corona_cabezal' || n === 'Aro_remate') exp.rings.push(ch);
    if (n.startsWith('Columna_')) {
      const a = ch.rotation.y, r = Math.hypot(ch.position.x, ch.position.z);
      exp.radial.push({ obj: ch, angle: a, r, amount: 0.24, baseY: ch.position.y });
    }
    if (n.startsWith('Puerta_planta_')) {
      const r = Math.hypot(ch.position.x, ch.position.z), a = Math.atan2(ch.position.x, ch.position.z);
      exp.radial.push({ obj: ch, angle: a, r, amount: 0.26, baseY: ch.position.y });
    }
    if (['Tapa_cabezal', 'Sombrerete', 'Colector_split', 'Bomba_vacio', 'Caja_split', 'Tubo_PVC_1', 'Tubo_PVC_2', 'Rejilla', 'Brida', 'Brida_split'].includes(n)) {
      // La tapa y el sombrerete suben más para dejar ver la bomba despiezada debajo
      const amount = (n === 'Tapa_cabezal' || n === 'Sombrerete') ? 0.8
        : n === 'Bomba_vacio' ? 0.6
        : (n === 'Tubo_PVC_1' || n === 'Tubo_PVC_2' || n === 'Caja_split') ? 0.3 : 0.46;
      exp.lift.push({ obj: ch, baseY: ch.position.y, amount });
    }
  });
  slabsGroup.children.forEach(ch => {
    if (ch.name === 'Forjado_superior') exp.topSlab = { obj: ch, baseY: ch.position.y };
    else if (ch.name && ch.name.startsWith('Forjado_')) exp.slabs.push({ obj: ch, baseY: ch.position.y, idx: parseInt(ch.name.split('_')[1], 10) || 1 });
  });

  // ------------------------------------------------------------------
  // Estado y API del rig
  // ------------------------------------------------------------------
  const state = { cabinY: 0, doorOpen: false, activeFloor: 0, explode: 0 };
  const rig = {
    root, elevatorGroup, planGroup, slabsGroup, cabin, anchors, levels, stops, format, compact, model,
    R, Rhole, Rg, Rc, Rinner, topY, topCeilingY, topSlabTop, slabT, floorStep, intH, doorH, doorTop, headroom, slabSize,
    clipPlane, materials: { matStructure, matGlassOuter, matGlassCabin, matGlassDoor, matFloor, matCeiling, matLed, matPVC }, buttons,
    planSize: withPlan ? Math.max(2.8, Math.max(Rhole * 2 + model.wallClear / 1000 + 0.14, 1.25) * 2 + 1.5) : 3.8,
    floorDoors, cabinDoor, ledLight, splitInfo: pumpAnchors.split || null,
    setCabinY(y) {
      state.cabinY = y;
      cabin.position.y = y;
      const nearIdx = levels.findIndex(l => Math.abs(y - l) < 0.03);
      state.nearIdx = nearIdx;
    },
    setDoorOpen(open) { state.doorOpen = !!open; },
    setActiveFloor(idx) {
      state.activeFloor = idx;
      buttons.forEach((b, i) => {
        const on = i === idx;
        b.material.color.set(on ? '#f3c15a' : '#d9dde2');
        b.material.emissive.set(on ? '#d99a2b' : '#000000');
        b.material.emissiveIntensity = on ? 1.3 : 0;
      });
    },
    setCutaway(on) { clipPlane.constant = on ? 0.065 : 1e6; },
    applyExplode(e) {
      state.explode = e;
      if (exp.glass) { const s = 1 + 0.24 * e; exp.glass.scale.set(s, 1, s); }
      exp.rings.forEach(r => { const s = 1 + 0.25 * e; r.scale.set(s, s, 1); });
      exp.radial.forEach(it => {
        const r = it.r + it.amount * e;
        it.obj.position.x = Math.sin(it.angle) * r;
        it.obj.position.z = Math.cos(it.angle) * r;
      });
      exp.lift.forEach(it => { it.obj.position.y = it.baseY + it.amount * e; });
      exp.pumpParts.forEach(it => {
        it.obj.position.y = it.base.y + it.lift * e;
        if (it.radial) {
          const r = it.r + it.radial * e;
          it.obj.position.x = Math.sin(it.angle) * r;
          it.obj.position.z = Math.cos(it.angle) * r;
        }
      });
      if (exp.topSlab) exp.topSlab.obj.position.y = exp.topSlab.baseY + 0.5 * e;
      exp.slabs.forEach(it => { it.obj.position.y = it.baseY + it.idx * 0.045 * e; });
    },
    setPlanMode(on) {
      if (!planGroup) return;
      planGroup.visible = !!on;
      elevatorGroup.visible = !on;
    },
    setSlabsVisible(v) { slabsGroup.visible = !!v; },
    setAnchorVisible(v) { anchorGroup.visible = !!v; },
    setLed(on) { ledLight.intensity = on ? 2.4 : 0; matLed.emissiveIntensity = on ? 2.4 : 0.02; },
    setPipeGlow(v, color = '#54c7ff') {
      if (!rig.splitInfo) return;
      const m = rig.splitInfo.pipeMat;
      m.emissive.set(color); m.emissiveIntensity = v; m.color.set(v > 0.2 ? '#bfe8ff' : '#eae7df');
    },
    update(dt) {
      const near = levels.findIndex(l => Math.abs(cabin.position.y - l) < 0.035);
      const k = 1 - Math.exp(-8 * Math.min(dt, 0.05));
      floorDoors.forEach((d, i) => {
        const target = (state.doorOpen && i === near && i === state.activeFloor) ? 1.38 : 0;
        d.rotation.y += (target - d.rotation.y) * k;
      });
      const cTarget = (state.doorOpen && near >= 0 && near === state.activeFloor) ? 1.38 : 0;
      cabinDoor.rotation.y += (cTarget - cabinDoor.rotation.y) * k;
    },
    dispose() {
      disposables.forEach(o => { try { o.dispose && o.dispose(); } catch (e) { /* noop */ } });
    }
  };
  rig.setCabinY(levels[0]);
  rig.setActiveFloor(0);
  return rig;
}

export function makeClipPlane() { return new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e6); }
