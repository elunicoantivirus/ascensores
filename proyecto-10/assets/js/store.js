// Progreso del usuario en localStorage: módulos completados, paso de la guía y respuestas del reto.
import { MODULES, QUIZ } from './data.js';

const KEY = 'neuma-lab-progress-v1';

function defaults() {
  return {
    done: Object.fromEntries(MODULES.map(m => [m.id, false])),
    steps: Object.fromEntries(MODULES.map(m => [m.id, 0])),
    quiz: { index: 0, answers: Array(QUIZ.length).fill(null) }
  };
}

function normalize(raw) {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  MODULES.forEach(m => {
    d.done[m.id] = !!(raw.done && raw.done[m.id]);
    const s = raw.steps && raw.steps[m.id];
    d.steps[m.id] = Number.isFinite(s) ? Math.max(0, Math.min(m.steps.length - 1, Math.floor(s))) : 0;
  });
  if (raw.quiz && Array.isArray(raw.quiz.answers)) {
    d.quiz.answers = Array.from({ length: QUIZ.length }, (_, i) => {
      const a = raw.quiz.answers[i];
      return Number.isInteger(a) && a >= 0 && a < QUIZ[i].options.length ? a : null;
    });
    d.quiz.index = Number.isFinite(raw.quiz.index) ? Math.max(0, Math.min(QUIZ.length, Math.floor(raw.quiz.index))) : 0;
    const firstOpen = d.quiz.answers.findIndex(a => a === null);
    if (firstOpen >= 0 && d.quiz.index >= QUIZ.length) d.quiz.index = firstOpen;
  }
  return d;
}

function readStorage() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); }
  catch (e) { return defaults(); }
}
function writeStorage() {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { /* modo privado o almacenamiento lleno */ }
}

export const progress = readStorage();
const subscribers = new Set();

export function subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); }
export function saveProgress() { writeStorage(); }
export function commit() {
  writeStorage();
  subscribers.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
}
export function resetAll() {
  const d = defaults();
  progress.done = d.done; progress.steps = d.steps; progress.quiz = d.quiz;
  commit();
}
export function resetQuiz() {
  progress.quiz = { index: 0, answers: Array(QUIZ.length).fill(null) };
  commit();
}
export function markDone(mode) {
  if (progress.done[mode]) return false;
  progress.done[mode] = true;
  commit();
  return true;
}
export function doneCount() {
  return MODULES.reduce((n, m) => n + (progress.done[m.id] ? 1 : 0), 0);
}
