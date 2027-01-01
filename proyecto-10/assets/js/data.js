// Datos técnicos extraídos de la carpeta NEUMATICOS (PVE 2017 / 2020 y planos 2010-2012).
// Cada cifra lleva su fuente cuando los documentos no coinciden entre sí.

export const MODELS = {
  pve30: {
    id: 'pve30', name: 'PVE30', alias: 'Unipersonal', pax: '1 persona', paxShort: '1',
    loadKg: 159, outerDia: 750, perfDia: 810, speed: 0.15, powerKw: 3, turbines: 3,
    currentA: 25, breaker: '25 A', cable: 'Sección correspondiente · línea independiente con tierra',
    upperMinHead: 2700, upperMinSplit: 2450, lowerMin: 2340, wallClear: 120,
    accessDia: 800, accessLen: 2340, anchorKg: 500,
    splitBox: '840 × 450 × 680', splitPipes: 1, splitMaxDist: 10,
    stops: [2, 3, 4], stopsLabel: '2–4 paradas (planos 2, 3 y 4 paradas)', maxTravel: 10,
    doorClear: 508, doorHueco: null, doorHeight: 1970, doorTop: 2020,
    intHeight: 2007, intDiaNoCols: 640, intDiaCols: 560, doorConfigs: 'En línea (0°)',
    colorsStd: ['blanco', 'gris-azulado'], colorsSpc: ['gris-perla', 'negro', 'bronce'],
    strap: 'Compacto · 1 persona', accent: '#d7192d',
    summary: 'El formato más estrecho de la familia. Cilindro de 750 mm, 3 turbinas y solo 3 kW para un hogar unipersonal.',
    highlights: ['Cilindro Ø 750 mm', 'Hueco Ø 810 mm', '3 turbinas · 3 kW', 'Split con 1 tubo Ø 110 mm'],
    sources: ['pve30', 'plano2', 'plano3', 'plano4', 'colores'],
    notes: [
      'El dossier PVE30 (2017) describe el formato Split con un tubo de PVC de Ø 110 mm; los dossiers PVE37/52 usan dos.',
      'Los planos de instalación PVE30 (2010-2012) fijan 2–4 paradas como referencia; el dossier no indica un máximo de paradas.',
      'La cota 538 mm del plano Vista A-A es geométrica; el ancho de paso publicado en el dossier es 508 mm.'
    ]
  },
  pve37: {
    id: 'pve37', name: 'PVE37', alias: 'Dos personas', pax: '2 personas', paxShort: '2',
    loadKg: 205, outerDia: 933, perfDia: 990, speed: 0.15, powerKw: 5, turbines: 5,
    currentA: 30, breaker: '30 A (dossier) · 25 A + diferencial (ficha)',
    cable: 'Línea monofásica 3 × 6 mm² (fase, neutro y tierra)',
    upperMinHead: 2700, upperMinSplit: 2450, lowerMin: 2340, wallClear: 120,
    accessDia: 950, accessLen: 2340, anchorKg: 500,
    splitBox: '865 × 470 × 680', splitPipes: 2, splitMaxDist: 10,
    stops: [2, 3, 4, 5], stopsLabel: '2–5 paradas', maxTravel: 15,
    doorClear: 521, doorHueco: null, doorHeight: 1970, doorTop: 2025,
    intHeight: 2007, intDiaNoCols: 820, intDiaCols: 750, doorConfigs: '0°, 90°, 180° y 270°',
    colorsStd: ['blanco', 'gris-azulado'], colorsSpc: ['gris-perla', 'negro', 'silver', 'bronce'],
    strap: 'Panorámico 360° · 2 personas', accent: '#d99a2b',
    summary: 'El equilibrio de la gama: 933 mm de diámetro, hasta 5 paradas y 15 m de recorrido, con silla plegable y puertas automáticas opcionales.',
    highlights: ['Cilindro Ø 933 mm', 'Hueco Ø 990 mm', 'Hasta 5 paradas · 15 m', 'Silla plegable de serie'],
    sources: ['pve37', 'ficha37', 'colores'],
    notes: [
      'Protección eléctrica: el dossier PVE37 indica 30 A; la ficha técnica PVE37 indica diferencial + magnetotérmico de 25 A.',
      'Velocidad: el dossier indica 0,15 m/s; la ficha técnica indica < 0,15 m/s.',
      'La ficha técnica añade la opción de puerta automática one-touch y salidas especiales a 90°.',
      'Caja Split: el dibujo de la p. 3 del dossier acota 840 × 450 × 680 mm; el requisito 15 de la p. 5 indica 865 × 470 × 680 mm (valor que usa la tabla).'
    ]
  },
  pve52: {
    id: 'pve52', name: 'PVE52', alias: 'Accesible · 3 personas', pax: '3 personas + silla de ruedas', paxShort: '3 + SR',
    loadKg: 238, outerDia: 1316, perfDia: 1389, speed: 0.10, powerKw: 6, turbines: 6,
    currentA: 35, breaker: '35 A', cable: 'Línea monofásica 3 × 6 mm² (fase, neutro y tierra)',
    upperMinHead: 2700, upperMinSplit: 2450, lowerMin: 2340, wallClear: 150,
    accessDia: 1350, accessLen: 2340, anchorKg: 800,
    splitBox: '865 × 470 × 680', splitPipes: 2, splitMaxDist: 10,
    stops: [2, 3, 4], stopsLabel: '2–4 paradas (plano de 4 paradas)', maxTravel: 10,
    doorClear: 813, doorHueco: 954, doorHeight: 2025, doorTop: 2071,
    intHeight: 2007, intDiaNoCols: 1210, intDiaCols: 1090, doorConfigs: 'En línea (0°) y opuesta (180°)',
    colorsStd: ['blanco', 'gris-azulado'], colorsSpc: ['gris-perla', 'negro', 'silver', 'bronce'],
    strap: 'Accesible · silla de ruedas', accent: '#3d7fa6',
    summary: 'La cabina más amplia: 1316 mm de diámetro, 238 kg de carga y 1210 mm interiores sin columnas para entrar en silla de ruedas.',
    highlights: ['Cilindro Ø 1316 mm', 'Hueco Ø 1389 mm', 'Paso libre 813 mm', '6 turbinas · 6 kW'],
    sources: ['pve52', 'plano52', 'colores'],
    notes: [
      'El plano acota 954 mm de hueco de puerta y 813 mm de paso libre; el dossier publica 813 mm como ancho de paso.',
      'El plano de referencia es de 4 paradas y 10 m de recorrido máximo; el dossier no fija un máximo de paradas.',
      'El plano indica separación mínima a pared de 150 mm; el dossier de instalación exige 150 mm.',
      'Caja Split: el dibujo de la p. 3 del dossier acota 840 × 450 × 680 mm; el requisito 15 de la p. 5 indica 865 × 470 × 680 mm (valor que usa la tabla).',
      'Plano D-T52-H-03 (Rev 0, 11/15/10), «Instalación típica PVE52 · Elevador 4 paradas»: 2340 mm entre plantas (P. Baja → 2.ª → 3.ª → 4.ª), 2700 mm de la 4.ª al ático en Cabezal y 2450 mm en Split; forjados de 300 mm. La nota ③ pide una altura mínima admisible mayor de 2340 mm y la ④ la altura indicada para cada tipo de instalación.',
      'Plano 52, notas ⑤–⑧: cabina interior sin columnas de Ø 1210 mm y 2007 mm de altura (⑤); ancho de puerta 954 mm (⑥), paso 813 mm (⑦) y recorrido máximo de 10 m (⑧). La vista A-A (escala 2:1) acota Ø 1090 mm, 1339 mm y 788 mm de barrido, con apertura máxima de puertas de 90°.',
      'Plano 52, Split opcional: «2 TUBERÍAS PVC Ø110mm», «PANEL CONTROL 508x229x127mm» y las cotas «864x534x77 mm» y «483 mm»; el plano no rotula a qué pieza corresponden estas dos últimas. El Detalle A (escala 2:1) acota 1339 mm y 1389 mm; las notas ① y ② explican que el cilindro intermedio se fabrica a medida para el espesor del forjado y la variación entre plantas.'
    ]
  }
};

