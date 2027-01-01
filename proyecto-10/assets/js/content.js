// Renderizadores de contenido estático (ruta, modelos, tabla, quiz, fuentes).
import { MODELS, MODEL_ORDER, MODULES, MODULE_BY_MODE, STRUCTURE_COLORS, SOURCES, COMPANY, QUIZ } from './data.js';
import { icon } from './icons.js';

const dec = n => String(n).replace('.', ',');
const colorName = id => (STRUCTURE_COLORS.find(c => c.id === id) || {}).name || id;
const stopsShort = m => `${m.stops[0]}–${m.stops[m.stops.length - 1]} paradas`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Ruta ---------- */
export function routeHTML(progress) {
  return MODULES.map(m => {
    const done = !!progress.done[m.id];
    return `<article class="route-card${done ? ' is-done' : ''}" style="--accent:${m.accent}" data-mode="${m.id}" tabindex="0" role="button" aria-label="Abrir módulo ${m.num}: ${esc(m.title)}">
      <div class="rc-top"><span class="rc-num"><i></i> Módulo ${m.num}</span><span class="rc-duration">${m.duration}</span></div>
      <h3>${m.title}</h3>
      <p>${m.intro}</p>
      <div class="rc-foot">
        <span class="rc-status">${icon('check')}${done ? 'Completado' : 'Pendiente'}</span>
        <span class="rc-go">${done ? 'Repasar' : 'Abrir módulo'}${icon('arrowRight')}</span>
      </div>
    </article>`;
  }).join('');
}

/* ---------- Tabs del laboratorio ---------- */
export function tabsHTML(progress) {
  return MODULES.map(m => `<button class="lab-tab" type="button" role="tab" data-mode="${m.id}" aria-selected="false">
    <b>${m.num}</b> ${m.title}${icon('check', 'tab-check')}
  </button>`).join('');
}

/* ---------- Tarjetas de modelos ---------- */
export function modelCardsHTML() {
  return MODEL_ORDER.map(id => {
    const m = MODELS[id];
    const featured = id === 'pve37';
    return `<article class="model-card${featured ? ' is-featured' : ''}" style="--accent:${m.accent}">
      <div class="mc-head"><span class="mc-badge">${featured ? 'El más equilibrado' : m.alias}</span><span class="mc-pax">${m.pax}</span></div>
      <div class="mc-name">${m.name}</div>
      <div class="mc-alias">${featured ? 'Dos personas, hasta cinco paradas' : m.alias}</div>
      <p class="mc-summary">${m.summary}</p>
      <div class="mc-metrics">
        <div class="mc-metric"><span>Cilindro exterior</span><b>Ø ${m.outerDia} mm</b></div>
        <div class="mc-metric"><span>Carga máxima</span><b>${m.loadKg} kg</b></div>
      </div>
      <ul class="mc-specs">
        <li><span>Hueco en forjado</span><b>Ø ${m.perfDia} mm</b></li>
        <li><span>Cabina interior (sin columnas)</span><b>Ø ${m.intDiaNoCols} mm</b></li>
        <li><span>Paradas · recorrido</span><b>${stopsShort(m)} · ${m.maxTravel} m</b></li>
        <li><span>Vacío</span><b>${m.turbines} turbinas · ${m.powerKw} kW</b></li>
        <li><span>Conexión Split</span><b>${m.splitPipes} × PVC Ø 110 mm</b></li>
      </ul>
      <div class="mc-actions">
        <button class="btn btn-primary" type="button" data-act="open-model" data-model="${id}">Probar en el laboratorio</button>
        <button class="btn ${featured ? 'btn-ghost' : 'btn-ghost'}" type="button" data-act="compare-models">Comparar en 3D</button>
      </div>
    </article>`;
  }).join('');
}

