// Módulo 06 · Parada TEMP2000: polea, limitador con imán, detector magnético, T1/T2 y relé RL1.
import { createStage, THREE, TAU, clamp, damp, disposeObject } from '../engine.js';
import { viewHead, buildTable, buildSeg, buildSlider, icon, esc, num, h } from '../ui.js';

const FLOOR_Y = -2.2;
const SHEAVE = { x: -1.05, y: 1.05, r: 0.74, rg: 0.66, t: 0.62 };
const LIMIT = { x: 1.35, y: 0.95, r: 0.48, t: 0.09 };
const WHEEL_PERIOD = 3.2; // s por vuelta completa del limitador (simulación)
const WHEEL_OMEGA = TAU / WHEEL_PERIOD;
const SHEAVE_OMEGA = 1.75;
const MAGNET_HALF = 0.628; // semiventana angular del imán frente al detector (rad)
const BOARD_POS = { x: 3.12, y: 1.12, z: -0.08 };

const SCENARIOS = [
  { value: 'normal', label: 'Marcha normal', sub: 'el limitador gira' },
  { value: 'slip', label: 'Patinan cables', sub: 'polea gira, limitador no' },
  { value: 'nostart', label: 'No arranca', sub: 'E1 activo, eje quieto' },
  { value: 'stuck', label: 'Detector bloqueado', sub: 'marca imán siempre' },
];
const SC_LABEL = Object.fromEntries(SCENARIOS.map((s) => [s.value, s.label]));

const SCENARIO_ROWS = [
  ['Marcha normal', 'El cuadro da marcha (E1) y el limitador gira con el ascensor: el imán pasa por delante del detector una vez por vuelta.', 'T1 y T2 se reinician en cada paso del imán antes de agotar su tiempo.', 'No actúa: el ascensor funciona.'],
  ['Patinan cables', 'La polea de tracción gira, pero los cables resbalan: el limitador no gira y el imán no pasa por delante del detector.', 'E1 activo + detector abierto fuera de imán (sin pulsos) → vence T1.', 'RL1 abre la serie de seguridades y para el ascensor.'],
  ['No arranca', 'El cuadro da marcha (E1), pero el eje no se mueve: el imán se queda quieto delante del detector.', 'E1 activo + imán presente de forma permanente → vence T2.', 'RL1 abre la serie de seguridades y para el ascensor.'],
  ['Detector bloqueado en imán', 'El limitador gira con normalidad, pero el detector se queda «pegado» y señala imán aunque el imán ya no esté.', 'E1 activo + señal de imán permanente → vence T2 (falsa parada).', 'RL1 abre la serie de seguridades: el ascensor se detiene.'],
];

function drawBoardBackground(ctx, W, H) {
  // placa base
  ctx.fillStyle = '#0d3b28';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#08261a';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, W - 12, H - 12);
  // pistas decorativas
  ctx.strokeStyle = '#15583b';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 70 + i * 38;
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(180, y);
    ctx.lineTo(210, y + 18);
    ctx.lineTo(W - 30, y + 18);
    ctx.stroke();
  }
  // cabecera
  ctx.fillStyle = '#ffb800';
  ctx.font = 'bold 34px Consolas, "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TEMP2000', 44, 34);
  ctx.fillStyle = '#9fc4b1';
  ctx.font = 'bold 16px Consolas, "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('PARADA ANTIPATINAJE', W - 30, 34);
  // bloque de bornas de alimentación (izquierda)
  ctx.fillStyle = '#1f7a4d';
  ctx.fillRect(22, 168, 54, 122);
  ctx.strokeStyle = '#0a2c1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 168, 54, 122);
  ctx.fillStyle = '#d7e5ec';
  ctx.font = 'bold 13px Consolas, "Courier New", monospace';
  ctx.textAlign = 'center';
  ['L', 'N', '', ''].forEach((t, i) => {
    const cy = 190 + i * 28;
    ctx.beginPath();
    ctx.arc(49, cy, 9, 0, TAU);
    ctx.fillStyle = '#b9c8d2';
    ctx.fill();
    ctx.strokeStyle = '#31424c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0d2418';
    ctx.fillRect(46, cy - 4, 6, 8);
    if (t) {
      ctx.fillStyle = '#cfe0ea';
      ctx.textAlign = 'right';
      ctx.fillText(t, 18, cy);
    }
  });
  ctx.save();
  ctx.translate(58, 160);
  ctx.fillStyle = '#8fb3a2';
  ctx.font = 'bold 12px Consolas, "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('220 V CA', 0, 0);
  ctx.restore();
  // condensador grande
  ctx.beginPath();
  ctx.arc(320, 120, 36, 0, TAU);
  ctx.fillStyle = '#1b2a3a';
  ctx.fill();
  ctx.strokeStyle = '#5b7186';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(296, 96);
  ctx.lineTo(344, 144);
  ctx.moveTo(344, 96);
  ctx.lineTo(296, 144);
  ctx.stroke();
  // relé RL1
  ctx.fillStyle = '#0b0f14';
  ctx.fillRect(408, 76, 128, 104);
  ctx.strokeStyle = '#334455';
  ctx.lineWidth = 3;
  ctx.strokeRect(408, 76, 128, 104);
  ctx.fillStyle = '#ffb800';
  ctx.font = 'bold 26px Consolas, "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RL1', 472, 128);
  // CI y conectores
  ctx.fillStyle = '#0b1015';
  ctx.fillRect(408, 210, 56, 46);
  ctx.fillRect(486, 210, 56, 46);
  ctx.strokeStyle = '#8093a3';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(414 + i * 9, 210);
    ctx.lineTo(414 + i * 9, 202);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(492 + i * 9, 210);
    ctx.lineTo(492 + i * 9, 202);
    ctx.stroke();
  }
  // bornas inferiores
  const blocks = [
    [168, 'RL1 · serie', 4],
    [330, 'E1 · DET', 4],
    [488, 'RS-485', 3],
  ];
  blocks.forEach(([bx, label, n]) => {
    ctx.fillStyle = '#1f7a4d';
    ctx.fillRect(bx, 356, 148, 58);
    ctx.strokeStyle = '#0a2c1c';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, 356, 148, 58);
    for (let i = 0; i < n; i++) {
      const cx = bx + 148 / (n + 1) * (i + 1);
      ctx.beginPath();
      ctx.arc(cx, 385, 10, 0, TAU);
      ctx.fillStyle = '#b9c8d2';
      ctx.fill();
      ctx.strokeStyle = '#31424c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#0d2418';
      ctx.fillRect(cx - 2, 379, 4, 12);
    }
    ctx.fillStyle = '#a9cbba';
    ctx.font = 'bold 13px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + 74, 438);
  });
  // leyenda LEDs
  ctx.fillStyle = '#a9cbba';
  ctx.font = 'bold 13px Consolas, "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LEDS', 92, 84);
  // tornillos
  ctx.fillStyle = '#8fa2b2';
  [[26, 430], [614, 430], [614, 56], [26, 56]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4a5a66';
    ctx.fillRect(x - 5, y - 1.5, 10, 3);
    ctx.fillStyle = '#8fa2b2';
  });
}