export const MODEL_ORDER = ['pve30', 'pve37', 'pve52'];

export const STRUCTURE_COLORS = [
  { id: 'blanco', name: 'Blanco', hex: '#f0efe9', metalness: 0.25, roughness: 0.34, type: 'Estándar' },
  { id: 'gris-azulado', name: 'Gris Azulado', hex: '#4d5666', metalness: 0.35, roughness: 0.38, type: 'Estándar' },
  { id: 'gris-perla', name: 'Gris Perla', hex: '#9da19e', metalness: 0.45, roughness: 0.34, type: 'Especial' },
  { id: 'negro', name: 'Negro Mate', hex: '#171a1f', metalness: 0.40, roughness: 0.50, type: 'Especial' },
  { id: 'silver', name: 'Silver', hex: '#b6bac1', metalness: 0.88, roughness: 0.24, type: 'Especial' },
  { id: 'bronce', name: 'Bronce', hex: '#6d6350', metalness: 0.70, roughness: 0.36, type: 'Especial' }
];

export const FLOORS = [
  { id: 'metallic', name: 'Metallic', alias: 'Moqueta gris', base: '#8b8f92', alt: '#c9ccce', dark: '#55595c' },
  { id: 'black', name: 'Black', alias: 'Moqueta negra', base: '#1b1c1e', alt: '#3a3c40', dark: '#0d0e10' },
  { id: 'brown', name: 'Brown', alias: 'Louis Vuitton*', base: '#6f5136', alt: '#a37f58', dark: '#3d2b1d' }
];

