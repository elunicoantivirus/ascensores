// Tablas de dimensiones y mantenimiento de 4 PERRILLOS SUJETACABLES.pdf (Van Beest, catálogo de sujetacables).
// Cifras copiadas literalmente del PDF; los pesos son kg por cada 100 piezas.

// Pulgadas de la Tabla 1 (Green Pin) en el mismo orden que CLIPS_B.rows.
export const CLIPS_B_PULG = ["1/8", "3/16", "1/4", "5/16", "3/8", "7/16", "1/2", "9/16", "5/8", "3/4", "7/8", "1", "1 1/8", "1 1/4", "1 3/8", "1 1/2", "1 5/8", "1 3/4", "2", "2 1/4", "2 1/2", "2 3/4", "3"];

export const CLIPS_DIM = {
  source: '4 PERRILLOS SUJETACABLES.pdf',
  greenpin: {
    id: 'greenpin',
    name: 'Green Pin® · EN 13411-5 Tipo B',
    sub: 'Forjados, puente ranurado · pulgadas y mm · p. 4',
    norm: 'EN 13411-5 Tipo B (antes U.S. Fed. Spec. FF-C-450D)',
    material: 'Puente: acero de alta resistencia forjado SAE 1035 o SAE 1045. Horquilla «U»: SAE 1015.',
    finish: 'Galvanizado en caliente. Certificado de fábrica bajo petición.',
    source: '4 PERRILLOS SUJETACABLES.pdf · p. 4',
    cols: ['Pulgada', 'Ø cable (mm)', 'a · cuerpo (mm)', 'b · longitud (mm)', 'c · entre ejes (mm)', 'd · rosca (mm)', 'e · base (mm)', 'f · base (mm)', 'g · espesor base (mm)', 'Peso 100 uds (kg)'],
    rows: [
    ["1/8", 4, 5, 24, 12, 11, 24, 21, 10, 2], ["3/16", 5, 6, 31, 15, 13, 29, 24, 13, 4], ["1/4", 7, 8, 34, 19, 13, 37, 30, 18, 8],
    ["5/16", 8, 10, 45, 22, 19, 43, 33, 19, 14], ["3/8", 10, 11, 49, 26, 19, 49, 42, 25, 19], ["7/16", 11, 12, 60, 30, 25, 58, 46, 26, 31],
    ["1/2", 13, 13, 61, 30, 25, 58, 48, 31, 34], ["9/16", 15, 14, 72, 33, 32, 63, 52, 31, 36], ["5/8", 16, 14, 74, 33, 32, 64, 54, 36, 45],
    ["3/4", 20, 16, 86, 38, 37, 72, 57, 38, 68], ["7/8", 22, 19, 98, 45, 41, 80, 62, 40, 108], ["1", 26, 19, 108, 48, 46, 88, 67, 47, 113],
    ["1 1/8", 30, 19, 117, 51, 51, 91, 73, 48, 140], ["1 1/4", 34, 22, 130, 59, 54, 105, 79, 56, 207], ["1 3/8", 36, 22, 140, 60, 59, 108, 79, 58, 234],
    ["1 1/2", 40, 22, 147, 66, 60, 112, 85, 64, 266], ["1 5/8", 42, 25, 161, 70, 67, 121, 92, 67, 329], ["1 3/4", 46, 29, 174, 78, 70, 134, 97, 76, 441],
    ["2", 52, 32, 195, 86, 78, 150, 113, 85, 603], ["2 1/4", 58, 32, 213, 98, 81, 162, 116, 100, 707], ["2 1/2", 65, 32, 227, 105, 87, 168, 119, 113, 806],
    ["2 3/4", 72, 32, 243, 112, 91, 174, 127, 124, 1000], ["3", 78, 38, 271, 121, 98, 194, 135, 136, 1440],
    ],
  },
  tipoa: {
    id: 'tipoa',
    name: 'Tipo A · G-6240 / E-6260',
    sub: 'Base maleable sin ranuras · EN 13411-5 Tipo A (antes DIN 1142) · p. 4',
    norm: 'EN 13411-5 Tipo A (antes DIN 1142)',
    material: 'Puente: acero maleable. Horquilla «U»: acero dulce.',
    finish: 'Electro galvanizado. Certificado de fábrica bajo petición.',
    source: '4 PERRILLOS SUJETACABLES.pdf · p. 4',
    cols: ['Ø cable (mm)', 'a · cuerpo (mm)', 'b · longitud (mm)', 'c · entre ejes (mm)', 'd · rosca (mm)', 'e · base (mm)', 'f · base (mm)', 'g · espesor base (mm)', 'Peso 100 uds (kg)'],
    rows: [
    [5, 4, 25, 12, 14, 25, 13, 13, 2], [6.5, 5, 32, 14, 17, 30, 16, 14, 4], [8, 7, 41, 18, 20, 39, 20, 18, 8.2],
    [10, 7, 46, 20, 24, 40, 20, 21, 9.2], [12, 10, 56, 24, 28, 50, 25, 24, 21.5], [13, 11, 64, 29, 29, 55, 28, 29, 27.5],
    [14, 12, 66, 28, 31, 59, 30, 28, 39.5], [16, 12, 76, 34, 35, 64, 32, 35, 43], [19, 12, 83, 37, 36, 68, 33, 40, 49],
    [22, 14, 96, 41, 40, 74, 34, 44, 68], [26, 18, 111, 46, 50, 84, 38, 51, 117], [30, 18, 127, 54, 55, 95, 41, 59, 140],
    [34, 22, 141, 60, 60, 105, 45, 67, 213], [40, 24, 159, 68, 65, 117, 49, 77, 268],
    ],
  },
  din741: {
    id: 'din741',
    name: 'E-6220 · DIN 741',
    sub: 'Puente fundido · DIN 741 · p. 5',
    norm: 'DIN 741',
    material: 'Puente: fundido. Horquilla «U»: acero dulce.',
    finish: 'Electro galvanizado. Certificado de fábrica bajo petición.',
    source: '4 PERRILLOS SUJETACABLES.pdf · p. 5',
    cols: ['Ø cable (mm)', 'a · cuerpo (mm)', 'b · longitud (mm)', 'c · entre ejes (mm)', 'd · rosca (mm)', 'e · base (mm)', 'f · base (mm)', 'g · espesor base (mm)', 'Peso 100 uds (kg)'],
    rows: [
    [3, 4, 20, 9, 12, 21, 10, 10, 1.4], [5, 5, 24, 11, 13, 23, 11, 10, 1.5], [6, 5, 28, 13, 15, 26, 12, 11, 2.1],
    [8, 6, 34, 16, 19, 30, 14, 15, 4.1], [10, 8, 42, 19, 22, 34, 18, 17, 6.8], [11, 8, 44, 20, 22, 36, 19, 18, 7.2],
    [13, 10, 55, 24, 30, 42, 23, 21, 13], [14, 10, 57, 25, 30, 44, 23, 22, 13.5], [16, 12, 63, 29, 33, 50, 26, 26, 21],
    [19, 12, 75, 32, 38, 54, 29, 30, 28], [22, 14, 85, 37, 44, 61, 33, 34, 40], [26, 14, 95, 41, 45, 65, 35, 37, 44],
    [30, 16, 110, 48, 50, 74, 37, 43, 66], [34, 16, 120, 52, 55, 80, 42, 50, 85], [40, 16, 140, 58, 60, 88, 45, 55, 104],
    ],
  },
  nf00026: {
    id: 'nf00026',
    name: 'E-6280 · NF 00026',
    sub: 'Puente forjado de alta resistencia · NF 00026 · p. 6',
    norm: 'NF 00026',
    material: 'Puente: acero de alta resistencia forjado. Horquilla «U»: acero dulce.',
    finish: 'Electro galvanizado. Certificado de fábrica bajo petición.',
    source: '4 PERRILLOS SUJETACABLES.pdf · p. 6',
    cols: ['Ø cable (mm)', 'a · cuerpo (mm)', 'b · longitud (mm)', 'c · entre ejes (mm)', 'd · rosca (mm)', 'e · base (mm)', 'f · base (mm)', 'g · espesor base (mm)', 'Peso 100 uds (kg)'],
    rows: [
    [12, 10, 46, 24, 25, 45, 26, 16, 9.5], [14, 10, 56, 26, 30, 50, 28, 18, 14], [16, 10, 60, 28, 32, 55, 30, 19, 16],
    [18, 12, 70, 31, 38, 60, 32, 20, 25], [20, 12, 72, 33, 40, 68, 38, 25, 28], [22, 14, 84, 39, 45, 78, 40, 25, 38],
    ],
  },
};

