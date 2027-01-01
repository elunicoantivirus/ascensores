// Módulo 03 · Perrillos sujetacables y gaza: montaje paso a paso, tablas EN 13411-5.
import { createStage, THREE, TAU, disposeObject, prefersReducedMotion, roundedPlate } from '../engine.js';
import { viewHead, buildTable, buildSeg, icon, h, esc, num } from '../ui.js';
import { CLIPS_B, CLIPS_A, CLIPS_B_PULG, CLIPS_DIM, CLIPS_MAINT } from '../data.js';

const STEPS = [
  { n: '1', t: 'Primer perrillo', s: 'Junto a la gaza, con el puente sobre el ramal vivo. Apretar adecuadamente.' },
  { n: '2', t: 'Segundo perrillo', s: 'En el otro extremo del tramo. Apretar las tuercas un poco, no del todo.' },
  { n: '3', t: 'Resto de perrillos', s: 'Repartidos entre los dos primeros, con la separación de 6 a 8·d.' },
  { n: '4', t: 'Tensar y apretar', s: 'Tensar un poco el cable y apretar todas las tuercas al par de la tabla.' },
  { n: '5', t: 'Reapriete', s: 'Tras la primera carga, comprobar y reapretar. Reajuste periódico.' },
];

function repDiameter(label) {
  const nums = String(label).match(/\d+([.,]\d+)?/g) || ['13'];
  return parseFloat(nums[nums.length - 1].replace(',', '.'));
}