export const CEILINGS = [
  { id: 'cepillado', name: 'Aluminio Cepillado', hex: '#b4b7ba', metalness: 0.85, roughness: 0.32 },
  { id: 'espejo', name: 'Espejo', hex: '#e3e6ea', metalness: 1.0, roughness: 0.04 }
];

export const MODULES = [
  {
    id: 'mecanica', num: '01', kicker: 'Física del aire', title: 'Cómo funciona', short: 'El aire es el motor',
    duration: '4 min', accent: '#3d7fa6',
    intro: 'Sin cables, sin contrapesos y sin foso: una bomba extrae aire por encima de la cabina y la presión atmosférica empuja desde abajo.',
    steps: [
      { title: 'Un pistón de aire', text: 'La cabina sellada divide el conducto en dos cámaras. La bomba de vacío extrae aire de la cámara superior: allí baja la presión y la atmósfera, que empuja desde abajo, hace subir la cabina.', action: 'intro' },
      { title: 'Subida: se hace vacío arriba', text: 'Observa las partículas azules: la bomba aspira el aire de la zona superior (baja presión). Cuanto menor es la presión arriba, mayor es la fuerza neta que impulsa la cabina hacia arriba.', action: 'ascend' },
      { title: 'Bajada: entra aire controlado', text: 'Para bajar no se necesita motor de descenso: una válvula deja entrar aire atmosférico en la cámara superior. El vacío se rompe poco a poco y la cabina desciende a velocidad controlada.', action: 'descend' },
      { title: 'Un mecanismo, muchas ventajas', text: 'Sin foso, sin cuarto de máquinas y con muy poco mantenimiento. Gira la vista, activa el corte o el despiece y compruébalo tú mismo.', action: 'finish' }
    ]
  },
  {
    id: 'formatos', num: '02', kicker: 'Arquitectura del vacío', title: 'Cabezal vs. Split', short: 'Dónde vive la bomba',
    duration: '3 min', accent: '#d99a2b',
    intro: 'El mismo sistema de vacío puede vivir encima del conducto (Cabezal) o en una caja remota conectada por tubos (Split). La altura disponible decide.',
    steps: [
      { title: 'Formato Cabezal', text: 'La bomba y el cuadro de maniobra van integrados en la parte superior del cilindro. Exige 2700 mm libres en la última planta. Es el formato más silencioso si hay altura de sobra.', action: 'head' },
      { title: 'Formato Split', text: 'La bomba se traslada a una caja remota (hasta 10 m) y se conecta con tubos de PVC de Ø 110 mm. Solo necesita 2450 mm en la última planta y libera el remate del cilindro.', action: 'split' },
      { title: 'El tubo que marca la diferencia', text: 'PVE30 usa 1 tubo de Ø 110 mm; PVE37 y PVE52 usan 2 tubos de Ø 110 mm. La caja Split se instala en un lugar limpio, accesible e iluminado.', action: 'tubes' },
      { title: 'Regla de decisión', text: '¿Tienes 2700 mm o más en la planta superior? Cabezal. ¿Estás entre 2450 y 2700 mm, o necesitas alejar el ruido? Split.', action: 'finish' }
    ]
  },
  {
    id: 'instalacion', num: '03', kicker: 'Planos convertidos en obra', title: 'Instalación y medidas', short: 'Huecos, alturas y muros',
    duration: '5 min', accent: '#3c8c6f',
    intro: 'Los planos de 2, 3 y 4 paradas cobran vida: recorre cada forjado, comprueba el hueco circular y pasa a vista en planta para medir la separación a muros.',
    steps: [
      { title: 'Taladros alineados', text: 'Cada forjado necesita un hueco circular: Ø 810 mm en PVE30, Ø 990 mm en PVE37 y Ø 1389 mm en PVE52. Con 3 o 4 paradas, todos los huecos deben estar 100 % alineados.', action: 'section' },
      { title: 'Alturas mínimas', text: 'Planta baja: 2340 mm libres. Última planta: 2700 mm en Cabezal o 2450 mm en Split. Activa las medidas y compara con la regla del plano.', action: 'heights' },
      { title: 'Vista en planta: el muro manda', text: 'El borde del hueco no puede estar a menos de 120 mm de cualquier pared (150 mm en PVE52). Gira a vista superior: verás la separación mínima y el barrido de la puerta.', action: 'plan' },
      { title: 'Antes de taladrar', text: 'Suelo nivelado, acceso para pasar los cilindros (Ø 800/950/1350 mm × 2340 mm), punto de anclaje en techo (500 kg; 800 kg en PVE52) y línea eléctrica exclusiva de 220 V.', action: 'finish' }
    ]
  },
  {
    id: 'seguridad', num: '04', kicker: 'Qué pasa si…', title: 'Seguridad activa', short: 'Frenos, descenso y alarmas',
    duration: '4 min', accent: '#d7192d',
    intro: 'Cinco sistemas de seguridad de la documentación PVE, convertidos en emergencias simuladas. Lánzalas y observa la reacción de la cabina.',
    steps: [
      { title: 'Fallo de suministro', text: 'Si se va la luz, la cabina desciende automáticamente a la planta inferior. Pruébalo: pulsa “Corte de luz” y observa el descenso controlado.', action: 'power' },
      { title: 'Caída libre o exceso de velocidad', text: 'Los frenos de emergencia bloquean la cabina durante los primeros 5 cm de recorrido. Pulsa “Frenos de emergencia” para ver el bloqueo.', action: 'brake' },
      { title: 'Sobrecarga, alarma y teléfono', text: 'La válvula limitadora de sobrecarga impide mover la cabina por encima de su carga máxima. Además: alarma de emergencia, teléfono en cabina y bloqueo mecánico en cada planta.', action: 'overload' },
      { title: 'Un ascensor, cinco redes', text: 'Prueba también “Alarma + teléfono” y “Bloqueo en planta”. La garantía de la documentación es de 2 años desde la instalación.', action: 'finish' }
    ]
  },
  {
    id: 'acabados', num: '05', kicker: 'Diseño a medida', title: 'Colores y acabados', short: 'Hazlo tuyo',
    duration: '3 min', accent: '#8b5e3c',
    intro: 'La carta Colores 2020 y la ficha PVE37 en 3D: cambia la estructura, el techo y la moqueta vinílica, y enciende la luz interior.',
    steps: [
      { title: 'Estructura: 6 acabados', text: 'Estándar: Blanco y Gris Azulado. Especiales: Gris Perla, Negro Mate, Silver y Bronce. Toca cada muestra y observa cómo cambian pilares y aros.', action: 'structure' },
      { title: 'Techo de cabina', text: 'Aluminio Cepillado o Espejo. El techo también conduce la luz LED interior y ayuda a que la cabina parezca más alta.', action: 'ceiling' },
      { title: 'Moqueta vinílica de alta resistencia', text: 'Metallic, Black y Brown (la ficha PVE37 llama a la trama marrón “Louis Vuitton”). Elige una y mira el suelo en detalle.', action: 'floor' },
      { title: 'Un ascensor con luz propia', text: 'Comprueba el resultado final: panorama 360°, luz LED, ventilación automática y tu combinación favorita. Puedes exportar el modelo 3D en GLB.', action: 'finish' }
    ]
  },
  {
    id: 'modelos', num: '06', kicker: 'Catálogo a escala', title: 'Compara los modelos', short: 'PVE30 · PVE37 · PVE52',
    duration: '3 min', accent: '#5b5bd6',
    intro: 'Los tres ascensores, uno al lado del otro y a escala real. Compara diámetros, capacidades y altura de cabina antes de decidir.',
    steps: [
      { title: 'Tres tamaños, una idea', text: 'A la izquierda PVE30 (Ø 750 mm), en el centro PVE37 (Ø 933 mm) y a la derecha PVE52 (Ø 1316 mm). Los tres comparten cabina de 2007 mm de altura interior.', action: 'compare' },
      { title: 'Capacidad y uso', text: 'PVE30: 159 kg / 1 persona. PVE37: 205 kg / 2 personas, con silla plegable. PVE52: 238 kg / 3 personas y silla de ruedas, con paso libre de 813 mm.', action: 'compare' },
      { title: 'Elige tu favorito', text: 'Pulsa “Probar en el laboratorio” en la ficha de cualquiera de los tres y llévalo al módulo 01 para hacerlo subir y bajar.', action: 'finish' }
    ]
  }
];