export const CLIPS_MAINT = {
  source: '4 PERRILLOS SUJETACABLES.pdf · pp. 1–3',
  montaje: [
    ['Figura 1', 'Primer sujetacable: el puente debe quedar correctamente posicionado sobre el cable y la horquilla «U» al final del cable (punto muerto). Doblar el cable hacia atrás para instalar el número mínimo de sujetacables.'],
    ['Figura 2', 'Segundo sujetacable: apretar las tuercas un poco, pero no completamente.'],
    ['Figura 3', 'Siguientes sujetacables: tensar un poco el cable y apretar todas las tuercas adecuadamente.'],
  ],
  reapriete: [
    ['Antes de usar', 'Durante el montaje y antes de usar el cable, apretar las tuercas una vez más según la tabla de par de apriete.'],
    ['Tras la primera carga', 'Comprobar si el sujetacable está ajustado adecuadamente y corregir si hace falta.'],
    ['Cada 10.000 ciclos (mucho uso)', 'Reajuste periódico de las tuercas.'],
    ['Cada 20.000 ciclos (uso moderado)', 'Reajuste periódico de las tuercas.'],
    ['Cada 50.000 ciclos (poco uso)', 'Reajuste periódico de las tuercas.'],
    ['Si no se conocen los ciclos', 'Periodo fijo, por ejemplo: cada 3 meses (mucho uso), 6 meses (uso moderado) o anualmente (poco uso).'],
    ['Inspección', 'Cada seis meses como mínimo y más a menudo si se utilizan en condiciones severas.'],
  ],
  prohibido: [
    'Cables de elevación para minas.',
    'Cables principales para grúas en fundiciones y acerías.',
    'Sujeciones permanentes en cables.',
    'Terminales de cargas suspendidas, excepto aplicaciones especiales y de un solo uso.',
  ],
  nota: 'La eficacia de un cable instalado con sujetacables depende del posicionamiento correcto y de un buen montaje. Los forjados tienen mayor superficie y son más resistentes que los maleables de hierro fundido. No reparar ni reformar un sujetacable con soldadura o tratamiento térmico.',
};
