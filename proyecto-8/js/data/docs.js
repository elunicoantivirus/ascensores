// ---------------------------------------------------------------------------
// docs.js — Los 13 PDF de MAQUINAS/, copiados a docs/ con slugs limpios.
// ---------------------------------------------------------------------------
export const BRANDS = {
  sassi: {
    name: 'Alberto Sassi', full: 'Alberto Sassi Spain', color: '#f6b100',
    desc: 'Reductores de tornillo sinfín S38, S48 y S58, y el compacto Lince (Guarnizo, Cantabria).',
  },
  faymesa: {
    name: 'FAYMESA', full: 'FAYMESA · licencia Alberto Sassi', color: '#e07a1f',
    desc: 'Reductores FAY 30 y FAY 30 S del manual escaneado que venía en caja.',
  },
  montanari: {
    name: 'Montanari', full: 'Montanari Giulio & C.', color: '#4b8bf5',
    desc: 'M50P / M50N para montacargas y los robustos Penta y Penta 830.',
  },
};

export const DOC_TYPES = {
  manual: { label: 'Manual', color: '#f6b100' },
  ficha: { label: 'Ficha técnica', color: '#4b8bf5' },
  catalogo: { label: 'Catálogo', color: '#a78bfa' },
  plano: { label: 'Plano', color: '#34d399' },
};

