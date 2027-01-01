// ---------------------------------------------------------------------------
// pages/catalog.js — Catálogo de las 7 máquinas con filtro por fabricante.
// ---------------------------------------------------------------------------
import { MACHINES, BRANDS } from '../data.js';
import { icon } from '../icons.js';
import { esc, machineCard, setupReveal } from '../ui.js';

export function catalogPage() {
  const brandOrder = ['all', 'sassi', 'faymesa', 'montanari'];
  const count = id => id === 'all' ? MACHINES.length : MACHINES.filter(m => m.brandId === id).length;
  const brandLabel = id => id === 'all' ? 'Todas' : BRANDS[id].name;

  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>Máquinas</span></nav>
        <span class="eyebrow">${icon('grid', 14)} Catálogo del aula</span>
        <h1>Las 7 máquinas, sus 9 modelos 3D</h1>
        <p class="lead">Cada ficha abre un visor 3D con sus piezas, su tabla de datos con enlaces a la fuente original y todos los documentos que le corresponden. Filtra por fabricante o entra directamente al modelo que quieras.</p>
        <div class="brand-strip">
          ${['sassi', 'faymesa', 'montanari'].map(id => `<div class="brand-card" style="--bc:${BRANDS[id].color}">
            <span class="brand-card__dot"></span>
            <div><strong>${esc(BRANDS[id].full)}</strong><p>${esc(BRANDS[id].desc)}</p></div>
          </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="filterbar" role="group" aria-label="Filtrar por fabricante">
          <div class="filterbar__chips">
            ${brandOrder.map(id => `<button type="button" class="chip-btn ${id === 'all' ? 'is-active' : ''}" data-brand="${id}" aria-pressed="${id === 'all'}">${esc(brandLabel(id))} <span class="chip-btn__n">${count(id)}</span></button>`).join('')}
          </div>
          <span class="filterbar__count" id="cat-count">${MACHINES.length} máquinas · 9 modelos 3D</span>
        </div>
        <div class="mgrid mgrid--catalog" id="cat-grid">
          ${MACHINES.map(m => `<div class="mgrid__item" data-brand="${m.brandId}">${machineCard(m)}</div>`).join('')}
        </div>
        <div class="info-strip">
          <p>${icon('info', 16)} <span>Dos máquinas tienen más de un modelo 3D: el <strong>M50</strong> (M50P con polea y M50N con tambor) y el <strong>Penta</strong> (Penta y Penta 830). Se eligen desde la propia ficha.</span></p>
          <p>${icon('alert', 16)} <span>El manual del <strong>FAY 30</strong> no indica carga, velocidad ni relación; el del <strong>Penta</strong> no indica carga nominal; la ficha del <strong>Lince</strong> no da peso ni par. Esos huecos se muestran como «No indicado», nunca se rellenan a ojo.</span></p>
        </div>
      </div>
    </section>`;

  return {
    title: 'Máquinas',
    nav: 'maquinas',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      const grid = root.querySelector('#cat-grid');
      const countEl = root.querySelector('#cat-count');
      const chips = root.querySelectorAll('.filterbar [data-brand]');
      const onClick = e => {
        const b = e.target.closest('[data-brand]');
        if (!b) return;
        const brand = b.dataset.brand;
        chips.forEach(c => { const on = c.dataset.brand === brand; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
        let shown = 0, models = 0;
        grid.querySelectorAll('.mgrid__item').forEach(it => {
          const ok = brand === 'all' || it.dataset.brand === brand;
          it.hidden = !ok;
          if (ok) { shown++; const m = MACHINES.find(x => x.brandId === it.dataset.brand && it.querySelector('a').getAttribute('href') === `#/maquina/${x.id}`); if (m) models += m.models.length; }
        });
        countEl.textContent = `${shown} máquina${shown === 1 ? '' : 's'} · ${models} modelo${models === 1 ? '' : 's'} 3D`;
      };
      root.querySelector('.filterbar').addEventListener('click', onClick);
      cleanups.push(() => {});
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
