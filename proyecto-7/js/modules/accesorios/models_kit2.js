// Helpers compartidos por los modelos W+W ampliados (partes D, E y F):
// texturas de chapa perforada, materiales emisivos y placas de señalización.
// Todo se crea con materiales y geometrías propios para liberarlos al cambiar de pieza.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate, circle, ringSector } from './kit.js';

export { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate, circle, ringSector };

/** Material emisivo sencillo (LED, piloto, pantalla). */
export const glow = (color, intensity = 1.4, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: 0x101418, emissive: color, emissiveIntensity: intensity, roughness: 0.4, metalness: 0.1, ...extra });

/** Onda 0..1 para animar brillos y pulsos. */
export const pulse = (t, speed = 2, phase = 0) => 0.5 + 0.5 * Math.sin(t * speed + phase);

/** Textura de chapa perforada: agujeros cuadrados sobre fondo metálico. */
export function perfTexture({ bg = '#aeb9c5', hole = '#0b1118', cols = 8, rows = 8, r = 0.3 } = {}) {
  bg = bg || '#aeb9c5';
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  x.fillRect(0, 0, 128, 128);
  const cw = 128 / cols;
  const ch = 128 / rows;
  x.fillStyle = hole;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const cx = (i + 0.5) * cw;
      const cy = (j + 0.5) * ch;
      const rw = cw * r;
      const rh = ch * r;
      x.beginPath();
      if (x.roundRect) x.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, Math.min(rw, rh) * 0.28);
      else x.rect(cx - rw, cy - rh, rw * 2, rh * 2);
      x.fill();
    }
  }
  x.strokeStyle = 'rgba(255,255,255,0.12)';
  x.lineWidth = 2;
  x.strokeRect(1, 1, 126, 126);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Material con textura de perforación repetida (rejilla de agujeros). */
export function perfMaterial(color, { cols = 8, rows = 8, hole = '#0b1118', bg = null, repeat = [1, 1], roughness = 0.42, metalness = 0.72, side = THREE.FrontSide } = {}) {
  const map = perfTexture({ cols, rows, hole, bg });
  map.repeat.set(repeat[0], repeat[1]);
  return new THREE.MeshStandardMaterial({ color, map, roughness, metalness, side });
}

/** Cartel amarillo de aviso con pictograma sencillo y texto (canvas). */
export function signPlate({ w = 1.4, h = 0.9, lines = [], pictogram = 'triangle', bg = '#f4c400', fg = '#12161c' } = {}) {
  const c = document.createElement('canvas');
  const pxPerUnit = 220;
  c.width = Math.max(128, Math.round(w * pxPerUnit));
  c.height = Math.max(64, Math.round(h * pxPerUnit));
  const x = c.getContext('2d');
  const W = c.width;
  const H = c.height;
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = fg;
  x.lineWidth = Math.max(6, H * 0.035);
  x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, W - x.lineWidth, H - x.lineWidth);

  const hasText = lines.length > 0;
  const pW = hasText ? H : W;
  const cx = pW / 2;
  const cy = H * 0.44;
  const r = H * 0.24;

  x.fillStyle = fg;
  x.strokeStyle = fg;
  if (pictogram === 'triangle') {
    x.lineWidth = Math.max(5, H * 0.045);
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(cx, cy - r * 1.1);
    x.lineTo(cx + r * 1.1, cy + r * 0.85);
    x.lineTo(cx - r * 1.1, cy + r * 0.85);
    x.closePath();
    x.stroke();
    x.font = `900 ${Math.round(r * 1.25)}px "Segoe UI", system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('!', cx, cy + r * 0.24);
  } else if (pictogram === 'hand') {
    // mano estilizada junto a una polea
    x.lineWidth = Math.max(5, H * 0.04);
    x.beginPath();
    x.arc(cx + r * 0.3, cy - r * 0.2, r * 0.78, 0, TAU);
    x.stroke();
    x.fillRect(cx - r * 1.15, cy + r * 0.3, r * 1.25, r * 0.32);
    for (let i = 0; i < 4; i++) x.fillRect(cx - r * 1.15 + i * r * 0.3, cy - r * 0.18, r * 0.2, r * 0.55);
  } else if (pictogram === 'fall') {
    x.lineWidth = Math.max(5, H * 0.04);
    x.beginPath();
    x.moveTo(cx - r * 1.05, cy - r * 0.25);
    x.lineTo(cx + r * 1.05, cy - r * 0.25);
    x.stroke();
    x.beginPath();
    x.arc(cx, cy + r * 0.22, r * 0.26, 0, TAU);
    x.fill();
    x.fillRect(cx - r * 0.12, cy + r * 0.46, r * 0.24, r * 0.65);
  } else if (pictogram === 'lock') {
    x.lineWidth = Math.max(6, H * 0.045);
    x.beginPath();
    x.arc(cx, cy - r * 0.25, r * 0.55, Math.PI, TAU);
    x.stroke();
    x.fillRect(cx - r * 0.85, cy - r * 0.25, r * 1.7, r * 1.25);
  } else if (pictogram === 'arrow') {
    x.lineWidth = Math.max(7, H * 0.06);
    x.beginPath();
    x.moveTo(cx - r, cy);
    x.lineTo(cx + r, cy);
    x.moveTo(cx + r * 0.3, cy - r * 0.6);
    x.lineTo(cx + r, cy);
    x.lineTo(cx + r * 0.3, cy + r * 0.6);
    x.stroke();
  }

  if (hasText) {
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    const tx = pW + H * 0.08;
    const lh = (H * 0.78) / lines.length;
    lines.forEach((ln, i) => {
      const size = Math.min(lh * 0.72, (W - tx - H * 0.08) / Math.max(4, ln.length) * 1.55);
      x.font = `${i === 0 ? 900 : 700} ${Math.round(size)}px "Segoe UI", system-ui, sans-serif`;
      x.fillText(ln, tx, H * 0.11 + lh * (i + 0.5));
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52, metalness: 0.12, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.22 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

/** Panel rectangular con marco fino (carcasa de armario, caja o puerta). */
export function framedPanel(w, h, d, mat, frameMat, { frame = 0.06, pos } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat, {}));
  g.add(box(w, frame, d * 1.04, frameMat, { pos: [0, h / 2 - frame / 2, 0] }));
  g.add(box(w, frame, d * 1.04, frameMat, { pos: [0, -h / 2 + frame / 2, 0] }));
  g.add(box(frame, h, d * 1.04, frameMat, { pos: [-w / 2 + frame / 2, 0, 0] }));
  g.add(box(frame, h, d * 1.04, frameMat, { pos: [w / 2 - frame / 2, 0, 0] }));
  place(g, { pos });
  return g;
}
