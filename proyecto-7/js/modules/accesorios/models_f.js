// Modelos 3D procedurales del catálogo W+W (parte F, secciones 10–14):
// interruptores y controles, lubricación, acumulador, avisos acústicos,
// escaleras de foso, señalización y pegatina de desbloqueo.
import { THREE, TAU, M, COLORS, box, cyl, sphere, torus, roundedBox, tube, place, labelPlate, circle, glow, pulse, signPlate } from './models_kit2.js';

/* ================================================================== */
/*  28 · Paro de emergencia STOP-PK (pp. 128–129)                      */
/* ================================================================== */

export function buildStopSwitch() {
  const g = new THREE.Group();

  // pared y suelo
  g.add(box(4.6, 4.5, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.55] }));
  g.add(box(5.0, 0.08, 1.8, M(0x222a34, 0.86, 0.08), { pos: [0, -2.2, -0.1] }));

  // caja amarilla del pulsador con placa de montaje
  g.add(roundedBox(2.3, 2.3, 0.5, 0.14, M(0xe4b400, 0.52, 0.25), { pos: [0, 0.25, -0.24] }));
  g.add(roundedBox(2.05, 2.05, 0.06, 0.1, M(0x1c222a, 0.6, 0.35), { pos: [0, 0.25, 0.03] }));
  const plate = labelPlate('STOP-PK · 1NC / 2NC', 1.5, 0.2, { w: 820, h: 108, size: 44, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(0, -0.62, 0.07);
  g.add(plate);

  // seta roja sobre collarín amarillo (pulsador)
  const btn = new THREE.Group();
  btn.position.set(0, 0.38, 0.1);
  btn.add(cyl(0.46, 0.5, 0.16, M(0xe4b400, 0.5, 0.25), { pos: [0, 0, 0.08], rot: [Math.PI / 2, 0, 0] }, 40));
  const capMat = M(0xd62828, 0.38, 0.18, { emissive: 0x430808, emissiveIntensity: 0.3 });
  btn.add(cyl(0.24, 0.24, 0.3, capMat, { pos: [0, 0, 0.24], rot: [Math.PI / 2, 0, 0] }, 32));
  const cap = sphere(0.46, capMat, { pos: [0, 0, 0.46] }, 32);
  cap.scale.set(1, 1, 0.42);
  btn.add(cap);
  btn.add(torus(0.3, 0.05, M(0xb51f1f, 0.4, 0.2), { pos: [0, 0, 0.42] }, 10, 36));
  g.add(btn);

  // cerradura de llave y llave (desenclavamiento)
  const lockBody = cyl(0.26, 0.26, 0.18, M(0x9aa6b3, 0.36, 0.85), { pos: [0.72, -0.12, 0.12], rot: [Math.PI / 2, 0, 0] }, 28);
  g.add(lockBody);
  g.add(cyl(0.18, 0.18, 0.06, M(0x20262e, 0.55, 0.45), { pos: [0.72, -0.12, 0.22], rot: [Math.PI / 2, 0, 0] }, 24));
  const key = new THREE.Group();
  key.position.set(0.72, -0.12, 0.25);
  key.add(box(0.07, 0.3, 0.035, M(0xe2e8ef, 0.28, 0.95), { pos: [0, 0.05, 0.07] }));
  key.add(torus(0.13, 0.035, M(0xe2e8ef, 0.28, 0.95), { pos: [0, 0.3, 0.07] }, 8, 28));
  g.add(key);

  // contactos 1NC / 2NC con piloto
  const ledNc = glow(0x33d17a, 0.4);
  const ledAl = glow(0xd62828, 0.4);
  g.add(roundedBox(0.5, 0.74, 0.2, 0.06, M(0x2a333e, 0.6, 0.35), { pos: [-0.8, 0.16, 0.08] }));
  g.add(sphere(0.07, ledNc, { pos: [-0.8, 0.32, 0.19] }, 14));
  g.add(sphere(0.07, ledAl, { pos: [-0.8, 0.02, 0.19] }, 14));
  const tagNc = labelPlate('1NC', 0.34, 0.11, { w: 260, h: 84, size: 46, bg: '#0e141b', border: '#33d17a' });
  tagNc.position.set(-0.8, -0.12, 0.19);
  g.add(tagNc);

  const st = { pressed: false, keyAng: 0 };

  return {
    group: g,
    frame: { dir: [0.28, 0.2, 1], pad: 1.12, targetOffset: [-0.05, 0.15, 0] },
    tags: [
      { text: 'Seta con desenclavamiento por llave', anchor: [0.25, 0.95, 0.56], opts: { tone: 'amber', dx: 26, dy: -24 } },
      { text: '1NC o 2NC · AC15 A600', anchor: [-0.8, 0.55, 0.24], opts: { tone: 'teal', dx: -26, dy: -12 } },
      { text: 'STOP-PK · 240–380 V · 3 A / 1,9 A', anchor: [0.95, 1.62, -0.2], opts: { tone: 'plain', dx: 22, dy: -22 } },
      { text: '018332: hasta 82 m de cable (2,5 mm²)', anchor: [0.9, -1.9, 0.1], opts: { tone: 'plain', dx: 22, dy: 18 } },
    ],
    status() {
      return st.pressed ? 'seta enclavada · contacto NC abierto' : 'liberada con llave · listo';
    },
    update(dt, t) {
      const cyc = t % 7;
      let pressed = false;
      let ang = 0;
      if (cyc < 1.6) { pressed = true; ang = 0; }
      else if (cyc < 2.6) { pressed = true; ang = (cyc - 1.6) * (Math.PI / 2); }
      else if (cyc < 5.2) { pressed = false; ang = Math.PI / 2; }
      else if (cyc < 6.2) { pressed = false; ang = Math.PI / 2 * (1 - (cyc - 5.2)); }
      else { pressed = false; ang = 0; }
      st.pressed = pressed;
      st.keyAng = ang;
      btn.position.z = 0.1 - (pressed ? 0.2 : 0);
      key.rotation.z = ang;
      ledNc.emissiveIntensity = pressed ? 1.9 : 0.25;
      ledAl.emissiveIntensity = pressed ? 0.25 : 1.9;
      capMat.emissiveIntensity = pressed ? 0.55 : 0.25;
    },
  };
}

/* ================================================================== */
/*  29 · Interruptor principal bloqueable (pp. 140–141)                */
/* ================================================================== */

export function buildMainSwitch() {
  const g = new THREE.Group();

  // pared y placa amarilla de fondo
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.6] }));
  g.add(roundedBox(3.0, 3.4, 0.12, 0.14, M(0xe4b400, 0.52, 0.22), { pos: [0, 0.15, -0.4] }));
  // armario IP65
  g.add(roundedBox(2.4, 2.8, 0.72, 0.14, M(0xb9c3cd, 0.52, 0.36), { pos: [0, 0.15, 0.02] }));
  g.add(roundedBox(2.14, 2.54, 0.07, 0.1, M(0xd6dde4, 0.5, 0.3), { pos: [0, 0.15, 0.4] }));

  // placa circular amarilla + manija roja giratoria
  g.add(cyl(0.82, 0.82, 0.09, M(0xf2c200, 0.5, 0.2), { pos: [0, 0.32, 0.45], rot: [Math.PI / 2, 0, 0] }, 48));
  const handle = new THREE.Group();
  handle.position.set(0, 0.32, 0.55);
  const redMat = M(0xd62828, 0.4, 0.2, { emissive: 0x3d0707, emissiveIntensity: 0.25 });
  handle.add(cyl(0.26, 0.26, 0.24, redMat, { rot: [Math.PI / 2, 0, 0] }, 28));
  handle.add(roundedBox(1.25, 0.26, 0.2, 0.09, redMat, { pos: [0, 0, 0.06] }));
  handle.add(roundedBox(0.34, 0.4, 0.24, 0.08, M(0xb51f1f, 0.4, 0.2), { pos: [0, 0, 0.08] }));
  g.add(handle);
  // marcas ON / OFF en la placa
  const tagOn = labelPlate('ON', 0.34, 0.14, { w: 200, h: 90, size: 52, bg: '#f2c200', fg: '#12161c', border: '#12161c' });
  tagOn.position.set(0.62, 0.98, 0.456);
  g.add(tagOn);
  const tagOff = labelPlate('OFF', 0.36, 0.14, { w: 200, h: 84, size: 48, bg: '#f2c200', fg: '#12161c', border: '#12161c' });
  tagOff.position.set(-0.62, 0.98, 0.456);
  g.add(tagOff);

  // candado (bloquea la manija en OFF)
  const padlock = new THREE.Group();
  padlock.position.set(0.98, 0.2, 0.5);
  padlock.add(roundedBox(0.42, 0.34, 0.16, 0.05, M(0xe0a100, 0.4, 0.55), {}));
  const shackle = torus(0.14, 0.035, M(0xd5dce3, 0.3, 0.92), { pos: [0, 0.2, 0] }, 8, 24);
  shackle.rotation.y = Math.PI / 2;
  padlock.add(shackle);
  g.add(padlock);

  // 4 bornes inferiores (3F + N + PE) con cables
  const wireCols = [0x7a4a1c, 0x1b1f25, 0x8b95a1, 0x1f5fa8, 0x9ccf4a];
  wireCols.forEach((c, i) => {
    const x = -0.72 + i * 0.36;
    g.add(cyl(0.09, 0.09, 0.3, M(0x2a333e, 0.56, 0.35), { pos: [x, -1.18, 0.06], rot: [Math.PI / 2, 0, 0] }, 16));
    g.add(tube([[x, -1.32, 0.06], [x, -1.72, 0.1], [x + 0.08, -1.98, 0.16], [x + 0.16, -2.16, 0.2]], 0.05, M(c, 0.6, 0.2), { segments: 20, radial: 8 }));
  });

  const label = labelPlate('INTERRUPTOR PRINCIPAL · IP65', 1.9, 0.22, { w: 900, h: 100, size: 40, bg: '#10161d', border: '#f5b301' });
  label.position.set(0, -0.72, 0.44);
  g.add(label);

  const st = { on: false };

  return {
    group: g,
    frame: { dir: [0.3, 0.2, 1], pad: 1.12, targetOffset: [0, 0.1, 0] },
    tags: [
      { text: 'Manija roja sobre fondo amarillo', anchor: [0.55, 0.72, 0.62], opts: { tone: 'amber', dx: -26, dy: -24 } },
      { text: 'Bloqueable con candado en OFF', anchor: [1.24, 0.3, 0.56], opts: { tone: 'teal', dx: 28, dy: 14 } },
      { text: '3 o 4 polos · IP65 · bornes 16–40 A', anchor: [-0.95, 1.45, 0.38], opts: { tone: 'plain', dx: -26, dy: -20 } },
      { text: 'Cables NYM-J / YSLY-JB (5×1,5 a 4×25 mm²)', anchor: [-0.2, -2.02, 0.2], opts: { tone: 'plain', dx: 26, dy: 18 } },
    ],
    status() {
      return st.on ? 'ON · tensión en bornes' : 'OFF · bloqueado con candado';
    },
    update(dt, t) {
      const cyc = t % 8;
      let p = 0; // 0 = OFF, 1 = ON
      if (cyc < 3.2) p = 0;
      else if (cyc < 4.2) { const k = cyc - 3.2; p = k * k * (3 - 2 * k); }
      else if (cyc < 7.2) p = 1;
      else { const k = 7.2 + 1 - cyc; p = k * k * (3 - 2 * k); }
      const on = p > 0.5;
      st.on = on;
      handle.rotation.z = -0.85 + p * 1.7;
      padlock.visible = p < 0.12;
      padlock.position.y = 0.2 + 0.12 * Math.sin(t * 1.5);
      redMat.emissiveIntensity = on ? 0.5 : 0.15;
    },
  };
}

