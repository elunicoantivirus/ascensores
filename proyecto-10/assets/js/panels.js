// Plantillas del laboratorio: panel lateral, herramientas, HUD y leyenda.
import { MODELS, MODEL_ORDER, MODULE_BY_MODE, STRUCTURE_COLORS, FLOORS, CEILINGS, SAFETY, INSTALL_CHECK } from './data.js';
import { icon } from './icons.js';

export function maxStops(modelId) { return Math.max(...MODELS[modelId].stops); }
export function clampStops(modelId, n) { return Math.max(2, Math.min(maxStops(modelId), n || 2)); }
export function sceneStops(s) {
  if (s.mode === 'modelos' || s.mode === 'acabados' || s.mode === 'seguridad') return 2;
  return clampStops(s.modelId, s.stops);
}

const chip = (label, value, tone = 'gold') => `<div class="hud-chip ${tone}"><span>${label}</span><b>${value}</b></div>`;

function panelHead(m) {
  return `<div class="panel-head"><div><span class="panel-kicker">Módulo ${m.num} · ${m.kicker}</span><h3>${m.title}</h3><p>${m.intro}</p></div></div>`;
}

function modelSeg(s, label = 'Modelo') {
  return `<div class="panel-section"><div class="panel-label"><span>${label}</span></div><div class="segmented">${MODEL_ORDER.map(id => {
    const m = MODELS[id];
    return `<button type="button" class="${id === s.modelId ? 'is-active' : ''}" data-act="model" data-val="${id}">${m.name}<small>${m.outerDia} mm</small></button>`;
  }).join('')}</div></div>`;
}

function stopsSeg(s) {
  const n = maxStops(s.modelId);
  const items = [];
  for (let k = 2; k <= n; k++) items.push(`<button type="button" class="${k === s.stops ? 'is-active' : ''}" data-act="stops" data-val="${k}">${k}<small>paradas</small></button>`);
  return `<div class="panel-section"><div class="panel-label"><span>Paradas</span><em>máx. documentado: ${n}</em></div><div class="segmented">${items.join('')}</div></div>`;
}

function statRow(label, value) { return `<div class="stat-row"><span>${label}</span><b>${value}</b></div>`; }

