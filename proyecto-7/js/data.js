// Datos técnicos extraídos de los PDF de la carpeta CABLES.
// Cada bloque cita el documento y la página de la que procede.

import {
  EXTRA_CABLES, ASCENSOR_CABLES, COMPENSATION_ROPE, EXTRA_CABLE_CORRECTIONS,
} from './data_cables.js';
import {
  CABLES_ALTAS, CABLES_ASCENSOR2, CABLES_GENERAL2, CABLES_CORDON2, CABLES_INOX, ALL_CABLES2,
} from './data_cables2.js';
import { CLIPS_B_PULG, CLIPS_DIM, CLIPS_MAINT } from './data_perrillos.js';
import { VK3_MANUAL } from './data_vk3.js';
import { SENSORS_FULL, CONTROLLERS, OPTIONS_MATRIX, SENSORS_SUMMARY } from './data_micelect.js';
import { WW_EXTRA, WW_SECTIONS } from './data_ww.js';
import { CYE_EQUIPOS, NTP_THEORY, EN_12385_NOTES } from './data_equipos.js';

export {
  EXTRA_CABLES, ASCENSOR_CABLES, COMPENSATION_ROPE, EXTRA_CABLE_CORRECTIONS,
  CABLES_ALTAS, CABLES_ASCENSOR2, CABLES_GENERAL2, CABLES_CORDON2, CABLES_INOX, ALL_CABLES2,
  CLIPS_B_PULG, CLIPS_DIM, CLIPS_MAINT, VK3_MANUAL, SENSORS_FULL, CONTROLLERS,
  OPTIONS_MATRIX, WW_EXTRA, WW_SECTIONS, CYE_EQUIPOS, NTP_THEORY, EN_12385_NOTES,
  SENSORS_SUMMARY,
};

export const SITE = {
  name: 'Cables 3D',
  short: 'CABLES 3D',
  tagline: 'Los cables de acero y el ascensor, explicados en tres dimensiones.',
  repoName: 'cables-3d',
};

/* ------------------------------------------------------------------ */
/*  Cables de ascensor · TYCLIFT (CYE · catálogo ascensorista 2021)    */
/* ------------------------------------------------------------------ */

