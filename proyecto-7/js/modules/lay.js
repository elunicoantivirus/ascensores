// Módulo 02 · Torsión y enrollado: tambor acanalado, regla de la mano y tambor mal calibrado.
import { createStage, THREE, TAU, disposeObject, prefersReducedMotion } from '../engine.js';
import { viewHead, buildSeg, buildSlider, buildSwitch, icon, h, esc, num } from '../ui.js';

/* ---------------- parámetros del tambor ---------------- */
const Rd = 1.12; // radio del tambor
const ropeR = 0.145; // radio del cable
const Rc = Rd + ropeR * 0.55; // radio de la línea de centro del cable enrollado
const Ld = 5.6; // longitud del tambor
const W = 4.2; // anchura útil de bobinado
const lead = 0.46; // paso de las gargantas (y del cable)
const turns = W / lead; // vueltas totales
const Htail = 2.9; // longitud visible del tiro libre

/* ---------------- textos de la regla ---------------- */
function ruleFor(dir, entry) {
  const rightHand = dir === 's';
  const palmDown = entry === 'top';
  const advanceRight = (dir === 'z') === (entry === 'top');
  return {
    handName: rightHand ? 'mano derecha' : 'mano izquierda',
    handShort: rightHand ? 'Mano derecha' : 'Mano izquierda',
    palmName: palmDown ? 'palma hacia abajo' : 'palma hacia arriba',
    palmShort: palmDown ? 'palma ↓' : 'palma ↑',
    advanceRight,
    advanceTxt: advanceRight ? 'de izquierda a derecha (I → D)' : 'de derecha a izquierda (D → I)',
    advanceShort: advanceRight ? 'I → D' : 'D → I',
    ropeName: dir === 'z' ? 'derecho (Z)' : 'izquierdo (S)',
    entryName: entry === 'top' ? 'por arriba' : 'por debajo',
  };
}

/* ---------------- SVG de la mano ---------------- */
function handSVG({ advanceRight, palmUp }) {
  const mirror = advanceRight ? 'transform="translate(240 0) scale(-1 1)"' : '';
  const arrows = advanceRight
    ? `<path d="M66 20H168" stroke="#f5b301" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M150 8l22 12-22 12" fill="none" stroke="#f5b301" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M174 20H72" stroke="#f5b301" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M90 8L68 20l22 12" fill="none" stroke="#f5b301" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = palmUp ? 'url(#layPalmUp)' : 'url(#layPalmDown)';
  const stroke = palmUp ? '#e7b877' : '#a8bacd';
  const detail = palmUp
    ? `<path d="M106 102c10 12 26 15 40 9M104 114c12 10 28 11 42 4M112 128c10 6 22 6 32 0" fill="none" stroke="#7a5220" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
    : `<g fill="#dce7f2" opacity=".55"><circle cx="119" cy="96" r="3.6"/><circle cx="135" cy="95" r="3.6"/><circle cx="149" cy="99" r="3.4"/></g>`;
  return `
  <svg viewBox="0 0 240 210" style="width:100%;max-width:250px;height:auto;display:block;margin:0 auto" role="img" aria-label="Regla de la mano: ${advanceRight ? 'el pulgar señala hacia la derecha' : 'el pulgar señala hacia la izquierda'}">
    <defs>
      <linearGradient id="layPalmDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ea3ba"/><stop offset="1" stop-color="#465a72"/></linearGradient>
      <linearGradient id="layPalmUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c07c"/><stop offset="1" stop-color="#b07a3c"/></linearGradient>
    </defs>
    ${arrows}
    <g ${mirror}>
      <rect x="100" y="140" width="44" height="66" rx="9" fill="#25364a" stroke="#3d5570" stroke-width="2.5"/>
      <rect x="92" y="46" width="15" height="52" rx="7.5" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      <rect x="109" y="34" width="16" height="62" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      <rect x="127" y="40" width="15" height="58" rx="7.5" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      <rect x="144" y="56" width="13" height="48" rx="6.5" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      <g transform="translate(96 108) rotate(200)"><rect x="0" y="-10" width="52" height="20" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/></g>
      <rect x="89" y="88" width="66" height="62" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
      ${detail}
    </g>
  </svg>`;
}