/* ================================================================== */
/*  30 · Controlador de fases (pp. 142–143)                            */
/* ================================================================== */

export function buildPhaseCtrl() {
  const g = new THREE.Group();

  // pared, carril DIN y armario
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.62] }));
  g.add(box(3.8, 0.22, 0.14, M(0x9aa6b4, 0.36, 0.86), { pos: [0, -0.38, -0.5] }));
  g.add(roundedBox(2.3, 2.9, 0.72, 0.12, M(0xcfd7df, 0.52, 0.3), { pos: [0, 0.2, 0.02] }));
  g.add(box(1.9, 0.36, 0.02, M(0x2a333e, 0.6, 0.3), { pos: [0, 1.22, 0.39] }));
  // bornes de fase arriba L1 L2 L3
  [0x8a8f96, 0x8a8f96, 0x8a8f96].forEach((c, i) => {
    g.add(roundedBox(0.3, 0.32, 0.3, 0.05, M(c, 0.5, 0.5), { pos: [-0.62 + i * 0.62, 1.46, -0.06] }));
    g.add(cyl(0.05, 0.05, 0.12, M(0xe2e8ef, 0.3, 0.95), { pos: [-0.62 + i * 0.62, 1.58, -0.06] }, 12));
  });
  // etiquetas de fase y potencia
  ['L1', 'L2', 'L3'].forEach((txt, i) => {
    const l = labelPlate(txt, 0.28, 0.12, { w: 180, h: 80, size: 52, bg: '#0e141b', border: '#f5b301' });
    l.position.set(-0.62 + i * 0.62, 1.02, 0.405);
    g.add(l);
  });
  const spec = labelPlate('208–480 V AC 3~ · 6 A / 15 A', 1.6, 0.19, { w: 900, h: 108, size: 40, bg: '#10161d', border: '#5fd0ff' });
  spec.position.set(0.05, -0.55, 0.4);
  g.add(spec);
  const spec2 = labelPlate('1 CONTACTO INVERSOR · 1500 VA AC1', 1.7, 0.18, { w: 900, h: 100, size: 38, bg: '#10161d', border: '#f5b301' });
  spec2.position.set(0.05, -0.84, 0.4);
  g.add(spec2);

  // LEDs de secuencia de fases y salida
  const phaseMats = [0x7a4a1c, 0x1b1f25, 0x8b95a1].map((c, i) => {
    const m = glow(0xf5b301, 0.2);
    g.add(sphere(0.075, m, { pos: [-0.62 + i * 0.62, 0.74, 0.41] }, 14));
    return m;
  });
  const outMat = glow(0x33d17a, 0.2);
  const faultMat = glow(0xd62828, 0.2);
  g.add(sphere(0.09, outMat, { pos: [0.42, 0.3, 0.41] }, 16));
  g.add(sphere(0.09, faultMat, { pos: [0.72, 0.3, 0.41] }, 16));
  const tagOut = labelPlate('MARCHA', 0.5, 0.12, { w: 320, h: 84, size: 44, bg: '#0e141b', border: '#33d17a' });
  tagOut.position.set(0.42, 0.12, 0.41);
  g.add(tagOut);
  const tagFault = labelPlate('FALLO', 0.5, 0.12, { w: 320, h: 84, size: 44, bg: '#0e141b', border: '#d62828' });
  tagFault.position.set(0.72, 0.12, 0.41);
  g.add(tagFault);

  // potenciómetro de retardo (viaje más largo + 10 s)
  g.add(cyl(0.26, 0.26, 0.14, M(0x2a333e, 0.55, 0.4), { pos: [-0.72, 0.3, 0.42], rot: [Math.PI / 2, 0, 0] }, 28));
  const knob = new THREE.Group();
  knob.position.set(-0.72, 0.3, 0.52);
  knob.add(cyl(0.18, 0.2, 0.16, M(0xe0a100, 0.4, 0.45), { rot: [Math.PI / 2, 0, 0] }, 24));
  knob.add(box(0.05, 0.2, 0.04, M(0x1c222a, 0.6, 0.3), { pos: [0, 0.09, 0.09] }));
  g.add(knob);

  // cables de potencia inferiores
  [0x7a4a1c, 0x1b1f25, 0x8b95a1].forEach((c, i) => {
    const x = -0.5 + i * 0.5;
    g.add(tube([[x, -1.24, 0.0], [x, -1.6, 0.05], [x - 0.1, -1.95, 0.1], [x - 0.16, -2.16, 0.14]], 0.055, M(c, 0.6, 0.2), { segments: 20, radial: 8 }));
  });

  const st = { ok: true };

  return {
    group: g,
    frame: { dir: [0.3, 0.2, 1], pad: 1.12, targetOffset: [0, 0.08, 0] },
    tags: [
      { text: '208–480 V AC 3~ · 50/60 Hz', anchor: [-0.62, 1.74, 0.12], opts: { tone: 'amber', dx: -26, dy: -22 } },
      { text: '6 A permanente · 15 A de conexión', anchor: [1.18, 1.15, 0.36], opts: { tone: 'teal', dx: 26, dy: -14 } },
      { text: '1 contacto inversor · 078630: viaje + 10 s', anchor: [0.25, 0.28, 0.44], opts: { tone: 'plain', dx: 16, dy: 28 } },
      { text: 'Hasta 36 m (1,0 m/s) · ajuste 20–45 s', anchor: [-0.7, -1.9, 0.2], opts: { tone: 'plain', dx: -24, dy: 18 } },
    ],
    status() {
      return st.ok ? '3 fases correctas · orden de marcha' : 'falta de fase · sin orden de marcha';
    },
    update(dt, t) {
      const cyc = t % 7.5;
      const ok = cyc < 4.6;
      st.ok = ok;
      const beat = (t * 6) % 3;
      phaseMats.forEach((m, i) => {
        const present = ok || i !== 1;
        m.emissiveIntensity = present ? (Math.floor(beat) === i ? 2.1 : 0.7) : 0.05;
      });
      outMat.emissiveIntensity = ok ? 1.9 : 0.15;
      faultMat.emissiveIntensity = ok ? 0.1 : (Math.sin(t * 9) > 0 ? 2.0 : 0.2);
      knob.rotation.z = 0.9 + 0.25 * Math.sin(t * 0.5);
    },
  };
}