export const TYCLIFT = [
  {
    id: '6fc',
    name: 'TYCLIFT 6FC',
    sub: '6×19S–FC · alma textil (FC) · 1370/1770 N/mm² · uso: suspensión',
    source: '3 catalogo cye scensorista 2021 · p. 4 · UNE-EN 12385-5',
    cols: ['Referencia CYE', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. (kN)', 'Peso (kg/100 m)'],
    rows: [
      ['Y1TYL6GSNy08', 8, 24.6, 33.0, 23.0],
      ['Y1TYL6GSNy09', 9, 31.1, 40.1, 29.1],
      ['Y1TYL6GSNy10', 10, 38.4, 52.0, 35.9],
      ['Y1TYL6GSNy11', 11, 46.5, 59.9, 43.4],
      ['Y1TYL6GSNy12', 12, 55.3, 71.3, 51.7],
      ['Y1TYL6GSNy13', 13, 64.9, 83.7, 60.7],
      ['Y1TYL6GSNy14', 14, 75.3, 97.0, 70.4],
      ['Y1TYL6GSNy15', 15, 86.4, 111, 80.8],
      ['Y1TYL6GSNy16', 16, 98.3, 127, 91.9],
      ['Y1TYL6GSNy18', 18, 124, 160, 116],
      ['Y1TYL6GSNy20', 20, 154, 198, 144],
    ],
  },
  {
    id: '8fc',
    name: 'TYCLIFT 8FC',
    sub: '8×19S–FC · alma textil (FC) · 1570 y 1370/1770 N/mm² · uso: suspensión',
    source: '3 catalogo cye scensorista 2021 · p. 4 · UNE-EN 12385-5',
    cols: ['Referencia 1570 N/mm²', 'Referencia 1370/1770', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. 1570 (kN)', 'Rotura mín. 1370/1770 (kN)', 'Peso (kg/100 m)'],
    rows: [
      ['Y1TYL8SNRy08', 'Y1TYL8FCNy08', 8, 22.3, 29.4, 30.0, 21.8],
      ['Y1TYL8SNRy09', 'Y1TYL8FCNy09', 9, 28.3, 37.3, 38.0, 27.5],
      ['Y1TYL8SNRy10', 'Y1TYL8FCNy10', 10, 34.9, 46.0, 48.0, 34.0],
      ['Y1TYL8SNRy11', 'Y1TYL8FCNy11', 11, 42.2, 55.7, 57.0, 41.1],
      ['Y1TYL8SNRy12', 'Y1TYL8FCNy12', 12, 50.3, 66.2, 67.0, 49.0],
      ['Y1TYL8SNRy13', 'Y1TYL8FCNy13', 13, 59.0, 77.7, 76.0, 57.5],
      ['Y1TYL8SNRy14', 'Y1TYL8FCNy14', 14, 68.4, 90.2, 86.1, 66.6],
      ['Y1TYL8SNRy15', 'Y1TYL8FCNy15', 15, 78.5, 104, 98.9, 76.5],
      ['Y1TYL8SNRy16', 'Y1TYL8FCNy16', 16, 89.3, 118, 117, 87.0],
      ['Y1TYL8SNRy18', 'Y1TYL8FCNy18', 18, 113, 149, 142, 110],
      ['Y1TYL8SNRy20', 'Y1TYL8FCNy20', 20, 140, 184, 176, 136],
    ],
  },
  {
    id: '8mc',
    name: 'TYCLIFT 8MC',
    sub: '8×19S–IWRC · alma 5×7–FC · 1370/1770 N/mm² · cordones compactados',
    source: '3 catalogo cye scensorista 2021 · p. 4 · UNE-EN 12385-5',
    cols: ['Referencia CYE', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. (kN)', 'Peso (kg/100 m)'],
    rows: [
      ['Y1TYL8MCNy08', 8, 29.2, 37, 26],
      ['Y1TYL8MCNy09', 9, 37, 48, 33],
      ['Y1TYL8MCNy10', 10, 45.7, 58, 40.7],
      ['Y1TYL8MCNy11', 11, 55.3, 69.9, 49.2],
      ['Y1TYL8MCNy12', 12, 65.8, 80.5, 58.6],
      ['Y1TYL8MCNy13', 13, 77.2, 94.5, 68.8],
      ['Y1TYL8MCNy16', 16, 117, 147, 104],
    ],
  },
  {
    id: '8gl',
    name: 'TYCLIFT 8GL (gearless)',
    sub: '8×19W–IWRC · alma IWRC · lubricación A2 · 1770 N/mm² · Ø 6,5 mm para máquinas gearless',
    source: '3 catalogo cye scensorista 2021 · p. 5 · UNE-EN 12385-5 · TÜV AUSTRIA 17-IS-1374-TAT-18-EN81-387',
    cols: ['Referencia CYE', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. (kN)', 'Peso (kg/100 m)'],
    rows: [['Y108190WND96', 6.5, 19.3, 31.68, 17.2]],
    note: 'Polea de tracción: DT ≥ 210 mm y DT/dn ≥ 32,3. Poleas de desvío: DU ≥ 210 mm y DU/dn ≥ 32,3. Garganta en V: γ > 35° a 60°; garganta semicircular desfondada: β > 75° a 105°. Aprobado para máquinas de tracción por adherencia y ascensores hidráulicos de acción indirecta.',
  },
  {
    id: '6g',
    name: 'TYCLIFT 6G',
    sub: '6×19S–FC · alma FC · 1370/1770 N/mm² · uso: limitador / regulador',
    source: '3 catalogo cye scensorista 2021 · p. 5 · UNE-EN 12385-5',
    cols: ['Referencia CYE', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. (kN)', 'Peso (kg/100 m)'],
    rows: [
      ['Y1TYL6GSGD06', 6, 13.8, 21.4, 12.9],
      ['Y1TYL6GSGD96', 6.5, 16.2, 20.9, 15.2],
      ['Y1TYL6GSGD08', 8, 24.6, 33.0, 23.0],
      ['Y1TYL6GSGD10', 10, 38.4, 52.0, 35.9],
    ],
  },
  {
    id: '6mc',
    name: 'TYCLIFT 6MC',
    sub: '6×19S–IWRC · alma 6×7–WSC · 1370/1770 N/mm² · uso: limitador',
    source: '3 catalogo cye scensorista 2021 · p. 5 · UNE-EN 12385-5',
    cols: ['Referencia CYE', 'Ø (mm)', 'Sección metálica (mm²)', 'Rotura mín. (kN)', 'Peso (kg/100 m)'],
    rows: [['Y1TYL60SGD06', 6, 16.2, 22.7, 14.4]],
  },
];

/* ------------------------------------------------------------------ */
/*  Cables generales · 1 SOLO CABLES.pdf                               */
/* ------------------------------------------------------------------ */

export const GENERAL_CABLES = [
  {
    id: '6x19',
    name: '6×19 + 1 · Galvanizado',
    sub: '180 kg/mm² · usos generales de elevación · códigos 1006191NGD',
    source: '1 SOLO CABLES · p. 7',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: EXTRA_CABLE_CORRECTIONS.six19,
    note: 'Tabla «6 x 19 + 1 Galvanizado (180 kg/mm2)» de la página 7 del PDF (impresa 11), códigos 1006191NGD03A–1006191NGD24A. La web anterior intercambiaba estos datos con los del 6×37; ya están separados.',
  },
  {
    id: '6x37',
    name: '6×37 + 1 · Galvanizado',
    sub: '180 kg/mm² · más flexible que el 6×19 · códigos 1006371NGD',
    source: '1 SOLO CABLES · p. 7',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: EXTRA_CABLE_CORRECTIONS.six37,
    note: 'Tabla «6 x 37 + 1 Galvanizado (180 kg/mm2)» de la página 7 del PDF (impresa 11), códigos 1006371NGD06A–1006371NGD60A.',
  },
  {
    id: '6x7',
    name: '6×7 + 1 · Galvanizado',
    sub: '180 kg/mm² · cables muy rígidos para diámetros pequeños',
    source: '1 SOLO CABLES · p. 7',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [[2, 0.0143, 239], [3, 0.0322, 538], [4, 0.0572, 957], [5, 0.0894, 1500], [6, 0.129, 2150], [7, 0.175, 2930]],
  },
  {
    id: '6x36',
    name: '6×36 WS + 1 · Negro',
    sub: '180 kg/mm² · Warrington-Seale, T.D. / T.I.',
    source: '1 SOLO CABLES · p. 8',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [
      [20, 1.52, 23800], [22, 1.84, 28700], [24, 2.19, 34200], [26, 2.57, 40100], [28, 2.98, 46600],
      [30, 3.435, 53437], [32, 3.89, 60800], [34, 4.41, 68682], [36, 4.93, 77000], [38, 5.5, 85737],
      [40, 6.08, 95000],
    ],
  },
  {
    id: '6x36iwrc',
    name: '6×36 (7×7+0) WS · Negro',
    sub: '180 kg/mm² · con alma de cordón 7×7 (WS)',
    source: '1 SOLO CABLES · p. 8',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: EXTRA_CABLE_CORRECTIONS.six36iwrc,
    note: 'Tabla «6 x 36 + (7 x 7 + 0) WS Negro (180 kg/mm2)», códigos 100636MNN, página 8 del PDF (impresa 12): 19 filas de Ø14 a Ø60, sin Ø19. La fila [19, 1.5, 22100] que aparecía antes no existe en el catálogo y se ha retirado.',
  },
  {
    id: '6x36k',
    name: '6×36 (7×7) COMPACTO · Negro',
    sub: '180 kg/mm² · cordones compactados',
    source: '1 SOLO CABLES · p. 8',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [
      [14, 0.89, 15489], [16, 1.16, 19006], [18, 1.47, 24055], [20, 1.82, 29695], [22, 2.2, 36009],
      [24, 2.62, 42766], [26, 3.07, 50188], [28, 3.56, 57378], [30, 4.09, 66822], [32, 4.65, 76025],
      [34, 5.25, 85828], [36, 5.89, 93895],
    ],
  },
  {
    id: '6x25',
    name: '6×25 (7×7+0) · Negro',
    sub: '180 kg/mm²',
    source: '1 SOLO CABLES · p. 8',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [
      [8, 0.267, 4200], [9, 0.339, 5310], [10, 0.418, 6570], [11, 0.506, 7950], [12, 0.602, 9450],
      [13, 0.707, 11100], [14, 0.82, 12900], [15, 0.941, 14800], [16, 1.07, 16800],
    ],
  },
  {
    id: '35x7',
    name: '35×7 Warrington · Antigiratorio',
    sub: '200 kg/mm² · no usar con accesorios giratorios',
    source: '1 SOLO CABLES · p. 9',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [
      [10, 0.515, 10000], [12, 0.742, 14300], [13, 0.87, 16800], [14, 1.01, 19400], [15, 1.16, 21300],
      [16, 1.27, 25400], [17, 1.44, 28600], [18, 1.61, 32200], [19, 1.79, 35800], [20, 1.97, 39700],
      [21, 2.17, 43700], [22, 2.38, 48100], [24, 2.82, 57200], [25, 3.1, 62100], [26, 3.39, 67100],
      [28, 3.81, 77900], [30, 4.41, 89400], [32, 5.0, 101800], [34, 5.64, 114400], [36, 6.33, 128700],
    ],
  },
  {
    id: '35x7wc',
    name: '35×7 Warrington Compacto · Negro',
    sub: '220 kg/mm² · Warrington compacto · códigos 100357MWNL',
    source: '1 SOLO CABLES · p. 9',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: EXTRA_CABLE_CORRECTIONS.w357compact,
    note: 'Tabla «35 x 7 Warrington Compacto Negro (220 kg/mm2)» de la página 9 del PDF (impresa 13), códigos 100357MWNL10B–100357MWNL36B. Faltaba en la web anterior.',
  },
  {
    id: '17x7',
    name: '17×7 + 1 Lang · Antigiratorio',
    sub: '200 kg/mm²',
    source: '1 SOLO CABLES · p. 9',
    cols: ['Ø (mm)', 'Peso (kg/m)', 'Carga de rotura mín. (kg)'],
    rows: [
      [4, 0.06, 1053], [5, 0.1, 1645], [6, 0.14, 2369], [7, 0.19, 3410], [8, 0.25, 4470], [9, 0.32, 5640],
      [10, 0.4, 6970], [11, 0.48, 7951], [12, 0.56, 10040], [13, 0.66, 11111], [14, 0.77, 13700],
      [16, 1.01, 17900], [18, 1.3, 22600], [20, 1.59, 27900],
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Perrillos sujetacables · 4 PERRILLOS SUJETACABLES.pdf             */
/* ------------------------------------------------------------------ */

// Tabla 1 · Green Pin®, generalmente según EN 13411-5 Tipo B (forjados, con ranuras)
export const CLIPS_B = {
  title: 'Tipo B · Green Pin® (EN 13411-5)',
  desc: 'Sujetacables forjados, con puente ranurado. Tabla 1 del catálogo: nº mínimo, longitud recomendada de la gaza y par de apriete.',
  cols: ['Ø cable (mm)', 'Nº mín. perrillos', 'Longitud gaza (mm)', 'Par de apriete (N·m)', 'Par de apriete (ft·lb)'],
  rows: [
    ['3–4', 2, 85, 6.1, 4.5],
    ['5', 2, 95, 10.2, 7.5],
    ['6–7', 2, 120, 20.3, 15],
    ['8', 3, 133, 40.7, 30],
    ['9–10', 3, 165, 61, 45],
    ['11–12', 3, 178, 88, 65],
    ['13', 3, 292, 88, 65],
    ['14–15', 3, 305, 129, 95],
    ['16', 3, 305, 129, 95],
    ['18–20', 4, 460, 176, 130],
    ['22', 4, 480, 305, 225],
    ['24–25', 5, 660, 305, 225],
    ['28–30', 6, 860, 305, 225],
    ['32–34', 7, 1120, 488, 360],
    ['36', 7, 1120, 488, 360],
    ['38–40', 8, 1370, 488, 360],
    ['41–42', 8, 1470, 583, 430],
    ['44–46', 8, 1550, 800, 590],
    ['48–52', 8, 1800, 1017, 750],
    ['56–58', 8, 1850, 1017, 750],
    ['62–65', 9, 2130, 1017, 750],
    ['68–72', 10, 2540, 1017, 750],
    ['75–78', 10, 2690, 1627, 1200],
  ],
};

// Tabla 2 · generalmente según EN 13411-5 Tipo A (maleables, antes DIN 1142)
export const CLIPS_A = {
  title: 'Tipo A · maleables (EN 13411-5, antes DIN 1142)',
  desc: 'Sujetacables de base maleable sin ranuras. Tabla 2 del catálogo: nº mínimo y par de apriete.',
  cols: ['Ø cable (mm)', 'Nº mín. perrillos', 'Par de apriete (N·m)', 'Par de apriete (ft·lb)'],
  rows: [
    [5, 3, 2, 1.5],
    ['6,5', 3, 3.5, 2.6],
    [8, 4, 6, 4.4],
    [10, 4, 9, 6.6],
    [12, 4, 20, 14.8],
    [13, 4, 33, 24.3],
    [14, 4, 33, 24.3],
    [16, 4, 49, 36],
    [19, 5, 68, 50],
    [22, 5, 107, 79],
    [26, 5, 147, 108],
    [30, 6, 212, 156],
    [34, 6, 296, 218],
    [40, 6, 363, 268],
  ],
};

/* ------------------------------------------------------------------ */
/*  Tensores amarracables y rigid sockets                              */
/* ------------------------------------------------------------------ */

export const TENSORES = {
  TS10: {
    id: 'TS10',
    name: 'TS-10',
    subtitle: 'Tensor cable 10–12 sin muelle',
    ficha: 'FT0005_Rev.01',
    source: '4 2 TENSOR 1.pdf',
    range: [10, 12],
    thread: 'M-18',
    rod: 'Espárrago calibrado ST52 Ø16,2 mm rosca M-18',
    plate: 'Cazoleta: chapa decapada 4 mm DD11',
    welding: 'Por laminación · soldadura robotizada',
    finish: 'Zincado electrolítico',
    norm: 'UNE-EN 81-1 (9.2.3)',
    dims: 'Cazoleta 172 mm · espárrago 260 mm (opcional) · total 432 mm (opcional) · altura 57,5 mm · rosca 100 mm',
    parts: [
      ['1', 'Cuña aluminio cable 10–12', 1],
      ['2', 'Cazoleta cable 10–12', 1],
      ['3', 'Espárrago roscado M-18', 1],
      ['4', 'Arandela plana M-18 DIN 125', 1],
      ['5', 'Tuerca M-18 DIN 934', 2],
      ['6', 'Pasador de aletas 3×35 DIN 94', 2],
    ],
  },
  TS13: {
    id: 'TS13',
    name: 'TS-13',
    subtitle: 'Tensor cable 13–14 sin muelle',
    ficha: 'FT0011_Rev.01',
    source: '4 3 TENSOR 2.pdf',
    range: [13, 14],
    thread: 'M-20',
    rod: 'Espárrago calibrado St52 con rosca M-20 (18,2 mm)',
    plate: 'Cazoleta: chapa decapada 5 mm DD11',
    welding: 'Por laminación · soldadura robotizada',
    finish: 'Zincado electrolítico',
    norm: 'UNE-EN 81-1 (9.2.3)',
    dims: 'Cazoleta 200 mm · espárrago 305 mm (opcional) · total 505 mm (opcional) · altura 57,5 mm · rosca 100 mm',
    parts: [
      ['1', 'Cuña aluminio cable 13–14', 1],
      ['2', 'Cazoleta cable 13–14', 1],
      ['3', 'Espárrago roscado M-20', 1],
      ['4', 'Arandela plana M-20 DIN 125', 1],
      ['5', 'Tuerca M-20 DIN 934', 2],
      ['6', 'Pasador de aletas 3×35 DIN 94', 2],
    ],
  },
  TS8: {
    id: 'TS8',
    name: 'TS-8/AFL',
    subtitle: 'Tensor cable 8–9 con aflojamiento (muelle)',
    ficha: 'FT0009_Rev.01',
    source: '4 4 TENSOR 3.pdf',
    range: [8, 9],
    thread: 'M-14',
    rod: 'Espárrago calibrado ST52 Ø12,6 mm rosca M-14',
    plate: 'Cazoleta: chapa decapada 3 mm DD11',
    welding: 'Por laminación · soldadura robotizada',
    finish: 'Zincado electrolítico',
    norm: 'UNE-EN 81-1 (9.2.3)',
    dims: 'Cazoleta 155 mm · espárrago 330 mm (opcional) · total 485 mm (opcional) · altura 46,8 mm · rosca 100 mm',
    parts: [
      ['1', 'Cuña aluminio cable 8–9', 1],
      ['2', 'Cazoleta cable 8–9', 1],
      ['3', 'Casquillo guía M-14', 1],
      ['4', 'Guiamuelle M-14 (grupo A o B)', 2],
      ['5', 'Muelle (grupo A o B)', 1],
      ['6', 'Tubo tope (grupo A o B)', 1],
      ['7', 'Arandela plana M-14 DIN 125', 1],
      ['8', 'Espárrago roscado M-14', 1],
      ['9', 'Tuerca M-14 DIN 934', 2],
      ['10', 'Pasador de aletas 3×35 DIN 94', 2],
    ],
  },
};

// Catálogo W+W · índice de secciones (de las páginas 4–5 del contenido)
export const ACCESORIOS = {
  source: '6 CATALOGO DE ACCESORIOS.pdf',
  cols: ['Apartado del catálogo', 'Páginas', 'Qué incluye'],
  rows: [
    ['Coberturas de protección + Cubiertas', '6–25', 'Protección de dedos para poleas de tracción y de reenvío; cobertura universal de aluminio; protecciones de poleas de reenvío; coberturas y cubiertas; chapas perforadas, escuadras y fijación; cobertura de la maniobra; revestimiento universal del contrapeso.'],
    ['Componentes del hueco + Protección contra caídas', '26–32', 'Separación del hueco y revestimiento mural; borde del suelo universal y rodapié para techos de cabinas; soporte para protección contra caídas; pasamanos de acero inoxidable.'],
    ['Soportes puffer + Soportes de mantenimiento', '33–37', 'Soportes puffer y puffer; soportes de mantenimiento para refugio temporal.'],
    ['Faldones telescópicos + estándares', '38–53', 'Faldones telescópicos; faldones universales para cabina y puerta de piso; chapa de ventilación.'],
    ['Encoders incrementales + Kits de montaje para motores', '54–63', 'Encoders incrementales y de árbol hueco; kits de montaje para convertidores de frecuencia.'],
    ['Cables de suspensión + Suspensiones de cables', '64–71', 'Cables redondos y planos de suspensión; suspensiones de cables; cajas de conexión y de distribución.'],
    ['Iluminación de la puerta de piso', '72–75', 'Iluminación de puerta de piso 50 lux con ZargenLED 0,5 W y LineLED 3 × 1 W.'],
    ['Iluminación de la cabina', '76–109', 'CabinLED 3 / 5 / 7; techos iluminados a medida; SQUARE-LED; tubo LED T8; H-LED; grupo electrógeno de emergencia LightWatcher; lámpara LED 24 V.'],
    ['Iluminación del hueco + Accesorios', '110–127', 'W+W FixLED IP65; SlimLicht y FixLicht de 3 polos IP20/IP54; accesorios para la iluminación del hueco.'],
    ['Interruptores, botones, cajas de control para el foso y de inspección', '128–139', 'Interruptores de parada y botones de alarma; cajas de control para el foso; luz de señal; cajas de inspección y revisión; canal de instalación estándar y sin halógenos.'],
    ['Interruptores diversos + Accesorios', '140–152', 'Interruptores principales y cables de alimentación; controlador de fases; cajas de distribución para cuarto de máquinas V1 y V2; interruptores de posición y de parada de emergencia; selectores de piso ELGO y W+W; interruptores magnéticos y consolas.'],
    ['Varias piezas de ascensores', '153–157', 'Engrasadores y cubas de recogida de aceite; lubrificador para cables; acumuladores; pitos y alarmas; termostatos.'],
    ['Escaleras de foso', '158–171', 'Escalera con escalones plegables; escaleras de peldaños y murales; piezas y juegos de accesorios sueltos.'],
    ['Rótulos, pegatinas + Señales de aviso', '172–177', 'Rótulos y pegatinas para ascensores; llave triangular conforme a EN 81 para el desbloqueo de emergencia.'],
    ['Observaciones generales + Contactos', '178–179', 'Observaciones generales y datos de contacto del fabricante.'],
  ],
};

// Muelle del TS-8/AFL · DIN 17223-B (EN 10270-1 "SM"), tensión máxima admisible A y B: 71 kg/mm²
export const SPRING = {
  source: '4 4 TENSOR 3.pdf',
  cols: ['Propiedad', 'Grupo A', 'Grupo B'],
  rows: [
    ['Diámetro del alambre', '4,5 mm', '4,5 mm'],
    ['Diámetro exterior', '45,5 mm', '54 mm'],
    ['Diámetro medio', '41 mm', '49,5 mm'],
    ['Diámetro interior', '36,5 mm', '45 mm'],
    ['Nº espiras útiles', '7,45', '5,6'],
    ['Nº espiras muertas', '1,5', '1,5'],
    ['Nº espiras totales', '8,95', '7,1'],
    ['Paso aproximado', '17 mm', '22 mm'],
    ['Longitud total', '125 mm', '120 mm'],
    ['Longitud en bloque', '40,3 mm', '32,2 mm'],
    ['Flecha inicial', '—', '—'],
    ['Flecha máxima', '64 mm', '72 mm'],
    ['Constante aprox.', '0,83 kg/mm', '0,62 kg/mm'],
    ['Desarrollo', '1154 mm', '1112 mm'],
    ['Peso', '144,2 g', '138,9 g'],
    ['Sentido de espiras', 'Dcha.', 'Dcha.'],
    ['Extremos rectificados', 'Sí', 'Sí'],
  ],
  numeric: { A: { k: 0.83, max: 64, free: 125, solid: 40.3, coils: 8.95, outer: 45.5, inner: 36.5 }, B: { k: 0.62, max: 72, free: 120, solid: 32.2, coils: 7.1, outer: 54, inner: 45 } },
};

// Rigid sockets · 4 5 TENSORES.pdf
export const RIGID = {
  title: 'Rigid sockets (terminales rígidos)',
  desc: 'Alternativa de menor coste al terminal DIN 13411, desarrollada para cumplir EN 81-1 y EN 81-20. Certificación IIW. Cotas en mm; *consultar longitudes y métricas.',
  source: '4 5 TENSORES.pdf',
  cols: ['Cód.', 'Ø cable (mm)', 'Varilla / rosca', 'L1', 'L2', 'd1', 'L3', 'd2', 'L4'],
  rows: [
    ['R06', '5 – 6,5', 'M10', 315, 135, 32, 125, '—', '—'],
    ['R08', '6 – 9', 'M12', 490, 150, 52, 150, 45, 70],
    ['R10', '9 – 12', 'M16', 610, 150, 52, 155, 45, 75],
    ['R13', '12 – 14', 'M20', 530, 150, 50, 205, 65, 110],
    ['R15', '15 – 17', 'M20', 715, 140, 60, 260, '—', '—'],
  ],
};

/* ------------------------------------------------------------------ */
/*  Terminales · eficacia (2 CABLES .pdf, p. 15)                       */
/* ------------------------------------------------------------------ */

export const TERMINALS = {
  source: '2 CABLES .pdf · p. 15',
  desc: 'Eficacia de los terminales más comunes, respecto a la carga de rotura mínima (CRM) del cable. Un coeficiente del 100 % significa que el terminal no introduce pérdidas en el conjunto.',
  groups: [
    {
      name: 'Ensamblado por procedimiento químico (metal fundido)',
      items: [
        ['Terminal de pera', 100],
        ['Terminal cónico abierto', 100],
        ['Terminal cónico cerrado', 100],
      ],
    },
    {
      name: 'Procedimiento mecánico (prensado)',
      items: [
        ['Terminal prensado roscado', 90],
        ['Terminal prensado de ojo', 90],
        ['Terminal prensado horquilla', 90],
        ['Terminal gaza con vigota y casquillo', 90],
        ['Terminal gaza con casquillo de aluminio', 90],
        ['Terminal gaza con casquillo de acero (Superloop)', 90],
        ['Terminal gaza con guardacabo y casquillo', 90],
        ['T-LOC', 90],
        ['Botón prensado acero · otros', 50],
      ],
    },
    {
      name: 'Ensamblado por procedimiento manual',
      items: [
        ['Terminal abierto de cuña', 80],
        ['Terminal cuña para elevador', 80],
        ['Terminal de abrazaderas con perno en U (perrillos)', 80],
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Reglas NTP 155 · 0 ntp_155.pdf                                     */
/* ------------------------------------------------------------------ */

export const NTP_RULES = [
  { big: '6', unit: 'mín.', title: 'Coeficiente de seguridad', text: 'En aparatos de elevación y transporte, el coeficiente de seguridad (carga de rotura efectiva / carga real) no será inferior a 6 (OGSHT art. 112.2).' },
  { big: '≥ 22', unit: 'D/d', title: 'Poleas', text: 'Los fabricantes recomiendan que el diámetro de la polea (medido desde el fondo de la garganta) sea al menos 22 veces el diámetro del cable.' },
  { big: '30·d', unit: 'tambor', title: 'Tambores de izar', text: 'El diámetro de los tambores de izar no será inferior a 30 veces el del cable, siempre que sea también 300 veces el diámetro del alambre mayor (OGSHT art. 112.6).' },
  { big: '< 1,5°', unit: 'ángulo α', title: 'Desviación lateral', text: 'El ángulo α de desviación lateral entre el tambor y el cable debe ser inferior a 1,5°.' },
  { big: '6–8 d', unit: 'separación', title: 'Perrillos en la gaza', text: 'La separación entre abrazaderas debe oscilar entre 6 y 8 veces el diámetro del cable. La primera, lo más próxima posible al pico del guardacabo.' },
  { big: '900–1200 d', unit: 'empalme', title: 'Empalmes por trenzado', text: 'Longitud recomendada del empalme: 900 veces el diámetro en cables de arrollamiento cruzado y 1.200 veces en cables Lang. En terminales trenzados, no menos de 30 veces el diámetro.' },
  { big: '3 meses', unit: 'revisión', title: 'Revisiones periódicas', text: 'Los cables de izar deben revisarse a fondo, al menos, cada trimestre (OGSHT art. 103.3).' },
  { big: '40 %', unit: 'cordón', title: 'Sustitución · pérdida de sección', text: 'Se sustituye si un cordón pierde el 40 % de su sección por rotura de alambres visibles en un paso de cableado, o si la pérdida en dos pasos alcanza el 20 % de la sección total.' },
  { big: '10 % / 3 %', unit: 'diámetro', title: 'Sustitución · reducción de diámetro', text: 'Disminución del diámetro en cualquier punto del 10 % en cables de cordones o del 3 % en cables cerrados. También por rotura de un cordón o formación de nudos.' },
  { big: '5 %', unit: 'tensión mín.', title: 'Tambores multicapa', text: 'Al transferir el cable a un tambor multicapa debe darse una tensión mínima del 5 % de la carga de rotura nominal (EN 12385-3).' },
  { big: '2 pasos', unit: 'inspección', title: 'Pérdida de sección total', text: 'Si la pérdida de sección efectiva por rotura de alambres visibles alcanza el 20 % de la sección total en dos pasos de cableado, el cable debe sustituirse.' },
  { big: 'Pie de rey', unit: 'medida', title: 'Diámetro', text: 'El diámetro del cable es el de la circunferencia que circunscribe su sección recta; se mide con pie de rey. La sección útil es la suma de las secciones de sus alambres: nunca debe calcularse a partir del diámetro.' },
];

/* ------------------------------------------------------------------ */
/*  Pesacargas · sensores Micelect (5 PESACARGAS DE CABLES.pdf)        */
/* ------------------------------------------------------------------ */

export const SENSORS = {
  source: '5 PESACARGAS DE CABLES.pdf · catálogo Micelect (pp. 8–44)',
  cols: ['Modelo', 'Tipo / montaje', 'Datos clave del catálogo'],
  rows: SENSORS_SUMMARY,
};

export const VK3 = {
  source: '5 1 MNUAL PESACARGAS.pdf · Manual VK-3 (Micelect, rev. abril 2002)',
  alarms: { full: 630, overload: 693, aux: 315 },
  nominal: 630,
  menu: [
    ['AL C', 'Alarma completo: carga a partir de la cual conmuta el relé de completo'],
    ['AL S', 'Alarma sobrepeso: carga a partir de la cual conmuta el relé de sobrecarga'],
    ['AL A', 'Alarma auxiliar: relé sin función fija (lámpara, zumbador, carga mínima…)'],
    ['CErO', 'Ajuste de puesta a cero (cabina vacía)'],
    ['PESO', 'Ajuste con peso conocido dentro de la cabina (recomendado ≥ 50 % de la carga completa)'],
    ['CELL', 'Ajuste con células de transmisión directa (modelo TCE)'],
    ['CAdE', 'Compensación de cadena (máx. 50 kg)'],
    ['ConF', 'Configuración de la salida de display de cabina y estado de los relés'],
    ['CLAV', 'Clave de acceso a la programación'],
  ],
  manual: VK3_MANUAL,
};

/* ------------------------------------------------------------------ */
/*  Documentos fuente                                                   */
/* ------------------------------------------------------------------ */

export const DOCS = [
  {
    file: '0 ntp_155.pdf', slug: 'ntp155', kind: 'Norma técnica', pages: 6, size: '214 KB',
    title: 'NTP 155 · Cables de acero',
    desc: 'Nota Técnica de Prevención del INSHT (1983). Constitución, designación, resistencia, coeficiente de seguridad, poleas y tambores, uniones, manipulación, corte, mantenimiento y criterios de sustitución.',
    modules: ['cable', 'torsion', 'perrillos', 'biblioteca'],
  },
  {
    file: 'NTP CABLES ACERO.pdf', slug: 'ntp-cables-acero', kind: 'Norma técnica', pages: 6, size: '295 KB',
    title: 'NTP · Cables de acero (con figuras)',
    desc: 'Mismo contenido que la NTP 155 con las figuras de la norma (medida del diámetro, tambor acanalado, formación de anillos).',
    modules: ['cable', 'torsion', 'perrillos'],
  },
  {
    file: '1 SOLO CABLES.pdf', slug: 'solo-cables', kind: 'Catálogo', pages: 20, size: '2,1 MB',
    title: 'Cables de acero galvanizados y de ascensor',
    desc: 'Catálogo Bezabala de 20 páginas: cables de uso general (6×7, 6×19, 6×37, 6×25, 6×36 WS y compacto), antigiratorios (35×7, 17×7), inoxidables AISI 316, cordones 1×7 y 1×19, cables de ascensor con alma textil, cuerda Polyestil, HYFIL, altas prestaciones (QS816VG, TK 16, TK 17, TK 12, TK 16 Evolution), la regla de la mano y recomendaciones sobre cables de 6 y 8 cordones.',
    modules: ['cable', 'torsion', 'especiales', 'biblioteca'],
  },
  {
    file: '2 CABLES .pdf', slug: 'cables-cye', kind: 'Catálogo técnico', pages: 44, size: '8,7 MB',
    title: 'Cables y Eslingas · propiedades fundamentales',
    desc: 'Definición y construcción (EN 12385-2), diámetro, torsión y arrollamiento, calidades, acabados, notación, preformado, compactado, alma plastificada, almacenaje (EN 12385-3), manipulación, terminales y eficacia; tablas de altas prestaciones (VEROTOP P, VEROTOP, VEROSTAR 8, VEROPRO 8, VEROPOWER 8, VEROSTEEL 8, VEROTECH 10, TYCFORM 8P, TYCFORM), TYCLIFT, 19×7, generalista, inoxidable y cordón.',
    modules: ['cable', 'torsion', 'especiales', 'biblioteca'],
  },
  {
    file: '3 catalogo cye scensorista 2021.pdf', slug: 'cye-ascensorista', kind: 'Catálogo técnico', pages: 9, size: '4,3 MB',
    title: 'Catálogo ascensorista CYE 2021',
    desc: 'Manipulación (EN 12385-3), dirección del enrollamiento, cables TYCLIFT (6FC, 8FC, 8MC, 8GL gearless, 6G, 6MC) con tablas de rotura, tensiómetro Quick-Check, equipo NDT AMC LiftLC/Belt, polipastos PLH-S2, PCB-S2 y PAPH-S1 y cintas CYETEX.',
    modules: ['torsion', 'especiales', 'biblioteca'],
  },
  {
    file: '4 1 PASOS UNIONALMA SOLA.png', slug: 'pasos-gaza', kind: 'Esquema', pages: 1, size: '23 KB',
    title: 'Pasos para la gaza con perrillos',
    desc: 'Esquema de los tres pasos de montaje (primero, segundo y resto de perrillos) y cota de la longitud de la gaza.',
    modules: ['perrillos'],
  },
  {
    file: '4 2 TENSOR 1.pdf', slug: 'tensor-ts10', kind: 'Ficha técnica', pages: 1, size: '82 KB',
    title: 'Tensor TS-10 · cable 10–12 sin muelle',
    desc: 'Ficha de producto (Geham, FT0005): plano acotado, lista de piezas y características: cazoleta DD11 de 4 mm, espárrago ST52 M-18, zincado electrolítico, UNE-EN 81-1 (9.2.3).',
    modules: ['tensores', 'biblioteca'],
  },
  {
    file: '4 3 TENSOR 2.pdf', slug: 'tensor-ts13', kind: 'Ficha técnica', pages: 1, size: '81 KB',
    title: 'Tensor TS-13 · cable 13–14 sin muelle',
    desc: 'Ficha de producto (Geham, FT0011): cazoleta DD11 de 5 mm, espárrago M-20, mismas normas y acabado.',
    modules: ['tensores', 'biblioteca'],
  },
  {
    file: '4 4 TENSOR 3.pdf', slug: 'tensor-ts8', kind: 'Ficha técnica', pages: 1, size: '105 KB',
    title: 'Tensor TS-8/AFL · cable 8–9 con aflojamiento',
    desc: 'Ficha de producto (Geham, FT0009): tensor con muelle de compresión (grupos A y B), guiamuelles, tubo tope y tabla completa de características del muelle DIN 17223-B.',
    modules: ['tensores', 'biblioteca'],
  },
  {
    file: '4 5 TENSORES.pdf', slug: 'tensores-rigid', kind: 'Ficha técnica', pages: 2, size: '478 KB',
    title: 'Rigid sockets R06–R15',
    desc: 'Terminales rígidos alternativos al DIN 13411, para requisitos EN 81-1 y EN 81-20; tabla de cotas y certificación IIW.',
    modules: ['tensores', 'biblioteca'],
  },
  {
    file: '4 PERRILLOS SUJETACABLES.pdf', slug: 'perrillos', kind: 'Catálogo técnico', pages: 6, size: '352 KB',
    title: 'Sujetacables Green Pin®',
    desc: 'Instrucciones de montaje con las figuras 1, 2 y 3, par de apriete y número mínimo de perrillos (EN 13411-5 tipos A y B), reapriete tras la primera carga e inspección y mantenimiento; tablas de dimensiones y pesos Green Pin®, DIN 741 (E-6220) y NF 00026 (E-6280).',
    modules: ['perrillos', 'biblioteca'],
  },
  {
    file: '5 1 MNUAL PESACARGAS.pdf', slug: 'manual-vk3', kind: 'Manual', pages: 8, size: '1,4 MB',
    title: 'Manual de instrucciones · pesacargas VK-3',
    desc: '8 páginas escaneadas (revisado en abril de 2002): panel, cotas y conexionado (célula, 220~, HOLD, relés AL-C/AL-S/AUX, display de cabina), salida intermitente 7,5 V/75 mA y MB-D, teclado, modificación de parámetros, calibración normal y TCE, alarmas AL-C/AL-S/AL-A, compensación de cadena, configuración ConF 0–3, clave CLAV, modo de bajo consumo, fusible de 100 mA, errores Err1–Err5 y guía rápida.',
    modules: ['pesacargas', 'biblioteca'],
  },
  {
    file: '5 PESACARGAS DE CABLES.pdf', slug: 'pesacargas', kind: 'Catálogo técnico', pages: 49, size: '4,0 MB',
    title: 'Micelect · Load weighing devices',
    desc: 'Catálogo de pesacargas para ascensores: sensores en cables ILC-CANopen, ILC2, ILC3, LMC, sensores individuales WR y HPS, MBS, sensores de cabina CAB/CAB 800, sensor de viga VG/Mini VG, bancada CCP, presostato SPB, centrales LM3D, LMCAB, MWR-4, MWR-8, LM-CAN, fuente FA, cajas USB, indicadores ML/MP/LPM/PL y sistemas RTS/RTS RF.',
    modules: ['pesacargas', 'micelect', 'biblioteca'],
  },
  {
    file: '6 CATALOGO DE ACCESORIOS.pdf', slug: 'accesorios', kind: 'Catálogo de componentes', pages: 180, size: '24 MB',
    title: 'W+W · componentes de ascensores 2018/19',
    desc: 'Catálogo general de accesorios y recambios en 15 apartados: cubiertas y protecciones de poleas, componentes del hueco, puffer, faldones, encoders, cables y suspensiones, iluminación de puerta de piso, de cabina y del hueco, cajas e interruptores, interruptores principales y de posición, engrasadores y acumuladores, escaleras de foso y señalización. Todos los apartados de producto se resumen en el módulo Accesorios W+W y sus tablas están en la Biblioteca.',
    modules: ['accesorios', 'biblioteca'],
  },
  {
    file: '7 ANTIPATINAJE MEGOM.PDF', slug: 'antipatinaje', kind: 'Esquema eléctrico', pages: 1, size: '144 KB',
    title: 'TEMP2000 · dispositivo de parada antipatinaje',
    desc: 'Plano de conexionado (Electromegom): alimentación 220 V CA, relé RL1 en la serie de seguridades, detector magnético con imán en el limitador, señal de marcha E1, temporizadores T1 y T2, LEDs indicadores y bus RS-485.',
    modules: ['parada'],
  },
];

/* ------------------------------------------------------------------ */
/*  Reto · preguntas                                                   */
/* ------------------------------------------------------------------ */

export const QUIZ = [
  {
    m: 'Cable de acero',
    q: '¿Qué significa la designación 6×19S – IWRC?',
    options: [
      '6 alambres por cordón, 19 cordones y alma textil.',
      '6 cordones de 19 alambres (tipo Seale) alrededor de un alma metálica independiente.',
      '6 cordones de 19 alambres alrededor de un alma de fibra.',
      'Un cordón de 6 alambres y 19 hilos de relleno.',
    ],
    answer: 1,
    why: 'El primer número son los cordones; el segundo, los alambres de cada cordón; (S) indica cordón Seale e IWRC es el alma metálica independiente (Independent Wire Rope Core).',
    ref: '2 CABLES · p. 10',
  },
  {
    m: 'Cable de acero',
    q: 'En la notación sZ, ¿cómo van colocados los alambres y los cordones?',
    options: [
      'Alambres a derechas y cordones a izquierdas: arrollamiento Lang.',
      'Alambres y cordones a derechas: arrollamiento Lang.',
      'Alambres a izquierdas y cordones a derechas: arrollamiento cruzado (regular).',
      'Alambres y cordones a izquierdas: arrollamiento cruzado.',
    ],
    answer: 2,
    why: 'La primera letra (minúscula) indica el sentido de los alambres dentro del cordón y la segunda (mayúscula) el de los cordones en el cable. Si son opuestos, el arrollamiento es cruzado; si coinciden, Lang (zZ o sS).',
    ref: '2 CABLES · p. 9',
  },
  {
    m: 'Cable de acero',
    q: '¿Cómo se calcula la sección útil de un cable?',
    options: [
      'Multiplicando π/4 por el diámetro nominal al cuadrado.',
      'Sumando las secciones de todos los alambres que lo componen.',
      'Midiendo el diámetro efectivo y restándole el alma.',
      'Dividiendo la carga de rotura entre la resistencia del acero.',
    ],
    answer: 1,
    why: 'La NTP 155 es tajante: la sección útil es la suma de las secciones de cada alambre y nunca debe calcularse a partir del diámetro del cable.',
    ref: 'NTP 155 · p. 1',
  },
  {
    m: 'Cable de acero',
    q: '¿Qué relación diámetro polea / diámetro cable recomiendan los fabricantes (NTP 155)?',
    options: ['D/d ≥ 6', 'D/d ≥ 12', 'D/d ≥ 22', 'D/d ≥ 40'],
    answer: 2,
    why: 'La NTP 155 recomienda D/d ≥ 22 midiendo el diámetro de la polea desde el fondo de la garganta. Para tambores de izar, la OGSHT exige al menos 30 veces el diámetro del cable y 300 veces el del alambre mayor.',
    ref: 'NTP 155 · p. 2',
  },
  {
    m: 'Torsión y enrollado',
    q: 'Para enrollar por arriba un cable de torsión derecha (Z), la regla de la mano indica usar…',
    options: [
      'La mano izquierda, con la palma hacia abajo; el pulgar marca el sentido de enrollamiento.',
      'La mano derecha, con la palma hacia abajo; el pulgar marca el sentido de enrollamiento.',
      'La mano izquierda, con la palma hacia arriba; el pulgar marca el sentido de enrollamiento.',
      'Cualquiera de las dos manos, siempre con la palma hacia arriba.',
    ],
    answer: 0,
    why: 'Cables derechos → mano izquierda; cables izquierdos → mano derecha. Palma hacia abajo si se enrolla por arriba (hacia arriba si es por debajo). El pulgar, de meñique a pulgar, señala el sentido de enrollamiento. Si se incumple, las adujas se solapan y se cruzan, aplastando los cordones.',
    ref: '1 SOLO CABLES · p. 10',
  },
  {
    m: 'Perrillos',
    q: 'Al formar una gaza con perrillos, ¿dónde debe quedar el estribo en U?',
    options: [
      'Sobre el ramal vivo, con las tuercas del lado del ramal muerto.',
      'Sobre el ramal muerto (la punta del cable), con el puente sobre el ramal vivo y las tuercas del lado del ramal vivo.',
      'Da igual mientras las tuercas estén bien apretadas.',
      'Sobre el guardacabo, para que no se mueva.',
    ],
    answer: 1,
    why: 'El estribo en U abraza el ramal muerto (el que no trabaja); el puente apoya en el ramal vivo; las tuercas quedan del lado del ramal que trabaja a tracción. La primera abrazadera va lo más cerca posible del pico del guardacabo y la separación entre abrazaderas es de 6 a 8 diámetros.',
    ref: 'NTP 155 · p. 4 · 4 PERRILLOS · p. 1',
  },
  {
    m: 'Perrillos',
    q: 'Cable de 13 mm con perrillos Green Pin® (Tipo B, EN 13411-5): ¿cuántos perrillos como mínimo y qué par de apriete?',
    options: ['2 perrillos y 20,3 N·m', '3 perrillos y 88 N·m', '3 perrillos y 40,7 N·m', '4 perrillos y 176 N·m'],
    answer: 1,
    why: 'Tabla 1 del catálogo: Ø 13 mm → 3 perrillos, gaza de 292 mm y 88 N·m (65 ft·lb). Después de la primera carga hay que comprobar el apriete y reajustar periódicamente.',
    ref: '4 PERRILLOS · p. 2',
  },
  {
    m: 'Tensores',
    q: '¿Qué rosca y modelo de tensor corresponde a un cable de 13–14 mm sin muelle?',
    options: ['TS-10 con rosca M-18', 'TS-13 con rosca M-20', 'TS-8/AFL con rosca M-14', 'TS-13 con rosca M-18'],
    answer: 1,
    why: 'El TS-13 es el tensor para cable 13–14 mm, con cazoleta de chapa DD11 de 5 mm y espárrago roscado M-20 (18,2 mm de rosca).',
    ref: '4 3 TENSOR 2 · ficha FT0011',
  },
  {
    m: 'Tensores',
    q: 'En el tensor TS-8/AFL con muelle, ¿qué constante aproximada tiene el muelle del grupo A?',
    options: ['0,45 kg/mm', '0,62 kg/mm', '0,83 kg/mm', '1,20 kg/mm'],
    answer: 2,
    why: 'Grupo A: constante aproximada 0,83 kg/mm, 8,95 espiras totales, 125 mm de longitud y 64 mm de flecha máxima. El grupo B tiene 0,62 kg/mm y 72 mm de flecha máxima.',
    ref: '4 4 TENSOR 3 · ficha FT0009',
  },
  {
    m: 'Pesacargas',
    q: 'En el pesacargas VK-3, ¿qué hace la entrada HOLD mientras el ascensor está en marcha?',
    options: [
      'Desconecta los relés de alarma para que no zumben.',
      'Bloquea la medición del peso: el display de cabina parpadea y los relés conservan su estado hasta que se desactiva, después de detenerse el ascensor.',
      'Pone el equipo en modo de bajo consumo.',
      'Ajusta automáticamente el cero con la cabina en movimiento.',
    ],
    answer: 1,
    why: 'Con el ascensor en marcha la medida del peso no es buena. HOLD mantiene bloqueada la medición (display intermitente) y los relés junto con el display de cabina conservan su estado hasta desactivar HOLD, lo que debe ocurrir tras detenerse el ascensor.',
    ref: '5 1 MNUAL PESACARGAS · p. 1',
  },
  {
    m: 'Pesacargas',
    q: 'Calibración normal del VK-3: ¿cuál es el procedimiento correcto?',
    options: [
      'Poner a cero con la cabina vacía y ajustar con un peso conocido dentro de la cabina (recomendado, como mínimo, el 50 % de la carga completa).',
      'Ajustar con la cabina vacía usando el menú PESO y poner a cero con la cabina llena.',
      'Introducir la carga nominal en el menú AL S sin peso patrón.',
      'Pesar a los pasajeros uno a uno con la célula.',
    ],
    answer: 0,
    why: 'Primero CErO con la cabina vacía y después PESO con un peso conocido dentro de la cabina (mínimo recomendado del 50 % de la carga completa). Las alarmas AL-C, AL-S y AL-A se programan con el teclado, sin peso.',
    ref: '5 1 MNUAL PESACARGAS · pp. 3–4',
  },
  {
    m: 'Pesacargas',
    q: 'El relé AL-C del VK-3 conmuta cuando…',
    options: [
      'La carga supera el valor programado como completo.',
      'La carga supera el valor programado como sobrecarga.',
      'La cabina está vacía.',
      'El ascensor entra en modo de bajo consumo.',
    ],
    answer: 0,
    why: 'AL-C = relé de completo (estado de carga completa). AL-S = relé de sobrecarga. AL-A = relé auxiliar, sin función fija: lámpara, zumbador, carga mínima…',
    ref: '5 1 MNUAL PESACARGAS · pp. 1 y 4',
  },
  {
    m: 'Parada TEMP2000',
    q: '¿Dónde se coloca el contacto del relé RL1 del dispositivo TEMP2000?',
    options: [
      'En paralelo con la alimentación de 220 V CA.',
      'En la serie de seguridades del ascensor (contacto cerrado libre de tensión).',
      'En el bus RS-485 del intercomunicador.',
      'Entre el detector magnético y el imán del limitador.',
    ],
    answer: 1,
    why: 'El plano indica: «CONTACTO CERRADO LIBRE DE TENSIÓN · COLOCAR EN LA SERIE DE SEGURIDADES». Cuando el dispositivo detecta que el ascensor no arranca o que los cables patinan, RL1 abre la serie y el ascensor se para.',
    ref: '7 ANTIPATINAJE MEGOM · plano TEMP2000',
  },
  {
    m: 'Parada TEMP2000',
    q: 'El TEMP2000 hace vencer el temporizador T1 cuando…',
    options: [
      'El ascensor está en marcha (E1 activo) y el imán del limitador no pasa por delante del detector: los cables patinan.',
      'El imán se queda parado delante del detector: el ascensor no arranca.',
      'El detector magnético se queda sin su alimentación de 12 V.',
      'El bus RS-485 pierde la comunicación con el intercomunicador EMBI.',
    ],
    answer: 0,
    why: 'Con el cuadro en marcha, el imán de 5×5 mm del limitador debe pasar periódicamente frente al detector. Si no pasa, vence T1 y RL1 abre la serie de seguridades: la polea gira pero los cables patinan. Si el imán permanece delante del detector, el que vence es T2 (el ascensor no arranca o el detector está bloqueado).',
    ref: '7 ANTIPATINAJE MEGOM · plano TEMP2000',
  },
  {
    m: 'Biblioteca',
    q: 'Según la NTP 155, ¿cuándo debe sustituirse un cable de izar no sometido a reglamentación específica?',
    options: [
      'Solo cuando se rompe por completo.',
      'Cuando hay rotura de un cordón, nudos, pérdida del 40 % de sección de un cordón en un paso, del 20 % en dos pasos o reducción del diámetro del 10 % (3 % en cables cerrados).',
      'Únicamente cuando el diámetro baja un 25 %.',
      'Cada seis meses, independientemente de su estado.',
    ],
    answer: 1,
    why: 'Son los criterios de sustitución de la NTP 155. Además, los cables de izar deben revisarse a fondo al menos cada trimestre (OGSHT art. 103.3).',
    ref: 'NTP 155 · p. 6',
  },
];
