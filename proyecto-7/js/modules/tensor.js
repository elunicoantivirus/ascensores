// Módulo 04 · Tensores amarracables: TS-10, TS-13, TS-8/AFL, rigid sockets y eficacia de terminales.
import { createStage, THREE, TAU, prefersReducedMotion, disposeObject } from '../engine.js';
import { viewHead, buildTable, buildSeg, buildSlider, icon, h, esc, num } from '../ui.js';
import { TENSORES, SPRING, RIGID, TERMINALS } from '../data.js';
import { mountRigid } from './tensor_rigid.js';

const S = 0.02; // 1 mm del plano = 0,02 unidades de escena
const FLOOR_Y = -1.55;

const MODELS = {
  TS10: {
    id: 'TS10', total: 432, Lc: 172, H: 57.5, rodD: 16.2, thread: 'M-18', cableD: 11, threaded: 100,
    spring: false, plateX: 352, washerX: 363, nut1: 373, nut2: 392, pin1: 408, pin2: 424,
    nutR: 0.325, nutLen: 0.29, washerR: 0.41, decal: 'TS-10 · M-18',
    explode: { rope: -1.85, cazoleta: -0.95, rod: 0, washer: 0.5, nuts: 1.05, pins: 1.6 },
  },
  TS13: {
    id: 'TS13', total: 505, Lc: 200, H: 57.5, rodD: 18.2, thread: 'M-20', cableD: 13.5, threaded: 100,
    spring: false, plateX: 423, washerX: 434, nut1: 444, nut2: 464, pin1: 481, pin2: 496,
    nutR: 0.36, nutLen: 0.32, washerR: 0.455, decal: 'TS-13 · M-20',
    explode: { rope: -2.05, cazoleta: -1.05, rod: 0, washer: 0.55, nuts: 1.15, pins: 1.75 },
  },
  TS8: {
    id: 'TS8', total: 485, Lc: 155, H: 46.8, rodD: 12.6, thread: 'M-14', cableD: 8.5, threaded: 100,
    spring: true, plateX: 402, washerX: 414, nut1: 424, nut2: 442, pin1: 459, pin2: 477,
    nutR: 0.275, nutLen: 0.26, washerR: 0.34, decal: 'TS-8/AFL · M-14',
    springStart: 190, casquilloX: 165,
    explode: { rope: -2.35, cazoleta: -1.45, rod: 0, bushing: -0.85, guideL: -0.3, spring: 0.3, tube: 0.9, guideR: 1.45, washer: 2.05, nuts: 2.55, pins: 3.05 },
  },
};

/* ------------------------------------------------------------------ */
/*  Utilidades geométricas                                              */
/* ------------------------------------------------------------------ */

function ropeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#cbd5df');
  gr.addColorStop(0.5, '#93a1b0');
  gr.addColorStop(1, '#cbd5df');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 64);
  for (let x = -64; x < 320; x += 16) {
    g.strokeStyle = 'rgba(14,22,32,0.58)';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(x, 66);
    g.lineTo(x + 64, -2);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.26)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + 4, 66);
    g.lineTo(x + 68, -2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeDecal(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  const [a, b] = text.split(' · ');
  g.font = '900 64px Arial, Helvetica, sans-serif';
  g.fillStyle = 'rgba(18,28,40,0.82)';
  g.textBaseline = 'middle';
  g.fillText(a, 14, 54);
  const w = g.measureText(a).width;
  g.font = '700 30px Arial, Helvetica, sans-serif';
  g.fillStyle = 'rgba(30,46,64,0.72)';
  g.fillText(b || '', 30 + w, 58);
  g.fillRect(14, 92, 484, 4);
  g.font = '700 20px Arial, Helvetica, sans-serif';
  g.fillStyle = 'rgba(30,46,64,0.62)';
  g.fillText('UNE-EN 81-1 (9.2.3) · ZINCADO', 14, 112);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundedRectShape(w, h, r) {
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

/** Canal de la polea / tambor: no aplica. Perfil lateral de la cazoleta según el plano de la ficha. */
function makeCazoletaGeometry(M) {
  const l = M.Lc * S;
  const h = M.H * S;
  const rodR = (M.rodD * S) / 2;
  const rody = -0.36 * h;
  const top = h / 2;
  const bot = -h / 2;
  const leftTop = bot + 0.58 * h;
  const neckTop = rody + rodR + 0.012;
  const shape = new THREE.Shape();
  shape.moveTo(-l / 2, bot);
  shape.lineTo(-l / 2, leftTop);
  shape.lineTo(-0.05 * l, top);
  shape.quadraticCurveTo(0.2 * l, top, 0.33 * l, neckTop);
  shape.lineTo(l / 2, neckTop);
  shape.lineTo(l / 2, bot);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.82,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 3,
    curveSegments: 22,
  });
  geo.translate(0, 0, -0.41);
  geo.computeVertexNormals();
  return geo;
}

function makeSpringGeometry(length, outerR, wireR, turns) {
  const pts = [];
  const steps = Math.round(turns * 26);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = TAU * turns * t;
    // extremos cerrados: las primeras y últimas espiras reducen el radio
    let rad = outerR - wireR;
    const end = 0.035;
    if (t < end) rad *= 0.72 + 0.28 * (t / end);
    else if (t > 1 - end) rad *= 0.72 + 0.28 * ((1 - t) / end);
    pts.push(new THREE.Vector3(length * 0.02 + length * 0.96 * t, Math.cos(ang) * rad, Math.sin(ang) * rad));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  return new THREE.TubeGeometry(curve, steps, wireR, 7, false);
}

function cylBetween(a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function makeCotterPin(rodR, mat) {
  const g = new THREE.Group();
  const R = 0.068;
  const t = 0.022;
  const eyeY = rodR + 0.11;
  const eye = new THREE.Mesh(new THREE.TorusGeometry(R, t, 7, 18), mat);
  eye.position.set(0, eyeY, 0);
  g.add(eye);
  const top = eyeY - R;
  g.add(cylBetween(new THREE.Vector3(0, top, 0), new THREE.Vector3(0.015, -rodR - 0.2, 0.085), t, mat));
  g.add(cylBetween(new THREE.Vector3(0, top, 0), new THREE.Vector3(-0.015, -rodR - 0.15, -0.095), t, mat));
  return g;
}

/* ------------------------------------------------------------------ */
/*  Montaje                                                             */
/* ------------------------------------------------------------------ */

export function mount(root, ctx) {
  const modelOptions = [
    { value: 'TS10', label: 'TS-10', sub: 'cable 10–12 · M-18' },
    { value: 'TS13', label: 'TS-13', sub: 'cable 13–14 · M-20' },
    { value: 'TS8', label: 'TS-8/AFL', sub: 'cable 8–9 · M-14 · muelle' },
  ];

  const termHTML = TERMINALS.groups.map((grp) => `
    <div style="margin-top:4px">
      <div style="font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--dim);margin-bottom:8px">${esc(grp.name)}</div>
      <div style="display:flex;flex-direction:column;gap:7px">
        ${grp.items.map(([name, pct]) => {
          const col = pct >= 100 ? 'linear-gradient(90deg,#2b8f61,#4fd18b)' : pct >= 90 ? 'linear-gradient(90deg,#c28b00,#f5b301)' : pct >= 80 ? 'linear-gradient(90deg,#248795,#39c6d6)' : 'linear-gradient(90deg,#b83a3a,#ff5b5b)';
          return `<div style="display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:10px;align-items:center">
            <div style="min-width:0">
              <div style="font-size:12.5px;color:#cfdae6;line-height:1.3;margin-bottom:3px">${esc(name)}</div>
              <div class="bar-meter" style="height:6px"><i style="width:${pct}%;background:${col}"></i></div>
            </div>
            <span class="mono" style="font-size:12px;font-weight:700;text-align:right;color:${pct >= 100 ? 'var(--green)' : pct >= 90 ? 'var(--amber)' : pct >= 80 ? 'var(--teal)' : 'var(--red)'}">${pct} %</span>
          </div>`;
        }).join('')}
      </div>
    </div>`).join('');

  root.innerHTML = `
    ${viewHead({
      num: '04',
      kicker: 'Suspensión',
      tone: 'teal',
      title: 'Tensores amarracables: <em>sujetar, tensar y aflojar</em>',
      lead: 'El cable de ascensor no se ata: se muerde con una cuña dentro de una cazoleta y se tensa con un espárrago roscado. Aquí tienes los tres tensores de las fichas Geham —TS-10, TS-13 y TS-8/AFL con muelle— pieza a pieza, con sus cotas reales.',
      source: '4 2 TENSOR 1 · 4 3 TENSOR 2 · 4 4 TENSOR 3 · 4 5 TENSORES · 2 CABLES · p. 15',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="tensor-wrap">
          <canvas id="tensor-canvas" aria-label="Modelo 3D de un tensor amarracable de ascensor"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="tensor-hud"></span>
          </div>
          <div class="stage-bottom" id="tensor-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Modelo y características</div><span class="pill pill--amber" id="tensor-ficha-pill"></span></div>
          <div class="panel-body">
            <div id="tensor-model-seg"></div>
            <div class="kv" id="tensor-ficha" style="margin-top:14px"></div>
            <div id="tensor-spring-ctrl"></div>
            <div id="tensor-stats"></div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Lista de piezas</div><span class="pill pill--teal">Toca para aislar</span></div>
          <div class="panel-body">
            <div class="parts" id="tensor-parts" style="max-height:330px;overflow:auto;padding-right:2px"></div>
            <p class="note">Cotas en mm según el plano del fabricante. El modelo 3D respeta proporciones y disposición; los radios de tuercas y pasadores se han simplificado para que se lean bien.</p>
          </div>
        </section>
      </aside>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Rigid sockets · terminales rígidos</div><span class="pill pill--teal">EN 81-1 · EN 81-20</span></div>
        <div class="panel-body">
          <div id="tensor-rigid"></div>
          <p class="note" style="margin-top:10px">${esc(RIGID.desc)}</p>
          <div id="tensor-rigid-model"></div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Eficacia de los terminales</div><span class="pill">% de la CRM</span></div>
        <div class="panel-body" style="display:flex;flex-direction:column;gap:14px">
          ${termHTML}
          <p class="note">${esc(TERMINALS.desc)} Fuente: ${esc(TERMINALS.source)}.</p>
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Muelle de compresión del TS-8/AFL</div><span class="pill pill--amber">DIN 17223-B</span></div>
        <div class="panel-body">
          <div id="tensor-spring-table"></div>
          <p class="note" style="margin-top:10px">Material DIN 17223-B (EN 10270-1 «SM»). Tensión máxima admisible en grupos A y B: 71 kg/mm². La tensión admisible incluye un factor de seguridad de 1,20. Tolerancias según DIN 2095, grado de calidad medio.</p>
        </div>
      </section>
      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Cómo trabaja la cazoleta</div></div>
          <div class="panel-body">
            <div class="callout"><strong>Cuña + cazoleta = agarre por cuña.</strong> El cable rodea la cuña de aluminio y entra en la cazoleta. Cuanto más tira el cable, más se clava la cuña en el alojamiento cónico y más fuerte sujeta. El espárrago transmite esa fuerza al bastidor a través de la arandela y las dos tuercas.</div>
            <div class="callout callout--teal"><strong>El tensor no es un eslabón cualquiera.</strong> Las fichas declaran conformidad con UNE-EN 81-1 (9.2.3): cazoleta de chapa decapada DD11, espárrago calibrado ST52 roscado por laminación, soldadura robotizada y zincado electrolítico.</div>
            <div class="callout callout--red"><strong>Seguridad:</strong> los pasadores de aletas (2 uds.) impiden que las tuercas se suelten. En el TS-8/AFL, el muelle de compresión trabaja con flechas de hasta 64 mm (grupo A) o 72 mm (grupo B): nunca debe comprimirse hasta espiras en bloque.</div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Qué mide cada letra</div></div>
          <div class="panel-body">
            <div class="kv">
              <dt>DD11</dt><dd>chapa decapada (cazoleta)</dd>
              <dt>ST52</dt><dd>acero de construcción (espárrago)</dd>
              <dt>DIN 125</dt><dd>arandela plana</dd>
              <dt>DIN 934</dt><dd>tuerca hexagonal</dd>
              <dt>DIN 94</dt><dd>pasador de aletas 3×35</dd>
              <dt>M-18 / M-20 / M-14</dt><dd>rosca métrica del espárrago</dd>
            </div>
          </div>
        </section>
      </div>
    </div>`;

  /* ---------------- estado ---------------- */
  const state = {
    model: 'TS10',
    springGroup: 'A',
    deflection: 0,
    explode: 0,
    explodeTarget: 0,
    tighten: 0,
    tightenTarget: 0,
    selectedPart: null,
    autoRotate: false,
    M: null,
  };

  const canvas = root.querySelector('#tensor-canvas');
  const hud = root.querySelector('#tensor-hud');
  const actionsEl = root.querySelector('#tensor-actions');
  const modelSegHost = root.querySelector('#tensor-model-seg');
  const fichaPill = root.querySelector('#tensor-ficha-pill');
  const fichaEl = root.querySelector('#tensor-ficha');
  const springCtrlHost = root.querySelector('#tensor-spring-ctrl');
  const statsEl = root.querySelector('#tensor-stats');
  const partsEl = root.querySelector('#tensor-parts');

  root.querySelector('#tensor-rigid').appendChild(buildTable(RIGID, { source: RIGID.source }));
  root.querySelector('#tensor-spring-table').appendChild(buildTable(SPRING, { maxHeight: true, source: SPRING.source }));
  const cleanupRigid = mountRigid(root.querySelector('#tensor-rigid-model'));

  const stage = createStage(canvas, {
    fov: 34,
    position: [1.6, 2.6, 19],
    target: [0, -0.25, 0],
    floor: true,
    floorY: FLOOR_Y,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.14,
    minRadius: 4,
    maxRadius: 60,
    exposure: 1.07,
  });

  /* ---------------- materiales y pivotes de escena ---------------- */
  function makeMat(color, roughness, metalness, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  }

  // raíz de piezas (la que se encuadra) y soporte fijo
  const partsRoot = new THREE.Group();
  stage.add(partsRoot);

  // soporte fijo: haz con agujero y pie (el agujero coincide con el eje del espárrago)
  const bracketMat = makeMat(0x263445, 0.62, 0.65);
  const bracketGroup = new THREE.Group();
  {
    const w = 1.5;
    const yTop = 0.86;
    const yBot = -1.3;
    const r = 0.12;
    const x0 = -w / 2;
    const x1 = w / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x0 + r, yBot);
    shape.lineTo(x1 - r, yBot);
    shape.quadraticCurveTo(x1, yBot, x1, yBot + r);
    shape.lineTo(x1, yTop - r);
    shape.quadraticCurveTo(x1, yTop, x1 - r, yTop);
    shape.lineTo(x0 + r, yTop);
    shape.quadraticCurveTo(x0, yTop, x0, yTop - r);
    shape.lineTo(x0, yBot + r);
    shape.quadraticCurveTo(x0, yBot, x0 + r, yBot);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.205, 0, TAU, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 22 });
    geo.translate(0, 0, -0.13);
    geo.computeVertexNormals();
    const plate = new THREE.Mesh(geo, bracketMat);
    plate.rotation.y = Math.PI / 2;
    plate.castShadow = true;
    plate.receiveShadow = true;
    bracketGroup.add(plate);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 2.1), bracketMat);
    foot.position.set(0, FLOOR_Y + 0.07, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    bracketGroup.add(foot);
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.5, 0.62), bracketMat);
    gusset.position.set(0, FLOOR_Y + 0.36, -0.78);
    gusset.rotation.x = 0.0;
    bracketGroup.add(gusset);
  }
  stage.add(bracketGroup);

  /* ---------- estado de la escena ---------- */
  let built = null; // { M, groups, parts, partMeshes, tags, springMesh, ... }
  let bracketTag = null;

  /* ------------------------------------------------------------------ */
  /*  Construcción del modelo                                             */
  /* ------------------------------------------------------------------ */

  function clearModel() {
    if (built) {
      built.tags.forEach((t) => t.handle.remove());
      built = null;
    }
    if (bracketTag) {
      bracketTag.remove();
      bracketTag = null;
    }
    while (partsRoot.children.length) {
      disposeObject(partsRoot.children[0]);
    }
  }

  function registerPart(partMeshes, n, obj) {
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.userData.part = n;
      o.userData.baseOpacity = o.material.opacity;
      o.userData.baseTransparent = !!o.material.transparent;
      if (o.material.emissive) {
        o.userData.baseEmissive = o.material.emissive.getHex();
        o.userData.baseEmissiveI = o.material.emissiveIntensity;
      }
      (partMeshes[n] ||= []).push(o);
    });
    return obj;
  }

  function addPartMeshes(partMeshes, n, ...meshes) {
    meshes.forEach((m) => registerPart(partMeshes, n, m));
  }

  function buildModel() {
    clearModel();
    state.explode = 0;
    state.explodeTarget = 0;
    state.tighten = 0;
    state.tightenTarget = 0;
    state.deflection = 0;
    state.selectedPart = null;
    if (btnExplode) {
      btnExplode.classList.remove('is-on');
      btnExplode.innerHTML = `${icon('cube')} Despiezar`;
    }
    if (btnTighten) {
      btnTighten.classList.remove('is-on');
      btnTighten.innerHTML = `${icon('reset')} Apretar tuercas`;
    }
    partsEl.querySelectorAll('.part').forEach((b) => b.classList.remove('is-on'));

    const M = MODELS[state.model];
    state.M = M;
    const T = (mm) => (mm - M.total / 2) * S;
    const h = M.H * S;
    const rodR = (M.rodD * S) / 2;
    const rody = -0.36 * h;
    const sdata = M.spring ? SPRING.numeric[state.springGroup] : null;
    const partMeshes = {};
    const context = [];
    const tags = [];
    const groups = {};
    const nutPivots = [];

    function mkGroup(name, baseX = 0, baseY = 0, explodeX = 0, opts = {}) {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(baseX, baseY, 0);
      partsRoot.add(g);
      const info = { g, baseX, baseY, explodeX, tighten: false, ...opts };
      groups[name] = info;
      return info;
    }

    const rodPartNo = M.spring ? 8 : 3;
    const washerPartNo = M.spring ? 7 : 4;
    const nutPartNo = M.spring ? 9 : 5;
    const pinPartNo = M.spring ? 10 : 6;

    /* ---------- 1 · cuña de aluminio + cable de muestra ---------- */
    const ropeInfo = mkGroup('rope', 0, 0, M.explode.rope, { tighten: true });
    const cableR = (M.cableD * S * 1.04) / 2;
    const xW = T(0) - 0.58;
    const yW = 0.02;
    const rLoop = 0.43;
    {
      const tex = ropeTexture();
      const ropeMat = makeMat(0xffffff, 0.42, 0.62, { map: tex });
      const pts = [];
      const xFar = xW - 2.55;
      pts.push(new THREE.Vector3(xFar, yW + rLoop, 0));
      pts.push(new THREE.Vector3(xW - 1.2, yW + rLoop, 0));
      pts.push(new THREE.Vector3(xW - 0.25, yW + rLoop, 0));
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI / 2 - (Math.PI * i) / 14;
        pts.push(new THREE.Vector3(xW + Math.cos(a) * rLoop, yW + Math.sin(a) * rLoop, 0));
      }
      pts.push(new THREE.Vector3(xW - 0.25, yW - rLoop, 0));
      pts.push(new THREE.Vector3(xW - 1.2, yW - rLoop, 0));
      pts.push(new THREE.Vector3(xW - 2.05, yW - rLoop, 0));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      const tube = new THREE.TubeGeometry(curve, 150, cableR, 10, false);
      const uv = tube.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 70);
      uv.needsUpdate = true;
      const ropeMesh = new THREE.Mesh(tube, ropeMat);
      ropeMesh.castShadow = true;
      ropeMesh.receiveShadow = true;
      ropeInfo.g.add(ropeMesh);
      context.push(ropeMesh);
      const capGeo = new THREE.SphereGeometry(cableR, 12, 8);
      const cap = new THREE.Mesh(capGeo, ropeMat);
      cap.position.set(xW - 2.05, yW - rLoop, 0);
      ropeInfo.g.add(cap);
      context.push(cap);

      // cuña de aluminio (bloque trapezoidal) y casquillo de apriete del ramal muerto
      const aluMat = makeMat(0xcdd6e0, 0.34, 0.82);
      const wedgeShape = new THREE.Shape();
      wedgeShape.moveTo(-0.27, -0.3);
      wedgeShape.lineTo(0.27, -0.3);
      wedgeShape.lineTo(0.19, 0.3);
      wedgeShape.lineTo(-0.19, 0.3);
      wedgeShape.closePath();
      const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 0.52, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
      wedgeGeo.translate(0, 0, -0.26);
      const wedge = new THREE.Mesh(wedgeGeo, aluMat);
      wedge.position.set(xW, yW, 0);
      wedge.castShadow = true;
      ropeInfo.g.add(wedge);

      const ferruleGeo = new THREE.CylinderGeometry(cableR + 0.052, cableR + 0.052, 0.5, 20);
      ferruleGeo.rotateZ(Math.PI / 2);
      const ferrule = new THREE.Mesh(ferruleGeo, aluMat);
      ferrule.position.set(xW - 1.5, yW - rLoop, 0);
      ferrule.castShadow = true;
      ropeInfo.g.add(ferrule);
      // ranuras del casquillo
      for (const sx of [-0.15, 0.15]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(cableR + 0.052, 0.018, 6, 20), aluMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(xW - 1.5 + sx, yW - rLoop, 0);
        ropeInfo.g.add(ring);
      }
      addPartMeshes(partMeshes, 1, wedge, ferrule);
      const anchorCuna = new THREE.Object3D();
      anchorCuna.position.set(xW - 1.5, yW - rLoop, 0);
      ropeInfo.g.add(anchorCuna);
      const cuñaAnchor = anchorCuna;
      // guardamos el ancla en el cierre para las etiquetas
      groups.rope.anchorCuna = cuñaAnchor;
    }

    /* ---------- 2 · cazoleta ---------- */
    const cazInfo = mkGroup('cazoleta', T(M.Lc / 2), 0, M.explode.cazoleta, { tighten: true });
    {
      const cazMat = makeMat(0x9fabb9, 0.33, 0.9);
      const geo = makeCazoletaGeometry(M);
      geo.computeBoundingBox();
      const caz = new THREE.Mesh(geo, cazMat);
      caz.castShadow = true;
      caz.receiveShadow = true;
      cazInfo.g.add(caz);
      addPartMeshes(partMeshes, 2, caz);

      const zMax = geo.boundingBox.max.z || 0.46;
      const decalW = 0.7 * M.Lc * S;
      const decalH = decalW / 4;
      const decalMat = new THREE.MeshBasicMaterial({ map: makeDecal(M.decal), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(decalW, decalH), decalMat);
      decal.position.set(-0.16 * M.Lc * S, 0.03 * h, zMax + 0.006);
      cazInfo.g.add(decal);
      decal.userData.baseOpacity = 1;
      decal.userData.baseTransparent = true;
      context.push(decal);

      const anchorCaz = new THREE.Object3D();
      anchorCaz.position.set(0.06 * M.Lc * S, h * 0.5 + 0.03, 0);
      cazInfo.g.add(anchorCaz);
      groups.cazoleta.anchorCaz = anchorCaz;
      // arista de la boca para la etiqueta de la cuña
      const anchorBoca = new THREE.Object3D();
      anchorBoca.position.set(-M.Lc * S / 2, 0.06, 0);
      cazInfo.g.add(anchorBoca);
    }

    /* ---------- espárrago roscado ---------- */
    const rodInfo = mkGroup('rod', T(M.Lc - 8), rody, M.explode.rod, { tighten: true });
    {
      const Lrod = (M.total - (M.Lc - 8)) * S;
      const rodMat = makeMat(0xb9c4d1, 0.27, 0.95);
      const geo = new THREE.CylinderGeometry(rodR, rodR, Lrod, 28, 1);
      geo.rotateZ(-Math.PI / 2);
      geo.translate(Lrod / 2, 0, 0);
      const rod = new THREE.Mesh(geo, rodMat);
      rod.castShadow = true;
      rodInfo.g.add(rod);
      // rosca helicoidal en los últimos 100 mm
      const thLen = M.threaded * S;
      const pts = [];
      const turns = 40;
      const steps = turns * 12;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = TAU * turns * t;
        pts.push(new THREE.Vector3(Lrod - thLen + thLen * t, Math.cos(a) * (rodR + 0.011), Math.sin(a) * (rodR + 0.011)));
      }
      const thCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      const thGeo = new THREE.TubeGeometry(thCurve, steps, 0.014, 4, false);
      const thMat = makeMat(0x7f8d9e, 0.34, 0.94);
      const thread = new THREE.Mesh(thGeo, thMat);
      rodInfo.g.add(thread);
      addPartMeshes(partMeshes, rodPartNo, rod, thread);

      // pequeño chaflán en el extremo
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(rodR * 0.78, rodR, 0.035, 24), rodMat);
      tip.geometry.rotateZ(-Math.PI / 2);
      tip.position.set(Lrod - 0.015, 0, 0);
      rodInfo.g.add(tip);
      context.push(tip);

      const anchorRod = new THREE.Object3D();
      anchorRod.position.set(Lrod * 0.42, rodR + 0.035, 0);
      rodInfo.g.add(anchorRod);
      groups.rod.anchorRod = anchorRod;
      groups.rod.Lrod = Lrod;
    }

    /* ---------- arandela ---------- */
    const washerInfo = mkGroup('washer', T(M.washerX), rody, M.explode.washer);
    {
      const wMat = makeMat(0xcdd7e2, 0.24, 0.95);
      const geo = new THREE.CylinderGeometry(M.washerR, M.washerR, 0.064, 32);
      geo.rotateZ(Math.PI / 2);
      const washer = new THREE.Mesh(geo, wMat);
      washer.castShadow = true;
      washerInfo.g.add(washer);
      addPartMeshes(partMeshes, washerPartNo, washer);
    }

    /* ---------- tuercas ---------- */
    const nutsInfo = mkGroup('nuts', 0, rody, M.explode.nuts);
    {
      const nMat = makeMat(0xd9b45a, 0.32, 0.86);
      for (const mm of [M.nut1, M.nut2]) {
        const piv = new THREE.Group();
        piv.position.x = T(mm);
        const geo = new THREE.CylinderGeometry(M.nutR, M.nutR, M.nutLen, 6, 1);
        geo.rotateZ(Math.PI / 2);
        const hex = new THREE.Mesh(geo, nMat);
        hex.castShadow = true;
        piv.add(hex);
        // chaflanes (aros finos en los extremos)
        for (const sx of [-1, 1]) {
          const ch = new THREE.Mesh(new THREE.CylinderGeometry(M.nutR * 0.82, M.nutR * 0.82, 0.025, 18), nMat);
          ch.geometry.rotateZ(Math.PI / 2);
          ch.position.x = sx * (M.nutLen / 2 + 0.006);
          piv.add(ch);
        }
        nutsInfo.g.add(piv);
        nutPivots.push(piv);
      }
      addPartMeshes(partMeshes, nutPartNo, nutsInfo.g);
      const anchorNuts = new THREE.Object3D();
      anchorNuts.position.set(T((M.nut1 + M.nut2) / 2), M.nutR + 0.03, 0);
      nutsInfo.g.add(anchorNuts);
      groups.nuts.anchorNuts = anchorNuts;
    }

    /* ---------- pasadores de aletas ---------- */
    const pinsInfo = mkGroup('pins', 0, rody, M.explode.pins, { tighten: true });
    {
      const pMat = makeMat(0xd0d9e3, 0.3, 0.9);
      for (const mm of [M.pin1, M.pin2]) {
        const pin = makeCotterPin(rodR, pMat);
        pin.position.x = T(mm);
        pinsInfo.g.add(pin);
      }
      addPartMeshes(partMeshes, pinPartNo, pinsInfo.g);
    }

    /* ---------- piezas del TS-8/AFL con muelle ---------- */
    if (M.spring) {
      const sOuterR = (sdata.outer / 2) * S;
      const sInnerR = (sdata.inner / 2) * S;
      const sFree = sdata.free * S;
      const sMax = sdata.max * S;
      const guideR0 = sOuterR + 0.055;
      const springStartX = T(M.springStart);

      // 3 · casquillo guía
      const bushInfo = mkGroup('bushing', T(M.casquilloX), rody, M.explode.bushing, { tighten: true });
      {
        const bMat = makeMat(0xaab6c5, 0.3, 0.93);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.34, 24), bMat);
        body.geometry.rotateZ(Math.PI / 2);
        body.castShadow = true;
        bushInfo.g.add(body);
        for (const sx of [-1, 1]) {
          const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.262, 0.065, 24), bMat);
          lip.geometry.rotateZ(Math.PI / 2);
          lip.position.x = sx * 0.15;
          bushInfo.g.add(lip);
        }
        addPartMeshes(partMeshes, 3, bushInfo.g);
      }

      // 4 · guiamuelles (izquierdo móvil con la compresión, derecho fijo)
      const guideMat = makeMat(0xc8d2de, 0.28, 0.94);
      function makeGuide() {
        const g = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(guideR0, guideR0, 0.07, 32), guideMat);
        disc.geometry.rotateZ(Math.PI / 2);
        disc.castShadow = true;
        g.add(disc);
        const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 20), guideMat);
        boss.geometry.rotateZ(Math.PI / 2);
        boss.position.x = 0.06;
        g.add(boss);
        return g;
      }
      const guideLInfo = mkGroup('guideL', springStartX, rody, M.explode.guideL, { custom: 'guideL' });
      const guideLMesh = makeGuide();
      guideLInfo.g.add(guideLMesh);
      addPartMeshes(partMeshes, 4, guideLMesh);

      const guideRInfo = mkGroup('guideR', T(M.springStart + sdata.free) + 0.035, rody, M.explode.guideR);
      const guideRMesh = makeGuide();
      guideRMesh.rotation.y = Math.PI;
      guideRInfo.g.add(guideRMesh);
      addPartMeshes(partMeshes, 4, guideRMesh);

      // 5 · muelle
      const springInfo = mkGroup('spring', springStartX, rody, M.explode.spring, { custom: 'spring' });
      const springMat = makeMat(0xb4c0cf, 0.25, 0.95);
      const springGeo = makeSpringGeometry((sdata.free - state.deflection) * S, sOuterR, 0.045, sdata.coils);
      const springMesh = new THREE.Mesh(springGeo, springMat);
      springMesh.castShadow = true;
      springInfo.g.add(springMesh);
      addPartMeshes(partMeshes, 5, springMesh);
      groups.spring.mesh = springMesh;

      // 6 · tubo tope (tope de compresión máxima)
      const tubeInfo = mkGroup('tube', T(M.springStart + sdata.max), rody, M.explode.tube);
      {
        const tLen = (sdata.free - sdata.max) * S;
        const tubeMat = makeMat(0x7f8d9e, 0.4, 0.88);
        const tubeGeo = new THREE.CylinderGeometry(Math.min(0.232, sInnerR - 0.06), Math.min(0.232, sInnerR - 0.06), tLen, 24);
        tubeGeo.rotateZ(-Math.PI / 2);
        tubeGeo.translate(tLen / 2, 0, 0);
        const tube = new THREE.Mesh(tubeGeo, tubeMat);
        tube.castShadow = true;
        tubeInfo.g.add(tube);
        addPartMeshes(partMeshes, 6, tube);
      }
    }

    /* ---------- etiquetas 3D ---------- */
    const tagDefs = [];
    tagDefs.push({ part: 1, text: 'Cuña de aluminio', anchor: groups.rope.anchorCuna, opts: { tone: 'teal', dx: -44, dy: 46 } });
    tagDefs.push({ part: 2, text: 'Cazoleta', anchor: groups.cazoleta.anchorCaz, opts: { tone: 'amber', dx: -8, dy: -28 } });
    tagDefs.push({ part: rodPartNo, text: `Espárrago ${M.thread}`, anchor: groups.rod.anchorRod, opts: { tone: 'amber', dx: 6, dy: -24 } });
    tagDefs.push({ part: nutPartNo, text: M.spring ? 'Tuercas M-14' : `Tuercas ${M.thread}`, anchor: groups.nuts.anchorNuts, opts: { tone: 'teal', dx: 16, dy: -20 } });
    if (M.spring) {
      const sOuterR = (sdata.outer / 2) * S;
      const springStartX = T(M.springStart);
      tagDefs.push({
        part: 5,
        text: `Muelle · grupo ${state.springGroup}`,
        anchor: (v) => v.set(springStartX + ((sdata.free - state.deflection) * S) / 2, rody + sOuterR + 0.07, 0),
        opts: { tone: 'teal', dx: -12, dy: -30 },
      });
      const tubeX = T(M.springStart + sdata.max) + ((sdata.free - sdata.max) * S) / 2;
      tagDefs.push({
        part: 6,
        text: 'Tubo tope',
        anchor: (v) => v.set(tubeX, rody - 0.33, 0),
        opts: { tone: 'teal', dx: -24, dy: 26 },
      });
    }
    for (const d of tagDefs) {
      const handle = stage.addTag(d.text, d.anchor, d.opts);
      tags.push({ handle, part: d.part });
    }
    bracketTag = stage.addTag('Apoyo fijo (haz)', (v) => v.set(T(M.plateX), rody + 0.58, 0.1), { tone: 'plain', dx: 26, dy: 24 });

    built = { M, T, rody, rodR, groups, partMeshes, context, tags, nutPivots, sdata, springStartX: M.spring ? T(M.springStart) : 0 };
    applyTransforms();
    updateSpringGeometry();
  }

  function updateSpringGeometry() {
    if (!built || !built.M.spring) return;
    const { M, groups, sdata } = built;
    const len = (sdata.free - state.deflection) * S;
    const sOuterR = (sdata.outer / 2) * S;
    const geo = makeSpringGeometry(len, sOuterR, 0.045, sdata.coils);
    const mesh = groups.spring.mesh;
    mesh.geometry.dispose();
    mesh.geometry = geo;
  }

  function applyTransforms() {
    if (!built) return;
    const ex = state.explode;
    const delta = state.tighten * 0.34;
    for (const key in built.groups) {
      const info = built.groups[key];
      if (!info.g) continue;
      let x = info.baseX + info.explodeX * ex;
      if (info.tighten) x -= delta;
      if (info.custom === 'spring' || info.custom === 'guideL') x += state.deflection * S;
      info.g.position.x = x;
      info.g.position.y = info.baseY;
    }
    bracketGroup.position.set(built.T(built.M.plateX), built.rody, 0);
    const ang = state.tighten * Math.PI * 6;
    built.nutPivots.forEach((p) => {
      p.rotation.x = ang;
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Selección de piezas                                                 */
  /* ------------------------------------------------------------------ */

  function setSelectedPart(n, autoExplode = true) {
    if (!built) return;
    state.selectedPart = state.selectedPart === n ? null : n;
    const sel = state.selectedPart;
    if (sel != null && autoExplode && state.explodeTarget === 0) {
      state.explodeTarget = 1;
      btnExplode.classList.add('is-on');
      btnExplode.innerHTML = `${icon('cube')} Montar`;
      frameModel(false);
    }
    for (const key in built.partMeshes) {
      const k = Number(key);
      const on = sel == null || k === sel;
      for (const mesh of built.partMeshes[key]) {
        const m = mesh.material;
        if (on) {
          m.opacity = 1;
          m.transparent = mesh.userData.baseTransparent || false;
          m.depthWrite = !mesh.userData.baseTransparent;
          if (m.emissive) {
            m.emissive.setHex(k === sel ? 0xf5b301 : (mesh.userData.baseEmissive ?? 0x000000));
            m.emissiveIntensity = k === sel ? 0.5 : (mesh.userData.baseEmissiveI ?? 0);
          }
        } else {
          m.transparent = true;
          m.opacity = 0.1;
          m.depthWrite = false;
          if (m.emissive) {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }
      }
    }
    built.context.forEach((mesh) => {
      const m = mesh.material;
      if (sel == null) {
        m.opacity = mesh.userData.baseOpacity ?? 1;
        m.transparent = mesh.userData.baseTransparent || false;
      } else {
        m.transparent = true;
        m.opacity = 0.14;
      }
    });
    bracketMat.transparent = sel != null;
    bracketMat.opacity = sel != null ? 0.2 : 1;
    bracketMat.depthWrite = sel == null;
    built.tags.forEach((t) => t.handle.setVisible(sel == null || t.part === sel));
    if (bracketTag) bracketTag.setVisible(sel == null);
    updatePartsUI();
    updateHud();
  }

  /* ------------------------------------------------------------------ */
  /*  Interfaz                                                            */
  /* ------------------------------------------------------------------ */

  const modelSeg = buildSeg({
    cls: 'seg--grid3',
    value: state.model,
    options: modelOptions,
    onChange: (v) => {
      if (v === state.model) return;
      state.model = v;
      state.deflection = 0;
      buildModel();
      refreshPanel();
      frameModel(false);
    },
  });
  modelSegHost.appendChild(modelSeg);

  let springSlider = null;
  let springInput = null;
  let springReadout = null;
  let springGroupSeg = null;

  function buildSpringCtrl() {
    springGroupSeg = buildSeg({
      label: 'Grupo del muelle (DIN 17223-B)',
      cls: 'seg--teal',
      value: state.springGroup,
      options: [
        { value: 'A', label: 'Grupo A', sub: '0,83 kg/mm · 64 mm' },
        { value: 'B', label: 'Grupo B', sub: '0,62 kg/mm · 72 mm' },
      ],
      onChange: (v) => {
        if (v === state.springGroup) return;
        state.springGroup = v;
        state.deflection = 0;
        buildModel();
        refreshPanel();
      },
    });
    springReadout = h('<div id="tensor-spring-readout"></div>');
    springSlider = buildSlider({
      label: 'Flecha del muelle (compresión)',
      min: 0,
      max: 64,
      step: 0.5,
      value: 0,
      format: (v) => `${num(v, 1)} mm`,
      onInput: (v) => setDeflection(v),
    });
    springInput = springSlider.querySelector('input');
    springCtrlHost.append(springGroupSeg, springSlider, springReadout);
  }

  function setDeflection(v) {
    if (!built || !built.M.spring) return;
    const sdata = SPRING.numeric[state.springGroup];
    state.deflection = Math.max(0, Math.min(sdata.max, v));
    updateSpringGeometry();
    applyTransforms();
    updateSpringReadout();
    updateHud();
  }

  function updateSpringReadout() {
    if (!built || !built.M.spring || !springReadout) return;
    const sdata = SPRING.numeric[state.springGroup];
    const f = state.deflection;
    const Fkg = sdata.k * f;
    const FN = Fkg * 9.80665;
    const curLen = sdata.free - f;
    const pct = (f / sdata.max) * 100;
    springReadout.innerHTML = `
      <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))">
        <div class="stat stat--amber"><div class="stat-k">Fuerza F = k · f</div><div class="stat-v">${num(Fkg, 1)}<small>kgf</small></div><div class="stat-s">${num(FN, 0)} N · k = ${num(sdata.k, 2)} kg/mm</div></div>
        <div class="stat stat--teal"><div class="stat-k">Longitud del muelle</div><div class="stat-v">${num(curLen, 1)}<small>mm</small></div><div class="stat-s">libre ${num(sdata.free, 0)} mm · bloque ${num(sdata.solid, 1)} mm</div></div>
      </div>
      <div style="margin-top:10px">
        <div class="field-label" style="margin-bottom:5px"><span>Flecha ${num(f, 1)} mm · máx. ${num(sdata.max, 0)} mm</span><output>${Math.round(pct)} %</output></div>
        <div class="bar-meter ${pct > 90 ? '' : 'bar-meter--teal'}"><i style="width:${Math.max(2, pct)}%"></i></div>
      </div>`;
  }

  function renderPartsList() {
    const m = TENSORES[state.model];
    partsEl.replaceChildren();
    m.parts.forEach(([n, label, qty]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'part';
      b.dataset.part = n;
      b.innerHTML = `<span class="part-n">${esc(n)}</span><span style="flex:1;min-width:0">${esc(label)}</span><span class="part-qty">×${esc(qty)}</span>`;
      b.addEventListener('click', () => setSelectedPart(Number(n)));
      partsEl.appendChild(b);
    });
  }

  function updatePartsUI() {
    partsEl.querySelectorAll('.part').forEach((b) => {
      b.classList.toggle('is-on', Number(b.dataset.part) === state.selectedPart);
    });
  }

  function updateFicha() {
    const t = TENSORES[state.model];
    fichaPill.textContent = t.ficha;
    fichaEl.innerHTML = `
      <dt>Cable</dt><dd>Ø ${esc(t.range[0])}–${esc(t.range[1])} mm</dd>
      <dt>Rosca</dt><dd>${esc(t.thread)}</dd>
      <dt>Espárrago</dt><dd style="max-width:210px;white-space:normal;text-align:right">${esc(t.rod)}</dd>
      <dt>Cazoleta</dt><dd style="max-width:210px;white-space:normal;text-align:right">${esc(t.plate)}</dd>
      <dt>Roscado</dt><dd>${esc(t.welding)}</dd>
      <dt>Recubrimiento</dt><dd>${esc(t.finish)}</dd>
      <dt>Norma</dt><dd>${esc(t.norm)}</dd>
      <dt>Cotas</dt><dd style="max-width:210px;white-space:normal;text-align:right">${esc(t.dims)}</dd>`;
  }

  function updateStats() {
    if (!built) return;
    if (built.M.spring) updateSpringReadout();
    const t = TENSORES[state.model];
    const total = { TS10: '432', TS13: '505', TS8: '485' }[state.model];
    statsEl.innerHTML = `
      <div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">
        <div class="stat"><div class="stat-k">Cable</div><div class="stat-v" style="font-size:17px">${esc(t.range[0])}–${esc(t.range[1])}<small>mm</small></div><div class="stat-s">diámetro nominal</div></div>
        <div class="stat stat--teal"><div class="stat-k">Rosca</div><div class="stat-v" style="font-size:17px">${esc(t.thread)}</div><div class="stat-s">espárrago calibrado</div></div>
        <div class="stat stat--amber"><div class="stat-k">Total</div><div class="stat-v" style="font-size:17px">${esc(total)}<small>mm</small></div><div class="stat-s">cazoleta + espárrago</div></div>
      </div>`;
  }

  function refreshPanel() {
    const t = TENSORES[state.model];
    updateFicha();
    renderPartsList();
    const isSpring = !!built?.M.spring;
    springCtrlHost.style.display = isSpring ? '' : 'none';
    if (isSpring) {
      springGroupSeg.setValue(state.springGroup);
      const sdata = SPRING.numeric[state.springGroup];
      springInput.max = sdata.max;
      springInput.value = state.deflection;
      springSlider.set(state.deflection);
      springInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    updateStats();
    updateHud();
  }

  function updateHud() {
    if (!built) return;
    const t = TENSORES[state.model];
    let html;
    if (state.selectedPart != null) {
      const p = t.parts.find((x) => Number(x[0]) === state.selectedPart);
      html = p
        ? `<b>Pieza ${esc(p[0])}</b><span class="sep"></span>${esc(p[1])}<span class="sep"></span>×${esc(p[2])}`
        : `<b>${esc(t.name)}</b>`;
    } else {
      const sdata = built.M.spring ? SPRING.numeric[state.springGroup] : null;
      html = `<b>${esc(t.name)}</b><span class="sep"></span>Ø ${esc(t.range[0])}–${esc(t.range[1])} mm<span class="sep"></span>${esc(t.thread)}`;
      if (sdata) html += `<span class="sep"></span>${state.deflection > 0 ? `F ${num(sdata.k * state.deflection, 1)} kgf` : 'muelle libre'}`;
      if (state.tighten > 0.02) html += `<span class="sep"></span>tensado ${Math.round(state.tighten * 100)} %`;
    }
    if (hud.innerHTML !== html) hud.innerHTML = html;
  }

  /* ---------- botones de la escena ---------- */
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

  const btnExplode = makeAction('tensor-explode', `${icon('cube')} Despiezar`, () => {
    const next = state.explodeTarget ? 0 : 1;
    if (next === 0 && state.selectedPart != null) setSelectedPart(state.selectedPart, false);
    state.explodeTarget = next;
    btnExplode.classList.toggle('is-on', next === 1);
    btnExplode.innerHTML = next === 1 ? `${icon('cube')} Montar` : `${icon('cube')} Despiezar`;
    frameModel(false);
  });
  const btnTighten = makeAction('tensor-tighten', `${icon('reset')} Apretar tuercas`, () => {
    const next = state.tightenTarget ? 0 : 1;
    state.tightenTarget = next;
    btnTighten.classList.toggle('is-on', next === 1);
    btnTighten.innerHTML = next === 1 ? `${icon('reset')} Aflojar tuercas` : `${icon('reset')} Apretar tuercas`;
    updateHud();
  });
  const btnAuto = makeAction('tensor-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });
  const btnView = makeAction('tensor-view', `${icon('eye')} Restablecer vista`, () => frameModel(false));

  function frameModel(immediate = false) {
    if (!built) return;
    const open = state.explodeTarget === 1;
    stage.flyToObject(partsRoot, {
      pad: open ? 1.2 : 1.08,
      dir: [-0.17, 0.34, 1],
      immediate,
      targetOffset: new THREE.Vector3(open ? -1.35 : -0.15, 0.05, 0),
    });
  }

  /* ---------- bucle ---------- */
  stage.onFrame((dt) => {
    if (!built) return;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 5.5);
    let dirty = false;
    let hudDirty = false;
    if (Math.abs(state.explode - state.explodeTarget) > 0.0008) {
      state.explode += (state.explodeTarget - state.explode) * k;
      dirty = true;
    } else if (state.explode !== state.explodeTarget) {
      state.explode = state.explodeTarget;
      dirty = true;
    }
    if (Math.abs(state.tighten - state.tightenTarget) > 0.0008) {
      state.tighten += (state.tightenTarget - state.tighten) * k;
      dirty = true;
      hudDirty = true;
    } else if (state.tighten !== state.tightenTarget) {
      state.tighten = state.tightenTarget;
      dirty = true;
      hudDirty = true;
    }
    if (dirty) applyTransforms();
    if (hudDirty) updateHud();
  });

  /* ---------- arranque ---------- */
  buildSpringCtrl();
  buildModel();
  refreshPanel();
  frameModel(true);
  updateStats();
  stage.start();

  return () => {
    clearModel();
    cleanupRigid?.();
    bracketMat.dispose();
    stage.dispose();
  };
}