/* ================================================================== */
/*  31 · Interruptor de posición PS22r (pp. 146–147)                   */
/* ================================================================== */

export function buildPositionSwitch() {
  const g = new THREE.Group();

  // pared y guía de la curva
  g.add(box(4.6, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.6] }));
  g.add(box(0.12, 4.3, 0.2, M(0x76838f, 0.42, 0.84), { pos: [0.5, -0.05, -0.42] }));

  // cuerpo del interruptor PS22r
  g.add(roundedBox(1.0, 1.35, 0.6, 0.1, M(0xd6dde4, 0.52, 0.25), { pos: [-0.85, -0.35, -0.2] }));
  g.add(roundedBox(0.84, 0.8, 0.08, 0.07, M(0x2a333e, 0.6, 0.35), { pos: [-0.85, -0.45, 0.13] }));
  const plate = labelPlate('PS22r · 1NC / 1NO', 0.8, 0.16, { w: 640, h: 110, size: 44, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(-0.85, -0.9, 0.13);
  g.add(plate);
  // entrada de cable M20
  g.add(cyl(0.14, 0.17, 0.24, M(0x2a323c, 0.58, 0.3), { pos: [-0.85, -1.15, -0.2] }, 18));
  g.add(tube([[-0.85, -1.29, -0.2], [-0.95, -1.7, -0.14], [-1.2, -2.05, -0.05], [-1.55, -2.2, 0.1]], 0.055, M(0x252c35, 0.7, 0.15), { segments: 28, radial: 8 }));

  // cabezal con palanca y rodillo de goma Ø 40 mm
  const arm = new THREE.Group();
  arm.position.set(-0.35, 0.35, 0.06);
  arm.add(box(1.5, 0.14, 0.12, M(0x7c8896, 0.4, 0.85), { pos: [0.72, 0, 0] }));
  arm.add(cyl(0.18, 0.18, 0.22, M(0x2a333e, 0.55, 0.4), { pos: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0] }, 20));
  const roller = new THREE.Group();
  roller.position.set(1.38, 0, 0.08);
  const rubber = M(0x1c222a, 0.82, 0.12);
  roller.add(cyl(0.34, 0.34, 0.24, rubber, { rot: [Math.PI / 2, 0, 0] }, 32));
  roller.add(cyl(0.24, 0.24, 0.27, M(0x8d99a6, 0.42, 0.8), { rot: [Math.PI / 2, 0, 0] }, 28));
  arm.add(roller);
  g.add(arm);

  // curva de conmutación (30°) que sube y baja accionando el rodillo
  const cam = new THREE.Group();
  cam.position.set(0.55, 0, -0.2);
  const camMat = M(0xe0a100, 0.46, 0.5);
  cam.add(box(0.55, 1.5, 0.36, camMat, { pos: [0, 0.42, 0] }));
  const ramp = roundedBox(1.0, 0.3, 0.36, 0.1, camMat, { pos: [-0.38, -0.48, 0] });
  ramp.rotation.z = 0.52; // ~30°
  cam.add(ramp);
  cam.add(box(0.2, 3.8, 0.14, M(0x5b6672, 0.5, 0.72), { pos: [0.22, -0.1, -0.1] }));
  g.add(cam);

  // piloto de contacto
  const ledNc = glow(0x33d17a, 0.4);
  const ledNo = glow(0xf5b301, 0.4);
  g.add(sphere(0.065, ledNc, { pos: [-1.05, -0.15, 0.19] }, 14));
  g.add(sphere(0.065, ledNo, { pos: [-0.65, -0.15, 0.19] }, 14));

  const st = { hit: false };

  return {
    group: g,
    frame: { dir: [0.28, 0.18, 1], pad: 1.12, targetOffset: [0.05, 0.05, 0] },
    tags: [
      { text: 'Rodillo de goma Ø 40 mm · entrada M20', anchor: (v) => roller.localToWorld(v.set(0.36, 0.2, 0.1)), opts: { tone: 'amber', dx: 26, dy: -22 } },
      { text: 'PS22r con enclavamiento · PS22SP sin', anchor: [-1.35, -0.35, 0.16], opts: { tone: 'teal', dx: -26, dy: 6 } },
      { text: 'Curva de conmutación 30° · 052216 (750 mm)', anchor: (v) => cam.localToWorld(v.set(0.1, 1.15, 0.16)), opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: '1 millón de ciclos a 2 m/s y 30°', anchor: [-1.1, -1.72, 0.05], opts: { tone: 'plain', dx: -24, dy: 18 } },
    ],
    status() {
      return st.hit ? 'rodillo accionado · conmutado' : 'rodillo en reposo';
    },
    update(dt, t) {
      // la curva sube hasta tocar el rodillo y vuelve a bajar
      const cyc = t % 6;
      let lift = 0;
      if (cyc < 1.8) lift = cyc / 1.8;
      else if (cyc < 3.6) lift = 1;
      else if (cyc < 5.2) lift = 1 - (cyc - 3.6) / 1.6;
      const e = lift * lift * (3 - 2 * lift);
      const baseY = -1.5 + e * 2.55;
      cam.position.y = baseY;
      // el rodillo está en y = 0.35 (local) y x = 1.03 en mundo; la rampa toca cuando baseY > 0.05
      const contact = Math.max(0, Math.min(1, (baseY - 0.15) / 0.45));
      const hit = contact > 0.5;
      st.hit = hit;
      arm.rotation.z = contact * 0.62;
      roller.rotation.z = -t * (0.4 + contact * 5);
      ledNc.emissiveIntensity = hit ? 0.25 : 1.9;
      ledNo.emissiveIntensity = hit ? 1.9 : 0.25;
    },
  };
}