/* ---------------- SVG bien / mal calibrado ---------------- */
function calibrationSVG() {
  const good = [];
  for (let x = -30; x < 380; x += 17) good.push(`<line x1="${x}" y1="16" x2="${x + 34}" y2="66" />`);
  const m1 = [];
  const m2 = [];
  for (let x = -30; x < 380; x += 34) m1.push(`<line x1="${x}" y1="104" x2="${x + 40}" y2="154" />`);
  for (let x = 60; x < 420; x += 34) m2.push(`<line x1="${x}" y1="104" x2="${x - 40}" y2="154" />`);
  return `
  <svg viewBox="0 0 360 196" style="width:100%;height:auto;display:block" role="img" aria-label="Comparación entre tambor bien calibrado y mal calibrado">
    <defs>
      <clipPath id="layClipGood"><rect x="10" y="16" width="340" height="50" rx="10"/></clipPath>
      <clipPath id="layClipBad"><rect x="10" y="104" width="340" height="50" rx="10"/></clipPath>
    </defs>
    <text x="10" y="10" fill="#4fd18b" font-size="11" font-weight="700" font-family="Segoe UI,sans-serif" letter-spacing="1">BIEN CALIBRADO</text>
    <rect x="10" y="16" width="340" height="50" rx="10" fill="#182534" stroke="#2b3d52"/>
    <g clip-path="url(#layClipGood)" stroke="#7f93aa" stroke-width="7" stroke-linecap="round" opacity=".95">${good.join('')}</g>
    <text x="10" y="98" fill="#ff6b6b" font-size="11" font-weight="700" font-family="Segoe UI,sans-serif" letter-spacing="1">MAL CALIBRADO</text>
    <rect x="10" y="104" width="340" height="50" rx="10" fill="#182534" stroke="#2b3d52"/>
    <g clip-path="url(#layClipBad)" stroke="#ff6b6b" stroke-width="6" stroke-linecap="round" opacity=".9">${m1.join('')}${m2.join('')}</g>
    <text x="10" y="178" fill="#93a4b8" font-size="11.5" font-family="Segoe UI,sans-serif">Adujas paralelas y asentadas en su garganta.</text>
    <text x="10" y="192" fill="#93a4b8" font-size="11.5" font-family="Segoe UI,sans-serif">Adujas que se solapan y entrecruzan: cordones aplastados.</text>
  </svg>`;
}

