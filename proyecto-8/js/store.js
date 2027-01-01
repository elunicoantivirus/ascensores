// ---------------------------------------------------------------------------
// store.js — progreso del alumno en localStorage (con reserva en memoria).
// ---------------------------------------------------------------------------
import { STORE_KEY, LESSONS, BADGES, QUIZ_PASS_PCT } from './data.js';

function blank() {
  return { lessons: {}, visited: [], docs: [], startedAt: Date.now() };
}

let memory = blank();
let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return blank();
    const s = JSON.parse(raw);
    return { ...blank(), ...s };
  } catch { return { ...memory }; }
}

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { memory = state; }
  listeners.forEach(fn => { try { fn(state); } catch {} });
}

export const store = {
  get state() { return state; },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  recordQuiz(lessonId, score, total) {
    const pct = Math.round((score / total) * 100);
    const prev = state.lessons[lessonId] || {};
    const prevPct = prev.quiz ? prev.quiz.pct : -1;
    const passed = pct >= QUIZ_PASS_PCT || !!(prev.quiz && prev.quiz.passed);
    state.lessons[lessonId] = {
      ...prev,
      started: prev.started || Date.now(),
      done: passed,
      doneAt: passed ? (prev.doneAt || Date.now()) : null,
      attempts: (prev.attempts || 0) + 1,
      quiz: {
        score: pct > prevPct ? score : prev.quiz.score,
        total,
        pct: Math.max(pct, prevPct),
        bestPct: Math.max(pct, prevPct),
        passed,
        lastPct: pct,
      },
    };
    persist();
    return { pct, passed };
  },

  touchLesson(lessonId) {
    const prev = state.lessons[lessonId] || {};
    if (!prev.started) {
      state.lessons[lessonId] = { ...prev, started: Date.now(), done: false };
      persist();
    }
  },

  visitMachine(modelId) {
    if (!state.visited.includes(modelId)) {
      state.visited.push(modelId);
      persist();
    }
  },

  visitDoc(docId) {
    if (!state.docs.includes(docId)) {
      state.docs.push(docId);
      persist();
    }
  },

  earnedBadges() {
    const out = new Set();
    for (const l of LESSONS) {
      const s = state.lessons[l.id];
      if (s && s.done) out.add('lesson-' + l.id);
    }
    if (state.visited.length >= 3) out.add('explorador');
    if (state.docs.length >= 5) out.add('bibliofilo');
    if (Object.values(state.lessons).some(l => l.quiz && l.quiz.bestPct === 100)) out.add('perfeccionista');
    return out;
  },

  overall() {
    const done = LESSONS.filter(l => state.lessons[l.id] && state.lessons[l.id].done).length;
    return { done, total: LESSONS.length, pct: Math.round((done / LESSONS.length) * 100) };
  },

  quizOf(lessonId) {
    return (state.lessons[lessonId] && state.lessons[lessonId].quiz) || null;
  },

  reset() {
    state = blank();
    persist();
  },
};

export { BADGES };