export const MODULE_BY_MODE = Object.fromEntries(MODULES.map(m => [m.id, m]));

export const SAFETY = [
  { id: 'power', label: 'Corte de luz', icon: 'bolt', color: '#d99a2b', desc: 'Descenso automático a la planta inferior.' },
  { id: 'brake', label: 'Frenos de emergencia', icon: 'brake', color: '#d7192d', desc: 'Bloqueo en los primeros 5 cm.' },
  { id: 'overload', label: 'Sobrecarga', icon: 'weight', color: '#c2412d', desc: 'Válvula limitadora de sobrecarga.' },
  { id: 'alarm', label: 'Alarma + teléfono', icon: 'bell', color: '#b53232', desc: 'Aviso acústico y comunicación en cabina.' },
  { id: 'lock', label: 'Bloqueo en planta', icon: 'lock', color: '#3c8c6f', desc: 'Anclaje mecánico al llegar a cada piso.' }
];

export const SOURCES = [
  { id: 'pve30', type: 'PDF', docType: 'Dossier', title: 'Dossier PVE30 (750) · 2017', file: 'fuentes/dossier-pve30-2017.pdf', thumb: 'assets/img/fuentes/pve30.webp', meta: '7 páginas · 136 KB', desc: 'Especificaciones del modelo unipersonal, formatos Cabezal/Split, requisitos de instalación y colores.', covers: ['mecanica', 'formatos', 'instalacion', 'seguridad', 'acabados'], color: '#d7192d' },
  { id: 'pve37', type: 'PDF', docType: 'Dossier', title: 'Dossier PVE37 · 2017', file: 'fuentes/dossier-pve37-2017.pdf', thumb: 'assets/img/fuentes/pve37.webp', meta: '12 páginas · 1,3 MB', desc: 'Dossier de dos personas: especificaciones, formatos de vacío, requisitos numerados y galería de acabados.', covers: ['formatos', 'instalacion', 'seguridad', 'acabados'], color: '#d99a2b' },
  { id: 'pve52', type: 'PDF', docType: 'Dossier', title: 'Dossier PVE52 · 2017', file: 'fuentes/dossier-pve52-2017.pdf', thumb: 'assets/img/fuentes/pve52.webp', meta: '12 páginas · 1,0 MB', desc: 'Modelo accesible de tres personas: 238 kg, cabina de 1210 mm, 6 turbinas y requisitos de instalación.', covers: ['mecanica', 'formatos', 'instalacion', 'seguridad', 'acabados'], color: '#3d7fa6' },
  { id: 'ficha37', type: 'PDF', docType: 'Ficha técnica', title: 'Ficha técnica PVE37', file: 'fuentes/ficha-tecnica-pve37.pdf', thumb: 'assets/img/fuentes/ficha37.webp', meta: '2 páginas · 1,2 MB', desc: 'Tabla completa: 2–5 paradas, 15 m de recorrido, opciones de embarque 0°/90°/180°/270° y acabados.', covers: ['mecanica', 'instalacion', 'seguridad', 'acabados', 'modelos'], color: '#d99a2b' },
  { id: 'colores', type: 'PDF', docType: 'Catálogo', title: 'Colores 2020 · A Work of Art Powered by Air', file: 'fuentes/colores-2020.pdf', thumb: 'assets/img/fuentes/colores.webp', meta: '9 páginas · 1,6 MB', desc: 'Carta de personalización: 6 colores de estructura, 3 suelos de moqueta vinílica, 2 techos y fotografía real.', covers: ['acabados'], color: '#8b5e3c' },
  { id: 'plano2', type: 'PDF', docType: 'Plano', title: 'Instalación PVE30 · 2 paradas', file: 'fuentes/plano-pve30-2-paradas.pdf', thumb: 'assets/img/fuentes/plano2.webp', meta: '1 lámina · D-30-3CYL2', desc: 'Sección típica, instalación remota Cabezal, Vista A-A con barrido de puerta de 90° y Detalle A del forjado.', covers: ['instalacion'], color: '#3c8c6f' },
  { id: 'plano3', type: 'PDF', docType: 'Plano', title: 'Instalación PVE30 · 3 paradas', file: 'fuentes/plano-pve30-3-paradas.pdf', thumb: 'assets/img/fuentes/plano3.webp', meta: '1 lámina · D-30-3CYL3', desc: 'Tres niveles, cilindros intermedios a medida, huecos alineados y recorrido máximo de 10 m.', covers: ['instalacion'], color: '#3c8c6f' },
  { id: 'plano4', type: 'PDF', docType: 'Plano', title: 'Instalación PVE30 · 4 paradas', file: 'fuentes/plano-pve30-4-paradas.pdf', thumb: 'assets/img/fuentes/plano4.webp', meta: '1 lámina · D-30-3CYL4', desc: 'Cuatro niveles con tres forjados intermedios, huecos de Ø 810 mm y altura de módulo de 2340 mm.', covers: ['instalacion'], color: '#3c8c6f' },
  { id: 'plano52', type: 'PDF', docType: 'Plano', title: 'Instalación PVE52 · 4 paradas', file: 'fuentes/plano-pve52-4-paradas.pdf', thumb: 'assets/img/fuentes/plano52.webp', meta: '1 lámina · D-T52-H-03 · Rev 0 · 11/15/10', desc: 'Plano D-T52-H-03: sección de 4 paradas en Cabezal (2700 mm al ático) y Split opcional (2450 mm), huecos de Ø 1389 mm, cabina de Ø 1210 mm × 2007 mm y barrido de puerta de 90°.', covers: ['instalacion'], color: '#3c8c6f' },
  { id: 'pve-video', type: 'Vídeo', docType: 'Película', title: 'Ascensores Neumáticos de Vacío PVE', file: 'fuentes/pve-ascensores-unifamiliares.mp4', thumb: 'assets/img/fuentes/pve-video.webp', meta: '2:07 min · 1280×720 · sin locución', desc: 'Recorrido por instalaciones reales con rótulos en pantalla: sin foso ni sala de máquinas, hasta 5 paradas, panorámica 360°, montaje en 2 días y certificación CE.', covers: ['mecanica', 'acabados', 'modelos'], color: '#d7192d',
    mediaNote: 'El análisis de audio (faster-whisper small, en inglés y en español) no reconoce voz inteligible: el contenido llega por rótulos en pantalla. Tiempos aproximados con muestreo de 1 s.',
    onscreen: [
      { t: '0:00–0:02', text: 'Logo animado de PVE.' },
      { t: '0:03–0:04', text: '«FUNCIONAMIENTO POR VACÍO».' },
      { t: '0:05–0:06', text: '«ESTRUCTURA AUTOPORTANTE».' },
      { t: '0:08–0:09', text: '«DISEÑADO PARA EL HOGAR».' },
      { t: '0:17–0:20', text: '«UNA OBRA DE ARTE».' },
      { t: '0:23–0:25', text: '«CON EL PODER DEL AIRE».' },
      { t: '0:34–0:39', text: 'Logotipo PVE grande superpuesto sobre la escena.' },
      { t: '0:46–0:48', text: '«3 TAMAÑOS DISPONIBLES» · «1-3 PERSONAS» (con tres iconos de ocupación).' },
      { t: '0:52–0:55', text: '«SIN FOSO / NI SALA DE MÁQUINAS».' },
      { t: '0:61–0:62', text: '«UN MODELO ACCESIBLE EN SILLA DE RUEDAS».' },
      { t: '0:73–0:78', text: '«DISPONIBLES HASTA EN 5 PARADAS».' },
      { t: '0:80–0:81', text: '«LIMPIA Y RÁPIDA INSTALACIÓN».' },
      { t: '0:82–0:84', text: '«EN TAN SÓLO 2 DÍAS».' },
      { t: '0:91–0:92', text: '«MÁXIMA SEGURIDAD» · «CERTIFICADO CE» (con el logotipo CE).' },
      { t: '0:96–0:99', text: '«MÍNIMO MANTENIMIENTO».' },
      { t: '1:41–1:43', text: '«REVOLUCIONARIA TECNOLOGÍA VACUUM».' },
      { t: '1:45–1:46', text: '«VISIÓN PANORÁMICA 360°».' },
      { t: '1:53–1:54', text: 'Logo animado de PVE.' },
      { t: '2:03–2:05', text: '«MÁS INFORMACIÓN» · «WWW.ASCENSORESNEUMATICOS.ES» · «918 867 539».' }
    ] },
  { id: 'explicacion', type: 'Vídeo', docType: 'Animación', title: '¿Cómo funciona? Explicación con locución en inglés', file: 'fuentes/explicacion-funcionamiento.mp4', thumb: 'assets/img/fuentes/explicacion.webp', meta: '0:22 min · 1280×720 · locución en inglés', desc: 'Animación del principio físico: baja presión arriba, presión atmosférica debajo de la cabina y movimiento por diferencia de presiones. El archivo original dice «en español», pero la locución es en inglés; incluye transcripción, traducción y rótulos.', covers: ['mecanica'], color: '#3d7fa6',
    mediaNote: 'La locución está en inglés. El nombre del archivo original incluye «(en español)», pero la transcripción automática (faster-whisper small) detecta inglés con confianza 1,00; forzando español el resultado pierde coherencia. Texto revisado con la animación; la traducción es orientativa.',
    voice: [
      { t: '0:00–0:08', en: 'Essentially, it\'s a cylinder inside a tube. At the top, the brains, or rather lungs, of the whole outfit.', es: 'Básicamente, es un cilindro dentro de un tubo. Arriba está el cerebro o, más bien, los pulmones de todo el conjunto.' },
      { t: '0:08–0:16', en: 'To go up, air is sucked out of the top section, and the difference in air pressure forces the cylinder with you inside to rise.', es: 'Para subir, se aspira el aire de la parte superior y la diferencia de presión atmosférica empuja hacia arriba el cilindro con usted dentro.' },
      { t: '0:16–0:21', en: 'To come back down, the air pressure balance is restored, and the cabin falls gently under gravity.', es: 'Para bajar, se restablece el equilibrio de presión del aire y la cabina desciende suavemente por gravedad.' }
    ],
    onscreen: [
      { t: '≈ 0:11–0:14', text: '«Under-inflation» junto al tramo azul superior y «Over-inflation» junto al tramo rojo inferior. Marca de agua «Sc» abajo a la derecha; sin subtítulos.' }
    ] }
];

