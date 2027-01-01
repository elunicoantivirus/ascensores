// ---------------------------------------------------------------------------
// data.js — punto de entrada único a los datos del aula.
// ---------------------------------------------------------------------------
import { BRANDS, DOC_TYPES, DOCS } from './data/docs.js';
import { MACHINES, MACHINE_BY_ID } from './data/machines.js';
import { MODELS_META, PART_INFO, getPartInfo, getHotspot, HOTSPOT_BASE, HOTSPOT_OVERRIDES } from './data/models.js';
import { LESSONS_A } from './data/lessons-a.js';
import { LESSONS_B } from './data/lessons-b.js';

export { BRANDS, DOC_TYPES, DOCS, MACHINES, MACHINE_BY_ID, MODELS_META, PART_INFO, getPartInfo, getHotspot, HOTSPOT_BASE, HOTSPOT_OVERRIDES };
export const LESSONS = [...LESSONS_A, ...LESSONS_B];

export const MODEL_ORDER = ['s38', 's48', 's58', 'lince', 'fay30', 'm50p', 'm50n', 'penta', 'penta830'];
export const DOC_BY_ID = Object.fromEntries(DOCS.map(d => [d.id, d]));
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const MACHINE_MODEL = Object.fromEntries(MACHINES.map(m => [m.id, m.model]));

export function getDoc(id) { return DOC_BY_ID[id] || null; }
export function getMachine(id) { return MACHINE_BY_ID[id] || null; }
export function getLesson(id) { return LESSON_BY_ID[id] || null; }
export function getModelMeta(id) { return MODELS_META[id] || null; }
export function docTitle(id) { const d = DOC_BY_ID[id]; return d ? d.short : id; }
export function machineName(id) { const m = MACHINE_BY_ID[id]; return m ? m.name : id; }

// Insignias: una por lección + 3 especiales
export const BADGES = [
  ...LESSONS.map(l => ({ id: 'lesson-' + l.id, lesson: l.id, name: l.badge, icon: l.icon, desc: 'Completa la lección ' + l.num + ': ' + l.title })),
  { id: 'explorador', name: 'Explorador', icon: 'compass', desc: 'Visita la ficha de 3 máquinas distintas en el visor 3D.' },
  { id: 'bibliofilo', name: 'Bibliofilo', icon: 'book', desc: 'Abre 5 de los documentos originales en PDF.' },
  { id: 'perfeccionista', name: 'Perfeccionista', icon: 'star', desc: 'Consigue un 100 % en cualquier quiz.' },
];

export const QUIZ_PASS_PCT = 70;   // % mínimo para superar un quiz
export const STORE_KEY = 'reductor3d.v1';
