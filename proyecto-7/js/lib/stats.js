// Conteos compartidos por Inicio, Biblioteca y Fuentes. Todo sale de los datos
// reales para que las cifras publicadas coincidan entre módulos.
import {
  TYCLIFT, GENERAL_CABLES, CABLES_ALTAS, CABLES_ASCENSOR2, ASCENSOR_CABLES, COMPENSATION_ROPE,
  CABLES_GENERAL2, CABLES_CORDON2, EXTRA_CABLES, CABLES_INOX, ALL_CABLES2,
  CLIPS_B, CLIPS_A, CLIPS_DIM, CLIPS_MAINT, TENSORES, SPRING, RIGID, TERMINALS,
  ACCESORIOS, SENSORS, SENSORS_FULL, CONTROLLERS, OPTIONS_MATRIX, SENSORS_SUMMARY,
  CYE_EQUIPOS, NTP_THEORY, EN_12385_NOTES, NTP_RULES, VK3_MANUAL, QUIZ, DOCS,
} from '../data.js';
import { WW_TABLES, WW_EXTRA, WW_SECTIONS } from '../data_ww.js';

const rowsOf = (arr) => arr.reduce((n, f) => n + (f.rows?.length || 0), 0);
const dimCount = Object.values(CLIPS_DIM).filter((v) => v && Array.isArray(v.rows)).length;

// Bloques de consulta que la Biblioteca técnica pinta como tarjetas.
export const LIB_COUNTS = {
  ascensor: TYCLIFT.length + CABLES_ASCENSOR2.length + ASCENSOR_CABLES.length + 1,
  altas: CABLES_ALTAS.length,
  general: GENERAL_CABLES.length + CABLES_GENERAL2.length,
  especiales: CABLES_INOX.length + EXTRA_CABLES.length + CABLES_CORDON2.length,
  perrillos: 2 + dimCount + 1,
  tensores: 3,
  terminales: 1,
  sensores: 1 + SENSORS_FULL.length + CONTROLLERS.length + 2,
  equipos: Object.values(CYE_EQUIPOS).length + NTP_THEORY.length + EN_12385_NOTES.blocks.length,
  vk3: 5,
  accesorios: 1 + WW_TABLES.length,
  normas: 1,
};

export const LIB_BLOCKS = Object.values(LIB_COUNTS).reduce((a, b) => a + b, 0);

// Filas de tabla reunidas en la biblioteca (solo filas de datos, no bloques de texto).
export const LIB_ROWS = (() => {
  let n = 0;
  n += rowsOf(TYCLIFT) + rowsOf(CABLES_ASCENSOR2) + rowsOf(ASCENSOR_CABLES) + COMPENSATION_ROPE.rows.length;
  n += rowsOf(CABLES_ALTAS);
  n += rowsOf(GENERAL_CABLES) + rowsOf(CABLES_GENERAL2);
  n += rowsOf(CABLES_INOX) + rowsOf(EXTRA_CABLES) + rowsOf(CABLES_CORDON2);
  n += CLIPS_B.rows.length + CLIPS_A.rows.length + CLIPS_MAINT.montaje.length + CLIPS_MAINT.reapriete.length;
  Object.values(CLIPS_DIM).forEach((v) => { if (v && Array.isArray(v.rows)) n += v.rows.length; });
  n += 3 + SPRING.rows.length + RIGID.rows.length;
  n += TERMINALS.groups.reduce((m, g) => m + g.items.length, 0);
  n += SENSORS.rows.length;
  SENSORS_FULL.forEach((s) => { n += s.specs.length + (s.sizes?.rows.length || 0) + (s.table?.rows.length || 0); });
  CONTROLLERS.forEach((c) => { n += c.specs.length + (c.sizes?.rows.length || 0); });
  n += OPTIONS_MATRIX.rows.length + SENSORS_SUMMARY.length;
  Object.values(CYE_EQUIPOS).forEach((e) => { n += e.specs.length; });
  n += VK3_MANUAL.alarms.rows.length + VK3_MANUAL.aux.conf.rows.length + VK3_MANUAL.power.rows.length
     + VK3_MANUAL.errors.rows.length + VK3_MANUAL.dims.rows.length;
  n += ACCESORIOS.rows.length + WW_TABLES.reduce((m, t) => m + t.rows.length, 0);
  n += NTP_RULES.length;
  return n;
})();

export const STATS = {
  docs: DOCS.length,
  modules: 13,
  quiz: QUIZ.length,
  wwPieces: WW_EXTRA.length + 10,
  wwSections: WW_SECTIONS.length,
  wwTables: WW_TABLES.length,
  cableFamilies2: ALL_CABLES2.length,
  sensors: SENSORS_FULL.length,
  controllers: CONTROLLERS.length,
  blocks: LIB_BLOCKS,
  rows: LIB_ROWS,
  blocksByGroup: LIB_COUNTS,
};