// Carta Colores 2020, p. 2 (Personalización / La empresa) y p. 9 (contactos).
// Transcripción literal de los textos; el catálogo imprime «bién».
export const COMPANY = {
  company: {
    kicker: 'La empresa · Colores 2020, p. 2',
    heading: 'Un ascensor con luz propia',
    quote: 'Lo único que nos importa es TODO. Estar en cada detalle, día tras día, construyendo PVE como la suma del trabajo bién hecho.',
    quoteNote: 'Transcripción literal: el catálogo imprime «bién».',
    text: 'Vivimos en un mundo cambiante y la mejor manera de adaptarnos es evolucionando con él a través de la innovación continua tanto en nuestros productos como en nuestros servicios.',
    source: 'Colores 2020 · p. 2 (La empresa)'
  },
  personalization: {
    kicker: 'Personalización · Colores 2020, p. 2',
    heading: 'Una gama para cada hogar',
    text: 'Sabemos que cada hogar es único y entendemos que elija cada detalle para que su ascensor neumático PVE se adapte e integre con estilo a las características y decoración de su hogar. Por eso ofrecemos una gama de personalización que le permite escoger entre una amplia variedad de colores y acabados.',
    note: 'Contacte con su representante comercial PVE para personalizaciones especiales de colores y acabados fuera de catálogo.',
    source: 'Colores 2020 · p. 2 (Personalización)'
  },
  contacts: [
    {
      region: 'Europa', source: 'Colores 2020 · p. 9',
      lines: ['C/ Primavera 19', '28850, Madrid', 'Spain'],
      phone: '(+34) 918 867 539', phoneHref: '+34918867539',
      web: 'www.ascensoresneumaticos.es', webHref: 'https://www.ascensoresneumaticos.es',
      email: 'info@ascensoresneumaticos.es'
    },
    {
      region: 'USA', source: 'Colores 2020 · p. 9',
      lines: ['12602 NW 115th Avenue', '33178, Miami, FL', 'USA'],
      phone: '(+1) 305 884 1091', phoneHref: '+13058841091',
      web: 'www.vacuumelevators.com', webHref: 'https://www.vacuumelevators.com',
      email: 'info@vacuumelevators.com'
    }
  ]
};