export const DOCS = [
  {
    id: 'manual-sassi-es', slug: 'manual-sassi-es', img: 'assets/docs/manual-sassi-es.jpg',
    title: 'Manual de uso y mantenimiento · reductores S38 / S48 / S58', short: 'Manual Sassi',
    type: 'manual', pages: 120, size: '3,9 MB', brandId: 'sassi', date: '2018', lang: 'Español en pp. 5–20 (PDF 6–21)',
    machines: ['s38', 's48', 's58'],
    desc: 'Manual oficial multilingüe de Alberto Sassi Spain (120 páginas; español en las pp. 5–20, PDF 6–21). Cubre la declaración de incorporación CE como cuasi máquina, la identificación de chapas, la conservación y el izado con correas, la colocación en bastidor en 3 puntos, el engrase y los cambios de aceite, la puesta en marcha, el conexionado eléctrico, la regulación del frenado, la maniobra manual de emergencia y los controles periódicos. El resto de idiomas repite el mismo contenido.',
    highlights: [
      'Declaración de incorporación CE: S38, S38-S, S48, S48-S y S58-S (el S58 sin sufijo no figura)',
      'Puesta en marcha: 60 % (15–30 min) → 75 % → 100 % → 25 % → 0 %',
      'Regulación de frenado: eliminar el roce y girar media vuelta (180°) el tornillo; forro mínimo 2,5 mm',
      'Juego radial sinfín-corona: máx. 0,3 mm; radio de corona 130 / 140 / 160 mm',
      'Izado: correa de 50 mm y 1.000 kg (lineal) / 600 kg (oblicua); longitudes 102/90/44 mm en S38/S48 y 100/100 mm sin cadena en S58-S',
      'Colocación en bastidor en 3 puntos: 1 y 2 soportan la carga (≈0,2 mm de holgura en 2), el punto 3 solo nivela',
      'Conexión eléctrica AC2/AC2VV y AC1/AC1VVVF (estrella y triángulo); termistores en bornes 5–6 (máx. 5 V)',
      'Pesos con motor y sin polea: S38 192 kg · S38-S 199 kg · S48 243 kg · S48-S 252 kg · S58-S 281 kg',
    ],
  },
  {
    id: 'catalogo-sassi', slug: 'catalogo-sassi', img: 'assets/docs/catalogo-sassi.jpg',
    title: 'Catálogo general Alberto Sassi', short: 'Catálogo Sassi',
    type: 'catalogo', pages: 8, size: '1,8 MB', brandId: 'sassi', date: '2017–2018', lang: 'Español / inglés / italiano',
    machines: ['s38', 's48', 's58'],
    desc: 'Resumen comercial de la gama Sassi: datos de S38 / S38-S, S48 / S48-S y S58-S con velocidades, cotas exteriores, poleas, freno DF, bancadas, reductores especiales (S38 de eje prolongado, instalación 1:1 sin contrapeso) y la variante S58 con tambor de enrollamiento.',
    highlights: [
      'S38: velocidad 0,39–1,93 m/s · S48: 0,52–2,94 m/s',
      'S58 con tambor: 2 cables paralelos, cargas de cabina 225–400 kg, recorridos máx. 20,5–30 m',
      'S38 de eje prolongado: 450 o 600 mm entre centros, 2.300 kg de carga estática',
    ],
  },
  {
    id: 'catalogo-sassi-arollamiento', slug: 'catalogo-sassi-arollamiento', img: 'assets/docs/catalogo-sassi-arollamiento.jpg',
    title: 'SASSI AROLLAMIENTO (catálogo, ejemplar duplicado)', short: 'Sassi Arollamiento',
    type: 'catalogo', pages: 8, size: '1,8 MB', brandId: 'sassi', date: '2017–2018', lang: 'Español / inglés / italiano',
    machines: ['s58'], duplicateOf: 'catalogo-sassi',
    desc: 'Ejemplar del catálogo general guardado en MAQUINAS/ con el nombre “SASSI AROLLAMIENTO”. Su MD5 es idéntico al de Catalogo_ALBERTO_SASSI.pdf, así que su contenido es exactamente el mismo (incluida la página de la variante S58 con tambor). Se conserva como documento independiente para que el catálogo del aula cubra los 13 archivos originales.',
    highlights: [
      'Duplicado exacto de catalogo-sassi.pdf (mismo MD5)',
      'La página 7 del catálogo muestra el S58 DRUM GEAR (S58 con tambor)',
    ],
  },
  {
    id: 'ficha-lince', slug: 'ficha-lince', img: 'assets/docs/ficha-lince.jpg',
    title: 'Ficha técnica · LINCE', short: 'Ficha Lince',
    type: 'ficha', pages: 2, size: '1,2 MB', brandId: 'sassi', date: '—', lang: 'Español / inglés / italiano / alemán / francés',
    machines: ['lince'],
    desc: 'Ficha de datos del reductor Lince: carga estática máxima, relaciones, escalas de potencia con 4/16 polos y VVVF, momento de inercia y capacidad de aceite, más dos tablas de velocidad y carga descompensada (rendimiento del hueco 0,8) con poleas de Ø360 a Ø600 mm.',
    highlights: [
      'Carga estática máxima: 2.500 kg · relaciones 1/37 y 1/49',
      'Potencia 4/16 polos: 3,5–4,8 kW · VVVF 4 polos: 2,2–5,1 kW',
      'Aceite 2,5 L · J = 0,011 kgm² · velocidades de 0,58 a 1,27 m/s',
    ],
  },
  {
    id: 'ficha-lince-om', slug: 'ficha-lince-om', img: 'assets/docs/ficha-lince-om.jpg',
    title: 'Ficha técnica · LINCE (versión OM, en turco)', short: 'Ficha Lince OM',
    type: 'ficha', pages: 2, size: '3,9 MB', brandId: 'sassi', date: '—', lang: 'Turco (OM)',
    machines: ['lince'],
    desc: 'La misma ficha del Lince en su edición turca (OM). Los datos técnicos y las tablas coinciden con ficha-lince.pdf; cambia el idioma y el peso del archivo (escaneo de mayor resolución).',
    highlights: [
      'Mismos valores que ficha-lince.pdf (2.500 kg, 1/37 y 1/49, 2,5 L)',
      'Útil para comparar la edición turca del mismo documento',
    ],
  },
  {
    id: 'ficha-s38', slug: 'ficha-s38', img: 'assets/docs/ficha-s38.jpg',
    title: 'Ficha técnica · S38 / S38-S', short: 'Ficha S38',
    type: 'ficha', pages: 2, size: '6,1 MB', brandId: 'sassi', date: '—', lang: 'Español / inglés / italiano / alemán / francés',
    machines: ['s38'],
    desc: 'Ficha de datos y tabla de cargas descompensadas del S38 y S38-S. Incluye carga estática, relaciones, escalas de potencia, inercia, aceite y la tabla de velocidades con poleas de Ø360 a Ø700 mm, además de cotas y tabla de dimensiones.',
    highlights: [
      'S38: 3.000 kg · S38-S: 3.300 kg · relaciones 1/71, 1/55, 1/45, 2/57',
      'Potencias: 4/16 polos 4,0–5,5 kW · 6/24 polos 2,9–3,3 kW · VVVF 3,3–7,3 kW',
      'Aceite 3,5 L · J = 0,010 kgm²',
    ],
  },
  {
    id: 'ficha-s58', slug: 'ficha-s58', img: 'assets/docs/ficha-s58.jpg',
    title: 'Ficha técnica · S58', short: 'Ficha S58',
    type: 'ficha', pages: 2, size: '0,3 MB', brandId: 'sassi', date: '—', lang: 'Español / inglés / italiano / alemán / francés',
    machines: ['s58'],
    desc: 'Ficha del S58: 4.000 kg de carga estática, relaciones 1/61, 1/49, 1/39, 2/53 y 3/47, potencias con 4/16, 6/24 polos y VVVF, momento de inercia, aceite y tabla de velocidades con poleas de Ø400 a Ø700 mm.',
    highlights: [
      'Carga estática máxima: 4.000 kg · J = 0,030 kgm² · aceite 5,5 L',
      'Potencia 4/16 polos: 4,0–11,0 kW · 6/24: 2,9–6,6 kW · VVVF: 3,3–19,1 kW',
      'Velocidad 0,51–3,49 m/s',
    ],
  },
  {
    id: 'ficha-fay30', slug: 'ficha-fay30', img: 'assets/docs/ficha-fay30.jpg',
    title: 'Manual FAY 30 / FAY 30 S (escaneado en caja)', short: 'Manual FAY 30',
    type: 'manual', pages: 16, size: '5,1 MB', brandId: 'faymesa', date: '—', lang: 'Español',
    machines: ['fay30'],
    desc: 'Manual escaneado que acompañaba a la máquina: los 16 PDF contienen dos páginas impresas cada uno (cubierta y pp. 1–28) del «MANUAL DEL REDUCTOR FAY 30 / FAY 30 S» de FAYMESA (licencia Alberto Sassi S.p.A.). Incluye información general y normas, repuestos y chapas, embalaje y pesos, izado, alineación sobre bastidor (casos A–E), puesta en marcha y aceite, instalación eléctrica AC2/AC1, regulación y ajuste del freno, maniobra manual de emergencia, controles periódicos, tuerca redonda de registro, tacodinamo/encoder y esquema eléctrico de dos velocidades. El escaneo está girado 90° y tiene baja resolución; no incluye carga nominal, velocidad ni relación.',
    highlights: [
      'Aceite 2,5 L · primer cambio a las 350 h (mineral) o 700 h (sintético); después cada 12–18 o 24–36 meses',
      'Pesos: FAY 30 206 / 215 / 228 kg · FAY 30 S 213 / 222 / 235 kg (el manual imprime «HP 7» en los 235 kg)',
      'Pares ISO 8.8: M10 50,1 · M12 84,8 · M14 135 · M16 205 · M20 400 · M24 691 Nm · tuerca redonda de registro y GUK: 160 Nm',
      'Correa de izado: 50 mm, 1.000 kg lineal, 600 kg oblicua, coeficiente 6; longitudes 100 / 113 / 102 (el manual las imprime en cm)',
      'Alineación sobre bastidor: 5 casos (A–E) con holgura previa > 0,5 mm y lecturas de 0,03–0,08 mm',
      'Freno: regulación en suspensión (tornillo 30 y tuerca 31) y ajuste en apoyo con luz de 0,5/0,8 mm; mordazas a 2 mm',
      'Controles: nivel y viscosidad cada 6 meses · material frenante cada 4–6 meses · juego cada 3.000 h o 1 año (0,3 mm si Ø > 560 mm; 0,5 mm si ≤ 560 mm)',
      'Tacodinamo y encoder (pp. 26–27) y esquema eléctrico de dos velocidades (p. 28)',
    ],
  },
  {
    id: 'manual-montanari', slug: 'manual-montanari', img: 'assets/docs/manual-montanari.jpg',
    title: 'Manual Montanari · reductores (parte en español)', short: 'Manual Montanari',
    type: 'manual', pages: 36, size: '8,0 MB', brandId: 'montanari', date: '—', lang: 'Español en pp. 145–170 (PDF 9–34)',
    machines: ['m50', 'penta'],
    desc: 'Manual de uso y mantenimiento de Montanari Giulio & C. La parte en español (pp. 145–170) trata transporte y pesos, montaje en el basamento (tolerancia 0,1 mm), lubricación, enlaces eléctricos, primer arranque, regulación del freno de mordazas, mantenimiento, holguras admisibles, pares de apriete y recambios. Incluye Penta / Penta 830 con sus bancadas y cotas.',
    highlights: [
      'Primer arranque: 4–5 carreras con 1/2, 1/4, vacía, 3/4 y llena; tambor sin contrapeso: 10 en vacío',
      'Holgura sinfín-corona admisible: M50 1,3–19 mm · Penta 2,5–40 mm · Penta 830 1/60 3,5–40 mm',
      'Pares de apriete clase 8.8: M10 50 · M12 86 · M16 215 · M20 410 · M24 710 Nm',
      'Pesos máximos: M50P 55 kg · Penta 250 kg · Penta 830 400 kg',
    ],
  },
  {
    id: 'ficha-m50', slug: 'ficha-m50', img: 'assets/docs/ficha-m50.jpg',
    title: 'Ficha M50P / M50N · reductor para montacargas', short: 'Ficha M50',
    type: 'ficha', pages: 2, size: '2,4 MB', brandId: 'montanari', date: '—', lang: 'Italiano / inglés / francés / alemán / español',
    machines: ['m50'],
    desc: 'Ficha del reductor para montacargas (solo montacargas) M50P con polea y M50N con tambor. Da la carga estática, capacidad de aceite, peso, relaciones, par, rendimiento, frenos, y las tablas de fuerza de tiro con tambor Ø215 mm y con polea 1:1 para motores de 1500 y 1000 rpm (4 y 6 polos).',
    highlights: [
      'Carga estática 750 kg · aceite 1,0 L · peso 55 kg · par 210 Nm',
      'Relaciones 1/53 y 1/41 · rendimiento 0,56 / 0,57 a 1500 rpm',
      'Frenos: M50P Intorq BFK454-10 (205 V DC, 33 W) · M50N Warner 5UV005A75P2 (24 V DC, 20 W)',
      'Tambor estándar Ø215 mm, 1 garganta, cuerda Ø6 mm, recorrido 19 m',
    ],
  },
  {
    id: 'plano-s38', slug: 'plano-s38', img: 'assets/docs/plano-s38.jpg',
    title: 'Plano S38 · cuerpo reforzado (figurino)', short: 'Plano S38',
    type: 'plano', pages: 1, size: '0,3 MB', brandId: 'sassi', date: '2017', lang: 'Italiano / cotas en mm',
    machines: ['s38'],
    desc: 'Plano acotado del S38 con cuerpo reforzado (figurino): «Layout Ingombri ed interassi fori di fissaggio argano S38», A3 1:6 (01/06/17, rev. 23/03/2017). Vistas de planta, alzado lateral y frontal con las cotas del conjunto, la polea, los apoyos y los 4 taladros de fijación.',
    highlights: [
      'Formato A3 a escala 1:6 · cotas en milímetros',
      'Base 320 × 280 mm · entre taladros 260 × 240 mm · 4 taladros Ø25 mm',
      'Longitud total 746 mm · altura 677 / 779 mm · polea de referencia Ø400 / Ø520 mm',
    ],
  },
  {
    id: 'plano-s38s', slug: 'plano-s38s', img: 'assets/docs/plano-s38s.jpg',
    title: 'Plano S38-S', short: 'Plano S38-S',
    type: 'plano', pages: 1, size: '0,2 MB', brandId: 'sassi', date: '2015', lang: 'Cotas en mm',
    machines: ['s38'],
    desc: 'Plano acotado de la variante S38-S (cajetín «Tipo macchina S38S», 16/11/15, F. Gioffredi): planta con la base, los 4 taladros y la polea, alzado frontal y vista lateral con la polea máxima Ø700 mm.',
    highlights: [
      'Cotas en milímetros',
      'Base 320 × 280 mm · entre taladros 260 × 240 mm · 4 taladros Ø24,8 mm',
      'Longitud total 746 mm · ancho 533 mm · altura 779 mm · polea de referencia Ø400 mm (máx. Ø700)',
    ],
  },
  {
    id: 'plano-s48', slug: 'plano-s48', img: 'assets/docs/plano-s48.jpg',
    title: 'Plano S48 (S48_dq)', short: 'Plano S48',
    type: 'plano', pages: 1, size: '0,4 MB', brandId: 'sassi', date: '2014 (rev. 2017)', lang: 'Cotas en mm',
    machines: ['s48'],
    desc: 'Plano acotado del S48 («S48 Dimensional layout and distances fixing holes», A3 1:6, 08/10/14, rev. 23/03/2017): planta y alzado con las cotas del conjunto, la polea de 75 o 105 mm, los apoyos y los 4 taladros de fijación.',
    highlights: [
      'Formato A3 a escala 1:6 · cotas en milímetros',
      'Base 390 × 280 mm · entre taladros 330 × 230 mm · 4 taladros Ø25 mm',
      'Longitud total 872 mm · altura 687 mm · polea Ø400 mm con ancho L = 75 / 105 mm',
    ],
  },
];
