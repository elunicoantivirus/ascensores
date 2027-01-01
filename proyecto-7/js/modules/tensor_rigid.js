// Rigid sockets · modelo 3D acotado de las 5 tallas R06–R15 (4 5 TENSORES.pdf).
// Las cotas del modelo salen de la tabla RIGID; es un esquema didáctico, no un plano.
import { createStage, THREE, disposeObject } from '../engine.js';
import { buildSeg, buildTable, h, esc, icon } from '../ui.js';
import { RIGID } from '../data.js';
import { M, box, cyl, torus, sphere, roundedBox, pulse } from './accesorios/models_kit2.js';

const S = 0.01; // 1 mm = 0,01 unidades de escena
const FLOOR_Y = -4.35;

const num = (v) => (typeof v === 'number' ? v : null);
const cableMid = (txt) => {
  const m = String(txt).match(/(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)/);
  if (!m) return 10;
  return (parseFloat(m[1].replace(',', '.')) + parseFloat(m[2].replace(',', '.'))) / 2;
};
const threadDia = (txt) => {
  const m = String(txt).match(/M\s*(\d+)/i);
  return m ? +m[1] : 12;
};

function buildRigidModel(row) {
  const [code, cableRange, thread, L1, L2, d1, L3, d2, L4] = row;
  const g = new THREE.Group();
  const steel = M(0xb6c1cd, 0.3, 0.9);
  const steelDark = M(0x6f7c8b, 0.42, 0.8);
  const cableMat = M(0x8f9baa, 0.36, 0.86);
  const accent = M(0xf5b301, 0.45, 0.35);
  const threadMat = M(0xd0d8e0, 0.28, 0.95);

  const H1 = L1 * S;
  const H2 = L2 * S;
  const H3 = L3 * S;
  const H4 = d2 !== '—' && L4 !== '—' ? L4 * S : 0;
  const top = H1 / 2;
  const rodR = (threadDia(thread) / 2) * S;
  const d1R = (d1 / 2) * S;
  const cabR = Math.max(0.035, (cableMid(cableRange) / 2) * S);

  // Espárrago roscado (largo L2 desde la parte superior)
  const rod = cyl(rodR, rodR, H2, threadMat, { pos: [0, top - H2 / 2, 0] }, 20);
  g.add(rod);
  // rosca visible: anillos finos
  const turns = Math.max(6, Math.round(H2 / 0.075));
  for (let i = 0; i < turns; i++) {
    const t = torus(rodR * 1.08, 0.012, threadMat, { pos: [0, top - 0.05 - i * ((H2 - 0.1) / Math.max(1, turns - 1)), 0], rot: [Math.PI / 2, 0, 0] }, 8, 22);
    g.add(t);
  }
  // Punta / tuerca de apriete superior
  g.add(cyl(rodR * 1.9, rodR * 1.9, 0.09, steelDark, { pos: [0, top - 0.02, 0] }, 6));

  // Brida / plato de apoyo (diámetro d1) en el extremo inferior del espárrago
  const plateY = top - H2;
  const plate = cyl(d1R, d1R, 0.1, steel, { pos: [0, plateY, 0] }, 36);
  g.add(plate);
  g.add(torus(d1R * 0.94, 0.022, accent, { pos: [0, plateY + 0.06, 0], rot: [Math.PI / 2, 0, 0] }, 10, 48));

  // Cuerpo rígido del terminal (largo L3)
  const bodyTop = plateY - 0.05;
  const bodyR = d1R * 0.62;
  const body = cyl(bodyR, bodyR * 0.9, H3, steelDark, { pos: [0, bodyTop - H3 / 2, 0] }, 32);
  g.add(body);
  // ranura / ventana de inspección en el cuerpo
  g.add(box(bodyR * 0.36, H3 * 0.52, 0.03, M(0x131c25, 0.4, 0.3), { pos: [0, bodyTop - H3 / 2, bodyR * 0.92] }));
  for (let i = 0; i < 3; i++) {
    g.add(torus(bodyR * 0.985, 0.016, steel, { pos: [0, bodyTop - H3 * (0.18 + i * 0.3), 0], rot: [Math.PI / 2, 0, 0] }, 8, 36));
  }

  // Tramo inferior d2 × L4 (solo R08, R10 y R13)
  let lowerEnd = bodyTop - H3;
  if (H4 > 0) {
    const r2 = (d2 / 2) * S;
    const lower = cyl(r2, r2, H4, steel, { pos: [0, lowerEnd - H4 / 2, 0] }, 28);
    g.add(lower);
    g.add(cyl(r2 * 1.18, r2 * 1.18, 0.07, accent, { pos: [0, lowerEnd - 0.03, 0] }, 28));
    lowerEnd -= H4;
  } else {
    // sin tramo inferior: reducción cónica hasta el cable
    const cone = cyl(bodyR * 0.9, cabR * 1.8, 0.42, steelDark, { pos: [0, lowerEnd - 0.21, 0] }, 28);
    g.add(cone);
    lowerEnd -= 0.42;
  }

  // Cable (diámetro medio del rango Ø cable)
  const cableLen = 2.0;
  const cableG = new THREE.Group();
  cableG.position.set(0, lowerEnd, 0);
  g.add(cableG);
  const cableMesh = cyl(cabR, cabR, cableLen, cableMat, { pos: [0, -cableLen / 2, 0] }, 20);
  cableG.add(cableMesh);
  // hilos del cable (líneas helicoidales simplificadas con anillos)
  for (let i = 0; i < 16; i++) {
    const y = -0.3 - i * (cableLen - 0.5) / 15;
    cableG.add(torus(cabR * 1.02, 0.009, M(0x5f6c7a, 0.4, 0.8), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] }, 6, 18));
  }
  // casquillo de entrada del cable
  g.add(cyl(cabR * 1.7, cabR * 1.7, 0.12, steel, { pos: [0, lowerEnd + 0.02, 0] }, 20));

  // Líneas de cota (guías finas) a la derecha del modelo
  const guides = new THREE.Group();
  g.add(guides);
  const gx = Math.max(0.42, d1R + 0.28);
  const gMat = M(0x39c6d6, 0.5, 0.2, { emissive: 0x0d3a44, emissiveIntensity: 0.6 });
  const tick = (y, len = 0.16) => guides.add(box(len, 0.014, 0.014, gMat, { pos: [gx + len / 2 - 0.02, y, 0] }));
  tick(top);
  tick(top - H2);
  tick(plateY - H3);
  tick(lowerEnd);
  guides.add(box(0.014, H2, 0.014, gMat, { pos: [gx, top - H2 / 2, 0] }));
  if (H4 > 0) {
    guides.add(box(0.014, H4, 0.014, gMat, { pos: [gx, plateY - H3 - H4 / 2, 0] }));
  } else {
    guides.add(box(0.014, H3, 0.014, gMat, { pos: [gx, plateY - H3 / 2, 0] }));
  }

  // Marcadores luminosos que recorren el eje (indicación de carga)
  const pulses = [0, 1].map(() => {
    const m = sphere(0.055, M(0xf5b301, 0.4, 0.2, { emissive: 0xf5b301, emissiveIntensity: 1.4 }), { pos: [0, top, 0.02] }, 12);
    g.add(m);
    return m;
  });

  // Placa con el código
  // (los rótulos van como etiquetas del stage; aquí solo la geometría)

  const dims = [
    { text: `L1 ${L1} mm`, anchor: [gx + 0.16, top, 0.05], opts: { tone: 'amber', dx: 10, dy: -12 } },
    { text: `L2 ${L2} mm`, anchor: [gx + 0.16, top - H2 / 2, 0.05], opts: { tone: 'teal', dx: 10, dy: 0 } },
    { text: `d1 Ø ${d1} mm`, anchor: [-d1R - 0.02, plateY, 0.14], opts: { tone: 'amber', dx: -10, dy: -4 } },
    { text: `L3 ${L3} mm`, anchor: [gx + 0.16, plateY - H3 / 2, 0.05], opts: { tone: 'teal', dx: 10, dy: 0 } },
  ];
  if (H4 > 0) {
    dims.push(
      { text: `L4 ${L4} mm`, anchor: [gx + 0.16, plateY - H3 - H4 / 2, 0.05], opts: { tone: 'teal', dx: 10, dy: 0 } },
      { text: `d2 Ø ${d2} mm`, anchor: [-(d2 / 2) * S - 0.04, plateY - H3 - H4 / 2, 0.14], opts: { tone: 'amber', dx: -10, dy: 8 } }
    );
  } else {
    dims.push({ text: 'Sin tramo inferior (d2 / L4 = —)', anchor: [-bodyR - 0.08, lowerEnd - 0.15, 0.14], opts: { tone: 'plain', dx: -10, dy: 10 } });
  }
  dims.push(
    { text: `Cable Ø ${cableRange} mm`, anchor: [0, lowerEnd - cableLen + 0.45, 0.12], opts: { tone: 'plain', dx: 12, dy: 8 } }
  );

  let acc = 0;
  return {
    group: g,
    dims,
    update(dt, t) {
      // tirón de carga: oscilación vertical muy leve y balanceo del cable
      const pull = Math.sin(t * 1.35);
      cableG.rotation.z = Math.sin(t * 0.85) * 0.035;
      cableG.rotation.x = Math.sin(t * 0.7 + 1) * 0.022;
      cableMesh.position.y = -cableLen / 2 - pull * 0.015;
      pulses[0].position.y = top - ((t * 0.55) % 1) * H2;
      pulses[1].position.y = top - H2 - ((t * 0.55 + 0.5) % 1) * Math.max(0.01, H3 + H4);
      pulses[0].visible = pulses[0].position.y > top - H2 && pulses[0].position.y < top;
      pulses[1].visible = pulses[1].position.y < plateY - 0.05 && pulses[1].position.y > lowerEnd;
      pulses.forEach((p, i) => (p.material.emissiveIntensity = 0.9 + 0.9 * pulse(t, 5, i * 1.4)));
      acc += dt;
    },
  };
}