/* ---------------- textura procedural de cable ---------------- */
function ropeTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#c7d0da');
  grad.addColorStop(0.5, '#9aa6b4');
  grad.addColorStop(1, '#c7d0da');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 64);
  // bandas diagonales = alambres del cordón
  for (let x = -64; x < 320; x += 16) {
    g.strokeStyle = 'rgba(18,26,36,0.55)';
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
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function mount(root) {
  root.innerHTML = `
    ${viewHead({
      num: '02',
      kicker: 'Bobinado',
      tone: 'teal',
      title: 'Torsión y enrollado: <em>la regla de la mano</em>',
      lead: 'El sentido de torsión del cable, la forma de entrar en el tambor (por arriba o por debajo) y el sentido de giro no son independientes. Si no encajan, las adujas se solapan, se entrecruzan y aplastan los cordones.',
      source: '1 SOLO CABLES · p. 10 · 2 CABLES · p. 13 · NTP 155 · p. 3',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="lay-wrap">
          <canvas id="lay-canvas" aria-label="Tambor acanalado con cable enrollándose en 3D"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="lay-hud"></span>
          </div>
          <div class="stage-bottom" id="lay-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Configuración del enrollado</div><span class="pill pill--teal">EN 12385-3</span></div>
          <div class="panel-body" id="lay-ctrl"></div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Regla de la mano</div><span class="pill pill--amber" id="lay-hand-pill"></span></div>
          <div class="panel-body">
            <div id="lay-hand"></div>
            <p class="small" id="lay-hand-text" style="margin-top:8px;color:#c9d5e2;line-height:1.5"></p>
            <p class="note" style="margin-top:8px">El pulgar señala el sentido de enrollamiento, <b>siempre de dedo meñique a dedo pulgar</b>. La mano se elige por la torsión del cable; la palma, por la forma de entrar en el tambor. Fuente: 1 SOLO CABLES, p. 10.</p>
          </div>
        </section>
      </aside>
    </div>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Los cuatro casos</div></div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="data" id="lay-table">
              <thead><tr><th>Cable</th><th>Entrada</th><th>Mano</th><th>Palma</th><th>Sentido de enrollamiento</th></tr></thead>
              <tbody>
                <tr data-case="z-top"><td>Derecho (Z)</td><td>Por arriba</td><td>Izquierda</td><td>Hacia abajo</td><td>Hacia la derecha · I → D</td></tr>
                <tr data-case="z-bottom"><td>Derecho (Z)</td><td>Por debajo</td><td>Izquierda</td><td>Hacia arriba</td><td>Hacia la izquierda · D → I</td></tr>
                <tr data-case="s-top"><td>Izquierdo (S)</td><td>Por arriba</td><td>Derecha</td><td>Hacia abajo</td><td>Hacia la izquierda · D → I</td></tr>
                <tr data-case="s-bottom"><td>Izquierdo (S)</td><td>Por debajo</td><td>Derecha</td><td>Hacia arriba</td><td>Hacia la derecha · I → D</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout callout--quiet" style="margin-top:14px">
            <strong>Regla nemotécnica:</strong> el cable <b>derecho</b> pide la <b>mano izquierda</b>; el <b>izquierdo</b>, la <b>derecha</b>. Por <b>arriba</b>, palma hacia <b>abajo</b>; por <b>debajo</b>, palma hacia <b>arriba</b>. El pulgar marca el avance.
          </div>
          <div class="callout" style="margin-top:10px">
            <strong>Ángulo de desviación lateral α &lt; 1,5°.</strong> El cable debe llegar al tambor casi perpendicular a su eje; si el ángulo es mayor, las espiras se amontonan en un lado. Diámetro del tambor ≥ 30·d del cable (y ≥ 300·d del alambre mayor) · D/d ≥ 22 en poleas.
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Bien calibrado / mal calibrado</div></div>
        <div class="panel-body">
          ${calibrationSVG()}
          <div class="callout callout--red" style="margin-top:12px">
            <strong>Si se incumple la regla:</strong> «las adujas del cable se solapan y entrecruzan, ocasionando el aplastamiento y deformación de los cordones» (1 SOLO CABLES, p. 10). Activa <em>Forzar tambor mal calibrado</em> en el simulador para verlo.
          </div>
          <div class="callout callout--teal" style="margin-top:10px">
            <strong>Tambores multicapa:</strong> durante la transferencia debe darse al cable una tensión mínima del <b>5 %</b> de su carga de rotura nominal (EN 12385-3). Mantén siempre el mismo sentido: si el cable sale del carrete por arriba, el tambor se arrolla por arriba.
          </div>
        </div>
      </section>
    </div>`;

  /* ---------------- estado ---------------- */
  const state = {
    dir: 'z',
    entry: 'top',
    wrong: false,
    f: 0,
    playing: true,
    autoRotate: false,
    speed: 1,
  };

  const canvas = root.querySelector('#lay-canvas');
  const hud = root.querySelector('#lay-hud');
  const ctrl = root.querySelector('#lay-ctrl');
  const actionsEl = root.querySelector('#lay-actions');
  const resultEl = h('<div class="callout" id="lay-result" style="margin-top:2px"></div>');
  const handEl = root.querySelector('#lay-hand');
  const handText = root.querySelector('#lay-hand-text');
  const handPill = root.querySelector('#lay-hand-pill');
  const tableEl = root.querySelector('#lay-table');

  const stage = createStage(canvas, {
    fov: 38,
    position: [4.9, 2.9, 10.4],
    target: [0, 0.55, 0],
    floor: false,
    shadow: false,
    autoRotate: false,
    minRadius: 5,
    maxRadius: 26,
    exposure: 1.05,
  });

  const ropeTex = ropeTexture(THREE);
  const rotor = new THREE.Group();
  stage.add(rotor);

  /* ---------------- tambor ---------------- */
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x4a5b70, roughness: 0.36, metalness: 0.88 });
  const flangeMat = new THREE.MeshStandardMaterial({ color: 0x2b3a4d, roughness: 0.42, metalness: 0.85 });
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x7c8a9c, roughness: 0.28, metalness: 0.95 });
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xf5b301, roughness: 0.35, metalness: 0.7, emissive: 0x3a2a00, emissiveIntensity: 0.4 });
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x070b10, roughness: 0.9, metalness: 0.2 });

  {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(Rd, Rd, Ld, 72, 1, false), drumMat);
    drum.rotation.z = Math.PI / 2;
    rotor.add(drum);

    for (const sx of [-1, 1]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(Rd + 0.44, Rd + 0.44, 0.17, 64, 1, false), flangeMat);
      flange.rotation.z = Math.PI / 2;
      flange.position.x = sx * (Ld / 2 + 0.085);
      rotor.add(flange);
      // casquillo del eje
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 28), shaftMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.x = sx * (Ld / 2 + 0.22);
      rotor.add(hub);
      // tornillos del flange: hacen visible el giro
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 12), boltMat);
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(sx * (Ld / 2 + 0.185), Math.sin(a) * (Rd + 0.26), Math.cos(a) * (Rd + 0.26));
        rotor.add(bolt);
      }
    }
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, Ld + 2.6, 24), shaftMat);
    shaft.rotation.z = Math.PI / 2;
    rotor.add(shaft);
    // soportes fijos (no giran)
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.9), new THREE.MeshStandardMaterial({ color: 0x1b2735, roughness: 0.6, metalness: 0.6 }));
      post.position.set(sx * (Ld / 2 + 1.25), 0, 0);
      stage.add(post);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 1.6), new THREE.MeshStandardMaterial({ color: 0x141e2a, roughness: 0.7, metalness: 0.5 }));
      foot.position.set(sx * (Ld / 2 + 1.25), -0.5, 0);
      stage.add(foot);
    }
  }

  /* ---------------- geometría del cable y de las gargantas ---------------- */
  const ropeMat = new THREE.MeshStandardMaterial({ map: ropeTex, color: 0xffffff, roughness: 0.4, metalness: 0.62 });
  const tailMat = new THREE.MeshStandardMaterial({ map: ropeTex, color: 0xffffff, roughness: 0.4, metalness: 0.62 });

  const master = new THREE.Group();
  rotor.add(master);

  const ropeMesh = new THREE.Mesh(new THREE.BufferGeometry(), ropeMat);
  const grooveMesh = new THREE.Mesh(new THREE.BufferGeometry(), grooveMat);
  master.add(ropeMesh, grooveMesh);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(ropeR, ropeR, Htail, 20, 1, false), tailMat);
  stage.add(tail);
  ropeTex.repeat.set(1, 1);
  const tailTex = ropeTex.clone();
  tailTex.needsUpdate = true;
  tailTex.repeat.set(2, 13);
  tailMat.map = tailTex;

  const markerGroup = new THREE.Group();
  master.add(markerGroup);
  const markerGeo = new THREE.SphereGeometry(0.07, 10, 8);
  const markerMat = new THREE.MeshBasicMaterial({ color: 0xff4040 });

  let geo = { s: 1, xc0: -W / 2, alpha: Math.PI / 2, k: TAU / lead, segCount: 280, radial: 8 };

  function helixAngle(x) {
    return geo.alpha + geo.s * geo.k * (x - geo.xc0);
  }

  function buildRopeGeometry() {
    const { s, xc0, alpha, k } = geo;
    const n = 150;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = xc0 + s * W * u;
      const a = alpha + s * k * W * u;
      pts.push(new THREE.Vector3(x, Rc * Math.sin(a), Rc * Math.cos(a)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubular = Math.round(turns * 30);
    const radial = 8;
    const newGeo = new THREE.TubeGeometry(curve, tubular, ropeR, radial, false);
    // longitud de la UV a lo largo del tubo
    const uv = newGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * turns * 14);
    uv.needsUpdate = true;
    ropeMesh.geometry.dispose();
    ropeMesh.geometry = newGeo;
    geo.segCount = tubular;
    geo.radial = radial;
  }

  function buildGrooveGeometry() {
    const sg = state.wrong ? -geo.s : geo.s;
    const { alpha, k, xc0 } = geo;
    const x0 = -Ld / 2 + 0.2;
    const x1 = Ld / 2 - 0.2;
    const n = 150;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const a = alpha + sg * k * (x - xc0);
      pts.push(new THREE.Vector3(x, (Rd + 0.012) * Math.sin(a), (Rd + 0.012) * Math.cos(a)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const newGeo = new THREE.TubeGeometry(curve, 620, 0.03, 5, false);
    grooveMesh.geometry.dispose();
    grooveMesh.geometry = newGeo;
  }

  function buildMarkers() {
    while (markerGroup.children.length) markerGroup.remove(markerGroup.children[0]);
    if (!state.wrong) return;
    const { s, xc0, alpha, k } = geo;
    const Rm = Rc + 0.03;
    for (let m = 1; m < turns * 2; m++) {
      const x = xc0 + s * (m * lead) / 2;
      if ((x - xc0) * s > W) break;
      const a = alpha + s * k * (x - xc0);
      const sp = new THREE.Mesh(markerGeo, markerMat);
      sp.position.set(x, Rm * Math.sin(a), Rm * Math.cos(a));
      markerGroup.add(sp);
    }
  }

  /* ---------------- etiquetas ---------------- */
  const anchorTail = new THREE.Object3D();
  anchorTail.position.set(0, -Htail / 2 + 0.85, 0);
  tail.add(anchorTail);
  stage.addTag('Tiro del cable', anchorTail, { tone: 'teal', dx: 12 });
  const anchorDrum = new THREE.Object3D();
  anchorDrum.position.set(Ld / 2 - 0.5, -(Rd + 0.5), 0.35);
  stage.add(anchorDrum);
  stage.addTag('Tambor acanalado', anchorDrum, { tone: 'amber', dx: 10, dy: 16 });

  /* ---------------- actualización de la escena ---------------- */
  let lastPlayLabel = '';
  function update(f) {
    state.f = Math.max(0, Math.min(1, f));
    const { s, xc0 } = geo;
    const theta = TAU * turns * state.f;
    rotor.rotation.x = theta;
    const xc = xc0 + s * W * state.f;
    tail.position.set(xc, (state.entry === 'top' ? 1 : -1) * (Rc + Htail / 2 - 0.03), 0);
    ropeMesh.geometry.setDrawRange(0, Math.floor(state.f * geo.segCount) * geo.radial * 6);
    const rule = ruleFor(state.dir, state.entry);
    const vueltas = (state.f * turns).toFixed(1).replace('.', ',');
    hud.innerHTML = state.wrong
      ? `<b style="color:#ff6b6b">Mal calibrado</b><span class="sep"></span><span class="mono">${rule.advanceShort}</span><span class="sep"></span>${vueltas} vueltas<span class="sep"></span>${Math.round(state.f * 100)} %`
      : `<b>${rule.advanceShort}</b><span class="sep"></span>${vueltas} vueltas<span class="sep"></span>${Math.round(state.f * 100)} %`;
    if (sliderEl) sliderEl.set(Math.round(state.f * 100));
    const label = state.playing ? `${icon('pause')} Pausar` : `${icon('play')} Reproducir`;
    if (label !== lastPlayLabel) {
      btnPlay.innerHTML = label;
      lastPlayLabel = label;
    }
  }

  /* ---------------- controles ---------------- */
  const dirSeg = buildSeg({
    label: 'Torsión del cable',
    cls: 'seg--teal',
    value: state.dir,
    options: [
      { value: 'z', label: 'Derecho (Z)', sub: 'giro a la derecha' },
      { value: 's', label: 'Izquierdo (S)', sub: 'giro a la izquierda' },
    ],
    onChange: (v) => {
      state.dir = v;
      rebuildForRule();
    },
  });
  const entrySeg = buildSeg({
    label: 'Entrada del cable en el tambor',
    value: state.entry,
    options: [
      { value: 'top', label: 'Por arriba', sub: 'pasa sobre el tambor' },
      { value: 'bottom', label: 'Por debajo', sub: 'pasa bajo el tambor' },
    ],
    onChange: (v) => {
      state.entry = v;
      rebuildForRule();
      frameCamera();
    },
  });
  const wrongSwitch = buildSwitch({
    label: 'Forzar tambor mal calibrado',
    sub: 'gargantas helicoidales al revés',
    checked: false,
    onChange: (v) => {
      state.wrong = v;
      applyWrong();
    },
  });
  const sliderEl = buildSlider({
    label: 'Avance del bobinado',
    min: 0,
    max: 100,
    step: 1,
    value: 0,
    format: (v) => `${v} %`,
    onInput: (v) => {
      state.playing = false;
      update(v / 100);
    },
  });
  ctrl.append(dirSeg, entrySeg, resultEl, wrongSwitch, sliderEl);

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
  const btnPlay = makeAction('lay-play', `${icon('pause')} Pausar`, () => {
    if (!state.playing && state.f >= 1) update(0);
    state.playing = !state.playing;
    update(state.f);
  });
  const btnReset = makeAction('lay-reset', `${icon('reset')} Reiniciar`, () => {
    state.f = 0;
    state.playing = true;
    update(0);
  });
  const btnAuto = makeAction('lay-auto', `${icon('reset')} Auto-rotar`, () => {
    state.autoRotate = !state.autoRotate;
    stage.controls.autoRotate = state.autoRotate;
    btnAuto.classList.toggle('is-on', state.autoRotate);
  });

  function applyRuleUI() {
    const rule = ruleFor(state.dir, state.entry);
    resultEl.innerHTML = state.wrong
      ? `<div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#ff8c8c;font-weight:700">Tambor mal calibrado</div>
         <div style="font-size:22px;font-weight:800;font-family:var(--mono);color:#ff6b6b;margin:2px 0">${rule.advanceShort}</div>
         <div class="small">Las gargantas del tambor van al revés que el cable: las adujas se cruzan.</div>`
      : `<div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);font-weight:700">Sentido de enrollamiento</div>
         <div style="font-size:24px;font-weight:800;font-family:var(--mono);color:var(--amber);margin:2px 0">${rule.advanceShort}</div>
         <div class="small">El cable avanza ${rule.advanceTxt}.</div>`;
    resultEl.className = `callout ${state.wrong ? 'callout--red' : ''}`;
    handEl.innerHTML = handSVG({ advanceRight: rule.advanceRight, palmUp: !(state.entry === 'top') });
    handPill.textContent = `${rule.handShort} · ${rule.palmShort}`;
    handText.innerHTML = `Cable <b>${rule.ropeName}</b> → <b>${rule.handName}</b>. Entrada <b>${rule.entryName}</b> → <b>${rule.palmName}</b>. El pulgar señala el avance: <b style="color:var(--amber)">${rule.advanceTxt}</b>.`;
    tableEl.querySelectorAll('tbody tr').forEach((tr) => {
      tr.classList.toggle('is-focus', tr.dataset.case === `${state.dir}-${state.entry}`);
    });
  }

  function rebuildForRule() {
    const s = (state.dir === 'z') === (state.entry === 'top') ? 1 : -1;
    geo = {
      s,
      xc0: -s * (W / 2),
      alpha: state.entry === 'top' ? Math.PI / 2 : -Math.PI / 2,
      k: TAU / lead,
      segCount: geo.segCount,
      radial: geo.radial,
    };
    buildRopeGeometry();
    buildGrooveGeometry();
    buildMarkers();
    state.f = 0;
    state.playing = !prefersReducedMotion();
    applyRuleUI();
    update(0);
  }

  function applyWrong() {
    buildGrooveGeometry();
    buildMarkers();
    ropeMat.color.set(state.wrong ? 0xff5a5a : 0xffffff);
    ropeMat.emissive.set(state.wrong ? 0x5a0c0c : 0x000000);
    ropeMat.emissiveIntensity = state.wrong ? 0.75 : 0;
    tailMat.color.set(state.wrong ? 0xff5a5a : 0xffffff);
    tailMat.emissive.set(state.wrong ? 0x5a0c0c : 0x000000);
    tailMat.emissiveIntensity = state.wrong ? 0.75 : 0;
    applyRuleUI();
    update(state.f);
  }

  /* cámara según entrada */
  function frameCamera(immediate = false) {
    const top = state.entry === 'top';
    const target = new THREE.Vector3(0, top ? 0.55 : -0.55, 0);
    const pos = new THREE.Vector3(4.9, top ? 2.9 : 2.2, 10.4);
    stage.controls.flyTo(pos, target, { immediate });
  }

  /* ---------------- bucle ---------------- */
  stage.onFrame((dt) => {
    if (!state.playing) return;
    const next = state.f + (dt * state.speed) / 8.5;
    if (next >= 1) {
      update(1);
      state.playing = false;
      update(1);
    } else {
      update(next);
    }
  });

  /* ---------------- arranque ---------------- */
  rebuildForRule();
  state.playing = true;
  frameCamera(true);
  update(0);
  stage.start();

  return () => {
    ropeTex.dispose();
    tailTex.dispose();
    ropeMesh.geometry?.dispose();
    grooveMesh.geometry?.dispose();
    tail.geometry.dispose();
    markerGeo.dispose();
    markerMat.dispose();
    [drumMat, flangeMat, shaftMat, boltMat, grooveMat, ropeMat, tailMat].forEach((m) => m.dispose());
    stage.dispose();
  };
}
