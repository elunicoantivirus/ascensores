// ---------------------------------------------------------------------------
// pages/progress.js — Panel de progreso: ruta, insignias, visitas y reset.
// ---------------------------------------------------------------------------
import { LESSONS, BADGES, DOCS, QUIZ_PASS_PCT, getMachine, getDoc } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal, toast, srcTag } from '../ui.js';
import { store } from '../store.js';

export function progressPage() {
  const st = store.state;
  const ov = store.overall();
  const earned = store.earnedBadges();
  const machinesVisited = (st.visited || []).map(getMachine).filter(Boolean);
  const docsVisited = (st.docs || []).map(getDoc).filter(Boolean);
  const attempts = LESSONS.reduce((a, l) => a + ((st.lessons[l.id] && st.lessons[l.id].attempts) || 0), 0);
  const bestPct = Math.max(0, ...LESSONS.map(l => (store.quizOf(l.id) ? store.quizOf(l.id).bestPct : 0)));
  const started = LESSONS.filter(l => st.lessons[l.id]).length;

  const nextLesson = LESSONS.find(l => !(st.lessons[l.id] && st.lessons[l.id].done)) || null;

  // progreso hacia insignias no conseguidas
  const badgeReq = id => {
    if (id === 'explorador') return { txt: `${machinesVisited.length} de 3 máquinas visitadas`, pct: Math.min(100, Math.round(machinesVisited.length / 3 * 100)) };
    if (id === 'bibliofilo') return { txt: `${docsVisited.length} de 5 documentos abiertos`, pct: Math.min(100, Math.round(docsVisited.length / 5 * 100)) };
    if (id === 'perfeccionista') return { txt: `Mejor reto: ${bestPct} % (hace falta 100 %)`, pct: bestPct };
    if (id.startsWith('lesson-')) {
      const lid = id.slice(7);
      const q = store.quizOf(lid);
      return { txt: q ? `Mejor intento: ${q.bestPct} % · aprueba con ${QUIZ_PASS_PCT} %` : `Aprueba el reto de la lección con ${QUIZ_PASS_PCT} %`, pct: q ? Math.min(100, Math.round(q.bestPct / QUIZ_PASS_PCT * 100)) : 0 };
    }
    return { txt: '', pct: 0 };
  };

  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>Progreso</span></nav>
        <span class="eyebrow">${icon('trophy', 14)} Tu progreso</span>
        <h1>Tu cuaderno de taller</h1>
        <p class="lead">Todo lo que haces se guarda solo en <strong>este navegador</strong> (localStorage): no hay cuentas, servidores ni envío de datos. Si cambias de dispositivo o borras los datos del navegador, el progreso empieza de cero.</p>

        <div class="prog-hero">
          <div class="prog-hero__ring">
            <div class="ring ring--xl" style="--p:${ov.pct}">
              <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="ring__bg"/><circle cx="22" cy="22" r="18" class="ring__fg"/></svg>
              <span><b>${ov.pct}%</b><small>${ov.done}/${ov.total}</small></span>
            </div>
            <div>
              <strong>${ov.done === ov.total ? '¡Ruta completada!' : ov.done === 0 ? 'Aún sin empezar' : `${ov.done} de ${ov.total} lecciones superadas`}</strong>
              <p>${ov.done === ov.total ? 'Has aprobado los seis retos. Repasa lo que quieras o intenta mejorar tus porcentajes.' : nextLesson ? `Siguiente paso: lección ${nextLesson.num} · ${esc(nextLesson.title)}.` : ''}</p>
              <div class="prog-hero__cta">
                ${nextLesson ? `<a class="btn btn--primary" href="#/leccion/${nextLesson.id}">${icon('play', 15)} ${started ? 'Continuar' : 'Empezar'} la lección ${nextLesson.num}</a>` : `<a class="btn btn--primary" href="#/leccion/${LESSONS[0].id}">${icon('rotate', 15)} Repasar la lección 1</a>`}
                <a class="btn btn--ghost" href="#/ruta">${icon('map', 15)} Ver la ruta</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="prog-stats">
          <div class="pstat"><span class="pstat__ico">${icon('check', 20)}</span><b>${ov.done}<small>/${ov.total}</small></b><span>lecciones superadas</span></div>
          <div class="pstat"><span class="pstat__ico">${icon('target', 20)}</span><b>${attempts}</b><span>intentos de reto</span></div>
          <div class="pstat"><span class="pstat__ico">${icon('star', 20)}</span><b>${bestPct}<small>%</small></b><span>mejor resultado en un reto</span></div>
          <div class="pstat"><span class="pstat__ico">${icon('box', 20)}</span><b>${machinesVisited.length}<small>/7</small></b><span>máquinas visitadas</span></div>
          <div class="pstat"><span class="pstat__ico">${icon('file', 20)}</span><b>${docsVisited.length}<small>/${DOCS.length}</small></b><span>documentos abiertos</span></div>
          <div class="pstat"><span class="pstat__ico">${icon('trophy', 20)}</span><b>${earned.size}<small>/${BADGES.length}</small></b><span>insignias conseguidas</span></div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('map', 14)} Lecciones</span>
            <h2>Resultado de cada reto</h2>
            <p>Cada lección se supera con un ${QUIZ_PASS_PCT} % de aciertos. Se guarda tu mejor resultado.</p>
          </div>
          <a class="btn btn--ghost" href="#/ruta">Ir a la ruta ${icon('arrow-right', 15)}</a>
        </div>
        <div class="prog-table-wrap">
          <table class="table prog-table">
            <thead><tr><th scope="col">Lección</th><th scope="col">Estado</th><th scope="col">Intentos</th><th scope="col">Mejor resultado</th><th scope="col">Insignia</th><th scope="col"></th></tr></thead>
            <tbody>
              ${LESSONS.map(l => {
                const s = st.lessons[l.id];
                const q = s && s.quiz;
                const done = s && s.done;
                const badgeOn = earned.has('lesson-' + l.id);
                return `<tr>
                  <th scope="row"><span class="prog-table__num">${String(l.num).padStart(2, '0')}</span><span><strong>${esc(l.title)}</strong><small>${l.minutes} min · ${l.quiz.length} preguntas</small></span></th>
                  <td><span class="st ${done ? 'st--done' : s ? 'st--mid' : 'st--todo'}">${done ? `${icon('check', 12)} Superada` : s ? 'En curso' : 'Sin empezar'}</span></td>
                  <td>${(s && s.attempts) || 0}</td>
                  <td>${q ? `<strong>${q.bestPct} %</strong> <small>(${q.score}/${q.total})</small>` : '<span class="nd">—</span>'}</td>
                  <td><span class="prog-badge-tag ${badgeOn ? 'is-on' : ''}">${icon(badgeOn ? l.icon : 'lock', 13)} ${esc(l.badge)}</span></td>
                  <td class="prog-table__act"><a class="btn btn--sm ${done ? 'btn--ghost' : 'btn--primary'}" href="#/leccion/${l.id}">${done ? 'Repasar' : s ? 'Continuar' : 'Empezar'} ${icon('arrow-right', 13)}</a></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="sec-head sec-head--sm">
          <div>
            <span class="eyebrow">${icon('trophy', 14)} Insignias</span>
            <h2>${earned.size} de ${BADGES.length} conseguidas</h2>
            <p>Seis por superar cada lección y tres especiales por explorar el aula.</p>
          </div>
        </div>
        <div class="badges badges--grid">
          ${BADGES.map(b => {
            const on = earned.has(b.id);
            const req = badgeReq(b.id);
            return `<div class="badge badge--card ${on ? 'is-on' : ''}">
              <span class="badge__ico">${icon(on ? b.icon : 'lock', 22)}</span>
              <span class="badge__txt">
                <strong>${esc(b.name)}</strong>
                <small>${esc(b.desc)}</small>
                ${on ? `<span class="badge__got">${icon('check', 12)} Conseguida</span>` : `<span class="badge__req">${esc(req.txt)}</span><span class="badge__bar"><i style="width:${req.pct}%"></i></span>`}
              </span>
            </div>`;
          }).join('')}
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="two-col">
          <div class="panel">
            <div class="panel__head">
              <h2>${icon('box', 20)} Máquinas exploradas</h2>
              <span class="panel__sub">${machinesVisited.length} de 7</span>
            </div>
            <div class="prog-chips">
              ${['s38', 's48', 's58', 'lince', 'fay30', 'm50', 'penta'].map(mid => {
                const m = getMachine(mid);
                const on = machinesVisited.some(x => x.id === mid);
                return `<a class="prog-chip ${on ? 'is-on' : ''}" href="#/maquina/${mid}">${icon(on ? 'check' : 'box', 13)} ${esc(m.short)}</a>`;
              }).join('')}
            </div>
            <p class="panel__note">${icon('lightbulb', 14)} Cada ficha que abres cuenta como máquina explorada. Con 3 distintas consigues la insignia <strong>Explorador</strong>.</p>
          </div>
          <div class="panel">
            <div class="panel__head">
              <h2>${icon('book', 20)} Documentos abiertos</h2>
              <span class="panel__sub">${docsVisited.length} de ${DOCS.length}</span>
            </div>
            <div class="prog-chips">
              ${DOCS.map(d => {
                const on = docsVisited.some(x => x.id === d.id);
                return `<a class="prog-chip prog-chip--doc ${on ? 'is-on' : ''}" href="#/docs/${d.id}">${icon(on ? 'check' : 'file', 13)} ${esc(d.short)}</a>`;
              }).join('')}
            </div>
            <p class="panel__note">${icon('lightbulb', 14)} Con 5 documentos distintos abres la insignia <strong>Bibliófilo</strong>.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="danger-zone">
          <div>
            <h2>${icon('alert', 18)} Reiniciar el progreso</h2>
            <p>Borra de este navegador las lecciones superadas, los intentos, las insignias, las máquinas y los documentos visitados. <strong>No se puede deshacer.</strong></p>
          </div>
          <div class="danger-zone__actions" id="reset-actions">
            <button type="button" class="btn btn--danger-soft" id="reset-open">${icon('trash', 15)} Borrar mi progreso</button>
          </div>
        </div>
      </div>
    </section>`;

  return {
    title: 'Progreso',
    nav: 'progreso',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      const actions = root.querySelector('#reset-actions');
      const onClick = e => {
        if (e.target.closest('#reset-open')) {
          actions.innerHTML = `<span class="danger-zone__confirm-txt">${icon('alert', 14)} ¿Seguro? Se borrará todo tu avance.</span>
            <button type="button" class="btn btn--danger" id="reset-confirm">Sí, borrar todo</button>
            <button type="button" class="btn btn--ghost" id="reset-cancel">Cancelar</button>`;
          const cancel = actions.querySelector('#reset-cancel');
          if (cancel) cancel.focus();
          return;
        }
        if (e.target.closest('#reset-cancel')) {
          actions.innerHTML = `<button type="button" class="btn btn--danger-soft" id="reset-open">${icon('trash', 15)} Borrar mi progreso</button>`;
          return;
        }
        if (e.target.closest('#reset-confirm')) {
          store.reset();
          toast('Progreso borrado. El aula empieza de cero.', 'ok');
          window.dispatchEvent(new CustomEvent('app:refresh'));
        }
      };
      root.addEventListener('click', onClick);
      cleanups.push(() => root.removeEventListener('click', onClick));
      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