export function mountRigid(host) {
  if (!host) return () => {};
  const cols = RIGID.cols;
  const rows = RIGID.rows;

  host.innerHTML = `
    <div class="rigid-model" id="rigid-model">
      <div class="panel-head" style="margin-top:16px"><div class="panel-title"><i></i>Modelo 3D acotado · R06–R15</div><span class="pill pill--amber">5 tallas</span></div>
      <div class="stage-wrap stage-wrap--short" id="rigid-wrap" style="margin-top:10px">
        <canvas id="rigid-canvas" aria-label="Esquema 3D acotado del rigid socket seleccionado"></canvas>
        <div class="stage-top">
          <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
          <span class="hud" id="rigid-hud"></span>
        </div>
      </div>
      <div id="rigid-seg" style="margin-top:12px"></div>
      <div id="rigid-kv" class="kv" style="margin-top:12px"></div>
      <p class="note" style="margin-top:10px">Esquema didáctico: el espárrago, la brida d1, el cuerpo L3 y el tramo inferior d2 × L4 se dibujan a escala 1:100 a partir de las cotas de la tabla. Las letras son las del catálogo; consulta la tabla para los valores exactos de cada talla. Fuente: ${esc(RIGID.source)}.</p>
    </div>`;

  const canvas = host.querySelector('#rigid-canvas');
  const hud = host.querySelector('#rigid-hud');
  const kvEl = host.querySelector('#rigid-kv');
  const segHost = host.querySelector('#rigid-seg');

  const stage = createStage(canvas, {
    fov: 34,
    position: [1.3, 1.9, 12],
    target: [0.1, 0, 0],
    floor: true,
    floorY: FLOOR_Y,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.2,
    minRadius: 3.5,
    maxRadius: 34,
    exposure: 1.07,
  });

  let state = { idx: 0, paused: false, t: 0, lastHud: '', lastHudAt: 0 };
  let current = null;

  function clearModel() {
    if (!current) return;
    current.tags.forEach((t) => t.remove());
    if (current.group.parent) disposeObject(current.group);
    current = null;
  }

  function selectRow(idx, immediate = true) {
    state.idx = Math.max(0, Math.min(rows.length - 1, idx));
    const row = rows[state.idx];
    clearModel();
    const built = buildRigidModel(row);
    const tags = built.dims.map((d) => stage.addTag(d.text, (v) => built.group.localToWorld(v.set(d.anchor[0], d.anchor[1], d.anchor[2])), d.opts || {}));
    stage.add(built.group);
    current = { ...built, tags };
    stage.flyToObject(built.group, { pad: 1.28, dir: [0.34, 0.18, 1], immediate, targetOffset: new THREE.Vector3(0.1, -0.1, 0) });

    // tabla de la talla seleccionada
    kvEl.innerHTML = cols.map((c, i) => `<dt>${esc(c)}</dt><dd>${esc(String(row[i]))}</dd>`).join('');
    state.lastHud = '';
    updateHud(true);
  }

  function updateHud(force = false) {
    const row = rows[state.idx];
    const html = `<b>${esc(row[0])} · ${esc(row[1])} · ${esc(row[2])}</b>${state.paused ? '<span class="sep"></span>en pausa' : `<span class="sep"></span>L1 ${esc(String(row[3]))} mm`}`;
    if (force || html !== state.lastHud) {
      state.lastHud = html;
      hud.innerHTML = html;
    }
  }

  const seg = buildSeg({
    value: '0',
    ariaLabel: 'Talla de rigid socket',
    options: rows.map((r, i) => ({ value: String(i), label: r[0], sub: `${r[1]} mm · ${r[2]}` })),
    onChange: (v) => selectRow(Number(v), false),
  });
  segHost.appendChild(seg);

  // botones compactos de pausa y vista
  const tools = document.createElement('div');
  tools.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px';
  const btnPause = document.createElement('button');
  btnPause.type = 'button';
  btnPause.className = 'btn btn--ghost btn--sm';
  btnPause.id = 'rigid-pause';
  btnPause.innerHTML = `${icon('pause')} Pausar`;
  btnPause.addEventListener('click', () => {
    state.paused = !state.paused;
    btnPause.classList.toggle('is-on', state.paused);
    btnPause.innerHTML = state.paused ? `${icon('play')} Reanudar` : `${icon('pause')} Pausar`;
    updateHud(true);
  });
  const btnAuto = document.createElement('button');
  btnAuto.type = 'button';
  btnAuto.className = 'btn btn--ghost btn--sm';
  btnAuto.id = 'rigid-auto';
  btnAuto.innerHTML = `${icon('reset')} Auto-rotar`;
  btnAuto.addEventListener('click', () => {
    stage.controls.autoRotate = !stage.controls.autoRotate;
    btnAuto.classList.toggle('is-on', stage.controls.autoRotate);
  });
  const btnView = document.createElement('button');
  btnView.type = 'button';
  btnView.className = 'btn btn--ghost btn--sm';
  btnView.id = 'rigid-view';
  btnView.innerHTML = `${icon('eye')} Restablecer vista`;
  btnView.addEventListener('click', () => current && stage.flyToObject(current.group, { pad: 1.28, dir: [0.34, 0.18, 1], targetOffset: new THREE.Vector3(0.1, -0.1, 0) }));
  tools.append(btnPause, btnAuto, btnView);
  host.querySelector('#rigid-wrap').after(tools);

  stage.onFrame((dt) => {
    if (!current) return;
    if (!state.paused) {
      state.t += dt;
      current.update?.(dt, state.t);
    }
    state.lastHudAt += dt;
    if (state.lastHudAt > 0.2) {
      state.lastHudAt = 0;
      updateHud(false);
    }
  });

  selectRow(0, true);
  stage.start();

  return () => {
    clearModel();
    stage.dispose();
  };
}