/* ================================================================== */
/*  32 · Engrasador de guía (p. 153)                                   */
/* ================================================================== */

export function buildGreaser() {
  const g = new THREE.Group();

  // pared, guía vertical y suelo
  g.add(box(4.6, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.66] }));
  g.add(box(4.8, 0.08, 1.9, M(0x222a34, 0.86, 0.08), { pos: [0, -2.22, -0.1] }));
  const railMat = M(0x7c8896, 0.38, 0.88);
  g.add(box(0.26, 4.2, 0.46, railMat, { pos: [-0.35, -0.05, -0.34] }));
  g.add(box(0.12, 4.2, 0.3, M(0x95a1ae, 0.3, 0.92), { pos: [-0.35, -0.05, -0.06] }));

  // engrasador A (2 puntos de fijación) y B (fijación central)
  const mkGreaser = (y, label) => {
    const gg = new THREE.Group();
    gg.position.set(-0.35, y, 0.02);
    gg.add(roundedBox(0.72, 0.46, 0.62, 0.1, M(0x3c4753, 0.5, 0.6), {}));
    gg.add(roundedBox(0.5, 0.3, 0.2, 0.05, M(0x2b333d, 0.55, 0.5), { pos: [0, 0, 0.34] }));
    gg.add(box(0.3, 0.36, 0.16, M(0x9c8866, 0.95, 0.02), { pos: [0, 0, -0.08] }));
    [-0.24, 0.24].forEach((x) => gg.add(cyl(0.055, 0.055, 0.66, M(0xe2e8ef, 0.28, 0.95), { pos: [x, 0, 0.04], rot: [Math.PI / 2, 0, 0] }, 12)));
    const l = labelPlate(label, 0.62, 0.13, { w: 480, h: 96, size: 42, bg: '#0e141b', border: '#f5b301' });
    l.position.set(0, 0.05, 0.445);
    gg.add(l);
    g.add(gg);
    return gg;
  };
  const grA = mkGreaser(0.72, 'ENGRASADOR A');
  const grB = mkGreaser(-0.15, 'ENGRASADOR B');

  // depósito de aceite (cuba) a la derecha con nivel visible
  g.add(roundedBox(1.05, 1.3, 0.62, 0.12, M(0x8d99a6, 0.46, 0.55), { pos: [0.95, -0.15, -0.22] }));
  const oilMat = M(0xe0a100, 0.25, 0.08, { emissive: 0xa36f00, emissiveIntensity: 0.4, transparent: true, opacity: 0.92 });
  const oil = roundedBox(0.62, 0.92, 0.05, 0.08, oilMat, { pos: [0.8, -0.24, 0.1] });
  g.add(oil);
  g.add(roundedBox(0.98, 1.22, 0.06, 0.1, M(0x1d242c, 0.7, 0.2), { pos: [0.95, -0.15, -0.01] }));
  g.add(roundedBox(0.76, 0.98, 0.04, 0.08, oilMat, { pos: [0.95, -0.24, 0.02] }));
  g.add(cyl(0.16, 0.16, 0.14, M(0xd9a441, 0.36, 0.7), { pos: [0.95, 0.56, -0.22] }, 24));
  const oilTag = labelPlate('ACEITE DE GUÍA', 0.86, 0.15, { w: 640, h: 108, size: 42, bg: '#0e141b', border: '#f5b301' });
  oilTag.position.set(0.95, 0.2, 0.045);
  g.add(oilTag);
  // conducto del depósito a los fieltros
  g.add(tube([[0.48, -0.1, -0.16], [0.22, -0.06, -0.12], [0.02, -0.02, -0.02], [-0.14, -0.05, 0.02]], 0.045, M(0xb9c3ce, 0.38, 0.85), { segments: 20, radial: 8 }));

  // gotas de aceite que bajan por la guía hasta la cuba de recogida
  const drops = [];
  for (let i = 0; i < 4; i++) {
    const dm = M(0xf5b301, 0.22, 0.05, { emissive: 0xc27a00, emissiveIntensity: 0.7, transparent: true, opacity: 0.9 });
    const d = sphere(0.07, dm, {}, 14);
    d.scale.set(1, 1.5, 1);
    g.add(d);
    drops.push(d);
  }
  // cuba de recogida 063788 con charco
  g.add(roundedBox(1.1, 0.2, 0.8, 0.08, M(0x39434f, 0.5, 0.5), { pos: [-0.35, -2.08, -0.05] }));
  const puddle = cyl(0.36, 0.36, 0.03, oilMat, { pos: [-0.35, -1.97, -0.05] }, 28);
  puddle.scale.z = 0.7;
  g.add(puddle);

  return {
    group: g,
    frame: { dir: [0.3, 0.18, 1], pad: 1.12, targetOffset: [0.1, 0.05, 0] },
    tags: [
      { text: 'Engrasador A 063879 · 2 puntos', anchor: [0.05, 1.0, 0.42], opts: { tone: 'amber', dx: 26, dy: -14 } },
      { text: 'Engrasador B 063880 · fijación central', anchor: [0.05, 0.05, 0.42], opts: { tone: 'teal', dx: 26, dy: 12 } },
      { text: 'Cuba de recogida 063788', anchor: [-0.95, -2.02, 0.3], opts: { tone: 'plain', dx: -26, dy: 22 } },
      { text: 'Ajuste para guías de 5 a 16 mm', anchor: [1.5, 0.6, -0.1], opts: { tone: 'plain', dx: 26, dy: -18 } },
    ],
    status() {
      return 'dosificación por gravedad · guía 5–16 mm';
    },
    update(dt, t) {
      drops.forEach((d, i) => {
        const ph = (t * 0.33 + i * 0.25) % 1;
        d.position.set(-0.12 - (i % 2) * 0.1, 0.55 - ph * 2.5, 0.12);
        d.material.opacity = 0.9 * Math.min(1, ph * 8) * (1 - Math.max(0, (ph - 0.9) / 0.1));
      });
      grA.position.x = -0.35 + 0.012 * Math.sin(t * 1.4);
      grB.position.x = -0.35 - 0.012 * Math.sin(t * 1.4 + 0.6);
      oilMat.emissiveIntensity = 0.35 + 0.12 * Math.sin(t * 1.2);
    },
  };
}

/* ================================================================== */
/*  33 · Acumulador 12 V de plomo-gel (p. 156)                         */
/* ================================================================== */

