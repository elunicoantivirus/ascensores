// Manual completo del VK-3 (transcripción de 5 1 MNUAL PESACARGAS.pdf, pp. 1–8)
// con simulador del display de 4 dígitos y las teclas MENU / → / ↑.
import { buildTable, buildSlider, icon, h, esc } from '../ui.js';
import { VK3_MANUAL, VK3 } from '../data.js';

const M = VK3_MANUAL;

const ol = (items) => `<ol class="vk-ol">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
const ul = (items) => `<ul class="vk-ul">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const src = (t) => `<p class="note" style="margin-top:8px">Fuente: ${esc(t)}</p>`;

export function mountVk3Manual(host) {
  if (!host) return () => {};

  host.innerHTML = `
    <div class="two-col" style="margin-top:22px">
      <section class="panel" id="vk-sim-panel">
        <div class="panel-head"><div class="panel-title"><i></i>Simulador del display y las teclas</div><span class="pill pill--teal" id="vk-mode-pill">Peso</span></div>
        <div class="panel-body">
          <p class="note" style="margin:0 0 10px">Réplica funcional del panel del VK-3 según el manual: display de 4 dígitos, LEDs de alarma y teclas MENU, → y ↑. Cambia la carga para ver conmutar las alarmas y entra en el menú para recorrer y modificar parámetros.</p>
          <div class="vk-sim">
            <div class="seg-display vk-display" id="vk-display"><span class="digits" id="vk-digits">0</span><small id="vk-unit">kg</small></div>
            <div class="led-row" id="vk-leds" style="margin-top:10px">
              <span class="led led--amber" id="vk-led-alc"><i></i>AL-C</span>
              <span class="led" id="vk-led-als"><i></i>AL-S</span>
              <span class="led led--amber" id="vk-led-aux"><i></i>AUX</span>
            </div>
            <div class="vk-keys" style="margin-top:12px">
              <button type="button" class="vk-key" id="vk-key-menu"><b>MENU</b><small>recorre · confirma</small></button>
              <button type="button" class="vk-key" id="vk-key-right"><b>→</b><small>entra · fija dígito</small></button>
              <button type="button" class="vk-key" id="vk-key-up"><b>↑</b><small>incrementa · muestra</small></button>
            </div>
          </div>
          <div id="vk-load-ctrl" style="margin-top:14px"></div>
          <div class="callout callout--quiet" id="vk-hint" style="margin-top:10px;min-height:44px"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="btn btn--ghost btn--sm" id="vk-reset">${icon('reset')} Reiniciar valores de fábrica</button>
          </div>
        </div>
      </section>

      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Recorrido del menú</div><span class="pill pill--amber">${M.menuTree.length} pasos</span></div>
          <div class="panel-body">
            ${ol(M.menuTree)}
            <div class="callout callout--teal" style="margin-top:10px">${ul(M.notes)}</div>
            ${src(M.notesSource)}
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><i></i>Cómo se modifica un parámetro</div><span class="pill pill--teal">4 pasos + reglas</span></div>
          <div class="panel-body">
            ${ol(M.paramEdit)}
            <div id="vk-keys-help" style="margin-top:10px"></div>
          </div>
        </section>
      </div>
    </div>

    <div class="two-col" style="margin-top:18px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Calibración normal (CErO y PESO)</div><span class="pill pill--amber">Cabina vacía + peso conocido</span></div>
        <div class="panel-body">
          ${ol(M.calibration.normal)}
          <div class="callout callout--quiet" style="margin-top:8px">Recomendación del manual: usar un peso conocido de al menos el <b>50 %</b> de la carga completa. Primero el cero y después el peso.</div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Calibración TCE (células de transmisión directa)</div><span class="pill pill--teal">CELL</span></div>
        <div class="panel-body">
          ${ol(M.calibration.tce)}
          <div class="callout callout--quiet" style="margin-top:8px">El valor de carga de la célula viene en el extremo de su cable y es su valor de calibración de fábrica.</div>
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:18px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Alarmas: AL C, AL S y AL A</div><span class="pill pill--red">${M.alarms.rows.length} alarmas</span></div>
        <div class="panel-body">
          <div id="vk-alarms"></div>
          <p class="note" style="margin-top:8px">${esc(M.alarms.note)}</p>
          ${src(M.alarms.source)}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Funciones auxiliares: CAdE, ConF y CLAV</div><span class="pill pill--teal">Ajustes</span></div>
        <div class="panel-body">
          <div class="callout" style="margin-bottom:10px">${esc(M.aux.cade)}</div>
          <div id="vk-conf"></div>
          <div style="margin-top:12px">${ul(M.aux.clav)}</div>
          ${src(M.aux.source)}
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:18px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Modo de bajo consumo</div><span class="pill pill--teal">Display apagado</span></div>
        <div class="panel-body">
          <p class="small" style="color:#c9d5e2;line-height:1.55;margin:0 0 8px">${esc(M.lowPower.why)}</p>
          <div class="field-label" style="margin-bottom:6px"><span>Entra en bajo consumo</span></div>
          ${ul(M.lowPower.enter)}
          <div class="callout callout--teal" style="margin-top:8px"><strong>Salir:</strong> ${esc(M.lowPower.exit)}</div>
          ${src(M.lowPower.source)}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Alimentación y fusible</div><span class="pill pill--amber">100 mA</span></div>
        <div class="panel-body">
          <div id="vk-power"></div>
          <div class="callout callout--red" style="margin-top:10px">${esc(M.fuse)}</div>
          ${src(M.fuseSource)}
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:18px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Mensajes de error (Err1–Err5)</div><span class="pill pill--red">${M.errors.rows.length} mensajes</span></div>
        <div class="panel-body">
          <div id="vk-errors"></div>
          <div class="callout callout--red" style="margin-top:10px">${esc(M.errors.note)}</div>
          ${src(M.errors.source)}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Guía rápida de configuración</div><span class="pill pill--teal">Resumen</span></div>
        <div class="panel-body">
          ${ol(M.quickGuide)}
          ${src(M.quickGuideSource)}
        </div>
      </section>
    </div>

    <div class="two-col" style="margin-top:18px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Cableado y display de cabina</div><span class="pill pill--teal">Bornes</span></div>
        <div class="panel-body">
          <div class="vk-wire-colors" style="margin-bottom:10px">
            ${M.wiring.cell.map((c) => `<span class="vk-wire" style="--c:${c}">${esc(c)}</span>`).join('')}
          </div>
          <div id="vk-wiring"></div>
          <div class="callout" style="margin-top:10px">${esc(M.wiring.hold)}</div>
          <div id="vk-cabin"></div>
          ${src(M.wiring.source)}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Panel, teclado y bornes del equipo</div><span class="pill pill--amber">${M.panel.leds.length} LEDs + display</span></div>
        <div class="panel-body">
          <div id="vk-panel"></div>
          <h4 class="mi-sub">Cotas del equipo (mm)</h4>
          <div id="vk-dims"></div>
          <p class="note" style="margin-top:8px">${esc(M.dims.note)}</p>
          ${src(M.dims.source)}
        </div>
      </section>
    </div>`;

  /* ---------------- tablas de datos ---------------- */
  host.querySelector('#vk-keys-help').appendChild(
    buildTable({ cols: ['Tecla', 'Qué hace'], rows: M.keysHelp }, { textWrap: true })
  );
  host.querySelector('#vk-alarms').appendChild(
    buildTable({ cols: ['Parámetro', 'Alarma', 'Significado'], rows: M.alarms.rows }, { textWrap: true })
  );
  host.querySelector('#vk-conf').appendChild(
    buildTable({ cols: M.aux.conf.cols, rows: M.aux.conf.rows }, { textWrap: true })
  );
  host.querySelector('#vk-power').appendChild(
    buildTable({ cols: M.power.cols, rows: M.power.rows, source: M.power.source }, { textWrap: true })
  );
  host.querySelector('#vk-errors').appendChild(
    buildTable({ cols: M.errors.cols, rows: M.errors.rows }, { textWrap: true })
  );
  host.querySelector('#vk-wiring').appendChild(
    buildTable({ cols: ['Conexión', 'Detalle'], rows: M.wiring.rows }, { textWrap: true })
  );
  host.querySelector('#vk-cabin').appendChild(
    buildTable({ cols: ['Display de cabina', 'Descripción'], rows: M.cabinDisplay }, { textWrap: true })
  );
  const panelRows = [
    ...M.panel.leds.map(([k, v]) => [`LED ${k}`, v]),
    ['Display', M.panel.display],
    ...M.panel.keys.map(([k, v]) => [`Tecla ${k}`, v]),
    ['Bornes de célula', M.panel.terminals.join(' · ')],
    ...M.panel.relays.map(([k, v]) => [`Relé ${k}`, v]),
    ['Display de cabina', M.panel.cabin],
    ...M.panel.power.map((p, i) => [`Alimentación ${i + 1}`, p]),
  ];
  host.querySelector('#vk-panel').appendChild(
    buildTable({ cols: ['Elemento', 'Detalle'], rows: panelRows, source: M.panel.source }, { maxHeight: true, textWrap: true })
  );
  host.querySelector('#vk-dims').appendChild(
    buildTable({ cols: M.dims.cols, rows: M.dims.rows }, { maxHeight: true })
  );

  /* ---------------- simulador ---------------- */
  const defaults = () => [
    { id: 'alc', name: 'AL C', kind: 'num', value: VK3.alarms?.full ?? 630, unit: 'kg' },
    { id: 'als', name: 'AL S', kind: 'num', value: VK3.alarms?.overload ?? 693, unit: 'kg' },
    { id: 'ala', name: 'AL A', kind: 'num', value: VK3.alarms?.aux ?? 315, unit: 'kg' },
    { id: 'cero', name: 'CErO', kind: 'action' },
    { id: 'peso', name: 'PESO', kind: 'num', value: VK3.nominal ?? 630, unit: 'kg' },
    { id: 'cell', name: 'CELL', kind: 'num', value: 0, unit: 'kg' },
    { id: 'cade', name: 'CAdE', kind: 'num', value: 0, unit: 'kg', max: 50 },
    { id: 'conf', name: 'ConF', kind: 'num', value: 0, unit: '', max: 3 },
    { id: 'clav', name: 'CLAV', kind: 'num', value: 0, unit: '' },
  ];
  let params = defaults();
  const S = {
    mode: 'peso',
    pIdx: 0,
    digits: [0, 0, 0, 0],
    cursor: 0,
    timer: 0,
    countdown: 0,
    peek: 0,
    load: 0,
    msg: 'Peso mostrado en el display. Pulsa MENU para entrar en el menú.',
  };

  const digitsEl = host.querySelector('#vk-digits');
  const unitEl = host.querySelector('#vk-unit');
  const displayEl = host.querySelector('#vk-display');
  const modePill = host.querySelector('#vk-mode-pill');
  const hintEl = host.querySelector('#vk-hint');
  const ledAlc = host.querySelector('#vk-led-alc');
  const ledAls = host.querySelector('#vk-led-als');
  const ledAux = host.querySelector('#vk-led-aux');
  const getP = (id) => params.find((p) => p.id === id);
  const cur = () => params[S.pIdx];
  const digitsToNum = () => S.digits.reduce((n, d) => n * 10 + d, 0);
  const padNum = (v) => [0, 0, 0, 0].map((_, i) => Math.floor((Math.max(0, Math.min(9999, v)) / Math.pow(10, 3 - i))) % 10);

  function nextIdx(i) {
    let n = i;
    for (let k = 0; k < params.length; k++) {
      n = (n + 1) % params.length;
      if (n === 0) return -1; // vuelta al peso
      const p = params[n];
      if (p.id === 'clav' && getP('clav').value === 0) continue; // CLAV solo si la clave no es 0
      return n;
    }
    return -1;
  }

  function advanceAfterCommit() {
    const n = nextIdx(S.pIdx);
    if (n < 0) {
      S.mode = 'peso';
      S.msg = 'Menú terminado: vuelta al peso.';
    } else {
      S.pIdx = n;
      S.mode = 'menu';
    }
  }

  function commitValue() {
    const p = cur();
    let val = digitsToNum();
    if (p.id === 'cade' && val > 50) {
      val = 50;
      S.msg = 'CAdE almacenado con el máximo permitido de 50 kg.';
    } else if (p.id === 'conf') {
      val = val % 4;
      S.msg = `ConF = ${val} almacenado.`;
    } else {
      S.msg = `${p.name} = ${val}${p.unit ? ' ' + p.unit : ''} almacenado.`;
    }
    p.value = val;
    S.mode = 'countdown';
    S.countdown = 3;
    S.timer = 0.7;
  }

  function pressMenu() {
    S.peek = 0;
    switch (S.mode) {
      case 'peso':
        S.mode = 'menu';
        S.pIdx = 0;
        S.msg = 'MENU recorre los parámetros. → entra a modificar; ↑ muestra el contenido.';
        break;
      case 'menu': {
        const n = nextIdx(S.pIdx);
        S.msg = 'Parámetro seleccionado. → entra a modificar; ↑ muestra el contenido.';
        if (n < 0) {
          S.mode = 'peso';
          S.msg = 'Fin del ciclo del menú: vuelve a mostrar el peso.';
        } else S.pIdx = n;
        break;
      }
      case 'edit':
        S.mode = 'confirm';
        S.timer = 10;
        S.msg = 'Valor recogido (display intermitente 10 s). Pulsa MENU otra vez para confirmar y almacenar.';
        break;
      case 'confirm':
        commitValue();
        break;
      case 'actionConfirm':
        S.mode = 'countdown';
        S.countdown = 3;
        S.timer = 0.7;
        S.msg = 'Confirmado: cuenta atrás y pasa al siguiente parámetro.';
        break;
      default:
        break;
    }
    render();
  }

  function pressRight() {
    S.peek = 0;
    if (S.mode === 'menu') {
      const p = cur();
      if (p.kind === 'action') {
        S.mode = 'actionConfirm';
        S.timer = 10;
        S.msg = 'Pulsa MENU mientras parpadea (10 s) para confirmar la puesta a cero.';
      } else {
        S.mode = 'edit';
        S.digits = padNum(p.value);
        S.cursor = p.id === 'conf' ? 3 : 0;
        S.msg = p.id === 'clav'
          ? 'Editando la clave con → (dígito) y ↑ (valor). Sale de fábrica en 0000: acceso libre.'
          : `Editando ${p.name}: el dígito de la izquierda parpadea. → fija el dígito y pasa al siguiente; ↑ incrementa.`;
      }
    } else if (S.mode === 'edit') {
      if (cur().id === 'conf') S.cursor = 3;
      else S.cursor = (S.cursor + 1) % 4;
    }
    render();
  }

  function pressUp() {
    if (S.mode === 'menu') {
      const p = cur();
      if (p.kind === 'action') S.msg = 'CErO no guarda un valor numérico: pulsa → para iniciar la puesta a cero.';
      else if (p.id === 'clav') S.msg = 'Con CLAV, ↑ muestra la versión del programa (dato no incluido en el manual).';
      else {
        S.peek = 1.8;
        S.msg = `Contenido de ${p.name}: ${p.value}${p.unit ? ' ' + p.unit : ''}.`;
      }
    } else if (S.mode === 'edit') {
      const p = cur();
      if (p.id === 'conf') S.digits[3] = (S.digits[3] + 1) % 4;
      else S.digits[S.cursor] = (S.digits[S.cursor] + 1) % 10;
    }
    render();
  }

  function reset() {
    params = defaults();
    Object.assign(S, {
      mode: 'peso', pIdx: 0, digits: [0, 0, 0, 0], cursor: 0, timer: 0, countdown: 0, peek: 0, load: 0,
      msg: 'Valores de fábrica restaurados: AL C 630, AL S 693, AL A 315, PESO 630, CAdE 0, ConF 0, CLAV 0000.',
    });
    slider?.set(0);
    render();
  }

  function render() {
    const p = cur();
    let text = '';
    let unit = '';
    let cursor = -1;
    let blink = false;
    if (S.mode === 'peso') {
      text = String(Math.round(S.load));
      unit = 'kg';
    } else if (S.mode === 'menu') {
      if (S.peek > 0 && p.kind === 'num') {
        text = String(p.value).padStart(4, ' ');
        unit = p.unit || '';
      } else {
        text = p.name;
      }
    } else if (S.mode === 'edit') {
      text = S.digits.join('');
      unit = p.unit || '';
      cursor = S.cursor;
    } else if (S.mode === 'confirm') {
      text = S.digits.join('');
      unit = p.unit || '';
      blink = true;
    } else if (S.mode === 'actionConfirm') {
      text = p.name;
      blink = true;
    } else if (S.mode === 'countdown') {
      text = String(Math.max(1, S.countdown));
    }
    digitsEl.innerHTML = [...text].map((ch, i) => `<span class="vk-digit${i === cursor ? ' is-cursor' : ''}">${esc(ch)}</span>`).join('');
    unitEl.textContent = unit;
    displayEl.classList.toggle('is-blink', blink);
    const w = Math.round(S.load);
    ledAlc.classList.toggle('on', w >= getP('alc').value);
    ledAls.classList.toggle('on', w >= getP('als').value);
    ledAux.classList.toggle('on', w >= getP('ala').value);
    const labels = { peso: 'Peso', menu: `Menú · ${p.name}`, edit: `Editando ${p.name}`, confirm: 'Confirmar valor', actionConfirm: 'Confirmar CErO', countdown: 'Cuenta atrás' };
    modePill.textContent = labels[S.mode] || S.mode;
  }

  function tickHint() {
    let extra = '';
    if (S.mode === 'confirm' || S.mode === 'actionConfirm') extra = `<br><b>Quedan ${Math.max(0, S.timer).toFixed(1)} s</b> de intermitencia.`;
    else if (S.mode === 'countdown') extra = `<br><b>Cuenta atrás: ${Math.max(1, S.countdown)}</b>`;
    else if (S.mode === 'edit') extra = '<br>Dígito seleccionado: el que parpadea.';
    hintEl.innerHTML = `${esc(S.msg)}${extra}`;
  }

  const timerId = setInterval(() => {
    let changed = false;
    if (S.peek > 0) {
      S.peek -= 0.1;
      if (S.peek <= 0) {
        S.peek = 0;
        changed = true;
      }
    }
    if (S.mode === 'confirm' || S.mode === 'actionConfirm') {
      S.timer -= 0.1;
      if (S.timer <= 0) {
        S.timer = 0;
        S.mode = 'menu';
        S.peek = 0;
        S.msg = 'Intermitencia terminada sin confirmar: no se almacena y el display vuelve al parámetro.';
        changed = true;
      }
    } else if (S.mode === 'countdown') {
      S.timer -= 0.1;
      if (S.timer <= 0) {
        S.countdown -= 1;
        S.timer = 0.7;
        if (S.countdown <= 0) {
          advanceAfterCommit();
        }
        changed = true;
      }
    }
    if (changed) render();
    tickHint();
  }, 100);

  const slider = buildSlider({
    label: 'Carga en cabina (simulación)',
    id: 'vk-load',
    min: 0,
    max: 800,
    step: 5,
    value: 0,
    format: (v) => `${v} kg`,
    onInput: (v) => {
      S.load = v;
      if (S.mode === 'peso') render();
      tickHint();
    },
  });
  host.querySelector('#vk-load-ctrl').appendChild(slider);

  host.querySelector('#vk-key-menu').addEventListener('click', pressMenu);
  host.querySelector('#vk-key-right').addEventListener('click', pressRight);
  host.querySelector('#vk-key-up').addEventListener('click', pressUp);
  host.querySelector('#vk-reset').addEventListener('click', reset);

  render();
  tickHint();

  return () => clearInterval(timerId);
}
