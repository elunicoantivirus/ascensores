// ---------------------------------------------------------------------------
// pages/machine.js — Ficha interactiva de una máquina: visor 3D, piezas,
// tabla técnica con fuentes, documentos y variantes.
// ---------------------------------------------------------------------------
import { MACHINES, getMachine, MODELS_META, getPartInfo, getDoc, BRANDS, getHotspot } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal, srcTag, toast, docCard } from '../ui.js';
import { store } from '../store.js';
import { Viewer3D } from '../viewer.js';

export function machinePage({ id, query }) {
  const m = getMachine(id);
  if (!m) return notFoundPage('Esa máquina no existe en el aula.');
  const model = (query && query.get('model') && m.models.includes(query.get('model'))) ? query.get('model') : m.model;
  const meta = MODELS_META[model];
  const brand = BRANDS[m.brandId];
  const parts = meta.parts.map(pid => ({ id: pid, info: getPartInfo(model, pid) }));
  const idx = MACHINES.findIndex(x => x.id === m.id);
  const prev = MACHINES[(idx - 1 + MACHINES.length) % MACHINES.length];
  const next = MACHINES[(idx + 1) % MACHINES.length];

  const specsHtml = m.specs.map(sec => `
    <div class="spec-block">
      <div class="spec-block__head">
        <h3>${esc(sec.title)}</h3>
        ${srcTag(sec.doc)}
      </div>
      <table class="spec">
        <tbody>
          ${sec.rows.map(([k, v, d]) => {
            const doc = getDoc(d);
            return `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}${doc ? ` <a class="row-src" href="#/docs/${doc.id}" title="Fuente: ${esc(doc.title)}">${icon('file', 11)} ${esc(doc.short)}</a>` : ''}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`).join('');

  const variantsHtml = m.variants.length > 1
    ? `<div class="vtabs" role="tablist" aria-label="Variantes de ${esc(m.short)}">
        ${m.variants.map(v => {
          const on = v.model === model;
          return `<a class="vtab ${on ? 'is-active' : ''}" role="tab" aria-selected="${on}" href="#/maquina/${m.id}?model=${v.model}">
            <strong>${esc(v.label)}</strong><small>${esc(v.sub)}</small>
          </a>`;
        }).join('')}
      </div>`
    : '';

  const html = `
    <section class="page-head page-head--machine">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan">
          <a href="#/">Inicio</a> ${icon('chevron-right', 12)} <a href="#/maquinas">Máquinas</a> ${icon('chevron-right', 12)} <span>${esc(m.name)}</span>
        </nav>
        <div class="mhead">
          <div class="mhead__copy">
            <span class="brand-pill" style="--c:${brand.color}"><i></i>${esc(brand.full)}</span>
            <h1>${esc(m.name)}</h1>
            <p class="lead">${esc(m.tagline)}</p>
            <div class="tagrow">${m.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          </div>
          <dl class="quickgrid">
            ${m.quick.map(q => `<div class="quickgrid__item"><dt>${esc(q.label)}</dt><dd>${esc(q.value)}</dd></div>`).join('')}
          </dl>
        </div>
        ${variantsHtml}
      </div>
    </section>

    <section class="section section--tight">
      <div class="container mach">
        <div class="mach__main">
          <div class="mach__viewer-card" id="mach-card">
            <div class="mach__viewer" id="mach-viewer" style="height:560px"></div>
            <div class="mach__bar">
              <div class="mach__group" role="group" aria-label="Simulación">
                <span class="mstatus" id="mach-status" data-kind="run"><i></i><span>En marcha ▲</span></span>
                <button type="button" class="tgl is-on" data-sim="toggle" title="Marcha / pausa">${icon('pause', 14)} <span>Pausa</span></button>
                <button type="button" class="tgl" data-sim="dir" title="Cambiar sentido">${icon('reset', 14)} <span>Sentido ▲</span></button>
                <button type="button" class="tgl tgl--danger" data-sim="cut" title="Cortar la corriente del motor">${icon('bolt', 14)} <span>Corte de corriente</span></button>
                <button type="button" class="tgl tgl--ok" data-sim="resume" title="Reanudar la marcha" disabled>${icon('play', 14)} <span>Reanudar</span></button>
              </div>
              <div class="mach__group" role="group" aria-label="Modos de vista">
                <button type="button" class="tgl" data-tog="xray" aria-pressed="false">${icon('eye', 14)} <span>Rayos X</span></button>
                <button type="button" class="tgl is-on" data-tog="labels" aria-pressed="true">${icon('tag', 14)} <span>Etiquetas</span></button>
                <button type="button" class="tgl is-on" data-tog="autoRotate" aria-pressed="true">${icon('rotate', 14)} <span>Giro</span></button>
              </div>
              <label class="lw__explode">
                <span>Despiece</span>
                <input type="range" min="0" max="100" step="1" value="0" aria-label="Despiece">
                <b>0 %</b>
              </label>
              <div class="mach__group" role="group" aria-label="Cámara">
                <button type="button" class="tgl" data-cam="iso">Iso</button>
                <button type="button" class="tgl" data-cam="front">Frente</button>
                <button type="button" class="tgl" data-cam="side">Lado</button>
                <button type="button" class="tgl" data-cam="top">Planta</button>
              </div>
              <div class="mach__group mach__group--end" role="group" aria-label="Acciones">
                <button type="button" class="tgl" data-act="shot">${icon('camera', 14)} <span>Captura</span></button>
                <a class="tgl" href="models/${model}.glb" download="${model}.glb" title="Descargar el modelo GLB">${icon('download', 14)} <span>GLB</span></a>
                <button type="button" class="tgl" data-act="full" title="Pantalla completa">${icon('maximize', 14)} <span>Pantalla</span></button>
              </div>
            </div>
            <div class="mach__part" id="mach-part" aria-live="polite"></div>
            <div class="mach__parts" id="mach-parts" role="group" aria-label="Piezas del modelo"></div>
          </div>
        </div>

        <aside class="mach__side">
          <div class="mach__intro">
            <h2>${icon('info', 18)} Sobre esta máquina</h2>
            <p>${esc(m.intro)}</p>
          </div>
          <div class="mach__specs">
            ${specsHtml}
          </div>
          <div class="mach__notes">
            <h3>${icon('alert', 16)} Notas y variantes</h3>
            <ul>${m.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
          </div>
          <a class="btn btn--soft btn--block" href="#/comparar">${icon('compare', 16)} Comparar con las demás</a>
        </aside>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('box', 14)} Anatomía del modelo 3D</span>
            <h2>Piezas de ${esc(meta.label)}</h2>
            <p>Pulsa una tarjeta para señalar la pieza en el visor. Recuerda: los modelos son <strong>esquemáticos</strong> y están hechos para entender la máquina, no son planos de taller.</p>
          </div>
        </div>
        <div class="pcard-grid">
          ${parts.map(({ id: pid, info }) => `<button type="button" class="pcard reveal" data-focus-part="${pid}">
            <span class="pcard__ico">${icon(info.icon || 'box', 22)}</span>
            <span class="pcard__body">
              <span class="pcard__role">${esc(info.role || 'Pieza')}</span>
              <strong>${esc(info.name)}</strong>
              <span class="pcard__desc">${esc(info.desc || '')}</span>
              <span class="pcard__data">${icon('file', 12)} ${esc(info.data || '')}</span>
            </span>
            <span class="pcard__go">${icon('search', 16)} Ver en 3D</span>
          </button>`).join('')}
        </div>
        <div class="hs-block">
          <h3>${icon('tag', 16)} Puntos clave y marcadores del modelo</h3>
          <div class="hs-chips" id="mach-hotspots"><span class="muted">Cargando marcadores…</span></div>
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('book', 14)} Documentación original</span>
            <h2>Documentos de ${esc(m.short)}</h2>
            <p>PDF originales copiados a <code>docs/</code> con el nombre limpio. Se abren dentro del aula o en una pestaña nueva.</p>
          </div>
          <a class="btn btn--ghost" href="#/docs">Toda la biblioteca ${icon('arrow-right', 16)}</a>
        </div>
        <div class="dgrid dgrid--compact">
          ${m.docs.map(getDoc).filter(Boolean).map(d => docCard(d, { compact: true })).join('')}
        </div>
      </div>
    </section>

    <nav class="pn-nav" aria-label="Máquinas anterior y siguiente">
      <div class="container pn-nav__inner">
        <a class="pn-nav__link" href="#/maquina/${prev.id}">${icon('arrow-left', 16)}<span><small>Anterior</small><strong>${esc(prev.name)}</strong></span></a>
        <a class="pn-nav__link pn-nav__link--next" href="#/maquina/${next.id}"><span><small>Siguiente</small><strong>${esc(next.name)}</strong></span>${icon('arrow-right', 16)}</a>
      </div>
    </nav>
  `;

  return {
    title: m.name,
    nav: 'maquinas',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      store.visitMachine(m.id);

      const stage = root.querySelector('#mach-viewer');
      const card = root.querySelector('#mach-card');
      const panel = root.querySelector('#mach-part');
      const partsEl = root.querySelector('#mach-parts');
      const hsEl = root.querySelector('#mach-hotspots');
      const statusEl = root.querySelector('#mach-status');
      const btnToggle = root.querySelector('[data-sim="toggle"]');
      const btnDir = root.querySelector('[data-sim="dir"]');
      const btnCut = root.querySelector('[data-sim="cut"]');
      const btnResume = root.querySelector('[data-sim="resume"]');
      const explodeInput = root.querySelector('.lw__explode input');
      const explodeLabel = root.querySelector('.lw__explode b');

      const defaultPanel = () => {
        panel.innerHTML = `<div class="lw__default lw__default--row">
          <div>
            <span class="lw__eyebrow">${icon('mouse', 14)} Inspecciona la máquina</span>
            <h4>Haz clic en una pieza, una etiqueta o un botón</h4>
            <p>Arrastra para girar y usa la rueda para acercarte. <strong>Rayos X</strong> vuelve translúcida la carcasa para ver el interior; <strong>Despiece</strong> separa las piezas; <strong>Corte de corriente</strong> cierra el freno sobre el eje rápido.</p>
          </div>
        </div>`;
        partsEl.querySelectorAll('[data-part]').forEach(b => b.classList.remove('is-active'));
      };

      const showPart = (pid, info, hotspot) => {
        if (!pid || !info) { defaultPanel(); return; }
        const docId = (hotspot && hotspot.doc) || info.doc;
        const doc = docId && getDoc(docId) ? docId : null;
        panel.innerHTML = `<div class="lw__part">
          <div class="lw__part-main">
            <span class="lw__eyebrow">${icon(info.icon || 'box', 14)} ${esc(info.role || 'Pieza')}</span>
            <h4>${esc(info.name)}</h4>
            <p>${esc(info.desc || '')}</p>
          </div>
          ${hotspot ? `<div class="mach__hs"><strong>${icon('tag', 13)} ${esc(hotspot.title)}</strong><p>${esc(hotspot.text || '')}</p></div>` : ''}
          <dl class="lw__dl">
            <div><dt>${icon('gear', 13)} Qué hace</dt><dd>${esc(info.fn || '')}</dd></div>
            <div><dt>${icon('file', 13)} Dato de manual</dt><dd>${esc(info.data || '')}</dd></div>
          </dl>
          <div class="lw__part-foot">
            <p class="lw__tip">${icon('lightbulb', 14)} <span>${esc(info.tip || '')}</span></p>
            ${doc ? srcTag(doc) : ''}
          </div>
        </div>`;
        partsEl.querySelectorAll('[data-part]').forEach(b => b.classList.toggle('is-active', b.dataset.part === pid));
      };

      let viewer = null;
      const onState = st => {
        const dir = st.direction > 0 ? '▲' : '▼';
        let kind = 'run', text = `En marcha ${dir}`;
        if (!st.running) {
          if (st.braking) { kind = st.powered ? 'cut' : 'cut'; text = st.powered ? 'Frenando…' : '¡Corte de corriente! Frenando…'; }
          else { kind = 'brake'; text = st.powered ? 'En pausa · freno cerrado' : 'Sin corriente · freno cerrado'; }
        }
        statusEl.dataset.kind = kind;
        statusEl.innerHTML = `<i></i><span>${text}</span>`;

        btnToggle.classList.toggle('is-on', st.running);
        btnToggle.innerHTML = st.running ? `${icon('pause', 14)} <span>Pausa</span>` : `${icon('play', 14)} <span>Marcha</span>`;
        btnToggle.setAttribute('aria-pressed', String(st.running));
        btnDir.innerHTML = `${icon('reset', 14)} <span>Sentido ${dir}</span>`;
        btnDir.setAttribute('aria-pressed', String(st.direction < 0));
        btnCut.disabled = !st.powered;
        btnResume.disabled = st.running;

        root.querySelectorAll('[data-tog]').forEach(b => {
          const k = b.dataset.tog; const on = !!st[k];
          b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
        });

        // Sincroniza el botón "Ver en 3D" del panel si cambia la pieza
        panel.querySelectorAll('[data-focus-part]').forEach(b => b.classList.toggle('is-on', b.dataset.focusPart === (viewer && viewer.selected)));
      };

      try {
        viewer = new Viewer3D(stage, {
          model, labels: true, autoRotate: true, running: true, hint: 'Clic en una pieza · arrastra para girar',
          onState,
          onSelect: (pid, info, ctx) => {
            showPart(pid, info, ctx && ctx.hotspot);
            if (pid) store.visitMachine(m.id);
          },
          onLoad: v => {
            // Marcadores / hotspots del modelo cargado
            if (hsEl) {
              hsEl.innerHTML = v.markers.map(mk => `<button type="button" class="chip-btn chip-btn--hs" data-hs="${mk.name}">${icon('tag', 12)} ${esc(mk.info.title)}</button>`).join('');
            }
          },
        });
      } catch (err) {
        console.error(err);
        stage.innerHTML = `<div class="viewer-fallback">${icon('alert', 22)}<p>No se pudo iniciar el visor 3D (WebGL no disponible en este navegador).</p></div>`;
      }

      partsEl.innerHTML = parts.map(p => `<button type="button" class="chip-btn" data-part="${p.id}">${esc(p.info.name)}</button>`).join('');
      defaultPanel();
      if (viewer) onState(viewer.state);

      const onClick = e => {
        const cam = e.target.closest('[data-cam]');
        if (cam && viewer) { viewer.cameraPreset(cam.dataset.cam); return; }
        const tog = e.target.closest('[data-tog]');
        if (tog && viewer) {
          const k = tog.dataset.tog;
          if (k === 'xray') viewer.setXray(!viewer.state.xray);
          else if (k === 'labels') viewer.setLabels(!viewer.state.labels);
          else if (k === 'autoRotate') viewer.setAutoRotate(!viewer.state.autoRotate);
          return;
        }
        const sim = e.target.closest('[data-sim]');
        if (sim && viewer) {
          const a = sim.dataset.sim;
          if (a === 'toggle') { if (viewer.state.running) viewer.setRunning(false); else viewer.resume(); }
          else if (a === 'dir') viewer.setDirection(-viewer.state.direction);
          else if (a === 'cut') { viewer.cutPower(); toast('Corriente cortada: el freno se cierra sobre el eje rápido', 'info'); }
          else if (a === 'resume') viewer.resume();
          return;
        }
        const act = e.target.closest('[data-act]');
        if (act && viewer) {
          if (act.dataset.act === 'shot') {
            try {
              const a = document.createElement('a');
              a.href = viewer.screenshot(); a.download = `reductor-${model}.png`;
              document.body.appendChild(a); a.click(); a.remove();
              toast(`Captura de ${meta.label} descargada`, 'ok');
            } catch { toast('No se pudo generar la captura', 'warn'); }
          } else if (act.dataset.act === 'full') {
            if (document.fullscreenElement) document.exitFullscreen();
            else if (card.requestFullscreen) card.requestFullscreen().catch(() => toast('Pantalla completa no disponible aquí', 'warn'));
          }
          return;
        }
        const pt = e.target.closest('[data-part]');
        if (pt && viewer) {
          const pid = pt.dataset.part;
          viewer.selectPart(viewer.selected === pid ? null : pid, { source: 'chip' });
          return;
        }
        const hs = e.target.closest('[data-hs]');
        if (hs && viewer) {
          const mk = viewer.markers.find(x => x.name === hs.dataset.hs);
          if (mk) {
            viewer.selectPart(mk.info.piece, { source: 'hotspot', hotspot: mk.info });
            card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }
        const fp = e.target.closest('[data-focus-part]');
        if (fp && viewer) {
          viewer.selectPart(fp.dataset.focusPart, { source: 'card' });
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      root.addEventListener('click', onClick);

      const onInput = e => {
        if (e.target === explodeInput && viewer) {
          const v = Number(explodeInput.value);
          viewer.setExplode(v / 100); explodeLabel.textContent = v + ' %';
        }
      };
      root.addEventListener('input', onInput);

      cleanups.push(() => root.removeEventListener('click', onClick));
      cleanups.push(() => root.removeEventListener('input', onInput));
      cleanups.push(() => { if (viewer) viewer.dispose(); });
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}

export function notFoundPage(msg = 'No encontramos esa página.') {
  return {
    title: 'No encontrado',
    nav: '',
    html: `<section class="section"><div class="container notfound">
      <span class="nf__code">404</span>
      <h1>Esta pieza no está en el aula</h1>
      <p>${esc(msg)}</p>
      <div class="hero__cta"><a class="btn btn--primary" href="#/">${icon('home', 16)} Volver al inicio</a><a class="btn btn--ghost" href="#/maquinas">${icon('grid', 16)} Ver las máquinas</a></div>
    </div></section>`,
    mount: () => {},
  };
}