export function buildBattery() {
  const g = new THREE.Group();

  // suelo y fondo
  g.add(box(4.8, 0.1, 2.4, M(0x222a34, 0.86, 0.08), { pos: [0, -2.05, 0] }));
  g.add(box(4.6, 4.2, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.9] }));

  // batería 020029 · 12 V 2,2 Ah (97 × 43 × 53 mm + borne)
  const bodyMat = M(0x303b48, 0.55, 0.3);
  g.add(roundedBox(2.7, 1.5, 1.2, 0.12, bodyMat, { pos: [0, -1.2, 0] }));
  g.add(roundedBox(2.5, 0.14, 1.06, 0.06, M(0x3d4a59, 0.5, 0.32), { pos: [0, -0.43, 0] }));
  const lbl = labelPlate('12 V · 2,2 Ah · 020029', 1.7, 0.26, { w: 900, h: 120, size: 44, bg: '#10161d', border: '#f5b301' });
  lbl.position.set(0, -1.2, 0.61);
  g.add(lbl);
  const lbl2 = labelPlate('PLOMO-GEL · VdS · ≈ 570 g', 1.5, 0.2, { w: 820, h: 100, size: 36, bg: '#10161d', border: '#5fd0ff' });
  lbl2.position.set(0, -1.62, 0.61);
  g.add(lbl2);

  // bornes + y − con conector plano de 4,8 mm
  const posMat = M(0xc0392b, 0.4, 0.4);
  const negMat = M(0x232d39, 0.45, 0.5);
  g.add(cyl(0.16, 0.16, 0.24, posMat, { pos: [-0.85, -0.3, 0.25] }, 24));
  g.add(cyl(0.16, 0.16, 0.24, negMat, { pos: [0.85, -0.3, 0.25] }, 24));
  [-0.85, 0.85].forEach((x) => {
    g.add(box(0.12, 0.32, 0.06, M(0xd0d8e0, 0.3, 0.9), { pos: [x, -0.1, 0.25] }));
    g.add(box(0.24, 0.08, 0.1, M(0xe0a100, 0.42, 0.6), { pos: [x, 0.06, 0.25] }));
  });
  const posTag = labelPlate('+', 0.24, 0.24, { w: 180, h: 180, size: 130, bg: '#c0392b', border: '#ffffff', pad: 4 });
  posTag.position.set(-1.18, -0.32, 0.3);
  g.add(posTag);
  const negTag = labelPlate('−', 0.24, 0.24, { w: 180, h: 180, size: 130, bg: '#1c242e', border: '#ffffff', pad: 4 });
  negTag.position.set(1.18, -0.32, 0.3);
  g.add(negTag);
  // cables al cargador
  g.add(tube([[-0.85, 0.12, 0.25], [-1.25, 0.35, 0.2], [-1.55, 0.1, 0.05], [-1.6, -0.6, -0.1]], 0.05, M(0xc0392b, 0.55, 0.2), { segments: 28, radial: 8 }));
  g.add(tube([[0.85, 0.12, 0.25], [1.25, 0.35, 0.2], [1.55, 0.1, 0.05], [1.6, -0.6, -0.1]], 0.05, M(0x1b1f25, 0.6, 0.2), { segments: 28, radial: 8 }));

  // cargador / indicador de carga con 5 barras
  g.add(roundedBox(1.5, 0.9, 0.5, 0.1, M(0xcfd7df, 0.52, 0.28), { pos: [0, 0.72, -0.1] }));
  const bars = [];
  for (let i = 0; i < 5; i++) {
    const m = glow(i < 4 ? 0x33d17a : 0xf5b301, 0.3);
    g.add(roundedBox(0.17, 0.42, 0.05, 0.03, m, { pos: [-0.36 + i * 0.18, 0.72, 0.17] }));
    bars.push(m);
  }
  const chgTag = labelPlate('FLOTACIÓN 13,5–13,8 V', 1.4, 0.2, { w: 820, h: 110, size: 40, bg: '#10161d', border: '#5fd0ff' });
  chgTag.position.set(0, 1.34, -0.1);
  g.add(chgTag);

  return {
    group: g,
    frame: { dir: [0.3, 0.2, 1], pad: 1.1, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: '020029 · 12 V 2,2 Ah · 97 × 43 × 53 mm', anchor: [-0.9, -1.05, 0.62], opts: { tone: 'amber', dx: -26, dy: -20 } },
      { text: 'Carga en espera 13,5–13,8 V', anchor: [-0.9, 1.08, 0.1], opts: { tone: 'teal', dx: -26, dy: -16 } },
      { text: 'Carga cíclica 14,4–15,0 V', anchor: [0.9, 1.08, 0.1], opts: { tone: 'plain', dx: 26, dy: -16 } },
      { text: 'Conector plano de 4,8 mm', anchor: [1.25, -0.02, 0.28], opts: { tone: 'plain', dx: 26, dy: 12 } },
      { text: 'Carga máx. 0,36 A · 065053: 7,2 Ah', anchor: [0.9, -1.72, 0.55], opts: { tone: 'plain', dx: 26, dy: 18 } },
    ],
    status() {
      return 'mantenimiento · 13,6 V de flotación';
    },
    update(dt, t) {
      const cyc = t % 6;
      bars.forEach((m, i) => {
        const active = cyc > i * 0.35 + 0.2;
        m.emissiveIntensity += ((active ? 1.8 : 0.25) - m.emissiveIntensity) * Math.min(1, dt * 6);
        m.emissiveIntensity += 0.05 * Math.sin(t * 3 + i);
      });
    },
  };
}

/* ================================================================== */
/*  34 · Pito KLH y sirena (p. 157)                                    */
/* ================================================================== */

export function buildBuzzer() {
  const g = new THREE.Group();

  // pared y suelo
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.75] }));
  g.add(box(5.0, 0.08, 1.8, M(0x222a34, 0.86, 0.08), { pos: [0, -2.24, -0.2] }));

  // pito KLH con embudo (12 / 24 V DC, 92 dB(A), IP43)
  g.add(roundedBox(1.3, 1.3, 0.7, 0.14, M(0xd6dde4, 0.52, 0.25), { pos: [-1.05, 0.35, -0.3] }));
  const horn = new THREE.Group();
  horn.position.set(-1.05, 0.35, 0.05);
  horn.add(cyl(0.26, 0.26, 0.26, M(0x2a333e, 0.55, 0.4), { rot: [Math.PI / 2, 0, 0] }, 28));
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.62, 0.72, 36, 1, true), M(0xc7d0d9, 0.42, 0.6, { side: THREE.DoubleSide }));
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 0.48;
  horn.add(cone);
  horn.add(torus(0.62, 0.045, M(0xe0a100, 0.46, 0.4), { pos: [0, 0, 0.84], rot: [0, 0, 0] }, 10, 40));
  horn.add(cyl(0.16, 0.2, 0.2, M(0x2a333e, 0.55, 0.4), { pos: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] }, 20));
  g.add(horn);
  const klhTag = labelPlate('KLH · 92 dB(A) · IP43', 1.1, 0.18, { w: 720, h: 108, size: 40, bg: '#0e141b', border: '#f5b301' });
  klhTag.position.set(-1.05, -0.42, 0.07);
  g.add(klhTag);

  // ondas sonoras que salen del embudo
  const waveMats = [];
  const waves = [0, 1, 2].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 48), m);
    ring.position.set(-1.05, 0.35, 0.86);
    g.add(ring);
    waveMats.push(m);
    return ring;
  });

  // sirena 110 dB(A) con piloto estroboscópico
  g.add(roundedBox(1.45, 1.7, 0.72, 0.14, M(0xd6dde4, 0.52, 0.25), { pos: [1.15, 0.25, -0.3] }));
  g.add(cyl(0.42, 0.48, 0.42, M(0x2a333e, 0.55, 0.4), { pos: [1.15, 0.55, 0.08], rot: [Math.PI / 2, 0, 0] }, 32));
  const domeMat = glow(0xd62828, 0.2, { transparent: true, opacity: 0.85 });
  const dome = sphere(0.4, domeMat, { pos: [1.15, 0.55, 0.32] }, 28);
  dome.scale.set(1, 1, 0.8);
  g.add(dome);
  const sirenTag = labelPlate('SIRENA · 110 dB(A)', 1.15, 0.18, { w: 720, h: 108, size: 40, bg: '#0e141b', border: '#d62828' });
  sirenTag.position.set(1.15, -0.36, 0.07);
  g.add(sirenTag);
  const helloTag = labelPlate('6–12 / 24 V DC · cable 1,5 m', 1.15, 0.16, { w: 760, h: 96, size: 36, bg: '#0e141b', border: '#5fd0ff' });
  helloTag.position.set(1.15, -0.72, 0.07);
  g.add(helloTag);
  g.add(tube([[1.15, -0.8, -0.35], [1.2, -1.35, -0.3], [1.45, -1.85, -0.15], [1.95, -2.05, 0.05]], 0.055, M(0x252c35, 0.7, 0.15), { segments: 28, radial: 8 }));

  // luz intermitente de aviso 80 dB (052226) en el lateral
  g.add(roundedBox(0.7, 0.7, 0.5, 0.1, M(0x2a333e, 0.55, 0.35), { pos: [1.85, 1.45, -0.42] }));
  const strobeMat = glow(0xf5b301, 0.2);
  g.add(sphere(0.24, strobeMat, { pos: [1.85, 1.45, -0.12] }, 22));

  return {
    group: g,
    frame: { dir: [0.26, 0.18, 1], pad: 1.12, targetOffset: [0.1, 0.05, 0] },
    tags: [
      { text: 'Pito KLH con embudo · 92 dB(A) · IP43', anchor: [-1.05, 1.12, 0.15], opts: { tone: 'amber', dx: -26, dy: -20 } },
      { text: 'Sirena 110 dB(A) · 6–12 / 24 V DC', anchor: [1.15, 1.22, 0.1], opts: { tone: 'teal', dx: 26, dy: -18 } },
      { text: 'Luz intermitente de aviso 80 dB · 24 V AC/DC', anchor: [1.85, 1.82, -0.1], opts: { tone: 'plain', dx: 26, dy: -18 } },
      { text: '052219 / 052220: 12 V / 24 V DC', anchor: [-1.72, -0.9, -0.2], opts: { tone: 'plain', dx: -26, dy: 16 } },
    ],
    status() {
      return 'aviso acústico · KLH 92 dB(A) / sirena 110 dB(A)';
    },
    update(dt, t) {
      waves.forEach((ring, i) => {
        const ph = (t * 0.9 + i * 0.33) % 1;
        ring.scale.setScalar(0.35 + ph * 1.5);
        ring.position.z = 0.86 + ph * 0.5;
        waveMats[i].opacity = 0.55 * (1 - ph) * Math.min(1, ph * 6);
      });
      const flash = Math.sin(t * 11) > 0.2;
      strobeMat.emissiveIntensity = flash ? 2.2 : 0.2;
      domeMat.emissiveIntensity = 0.6 + 1.2 * (0.5 + 0.5 * Math.sin(t * 5));
    },
  };
}