export const QUIZ = [
  {
    q: '¿Qué hace subir a la cabina de un ascensor neumático de vacío?',
    options: ['Un motor eléctrico tira de cables de acero', 'La bomba extrae aire por encima y la presión atmosférica empuja desde abajo', 'Un émbolo hidráulico empuja desde el foso', 'Un contrapeso baja mientras la cabina sube'],
    correct: 1,
    explain: 'La cabina sellada actúa como un pistón: al extraer aire de la cámara superior se genera baja presión y la atmósfera empuja desde abajo.',
    source: 'Dossier PVE30 · pág. 4', module: 'mecanica'
  },
  {
    q: '¿Cuánta altura libre mínima exige el formato Cabezal en la última planta?',
    options: ['2340 mm', '2450 mm', '2700 mm', '3000 mm'],
    correct: 2,
    explain: 'El formato Cabezal necesita 2700 mm en la planta superior. El formato Split reduce la exigencia a 2450 mm. La planta baja requiere 2340 mm.',
    source: 'Dossiers PVE30 / PVE37 / PVE52 · Formatos de vacío', module: 'formatos'
  },
  {
    q: '¿Cuántos tubos de PVC de Ø 110 mm conectan el cilindro con la caja Split en un PVE37?',
    options: ['Uno', 'Dos', 'Tres', 'Ninguno: va por cable'],
    correct: 1,
    explain: 'PVE37 (igual que PVE52) usa dos tubos de PVC de 110 mm. El dossier del PVE30 describe un único tubo de 110 mm.',
    source: 'Dossier PVE37 · pág. 5; Dossier PVE30 · pág. 6', module: 'formatos'
  },
  {
    q: 'PVE52, el modelo accesible: ¿cuál es su carga máxima y su diámetro exterior de cilindro?',
    options: ['205 kg y Ø 933 mm', '238 kg y Ø 1316 mm', '159 kg y Ø 750 mm', '250 kg y Ø 1389 mm'],
    correct: 1,
    explain: 'El PVE52 admite 238 kg (tres personas o silla de ruedas) y tiene 1316 mm de diámetro exterior; 1389 mm es el diámetro del hueco en el forjado.',
    source: 'Dossier PVE52 · pág. 2', module: 'modelos'
  },
  {
    q: 'En caso de caída libre o velocidad excesiva, ¿en cuánto espacio bloquean los frenos de emergencia a la cabina?',
    options: ['En los primeros 5 cm', 'En los primeros 25 cm', 'En el primer metro', 'Solo al llegar a la planta baja'],
    correct: 0,
    explain: 'Los frenos de emergencia bloquean la cabina durante los primeros 5 cm de recorrido. Si falla el suministro eléctrico, la cabina desciende automáticamente a la planta inferior.',
    source: 'Dossiers PVE · apartado Seguridad', module: 'seguridad'
  },
  {
    q: '¿Cuál es la separación mínima entre el borde del hueco del forjado y cualquier pared en un PVE37?',
    options: ['50 mm', '120 mm', '150 mm', '300 mm'],
    correct: 1,
    explain: 'La regla general es 120 mm para PVE30 y PVE37, y 150 mm para PVE52. No es una recomendación: “en ningún caso” puede estar más cerca.',
    source: 'Dossiers PVE37/PVE52 · Requisitos de instalación, punto 4', module: 'instalacion'
  },
  {
    q: '¿Qué modelo permite hasta 5 paradas y 15 m de recorrido máximo según la ficha técnica?',
    options: ['PVE30', 'PVE37', 'PVE52', 'Ninguno: el máximo son 4 paradas'],
    correct: 1,
    explain: 'La ficha técnica del PVE37 indica 2–5 paradas y 15 m de recorrido máximo. Los planos de PVE30 y PVE52 documentan hasta 4 paradas y 10 m.',
    source: 'Ficha técnica PVE37 · pág. 2', module: 'modelos'
  },
  {
    q: '¿Cuál de estos acabados de estructura es ESTÁNDAR según la carta Colores 2020?',
    options: ['Bronce', 'Gris Perla', 'Gris Azulado', 'Negro Mate'],
    correct: 2,
    explain: 'Blanco y Gris Azulado son estándar. Gris Perla, Negro Mate, Silver y Bronce son acabados especiales.',
    source: 'Colores 2020 · pág. 2', module: 'acabados'
  },
  {
    q: '¿Qué tensión y configuración eléctrica requieren estos ascensores?',
    options: ['Trifásica 380 V', 'Monofásica 220 V con línea independiente y toma de tierra', 'Continua 24 V desde la vivienda', 'Monofásica 125 V'],
    correct: 1,
    explain: 'Todos funcionan con alimentación monofásica de 220 V (50/60 Hz) mediante línea independiente con toma de tierra: 25 A en PVE30, 30/25 A en PVE37 y 35 A en PVE52.',
    source: 'Dossiers PVE · Especificaciones / Requisitos eléctricos', module: 'instalacion'
  },
  {
    q: '¿Qué ocurre si se va el suministro eléctrico mientras la cabina está arriba?',
    options: ['Se queda bloqueada donde está hasta que vuelve la luz', 'Desciende automáticamente a la planta inferior', 'Sube hasta la última planta', 'Se abre la puerta y se detiene'],
    correct: 1,
    explain: 'La documentación PVE indica que, en caso de fallo del suministro eléctrico, la cabina desciende automáticamente a la planta inferior.',
    source: 'Dossiers PVE · apartado Seguridad', module: 'seguridad'
  },
  {
    q: 'En los planos de instalación, ¿qué significa el Detalle A?',
    options: ['El cuadro eléctrico de maniobra', 'La configuración del cilindro intermedio atravesando el forjado', 'La unión de la caja Split con la bomba', 'El anclaje de la puerta al suelo'],
    correct: 1,
    explain: 'El Detalle A muestra el cilindro intermedio fabricado a medida atravesando el suelo/techo en cada forjado.',
    source: 'Planos de instalación PVE30 / PVE52 · Detalle A', module: 'instalacion'
  },
  {
    q: '¿Cuál de estas afirmaciones sobre el PVE30 es correcta?',
    options: ['Tiene 2 personas de capacidad y 6 turbinas', 'Tiene 159 kg de carga, Ø 750 mm y 3 turbinas', 'Tiene 238 kg de carga y hueco de Ø 810 mm', 'Necesita foso de 30 cm'],
    correct: 1,
    explain: 'PVE30: 159 kg (una persona), cilindro exterior Ø 750 mm, hueco Ø 810 mm, 3 kW y 3 turbinas. Ningún modelo PVE necesita foso.',
    source: 'Dossier PVE30 · pág. 2', module: 'modelos'
  }
];

