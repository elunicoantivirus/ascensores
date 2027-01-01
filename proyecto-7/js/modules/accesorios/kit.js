// Kit de geometría procedural para los modelos del catálogo W+W.
// Cada modelo crea sus propios materiales (se liberan al desmontarlo).
import { THREE, TAU } from '../../engine.js';

export { THREE, TAU };

/** Material estándar nuevo (se libera con disposeObject). */
export const M = (color, roughness = 0.5, metalness = 0.5, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const COLORS = {
  steel: 0xaeb9c6,
  steelDark: 0x66727f,
  dark: 0x232d39,
  graphite: 0x38424e,
  aluminum: 0xc3ccd6,
  yellow: 0xe8a900,
  amber: 0xf5b301,
  red: 0xd63a35,
  green: 0x2f9e64,
  black: 0x14181e,
  rubber: 0x1b1f25,
  wall: 0x2b3643,
  concrete: 0x3a424c,
  warm: 0xfff0c8,
  copper: 0xb87333,
};

/** Coloca un objeto (posición / rotación / escala). */
export function place(obj, { pos, rot, scale } = {}) {
  if (pos) obj.position.set(pos[0], pos[1], pos[2]);
  if (rot) obj.rotation.set(rot[0], rot[1], rot[2]);
  if (scale != null) {
    if (typeof scale === 'number') obj.scale.setScalar(scale);
    else obj.scale.set(scale[0], scale[1], scale[2]);
  }
  return obj;
}

export function mesh(geo, material, opts = {}) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  place(m, opts);
  return m;
}

export const box = (w, h, d, material, opts) => mesh(new THREE.BoxGeometry(w, h, d), material, opts);
export const cyl = (rTop, rBot, h, material, opts, seg = 32) =>
  mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material, opts);
export const sphere = (r, material, opts, seg = 24) =>
  mesh(new THREE.SphereGeometry(r, seg, Math.max(12, Math.round(seg * 0.75))), material, opts);
export const torus = (r, tubeR, material, opts, radial = 12, tubular = 56) =>
  mesh(new THREE.TorusGeometry(r, tubeR, radial, tubular), material, opts);
export const circle = (r, material, opts, seg = 40) =>
  mesh(new THREE.CircleGeometry(r, seg), material, opts);

export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Prisma con esquinas redondeadas en el plano XY, centrado en Z. */
export function roundedBox(w, h, d, r, material, opts = {}) {
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(w, h, r), {
    depth: d,
    bevelEnabled: opts.bevel !== false,
    bevelThickness: Math.min(0.025, d * 0.12),
    bevelSize: Math.min(0.025, r * 0.4),
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -d / 2);
  geo.computeVertexNormals();
  return mesh(geo, material, opts);
}

/** Tubo a lo largo de una polilínea (Catmull-Rom). */
export function tube(points, radius, material, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  curve.curveType = opts.curveType || 'centripetal';
  curve.tension = 0.35;
  const geo = new THREE.TubeGeometry(curve, opts.segments || 48, radius, opts.radial || 12, !!opts.closed);
  return mesh(geo, material, opts);
}

/** Tornillo / perno con cabeza hexagonal o cilíndrica. */
export function bolt(r, h, material, opts = {}) {
  const g = new THREE.Group();
  const head = mesh(new THREE.CylinderGeometry(r, r, h, opts.hex ? 6 : 20), material, { pos: [0, h / 2, 0] });
  g.add(head);
  place(g, opts);
  return g;
}

/** Sector de corona circular extruido (guardas, arandelas grandes, bridas). */
export function ringSector(rOut, rIn, a0, a1, depth, material, opts = {}) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, a0, a1, false);
  s.absarc(0, 0, rIn, a1, a0, true);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: opts.bevel !== false,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return mesh(geo, material, opts);
}

/** Etiqueta de texto dibujada en canvas (para placas y letreros). */
export function textPlate(text, { w = 512, h = 128, bg = '#111820', fg = '#e8eef5', border = '#f5b301', font = 700, size = 54, pad = 14 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, w, h);
  x.strokeStyle = border;
  x.lineWidth = 8;
  x.strokeRect(4, 4, w - 8, h - 8);
  x.fillStyle = fg;
  x.font = `${font} ${size}px "Segoe UI", system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2 + size * 0.04, w - pad * 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Placa plana con texto (frente hacia +Z). */
export function labelPlate(text, width, height, opts = {}) {
  const tex = textPlate(text, opts);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.55,
    metalness: 0.15,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: opts.emissive ?? 0.35,
  });
  return mesh(new THREE.PlaneGeometry(width, height), mat, { cast: false, receive: false, ...opts });
}