/* ================================================================== */
/*  35 · Escalera plegable StufiKlapp 89 (pp. 158–161)                 */
/* ================================================================== */

export function buildStufiklapp() {
  const g = new THREE.Group();

  // pared del hueco, umbral y suelo
  g.add(box(2.6, 4.3, 0.14, M(0x4d5864, 0.82, 0.06), { pos: [0, -0.05, -0.8] }));
  g.add(box(3.2, 0.12, 2.0, M(0x222a34, 0.86, 0.08), { pos: [0, -2.26, -0.05] }));
  g.add(box(2.3, 0.22, 0.5, M(0x7c8896, 0.5, 0.75), { pos: [0, 1.72, -0.42] }));
  g.add(box(0.6, 0.6, 0.26, M(0x3c4753, 0.52, 0.6), { pos: [1.15, 1.55, -0.45] }));

  // escalera de 3 tramos telescópicos (sección plegada 115 × 125 mm)
  const secW = 0.72;
  const secLen = 1.12;
  const railMat = M(0x9aa6b4, 0.38, 0.86);
  const stepMat = M(0x5e6a78, 0.5, 0.72);
  const sections = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Group();
    s.position.set(0, 1.85, 0);
    [-secW / 2, secW / 2].forEach((x) => s.add(box(0.12, secLen, 0.16, railMat, { pos: [x, -secLen / 2 + 0.06, 0] })));
    for (let k = 0; k < 3; k++) {
      s.add(box(secW - 0.12, 0.07, 0.24, stepMat, { pos: [0, -0.2 - k * 0.36, 0] }));
      s.add(box(secW - 0.12, 0.02, 0.03, M(0xe0a100, 0.5, 0.4), { pos: [0, -0.2 - k * 0.36, 0.13] }));
    }
    g.add(s);
    sections.push(s);
  }
  // gancho/estribo de fijación y palanca de desbloqueo
  g.add(roundedBox(1.1, 0.26, 0.4, 0.08, M(0x3c4753, 0.52, 0.6), { pos: [0, 1.85, -0.2] }));
  g.add(cyl(0.07, 0.07, 0.8, M(0xe2e8ef, 0.3, 0.95), { pos: [-0.55, 1.85, -0.2], rot: [0, 0, Math.PI / 2] }, 14));
  g.add(box(0.08, 0.44, 0.08, M(0xe0a100, 0.45, 0.4), { pos: [0.5, 1.58, -0.15] }));

  // interruptor de control y piloto
  g.add(roundedBox(0.46, 0.5, 0.3, 0.07, M(0xd6dde4, 0.52, 0.25), { pos: [0.92, 1.2, -0.45] }));
  const ledMat = glow(0x33d17a, 0.25);
  g.add(sphere(0.075, ledMat, { pos: [0.92, 1.2, -0.28] }, 14));

  const plate = labelPlate('StufiKlapp 89 · 077003', 1.6, 0.22, { w: 860, h: 112, size: 42, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(0, 1.98, -0.7);
  g.add(plate);

  const st = { open: 0 };

  return {
    group: g,
    frame: { dir: [0.28, 0.18, 1], pad: 1.1, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: 'Sección plegada: 115 × 125 mm', anchor: [0.5, 1.85, 0.18], opts: { tone: 'amber', dx: 28, dy: -20 } },
      { text: 'StufiKlapp 89 · foso 50–89 cm · largo 96 cm', anchor: [-0.9, 1.98, -0.66], opts: { tone: 'teal', dx: -26, dy: -8 } },
      { text: 'Escalón mínimo 80 mm · salida segura 1,10 m', anchor: (v) => sections[2].localToWorld(v.set(0.45, -1.0, 0.18)), opts: { tone: 'plain', dx: 26, dy: 14 } },
      { text: 'Interruptor de control al plegar', anchor: [1.2, 1.2, -0.3], opts: { tone: 'plain', dx: 26, dy: 8 } },
    ],
    status() {
      return st.open > 0.85 ? 'desplegada · peldaños en posición' : (st.open < 0.08 ? 'plegada · 115 × 125 mm' : 'plegando / desplegando');
    },
    update(dt, t) {
      const cyc = t % 9;
      let e = 0;
      if (cyc < 3.2) e = 0;
      else if (cyc < 4.6) { const k = (cyc - 3.2) / 1.4; e = k * k * (3 - 2 * k); }
      else if (cyc < 7.6) e = 1;
      else { const k = (cyc - 7.6) / 1.4; e = 1 - k * k * (3 - 2 * k); }
      st.open = e;
      const e1 = Math.max(0, Math.min(1, e * 3));
      const e2 = Math.max(0, Math.min(1, e * 3 - 1));
      const e3 = Math.max(0, Math.min(1, e * 3 - 2));
      sections[0].position.y = 1.85;
      sections[1].position.y = 1.85 - secLen * e1;
      sections[2].position.y = 1.85 - secLen * (e1 + e2);
      sections[0].position.z = -0.2 + 0.12 * e;
      sections[1].position.z = -0.2 + 0.12 * e;
      sections[2].position.z = -0.2 + 0.12 * e;
      sections[2].position.x = 0.3 * e3;
      sections[1].position.x = 0.18 * e3;
      ledMat.emissiveIntensity = e > 0.97 ? 1.9 : (e > 0.05 ? 0.9 : 0.25);
    },
  };
}

/* ================================================================== */
/*  36 · TRI-KLAPP 115 · escalera de 3 partes (pp. 168–170)            */
/* ================================================================== */