export const INSTALL_CHECK = [
  { key: 'lower', label: 'Altura libre en planta baja', value: m => `${m.lowerMin} mm` },
  { key: 'upper', label: 'Altura libre en última planta', value: (m, f) => f === 'cabezal' ? `${m.upperMinHead} mm` : `${m.upperMinSplit} mm` },
  { key: 'hole', label: 'Hueco circular en cada forjado', value: m => 'Ø ' + m.perfDia + ' mm' },
  { key: 'wall', label: 'Separación mínima a pared', value: m => m.wallClear + ' mm' },
  { key: 'align', label: 'Huecos alineados (3 o 4 paradas)', value: () => '100 %' },
  { key: 'anchor', label: 'Punto de anclaje en techo', value: m => m.anchorKg + ' kg' },
  { key: 'access', label: 'Paso de cilindros', value: m => `Ø ${m.accessDia} × ${m.accessLen} mm` },
  { key: 'pipe', label: 'Conexión Split', value: (m, f) => f === 'cabezal' ? 'Integrada en cabezal' : `${m.splitPipes} × PVC Ø 110 mm · máx. ${m.splitMaxDist} m` },
  { key: 'box', label: 'Caja Split (L × F × A)', value: (m, f) => f === 'cabezal' ? 'No aplica' : m.splitBox + ' mm' },
  { key: 'power', label: 'Alimentación eléctrica', value: m => `Monofásica 220 V · ${m.powerKw} kW · ${m.currentA} A` }
];