const BOARD_LEDS = [
  { key: 'v5', label: '5V', y: 112, color: '#ff4d4d' },
  { key: 'rl1', label: 'RL1', y: 152, color: '#ff4d4d' },
  { key: 'e1', label: 'E1', y: 192, color: '#4fd18b' },
  { key: 't1', label: 'T1', y: 232, color: '#ff4d4d' },
  { key: 't2', label: 'T2', y: 272, color: '#ff4d4d' },
];

export function mount(root) {
  root.innerHTML = `
    ${viewHead({
      num: '06',
      kicker: 'Seguridad',
      tone: 'teal',
      title: 'Parada TEMP2000: <em>detectar que algo no gira</em>',
      lead: 'El TEMP2000 vigila que el limitador de velocidad gire cuando el cuadro da marcha. Si los cables patinan (la polea gira, el limitador no) o el ascensor no arranca (el imán no se mueve del detector), abre la serie de seguridades y lo para. Elige un escenario y mira qué hacen T1, T2 y RL1.',
      source: '7 ANTIPATINAJE MEGOM · plano TEMP2000.C01 Rev. 1.0 · Electromegom',
    })}

    <div class="workbench">
      <section class="panel stage-panel">
        <div class="stage-wrap stage-wrap--tall" id="stop-wrap">
          <canvas id="stop-canvas" aria-label="Simulación 3D del dispositivo de parada TEMP2000 con polea, limitador, detector magnético y placa"></canvas>
          <div class="stage-top">
            <span class="hint">${icon('cube')} Arrastra para girar · rueda para acercar</span>
            <span class="hud" id="stop-hud"></span>
          </div>
          <div class="stage-bottom" id="stop-actions"></div>
        </div>
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Escenario de prueba</div><span class="pill pill--amber">TEMP2000</span></div>
          <div class="panel-body">
            <div id="stop-scn"></div>
            <div id="stop-t1"></div>
            <div id="stop-t2"></div>
            <div>
              <div class="field-label" style="margin-bottom:6px"><span>Temporizador 1</span><output id="stop-t1-out">0,0 s</output></div>
              <div class="bar-meter"><i id="stop-bar-t1" style="width:0%"></i></div>
            </div>
            <div>
              <div class="field-label" style="margin-bottom:6px"><span>Temporizador 2</span><output id="stop-t2-out">0,0 s</output></div>
              <div class="bar-meter bar-meter--teal"><i id="stop-bar-t2" style="width:0%"></i></div>
            </div>
            <div class="callout" id="stop-state" style="margin-top:4px"></div>
            <p class="note">T1 y T2 son tiempos de simulación ajustables para ver su efecto; el plano TEMP2000 no fija sus valores. La rueda del limitador da una vuelta cada ${num(WHEEL_PERIOD, 1)} s: el imán está frente al detector un 20 % de cada vuelta. Si bajas T1 o T2 por debajo del ciclo normal, el TEMP2000 dará una falsa parada incluso en marcha normal.</p>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>LEDs de la placa</div><span class="pill pill--teal">En directo</span></div>
          <div class="panel-body">
            <div class="led-row" id="stop-leds">
              <span class="led" id="sled-5v"><i></i>5V</span>
              <span class="led" id="sled-rl1"><i></i>RL1</span>
              <span class="led led--green" id="sled-e1"><i></i>E1</span>
              <span class="led" id="sled-t1"><i></i>T1</span>
              <span class="led" id="sled-t2"><i></i>T2</span>
            </div>
            <div id="stop-led-table"></div>
          </div>
        </section>
      </aside>
    </div>

    <div style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Plano de conexionado redibujado</div><span class="pill pill--amber">TEMP2000 · 1/1</span></div>
        <div class="panel-body">
          <div class="wiring-svg">
            <svg viewBox="0 0 900 500" role="img" aria-label="Esquema de conexionado del TEMP2000: alimentación 220 V CA, contacto RL1 en la serie de seguridades, detector magnético de 12 V con imán en el limitador, señal de marcha E1 de 12 V y bus RS-485 al intercomunicador EMBI" style="width:100%;height:auto;display:block">
              <defs>
                <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f5b301"/></marker>
                <marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#dbe6f2"/></marker>
              </defs>
              <rect x="0" y="0" width="900" height="500" rx="14" fill="#0a1119" stroke="#1f2f42"/>
              <text x="24" y="32" fill="#f5b301" font-family="Consolas, monospace" font-size="17" font-weight="700">DISPOSITIVO DE PARADA TEMP2000</text>
              <text x="24" y="52" fill="#93a4b8" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5">Parará el ascensor cuando éste no arranque o patinen los cables</text>

              <!-- Alimentación 220 V CA -->
              <rect x="24" y="84" width="150" height="70" rx="9" fill="#111a25" stroke="#33495f"/>
              <text x="99" y="112" fill="#e6edf5" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" text-anchor="middle">ALIMENTACIÓN</text>
              <text x="99" y="134" fill="#f5b301" font-family="Consolas, monospace" font-size="15" font-weight="700" text-anchor="middle">220 V CA</text>
              <path d="M174 104H262" stroke="#ff7b6b" stroke-width="2.4"/>
              <path d="M174 132H262" stroke="#9fb4c9" stroke-width="2.4"/>
              <text x="218" y="96" fill="#93a4b8" font-family="Consolas, monospace" font-size="10.5" text-anchor="middle">CN1</text>
              <text x="218" y="148" fill="#7d93ab" font-family="Consolas, monospace" font-size="9.5" text-anchor="middle">L · N</text>

              <!-- Placa TEMP2000 -->
              <rect x="262" y="76" width="320" height="260" rx="12" fill="#0f1d2b" stroke="#3c5670" stroke-width="1.6"/>
              <rect x="274" y="86" width="296" height="38" rx="7" fill="#13293a" stroke="#2c4459"/>
              <text x="286" y="112" fill="#f5b301" font-family="Consolas, monospace" font-size="18" font-weight="700">TEMP2000</text>
              <text x="558" y="111" fill="#7d93ab" font-family="Consolas, monospace" font-size="10.5" text-anchor="end">ELECTROMEGOM</text>
              <text x="286" y="146" fill="#93a4b8" font-family="Segoe UI, system-ui, sans-serif" font-size="11.5">LEDs indicadores</text>
              ${['5V · rojo · alimentación 5 V', 'RL1 · rojo · relé RL1 (serie cortada)', 'E1 · verde · cuadro en marcha', 'T1 · rojo · temporizador 1 (fuera de imán)', 'T2 · rojo · temporizador 2 (dentro de imán)'].map((t, i) => {
                const c = i === 2 ? '#4fd18b' : '#ff5b5b';
                const y = 166 + i * 25;
                return `<circle cx="292" cy="${y - 4}" r="5" fill="${c}" opacity="0.9"/><text x="304" y="${y}" fill="#c4d2e0" font-family="Segoe UI, system-ui, sans-serif" font-size="11.2">${t}</text>`;
              }).join('')}
              <text x="286" y="310" fill="#7d93ab" font-family="Consolas, monospace" font-size="9.5">CN6 · serie</text>
              <text x="396" y="310" fill="#7d93ab" font-family="Consolas, monospace" font-size="9.5">CN2 · detector / E1</text>
              <text x="506" y="310" fill="#7d93ab" font-family="Consolas, monospace" font-size="9.5">CN5 · RS-485</text>
              <!-- pines inferiores -->
              <g fill="#b9c8d2" stroke="#31424c" stroke-width="1.5">
                <rect x="279" y="318" width="14" height="12" rx="2"/><rect x="295" y="318" width="14" height="12" rx="2"/>
                <rect x="395" y="318" width="14" height="12" rx="2"/><rect x="413" y="318" width="14" height="12" rx="2"/><rect x="431" y="318" width="14" height="12" rx="2"/>
                <rect x="505" y="318" width="14" height="12" rx="2"/><rect x="522" y="318" width="14" height="12" rx="2"/><rect x="539" y="318" width="14" height="12" rx="2"/>
              </g>

              <!-- Señal de marcha E1 (cuadro -> placa) -->
              <rect x="632" y="76" width="244" height="82" rx="9" fill="#111a25" stroke="#33495f"/>
              <text x="754" y="102" fill="#e6edf5" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" text-anchor="middle">CUADRO DE MANIOBRA</text>
              <text x="754" y="122" fill="#c4d2e0" font-family="Segoe UI, system-ui, sans-serif" font-size="12" text-anchor="middle">Señal de marcha E1</text>
              <text x="754" y="142" fill="#f5b301" font-family="Consolas, monospace" font-size="11.5" font-weight="700" text-anchor="middle">contacto libre de tensión · 12 V</text>
              <path d="M632 118H586" stroke="#f5b301" stroke-width="2.4" marker-end="url(#ar)"/>
              <text x="608" y="108" fill="#f5b301" font-family="Consolas, monospace" font-size="11.5" font-weight="700" text-anchor="middle">E1</text>
              <text x="608" y="134" fill="#93a4b8" font-family="Consolas, monospace" font-size="10.5" text-anchor="middle">12 V</text>

              <!-- Detector magnético + limitador -->
              <rect x="632" y="184" width="244" height="140" rx="9" fill="#111a25" stroke="#33495f"/>
              <text x="754" y="208" fill="#e6edf5" font-family="Segoe UI, system-ui, sans-serif" font-size="13.5" font-weight="700" text-anchor="middle">DETECTOR MAGNÉTICO · 12 V</text>
              <line x1="688" y1="228" x2="688" y2="296" stroke="#5b7186" stroke-width="5" stroke-linecap="round"/>
              <rect x="678" y="252" width="20" height="20" rx="3" fill="#ff5b5b"/>
              <text x="670" y="260" fill="#ff8a8a" font-family="Consolas, monospace" font-size="9.5" text-anchor="end">IMÁN</text>
              <text x="670" y="272" fill="#ff8a8a" font-family="Consolas, monospace" font-size="9.5" text-anchor="end">5×5 mm</text>
              <text x="688" y="314" fill="#93a4b8" font-family="Consolas, monospace" font-size="10" text-anchor="middle">limitador</text>
              <rect x="724" y="242" width="76" height="44" rx="6" fill="#1b2b3d" stroke="#5b7186"/>
              <rect x="724" y="252" width="12" height="24" rx="2" fill="#c9d5e2"/>
              <text x="766" y="260" fill="#e6edf5" font-family="Consolas, monospace" font-size="10.5" font-weight="700" text-anchor="middle">DETECTOR</text>
              <text x="766" y="275" fill="#93a4b8" font-family="Consolas, monospace" font-size="9.5" text-anchor="middle">12 V</text>
              <text x="762" y="302" fill="#93a4b8" font-family="Segoe UI, system-ui, sans-serif" font-size="10">abierto fuera de imán</text>

              <!-- Cable detector -> placa (CN2) -->
              <path d="M762 286V358H438V336" stroke="#c9d5e2" stroke-width="2.2" fill="none" stroke-linejoin="round"/>
              <text x="608" y="350" fill="#93a4b8" font-family="Consolas, monospace" font-size="10" text-anchor="middle">E2 · detector 12 V</text>

              <!-- Serie de seguridades del ascensor (contacto RL1) -->
              <rect x="24" y="388" width="258" height="94" rx="9" fill="#111a25" stroke="#33495f"/>
              <text x="153" y="410" fill="#e6edf5" font-family="Segoe UI, system-ui, sans-serif" font-size="12.5" font-weight="700" text-anchor="middle">SERIE DE SEGURIDADES DEL ASCENSOR</text>
              <text x="153" y="427" fill="#93a4b8" font-family="Segoe UI, system-ui, sans-serif" font-size="11" text-anchor="middle">contacto RL1 cerrado (libre de tensión)</text>
              <circle cx="125" cy="449" r="3.6" fill="#dbe6f2"/>
              <circle cx="181" cy="449" r="3.6" fill="#dbe6f2"/>
              <path d="M129 447L176 436" stroke="#4fd18b" stroke-width="2.6" stroke-linecap="round"/>
              <text x="153" y="470" fill="#4fd18b" font-family="Consolas, monospace" font-size="10.5" font-weight="700" text-anchor="middle">RL1 cerrado en reposo</text>
              <path d="M286 330V406H286V414H286" stroke="none"/>
              <path d="M286 330V410H288" stroke="#dbe6f2" stroke-width="2.2" fill="none" stroke-linejoin="round" marker-end="url(#ar2)"/>
              <path d="M302 330V450H288" stroke="#dbe6f2" stroke-width="2.2" fill="none" stroke-linejoin="round" marker-end="url(#ar2)"/>
              <text x="318" y="384" fill="#93a4b8" font-family="Consolas, monospace" font-size="10">CN6 · contacto RL1 → serie</text>

              <!-- Bus RS-485 al intercomunicador EMBI -->
              <rect x="632" y="394" width="244" height="68" rx="9" fill="#111a25" stroke="#33495f"/>
              <text x="754" y="419" fill="#e6edf5" font-family="Segoe UI, system-ui, sans-serif" font-size="13" font-weight="700" text-anchor="middle">INTERCOMUNICADOR EMBI</text>
              <text x="754" y="441" fill="#39c6d6" font-family="Consolas, monospace" font-size="12" font-weight="700" text-anchor="middle">BUS RS-485 · A · B · GND</text>
              <path d="M539 330V428H632" stroke="#39c6d6" stroke-width="4.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
              <text x="590" y="419" fill="#39c6d6" font-family="Consolas, monospace" font-size="10" text-anchor="middle">CN5 · RS-485</text>

              <text x="318" y="474" fill="#64758a" font-family="Segoe UI, system-ui, sans-serif" font-size="11">Los LEDs T1 y T2 parpadean mientras su temporizador cuenta.</text>
            </svg>
          </div>
          <p class="note" style="margin-top:12px">Plano redibujado del original (Electromegom, TEMP2000.C01 Rev. 1.0, 1/1): alimentación 220 V CA, contacto RL1 cerrado libre de tensión en la serie de seguridades, señal de marcha E1 (contacto libre de tensión del cuadro, 12 V), detector magnético de 12 V con imán de 5×5 mm pegado en el limitador, bus RS-485 al intercomunicador EMBI y cinco LEDs indicadores. El plano original también rotula E3 y C sin desarrollar su función; aquí no se les asigna ninguna que el plano no detalle. El montaje real debe seguir el plano original del fabricante.</p>
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:20px">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Cómo actúa</div><span class="pill pill--red">Serie de seguridades</span></div>
          <div class="panel-body">
            <div class="callout callout--teal"><strong>Dos fallos, dos temporizadores.</strong> Si el ascensor está en marcha (E1) y el imán del limitador no pasa por delante del detector, vence <b>T1</b>: la polea gira pero los cables patinan. Si el imán se queda delante del detector, vence <b>T2</b>: el ascensor no arranca (o el detector se ha quedado bloqueado).</div>
            <div class="callout callout--red"><strong>RL1 abre la serie.</strong> El contacto del relé RL1 es un contacto cerrado libre de tensión que se coloca en la serie de seguridades del ascensor. Cuando el TEMP2000 da la orden de parada, RL1 abre la serie, se corta la maniobra y el ascensor se detiene.</div>
            <div class="callout"><strong>Qué significa «abierto fuera de imán».</strong> El detector es un contacto magnético: con el imán de 5×5 mm pegado en el limitador delante de él se cierra; en cuanto el imán se aleja, se abre. El TEMP2000 usa esos pulsos para saber que el limitador gira.</div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Los cuatro escenarios</div><span class="pill">Didáctico</span></div>
          <div class="panel-body">
            <div id="stop-scn-table"></div>
          </div>
        </section>
    </div>`;

  /* ------------------------------------------------------------------ */
  /*  Tablas                                                              */
  /* ------------------------------------------------------------------ */

  root.querySelector('#stop-led-table').appendChild(
    buildTable({
      cols: ['LED', 'Color', 'Significado en el plano'],
      rows: [
        ['5V', 'Rojo', 'Alimentación 5 V (encendido: correcto)'],
        ['RL1', 'Rojo', 'Relé RL1 (encendido: serie de seguridades cortada)'],
        ['E1', 'Verde', 'Entrada 1 activada (encendido: cuadro en marcha)'],
        ['T1', 'Rojo', 'Temporizador 1: parpadea cuando el ascensor está en marcha fuera de imán'],
        ['T2', 'Rojo', 'Temporizador 2: parpadea cuando el ascensor está en marcha dentro de imán'],
      ],
      source: '7 ANTIPATINAJE MEGOM · plano TEMP2000',
    }, { textWrap: true })
  );
  root.querySelector('#stop-scn-table').appendChild(
    buildTable({
      cols: ['Escenario', 'Qué ocurre', 'Qué lo delata', 'Resultado'],
      rows: SCENARIO_ROWS,
      source: 'Elaboración propia a partir del plano TEMP2000',
    }, { textWrap: true })
  );

  /* ------------------------------------------------------------------ */
  /*  Estado                                                              */
  /* ------------------------------------------------------------------ */

  const state = {
    scenario: 'normal',
    running: true,
    tripped: false,
    reason: '',
    T1: 3.0,
    T2: 1.2,
    t1: 0,
    t2: 0,
    sheave: 0,
    wheel: 0,
    speed: 0,
    present: false,
    autoRotate: false,
  };

  /* ------------------------------------------------------------------ */
  /*  Escena                                                              */
  /* ------------------------------------------------------------------ */

  const canvas = root.querySelector('#stop-canvas');
  const hud = root.querySelector('#stop-hud');
  const actionsEl = root.querySelector('#stop-actions');
  const stateEl = root.querySelector('#stop-state');
  const t1Out = root.querySelector('#stop-t1-out');
  const t2Out = root.querySelector('#stop-t2-out');
  const barT1 = root.querySelector('#stop-bar-t1');
  const barT2 = root.querySelector('#stop-bar-t2');
  const ledEls = {
    v5: root.querySelector('#sled-5v'),
    rl1: root.querySelector('#sled-rl1'),
    e1: root.querySelector('#sled-e1'),
    t1: root.querySelector('#sled-t1'),
    t2: root.querySelector('#sled-t2'),
  };

  const stage = createStage(canvas, {
    fov: 34,
    position: [4.6, 1.9, 7.6],
    target: [0.55, 0.25, 0],
    floor: true,
    floorY: FLOOR_Y,
    shadow: true,
    autoRotate: false,
    autoRotateSpeed: 0.12,
    minRadius: 4,
    maxRadius: 40,
    exposure: 1.07,
  });

  const matSteel = new THREE.MeshStandardMaterial({ color: 0x2a3949, roughness: 0.52, metalness: 0.72 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x141d28, roughness: 0.6, metalness: 0.65 });
  const matBright = new THREE.MeshStandardMaterial({ color: 0xbcc7d4, roughness: 0.28, metalness: 0.92 });
  const matAmber = new THREE.MeshStandardMaterial({ color: 0xf5b301, roughness: 0.4, metalness: 0.45, emissive: 0x3a2a00, emissiveIntensity: 0.5 });
  const matMagnet = new THREE.MeshStandardMaterial({ color: 0xff5b5b, roughness: 0.35, metalness: 0.4, emissive: 0x7a1010, emissiveIntensity: 0.85 });

  function box(w, h2, d, mat, x = 0, y = 0, z = 0, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    return mesh;
  }

  const world = new THREE.Group();
  stage.add(world);

  /* ---------- textura de cable (vetas) ---------- */
  const ropeCanvas = document.createElement('canvas');
  ropeCanvas.width = 32;
  ropeCanvas.height = 64;
  {
    const rc = ropeCanvas.getContext('2d');
    rc.fillStyle = '#6f7b88';
    rc.fillRect(0, 0, 32, 64);
    rc.strokeStyle = '#2c343d';
    rc.lineWidth = 3;
    for (let i = -64; i < 96; i += 16) {
      rc.beginPath();
      rc.moveTo(0, i);
      rc.lineTo(32, i + 28);
      rc.stroke();
    }
  }
  const ropeTex = new THREE.CanvasTexture(ropeCanvas);
  ropeTex.wrapS = ropeTex.wrapT = THREE.RepeatWrapping;
  ropeTex.repeat.set(1, 1.4);
  ropeTex.colorSpace = THREE.SRGBColorSpace;
  const matRope = new THREE.MeshStandardMaterial({ map: ropeTex, color: 0xffffff, roughness: 0.4, metalness: 0.72 });

  /* ---------- polea de tracción y cables ---------- */
  const sheave = new THREE.Group();
  sheave.position.set(SHEAVE.x, SHEAVE.y, 0);
  {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(SHEAVE.r, SHEAVE.r, SHEAVE.t, 52, 1), matSteel);
    wheel.rotation.x = Math.PI / 2;
    wheel.castShadow = true;
    sheave.add(wheel);
    for (let i = 0; i < 6; i++) {
      const spoke = box(0.1, SHEAVE.r * 1.56, SHEAVE.t * 0.72, matDark);
      spoke.rotation.z = (i / 6) * Math.PI;
      sheave.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, SHEAVE.t + 0.16, 24), matBright);
    hub.rotation.x = Math.PI / 2;
    hub.castShadow = true;
    sheave.add(hub);
    for (const z of [-0.24, -0.08, 0.08, 0.24]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(SHEAVE.rg + 0.012, 0.03, 8, 52), matDark);
      ring.position.z = z;
      sheave.add(ring);
    }
    const mark = box(0.13, 0.34, 0.05, matAmber, 0, SHEAVE.rg * 0.55, SHEAVE.t / 2 + 0.02, false);
    sheave.add(mark);
  }
  world.add(sheave);

  // bancada de máquina
  world.add(box(1.55, 0.16, 1.0, matSteel, SHEAVE.x, FLOOR_Y + 0.08, -0.2));
  world.add(box(0.36, 1.9, 0.3, matDark, SHEAVE.x + 0.3, FLOOR_Y + 1.05, -0.42));
  world.add(box(0.62, 0.42, 0.42, matSteel, SHEAVE.x, SHEAVE.y, -0.44));
  world.add(box(2.1, 0.12, 0.3, matSteel, SHEAVE.x, 2.0, -0.44));

  const ROPE_Z = [-0.24, -0.08, 0.08, 0.24];
  const ropeLen = 3.25;
  for (const z of ROPE_Z) {
    for (const sx of [-1, 1]) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, ropeLen, 8), matRope);
      cyl.position.set(SHEAVE.x + sx * SHEAVE.rg, SHEAVE.y - ropeLen / 2, z);
      cyl.castShadow = true;
      world.add(cyl);
    }
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const a = Math.PI - (Math.PI * i) / 22;
      pts.push(new THREE.Vector3(SHEAVE.x + Math.cos(a) * SHEAVE.rg, SHEAVE.y + Math.sin(a) * SHEAVE.rg, z));
    }
    const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.03, 6, false), matRope);
    arc.castShadow = true;
    world.add(arc);
  }

  /* ---------- limitador de velocidad con imán ---------- */
  const limiter = new THREE.Group();
  limiter.position.set(LIMIT.x, LIMIT.y, 0);
  world.add(limiter);
  const magnet = new THREE.Group();
  {
    // soporte
    world.add(box(0.72, 0.12, 0.56, matSteel, LIMIT.x, FLOOR_Y + 0.06, -0.08));
    world.add(box(0.1, 1.75, 0.1, matDark, LIMIT.x, 0.05, -0.14));
    world.add(box(0.2, 0.2, 0.26, matSteel, LIMIT.x, LIMIT.y, -0.12));
    // rueda
    const rim = new THREE.Mesh(new THREE.TorusGeometry(LIMIT.r - 0.03, 0.04, 10, 44), matBright);
    rim.castShadow = true;
    limiter.add(rim);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(LIMIT.r - 0.05, LIMIT.r - 0.05, 0.03, 40), matDark);
    back.rotation.x = Math.PI / 2;
    back.position.z = -0.04;
    limiter.add(back);
    for (let i = 0; i < 3; i++) {
      const spoke = box(0.055, LIMIT.r * 1.72, 0.05, matSteel);
      spoke.rotation.z = (i / 3) * Math.PI;
      limiter.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 20), matBright);
    hub.rotation.x = Math.PI / 2;
    hub.castShadow = true;
    limiter.add(hub);
    // imán 5×5 mm (exagerado para que se vea) en el borde
    magnet.position.set(LIMIT.r - 0.035, 0, 0.03);
    const m = box(0.12, 0.12, 0.07, matMagnet);
    magnet.add(m);
    limiter.add(magnet);
  }

  /* ---------- detector magnético ---------- */
  const detector = new THREE.Group();
  detector.position.set(LIMIT.x + LIMIT.r + 0.1, LIMIT.y, 0.02);
  world.add(detector);
  const detLedMat = new THREE.MeshStandardMaterial({ color: 0x3b1010, emissive: 0xff3030, emissiveIntensity: 0, roughness: 0.3, metalness: 0.1 });
  {
    detector.add(box(0.2, 0.32, 0.18, matDark, 0, 0, 0));
    detector.add(box(0.035, 0.2, 0.13, matBright, -0.115, 0, 0));
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), detLedMat);
    led.position.set(0.02, 0.1, 0.095);
    detector.add(led);
    // cable hasta la placa
    const pts = [
      new THREE.Vector3(detector.position.x, detector.position.y - 0.16, 0),
      new THREE.Vector3(detector.position.x + 0.08, 0.42, 0.02),
      new THREE.Vector3(2.45, 0.28, 0.08),
      new THREE.Vector3(2.78, 0.5, 0.02),
      new THREE.Vector3(2.92, 0.95, -0.02),
    ];
    const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.024, 8, false), matDark);
    cable.castShadow = true;
    world.add(cable);
  }

  /* ---------- placa TEMP2000 ---------- */
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 640;
  boardCanvas.height = 450;
  const bctx = boardCanvas.getContext('2d');
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 640;
  bgCanvas.height = 450;
  drawBoardBackground(bgCanvas.getContext('2d'), 640, 450);
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Group();
  board.position.set(BOARD_POS.x, BOARD_POS.y, BOARD_POS.z);
  board.rotation.y = 0.16;
  {
    const body = box(1.56, 1.12, 0.06, new THREE.MeshStandardMaterial({ color: 0x0c3322, roughness: 0.7, metalness: 0.25 }), 0, 0, 0);
    board.add(body);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.041),
      new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false })
    );
    face.position.z = 0.036;
    board.add(face);
    // postes de montaje
    for (const sx of [-0.55, 0.55]) {
      board.add(box(0.05, 0.7, 0.05, matSteel, sx, 0, -0.12));
    }
  }
  world.add(board);

  function drawBoard(leds) {
    const c = bctx;
    c.drawImage(bgCanvas, 0, 0);
    for (const def of BOARD_LEDS) {
      const on = !!leds[def.key];
      c.save();
      c.beginPath();
      c.arc(56, def.y, 11, 0, TAU);
      c.fillStyle = on ? def.color : '#22332c';
      if (on) {
        c.shadowColor = def.color;
        c.shadowBlur = 26;
      }
      c.fill();
      c.restore();
      c.strokeStyle = '#0b1f16';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(56, def.y, 11, 0, TAU);
      c.stroke();
      c.fillStyle = on ? '#f2f7fb' : '#7e9a8c';
      c.font = 'bold 22px Consolas, "Courier New", monospace';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(def.label, 86, def.y + 1);
    }
    boardTex.needsUpdate = true;
  }

  /* ---------- etiquetas ---------- */
  stage.addTag('Polea de tracción', (v) => v.set(SHEAVE.x - 0.25, SHEAVE.y + SHEAVE.r + 0.04, 0.1), { tone: 'amber', dx: -80, dy: -34 });
  stage.addTag('Cables', (v) => v.set(SHEAVE.x - SHEAVE.rg - 0.05, 0.05, 0.24), { tone: 'teal', dx: -86, dy: 0 });
  stage.addTag('Limitador de velocidad', (v) => v.set(LIMIT.x - 0.05, LIMIT.y + LIMIT.r + 0.04, 0.1), { tone: 'amber', dx: -118, dy: -28 });
  const tagMagnet = stage.addTag('Imán 5×5 mm', magnet, { tone: 'red', dx: -30, dy: 42 });
  stage.addTag('Detector magnético', (v) => v.set(detector.position.x + 0.05, detector.position.y + 0.28, 0.1), { tone: 'teal', dx: 18, dy: -24 });
  stage.addTag('Placa TEMP2000', (v) => v.set(BOARD_POS.x - 0.1, BOARD_POS.y + 0.62, BOARD_POS.z + 0.05), { tone: 'amber', dx: -90, dy: -26 });

  /* ------------------------------------------------------------------ */
  /*  Controles HTML                                                      */
  /* ------------------------------------------------------------------ */

  let scnSeg = null;
  let sliderT1 = null;
  let sliderT2 = null;
  let btnMarcha = null;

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

  function updateMarchaBtn() {
    if (!btnMarcha) return;
    if (state.tripped) {
      btnMarcha.innerHTML = `${icon('reset')} Rearmar RL1 y dar marcha`;
      btnMarcha.classList.remove('is-on');
    } else if (state.running) {
      btnMarcha.innerHTML = `${icon('pause')} Parar marcha`;
      btnMarcha.classList.add('is-on');
    } else {
      btnMarcha.innerHTML = `${icon('play')} Dar marcha (E1)`;
      btnMarcha.classList.remove('is-on');
    }
  }

  btnMarcha = makeAction('stop-marcha', `${icon('pause')} Parar marcha`, () => {
    if (state.tripped) {
      resetScenario(state.scenario, true);
    } else {
      state.running = !state.running;
      if (!state.running) { state.t1 = 0; state.t2 = 0; }
      updateMarchaBtn();
    }
  });
  makeAction('stop-view', `${icon('eye')} Restablecer vista`, () => {
    stage.flyToObject(world, { pad: 1.12, dir: [0.16, 0.22, 1], targetOffset: new THREE.Vector3(-0.1, 0.08, 0) });
  });

  function resetScenario(scenario, startRunning = true) {
    state.scenario = scenario;
    state.tripped = false;
    state.reason = '';
    state.t1 = 0;
    state.t2 = 0;
    state.speed = 0;
    state.running = startRunning;
    state.sheave = 0;
    state.wheel = scenario === 'nostart' ? 0 : -0.95;
    state._lastMs = performance.now();
    if (scnSeg) scnSeg.setValue(scenario);
    updateMarchaBtn();
  }

  /* ---------- leyendas de estado ---------- */
  function stateInfo() {
    const sc = state.scenario;
    if (state.tripped) {
      if (state.reason === 'T1') {
        return {
          tone: 'red',
          title: 'Parada por T1 · los cables patinan',
          text: 'E1 estaba activo, pero el imán del limitador dejó de pasar por delante del detector. T1 agotó su tiempo, RL1 abrió la serie de seguridades y la marcha se ha cortado.',
        };
      }
      if (sc === 'stuck') {
        return {
          tone: 'red',
          title: 'Parada por T2 · detector bloqueado en imán',
          text: 'El limitador gira, pero el detector se ha quedado marcando imán de forma permanente. El TEMP2000 lo interpreta como que el ascensor no arranca: vence T2, RL1 abre la serie y lo para. Es una parada indebida provocada por el detector.',
        };
      }
      return {
        tone: 'red',
        title: 'Parada por T2 · el ascensor no arranca',
        text: 'El cuadro da marcha (E1), pero el imán sigue delante del detector: el eje no se mueve. T2 agota su tiempo, RL1 abre la serie de seguridades y el ascensor se para.',
      };
    }
    if (!state.running) {
      return { tone: 'quiet', title: 'Ascensor parado', text: 'E1 inactivo: el cuadro no está dando marcha. T1 y T2 permanecen a cero y RL1 sigue en reposo (contacto cerrado).' };
    }
    if (sc === 'stuck') {
      return { tone: 'quiet', title: 'Marcha con detector bloqueado', text: 'El limitador gira con normalidad, pero el detector marca imán siempre. T2 está contando: en cuanto venza su tiempo, RL1 abrirá la serie.' };
    }
    if (sc === 'slip') {
      return { tone: 'quiet', title: 'La polea gira, el limitador no', text: 'E1 está activo y el detector no ve el imán: T1 está contando. Si el imán no pasa antes de que venza T1, RL1 abrirá la serie de seguridades.' };
    }
    if (sc === 'nostart') {
      return { tone: 'quiet', title: 'Marcha dada, pero el eje no gira', text: 'E1 está activo y el imán sigue delante del detector: T2 está contando. Si no se mueve antes de que venza T2, RL1 abrirá la serie.' };
    }
    return { tone: 'green', title: 'Marcha normal', text: 'El limitador gira con el ascensor: el imán pasa por delante del detector una vez por vuelta y reinicia T1 y T2 antes de que agoten su tiempo. RL1 permanece en reposo (contacto cerrado).' };
  }

  function applyStateInfo(info) {
    stateEl.className = `callout ${info.tone === 'red' ? 'callout--red' : info.tone === 'green' ? 'callout--green' : info.tone === 'quiet' ? 'callout--quiet' : ''}`;
    stateEl.innerHTML = `<strong>${esc(info.title)}.</strong> ${esc(info.text)}`;
  }

  /* ---------- construcción de controles ---------- */
  scnSeg = buildSeg({
    id: 'stop-scn',
    label: 'Elige el escenario',
    cls: 'seg--grid',
    value: state.scenario,
    options: SCENARIOS,
    onChange: (v) => {
      resetScenario(v, true);
    },
  });
  root.querySelector('#stop-scn').appendChild(scnSeg);

  sliderT1 = buildSlider({
    id: 'stop-t1-slider',
    label: 'T1 · retardo sin imán',
    min: 1,
    max: 8,
    step: 0.1,
    value: state.T1,
    format: (v) => `${num(v, 1)} s`,
    onInput: (v) => {
      state.T1 = v;
    },
    help: 'Tiempo máximo en marcha sin que el imán pase por el detector.',
  });
  root.querySelector('#stop-t1').appendChild(sliderT1);

  sliderT2 = buildSlider({
    id: 'stop-t2-slider',
    label: 'T2 · retardo con imán presente',
    min: 0.3,
    max: 5,
    step: 0.1,
    value: state.T2,
    format: (v) => `${num(v, 1)} s`,
    onInput: (v) => {
      state.T2 = v;
    },
    help: 'Tiempo máximo en marcha con el imán parado delante del detector.',
  });
  root.querySelector('#stop-t2').appendChild(sliderT2);

  /* ------------------------------------------------------------------ */
  /*  Bucle                                                               */
  /* ------------------------------------------------------------------ */

  let lastUiSig = '';
  let lastLedState = { v5: null, rl1: null, e1: null, t1: null, t2: null };
  let lastBoardSig = '';
  let lastInfoTitle = '';
  let lastBlinkPresent = null;

  stage.onFrame((dt, t) => {
    // tiempo real acotado: los temporizadores no se ralentizan si la GPU va justa
    const nowMs = performance.now();
    if (state._lastMs == null) state._lastMs = nowMs;
    const rdt = Math.min(0.4, Math.max(0, (nowMs - state._lastMs) / 1000));
    state._lastMs = nowMs;
    const sc = state.scenario;
    const targetSpeed = state.running && !state.tripped ? 1 : 0;
    state.speed = damp(state.speed, targetSpeed, 7, rdt);
    if (Math.abs(state.speed - targetSpeed) < 0.004) state.speed = targetSpeed;
    const sp = state.speed;
    const sheaveSpeed = sc === 'nostart' ? 0 : sp;
    const ropeSpeed = sc === 'slip' ? 0 : sheaveSpeed;
    const wheelSpeed = sc === 'normal' || sc === 'stuck' ? sp : 0;

    state.sheave -= sheaveSpeed * SHEAVE_OMEGA * rdt;
    state.wheel -= wheelSpeed * WHEEL_OMEGA * rdt;
    sheave.rotation.z = state.sheave;
    limiter.rotation.z = state.wheel;
    ropeTex.offset.y -= ropeSpeed * rdt * 1.5;

    const ang = ((state.wheel % TAU) + TAU) % TAU;
    const near = Math.min(ang, TAU - ang) <= MAGNET_HALF;
    const present = sc === 'stuck' ? true : near;
    state.present = present;

    // temporizadores
    if (state.running && !state.tripped) {
      if (!present) state.t1 += rdt; else state.t1 = 0;
      if (present) state.t2 += rdt; else state.t2 = 0;
      if (state.t1 >= state.T1) {
        state.tripped = true;
        state.reason = 'T1';
        state.running = false;
        updateMarchaBtn();
      } else if (state.t2 >= state.T2) {
        state.tripped = true;
        state.reason = 'T2';
        state.running = false;
        updateMarchaBtn();
      }
    } else if (!state.tripped && !state.running) {
      state.t1 = 0;
      state.t2 = 0;
    }
    const t1 = Math.min(state.t1, state.T1);
    const t2 = Math.min(state.t2, state.T2);

    // LED del detector
    const detOn = present;
    if (detOn !== lastBlinkPresent) {
      lastBlinkPresent = detOn;
      detLedMat.emissiveIntensity = detOn ? 2.2 : 0;
      detLedMat.color.setHex(detOn ? 0xffc0c0 : 0x3b1010);
    }

    // LEDs (parpadeo de T1/T2 mientras cuentan)
    const blinkOn = Math.floor(t * 3.4) % 2 === 0;
    const counting = state.running && !state.tripped;
    const leds = {
      v5: true,
      rl1: state.tripped,
      e1: counting,
      t1: counting && !present && state.t1 > 0.03 && blinkOn,
      t2: counting && present && state.t2 > 0.03 && blinkOn,
    };

    // barras de temporizador (cada frame)
    const p1 = clamp((t1 / state.T1) * 100, 0, 100);
    const p2 = clamp((t2 / state.T2) * 100, 0, 100);
    barT1.style.width = `${p1.toFixed(1)}%`;
    barT2.style.width = `${p2.toFixed(1)}%`;
    t1Out.textContent = `${num(t1, 1)} s / ${num(state.T1, 1)} s`;
    t2Out.textContent = `${num(t2, 1)} s / ${num(state.T2, 1)} s`;

    // LEDs HTML
    for (const k of ['v5', 'rl1', 'e1', 't1', 't2']) {
      if (lastLedState[k] !== leds[k]) {
        lastLedState[k] = leds[k];
        ledEls[k].classList.toggle('on', leds[k]);
      }
    }

    // texto de estado + HUD
    const info = stateInfo();
    const sig = `${info.title}|${state.scenario}|${state.running}|${state.tripped}|${state.reason}|${leds.t1}|${leds.t2}`;
    if (sig !== lastUiSig) {
      lastUiSig = sig;
      if (lastInfoTitle !== info.title) {
        lastInfoTitle = info.title;
        applyStateInfo(info);
      }
      const mode = state.tripped ? 'RL1 ABIERTO' : counting ? (sc === 'normal' ? 'MARCHA NORMAL' : SC_LABEL[sc].toUpperCase()) : 'PARADO';
      hud.innerHTML = `<b>TEMP2000</b><span class="sep"></span>${esc(SC_LABEL[sc])}<span class="sep"></span>${mode}`;
    }

    const boardSig = `${leds.v5 ? 1 : 0}${leds.rl1 ? 1 : 0}${leds.e1 ? 1 : 0}${leds.t1 ? 1 : 0}${leds.t2 ? 1 : 0}`;
    if (boardSig !== lastBoardSig) {
      lastBoardSig = boardSig;
      drawBoard(leds);
    }
  });

  /* ---------- arranque ---------- */
  resetScenario('normal', true);
  drawBoard({ v5: true, rl1: false, e1: true, t1: false, t2: false });
  applyStateInfo(stateInfo());
  stage.flyToObject(world, { pad: 1.12, dir: [0.16, 0.22, 1], targetOffset: new THREE.Vector3(-0.1, 0.08, 0), immediate: true });
  stage.onResume(() => { state._lastMs = performance.now(); });
  stage.start();

  return () => {
    stage.dispose();
  };
}