export function buildTrikLapp() {
  const g = new THREE.Group();

  // pared del hueco y suelo
  g.add(box(4.8, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.95] }));
  g.add(box(5.0, 0.1, 2.4, M(0x222a34, 0.86, 0.08), { pos: [0, -2.26, 0] }));
  g.add(box(1.1, 0.34, 0.6, M(0x3c4753, 0.52, 0.6), { pos: [-0.65, 2.02, -0.45] }));

  // escalera inclinada ~70° (rotación z = 0.36 rad) con 3 partes
  const ladder = new THREE.Group();
  ladder.position.set(-0.3, 1.92, -0.15);
  ladder.rotation.z = 0.36;
  const railMat = M(0x9aa6b4, 0.38, 0.86);
  const stepMat = M(0x5e6a78, 0.5, 0.72);
  const parts = [];
  const L = 1.05;
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Group();
    [-0.42, 0.42].forEach((x) => p.add(box(0.12, L, 0.16, railMat, { pos: [x, -L / 2, 0] })));
    for (let k = 0; k < 3; k++) {
      p.add(box(0.74, 0.065, 0.24, stepMat, { pos: [0, -0.16 - k * 0.32, 0] }));
    }
    ladder.add(p);
    parts.push(p);
  }
  // cuerda y cadena de despliegue
  const chainMat = M(0x76838f, 0.42, 0.86);
  ladder.add(cyl(0.04, 0.04, 2.4, chainMat, { pos: [-0.75, -0.75, 0.18], rot: [0, 0, -0.14] }, 10));
  g.add(ladder);
  // polea y cuerda desde la puerta de piso
  g.add(cyl(0.22, 0.22, 0.16, M(0x7c8896, 0.4, 0.85), { pos: [-1.15, 1.78, 0.15], rot: [Math.PI / 2, 0, 0] }, 28));
  g.add(tube([[-1.15, 1.78, 0.15], [-1.45, 1.2, 0.24], [-1.1, 0.2, 0.32], [-0.45, -1.2, 0.34], [-0.1, -1.95, 0.3]], 0.04, M(0xd8dde2, 0.62, 0.12), { segments: 40, radial: 8 }));

  // juego N 078380: interruptor de seguridad con accionamiento forzado
  g.add(roundedBox(0.62, 0.72, 0.34, 0.08, M(0xd6dde4, 0.52, 0.25), { pos: [1.55, -1.52, -0.62] }));
  g.add(box(0.2, 0.36, 0.16, M(0xe0a100, 0.46, 0.4), { pos: [1.55, -1.35, -0.4] }));
  const swLed = glow(0x33d17a, 0.25);
  g.add(sphere(0.07, swLed, { pos: [1.75, -1.34, -0.43] }, 14));
  const plate = labelPlate('TRI-KLAPP 115 · 078589', 1.6, 0.22, { w: 860, h: 112, size: 42, bg: '#0e141b', border: '#f5b301' });
  plate.position.set(0.3, 2.2, -0.86);
  g.add(plate);

  const st = { open: 0 };

  return {
    group: g,
    frame: { dir: [0.28, 0.18, 1], pad: 1.1, targetOffset: [0, 0.02, 0] },
    tags: [
      { text: 'TRI-KLAPP 115 · 3 partes · 2,56 m', anchor: [-0.9, 2.2, -0.8], opts: { tone: 'amber', dx: -26, dy: -14 } },
      { text: 'Foso máximo 1,40 m · larguero 330 mm', anchor: [-1.55, -0.9, 0.1], opts: { tone: 'teal', dx: -26, dy: 8 } },
      { text: 'Ángulo de trabajo 65°–75°', anchor: (v) => parts[1].localToWorld(v.set(0.55, -0.45, 0.12)), opts: { tone: 'plain', dx: 26, dy: 6 } },
      { text: 'Juego N 078380 · interruptor forzado 1NC/NO', anchor: [1.62, -1.98, -0.42], opts: { tone: 'plain', dx: 26, dy: 16 } },
    ],
    status() {
      return st.open > 0.9 ? 'desplegada · 2,56 m en 3 partes' : 'plegada · 1,40 m';
    },
    update(dt, t) {
      const cyc = t % 9;
      let e = 0;
      if (cyc < 3) e = 0;
      else if (cyc < 4.8) { const k = (cyc - 3) / 1.8; e = k * k * (3 - 2 * k); }
      else if (cyc < 7.6) e = 1;
      else { const k = (cyc - 7.6) / 1.4; e = 1 - k * k * (3 - 2 * k); }
      st.open = e;
      const e1 = Math.max(0, Math.min(1, e * 3));
      const e2 = Math.max(0, Math.min(1, e * 3 - 1));
      const e3 = Math.max(0, Math.min(1, e * 3 - 2));
      parts[0].position.y = 0;
      parts[1].position.y = -L * e1;
      parts[2].position.y = -L * (e1 + e2);
      parts[2].position.x = 0.0;
      swLed.emissiveIntensity = e > 0.93 ? 1.9 : 0.25;
      ladder.rotation.z = 0.36 + 0.02 * Math.sin(t * 1.2) * e;
    },
  };
}

/* ================================================================== */
/*  37 · Señales de aviso (pp. 172–175)                                */
/* ================================================================== */

export function buildWarningSign() {
  const g = new THREE.Group();

  // pared del hueco y marco de puerta
  g.add(box(5.0, 4.6, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.35] }));
  g.add(box(5.0, 0.1, 2.0, M(0x222a34, 0.86, 0.08), { pos: [0, -2.24, -0.05] }));
  g.add(box(0.4, 4.2, 0.3, M(0x8d99a6, 0.42, 0.82), { pos: [-2.05, 0.0, -0.15] }));

  // cuatro señales amarillas de 1,6 mm con pictogramas
  const s1 = signPlate({ w: 1.5, h: 1.5, pictogram: 'triangle', lines: [] });
  s1.position.set(-0.75, 0.55, -0.26);
  g.add(s1);
  const s2 = signPlate({ w: 2.0, h: 1.4, pictogram: 'hand', lines: ['050271', 'Separación', 'del hueco'] });
  s2.position.set(0.82, 1.18, -0.26);
  g.add(s2);
  const s3 = signPlate({ w: 1.5, h: 0.7, pictogram: 'triangle', lines: ['050269', 'Polea rotatoria'] });
  s3.position.set(0.58, -0.25, -0.26);
  g.add(s3);
  const s4 = signPlate({ w: 1.15, h: 0.42, pictogram: 'fall', lines: ['050257', 'Caída / aplastamiento'] });
  s4.position.set(0.4, -1.05, -0.26);
  g.add(s4);

  // polea rotatoria de contexto (peligro señalizado) girando tras la zona baja
  const pulley = new THREE.Group();
  pulley.position.set(-0.95, -1.25, -0.15);
  pulley.add(cyl(0.52, 0.52, 0.2, M(0x596573, 0.4, 0.86), { rot: [Math.PI / 2, 0, 0] }, 40));
  [-0.32, -0.16, 0, 0.16, 0.32].forEach((x) => pulley.add(box(0.06, 0.98, 0.24, M(0x9aa6b4, 0.34, 0.92), { pos: [x, 0, 0] })));
  g.add(pulley);

  // las cuatro señales se destacan por turno (LED de baliza)
  const hiLed = glow(0xf5b301, 0.4);
  g.add(sphere(0.09, hiLed, { pos: [2.05, 1.85, -0.2] }, 16));
  const signMats = [s1, s2, s3, s4].map((s) => s.material);

  // regla de distancia mínima 0,5 m (DIN 4844-1)
  g.add(box(0.05, 1.1, 0.05, M(0xd9e0e7, 0.4, 0.75), { pos: [2.15, 0.4, -0.25] }));
  for (let i = 0; i < 5; i++) g.add(box(0.2, 0.03, 0.05, M(0xd9e0e7, 0.4, 0.75), { pos: [2.06, -0.1 + i * 0.25, -0.25] }));

  return {
    group: g,
    frame: { dir: [0.26, 0.14, 1], pad: 1.08, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: 'Amarilla de 1,6 mm · 148 × 148 mm', anchor: [-1.35, 1.35, -0.24], opts: { tone: 'amber', dx: -26, dy: -22 } },
      { text: '050271 · 210 × 148 mm · una por parada', anchor: [1.55, 1.95, -0.24], opts: { tone: 'teal', dx: 26, dy: -18 } },
      { text: 'Distancia mínima ≥ 0,5 m (DIN 4844-1)', anchor: [2.2, 0.98, -0.22], opts: { tone: 'plain', dx: 22, dy: -6 } },
      { text: '050269 · polea rotatoria 140 × 65 mm', anchor: [1.35, -0.25, -0.24], opts: { tone: 'plain', dx: 26, dy: 6 } },
      { text: '050257 · caída + aplastamiento 200 × 36 mm', anchor: [1.0, -1.12, -0.24], opts: { tone: 'plain', dx: 26, dy: 16 } },
    ],
    status() {
      return 'señalización de peligro · amarilla 1,6 mm';
    },
    update(dt, t) {
      pulley.rotation.z = t * 1.4;
      const active = Math.floor((t * 2) % 4);
      signMats.forEach((m, i) => {
        const target = i === active ? 0.62 : 0.2;
        m.emissiveIntensity += (target - m.emissiveIntensity) * 0.15;
      });
      hiLed.emissiveIntensity = 0.9 + 0.9 * Math.sin(t * 4);
    },
  };
}