function makeRopeTexture(THREE) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#cdd6e0');
  gr.addColorStop(0.5, '#98a5b4');
  gr.addColorStop(1, '#cdd6e0');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 64);
  for (let x = -64; x < 320; x += 16) {
    g.strokeStyle = 'rgba(14,22,32,0.55)';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(x, 66);
    g.lineTo(x + 64, -2);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + 4, 66);
    g.lineTo(x + 68, -2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function mount(root) {
  root.innerHTML = `
    ${viewHead({
      num: '03',
      kicker: 'Terminales',
      title: 'Perrillos sujetacables: <em>la gaza, paso a paso</em>',
      lead: 'Una gaza con perrillos mal montada se abre o parte el cable. Aquí tienes el montaje completo en 3D: qué ramal abraza el estribo en U, dónde apoya el puente, cuántos perrillos van y con qué par se aprietan.',
      source: '4 PERRILLOS SUJETACABLES · pp. 1–3 · 4 1 PASOS UNIONALMA SOLA · NTP 155 · p. 4',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="clip-wrap">
          <canvas id="clip-canvas" aria-label="Gaza con guardacabo y perrillos sujetacables en 3D"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="clip-hud"></span>
          </div>
          <div class="stage-bottom" id="clip-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Montaje de la gaza</div><span class="pill pill--amber">Tipo B · Green Pin®</span></div>
          <div class="panel-body">
            <label class="field">
              <div class="field-label"><span>Diámetro del cable</span><output id="clip-d-out"></output></div>
              <select id="clip-d" aria-label="Diámetro del cable"></select>
            </label>
            <div class="stats" id="clip-stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"></div>
            <div class="callout callout--quiet" id="clip-rule"></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Pasos de montaje</div><span class="pill pill--teal" id="clip-step-pill">Paso 1 / 5</span></div>
          <div class="panel-body">
            <div class="steps" id="clip-steps" style="grid-template-columns:1fr"></div>
            <p class="small" id="clip-step-desc" style="color:#c9d5e2;line-height:1.5;margin-top:2px"></p>
          </div>
        </section>
      </aside>
    </div>

    <div class="two-col clip-lower" id="clip-lower" style="margin-top:20px">
      <section class="panel clip-table-panel">
        <div class="panel-head"><div class="panel-title"><i></i>Tablas del catálogo</div></div>
        <div class="panel-body">
          <div id="clip-table-seg"></div>
          <div id="clip-table-meta" style="margin-top:12px"></div>
          <div id="clip-table" style="margin-top:12px"></div>
          <p class="note" id="clip-table-note" style="margin-top:8px"></p>
        </div>
      </section>
      <div class="stack clip-side">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Reglas que no se negocian</div></div>
          <div class="panel-body stack--sm" style="display:flex;flex-direction:column;gap:10px">
            <div class="callout"><strong>Puente sobre el ramal vivo.</strong> El puente (silla) del perrillo apoya sobre el ramal que trabaja; el estribo en U abraza el ramal muerto (la punta) y las tuercas quedan del lado del ramal vivo.</div>
            <div class="callout callout--teal"><strong>Guardacabo obligatorio</strong> en ojales y gazas. La primera abrazadera va lo más cerca posible del pico del guardacabo; la separación entre abrazaderas, de 6 a 8 veces el diámetro del cable.</div>
            <div class="callout callout--red"><strong>Nunca sueldes ni calientes</strong> un perrillo para repararlo o reformarlo. Inspecciona antes de usar: marcajes legibles, sin fisuras ni desperfectos y del tamaño correcto.</div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Inspección y mantenimiento</div></div>
          <div class="panel-body">
            <div class="kv">
              <dt>Tras la primera carga</dt><dd>comprobar apriete y corregir</dd>
              <dt>Reajuste · mucho uso</dt><dd>cada 10.000 ciclos</dd>
              <dt>Reajuste · uso moderado</dt><dd>cada 20.000 ciclos</dd>
              <dt>Reajuste · poco uso</dt><dd>cada 50.000 ciclos</dd>
              <dt>Si no se conocen los ciclos</dt><dd>cada 3 / 6 / 12 meses</dd>
              <dt>Inspección visual</dt><dd>al menos cada 6 meses</dd>
            </div>
            <p class="note" style="margin-top:10px">No usar en cables de jaula de mina, cables principales de horno alto y grúa de colada, ataduras permanentes ni como terminal resistente salvo uniones puntuales.</p>
          </div>
        </section>
      </div>
    </div>`;

  /* ---------------- estado ---------------- */
  const state = {
    rowIdx: 8, // Ø 13 mm
    step: 0,
    bad: false,
    autoRotate: false,
  };

  const canvas = root.querySelector('#clip-canvas');
  const hud = root.querySelector('#clip-hud');
  const actionsEl = root.querySelector('#clip-actions');
  const selectEl = root.querySelector('#clip-d');
  const dOut = root.querySelector('#clip-d-out');
  const statsEl = root.querySelector('#clip-stats');
  const ruleEl = root.querySelector('#clip-rule');
  const stepsEl = root.querySelector('#clip-steps');
  const stepPill = root.querySelector('#clip-step-pill');
  const stepDesc = root.querySelector('#clip-step-desc');
  const tableSegHost = root.querySelector('#clip-table-seg');
  const tableHost = root.querySelector('#clip-table');
  const tableNote = root.querySelector('#clip-table-note');
  const clipLower = root.querySelector('#clip-lower');

  // opciones del selector
  CLIPS_B.rows.forEach((r, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = `Ø ${r[0]} mm · ${r[1]} perrillos · ${r[2]} mm · ${num(r[3])} N·m`;
    selectEl.appendChild(o);
  });
  selectEl.value = state.rowIdx;

  const stage = createStage(canvas, {
    fov: 36,
    position: [2.2, 4.2, 13.6],
    target: [0.7, 0.1, 0],
    floor: true,
    floorY: -1.95,
    shadow: true,
    autoRotate: state.autoRotate,
    autoRotateSpeed: 0.14,
    minRadius: 3,
    maxRadius: 70,
    exposure: 1.06,
  });

  /* ---------------- materiales compartidos ---------------- */
  const ropeTex = makeRopeTexture(THREE);
  const MAT = {
    rope: new THREE.MeshStandardMaterial({ map: ropeTex, color: 0xffffff, roughness: 0.42, metalness: 0.6 }),
    thimble: new THREE.MeshStandardMaterial({ color: 0x8f9daf, roughness: 0.26, metalness: 0.95 }),
    ubolt: new THREE.MeshStandardMaterial({ color: 0xbac5d2, roughness: 0.3, metalness: 0.92 }),
    saddle: new THREE.MeshStandardMaterial({ color: 0x5f6e80, roughness: 0.42, metalness: 0.85 }),
    nut: new THREE.MeshStandardMaterial({ color: 0xd2a63c, roughness: 0.32, metalness: 0.85 }),
    thread: new THREE.MeshStandardMaterial({ color: 0x55657a, roughness: 0.45, metalness: 0.85 }),
  };

  /* ---------------- construcción ---------------- */
  const assembly = new THREE.Group();
  stage.add(assembly);
  let clips = [];
  let g = null;
  let tags = [];
  let tweens = [];

  function cancelTweens() {
    tweens.forEach((t) => t?.cancel?.());
    tweens = [];
  }

  function computeGeo() {
    const row = CLIPS_B.rows[state.rowIdx];
    const d = repDiameter(row[0]);
    const c = d * 0.0131;
    const Rl = 5.6 * c;
    const xT = -3.3;
    const xJoin = xT + 6.2 * c;
    const xC1 = xJoin + 2.0 * c;
    const spacing = 14 * c;
    const N = row[1];
    const xLast = xC1 + (N - 1) * spacing;
    const xDeadEnd = xLast + 6.5 * c;
    const xEnd = Math.max(xLast + 15 * c, 4.4);
    return { row, d, c, Rl, xT, xJoin, xC1, spacing, N, xLast, xDeadEnd, xEnd };
  }

  function addAnchor(parent, x, y, z) {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  function buildRope(geo) {
    const { c, Rl, xT, xJoin, xDeadEnd, xEnd } = geo;
    const pts = [];
    const nTop = 26;
    for (let i = 0; i < nTop; i++) pts.push(new THREE.Vector3(xEnd - (xEnd - xJoin) * (i / nTop), c, 0));
    const nW = 10;
    for (let i = 0; i < nW; i++) {
      const t = i / nW;
      const s = t * t * (3 - 2 * t);
      pts.push(new THREE.Vector3(xJoin - (xJoin - xT) * t, c + (Rl - c) * s, 0));
    }
    const nL = 44;
    for (let i = 0; i <= nL; i++) {
      const a = Math.PI / 2 + (Math.PI * i) / nL;
      pts.push(new THREE.Vector3(xT + Rl * Math.cos(a), Rl * Math.sin(a), 0));
    }
    for (let i = 1; i < nW; i++) {
      const t = i / nW;
      const s = t * t * (3 - 2 * t);
      pts.push(new THREE.Vector3(xT + (xJoin - xT) * t, -Rl + (Rl - c) * s, 0));
    }
    const nBot = 34;
    for (let i = 0; i <= nBot; i++) pts.push(new THREE.Vector3(xJoin + (xDeadEnd - xJoin) * (i / nBot), -c, 0));

    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const tube = new THREE.TubeGeometry(curve, 420, c, 12, false);
    const uv = tube.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 130);
    uv.needsUpdate = true;
    const rope = new THREE.Mesh(tube, MAT.rope);
    rope.castShadow = true;
    rope.receiveShadow = true;
    assembly.add(rope);

    // tapas de los extremos
    const capGeo = new THREE.SphereGeometry(c, 14, 10);
    const capA = new THREE.Mesh(capGeo, MAT.rope);
    capA.position.set(xEnd, c, 0);
    const capB = new THREE.Mesh(capGeo, MAT.rope);
    capB.position.set(xDeadEnd, -c, 0);
    assembly.add(capA, capB);

    // guardacabo (media corona en la gaza)
    const Rth = Rl - 1.75 * c;
    const rt = 0.75 * c;
    const thGeo = new THREE.TorusGeometry(Rth, rt, 14, 56, Math.PI);
    thGeo.rotateZ(Math.PI / 2);
    const thimble = new THREE.Mesh(thGeo, MAT.thimble);
    thimble.position.set(geo.xT, 0, 0);
    thimble.castShadow = true;
    assembly.add(thimble);
  }

  function buildClip(c, index) {
    const z0 = c + 0.05;
    const yb = -2 * c - 0.06; // centro del codo inferior de la U
    const yTop = 2 * c + 0.44;
    const group = new THREE.Group();
    group.userData.index = index;

    // estribo en U (dos patillas + codo)
    const uGroup = new THREE.Group();
    const legH = yTop - yb;
    const legGeo = new THREE.CylinderGeometry(0.032, 0.032, legH, 10);
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, MAT.ubolt);
      leg.position.set(0, yb + legH / 2, sz * z0);
      leg.castShadow = true;
      uGroup.add(leg);
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, yTop - (2 * c + 0.06), 8), MAT.thread);
      th.position.set(0, (yTop + 2 * c + 0.06) / 2, sz * z0);
      uGroup.add(th);
    }
    const bendGeo = new THREE.TorusGeometry(z0, 0.032, 10, 20, Math.PI);
    bendGeo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0)));
    bendGeo.translate(0, yb, 0);
    const bend = new THREE.Mesh(bendGeo, MAT.ubolt);
    bend.castShadow = true;
    uGroup.add(bend);
    group.add(uGroup);

    // puente (silla) con ranuras
    const saddleGroup = new THREE.Group();
    const plate = new THREE.Mesh(roundedPlate(0.32, 2 * z0 + 0.3, 0.085, 0.06, 0.016), MAT.saddle);
    plate.rotation.x = -Math.PI / 2;
    plate.castShadow = true;
    saddleGroup.add(plate);
    // resaltes centrales que simulan las ranuras
    for (const sx of [-0.08, 0.08]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.03, 2 * z0 + 0.05), MAT.saddle);
      rib.position.set(sx, -0.05, 0);
      saddleGroup.add(rib);
    }
    const saddleBaseY = 2 * c + 0.0425 + 0.012;
    saddleGroup.position.y = saddleBaseY;
    group.add(saddleGroup);

    // arandelas y tuercas
    const nutBaseY = saddleBaseY + 0.0425 + 0.022 + 0.036;
    const nuts = [];
    const nutGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.075, 6);
    for (const sz of [-1, 1]) {
      const piv = new THREE.Group();
      piv.position.set(0, nutBaseY, sz * z0);
      const nut = new THREE.Mesh(nutGeo, MAT.nut);
      nut.castShadow = true;
      piv.add(nut);
      group.add(piv);
      nuts.push(piv);
      const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 14), MAT.ubolt);
      washer.position.set(0, saddleBaseY + 0.0425 + 0.012, sz * z0);
      saddleGroup.add(washer);
    }

    group.userData = {
      index,
      saddleGroup,
      saddleBaseY,
      nuts,
      nutBaseY,
      nutAngle: 0,
      tight: 0,
      uGroup,
      z0,
      yb,
    };
    group.position.set(0, 0, 0);
    return group;
  }

  function setTight(clip, t) {
    const u = clip.userData;
    u.tight = t;
    const lift = 1 - t;
    u.saddleGroup.position.y = u.saddleBaseY + lift * 0.075;
    u.nuts.forEach((p) => {
      p.position.y = u.nutBaseY + lift * 0.19;
    });
  }

  function spin(clip, delta) {
    const u = clip.userData;
    u.nutAngle += delta;
    u.nuts.forEach((p) => {
      p.rotation.y = u.nutAngle;
    });
  }

  function clearAssembly() {
    cancelTweens();
    tags.forEach((t) => t.remove());
    tags = [];
    clips = [];
    while (assembly.children.length) {
      const ch = assembly.children[assembly.children.length - 1];
      assembly.remove(ch);
      // no disponer los materiales compartidos, sí geometrías
      ch.traverse?.((o) => {
        if (o.isMesh) o.geometry?.dispose?.();
      });
    }
  }

  function rebuild() {
    clearAssembly();
    g = computeGeo();
    buildRope(g);
    const slotOf = (i) => (i === 0 ? 0 : i === 1 ? g.N - 1 : i - 1);
    for (let i = 0; i < g.N; i++) {
      const clip = buildClip(g.c, i);
      clip.position.x = g.xC1 + slotOf(i) * g.spacing;
      clip.visible = false;
      clips.push(clip);
      assembly.add(clip);
    }
    // etiquetas
    const { c, Rl, xT, xC1, xLast, xDeadEnd, xJoin } = g;
    tags.push(stage.addTag('Gaza con guardacabo', addAnchor(assembly, xT - Rl * 0.66, Rl * 0.78, 0), { tone: 'amber', dx: -14, dy: -24 }));
    tags.push(stage.addTag('Ramal vivo (trabaja)', addAnchor(assembly, xJoin + 0.9 * c, c + 0.16, 0), { tone: 'amber', dx: -4, dy: -6 }));
    tags.push(stage.addTag('Ramal muerto (punta)', addAnchor(assembly, xDeadEnd - 0.25 * c, -c - 0.02, 0), { tone: 'teal', dx: -36, dy: 34 }));
    if (clips[0]) {
      tags.push(stage.addTag('Puente sobre el ramal vivo', addAnchor(clips[0].userData.saddleGroup, 0, 0.06, 0.12), { tone: 'amber', dx: 10, dy: -34 }));
      tags.push(stage.addTag('Estribo en U por el ramal muerto', addAnchor(clips[0].userData.uGroup, 0, clips[0].userData.yb - clips[0].userData.z0 - 0.02, 0), { tone: 'teal', dx: 12, dy: 30 }));
    }
    frameAssembly(true);
    updatePanel();
    applyBad();
    applyStep(state.step, false);
  }

  function frameAssembly(immediate = false) {
    if (!assembly.children.length) return;
    stage.flyToObject(assembly, { pad: 1.06, dir: [0.16, 0.3, 1], immediate, targetOffset: new THREE.Vector3(0, 0.12, 0) });
  }

  /* ---------------- pasos ---------------- */
  const ORDER = () => {
    const order = [0];
    if (g.N > 1) order.push(1);
    for (let j = 2; j < g.N; j++) order.push(j);
    return order;
  };
  const visibleCountFor = (step) => (step === 0 ? 1 : step === 1 ? Math.min(2, g.N) : g.N);
  const targetTight = (i, step) => (i === 0 ? 1 : i === 1 ? (step === 1 ? 0.3 : 1) : step <= 2 ? 0.55 : 1);

  function applyStep(step, animate = true) {
    cancelTweens();
    state.step = step;
    const reduce = prefersReducedMotion();
    const order = ORDER();
    const visible = new Set(order.slice(0, visibleCountFor(step)));
    let delay = 0.05;
    clips.forEach((clip, i) => {
      const u = clip.userData;
      const show = visible.has(i);
      const was = clip.visible && (u._placed ?? false);
      const target = targetTight(i, step);
      clip.visible = show;
      if (!show) {
        u._placed = false;
        return;
      }
      const startTight = was ? u.tight : 0.04;
      const isNew = !was;
      if (!animate || reduce) {
        clip.position.y = 0;
        clip.rotation.z = 0;
        setTight(clip, target);
        if (step === 4) spin(clip, Math.PI * 1.0);
        u._placed = true;
        return;
      }
      if (isNew) {
        const d = delay;
        delay += 0.32;
        clip.position.y = 3.4;
        clip.rotation.z = (i % 2 ? -1 : 1) * 0.45;
        setTight(clip, startTight);
        tweens.push(stage.after(d, () => {
          tweens.push(stage.tween({
            from: 0, to: 1, dur: 1.05, ease: (t) => t,
            update: (k) => {
              const land = Math.min(1, k / 0.55);
              const b = 1 - Math.pow(1 - land, 3);
              const settle = land >= 1 ? Math.sin(((k - 0.55) / 0.45) * Math.PI) * 0.035 : 0;
              clip.position.y = (1 - b) * 3.4 + settle;
              clip.rotation.z = clip.userData._baseRotZ * (1 - b);
              const tk = Math.max(0, (k - 0.5) / 0.5);
              const e = tk < 0.5 ? 2 * tk * tk : 1 - Math.pow(-2 * tk + 2, 2) / 2;
              setTight(clip, startTight + (target - startTight) * e);
              spin(clip, Math.PI * 1.5 * e);
              if (k === 1) u._placed = true;
            },
          }));
        }));
        clip.userData._baseRotZ = clip.rotation.z; // rotación inicial antes de que el tween la modifique
        clip.rotation.z = clip.userData._baseRotZ;
      } else {
        clip.position.y = 0;
        clip.rotation.z = 0;
        const from = u.tight;
        const delta = step === 4 ? Math.PI * 1.25 : Math.PI * 1.5;
        tweens.push(stage.tween({
          from: 0, to: 1, dur: step === 4 ? 1.1 : 0.7, delay: delay,
          ease: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
          update: (k) => {
            setTight(clip, from + (target - from) * k);
            spin(clip, Math.PI * 1.5 * k);
          },
        }));
        if (step === 4) u._placed = true;
      }
    });
    updateStepsUI();
  }

  /* ---------------- panel ---------------- */
  function updatePanel() {
    const row = g.row;
    dOut.textContent = `Ø ${row[0]} mm`;
    const sepLo = Math.round(6 * g.d);
    const sepHi = Math.round(8 * g.d);
    statsEl.innerHTML = `
      <div class="stat stat--amber"><div class="stat-k">Nº mínimo perrillos</div><div class="stat-v">${row[1]}</div><div class="stat-s">Tipo B · EN 13411-5</div></div>
      <div class="stat"><div class="stat-k">Longitud de gaza</div><div class="stat-v">${row[2]}<small>mm</small></div><div class="stat-s">recomendada por el fabricante</div></div>
      <div class="stat stat--teal"><div class="stat-k">Par de apriete</div><div class="stat-v">${num(row[3])}<small>N·m</small></div><div class="stat-s">${num(row[4])} ft·lb</div></div>
      <div class="stat"><div class="stat-k">Separación</div><div class="stat-v" style="font-size:17px">${sepLo}–${sepHi}<small>mm</small></div><div class="stat-s">6 a 8 veces el Ø (${g.d} mm)</div></div>`;
    ruleEl.innerHTML = `<strong>Montaje correcto:</strong> el puente apoya sobre el <b>ramal vivo</b> y el estribo en U abraza el <b>ramal muerto</b>, con las tuercas del lado del ramal vivo. La primera abrazadera, pegada al pico del guardacabo.`;
    stepsEl.querySelectorAll('.step-btn').forEach((b) => {
      b.classList.toggle('is-done', Number(b.dataset.step) < state.step);
    });
    tableHost.querySelectorAll('tbody tr').forEach((tr, i) => tr.classList.toggle('is-focus', i === state.rowIdx && tableMode === 'B'));
  }

  function updateStepsUI() {
    stepsEl.querySelectorAll('.step-btn').forEach((b) => {
      const n = Number(b.dataset.step);
      b.classList.toggle('is-active', n === state.step);
      b.classList.toggle('is-done', n < state.step);
      b.setAttribute('aria-pressed', String(n === state.step));
    });
    stepPill.textContent = `Paso ${state.step + 1} / ${STEPS.length}`;
    const st = STEPS[state.step];
    const row = g.row;
    let extra = '';
    if (state.step === 3) extra = ` <b>Par: ${num(row[3])} N·m</b> (${num(row[4])} ft·lb). Antes de usar el cable, apretar una vez más.`;
    if (state.step === 4) extra = ' Tras la primera carga: comprobar y corregir. Después, cada 10.000 / 20.000 / 50.000 ciclos según el uso.';
    stepDesc.innerHTML = state.bad && state.step <= 1
      ? `<span style="color:#ff8c8c"><b>Montaje incorrecto:</b> has girado los perrillos: el puente presiona el ramal muerto y el estribo abraza el ramal vivo. Así la gaza se abre.</span>`
      : `<b>${esc(st.t)}.</b> ${esc(st.s)}${extra}`;
    const sep = Math.round(6 * g.d);
    hud.innerHTML = state.bad
      ? `<b style="color:#ff6b6b">Montaje incorrecto</b><span class="sep"></span>Ø ${esc(row[0])} mm<span class="sep"></span>Paso ${state.step + 1}/5`
      : `<b>Ø ${esc(row[0])} mm</b><span class="sep"></span>${row[1]} perrillos<span class="sep"></span>${num(row[3])} N·m<span class="sep"></span>Paso ${state.step + 1}/5`;
  }

  STEPS.forEach((st, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'step-btn';
    b.dataset.step = i;
    b.innerHTML = `<b><i>${st.n}</i>${esc(st.t)}</b><span>${esc(st.s)}</span>`;
    b.addEventListener('click', () => applyStep(i, true));
    stepsEl.appendChild(b);
  });

  /* ---------------- botones sobre la escena ---------------- */
  function makeAction(id, label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost';
    b.id = id;
    b.innerHTML = label;
    b.addEventListener('click', onClick);
    actionsEl.appendChild(b);
    return b;
  }
  const btnPrev = makeAction('clip-prev', '◀ Paso anterior', () => {
    applyStep(Math.max(0, state.step - 1), true);
  });
  const btnNext = makeAction('clip-next', 'Paso siguiente ▶', () => {
    if (state.step >= STEPS.length - 1) applyStep(0, true);
    else applyStep(state.step + 1, true);
  });
  const btnReplay = makeAction('clip-replay', `${icon('reset')} Repetir paso`, () => applyStep(state.step, true));
  const btnBad = makeAction('clip-bad', `${icon('warn')} Montaje incorrecto`, () => {
    state.bad = !state.bad;
    applyBad();
    updateStepsUI();
  });
  const btnAuto = makeAction('clip-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });

  function applyBad() {
    clips.forEach((clip) => {
      clip.rotation.x = state.bad ? Math.PI : 0;
    });
    btnBad.classList.toggle('is-on', state.bad);
    btnBad.style.borderColor = state.bad ? 'rgba(255,91,91,.7)' : '';
    btnBad.style.background = state.bad ? 'rgba(255,91,91,.22)' : '';
    updateStepsUI();
  }

  /* ---------------- selector y tablas ---------------- */
  selectEl.addEventListener('change', () => {
    state.rowIdx = Number(selectEl.value);
    rebuild();
    applyStep(Math.min(state.step, 4), true);
  });

  let tableMode = 'B';
  const tableMeta = root.querySelector('#clip-table-meta');
  const tableSeg = buildSeg({
    value: 'B',
    cls: 'seg--teal',
    ariaLabel: 'Tablas de perrillos sujetacables',
    options: [
      { value: 'B', label: 'Tipo B', sub: 'Green Pin® · tabla 1' },
      { value: 'A', label: 'Tipo A', sub: 'maleables · tabla 2' },
      { value: 'greenpin', label: 'Green Pin · dims', sub: 'pulgadas y mm · p. 4' },
      { value: 'tipoa', label: 'Tipo A · dims', sub: 'cotas y pesos · p. 4' },
      { value: 'din741', label: 'DIN 741', sub: 'E-6220 · p. 5' },
      { value: 'nf00026', label: 'NF 00026', sub: 'E-6280 · p. 6' },
      { value: 'maint', label: 'Mantenimiento', sub: 'reapriete e inspección' },
    ],
    onChange: (v) => {
      tableMode = v;
      renderTable();
    },
  });
  tableSegHost.appendChild(tableSeg);

  function renderTable() {
    clipLower.classList.toggle('is-wide', tableMode === 'greenpin' || tableMode === 'tipoa' || tableMode === 'din741' || tableMode === 'nf00026');
    tableMeta.replaceChildren();
    tableHost.replaceChildren();
    let noteHtml = '';
    if (tableMode === 'B') {
      tableHost.appendChild(buildTable(
        { cols: ['Pulgada', ...CLIPS_B.cols], rows: CLIPS_B.rows.map((r, i) => [CLIPS_B_PULG[i], ...r]) },
        { maxHeight: true, focusRow: state.rowIdx, source: '4 PERRILLOS SUJETACABLES · p. 2 · Tabla 1' }
      ));
      noteHtml = '<strong>Tabla 1 · Tipo B (Green Pin®, EN 13411-5):</strong> nº mínimo de perrillos, longitud recomendada de la gaza y par de apriete, con el Ø nominal en pulgadas y en mm. La fila resaltada es la que está montada en el simulador.';
    } else if (tableMode === 'A') {
      tableHost.appendChild(buildTable(CLIPS_A, { maxHeight: true, source: '4 PERRILLOS SUJETACABLES · p. 3 · Tabla 2' }));
      noteHtml = '<strong>Tabla 2 · Tipo A (maleables, EN 13411-5, antes DIN 1142):</strong> nº mínimo de perrillos y par de apriete. No tienen puente ranurado.';
    } else if (tableMode === 'maint') {
      const block = (title, cols, rows) => {
        const wrap = h(`<div style="margin-top:14px"><div class="mi-sub" style="margin-top:0">${esc(title)}</div></div>`);
        wrap.appendChild(buildTable({ cols, rows }, { maxHeight: true, textWrap: true }));
        tableHost.appendChild(wrap);
      };
      block('Montaje (pp. 1–2)', ['Paso', 'Qué hacer'], CLIPS_MAINT.montaje);
      block('Reapriete e inspección (pp. 2–3)', ['Momento', 'Acción'], CLIPS_MAINT.reapriete);
      const ban = h(`<div style="margin-top:14px"><div class="mi-sub" style="margin-top:0">No usar en</div><ul class="mi-notes">${CLIPS_MAINT.prohibido.map((p) => `<li>${esc(p)}</li>`).join('')}</ul><div class="callout callout--red" style="margin-top:10px">${esc(CLIPS_MAINT.nota)}</div><p class="note" style="margin-top:8px">Fuente: ${esc(CLIPS_MAINT.source)}</p></div>`);
      tableHost.appendChild(ban);
      noteHtml = '<strong>Mantenimiento (pp. 1–3):</strong> montaje, reapriete según el número de ciclos, inspección semestral mínima y usos prohibidos.';
    } else {
      const dim = CLIPS_DIM[tableMode];
      tableMeta.innerHTML = `<div class="callout callout--quiet" style="margin-bottom:10px"><strong>${esc(dim.name)}.</strong> ${esc(dim.sub)}.<br><b>Norma:</b> ${esc(dim.norm)}<br><b>Material:</b> ${esc(dim.material)}<br><b>Acabado:</b> ${esc(dim.finish)}</div>`;
      tableHost.appendChild(buildTable({ cols: dim.cols, rows: dim.rows, source: dim.source }, { maxHeight: true }));
      noteHtml = `<strong>${esc(dim.name)}:</strong> cotas a–g en milímetros y peso por cada 100 unidades, copiados literalmente de la página del catálogo. Norma: ${esc(dim.norm)}.`;
    }
    tableNote.innerHTML = noteHtml;
  }
  renderTable();

  /* ---------------- arranque ---------------- */
  rebuild();
  stage.start();

  return () => {
    cancelTweens();
    clearAssembly();
    ropeTex.dispose();
    Object.values(MAT).forEach((m) => m.dispose());
    stage.dispose();
  };
}
