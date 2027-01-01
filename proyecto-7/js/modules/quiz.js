// Módulo 11 · Reto: 15 preguntas de todo el sitio, puntuación y progreso local.
import { viewHead, esc, icon, store } from '../ui.js';
import { QUIZ } from '../data.js';

const TOTAL = QUIZ.length;
const PASS = 12;
const LIB_COUNT = QUIZ.filter((q) => q.m === 'Biblioteca').length;
const MOD_COUNT = TOTAL - LIB_COUNT;

export function mount(root, ctx) {
  root.innerHTML = `
    ${viewHead({
      num: '11',
      kicker: 'Reto',
      tone: 'teal',
      title: `Comprobación final: <em>${TOTAL} preguntas</em>`,
      lead: `${MOD_COUNT} preguntas de los módulos 01–06 y ${LIB_COUNT === 1 ? 'una' : LIB_COUNT} de la biblioteca. Una cada vez, con explicación y referencia. Para superarlo hay que acertar al menos ${PASS}; tu mejor puntuación y el estado del reto se guardan en este navegador.`,
      source: `${TOTAL} preguntas · ${new Set(QUIZ.map((q) => q.m)).size} módulos · ${PASS} para superar`,
    })}

    <section class="panel quiz-panel">
      <div class="panel-head">
        <div class="panel-title"><i></i>Reto</div>
        <span class="pill" id="quiz-status-pill">Sin empezar</span>
      </div>
      <div class="panel-body" id="quiz-panel-body"></div>
    </section>

    <div class="two-col" style="margin-top:20px">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Cómo funciona</div></div>
        <div class="panel-body">
          <ol class="quiz-rules">
            <li>${TOTAL} preguntas, una a la vez. Se puede responder con el ratón o con las teclas <b>A / B / C / D</b> (o <b>1 / 2 / 3 / 4</b>); <b>Enter</b> sigue.</li>
            <li>Cada respuesta muestra la explicación y la referencia del documento de donde sale.</li>
            <li>Acertar ${PASS} de ${TOTAL} marca el reto como <b>superado</b> y se nota en la barra lateral.</li>
            <li>La mejor puntuación se guarda en <span class="mono">localStorage</span> (clave <span class="mono">cables3d:quizBest</span>) de este navegador.</li>
          </ol>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div class="panel-title"><i></i>Mapa de preguntas</div><span class="pill pill--teal">Por módulo</span></div>
        <div class="panel-body">
          <div class="stats quiz-map" id="quiz-map"></div>
          <p class="note" style="margin-top:12px">Las referencias están en el propio enunciado de cada pregunta y en la sección <a href="#/fuentes">Fuentes</a>.</p>
        </div>
      </section>
    </div>`;

  const body = root.querySelector('#quiz-panel-body');
  const statusPill = root.querySelector('#quiz-status-pill');

  // mapa por módulo
  {
    const host = root.querySelector('#quiz-map');
    const byModule = {};
    QUIZ.forEach((q) => {
      byModule[q.m] = (byModule[q.m] || { n: 0 });
      byModule[q.m].n++;
    });
    host.innerHTML = Object.entries(byModule)
      .map(([name, v]) => `<div class="stat"><div class="stat-k">${esc(name)}</div><div class="stat-v">${v.n}<small>${v.n === 1 ? 'pregunta' : 'preguntas'}</small></div></div>`)
      .join('');
  }

  let best = store.get('quizBest', null);
  let idx = 0;
  let score = 0;
  let answers = new Array(TOTAL).fill(null);
  let answered = false;
  let phase = 'start'; // start | quiz | result
  let keyHandler = null;

  /* ------------------------------------------------------------------ */
  /*  Pantalla de arranque                                                */
  /* ------------------------------------------------------------------ */

  function renderStart() {
    phase = 'start';
    statusPill.textContent = 'Sin empezar';
    statusPill.className = 'pill';
    body.innerHTML = `
      <div class="quiz-start">
        <div class="quiz-start-copy">
          <h2>¿Listo para comprobar lo que sabes?</h2>
          <p>Las ${TOTAL} preguntas cubren todo el sitio: notación de cables, torsión y arrollamiento, perrillos, tensores, pesacargas VK-3, parada TEMP2000 y las reglas de la NTP 155.</p>
          ${
            best
              ? `<p class="quiz-best">Mejor puntuación en este navegador: <b class="mono">${best.score} / ${best.total}</b>${best.passed ? ' · reto superado' : ''}</p>`
              : ''
          }
        </div>
        <button class="btn btn--primary" id="quiz-begin">${icon('play')} Empezar el reto</button>
      </div>`;
    root.querySelector('#quiz-begin').addEventListener('click', begin);
  }

  function begin() {
    idx = 0;
    score = 0;
    answers = new Array(TOTAL).fill(null);
    phase = 'quiz';
    renderQuestion();
  }

  /* ------------------------------------------------------------------ */
  /*  Pregunta                                                            */
  /* ------------------------------------------------------------------ */

  function renderQuestion() {
    answered = false;
    const q = QUIZ[idx];
    const letter = (i) => String.fromCharCode(65 + i);
    body.innerHTML = `
      <div class="quiz-meta">
        <span class="pill pill--teal">${esc(q.m)}</span>
        <span class="mono" id="quiz-progress-text">Pregunta ${idx + 1} de ${TOTAL}</span>
        <span class="dim">Llevas ${score} de ${idx} aciertos</span>
      </div>
      <div class="progress-bar"><i style="width:${((idx + 1) / TOTAL) * 100}%"></i></div>
      <h3 class="quiz-q">${esc(q.q)}</h3>
      <div class="quiz-opts" id="quiz-opts" role="group" aria-label="Opciones de respuesta">
        ${q.options
          .map((o, i) => `<button type="button" class="quiz-opt" data-i="${i}"><span class="k">${letter(i)}</span><span>${esc(o)}</span></button>`)
          .join('')}
      </div>
      <div class="quiz-feedback" id="quiz-feedback" hidden></div>
      <div class="btn-row" id="quiz-next-host"></div>`;

    statusPill.textContent = `En curso · ${idx + 1}/${TOTAL}`;
    statusPill.className = 'pill pill--amber';

    body.querySelectorAll('.quiz-opt').forEach((b) => {
      b.addEventListener('click', () => choose(Number(b.dataset.i)));
    });
    bindKeys();
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    const q = QUIZ[idx];
    answers[idx] = i;
    const ok = i === q.answer;
    if (ok) score++;

    const opts = body.querySelectorAll('.quiz-opt');
    opts.forEach((b) => {
      b.disabled = true;
      const bi = Number(b.dataset.i);
      if (bi === q.answer) b.classList.add('is-right');
      else if (bi === i) b.classList.add('is-wrong');
    });

    const fb = root.querySelector('#quiz-feedback');
    fb.hidden = false;
    fb.className = `quiz-feedback ${ok ? 'callout callout--green' : 'callout callout--red'}`;
    fb.innerHTML = `
      <strong>${ok ? 'Correcta.' : 'No era esa.'}</strong> ${esc(q.why)}
      <div class="quiz-meta" style="margin-top:8px"><span class="dim mono">${esc(q.ref)}</span></div>`;

    const host = root.querySelector('#quiz-next-host');
    host.innerHTML = `<button class="btn btn--primary" id="quiz-next">${
      idx + 1 === TOTAL ? 'Ver resultado' : 'Siguiente pregunta'
    } ${icon('arrow')}</button>`;
    host.querySelector('#quiz-next').focus();
    host.querySelector('#quiz-next').addEventListener('click', advance);
  }

  function advance() {
    if (!answered) return;
    idx++;
    if (idx >= TOTAL) renderResult();
    else renderQuestion();
  }

  function bindKeys() {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    const keyMap = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
    keyHandler = (e) => {
      if (phase !== 'quiz') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k in keyMap) {
        const target = keyMap[k];
        const opt = body.querySelectorAll('.quiz-opt')[target];
        if (opt && !opt.disabled) {
          e.preventDefault();
          opt.click();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (answered) {
          e.preventDefault();
          advance();
        }
      }
    };
    document.addEventListener('keydown', keyHandler);
  }

  /* ------------------------------------------------------------------ */
  /*  Resultado                                                           */
  /* ------------------------------------------------------------------ */

  function renderResult() {
    phase = 'result';
    const ok = answers.filter((a, i) => a === QUIZ[i].answer).length;
    const pct = Math.round((ok / TOTAL) * 100);
    const passed = ok >= PASS;

    // mejor puntuación
    const prev = store.get('quizBest', null);
    if (!prev || ok > prev.score) {
      best = { score: ok, total: TOTAL, passed, date: new Date().toISOString() };
      store.set('quizBest', best);
    }

    // reto superado
    if (passed) {
      const done = new Set(store.get('done', []));
      const fresh = !done.has('reto');
      if (fresh) {
        done.add('reto');
        store.set('done', [...done]);
        document.querySelectorAll('.nav-item').forEach((a) => a.classList.toggle('done', a.dataset.route === 'reto'));
        const txt = document.getElementById('progress-text');
        if (txt) {
          const m = txt.textContent.match(/^(\d+ de \d+ módulos visitados · )/);
          txt.textContent = m
            ? `${m[1]}${done.size} ${done.size === 1 ? 'reto superado' : 'retos superados'}`
            : txt.textContent;
        }
        ctx?.toast(`Reto superado: ${ok} de ${TOTAL}.`, 'green');
      }
    }

    statusPill.textContent = passed ? 'Superado' : 'Revisado';
    statusPill.className = passed ? 'pill pill--green' : 'pill';

    const byModule = {};
    QUIZ.forEach((q, i) => {
      const v = (byModule[q.m] ||= { total: 0, ok: 0 });
      v.total++;
      if (answers[i] === q.answer) v.ok++;
    });

    const tone = passed ? 'green' : ok >= 8 ? 'amber' : 'red';
    const headline = passed
      ? 'Reto superado'
      : ok >= 8
        ? 'Casi lo tienes'
        : 'Todavía no';
    const sub = passed
      ? `Has acertado ${ok} de ${TOTAL} (${pct} %) y el reto queda marcado como superado en la barra lateral.`
      : `Has acertado ${ok} de ${TOTAL} (${pct} %). Faltan ${PASS - ok} aciertos para superar el reto; vuelve a los módulos y repite hasta que los tengas.`;

    body.innerHTML = `
      <div class="quiz-result" data-tone="${tone}">
        <div class="quiz-result-head">
          <div>
            <h2>${headline}</h2>
            <p>${sub}</p>
          </div>
          <div class="quiz-score">
            <b class="mono">${ok}<small>/${TOTAL}</small></b>
            <span class="pill ${tone === 'green' ? 'pill--green' : tone === 'amber' ? 'pill--amber' : 'pill--red'}">${pct} %</span>
          </div>
        </div>

        <div class="stats quiz-result-stats" style="margin-top:16px">
          ${Object.entries(byModule)
            .map(
              ([name, v]) => `
              <div class="stat ${v.ok === v.total ? 'stat--green' : v.ok > 0 ? 'stat--amber' : 'stat--red'}">
                <div class="stat-k">${esc(name)}</div>
                <div class="stat-v">${v.ok}<small>/${v.total}</small></div>
              </div>`
            )
            .join('')}
        </div>

        <div class="btn-row" style="margin-top:18px">
          <button class="btn btn--primary" id="quiz-again">${icon('reset')} Repetir el reto</button>
          <button class="btn btn--ghost" id="quiz-review-btn" aria-expanded="false" aria-controls="quiz-review-list">${icon('eye')} Ver mis respuestas</button>
          <a class="btn btn--ghost" href="#/inicio">Volver al inicio</a>
        </div>

        <div class="review-list" id="quiz-review-list" hidden></div>
      </div>`;

    root.querySelector('#quiz-again').addEventListener('click', begin);
    const reviewBtn = root.querySelector('#quiz-review-btn');
    reviewBtn.addEventListener('click', () => {
      const host = root.querySelector('#quiz-review-list');
      host.hidden = !host.hidden;
      reviewBtn.setAttribute('aria-expanded', String(!host.hidden));
      reviewBtn.lastChild.textContent = host.hidden ? ' Ver mis respuestas' : ' Ocultar mis respuestas';
      if (host.hidden) return;
      if (host.childElementCount === 0) {
        host.innerHTML = QUIZ.map((q, i) => {
          const chosen = answers[i];
          const isOk = chosen === q.answer;
          return `<article class="review-item ${isOk ? 'is-ok' : 'is-bad'}">
            <span class="review-num mono">${String(i + 1).padStart(2, '0')}</span>
            <div class="review-body">
              <h4>${esc(q.q)}</h4>
              <p>Tu respuesta: <b>${esc(q.options[chosen])}</b>${
                isOk ? '' : ` · La correcta era: <b>${esc(q.options[q.answer])}</b>`
              }</p>
              <p class="dim">${esc(q.why)} <span class="mono">${esc(q.ref)}</span></p>
            </div>
            <span class="review-state">${isOk ? '✓' : '✗'}</span>
          </article>`;
        }).join('');
      }
    });
  }

  renderStart();

  return () => {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  };
}
