// Módulo 01 · El cable de acero: generador procedural, despiece, sección 2D y notación.
import { createStage, THREE, TAU, disposeObject, prefersReducedMotion } from '../engine.js';
import { CONSTRUCTIONS, FINISHES, buildRope, ropeNotation, sectionLayout } from '../lib/rope.js';
import { viewHead, buildSeg, buildTable, icon, esc, num, h } from '../ui.js';

const CONSTR_ORDER = ['6x7', '6x19', '6x37', '8x19', '1x19', '1x7'];
// nº de capas de alambres por cordón según la construcción (capa exterior = última)
const LAYER_COUNT = { '6x7': 2, '6x19': 3, '6x37': 4, '8x19': 3, '1x19': 3, '1x7': 2 };
const CONSTR_SUB = {
  '6x7': '6 cordones · 1×7',
  '6x19': '6 cordones · 1×19S',
  '6x37': '6 cordones · 1×37',
  '8x19': '8 cordones · 1×19S',
  '1x19': 'cordón único 1×19',
  '1x7': 'cordón único 1×7',
};

const NOTATION_ROWS = [
  ['6 × 36WS', 'Nº de cordones externos × nº de alambres por cordón'],
  ['(S) Seale', 'Mismo número de alambres en ambas capas (p. ej. 1+9+9).'],
  ['(W) Warrington', 'La capa exterior alterna alambres grandes y pequeños.'],
  ['(WS) Warrington-Seale', 'Combinación de capas tipo Warrington y Seale.'],
  ['(F) Rellenado', 'Alambres finos en los huecos entre capas.'],
  ['z / s', 'Torsión de los alambres dentro del cordón: z = derecha, s = izquierda.'],
  ['Z / S', 'Torsión de los cordones en el cable: Z = derecha, S = izquierda.'],
  ['Cruzado', 'Alambres y cordones en sentido OPUESTO (sZ, zS).'],
  ['Lang', 'Alambres y cordones en el MISMO sentido (zZ, sS).'],
  ['FC', 'Alma de fibra (fibre core).'],
  ['WSC', 'Alma de cordón (wire strand core).'],
  ['IWRC', 'Alma independiente de cable: un cordón 7×7 (independent wire rope core).'],
  ['EPIWRC', 'Alma IWRC con recubrimiento plastificado extruido.'],
  ['K', 'Cordones compactados.'],
  ['A / B', 'Galvanizado clase A / clase B.'],
  ['U', 'Sin recubrir: brillante o negro.'],
  ['X', 'Inoxidable.'],
  ['1370 · 1570 · 1770 · 1960 · 2160', 'Resistencia a tracción de los alambres, en N/mm² (140–220 kg/mm²).'],
];