/* ================================================================== */
/*  38 · Pegatina de desbloqueo de emergencia (pp. 175–176)            */
/* ================================================================== */

export function buildUnlockSticker() {
  const g = new THREE.Group();

  // pared y marco de puerta
  g.add(box(4.6, 4.5, 0.14, M(0x46505b, 0.86, 0.05), { pos: [0, 0, -0.55] }));
  g.add(box(5.0, 0.08, 1.8, M(0x222a34, 0.86, 0.08), { pos: [0, -2.22, -0.1] }));

  // hoja de puerta corredera (se abre al girar la llave)
  const leaf = new THREE.Group();
  leaf.position.set(0.35, 0.05, -0.25);
  leaf.add(roundedBox(3.6, 4.0, 0.14, 0.05, M(0xaeb9c6, 0.34, 0.82), {}));
  leaf.add(box(3.1, 2.5, 0.02, M(0x91a0ae, 0.26, 0.9), { pos: [0, 0.45, 0.08] }));
  g.add(leaf);

  // escudo de cerradura triangular + pegatina
  const esc = new THREE.Group();
  esc.position.set(0.95, 0.15, -0.12);
  esc.add(roundedBox(1.15, 1.15, 0.12, 0.16, M(0xb7c2ce, 0.36, 0.86), {}));
  esc.add(roundedBox(0.95, 0.95, 0.06, 0.1, M(0x4d5866, 0.45, 0.78), { pos: [0, 0, 0.07] }));
  const tri = new THREE.Shape();
  [0, 1, 2].forEach((i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    const x = Math.cos(a) * 0.27;
    const y = Math.sin(a) * 0.27;
    if (i === 0) tri.moveTo(x, y);
    else tri.lineTo(x, y);
  });
  tri.closePath();
  const triGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  const hole = new THREE.Mesh(triGeo, M(0x080c12, 0.9, 0.1));
  hole.position.set(0, 0, 0.085);
  esc.add(hole);
  esc.add(torus(0.42, 0.035, M(0xdfe5ec, 0.3, 0.92), { pos: [0, 0, 0.1] }, 10, 48));
  g.add(esc);

  // pegatina redonda Ø 80 mm + rótulo Ø 100 mm (D/GB/NL · D/FR/IT)
  const sticker = new THREE.Group();
  sticker.position.set(0.95, 1.08, -0.12);
  sticker.add(cyl(0.5, 0.5, 0.035, M(0xf4c400, 0.5, 0.1), { rot: [Math.PI / 2, 0, 0] }, 44));
  const stTxt = labelPlate('ENTRIEGELUNG · UNLOCK', 0.86, 0.16, { w: 760, h: 110, size: 40, bg: '#f4c400', fg: '#12161c', border: '#12161c', emissive: 0.2 });
  stTxt.position.set(0, -0.18, 0.03);
  sticker.add(stTxt);
  const stPic = signPlate({ w: 0.42, h: 0.42, pictogram: 'lock', lines: [], bg: '#f4c400', fg: '#12161c' });
  stPic.position.set(0, 0.14, 0.03);
  sticker.add(stPic);
  g.add(sticker);
  const refTag = labelPlate('078299 · D/GB/NL   |   080058 · D/FR/IT', 1.75, 0.19, { w: 900, h: 100, size: 38, bg: '#0e141b', border: '#f5b301' });
  refTag.position.set(0.9, -0.62, -0.1);
  g.add(refTag);

  // llave triangular de 100 mm (M5, DIN 22417) insertada y girando
  const key = new THREE.Group();
  key.position.set(0.95, 0.15, 0.02);
  const steel = M(0xd2dae3, 0.26, 0.95);
  key.add(cyl(0.085, 0.085, 0.85, steel, { pos: [0, 0, 0.45], rot: [Math.PI / 2, 0, 0] }, 24));
  key.add(cyl(0.13, 0.13, 0.12, M(0x9ea9b6, 0.36, 0.9), { pos: [0, 0, 0.88], rot: [Math.PI / 2, 0, 0] }, 24));
  key.add(cyl(0.07, 0.07, 0.62, steel, { pos: [0, 0.3, 0.92], rot: [Math.PI / 2, 0, 0] }, 20));
  key.add(cyl(0.07, 0.07, 0.62, steel, { pos: [0, -0.3, 0.92], rot: [Math.PI / 2, 0, 0] }, 20));
  key.add(cyl(0.09, 0.09, 0.42, steel, { pos: [0, 0, 0.92] }, 20));
  const headShape = new THREE.Shape();
  [0, 1, 2].forEach((i) => {
    const a = -Math.PI / 2 + (i * TAU) / 3;
    const x = Math.cos(a) * 0.3;
    const y = Math.sin(a) * 0.3;
    if (i === 0) headShape.moveTo(x, y);
    else headShape.lineTo(x, y);
  });
  headShape.closePath();
  const headGeo = new THREE.ExtrudeGeometry(headShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  headGeo.translate(0, 0, -0.05);
  const head = new THREE.Mesh(headGeo, steel);
  head.position.set(0, 0, 1.25);
  key.add(head);
  // marcador amarillo en la manija para ver el giro
  key.add(box(0.07, 0.24, 0.07, M(0xf5b301, 0.45, 0.4, { emissive: 0x6b4a00, emissiveIntensity: 0.4 }), { pos: [0, 0.65, 0.94] }));
  g.add(key);

  const st = { angle: 0 };

  return {
    group: g,
    frame: { dir: [0.26, 0.16, 1], pad: 1.08, targetOffset: [0, 0.05, 0] },
    tags: [
      { text: 'Pegatina Ø 80 mm · rótulo Ø 100 mm', anchor: [1.55, 1.45, -0.08], opts: { tone: 'amber', dx: 26, dy: -22 } },
      { text: '078299 D/GB/NL · 080058 D/FR/IT', anchor: [1.85, -0.62, -0.06], opts: { tone: 'teal', dx: 26, dy: 8 } },
      { text: 'Llave triangular 100 mm · perfil M5 (DIN 22417)', anchor: [1.55, 0.55, 1.05], opts: { tone: 'plain', dx: 26, dy: -16 } },
      { text: 'Tubo de acero sin soldadura · manija móvil', anchor: [0.35, 0.48, 1.1], opts: { tone: 'plain', dx: -26, dy: 10 } },
    ],
    status() {
      return st.angle > 0.6 ? 'llave girada · puerta desbloqueada' : 'cerradura de emergencia bloqueada';
    },
    update(dt, t) {
      const cyc = t % 7;
      let ang = 0;
      let slide = 0;
      if (cyc < 1.8) ang = 0;
      else if (cyc < 2.8) { const k = (cyc - 1.8); ang = k * (Math.PI / 2) * 0.5; slide = k > 0.5 ? (k - 0.5) * 0.4 : 0; }
      else if (cyc < 5.2) { ang = Math.PI / 2; slide = 0.25; }
      else if (cyc < 6.2) { const k = (cyc - 5.2); ang = (Math.PI / 2) * (1 - k * 0.5); slide = 0.25 * (1 - k); }
      else ang = 0;
      st.angle = ang;
      key.rotation.z = ang;
      leaf.position.x = 0.35 + slide;
      esc.position.x = 0.95 + slide;
      sticker.position.x = 0.95 + slide;
      refTag.position.x = 0.9 + slide;
    },
  };
}