/* ---------- Tabla comparativa ---------- */
export function specTableHTML() {
  const a = MODELS.pve30, b = MODELS.pve37, c = MODELS.pve52;
  const rows = [
    ['Cilindro exterior', `Ø ${a.outerDia} mm`, `Ø ${b.outerDia} mm`, `Ø ${c.outerDia} mm`],
    ['Hueco circular en forjado', `Ø ${a.perfDia} mm`, `Ø ${b.perfDia} mm`, `Ø ${c.perfDia} mm`],
    ['Carga máxima · ocupación', `${a.loadKg} kg · 1 persona`, `${b.loadKg} kg · 2 personas`, `${c.loadKg} kg · 3 + silla de ruedas`],
    ['Velocidad nominal', `${dec(a.speed)} m/s`, `${dec(b.speed)} m/s <span class="ctag v" title="La ficha técnica indica &lt; 0,15 m/s">ficha: &lt; 0,15</span>`, `${dec(c.speed)} m/s`],
    ['Cabina · altura interior', `${a.intHeight} mm`, `${b.intHeight} mm`, `${c.intHeight} mm`],
    ['Cabina · diámetro libre / entre columnas', `${a.intDiaNoCols} / ${a.intDiaCols} mm`, `${b.intDiaNoCols} / ${b.intDiaCols} mm`, `${c.intDiaNoCols} / ${c.intDiaCols} mm`],
    ['Puerta · paso libre · alto · dintel', `${a.doorClear} · ${a.doorHeight} · ${a.doorTop} mm`, `${b.doorClear} · ${b.doorHeight} · ${b.doorTop} mm`, `${c.doorClear} · ${c.doorHeight} · ${c.doorTop} mm <span class="ctag p" title="El plano acota 954 mm de hueco de puerta">hueco 954</span>`],
    ['Potencia · turbinas', `${a.powerKw} kW · ${a.turbines}`, `${b.powerKw} kW · ${b.turbines}`, `${c.powerKw} kW · ${c.turbines}`],
    ['Alimentación 220 V monofásica', `${a.currentA} A`, `${b.currentA} A <span class="ctag v" title="La ficha técnica indica diferencial + magnetotérmico de 25 A">ficha: 25 A</span>`, `${c.currentA} A`],
    ['Paradas · recorrido máximo', `${stopsShort(a)}¹ · ${a.maxTravel} m¹`, `${stopsShort(b)} · ${b.maxTravel} m`, `${stopsShort(c)}¹ · ${c.maxTravel} m¹`],
    ['Altura libre · última planta', 'Cabezal 2700 · Split 2450 mm', 'Cabezal 2700 · Split 2450 mm', 'Cabezal 2700 · Split 2450 mm'],
    ['Altura libre · planta baja', `${a.lowerMin} mm`, `${b.lowerMin} mm`, `${c.lowerMin} mm`],
    ['Caja Split (L × F × A) · tubos', `${a.splitBox} mm · 1 tubo`, `${b.splitBox} mm · 2 tubos`, `${c.splitBox} mm · 2 tubos`],
    ['Separación mínima a cualquier pared', `${a.wallClear} mm`, `${b.wallClear} mm`, `${c.wallClear} mm`],
    ['Anclaje en techo', `${a.anchorKg} kg`, `${b.anchorKg} kg`, `${c.anchorKg} kg`],
    ['Paso de cilindros (Ø × largo)', `Ø ${a.accessDia} × ${a.accessLen} mm`, `Ø ${b.accessDia} × ${b.accessLen} mm`, `Ø ${c.accessDia} × ${c.accessLen} mm`],
    ['Puertas / embarque', a.doorConfigs, b.doorConfigs, c.doorConfigs],
    ['Colores especiales', a.colorsSpc.map(colorName).join(' · '), b.colorsSpc.map(colorName).join(' · '), c.colorsSpc.map(colorName).join(' · ')]
  ];
  const keyRows = new Set([1, 4, 9, 12]);
  const head = `<thead><tr><th scope="col">Parámetro</th>${MODEL_ORDER.map(id => `<th scope="col"><span class="th-dot" style="background:${MODELS[id].accent}"></span><strong>${MODELS[id].name}</strong></th>`).join('')}</tr></thead>`;
  const body = rows.map((r, i) => `<tr${keyRows.has(i) ? ' class="is-key"' : ''}><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
  const foot = `<caption class="sr-only">Tabla comparativa de los modelos PVE30, PVE37 y PVE52</caption>`;
  return `${foot}${head}<tbody>${body}</tbody>`;
}

export function docNotesHTML() {
  return MODEL_ORDER.map(id => {
    const m = MODELS[id];
    return `<div class="doc-note"><h4><i style="background:${m.accent}"></i>${m.name} · lo que dicen los documentos</h4><ul>${m.notes.map(n => `<li>${n}</li>`).join('')}</ul></div>`;
  }).join('') + `<p class="doc-legend"><span class="ctag p">plano</span> Dato tomado de los planos de instalación · <span class="ctag v">ficha</span> La ficha técnica y el dossier no coinciden; se muestran ambos. <span class="ctag p">¹</span> Referencia de los planos de instalación.</p>`;
}

/* ---------- Empresa y contacto ---------- */
export function companyHTML() {
  const c = COMPANY;
  const swatches = STRUCTURE_COLORS.map(s => `<span class="co-swatch" title="${s.name} · ${s.type}"><i style="background:${s.hex}"></i>${s.name}</span>`).join('');
  const contacts = c.contacts.map(k => `<article class="contact-card">
      <h4>${esc(k.region)}</h4>
      <address>${k.lines.map(esc).join('<br>')}</address>
      <ul class="contact-links">
        <li><span>Teléfono</span><a href="tel:${k.phoneHref}">${esc(k.phone)}</a></li>
        <li><span>Web</span><a href="${k.webHref}" target="_blank" rel="noopener">${esc(k.web)}</a></li>
        <li><span>Correo</span><a href="mailto:${k.email}">${esc(k.email)}</a></li>
      </ul>
    </article>`).join('');
  return `<article class="company-card company-statement">
      <p class="co-kicker">${c.company.kicker}</p>
      <h3>${esc(c.company.heading)}</h3>
      <blockquote>${esc(c.company.quote).replace('TODO', '<strong>TODO</strong>')}</blockquote>
      <p>${esc(c.company.text)}</p>
      <small>${c.company.quoteNote} · ${c.company.source}</small>
    </article>
    <article class="company-card company-personal">
      <p class="co-kicker">${c.personalization.kicker}</p>
      <h3>${esc(c.personalization.heading)}</h3>
      <p>${esc(c.personalization.text)}</p>
      <div class="co-swatches" title="Colores de estructura del catálogo">${swatches}</div>
      <p class="co-note">${esc(c.personalization.note)}</p>
      <small>${c.personalization.source}</small>
    </article>
    <div class="company-contact">
      <div class="contact-title"><h3>Dos puntos de contacto</h3><span>Colores 2020 · p. 9</span></div>
      <div class="contact-grid">${contacts}</div>
    </div>`;
}

/* ---------- Fuentes ---------- */
export const SOURCE_FILTERS = [
  { id: 'all', label: 'Todos' }, { id: 'Dossier', label: 'Dossiers' }, { id: 'Ficha técnica', label: 'Ficha técnica' },
  { id: 'Catálogo', label: 'Catálogo' }, { id: 'Plano', label: 'Planos' }, { id: 'Vídeo', label: 'Vídeos' }
];

export function sourceFiltersHTML(active) {
  return SOURCE_FILTERS.map(f => `<button class="filter-btn${f.id === active ? ' is-active' : ''}" type="button" role="tab" aria-selected="${f.id === active}" data-filter="${f.id}">${f.label}</button>`).join('');
}

export function sourceGridHTML(filter = 'all') {
  const list = SOURCES.filter(s => filter === 'all' || s.docType === filter || (filter === 'Vídeo' && s.type === 'Vídeo'));
  return list.map(s => {
    const isVideo = s.type === 'Vídeo';
    const covers = s.covers.map(id => MODULE_BY_MODE[id]).filter(Boolean).slice(0, 4);
    return `<button class="source-card" type="button" data-src="${s.id}" style="--sc:${s.color}" aria-label="Abrir ${esc(s.title)}">
      <span class="sc-thumb">
        <img src="./${s.thumb}" alt="" loading="lazy" width="640" height="400">
        <span class="sc-type${isVideo ? ' video' : ''}"><i></i>${s.type}</span>
        ${isVideo ? `<span class="sc-play" aria-hidden="true">${icon('play')}</span>` : ''}
      </span>
      <span class="sc-body">
        <span class="sc-meta"><b>${s.docType}</b><span>${s.meta}</span></span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <span class="sc-tags">${covers.map(m => `<span>Mód. ${m.num}</span>`).join('')}</span>
      </span>
    </button>`;
  }).join('');
}

export function modalHTML(source) {
  const isVideo = source.type === 'Vídeo';
  const preview = isVideo
    ? `<video controls playsinline preload="metadata" poster="./${source.thumb}"><source src="./${source.file}" type="video/mp4">Tu navegador no puede reproducir este vídeo. <a href="./${source.file}" target="_blank" rel="noopener">Ábrelo aquí</a>.</video><span class="preview-pill">Vídeo original · ${source.meta}</span>`
    : `<img src="./${source.thumb}" alt="Primera página de ${esc(source.title)}"><span class="preview-pill">PDF original · ${source.meta}</span>`;
  const covers = source.covers.map(id => MODULE_BY_MODE[id]).filter(Boolean);
  const voice = source.voice ? `<div class="mt-block">
      <h5>Locución · transcripción automática y traducción orientativa</h5>
      <ol class="mt-list">${source.voice.map(v => `<li><time>${v.t}</time><div><p class="mt-orig" lang="en">${esc(v.en)}</p><p class="mt-tr">${esc(v.es)}</p></div></li>`).join('')}</ol>
    </div>` : '';
  const onscreen = source.onscreen ? `<div class="mt-block">
      <h5>Rótulos en pantalla</h5>
      <ul class="mt-list">${source.onscreen.map(v => `<li><time>${v.t}</time><p>${esc(v.text)}</p></li>`).join('')}</ul>
    </div>` : '';
  const transcript = (source.mediaNote || voice || onscreen) ? `<div class="modal-transcript">
      <h4>Contenido del vídeo</h4>
      ${source.mediaNote ? `<p class="mt-note">${esc(source.mediaNote)}</p>` : ''}
      ${voice}${onscreen}
    </div>` : '';
  return `<div class="modal-preview">${preview}</div>
    <div class="modal-info">
      <p class="eyebrow"><span class="eyebrow-dot"></span> ${source.docType} · Documento original</p>
      <h3>${esc(source.title)}</h3>
      <p class="modal-meta">${source.meta}</p>
      <p>${esc(source.desc)}</p>
      <div class="modal-covers">${covers.map(m => `<span>Mód. ${m.num} · ${m.title}</span>`).join('')}</div>
      ${transcript}
      <div class="modal-actions">
        <a class="btn btn-primary" href="./${source.file}" target="_blank" rel="noopener">${isVideo ? 'Reproducir a pantalla completa' : 'Abrir PDF original'}${icon('external')}</a>
        <a class="btn btn-ghost-light" href="./${source.file}" download>${icon('download')}Descargar</a>
      </div>
    </div>`;
}

/* ---------- Reto ---------- */
export function rankFor(correct, total = QUIZ.length) {
  if (correct === total) return { symbol: '★', title: 'Leyenda PVE', text: 'Pleno absoluto: conoces la documentación PVE mejor que muchos manuales de obra.' };
  if (correct >= 10) return { symbol: '●', title: 'Maestro neumático', text: 'Casi perfecto. Te separa un detalle de la insignia máxima: repasa la pregunta fallada y listo.' };
  if (correct >= 7) return { symbol: '◑', title: 'Ingeniero de vacío', text: 'Nivel alto. Dominas modelos, instalación y acabados; vuelve al laboratorio para pulir lo que falló.' };
  if (correct >= 4) return { symbol: '◐', title: 'Técnico de cabina', text: 'Buena base: ya distingues modelos y formatos. Te faltan matices de seguridad o de planos.' };
  if (correct >= 1) return { symbol: '○', title: 'Aprendiz de aire', text: 'Buen inicio. Vuelve a los módulos 01 y 02 y repite el reto: la lógica del vacío ya casi es tuya.' };
  return { symbol: '○', title: 'Sin empezar', text: 'Responde las preguntas y gana tu insignia de técnico neumático.' };
}

export function quizStats(quiz) {
  const answered = quiz.answers.filter(a => a !== null).length;
  const correct = quiz.answers.reduce((n, a, i) => n + (a === QUIZ[i].correct ? 1 : 0), 0);
  return { answered, correct, done: answered === QUIZ.length };
}

export function quizCardHTML(quiz) {
  const total = QUIZ.length;
  const stats = quizStats(quiz);
  if (quiz.index >= total) {
    const rank = rankFor(stats.correct, total);
    const review = QUIZ.map((q, i) => {
      const ok = quiz.answers[i] === q.correct;
      return `<li class="${ok ? 'is-ok' : 'is-ko'}"><i>${ok ? '✓' : '✗'}</i><span>Pregunta ${i + 1} · ${q.module ? MODULE_BY_MODE[q.module].short : ''}</span><b>${ok ? 'Correcta' : 'Fallada'}</b></li>`;
    }).join('');
    return `<div class="q-result">
        <span class="rank-emoji" aria-hidden="true">${rank.symbol}</span>
        <div class="result-pill">${stats.correct} de ${total} aciertos · ${Math.round(stats.correct / total * 100)} %</div>
        <h3>${rank.title}</h3>
        <p>${rank.text}</p>
        <ol class="q-review">${review}</ol>
        <div class="q-actions">
          <button class="btn btn-dark" type="button" data-qact="reset">Repetir reto</button>
          <a class="btn btn-ghost" href="#lab">Volver al laboratorio 3D</a>
        </div>
      </div>`;
  }
  const i = Math.max(0, Math.min(quiz.index, total - 1));
  const q = QUIZ[i];
  const picked = quiz.answers[i];
  const answered = picked !== null && picked !== undefined;
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const options = q.options.map((opt, k) => {
    let cls = '';
    if (answered) {
      if (k === q.correct) cls = ' is-correct';
      else if (k === picked) cls = ' is-wrong';
      else cls = ' is-dim';
    }
    return `<button class="q-option${cls}" type="button" data-qopt="${k}" ${answered ? 'disabled' : ''}><span class="q-key">${letters[k]}</span><span>${opt}</span></button>`;
  }).join('');
  const fb = answered ? `<div class="q-feedback" style="--fb:${picked === q.correct ? '#2e7d63' : '#d7192d'}">
      <strong>${picked === q.correct ? '✓ Correcto' : '✗ Casi — la respuesta correcta es ' + letters[q.correct]}</strong>
      <p>${q.explain}</p>
      <small>Fuente: ${q.source}</small>
    </div>` : '';
  const isLast = i === total - 1;
  const foot = answered
    ? `<div class="q-foot"><span class="q-hint">Respuesta registrada</span><button class="btn btn-dark btn-sm" type="button" data-qact="next">${isLast ? 'Ver resultado' : 'Siguiente pregunta'} ${icon('arrowRight')}</button></div>`
    : `<div class="q-foot"><span class="q-hint">Pulsa 1–4 o A–D para responder</span><span></span></div>`;
  return `<div class="q-top"><span class="q-counter">Pregunta ${i + 1} / ${total}</span><span class="q-source-tag">${q.source}</span></div>
    <div class="q-progress"><i style="width:${((i + (answered ? 1 : 0)) / total) * 100}%"></i></div>
    <h3 class="q-question">${q.q}</h3>
    <div class="q-options">${options}</div>
    ${fb}
    ${foot}`;
}

export function quizSideStats(quiz) {
  const { correct, answered } = quizStats(quiz);
  const rank = rankFor(correct);
  return {
    p: Math.round(correct / QUIZ.length * 100), correct,
    rank: answered === 0 ? 'Sin empezar' : rank.title,
    rankText: answered === 0 ? 'Responde las preguntas y gana tu insignia de técnico neumático.' : `${answered} de ${QUIZ.length} respondidas. ${rank.text}`
  };
}
