// ---------------------------------------------------------------------------
// pages/library.js — Biblioteca de los 13 PDF originales con filtros y busca.
// ---------------------------------------------------------------------------
import { DOCS, BRANDS, DOC_TYPES } from '../data.js';
import { icon } from '../icons.js';
import { esc, docCard, setupReveal } from '../ui.js';

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function libraryPage() {
  const typeOrder = ['all', 'manual', 'ficha', 'catalogo', 'plano'];
  const brandOrder = ['all', 'sassi', 'faymesa', 'montanari'];
  const countByType = id => id === 'all' ? DOCS.length : DOCS.filter(d => d.type === id).length;
  const countByBrand = id => id === 'all' ? DOCS.length : DOCS.filter(d => d.brandId === id).length;
  const totalPages = DOCS.reduce((a, d) => a + d.pages, 0);
  const duplicates = DOCS.filter(d => d.duplicateOf).length;

  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>Biblioteca</span></nav>
        <span class="eyebrow">${icon('book', 14)} Biblioteca original</span>
        <h1>Los 13 documentos, tal como venían</h1>
        <p class="lead">Manuales, fichas técnicas, catálogo y planos de <strong>Alberto Sassi</strong>, <strong>FAYMESA</strong> y <strong>Montanari</strong> (${totalPages} páginas en total). Se abren dentro del aula; también puedes descargarlos o abrirlos en una pestaña nueva. Dos archivos son duplicados exactos y uno es la misma ficha del Lince en turco: se conservan para que el aula cubra los 13 PDF de <code>MAQUINAS/</code>.</p>
        <div class="lib-stats">
          <div><b>${DOCS.length}</b><span>PDF originales</span></div>
          <div><b>${totalPages}</b><span>páginas totales</span></div>
          <div><b>${DOCS.filter(d => d.type === 'manual').length}</b><span>manuales</span></div>
          <div><b>${DOCS.filter(d => d.type === 'ficha').length}</b><span>fichas técnicas</span></div>
          <div><b>${DOCS.filter(d => d.type === 'plano').length}</b><span>planos acotados</span></div>
          <div><b>${duplicates}</b><span>duplicado exacto</span></div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="lib-filters">
          <div class="lib-filters__row">
            <span class="lib-filters__label">Tipo</span>
            <div class="filterbar__chips" role="group" aria-label="Filtrar por tipo de documento">
              ${typeOrder.map(id => `<button type="button" class="chip-btn ${id === 'all' ? 'is-active' : ''}" data-ftype="${id}" aria-pressed="${id === 'all'}">${id === 'all' ? 'Todos' : DOC_TYPES[id].label} <span class="chip-btn__n">${countByType(id)}</span></button>`).join('')}
            </div>
          </div>
          <div class="lib-filters__row">
            <span class="lib-filters__label">Fabricante</span>
            <div class="filterbar__chips" role="group" aria-label="Filtrar por fabricante">
              ${brandOrder.map(id => `<button type="button" class="chip-btn ${id === 'all' ? 'is-active' : ''}" data-fbrand="${id}" aria-pressed="${id === 'all'}">${id === 'all' ? 'Todos' : esc(BRANDS[id].name)} <span class="chip-btn__n">${countByBrand(id)}</span></button>`).join('')}
            </div>
          </div>
          <div class="lib-filters__row lib-filters__row--search">
            <label class="searchbox">
              ${icon('search', 16)}
              <input type="search" id="lib-search" placeholder="Buscar por título, máquina o contenido (p. ej. «engrase», «S38», «freno»)…" aria-label="Buscar documentos" autocomplete="off">
              <button type="button" class="searchbox__clear" id="lib-clear" aria-label="Borrar búsqueda" hidden>${icon('x', 14)}</button>
            </label>
            <span class="filterbar__count" id="lib-count">${DOCS.length} documentos</span>
          </div>
        </div>

        <div class="dgrid" id="lib-grid">
          ${DOCS.map(d => {
            const hay = norm([d.short, d.title, d.desc, d.type, BRANDS[d.brandId].name, (d.highlights || []).join(' '), (d.machines || []).join(' ')].join(' '));
            return `<div class="dgrid__item" data-type="${d.type}" data-brand="${d.brandId}" data-hay="${esc(hay)}">${docCard(d)}</div>`;
          }).join('')}
        </div>

        <div class="lib-empty" id="lib-empty" hidden>
          <span class="lib-empty__ico">${icon('search', 28)}</span>
          <h3>Ningún documento coincide con esos filtros</h3>
          <p>Prueba a quitar el texto de búsqueda o a elegir «Todos» en tipo y fabricante.</p>
          <button type="button" class="btn btn--soft" id="lib-reset">${icon('rotate', 15)} Limpiar filtros</button>
        </div>

        <div class="info-strip">
          <p>${icon('info', 16)} <span>Los PDF se sirven desde <code>docs/</code> con su nombre limpio; la portada de cada tarjeta es la primera página real del documento.</span></p>
          <p>${icon('alert', 16)} <span>El <strong>manual FAY 30</strong> es un escaneo girado y de baja calidad (16 PDF con dos páginas impresas cada uno: cubierta y pp. 1–28): se lee, pero algunas cifras pueden costar. El <strong>manual Montanari</strong> está en italiano con el capítulo en español en las páginas 145–170. <strong>Sassi Arollamiento</strong> es idéntico bit a bit a <strong>Catálogo Sassi</strong>.</span></p>
        </div>
      </div>
    </section>`;

  return {
    title: 'Biblioteca',
    nav: 'docs',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      const grid = root.querySelector('#lib-grid');
      const items = [...grid.querySelectorAll('.dgrid__item')];
      const countEl = root.querySelector('#lib-count');
      const emptyEl = root.querySelector('#lib-empty');
      const search = root.querySelector('#lib-search');
      const clearBtn = root.querySelector('#lib-clear');
      const typeBtns = [...root.querySelectorAll('[data-ftype]')];
      const brandBtns = [...root.querySelectorAll('[data-fbrand]')];
      let ftype = 'all', fbrand = 'all', q = '';

      const apply = () => {
        const nq = norm(q.trim());
        let shown = 0;
        items.forEach(it => {
          const okT = ftype === 'all' || it.dataset.type === ftype;
          const okB = fbrand === 'all' || it.dataset.brand === fbrand;
          const okQ = !nq || it.dataset.hay.includes(nq);
          const ok = okT && okB && okQ;
          it.hidden = !ok;
          if (ok) shown++;
        });
        emptyEl.hidden = shown > 0;
        countEl.textContent = `${shown} documento${shown === 1 ? '' : 's'}`;
        clearBtn.hidden = !q;
        typeBtns.forEach(b => { const on = b.dataset.ftype === ftype; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
        brandBtns.forEach(b => { const on = b.dataset.fbrand === fbrand; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      };

      const onClick = e => {
        const tb = e.target.closest('[data-ftype]');
        if (tb) { ftype = tb.dataset.ftype; apply(); return; }
        const bb = e.target.closest('[data-fbrand]');
        if (bb) { fbrand = bb.dataset.fbrand; apply(); return; }
        if (e.target.closest('#lib-clear')) { q = ''; search.value = ''; apply(); search.focus(); return; }
        if (e.target.closest('#lib-reset')) {
          ftype = 'all'; fbrand = 'all'; q = ''; search.value = '';
          apply();
          search.focus();
        }
      };
      const onInput = () => { q = search.value; apply(); };
      root.addEventListener('click', onClick);
      search.addEventListener('input', onInput);
      cleanups.push(() => { root.removeEventListener('click', onClick); search.removeEventListener('input', onInput); });
      apply();
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