/* ====================================================================== */
export function sideHTML(s) {
  const m = MODELS[s.modelId];
  const mod = MODULE_BY_MODE[s.mode];
  let html = panelHead(mod);

  if (s.mode === 'mecanica') {
    const atTop = s._floor >= sceneStops(s) - 1;
    html += modelSeg(s) + stopsSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Mueve la cabina</span><em>${m.speed.toString().replace('.', ',')} m/s según ficha</em></div>
      <div class="action-grid">
        <button class="action-btn" type="button" data-act="cabin" data-val="up" ${atTop ? 'disabled' : ''}><span class="ai">${icon('arrowUp')}</span><span>Subir cabina</span></button>
        <button class="action-btn" type="button" data-act="cabin" data-val="down" ${s._floor <= 0 ? 'disabled' : ''}><span class="ai">${icon('arrowDown')}</span><span>Bajar cabina</span></button>
        <button class="action-btn span-2" type="button" data-act="cabin" data-val="trip"><span class="ai">${icon('play')}</span><span>Viaje completo de demostración</span></button>
      </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Datos del modelo</span><em>${m.name}</em></div><div class="stat-list">
      ${statRow('Carga máxima', `${m.loadKg} kg`)}${statRow('Velocidad', `${m.speed.toString().replace('.', ',')} m/s`)}${statRow('Turbinas', m.turbines)}${statRow('Potencia', `${m.powerKw} kW`)}${statRow('Hueco en forjado', `Ø ${m.perfDia} mm`)}${statRow('Cabina · altura interior', `${m.intHeight} mm`)}
    </div></div>`;
    html += `<div class="panel-section"><div class="hint-box"><strong>El aire es el motor.</strong> La cabina sella el conducto y actúa como un pistón: al extraer aire por encima, la atmósfera empuja desde abajo. No hay cables, contrapesos ni foso.</div></div>`;
  }

  if (s.mode === 'formatos') {
    const isHead = s.format === 'cabezal';
    html += modelSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Formato de vacío</span></div><div class="segmented">
      <button type="button" class="${isHead ? 'is-active' : ''}" data-act="format" data-val="cabezal">Cabezal<small>2700 mm</small></button>
      <button type="button" class="${!isHead ? 'is-active' : ''}" data-act="format" data-val="split">Split<small>2450 mm</small></button>
    </div></div>`;
    html += stopsSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Datos de vacío</span><em>${m.name}</em></div><div class="stat-list">
      ${statRow('Altura libre última planta', isHead ? `${m.upperMinHead} mm` : `${m.upperMinSplit} mm`)}${statRow('Altura libre planta baja', `${m.lowerMin} mm`)}${statRow('Bomba', `${m.turbines} turbinas · ${m.powerKw} kW`)}${statRow('Caja Split', isHead ? 'No aplica' : `${m.splitBox} mm`)}${statRow('Tubos Split', isHead ? 'No aplica' : `${m.splitPipes} × PVC Ø 110 mm`)}${statRow('Distancia máx. Split', isHead ? 'No aplica' : `${m.splitMaxDist} m`)}
    </div></div>`;
    html += `<div class="panel-section"><div class="action-grid">
      <button class="action-btn" type="button" data-act="view" data-val="top"><span class="ai">${icon('cube')}</span><span>Ver remate</span></button>
      <button class="action-btn" type="button" data-act="view" data-val="default"><span class="ai">${icon('reset')}</span><span>Ver conjunto</span></button>
    </div></div>`;
    html += `<div class="panel-section"><div class="hint-box${isHead ? '' : ' warn'}">${isHead
      ? `<strong>Cabezal:</strong> la bomba y el cuadro viven integrados en el remate del cilindro. Necesita ${m.upperMinHead} mm libres en la última planta.`
      : `<strong>Split:</strong> la bomba se traslada a una caja remota hasta ${m.splitMaxDist} m y se conecta con ${m.splitPipes} ${m.splitPipes === 1 ? 'tubo' : 'tubos'} de PVC Ø 110 mm. Solo exige ${m.upperMinSplit} mm libres.`}</div></div>`;
  }

  if (s.mode === 'instalacion') {
    html += modelSeg(s) + stopsSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Formato</span></div><div class="segmented">
      <button type="button" class="${s.format === 'cabezal' ? 'is-active' : ''}" data-act="format" data-val="cabezal">Cabezal<small>2700 mm</small></button>
      <button type="button" class="${s.format === 'split' ? 'is-active' : ''}" data-act="format" data-val="split">Split<small>2450 mm</small></button>
    </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Vista de trabajo</span></div><div class="action-grid">
      <button class="action-btn${!s.planView ? ' is-active' : ''}" type="button" data-act="plan" data-val="0"><span class="ai">${icon('cube')}</span><span>Sección</span></button>
      <button class="action-btn${s.planView ? ' is-active' : ''}" type="button" data-act="plan" data-val="1"><span class="ai">${icon('cut')}</span><span>Planta</span></button>
    </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Antes de taladrar</span><em>${m.name} · ${s.format === 'cabezal' ? 'Cabezal' : 'Split'}</em></div><ul class="check-list">${INSTALL_CHECK.map(it => `<li>${icon('check')}<span><b>${it.label}:</b> ${it.value(m, s.format)}</span></li>`).join('')}</ul></div>`;
    html += `<div class="panel-section"><div class="hint-box warn"><strong>Regla de oro:</strong> el borde del hueco no puede estar a menos de <strong>${m.wallClear} mm</strong> de ninguna pared${m.id === 'pve52' ? ' (150 mm en el PVE52)' : ''}. Los huecos de todas las plantas deben quedar alineados.</div></div>`;
  }

  if (s.mode === 'seguridad') {
    const sf = s.safety || {};
    const prompt = s._prompt || null;
    html += modelSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Simulación de emergencias</span><em>pulsa para lanzar</em></div><div class="action-grid">
      ${SAFETY.map(it => {
        const active = !!sf[it.id];
        const label = it.id === 'alarm' && active ? 'Detener alarma' : it.label;
        return `<button class="action-btn span-2${active ? ' is-active' : ''}${prompt === it.id && !active ? ' is-prompt' : ''}" type="button" data-act="safety" data-val="${it.id}">
          <span class="ai" style="--ac:${it.color};color:${it.color}">${icon(it.icon)}</span><span>${label}<small style="display:block;font-weight:400;font-size:9.5px;opacity:.62;margin-top:2px">${it.desc}</small></span>
        </button>`;
      }).join('')}
      <button class="action-btn span-2" type="button" data-act="safety-reset"><span class="ai">${icon('reset')}</span><span>Reiniciar simulación</span></button>
    </div></div>`;
    html += `<div class="panel-section"><div class="stat-list">
      ${statRow('Carga máxima', `${m.loadKg} kg`)}${statRow('Recorrido de bloqueo', 'primeros 5 cm')}${statRow('Garantía documentada', '2 años')}${statRow('Directiva', '2006/42/EC')}
    </div></div>`;
    html += `<div class="panel-section"><div class="hint-box green"><strong>Todo simulado en tu navegador.</strong> Las reacciones de la cabina son una reconstrucción didáctica basada en el apartado de seguridad de los dossiers PVE.</div></div>`;
  }

  if (s.mode === 'acabados') {
    html += modelSeg(s);
    html += `<div class="panel-section"><div class="panel-label"><span>Estructura</span><em>Estándar · Especial</em></div><div class="swatch-grid">
      ${STRUCTURE_COLORS.map(c => `<button class="swatch-btn${c.id === s.colorId ? ' is-active' : ''}" type="button" data-act="color" data-val="${c.id}" title="${c.name} · ${c.type}"><span class="swatch-chip" style="--sw:${c.hex}"></span><span>${c.name}<small>${c.type}</small></span></button>`).join('')}
    </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Techo de cabina</span></div><div class="swatch-grid" style="grid-template-columns:repeat(2,1fr)">
      ${CEILINGS.map(c => `<button class="swatch-btn${c.id === s.ceilingId ? ' is-active' : ''}" type="button" data-act="ceiling" data-val="${c.id}"><span class="swatch-chip" data-pattern="${c.id}"></span><span>${c.name}</span></button>`).join('')}
    </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Moqueta vinílica</span><em>alta resistencia</em></div><div class="swatch-grid">
      ${FLOORS.map(f => `<button class="swatch-btn${f.id === s.floorId ? ' is-active' : ''}" type="button" data-act="floor" data-val="${f.id}" title="${f.alias}"><span class="swatch-chip" data-pattern="${f.id}"></span><span>${f.name}<small>${f.alias}</small></span></button>`).join('')}
    </div></div>`;
    html += `<div class="panel-section"><div class="panel-label"><span>Iluminación</span></div><div class="segmented">
      <button type="button" class="${s.led ? 'is-active' : ''}" data-act="led" data-val="1">LED encendida</button>
      <button type="button" class="${!s.led ? 'is-active' : ''}" data-act="led" data-val="0">Apagada</button>
    </div></div>`;
    html += `<div class="panel-section"><div class="hint-box"><strong>Panorama 360°.</strong> Gira la vista y activa el corte para ver el suelo y el techo desde dentro. Con el modelo en pantalla puedes exportarlo en GLB desde la barra de herramientas.</div></div>`;
    html += `<p class="mini-note">*La ficha técnica del PVE37 llama “Louis Vuitton” a la trama de la moqueta marrón. El PVE30 no figura en la carta Colores 2020: los acabados especiales del PVE30 son Gris Perla, Negro Mate y Bronce.</p>`;
  }

  if (s.mode === 'modelos') {
    const names = ['Izquierda', 'Centro', 'Derecha'];
    html += `<div class="panel-section">${MODEL_ORDER.map((id, i) => {
      const mm = MODELS[id];
      return `<div class="side-model" style="--mc:${mm.accent}">
        <div class="side-model-top"><b>${mm.name}</b><span>${names[i]} · ${mm.outerDia} mm</span></div>
        <p>${mm.alias} · ${mm.loadKg} kg · ${mm.pax}</p>
        <div class="side-model-actions">
          <button class="mini-btn" type="button" data-act="focus-model" data-val="${i}">${icon('cube')}Ver de cerca</button>
          <button class="mini-btn" type="button" data-act="open-model" data-val="${id}">${icon('arrowRight')}Probar</button>
        </div>
      </div>`;
    }).join('')}
    <button class="btn btn-sm btn-ghost-light" type="button" data-act="view-all-models" style="width:100%;margin-top:4px">Ver los tres a la vez</button></div>`;
    html += `<div class="panel-section"><div class="stat-list">
      ${statRow('Cabina · altura interior', '2007 mm en los tres')}${statRow('Formatos', 'Cabezal o Split en los tres')}${statRow('Altura planta baja', '2340 mm en los tres')}${statRow('Velocidad', '0,15 · 0,15 · 0,10 m/s')}${statRow('Potencia', '3 · 5 · 6 kW')}
    </div></div>`;
    html += `<div class="panel-section"><div class="hint-box"><strong>Misma idea, tres escalas.</strong> Arrastra para girar alrededor de los tres cilindros. Las proporciones son reales: 750, 933 y 1316 mm de diámetro exterior.</div></div>`;
  }

  return html;
}

/* ====================================================================== */
export function toolsHTML(s, f = {}) {
  const planLock = s.mode === 'instalacion' && s.planView;
  const hasExport = s.mode === 'acabados';
  const btn = (tool, ic, label, active, disabled, extraCls = '') =>
    `<button class="tool-btn${extraCls}${active ? ' is-active' : ''}${tool === 'fullscreen' ? ' tool-ghost' : ''}" type="button" data-tool="${tool}" title="${label}" aria-label="${label}" aria-pressed="${active ? 'true' : 'false'}" ${disabled ? 'disabled' : ''}>${icon(ic)}<span>${label}</span></button>`;
  return btn('cut', 'cut', 'Corte', !!f.cutaway, planLock)
    + btn('explode', 'explode', 'Despiece', !!f.exploded, planLock)
    + btn('rotate', 'rotate', 'Girar', !!f.autoRotate, planLock)
    + btn('reset', 'reset', 'Centrar vista', false, false)
    + (hasExport ? btn('export', 'export', 'Exportar GLB', false, false, ' tool-export') : '')
    + btn('fullscreen', 'fullscreen', 'Pantalla completa', !!f.fullscreen, false, ' tool-ghost');
}

export function legendHTML(s) {
  const m = MODELS[s.modelId];
  let items = [];
  if (s.mode === 'mecanica') items = [['#5ebeff', 'Baja presión · succión'], ['#ffb15c', 'Presión atmosférica'], ['#f4f1ea', 'Cabina sellada']];
  else if (s.mode === 'formatos') items = [['#ffb15c', 'Bomba de vacío'], ['#69d2ff', 'Flujo por tubos PVC'], ['#f4f1ea', s.format === 'split' ? 'Caja Split remota' : 'Remate del cilindro']];
  else if (s.mode === 'instalacion') items = s.planView ? [['#3c8c6f', 'Barrido de puerta'], ['#e07a2f', 'Separación mínima a muro'], ['#d6d1c7', 'Forjado']] : [['#d6d1c7', 'Forjados y solera'], ['#3c8c6f', 'Hueco circular'], ['#d99a2b', 'Anclaje']];
  else if (s.mode === 'seguridad') items = [['#ff5f56', 'Frenos de emergencia'], ['#ffb15c', 'Corte de luz'], ['#50d9a5', 'Bloqueo en planta']];
  else if (s.mode === 'acabados') {
    const col = STRUCTURE_COLORS.find(c => c.id === s.colorId) || STRUCTURE_COLORS[0];
    const ceil = CEILINGS.find(c => c.id === s.ceilingId) || CEILINGS[0];
    const fl = FLOORS.find(c => c.id === s.floorId) || FLOORS[0];
    items = [[col.hex, col.name], [ceil.hex, ceil.name], [fl.base, `Moqueta ${fl.name}`]];
  } else items = [['#f4f1ea', 'PVE30 · Ø 750 mm'], ['#f2bb4f', 'PVE37 · Ø 933 mm'], ['#5ebeff', 'PVE52 · Ø 1316 mm']];
  return items.map(([c, l]) => `<span class="legend-item"><i style="--lc:${c}"></i>${l}</span>`).join('');
}

export function hudHTML(s, ctx) {
  const m = MODELS[s.modelId];
  if (s.mode === 'mecanica') {
    const flowTxt = ctx.motion === 'up' ? 'Subiendo · vacío' : ctx.motion === 'down' ? 'Bajando · entra aire' : ctx.flow === 'ascent' ? 'Vacío · aspiración' : ctx.flow === 'descent' ? 'Entra aire' : 'En reposo';
    return chip('Modelo', m.name, 'white') + chip('Cabina', ctx.cabin, 'blue') + chip('Cámara superior', flowTxt, 'amber') + chip('Carga máx.', `${m.loadKg} kg`, 'green');
  }
  if (s.mode === 'formatos') {
    return chip('Formato de vacío', s.format === 'cabezal' ? 'Cabezal' : 'Split', 'amber') + chip('Última planta', s.format === 'cabezal' ? `${m.upperMinHead} mm` : `${m.upperMinSplit} mm`, 'white') + chip('Bomba', `${m.turbines} turbinas · ${m.powerKw} kW`, 'blue') + chip('Conexión', s.format === 'cabezal' ? 'Integrada' : `${m.splitPipes} × PVC Ø 110`, 'green');
  }
  if (s.mode === 'instalacion') {
    if (s.planView) return chip('Hueco en forjado', `Ø ${m.perfDia} mm`, 'green') + chip('Muro mínimo', `${m.wallClear} mm`, 'amber') + chip('Barrido de puerta', '90°', 'blue') + chip('Anclaje', `${m.anchorKg} kg`, 'white');
    return chip('Hueco en forjado', `Ø ${m.perfDia} mm`, 'green') + chip('Altura planta baja', `${m.lowerMin} mm`, 'white') + chip('Altura última planta', `${s.format === 'cabezal' ? m.upperMinHead : m.upperMinSplit} mm`, 'amber') + chip('Paradas', `${ctx.stops} · ${m.maxTravel} m máx.`, 'blue');
  }
  if (s.mode === 'seguridad') {
    const st = ctx.safety || {};
    let txt = 'Normal', tone = 'green';
    if (st.brake) { txt = 'Frenos bloqueados'; tone = 'red'; }
    else if (st.power) { txt = 'Corte de luz · descenso'; tone = 'amber'; }
    else if (st.overload) { txt = 'Sobrecarga · bloqueada'; tone = 'red'; }
    else if (st.alarm) { txt = 'Alarma activada'; tone = 'red'; }
    else if (st.lock) { txt = 'Bloqueo en planta'; tone = 'green'; }
    return chip('Estado', txt, tone) + chip('Cabina', ctx.cabin, 'blue') + chip('Carga máx.', `${m.loadKg} kg`, 'white') + chip('Garantía', '2 años', 'amber');
  }
  if (s.mode === 'acabados') {
    const col = STRUCTURE_COLORS.find(c => c.id === s.colorId) || STRUCTURE_COLORS[0];
    const ceil = CEILINGS.find(c => c.id === s.ceilingId) || CEILINGS[0];
    const fl = FLOORS.find(c => c.id === s.floorId) || FLOORS[0];
    return chip('Estructura', col.name, 'white') + chip('Techo', ceil.name, 'amber') + chip('Suelo', fl.name, 'blue') + chip('Luz LED', s.led ? 'Encendida' : 'Apagada', 'green');
  }
  return chip('PVE30', 'Ø 750 · 159 kg', 'white') + chip('PVE37', 'Ø 933 · 205 kg', 'amber') + chip('PVE52', 'Ø 1316 · 238 kg', 'blue') + chip('Cabina', '2007 mm alto', 'green');
}
