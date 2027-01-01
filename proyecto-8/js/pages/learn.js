// ---------------------------------------------------------------------------
// pages/learn.js — Ruta de aprendizaje: progreso, lecciones e insignias.
// ---------------------------------------------------------------------------
import { LESSONS, BADGES, QUIZ_PASS_PCT } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal } from '../ui.js';
import { store } from '../store.js';

export function learnPage() {
  const st = store.state;
  const ov = store.overall();
  const earned = store.earnedBadges();
  const next = LESSONS.find(l => !(st.lessons[l.id] && st.lessons[l.id].done)) || LESSONS[0];
  const anyStarted = LESSONS.some(l => st.lessons[l.id]);
  const totalMin = LESSONS.reduce((a, l) => a + l.minutes, 0);
  const totalQ = LESSONS.reduce((a, l) => a + l.quiz.length, 0);

  const cards = LESSONS.map(l => {
    const s = st.lessons[l.id];
    const done = s && s.done;
    const started = s && s.started;
    const quiz = s && s.quiz;
    const nextUp = !done && l.id === next.id;
    return `<article class="lpath__card reveal ${done ? 'is-done' : ''} ${nextUp ? 'is-next' : ''}">
      <div class="lpath__top">
        <span class="lpath__num">${String(l.num).padStart(2, '0')}</span>
        <span class="lpath__ico">${icon(l.icon, 24)}</span>
        <span class="st ${done ? 'st--done' : started ? 'st--mid' : 'st--todo'}">${done ? `${icon('check', 12)} Completada` : started ? 'En curso' : 'Sin empezar'}</span>
      </div>
      <h3>${esc(l.title)}</h3>
      <p>${esc(l.subtitle)}</p>
      <div class="lpath__meta">
        <span>${icon('play', 12)} ${l.minutes} min</span>
        <span>${icon('check', 12)} ${l.quiz.length} preguntas</span>
        <span>${icon('star', 12)} Insignia: ${esc(l.badge)}</span>
      </div>
      ${quiz ? `<div class="lpath__score">Mejor reto: <strong>${quiz.bestPct} %</strong> (${quiz.score}/${quiz.total}) ${quiz.passed ? '· superado' : `· necesitas ${QUIZ_PASS_PCT} %`}</div>` : ''}
      <a class="btn ${done ? 'btn--ghost' : nextUp ? 'btn--primary' : 'btn--soft'} btn--block" href="#/leccion/${l.id}">
        ${done ? `${icon('rotate', 15)} Repasar lección` : started ? `${icon('play', 15)} Continuar` : `${icon('play', 15)} Empezar lección ${l.num}`}
      </a>
    </article>`;
  }).join('');

  const html = `
    <section class="page-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan"><a href="#/">Inicio</a> ${icon('chevron-right', 12)} <span>Ruta</span></nav>
        <span class="eyebrow">${icon('map', 14)} Ruta de aprendizaje</span>
        <h1>De cero a saber elegir un reductor</h1>
        <p class="lead">Seis lecciones breves (${totalMin} minutos en total y ${totalQ} preguntas de reto). Cada una mezcla explicaciones con el visor 3D, el diorama o calculadoras reales. Aprueba el reto con al menos un ${QUIZ_PASS_PCT} % para conseguir su insignia.</p>

        <div class="path-banner">
          <div class="path-banner__progress">
            <div class="ring" style="--p:${ov.pct}">
              <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="ring__bg"/><circle cx="22" cy="22" r="18" class="ring__fg"/></svg>
              <span><b>${ov.pct}%</b><small>${ov.done}/${ov.total}</small></span>
            </div>
            <div>
              <strong>${ov.done === 0 ? 'Tu ruta empieza aquí' : ov.done === ov.total ? '¡Ruta completada!' : `Llevas ${ov.done} de ${ov.total} lecciones`}</strong>
              <p>${ov.done === 0 ? 'Empieza por la anatomía: entenderás el resto mucho más fácil.' : ov.done === ov.total ? 'Puedes repasar cualquier lección o ayudar a alguien con el comparador.' : 'Sigue donde lo dejaste. El progreso se guarda en este navegador.'}</p>
            </div>
          </div>
          <div class="path-banner__cta">
            <a class="btn btn--primary" href="#/leccion/${next.id}">${icon('play', 15)} ${anyStarted ? 'Continuar' : 'Empezar'}: lección ${next.num} · ${esc(next.title)}</a>
            <a class="btn btn--ghost" href="#/progreso">${icon('trophy', 15)} Progreso e insignias (${earned.size}/${BADGES.length})</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="lpath">
          ${cards}
        </div>
      </div>
    </section>

    <section class="section section--alt">
      <div class="container">
        <div class="two-col">
          <div class="panel">
            <div class="panel__head"><h2>${icon('compass', 20)} Cómo funciona cada lección</h2></div>
            <ol class="lsteps lsteps--compact">
              <li><strong>Lee la idea clave.</strong> Sin párrafos interminables: cada bloque va al grano.</li>
              <li><strong>Juega con el widget.</strong> Visor 3D, calculadora de velocidad, diorama del hueco, selector de aceite, tabla de pares o selector por carga.</li>
              <li><strong>Supera el reto.</strong> Preguntas tipo test y, en algunas lecciones, preguntas en las que hay que <strong>hacer clic en la pieza correcta del modelo 3D</strong>.</li>
              <li><strong>Repite si quieres.</strong> Puedes repetir el reto las veces que necesites: se guarda tu mejor resultado. Con un 100 % en cualquier reto consigues la insignia Perfeccionista.</li>
            </ol>
          </div>
          <div class="panel">
            <div class="panel__head"><h2>${icon('trophy', 20)} Insignias</h2><span class="panel__sub">${earned.size} de ${BADGES.length}</span></div>
            <div class="badges">
              ${BADGES.map(b => {
                const on = earned.has(b.id);
                return `<div class="badge ${on ? 'is-on' : ''}" title="${esc(b.desc)}">
                  <span class="badge__ico">${icon(on ? b.icon : 'lock', 20)}</span>
                  <span class="badge__txt"><strong>${esc(b.name)}</strong><small>${esc(b.desc)}</small></span>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  return {
    title: 'Ruta de aprendizaje',
    nav: 'ruta',
    html,
    mount(root) {
      const cleanup = setupReveal(root);
      return cleanup;
    },
  };
}
