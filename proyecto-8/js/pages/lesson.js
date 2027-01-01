// ---------------------------------------------------------------------------
// pages/lesson.js — Lección: bloques de contenido, widgets interactivos y
// reto final (test + clic en pieza del visor 3D) con corrección y progreso.
// ---------------------------------------------------------------------------
import { LESSONS, getLesson, getDoc, getPartInfo, QUIZ_PASS_PCT, BADGES } from '../data.js';
import { icon } from '../icons.js';
import { esc, setupReveal, toast, srcTag } from '../ui.js';
import { store } from '../store.js';
import { mountWidget } from '../widgets.js';
import { Viewer3D } from '../viewer.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// ---------------------------------------------------------------- bloques
function renderBlock(b, i) {
  switch (b.t) {
    case 'p':
      return `<p class="lb-p reveal">${b.html}</p>`;
    case 'h':
      return `<h2 class="lb-h reveal" id="bloque-${i}">${esc(b.text)}</h2>`;
    case 'cards': {
      const cols = b.cols || 3;
      return `<div class="lb-cards lb-cards--${cols} reveal">${b.items.map(it => `
        <div class="lb-card">
          <span class="lb-card__ico">${icon(it.icon || 'info', 20)}</span>
          <strong>${esc(it.title)}</strong>
          <p>${it.text}</p>
        </div>`).join('')}</div>`;
    }
    case 'formula':
      return `<div class="lb-formula reveal">
        <div class="lb-formula__expr">${b.html}</div>
        ${Array.isArray(b.legend) && b.legend.length ? `<dl class="lb-formula__legend">${b.legend.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      </div>`;
    case 'tip':
      return `<aside class="callout callout--tip reveal">
        <span class="callout__ico">${icon('lightbulb', 18)}</span>
        <div><strong>${esc(b.title)}</strong><p>${b.html}</p></div>
      </aside>`;
    case 'warn':
      return `<aside class="callout callout--warn reveal">
        <span class="callout__ico">${icon('alert', 18)}</span>
        <div><strong>${esc(b.title)}</strong><p>${b.html}</p></div>
      </aside>`;
    case 'table':
      return `<figure class="lb-table reveal ${b.scroll === 'true' || b.scroll === true ? 'lb-table--scroll' : ''}">
        <div class="table-wrap">
          <table class="table">
            <thead><tr>${b.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>${b.rows.map(r => `<tr>${r.map((c, ci) => ci === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
        ${b.note ? `<figcaption>${icon('info', 13)} <span>${esc(b.note)}</span></figcaption>` : ''}
      </figure>`;
    case 'steps':
      return `<ol class="lb-steps reveal">${b.items.map((it, k) => `<li><span class="lb-steps__n">${k + 1}</span><div>${it}</div></li>`).join('')}</ol>`;
    case 'list':
      return `<ul class="lb-list reveal">${b.items.map(it => `<li>${icon('check', 14)}<span>${it}</span></li>`).join('')}</ul>`;
    case 'widget':
      return `<div class="lb-widget reveal" data-widget="${esc(b.id)}" data-h="${b.h || 0}">
        <div class="lb-widget__loading"><span class="spinner"></span><span>Cargando widget…</span></div>
      </div>`;
    default:
      return '';
  }
}

// ------------------------------------------------------------------ quiz
export function lessonPage({ id }) {
  const l = getLesson(id);
  if (!l) {
    return {
      title: 'Lección no encontrada', nav: '',
      html: `<section class="section"><div class="container notfound"><span class="nf__code">404</span><h1>Esa lección no existe</h1><p>Prueba con una de las seis lecciones de la ruta.</p><div class="hero__cta"><a class="btn btn--primary" href="#/ruta">${icon('map', 16)} Ver la ruta</a></div></div></section>`,
      mount: () => {},
    };
  }

  const idx = LESSONS.findIndex(x => x.id === l.id);
  const prev = LESSONS[idx - 1] || null;
  const next = LESSONS[idx + 1] || null;
  const saved = store.quizOf(l.id);
  const done = !!(store.state.lessons[l.id] && store.state.lessons[l.id].done);
  const badge = BADGES.find(b => b.id === 'lesson-' + l.id);

  const blocksHtml = l.blocks.map(renderBlock).join('');

  const html = `
    <section class="lesson-head">
      <div class="container">
        <nav class="crumbs" aria-label="Miga de pan">
          <a href="#/">Inicio</a> ${icon('chevron-right', 12)} <a href="#/ruta">Ruta</a> ${icon('chevron-right', 12)} <span>Lección ${l.num}</span>
        </nav>
        <div class="lesson-head__grid">
          <div class="lesson-head__copy">
            <span class="eyebrow">${icon('map', 14)} Lección ${String(l.num).padStart(2, '0')} de ${String(LESSONS.length).padStart(2, '0')}</span>
            <h1>${esc(l.title)}</h1>
            <p class="lead">${esc(l.subtitle)}</p>
            <div class="lesson-goal">
              <span>${icon('target', 16)} Objetivo</span>
              <p>${esc(l.goal)}</p>
            </div>
            ${l.idea ? `<div class="lesson-idea">
              <span>${icon('lightbulb', 16)} Idea clave</span>
              <p>${esc(l.idea)}</p>
            </div>` : ''}
            <div class="lesson-meta">
              <span>${icon('play', 14)} ${l.minutes} min</span>
              <span>${icon('check', 14)} ${l.quiz.length} preguntas · aprueba con ${QUIZ_PASS_PCT} %</span>
              <span>${icon('trophy', 14)} Insignia: ${esc(l.badge)}</span>
            </div>
          </div>
          <div class="lesson-head__side">
            <div class="lesson-progress-card">
              <div class="lesson-progress-card__top">
                <span>Tu avance en esta lección</span>
                <span class="st ${done ? 'st--done' : saved ? 'st--mid' : 'st--todo'}" id="lesson-status">${done ? `${icon('check', 12)} Completada` : saved ? `Mejor: ${saved.bestPct} %` : 'Sin empezar'}</span>
              </div>
              <div class="lesson-progress-card__bar"><i id="lesson-bar" style="width:${done ? 100 : 0}%"></i></div>
              <p id="lesson-progress-txt">${done ? `Reto superado con un ${saved.score}/${saved.total} (${saved.pct} %). Puedes repetirlo para mejorar.` : saved ? `Mejor resultado hasta ahora: ${saved.score}/${saved.total} (${saved.bestPct} %). ${saved.passed ? '' : `Necesitas ${QUIZ_PASS_PCT} % para superarlo.`}` : 'Lee la lección, juega con los widgets y supera el reto del final.'}</p>
              <a class="btn btn--primary btn--block btn--sm" href="#reto" data-goto="reto">${icon('target', 14)} Ir al reto final</a>
            </div>
            ${badge ? `<div class="lesson-badge-card ${done ? 'is-on' : ''}">
              <span class="lesson-badge-card__ico">${icon(done ? badge.icon : 'lock', 20)}</span>
              <div><strong>${esc(badge.name)}</strong><small>${done ? 'Insignia conseguida' : `Completa el reto (${QUIZ_PASS_PCT} %) para conseguirla`}</small></div>
            </div>` : ''}
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight lesson-body">
      <div class="container lesson-layout">
        <article class="lesson-article" id="lesson-article">
          ${blocksHtml}

          <section class="quiz" id="reto" aria-labelledby="quiz-title">
            <div class="quiz__head">
              <span class="eyebrow">${icon('target', 14)} Reto final</span>
              <h2 id="quiz-title">Comprueba lo que has aprendido</h2>
              <p>${l.quiz.length} preguntas. Necesitas al menos un <strong>${QUIZ_PASS_PCT} %</strong> para superar la lección y conseguir la insignia <strong>${esc(l.badge)}</strong>. Puedes repetirlo tantas veces como quieras; se guarda tu mejor resultado.</p>
              ${saved ? `<div class="quiz__best">${icon('trophy', 14)} Tu mejor resultado: <strong>${saved.score}/${saved.total}</strong> · ${saved.bestPct} % ${saved.passed ? '<span class="st st--done">Superado</span>' : `<span class="st st--todo">Necesitas ${QUIZ_PASS_PCT} %</span>`}</div>` : ''}
            </div>
            <div id="lesson-quiz-body"></div>
          </section>

          <div class="lesson-sources">
            <h3>${icon('book', 16)} Fuentes de esta lección</h3>
            <div class="lesson-sources__list">${l.sources.map(sid => { const d = getDoc(sid); return d ? `<a href="#/docs/${d.id}">${icon('file', 14)} <span><strong>${esc(d.short)}</strong><small>${esc(d.title)}</small></span></a>` : ''; }).join('')}</div>
          </div>
        </article>

        <aside class="lesson-aside" aria-label="Índice de la lección">
          <div class="lesson-toc">
            <h3>${icon('list', 15)} En esta lección</h3>
            <ol>
              ${l.steps.map((s, k) => `<li><span>${String(k + 1).padStart(2, '0')}</span>${esc(s)}</li>`).join('')}
            </ol>
          </div>
          <div class="lesson-toc lesson-toc--nav">
            <h3>${icon('map', 15)} Ruta completa</h3>
            <ul>
              ${LESSONS.map(x => {
                const s = store.state.lessons[x.id];
                const isDone = s && s.done;
                return `<li class="${x.id === l.id ? 'is-current' : ''} ${isDone ? 'is-done' : ''}">
                  <a href="#/leccion/${x.id}"><span>${isDone ? icon('check', 12) : String(x.num).padStart(2, '0')}</span>${esc(x.title)}</a>
                </li>`;
              }).join('')}
            </ul>
          </div>
        </aside>
      </div>
    </section>

    <nav class="pn-nav" aria-label="Lecciones anterior y siguiente">
      <div class="container pn-nav__inner">
        ${prev ? `<a class="pn-nav__link" href="#/leccion/${prev.id}">${icon('arrow-left', 16)}<span><small>Lección ${prev.num}</small><strong>${esc(prev.title)}</strong></span></a>` : `<a class="pn-nav__link" href="#/ruta">${icon('arrow-left', 16)}<span><small>Volver</small><strong>Ruta de aprendizaje</strong></span></a>`}
        ${next ? `<a class="pn-nav__link pn-nav__link--next" href="#/leccion/${next.id}"><span><small>Lección ${next.num}</small><strong>${esc(next.title)}</strong></span>${icon('arrow-right', 16)}</a>` : `<a class="pn-nav__link pn-nav__link--next" href="#/progreso"><span><small>Fin de la ruta</small><strong>Ver mi progreso e insignias</strong></span>${icon('trophy', 16)}</a>`}
      </div>
    </nav>
  `;

  return {
    title: `Lección ${l.num}: ${l.title}`,
    nav: 'ruta',
    html,
    mount(root) {
      const cleanups = [setupReveal(root)];
      store.touchLesson(l.id);

      // ---- widgets de contenido
      root.querySelectorAll('.lb-widget').forEach(el => {
        const wid = el.dataset.widget;
        const h = Number(el.dataset.h || 0) || 0;
        const cleanup = mountWidget(wid, el, { h });
        cleanups.push(cleanup);
      });

      // ---- reto
      const quizRoot = root.querySelector('#lesson-quiz-body');
      const retoEl = root.querySelector('#reto');
      const statusEl = root.querySelector('#lesson-status');
      const barEl = root.querySelector('#lesson-bar');
      const progTxt = root.querySelector('#lesson-progress-txt');

      const updateStatus = () => {
        const q = store.quizOf(l.id);
        const isDone = !!(store.state.lessons[l.id] && store.state.lessons[l.id].done);
        if (statusEl) {
          statusEl.className = 'st ' + (isDone ? 'st--done' : q ? 'st--mid' : 'st--todo');
          statusEl.innerHTML = isDone ? `${icon('check', 12)} Completada` : q ? `Mejor: ${q.bestPct} %` : 'Sin empezar';
        }
        if (barEl) barEl.style.width = (isDone ? 100 : q ? Math.min(99, q.bestPct) : 0) + '%';
        if (progTxt) progTxt.textContent = isDone
          ? `Reto superado con un ${q.score}/${q.total} (${q.pct} %). Puedes repetirlo para mejorar.`
          : q ? `Mejor resultado hasta ahora: ${q.score}/${q.total} (${q.bestPct} %). Necesitas ${QUIZ_PASS_PCT} % para superarlo.`
          : 'Lee la lección, juega con los widgets y supera el reto del final.';
        const badgeEl = root.querySelector('.lesson-badge-card');
        if (badgeEl) {
          badgeEl.classList.toggle('is-on', isDone);
          const icoEl = badgeEl.querySelector('.lesson-badge-card__ico');
          if (icoEl && badge) icoEl.innerHTML = icon(isDone ? badge.icon : 'lock', 20);
          const smallEl = badgeEl.querySelector('small');
          if (smallEl) smallEl.textContent = isDone ? 'Insignia conseguida' : `Completa el reto (${QUIZ_PASS_PCT} %) para conseguirla`;
        }
      };

      let miniViewers = new Map();
      let answers = new Array(l.quiz.length).fill(null);
      let submitted = false;
      let result = null;

      const disposeMini = () => {
        miniViewers.forEach(v => { try { v.dispose(); } catch {} });
        miniViewers = new Map();
      };

      const partLabel = (modelId, pid) => {
        if (!pid) return '—';
        const info = getPartInfo(modelId, pid);
        return info ? info.name : pid;
      };

      const renderQuestion = (q, i) => {
        const common = `<div class="quiz__q" data-q="${i}">
          <div class="quiz__q-head">
            <span class="quiz__num">${String(i + 1).padStart(2, '0')}</span>
            <span class="quiz__type">${q.type === 'click' ? `${icon('box', 12)} Toca la pieza en 3D` : 'Test'}</span>
          </div>
          <p class="quiz__text">${q.q}</p>`;
        if (q.type === 'choice') {
          return common + `<div class="quiz__opts" role="group" aria-label="Opciones de la pregunta ${i + 1}">
            ${q.options.map((o, oi) => `<button type="button" class="quiz__opt" data-opt="${oi}" data-q="${i}" aria-pressed="false">
              <span class="quiz__letter">${LETTERS[oi]}</span><span>${esc(o)}</span>
            </button>`).join('')}
          </div>
          <div class="quiz__fb" hidden></div>
          </div>`;
        }
        // click
        return common + `
          <div class="quiz__click">
            <div class="quiz__viewer" data-qv="${i}"></div>
            <div class="quiz__click-side">
              <span class="quiz__click-label">Pieza seleccionada</span>
              <strong data-pick-label="${i}">Ninguna todavía</strong>
              <p>${icon('mouse', 13)} Arrastra para girar y haz clic sobre la pieza que creas correcta. Puedes cambiar de opinión hasta enviar.</p>
              <div class="quiz__click-legend"><span class="chip-btn chip-btn--static">${icon('eye', 12)} Rayos X activado</span> <span class="muted">El clic atraviesa la carcasa</span></div>
            </div>
          </div>
          <div class="quiz__fb" hidden></div>
          </div>`;
      };

      const paintSelected = () => {
        quizRoot.querySelectorAll('.quiz__opt').forEach(b => {
          const on = answers[Number(b.dataset.q)] === Number(b.dataset.opt);
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        l.quiz.forEach((q, i) => {
          if (q.type === 'click') {
            const el = quizRoot.querySelector(`[data-pick-label="${i}"]`);
            if (el) el.textContent = answers[i] ? partLabel(q.model, answers[i]) : 'Ninguna todavía';
          }
        });
      };

      const renderQuiz = () => {
        disposeMini();
        answers = new Array(l.quiz.length).fill(null);
        submitted = false;
        result = null;
        quizRoot.innerHTML = `
          <form class="quiz__form" id="quiz-form" novalidate>
            ${l.quiz.map(renderQuestion).join('')}
            <div class="quiz__submit-row">
              <p class="quiz__pending" id="quiz-pending">${icon('info', 14)} Responde a las ${l.quiz.length} preguntas y pulsa el botón.</p>
              <button type="submit" class="btn btn--primary btn--lg" id="quiz-submit">${icon('check', 16)} Corregir reto</button>
            </div>
          </form>`;

        // mini visores de las preguntas de tipo clic
        l.quiz.forEach((q, i) => {
          if (q.type !== 'click') return;
          const host = quizRoot.querySelector(`[data-qv="${i}"]`);
          if (!host) return;
          try {
            const v = new Viewer3D(host, {
              model: q.model, mini: true, labels: false, autoRotate: false, running: true, xray: true, hint: '', preset: 'rear',
              onPick: pid => {
                if (submitted) return;
                answers[i] = pid || null;
                paintSelected();
              },
            });
            miniViewers.set(i, v);
          } catch (err) {
            console.error(err);
            host.innerHTML = `<div class="viewer-fallback"><p>No se pudo cargar el visor 3D.</p></div>`;
          }
        });
      };

      const grade = () => {
        let score = 0;
        const details = l.quiz.map((q, i) => {
          const a = answers[i];
          const ok = q.type === 'choice' ? a === q.answer : a === q.answer;
          if (ok) score++;
          return { ok, a, correct: q.answer };
        });
        const total = l.quiz.length;
        const pct = Math.round((score / total) * 100);
        return { score, total, pct, passed: pct >= QUIZ_PASS_PCT, details };
      };

      const paintCorrection = () => {
        quizRoot.querySelectorAll('.quiz__q').forEach((card, i) => {
          const q = l.quiz[i];
          const d = result.details[i];
          card.classList.add(d.ok ? 'is-correct' : 'is-wrong');
          card.classList.remove('is-missing');
          const fb = card.querySelector('.quiz__fb');
          if (q.type === 'choice') {
            card.querySelectorAll('.quiz__opt').forEach(b => {
              const oi = Number(b.dataset.opt);
              b.disabled = true;
              if (oi === q.answer) b.classList.add('is-answer');
              if (oi === d.a && !d.ok) b.classList.add('is-chosen-wrong');
              if (!d.ok && oi === d.a) b.classList.add('is-wrong');
            });
          } else {
            // en clic: resaltar la pieza correcta en el visor
            const v = miniViewers.get(i);
            if (v) {
              try { v.selectPart(q.answer, { silent: true, toggle: false }); } catch {}
            }
            const side = card.querySelector('.quiz__click-side');
            if (side) {
              const info = getPartInfo(q.model, q.answer);
              const extra = document.createElement('div');
              extra.className = 'quiz__click-result';
              extra.innerHTML = `<span>Respuesta correcta</span><strong>${icon('check', 13)} ${esc(info ? info.name : q.answer)}</strong><small>Tu elección: ${esc(partLabel(q.model, d.a))}</small>`;
              side.appendChild(extra);
            }
          }
          if (fb) {
            fb.hidden = false;
            fb.innerHTML = `<span class="quiz__fb-ico">${icon(d.ok ? 'check' : 'x', 16)}</span>
              <div><strong>${d.ok ? '¡Correcto!' : 'No es esa.'}</strong><p>${esc(q.explain || '')}</p></div>`;
          }
        });
        // el formulario queda bloqueado salvo el botón de repetir
        quizRoot.querySelectorAll('.quiz__opt').forEach(b => { b.disabled = true; });
        const submitBtn = quizRoot.querySelector('#quiz-submit');
        if (submitBtn) submitBtn.remove();
        const pending = quizRoot.querySelector('#quiz-pending');
        if (pending) pending.remove();

        const resultHtml = `
          <div class="quiz-result ${result.passed ? 'is-pass' : 'is-fail'}" id="quiz-result" tabindex="-1">
            <div class="quiz-result__score">
              <b>${result.pct}<small>%</small></b>
              <span>${result.score} de ${result.total} aciertos</span>
            </div>
            <div class="quiz-result__copy">
              <h3>${result.passed ? `${icon('trophy', 20)} ¡Reto superado!` : `${icon('alert', 20)} Casi lo tienes`}</h3>
              <p>${result.passed
                ? `Has conseguido la insignia <strong>${esc(l.badge)}</strong> y la lección queda marcada como completada. Tu mejor resultado es ${Math.max(result.pct, saved ? saved.bestPct : 0)} %.`
                : `Necesitas un ${QUIZ_PASS_PCT} % (${Math.ceil(result.total * QUIZ_PASS_PCT / 100)} de ${result.total}). Repasa las preguntas falladas y vuelve a intentarlo: no hay límite de intentos.`}</p>
              <div class="quiz-result__actions">
                <button type="button" class="btn btn--soft" data-quiz-retry>${icon('rotate', 15)} Repetir el reto</button>
                ${result.passed && next ? `<a class="btn btn--primary" href="#/leccion/${next.id}">Siguiente lección ${icon('arrow-right', 15)}</a>` : `<a class="btn btn--ghost" href="#/ruta">${icon('map', 15)} Volver a la ruta</a>`}
              </div>
            </div>
          </div>`;
        quizRoot.querySelector('#quiz-form').insertAdjacentHTML('beforeend', resultHtml);
        const resEl = quizRoot.querySelector('#quiz-result');
        if (resEl) resEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };

      quizRoot.addEventListener('click', e => {
        if (submitted) return;
        const opt = e.target.closest('.quiz__opt');
        if (opt) {
          const qi = Number(opt.dataset.q), oi = Number(opt.dataset.opt);
          answers[qi] = oi;
          paintSelected();
        }
      });

      quizRoot.addEventListener('submit', e => {
        e.preventDefault();
        if (submitted) return;
        const missing = answers.map((a, i) => a === null ? i + 1 : 0).filter(Boolean);
        const pending = quizRoot.querySelector('#quiz-pending');
        quizRoot.querySelectorAll('.quiz__q').forEach((c, i) => c.classList.toggle('is-missing', answers[i] === null));
        if (missing.length) {
          if (pending) pending.innerHTML = `${icon('alert', 14)} Te falta${missing.length > 1 ? 'n' : ''} ${missing.length} pregunta${missing.length > 1 ? 's' : ''} por responder: ${missing.join(', ')}.`;
          toast(`Responde todas las preguntas antes de corregir (faltan: ${missing.join(', ')})`, 'warn');
          const first = quizRoot.querySelector('.quiz__q.is-missing');
          if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        submitted = true;
        const wasDone = !!(store.state.lessons[l.id] && store.state.lessons[l.id].done);
        const prevBadges = store.earnedBadges();
        const res = grade();
        result = res;
        store.recordQuiz(l.id, res.score, res.total);
        updateStatus();
        paintCorrection();
        const newBadges = [...store.earnedBadges()].filter(b => !prevBadges.has(b));
        if (res.passed && !wasDone) {
          const b = BADGES.find(x => x.id === 'lesson-' + l.id);
          toast(`¡Lección superada! Insignia conseguida: ${b ? b.name : l.badge}`, 'ok');
        } else if (res.passed) {
          toast(`Reto superado con ${res.pct} %. Mejor resultado guardado.`, 'ok');
        } else {
          toast(`Has sacado ${res.pct} %. Necesitas ${QUIZ_PASS_PCT} %: repasa y reinténtalo.`, 'warn');
        }
        newBadges.filter(b => b !== 'lesson-' + l.id).forEach(bid => {
          const b = BADGES.find(x => x.id === bid);
          if (b) setTimeout(() => toast(`Nueva insignia: ${b.name}`, 'ok'), 900);
        });
      });

      quizRoot.addEventListener('click', e => {
        const retry = e.target.closest('[data-quiz-retry]');
        if (retry) {
          renderQuiz();
          retoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      // enlaces internos "Ir al reto"
      const goto = root.querySelector('[data-goto="reto"]');
      const onGoto = e => {
        e.preventDefault();
        retoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      if (goto) goto.addEventListener('click', onGoto);

      updateStatus();
      renderQuiz();

      cleanups.push(() => { if (goto) goto.removeEventListener('click', onGoto); });
      cleanups.push(() => disposeMini());

      return () => cleanups.forEach(fn => { try { fn(); } catch {} });
    },
  };
}
