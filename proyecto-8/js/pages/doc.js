// ---------------------------------------------------------------------------
// pages/doc.js — Visor de un documento PDF con metadatos, destacados y fuentes.
// ---------------------------------------------------------------------------
import { getDoc, getMachine, getLesson, DOCS, BRANDS, DOC_TYPES, LESSONS } from '../data.js';
import { icon } from '../icons.js';
import { esc, toast, setupReveal, srcTag } from '../ui.js';
import { store } from '../store.js';

export function docPage({ id }) {
  const d = getDoc(id);
  if (!d) {
    return {
      title: 'Documento no encontrado', nav: '',
      html: `<section class="section"><div class="container notfound"><span class="nf__code">404</span><h1>Ese documento no está en la biblioteca</h1><p>Los 13 PDF originales están en <code>#/docs</code>.</p><div class="hero__cta"><a class="btn btn--primary" href="#/docs">${icon('book', 16)} Ir a la biblioteca</a></div></div></section>`,
      mount: () => {},
    };
  }
  const brand = BRANDS[d.brandId];
  const typeInfo = DOC_TYPES[d.type];
  const pdf = `docs/${d.slug}.pdf`;
  const machines = (d.machines || []).map(getMachine).filter(Boolean);
  const dup = d.duplicateOf ? getDoc(d.duplicateOf) : null;
  const typeLabel = typeInfo.label;
  const initials = d.brandId === 'sassi' ? 'AS' : d.brandId === 'faymesa' ? 'FA' : 'MO';
  const related = DOCS.filter(x => x.id !== d.id && (x.duplicateOf === d.id || d.duplicateOf === x.id || x.brandId === d.brandId)).slice(0, 4);
  const usedIn = LESSONS.filter(l => (l.sources || []).includes(d.id));

  const html = `
    <section class="page-head page-head--doc">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan">
          <a href="#/">Inicio</a> ${icon('chevron-right', 12)} <a href="#/docs">Biblioteca</a> ${icon('chevron-right', 12)} <span>${esc(d.short)}</span>
        </nav>
        <div class="doc-head">
          <div class="doc-head__copy">
            <span class="doc-head__tags">
              <span class="chip" style="--chip:${typeInfo.color}">${esc(typeLabel)}</span>
              <span class="brand-pill" style="--c:${brand.color}"><i></i>${esc(brand.name)}</span>
              ${d.duplicateOf ? `<span class="chip chip--dup">${icon('layers', 12)} Duplicado exacto</span>` : ''}
            </span>
            <h1>${esc(d.title)}</h1>
            <p class="lead">${esc(d.desc)}</p>
          </div>
          <dl class="doc-head__meta">
            <div><dt>Páginas</dt><dd>${d.pages}</dd></div>
            <div><dt>Archivo</dt><dd>${esc(d.size)}</dd></div>
            <div><dt>Idioma</dt><dd>${esc(d.lang)}</dd></div>
            <div><dt>Año</dt><dd>${esc(d.date)}</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container doc-layout">
        <div class="doc-main">
          <div class="pdf-card" id="pdf-card">
            <div class="pdf-card__bar">
              <div class="pdf-card__file">${icon('file', 16)} <strong>${esc(d.slug)}.pdf</strong><span class="muted">· ${d.pages} pág.</span></div>
              <div class="pdf-card__actions">
                <a class="btn btn--soft btn--sm" href="${pdf}" target="_blank" rel="noopener">${icon('external', 14)} Abrir en pestaña nueva</a>
                <a class="btn btn--primary btn--sm" href="${pdf}" download="${esc(d.slug)}.pdf">${icon('download', 14)} Descargar PDF</a>
              </div>
            </div>
            <div class="pdf-card__stage" id="pdf-stage">
              <div class="pdf-card__loading" id="pdf-loading"><span class="spinner spinner--lg"></span><p>Cargando el PDF…</p><small>${d.pages} páginas · ${esc(d.size)}</small></div>
              <iframe id="pdf-frame" class="pdf-card__frame" title="Documento PDF: ${esc(d.title)}" data-src="${pdf}" loading="lazy"></iframe>
              <div class="pdf-card__fallback" id="pdf-fallback" hidden>
                ${icon('file', 28)}
                <h3>Tu navegador no muestra el PDF incrustado</h3>
                <p>No pasa nada: puedes abrirlo en una pestaña nueva o descargarlo.</p>
                <div class="hero__cta">
                  <a class="btn btn--primary" href="${pdf}" target="_blank" rel="noopener">${icon('external', 15)} Abrir el PDF</a>
                  <a class="btn btn--ghost" href="${pdf}" download="${esc(d.slug)}.pdf">${icon('download', 15)} Descargar</a>
                </div>
              </div>
            </div>
            <div class="pdf-card__foot">
              ${icon('info', 14)} <span>Si el visor incrustado te resulta incómodo (sobre todo en móvil), ábrelo en pestaña nueva. El PDF es el archivo original, sin modificar.</span>
            </div>
          </div>

          <div class="doc-highlights">
            <h2>${icon('lightbulb', 18)} Qué encontrarás en este documento</h2>
            <ul>
              ${(d.highlights || []).map(h => `<li>${icon('check', 14)}<span>${esc(h)}</span></li>`).join('')}
            </ul>
          </div>

          ${dup ? `<div class="callout callout--tip">
            <span class="callout__ico">${icon('layers', 18)}</span>
            <div><strong>Este archivo es un duplicado exacto de otro</strong>
            <p>Su contenido coincide bit a bit (mismo MD5) con <a href="#/docs/${dup.id}">${esc(dup.short)}</a>. Se conserva como documento independiente porque estaba así en <code>MAQUINAS/</code>; ábrelo si quieres, pero las cifras y páginas son las mismas.</p></div>
          </div>` : ''}

          ${d.id === 'ficha-fay30' ? `<div class="callout callout--warn">
            <span class="callout__ico">${icon('alert', 18)}</span>
            <div><strong>Documento escaneado en caja</strong>
            <p>El archivo original venía como <code>manual maquina sassy en caja.pdf</code>: 16 PDF escaneados, girados y de baja calidad, con dos páginas impresas en cada uno (cubierta y pp. 1–28 del «Manual del reductor FAY 30 / FAY 30 S»). Recoge información general y normas, repuestos y chapas, embalaje y pesos, izado, alineación sobre bastidor (casos A–E), puesta en marcha y aceite, instalación eléctrica AC2/AC1, regulación y ajuste del freno, maniobra manual de emergencia, controles periódicos, tuerca redonda de registro, tacodinamo/encoder y el esquema eléctrico de dos velocidades. <strong>No indica carga nominal, velocidad ni relación de reducción</strong>: esos huecos se muestran como «No indicado».</p></div>
          </div>` : ''}
          ${d.id === 'manual-sassi-es' ? `<div class="callout callout--tip">
            <span class="callout__ico">${icon('lightbulb', 18)}</span>
            <div><strong>Manual multilingüe de 120 páginas</strong>
            <p>La parte en español está en las páginas 5–20 del documento (PDF 6–21): cubre S38, S48 y S58-S, con la declaración de incorporación CE, izado y colocación en bastidor, engrase, freno, maniobra manual, puesta en marcha, conexión eléctrica y controles periódicos. El resto de idiomas repite el mismo contenido.</p></div>
          </div>` : ''}
          ${d.id === 'manual-montanari' ? `<div class="callout callout--tip">
            <span class="callout__ico">${icon('lightbulb', 18)}</span>
            <div><strong>Manual Montanari en italiano, con capítulo en español</strong>
            <p>Las páginas 145–170 (PDF 9–34) están en español: seguridad, instalación, alineación, engrase, primer arranque, frenos, holguras y pares de apriete. Las primeras páginas están en italiano.</p></div>
          </div>` : ''}
        </div>

        <aside class="doc-side">
          <div class="doc-side__card">
            <h3>${icon('info', 16)} Ficha del documento</h3>
            <dl class="doc-meta">
              <div><dt>Tipo</dt><dd>${esc(typeLabel)}</dd></div>
              <div><dt>Fabricante</dt><dd><span class="dot dot--brand" style="--c:${brand.color}"></span>${esc(brand.full)}</dd></div>
              <div><dt>Idioma</dt><dd>${esc(d.lang)}</dd></div>
              <div><dt>Páginas</dt><dd>${d.pages}</dd></div>
              <div><dt>Tamaño</dt><dd>${esc(d.size)}</dd></div>
              <div><dt>Año</dt><dd>${esc(d.date)}</dd></div>
              <div><dt>Archivo</dt><dd><code>${esc(d.slug)}.pdf</code></dd></div>
            </dl>
          </div>

          <div class="doc-side__card">
            <h3>${icon('gear', 16)} Máquinas relacionadas</h3>
            <div class="doc-side__machines">
              ${machines.map(m => `<a class="doc-machine" href="#/maquina/${m.id}">
                <span class="doc-machine__img"><img src="assets/thumbs/${m.model}.jpg" alt="" loading="lazy" width="80" height="60"></span>
                <span><strong>${esc(m.name)}</strong><small>${esc(m.brand)} · ${esc(m.quick[0] ? m.quick[0].value : '')}</small></span>
                ${icon('arrow-right', 14)}
              </a>`).join('') || `<p class="muted">Sin máquina asignada.</p>`}
            </div>
          </div>

          ${usedIn.length ? `<div class="doc-side__card">
            <h3>${icon('map', 16)} Se usa en las lecciones</h3>
            <ul class="doc-side__list">
              ${usedIn.map(l => `<li><a href="#/leccion/${l.id}"><span>${String(l.num).padStart(2, '0')}</span>${esc(l.title)} ${icon('arrow-right', 12)}</a></li>`).join('')}
            </ul>
          </div>` : ''}

          ${related.length ? `<div class="doc-side__card">
            <h3>${icon('layers', 16)} Documentos relacionados</h3>
            <ul class="doc-side__list doc-side__list--docs">
              ${related.map(r => `<li><a href="#/docs/${r.id}"><span>${icon('file', 12)}</span><span><strong>${esc(r.short)}</strong><small>${r.pages} pág. · ${esc(DOC_TYPES[r.type].label)}</small></span></a></li>`).join('')}
            </ul>
          </div>` : ''}

          <a class="btn btn--ghost btn--block" href="#/docs">${icon('arrow-left', 15)} Volver a la biblioteca</a>
        </aside>
      </div>
    </section>

    <nav class="pn-nav" aria-label="Documentos anterior y siguiente">
      <div class="container pn-nav__inner">
        ${(() => { const i = DOCS.findIndex(x => x.id === d.id); const p = DOCS[(i - 1 + DOCS.length) % DOCS.length]; const n = DOCS[(i + 1) % DOCS.length]; return `
          <a class="pn-nav__link" href="#/docs/${p.id}">${icon('arrow-left', 16)}<span><small>Anterior</small><strong>${esc(p.short)}</strong></span></a>
          <a class="pn-nav__link pn-nav__link--next" href="#/docs/${n.id}"><span><small>Siguiente</small><strong>${esc(n.short)}</strong></span>${icon('arrow-right', 16)}</a>`; })()}
      </div>
    </nav>`;

  return {
    title: d.short,
    nav: 'docs',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      const before = store.earnedBadges();
      store.visitDoc(d.id);
      const after = store.earnedBadges();
      if (after.has('bibliofilo') && !before.has('bibliofilo')) {
        setTimeout(() => toast('Insignia conseguida: Bibliófilo (5 documentos abiertos)', 'ok'), 600);
      }

      const frame = root.querySelector('#pdf-frame');
      const loading = root.querySelector('#pdf-loading');
      const fallback = root.querySelector('#pdf-fallback');
      let loaded = false;
      const onLoad = () => {
        loaded = true;
        if (loading) loading.hidden = true;
        if (fallback) fallback.hidden = true;
        frame.style.visibility = 'visible';
      };
      const onErr = () => {
        if (loading) loading.hidden = true;
        if (fallback) fallback.hidden = false;
      };
      frame.addEventListener('load', onLoad);
      frame.addEventListener('error', onErr);
      // Carga diferida: asigna el src un instante después de montar
      const t = setTimeout(() => {
        frame.style.visibility = 'hidden';
        frame.src = frame.dataset.src;
      }, 60);
      // Si el navegador no dispara load (algunos visores), retiramos el loader a los 8 s
      const t2 = setTimeout(() => {
        if (!loaded && loading) { loading.hidden = true; frame.style.visibility = 'visible'; }
      }, 8000);

      cleanups.push(() => {
        clearTimeout(t); clearTimeout(t2);
        frame.removeEventListener('load', onLoad);
        frame.removeEventListener('error', onErr);
        try { frame.src = 'about:blank'; } catch {}
      });
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