export function mount(root) {
  root.innerHTML = `
    ${viewHead({
      num: '01',
      kicker: 'Anatomía',
      title: 'El cable de acero, <em>por dentro</em>',
      lead: 'Un cable no es un alambre grueso: es una máquina trenzada. Alambre → cordón → cable. Cambia la construcción, el sentido de torsión, el arrollamiento y el alma, y observa cómo cambia el conjunto.',
      source: '2 CABLES · pp. 8–11 · NTP 155 · CYE 2021',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="rope-wrap">
          <canvas id="rope-canvas" aria-label="Modelo 3D interactivo de un cable de acero"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar · clic en un cordón para aislarlo</span>
            <span class="hud" id="rope-hud"></span>
          </div>
          <div class="stage-bottom" id="rope-actions"></div>
        </div>
        <div class="panel-body" style="border-top:1px solid var(--line-soft)">
          <div class="stats" id="rope-stats"></div>
        </div>
      </section>

      <aside class="panel">
        <div class="panel-head">
          <div class="panel-title"><i></i>Configurador de cable</div>
          <span class="pill pill--amber">EN 12385-2</span>
        </div>
        <div class="panel-body" id="rope-ctrl"></div>
      </aside>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head">
          <div class="panel-title"><i></i>Sección transversal</div>
          <span class="pill pill--teal" id="sec-pill"></span>
        </div>
        <div class="panel-body" style="display:flex;flex-direction:column;align-items:center;gap:12px">
          <canvas id="sec-canvas" width="680" height="680" style="width:min(100%,380px);height:auto;aspect-ratio:1" aria-label="Sección transversal 2D del cable"></canvas>
          <p class="note" id="sec-note" style="max-width:440px"></p>
        </div>
      </section>

      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Designación leída</div></div>
          <div class="panel-body">
            <div class="callout mono" id="rope-code" style="font-size:14.5px"></div>
            <p class="note" id="rope-desc" style="margin-top:10px"></p>
            <div class="callout callout--quiet" style="margin-top:12px">
              <strong>Diámetro.</strong> El Ø nominal es el de la circunferencia circunscrita a la sección (el círculo discontinuo de la izquierda). La norma solo contempla tolerancias positivas. La <em>sección útil</em> es la suma de las secciones de todos los alambres: <strong>nunca</strong> se calcula como π/4·Ø².
            </div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Cómo se lee la notación</div></div>
          <div class="panel-body" style="padding-top:10px">
            <div class="table-wrap"><table class="data" style="white-space:normal">
              <tbody>${NOTATION_ROWS.map(([k, v]) => `<tr><td style="white-space:nowrap;color:#ffc933">${esc(k)}</td><td style="font-family:var(--font);font-size:12.5px;white-space:normal;color:#b8c5d4">${esc(v)}</td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </section>
      </div>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Tipo de cordón según la notación</div></div>
        <div class="panel-body">
          ${buildTable({
    cols: ['Tipo', 'Símbolo', 'Cómo es la sección del cordón'],
    rows: [
      ['Seale', 'S', 'Alambres grandes en la capa exterior y pequeños en la interior. Buena resistencia al desgaste.'],
      ['Warrington', 'W', 'La capa exterior alterna alambres grandes y pequeños; el número exterior dobla al interior.'],
      ['Warrington-Seale', 'WS', 'Cordón de 3 o más capas combinando Warrington y Seale.'],
      ['Filler', 'F', 'Alambres finos de relleno en los huecos entre capas.'],
    ],
    source: '2 CABLES · p. 10',
  }).outerHTML}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Resistencia de los alambres</div></div>
        <div class="panel-body">
          <div class="stats" style="grid-template-columns:repeat(5,minmax(0,1fr))">
            ${[['1370', '140'], ['1570', '160'], ['1770', '180'], ['1960', '200'], ['2160', '220']].map(([n, k]) => `<div class="stat"><div class="stat-v" style="font-size:17px">${n}<small>N/mm²</small></div><div class="stat-s">${k} kg/mm²</div></div>`).join('')}
          </div>
          <p class="note" style="margin-top:12px">La calidad del acero se identifica por la resistencia a la tracción de los alambres. El acabado superficial se designa con una letra: <b>A</b> galvanizado clase A, <b>B</b> galvanizado clase B, <b>U</b> sin recubrir (brillante o negro), <b>X</b> inoxidable. Los galvanizados e inoxidables son adecuados para atmósferas corrosivas.</p>
        </div>
      </section>
    </div>`;

  /* ---------------- estado ---------------- */
  const state = {
    construction: '6x19',
    dir: 'z',
    lay: 'regular',
    core: 'iwrc',
    finish: 'galvanizado',
    explode: false,
    isolate: -1,
    focus: false,
    autoRotate: !prefersReducedMotion(),
    rope: null,
    explodeTween: null,
    tags: [],
    meshes: [],
  };

  const canvas = root.querySelector('#rope-canvas');
  const wrap = root.querySelector('#rope-wrap');
  const hud = root.querySelector('#rope-hud');
  const statsEl = root.querySelector('#rope-stats');
  const codeEl = root.querySelector('#rope-code');
  const descEl = root.querySelector('#rope-desc');
  const secCanvas = root.querySelector('#sec-canvas');
  const secPill = root.querySelector('#sec-pill');
  const secNote = root.querySelector('#sec-note');
  const actionsEl = root.querySelector('#rope-actions');

  const stage = createStage(canvas, {
    fov: 38,
    position: [4.2, 3.2, 11.5],
    target: [0, 0.1, 0],
    floor: true,
    floorY: -2.5,
    shadow: true,
    autoRotate: state.autoRotate,
    autoRotateSpeed: 0.32,
    minRadius: 4,
    maxRadius: 30,
    exposure: 1.08,
  });

  const dimMat = new THREE.MeshStandardMaterial({
    color: 0x7f8fa3,
    roughness: 0.55,
    metalness: 0.55,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
  });
  const focusDim = new THREE.MeshStandardMaterial({
    color: 0x8a99ad,
    roughness: 0.5,
    metalness: 0.6,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  /* ---------------- controles del panel lateral ---------------- */
  const ctrl = root.querySelector('#rope-ctrl');
  const isSingle = () => ['1x19', '1x7'].includes(state.construction);

  const constructionSeg = buildSeg({
    label: 'Construcción',
    cls: 'seg--grid',
    value: state.construction,
    options: CONSTR_ORDER.map((id) => ({ value: id, label: CONSTRUCTIONS[id].label, sub: CONSTR_SUB[id] })),
    onChange: (v) => {
      state.construction = v;
      state.isolate = -1;
      state.focus = false;
      if (['1x19', '1x7'].includes(v)) {
        state.lay = 'regular';
        laySeg.setValue('regular');
      }
      syncDisabled();
      syncButtons();
      rebuild(true);
    },
  });

  const dirSeg = buildSeg({
    label: 'Sentido de torsión del cable',
    cls: 'seg--teal',
    value: state.dir,
    options: [
      { value: 'z', label: 'Derecha (Z)', sub: 'giro a la derecha' },
      { value: 's', label: 'Izquierda (S)', sub: 'giro a la izquierda' },
    ],
    onChange: (v) => {
      state.dir = v;
      rebuild();
    },
  });

  const laySeg = buildSeg({
    label: 'Arrollamiento',
    value: state.lay,
    options: [
      { value: 'regular', label: 'Cruzado', sub: 'alambres opuestos' },
      { value: 'lang', label: 'Lang', sub: 'mismo sentido' },
    ],
    onChange: (v) => {
      state.lay = v;
      rebuild();
    },
  });

  const coreSeg = buildSeg({
    label: 'Alma',
    value: state.core,
    options: [
      { value: 'iwrc', label: 'IWRC', sub: 'alma metálica 7×7' },
      { value: 'fc', label: 'FC', sub: 'fibra textil' },
    ],
    onChange: (v) => {
      state.core = v;
      rebuild();
    },
  });

  const finishSeg = buildSeg({
    label: 'Acabado superficial',
    cls: 'seg--grid3',
    value: state.finish,
    options: [
      { value: 'galvanizado', label: 'Galvanizado', sub: 'clase A · zinc' },
      { value: 'brillante', label: 'Brillante', sub: 'sin recubrir' },
      { value: 'negro', label: 'Negro', sub: 'sin recubrir' },
    ],
    onChange: (v) => {
      state.finish = v;
      rebuild();
    },
  });

  const cfgNote = h('<div class="callout"></div>');
  ctrl.append(constructionSeg, dirSeg, laySeg, coreSeg, finishSeg, cfgNote);

  function syncDisabled() {
    const single = isSingle();
    laySeg.setDisabled('regular', single);
    laySeg.setDisabled('lang', single);
    laySeg.style.opacity = single ? '0.45' : '';
    laySeg.querySelector('.field-label span').textContent = single ? 'Arrollamiento (no aplica en un cordón)' : 'Arrollamiento';
    coreSeg.setDisabled('iwrc', single);
    coreSeg.setDisabled('fc', single);
    coreSeg.style.opacity = single ? '0.45' : '';
    coreSeg.querySelector('.field-label span').textContent = single ? 'Alma (no aplica en un cordón)' : 'Alma';
  }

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

  const btnAuto = makeAction('rope-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    syncButtons();
  });
  const btnExplode = makeAction('rope-explode', `${icon('cube')} Despiece`, () => {
    state.explode = !state.explode;
    setExplode(state.explode);
    syncButtons();
  });
  const btnIso = makeAction('rope-iso', `${icon('eye')} Aislar cordón`, () => {
    if (isSingle()) return;
    const n = state.rope.layout.nStr;
    state.isolate = state.isolate >= n - 1 ? -1 : state.isolate + 1;
    applyMaterials();
    drawSection();
    updateTexts();
    syncButtons();
  });
  const btnFocus = makeAction('rope-focus', `${icon('hand')} Señalar alambre`, () => {
    state.focus = !state.focus;
    rebuild();
  });
  const btnReset = makeAction('rope-reset', `${icon('reset')} Restablecer vista`, () => {
    state.isolate = -1;
    state.focus = false;
    state.explode = false;
    state.autoRotate = !prefersReducedMotion();
    stage.controls.autoRotate = state.autoRotate;
    rebuild(true);
    setExplode(false);
    toastReset();
  });

  function toastReset() {
    stage.controls.autoRotate = state.autoRotate;
  }

  function syncButtons() {
    btnAuto.classList.toggle('is-on', state.autoRotate);
    btnExplode.classList.toggle('is-on', state.explode);
    btnIso.classList.toggle('is-on', state.isolate >= 0);
    btnIso.disabled = isSingle();
    btnFocus.classList.toggle('is-on', state.focus);
    btnIso.innerHTML = state.isolate >= 0 ? `${icon('eye')} Cordón ${state.isolate + 1} aislado` : `${icon('eye')} Aislar cordón`;
  }

  /* ---------------- construcción / reconstrucción ---------------- */
  function clearRope() {
    state.explodeTween?.cancel?.();
    state.explodeTween = null;
    state.tags.forEach((t) => t.remove());
    state.tags = [];
    state.meshes = [];
    if (state.rope) {
      disposeObject(state.rope.group);
      state.rope = null;
    }
  }

  function addAnchor(parent, x, y, z) {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  function rebuild(first = false) {
    clearRope();
    const cfg = CONSTRUCTIONS[state.construction];
    const single = cfg.strands === 1;
    // nº de capas de alambres del cordón (según el tipo): capa exterior = última
    const layersLen = LAYER_COUNT[state.construction] || 3;
    const focusSpec = state.focus
      ? { strand: 0, layer: layersLen - 1, wire: 0 }
      : null;

    const rope = buildRope({
      construction: state.construction,
      lay: state.lay,
      dir: state.dir,
      core: state.core,
      finish: state.finish,
      length: 13,
      focus: focusSpec,
    });
    state.rope = rope;
    state._lastLayerCount = layersLen;

    const g = rope.group;
    g.scale.setScalar(0.64);
    g.rotation.set(0.16, Math.PI / 2 - 0.28, 0);
    stage.scene.add(g);

    // materiales originales por malla, para aislar/destacar
    rope.strandGroups.forEach((sg, i) => {
      sg.traverse((o) => {
        if (o.isMesh) state.meshes.push({ mesh: o, orig: o.material, strand: i, core: false });
      });
    });
    if (rope.coreGroup) {
      rope.coreGroup.traverse((o) => {
        if (o.isMesh) state.meshes.push({ mesh: o, orig: o.material, strand: -1, core: true });
      });
    }
    rope.focusMesh && state.meshes.push({ mesh: rope.focusMesh, orig: rope.focusMesh.material, strand: -2, core: false });

    // anclas y etiquetas
    const { Rs, rs, kS } = rope.layout;
    if (single) {
      state.tags.push(stage.addTag(`${cfg.wireName}`, addAnchor(g, 0.0, 1.04, 2.7), { tone: 'amber', dx: 10 }));
    } else {
      const ph = Math.PI / 6 + kS * 2.7;
      const rA = Rs + rs * 0.95;
      state.tags.push(stage.addTag(`Cordón · ${cfg.wires} alambres`, addAnchor(rope.strandGroups[0], rA * Math.cos(ph), rA * Math.sin(ph), 2.7), { tone: 'amber', dx: 12 }));
      if (rope.coreGroup) {
        const core = state.core === 'iwrc' ? 'Alma IWRC · 7×7' : 'Alma FC · fibra';
        state.tags.push(stage.addTag(core, addAnchor(rope.coreGroup, 0, rope.layout.coreR * 0.55, -3.4), { tone: 'teal', dx: 12, dy: 6 }));
      }
    }
    if (state.focus && rope.focusMesh) {
      rope.focusMesh.geometry.computeBoundingBox();
      const c = rope.focusMesh.geometry.boundingBox.getCenter(new THREE.Vector3());
      state.tags.push(stage.addTag('Alambre señalado', addAnchor(rope.focusMesh, c.x, c.y, 1.6), { tone: 'amber', dx: 14, dy: -10 }));
    }

    if (first) {
      stage.controls.flyTo(new THREE.Vector3(1.2, 3.0, 12.2), new THREE.Vector3(0, 0.15, 0), { immediate: true });
    }

    applyMaterials();
    if (state.explode) setExplode(true, true);
    updateTexts();
    drawSection();
    syncButtons();
  }

  /* ---------------- despiece animado ---------------- */
  function setExplode(on, immediate = false) {
    const rope = state.rope;
    if (!rope) return;
    state.explodeTween?.cancel?.();
    const groups = rope.strandGroups;
    if (rope.layout.single) return;
    const apply = (v) => {
      groups.forEach((sg) => {
        const a = sg.userData.baseAngle ?? 0;
        sg.position.set(Math.cos(a) * v, Math.sin(a) * v, 0);
      });
    };
    const target = on ? rope.layout.rs * 2.2 : 0;
    const start = groups[0]?.position.length() || 0;
    if (immediate || prefersReducedMotion() || Math.abs(target - start) < 1e-4) {
      apply(target);
      return;
    }
    state.explodeTween = stage.tween({
      from: 0, to: 1, dur: 0.65, ease: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      update: (k) => apply(start + (target - start) * k),
    });
  }

  /* ---------------- materiales: aislar / señalar ---------------- */
  function applyMaterials() {
    const rope = state.rope;
    if (!rope) return;
    const iso = rope.layout.single ? -1 : state.isolate;
    const focus = state.focus;
    for (const m of state.meshes) {
      if (m.strand === -2) {
        m.mesh.visible = focus;
        m.mesh.material = m.orig;
        continue;
      }
      let mat = m.orig;
      if (focus) mat = iso >= 0 && m.strand === iso ? m.orig : focusDim;
      else if (iso >= 0 && m.strand !== iso) mat = dimMat;
      m.mesh.material = mat;
      m.mesh.castShadow = mat === m.orig;
    }
    // con el foco activado, el alambre resaltado debe quedar por encima
    if (rope.focusMesh) {
      rope.focusMesh.material.depthTest = true;
      rope.focusMesh.renderOrder = 2;
    }
  }

  /* ---------------- textos y estadísticas ---------------- */
  function updateTexts() {
    const rope = state.rope;
    if (!rope) return;
    const cfg = CONSTRUCTIONS[state.construction];
    const single = rope.layout.single;
    const note = ropeNotation({ construction: state.construction, lay: state.lay, dir: state.dir, core: state.core });
    const iso = state.isolate >= 0 && !single ? ` · cordón ${state.isolate + 1} aislado` : '';
    const foc = state.focus ? ' · alambre señalado' : '';
    hud.innerHTML = `<b>${esc(note.split(' – ')[0])}</b><span class="sep"></span>${esc(cfg.kind)}${state.core === 'fc' && !single ? ' · alma FC' : ''}${iso}${foc}`;

    codeEl.textContent = note;
    descEl.textContent = `${cfg.kind} ${single ? '' : state.lay === 'lang' ? 'de arrollamiento Lang' : 'de arrollamiento cruzado'}. ${cfg.note}`;

    cfgNote.innerHTML = `<strong>${esc(cfg.label)}</strong> — ${esc(cfg.note)}`;

    // sección metálica
    const sec = sectionLayout({ construction: state.construction, lay: state.lay, dir: state.dir, core: state.core });
    const metal = sec.wires.filter((w) => w.kind !== 'fiber').reduce((a, w) => a + w.r * w.r, 0);
    const coreName = single ? '—' : state.core === 'iwrc' ? 'IWRC 7×7' : 'FC fibra';
    statsEl.innerHTML = `
      <div class="stat stat--amber"><div class="stat-k">Alambres</div><div class="stat-v">${rope.wireCount}</div><div class="stat-s">${single ? 'en un cordón único' : `en ${cfg.strands} cordones${state.core === 'iwrc' && !single ? ' + alma 7×7' : ''}`}</div></div>
      <div class="stat"><div class="stat-k">Cordones externos</div><div class="stat-v">${cfg.strands}</div><div class="stat-s">${esc(cfg.label)}</div></div>
      <div class="stat stat--teal"><div class="stat-k">Alma</div><div class="stat-v" style="font-size:18px">${coreName}</div><div class="stat-s">${single ? 'cordón único' : state.core === 'iwrc' ? 'soporte metálico independiente' : 'fibra textil'}</div></div>
      <div class="stat"><div class="stat-k">Sección metálica</div><div class="stat-v">${num(metal * 100, 0)}<small>% de π/4·Ø²</small></div><div class="stat-s">estimación geométrica del modelo</div></div>`;

    secPill.textContent = `${cfg.label} · ${single ? (state.dir === 'z' ? 'Z' : 'S') : state.dir === 'z' ? (state.lay === 'lang' ? 'zZ' : 'sZ') : (state.lay === 'lang' ? 'sS' : 'zS')}`;
    secNote.innerHTML = state.focus
      ? 'El <b style="color:#ffc933">alambre en ámbar</b> es un alambre de la capa exterior del cordón 0, dibujado aparte en la escena 3D.'
      : single
        ? 'Cordón único: los alambres se enrollan en capas helicoidales alrededor del alambre central. No hay alma ni cordones externos.'
        : 'Cada cordón es a su vez un pequeño cable. El alma (centro) sostiene los cordones; en IWRC son otros 7 cordones de 7 alambres.';
  }

  /* ---------------- sección 2D ---------------- */
  function drawSection() {
    const ctx = secCanvas.getContext('2d');
    if (!ctx) return;
    const W = secCanvas.width;
    const H = secCanvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = W * 0.395;
    ctx.clearRect(0, 0, W, H);

    const bg = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.35);
    bg.addColorStop(0, '#0e1722');
    bg.addColorStop(1, '#070b11');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // rejilla tenue
    ctx.strokeStyle = 'rgba(120,150,180,0.07)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (R * i) / 5, 0, TAU);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.02, 0, TAU);
    ctx.fillStyle = 'rgba(10,17,26,0.9)';
    ctx.fill();

    const sec = sectionLayout({ construction: state.construction, lay: state.lay, dir: state.dir, core: state.core });
    const fin = FINISHES[state.finish];
    const base = new THREE.Color(fin.color);
    const toRgb = (c, mul = 1) => `rgb(${Math.round(Math.min(1, c.r * mul) * 255)},${Math.round(Math.min(1, c.g * mul) * 255)},${Math.round(Math.min(1, c.b * mul) * 255)})`;
    const iso = state.rope?.layout.single ? -1 : state.isolate;

    for (const w of sec.wires) {
      const x = cx + w.x * R;
      const y = cy - w.y * R;
      const rr = Math.max(1.4, w.r * R);
      let alpha = 1;
      if (iso >= 0 && w.kind === 'wire' && w.strand !== iso) alpha = 0.16;
      if (state.focus) alpha *= w.kind === 'fiber' ? 0.35 : 0.42;

      ctx.globalAlpha = alpha;
      if (w.kind === 'fiber') {
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, TAU);
        ctx.fillStyle = '#6e5c44';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const isFocus = state.focus && w.kind === 'wire' && w.strand === 0 && w.layer === (LAYER_COUNT[state.construction] || 3) - 1 && w.wire === 0;
        const grad = ctx.createRadialGradient(x - rr * 0.35, y - rr * 0.35, rr * 0.1, x, y, rr);
        const mul = w.kind === 'core' ? 0.72 : 1;
        grad.addColorStop(0, isFocus ? '#fff3c4' : toRgb(base, 1.18 * mul));
        grad.addColorStop(0.55, isFocus ? '#f5b301' : toRgb(base, 0.92 * mul));
        grad.addColorStop(1, toRgb(base, 0.48 * mul));
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, TAU);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = Math.max(1, rr * 0.09);
        ctx.strokeStyle = 'rgba(4,8,12,0.85)';
        ctx.stroke();
        if (isFocus) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffd24d';
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // circunferencia circunscrita (Ø nominal)
    ctx.beginPath();
    ctx.setLineDash([9, 7]);
    ctx.arc(cx, cy, R * 1.02, 0, TAU);
    ctx.strokeStyle = '#f5b301';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // eje
    ctx.strokeStyle = 'rgba(147,164,184,0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(cx - R * 1.16, cy);
    ctx.lineTo(cx + R * 1.16, cy);
    ctx.moveTo(cx, cy - R * 1.16);
    ctx.lineTo(cx, cy + R * 1.16);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#f5b301';
    ctx.font = '600 21px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Ø nominal · circunferencia circunscrita', cx, H - 22);
    ctx.fillStyle = '#93a4b8';
    ctx.font = '500 17px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('sección del cable (esquema)', 18, 30);
  }

  /* ---------------- selección con el ratón ---------------- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || isSingle() || state.focus) {
      down = null;
      return;
    }
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      down = null;
      return;
    }
    down = null;
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, stage.camera);
    const targets = [];
    state.rope.strandGroups.forEach((sg) => sg.traverse((o) => o.isMesh && targets.push(o)));
    const hits = raycaster.intersectObjects(targets, false);
    if (!hits.length) return;
    let obj = hits[0].object;
    let idx = -1;
    while (obj && idx < 0) {
      if (obj.userData && obj.userData.index != null) idx = obj.userData.index;
      obj = obj.parent;
    }
    if (idx >= 0) {
      state.isolate = state.isolate === idx ? -1 : idx;
      applyMaterials();
      drawSection();
      updateTexts();
      syncButtons();
    }
  });

  /* ---------------- arranque ---------------- */
  syncDisabled();
  rebuild(true);
  stage.start();

  return () => {
    clearRope();
    dimMat.dispose();
    focusDim.dispose();
    stage.dispose();
  };
}
