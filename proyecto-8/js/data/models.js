// ---------------------------------------------------------------------------
// models.js — metadatos de los 9 modelos GLB, piezas y hotspots.
// Los nombres de nodo dentro del GLB son:
//   part_<pieza>     raíz de cada pieza (se mueve al hacer despiece)
//   spin_<nombre>    subgrupo giratorio
//   mk_<hotspot>     marcador vacío para etiquetas HTML
// ---------------------------------------------------------------------------

export const MODELS_META = {
  s38: {
    machine: 's38', label: 'S38 / S38-S', brand: 'Alberto Sassi', glb: 'models/s38.glb',
    explode: { carcasa: [0, 0.34, -0.12], polea: [-0.44, 0, 0], corona: [0, -0.18, 0.16], tornillo: [0.20, 0.05, 0], motor: [0.08, 0.05, -0.40], freno: [0.04, 0.22, 0.38] },
    parts: ['polea', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 55, D: 400, n: 1500, speed: 0.57 },
  },
  s48: {
    machine: 's48', label: 'S48 / S48-S', brand: 'Alberto Sassi', glb: 'models/s48.glb',
    explode: { carcasa: [0, 0.36, -0.12], polea: [-0.46, 0, 0], corona: [0, -0.19, 0.17], tornillo: [0.22, 0.05, 0], motor: [0.08, 0.05, -0.44], freno: [0.04, 0.24, 0.40] },
    parts: ['polea', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 60, D: 400, n: 1500, speed: 0.52 },
  },
  s58: {
    machine: 's58', label: 'S58 / S58-S', brand: 'Alberto Sassi', glb: 'models/s58.glb',
    explode: { carcasa: [0, 0.38, -0.12], polea: [-0.48, 0, 0], polea2: [0.52, 0, 0], corona: [0, -0.20, 0.18], tornillo: [0.22, 0.06, 0], motor: [0.06, 0.06, -0.46], freno: [0.04, 0.25, 0.42] },
    parts: ['polea', 'polea2', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 39, D: 480, n: 1500, speed: 0.97 },
  },
  lince: {
    machine: 'lince', label: 'Lince', brand: 'Alberto Sassi', glb: 'models/lince.glb',
    explode: { carcasa: [0, 0.34, -0.08], polea: [0, 0.52, 0], corona: [-0.34, -0.02, 0.02], tornillo: [0.36, 0, 0.02], motor: [0, 0.02, 0.48], freno: [0.44, 0.06, 0.06] },
    parts: ['polea', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: ['polea', 'corona'],
    data: { ratio: 37, D: 360, n: 1500, speed: 0.76 },
  },
  fay30: {
    machine: 'fay30', label: 'FAY 30', brand: 'FAYMESA', glb: 'models/fay30.glb',
    explode: { carcasa: [0, 0.32, -0.10], polea: [-0.46, 0, 0], volante: [0.48, 0, 0], corona: [0, -0.19, 0.17], tornillo: [0.20, 0.05, 0], motor: [0.06, 0.05, -0.42], freno: [0.04, 0.22, 0.40] },
    parts: ['polea', 'volante', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 50, D: 400, n: 1500, speed: 0.63 },
  },
  m50p: {
    machine: 'm50', label: 'M50P (con polea)', brand: 'Montanari', glb: 'models/m50p.glb',
    explode: { carcasa: [0, 0.32, -0.10], polea: [-0.52, 0, 0], corona: [0, -0.19, 0.15], tornillo: [0.20, 0.02, 0], motor: [0.48, 0.05, 0], freno: [0, 0.10, 0.42] },
    parts: ['polea', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 53, D: 250, n: 1500, speed: 0.37 },
  },
  m50n: {
    machine: 'm50', label: 'M50N (con tambor)', brand: 'Montanari', glb: 'models/m50n.glb',
    explode: { carcasa: [0, 0.32, -0.10], tambor: [-0.52, 0, 0], corona: [0, -0.19, 0.15], tornillo: [0.20, 0.02, 0], motor: [0.48, 0.05, 0], freno: [0, 0.10, 0.42] },
    parts: ['tambor', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 53, D: 215, n: 1500, drum: true },
  },
  penta: {
    machine: 'penta', label: 'Penta', brand: 'Montanari', glb: 'models/penta.glb',
    explode: { carcasa: [0, 0.38, -0.12], polea: [-0.56, 0, 0], volante: [0.54, 0, 0], corona: [0, -0.22, 0.18], tornillo: [0.24, 0.06, 0], motor: [0.18, 0.06, 0], freno: [0.04, 0.24, 0.44] },
    parts: ['polea', 'volante', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 50, D: 400, n: 1500, speed: 0.63 },
  },
  penta830: {
    machine: 'penta', label: 'Penta 830', brand: 'Montanari', glb: 'models/penta830.glb',
    explode: { carcasa: [0, 0.38, -0.12], polea: [-0.56, 0, 0], volante: [0.54, 0, 0], corona: [0, -0.22, 0.18], tornillo: [0.24, 0.06, 0], motor: [0.18, 0.06, 0], freno: [0.04, 0.24, 0.44] },
    parts: ['polea', 'volante', 'freno', 'corona', 'tornillo', 'motor', 'carcasa'],
    slowAxisY: [],
    data: { ratio: 60, D: 400, n: 1500, speed: 0.52 },
  },
};

// ---------------------------------------------------------------------------
// Piezas: información genérica + matices por modelo
// ---------------------------------------------------------------------------
export const PART_INFO = {
  carcasa: {
    name: 'Carcasa', role: 'Cárter y bancada', icon: 'box', doc: 'manual-sassi-es',
    desc: 'Bloque de fundición que encierra los engranajes, contiene el aceite y se ancla al bastidor o a la bancada del hueco.',
    fn: 'Soporta los ejes y cojinetes, hace de cárter estanco y transmite al bastidor los esfuerzos del izado.',
    data: 'Lleva la placa de características, la mirilla de nivel, los tapones de llenado y vaciado, y el cáncamo de izado.',
    tip: 'Antes de pedir un repuesto hay que anotar el número de serie de la placa (Sassi) o de matrícula punzonado en la carcasa (Montanari).',
  },
  polea: {
    name: 'Polea de tracción', role: 'Eje lento · salida', icon: 'circle-dot', doc: 'manual-sassi-es',
    desc: 'Polea de fundición con gargantas torneadas donde se alojan los cables de tracción (normalmente 4–6 cables).',
    fn: 'Recibe el giro lento y con gran par de la corona y lo convierte en movimiento lineal de los cables: v = π · D · n / (60 · i).',
    data: 'Diámetros típicos: Lince Ø360–600 mm, S38–S58 hasta Ø700 mm, Penta/Penta 830 hasta Ø700 mm.',
    tip: 'Si las gargantas se desgastan hay que sustituir la polea; no se rehacen las gargantas sin autorización del fabricante.',
  },
  polea2: {
    name: 'Polea de desvío', role: 'Segunda polea · S58', icon: 'circle-dot', doc: 'catalogo-sassi',
    desc: 'Segunda polea montada en un pedestal lateral de la bancada en el S58, para ordenar el recorrido de los cables.',
    fn: 'Acompaña a la polea de tracción en instalaciones que necesitan desviar los cables; gira solidaria con el eje lento.',
    data: 'En el catálogo Sassi aparece junto a las bancadas de desvío; los modelos 3D la muestran en el lado opuesto a la polea principal.',
    tip: 'Es una pieza del S58: los S38 y S48 del aula solo llevan una polea.',
  },
  tambor: {
    name: 'Tambor de enrollamiento', role: 'Alternativa a la polea · M50N', icon: 'drum', doc: 'ficha-m50',
    desc: 'En la variante M50N el eje lento lleva un tambor con una garganta en lugar de la polea.',
    fn: 'Enrolla y desenrolla directamente el cable de acero del montacargas (sin contrapeso).',
    data: 'Tambor estándar Ø215 mm, 1 garganta, cuerda de Ø6 mm y 19 m de recorrido.',
    tip: 'Con tambor sin contrapeso el manual Montanari pide 10 carreras de prueba con la cabina vacía antes de la puesta en servicio.',
  },
  corona: {
    name: 'Corona', role: 'Rueda dentada · eje lento', icon: 'gear', doc: 'manual-sassi-es',
    desc: 'Gran rueda dentada de bronce, solidaria al eje lento, que engrana con el tornillo sinfín (o con el piñón, en el M50).',
    fn: 'Convierte el giro rápido del sinfín en un giro lento y multiplica el par. Cada vuelta completa del sinfín hace avanzar la corona un solo diente.',
    data: 'Radio de corona (para medir el juego radial en Sassi): S38 130 mm · S48 140 mm · S58 160 mm.',
    tip: 'El juego radial entre sinfín y corona se revisa cada 3.000 h o una vez al año; en Sassi no debe superar 0,3 mm.',
  },
  tornillo: {
    name: 'Tornillo sinfín', role: 'Eje rápido · ataque', icon: 'worm', doc: 'manual-sassi-es',
    desc: 'Eje con rosca helicoidal (sinfín) que engrana con los dientes de la corona. Va siempre bañado en aceite.',
    fn: 'Recibe el giro del motor y lo transmite a la corona con una reducción enorme en una sola etapa.',
    data: 'Es el eje rápido: gira i veces por cada vuelta de la polea (por ejemplo 55 vueltas en el S38 con relación 1/55).',
    tip: 'La corona no puede arrastrar al sinfín: por eso el reductor no se mueve a mano si no se abre el freno y se usa el volante.',
  },
  motor: {
    name: 'Motor eléctrico', role: 'Accionamiento', icon: 'bolt', doc: 'ficha-s38',
    desc: 'Motor trifásico asíncrono (4/16 o 6/24 polos) o con regulación VVVF, acoplado por brida al eje rápido.',
    fn: 'Entrega el par de accionamiento; el ventilador trasero refrigera la carcasa y la caja de bornes aloja las conexiones.',
    data: 'Escalas de potencia: S38 4,0–5,5 kW (4/16) · S48 3,5–7,3 kW · S58 4,0–11,0 kW (VVVF hasta 19,1 kW).',
    tip: 'Los termistores del motor van a los bornes 5 y 6: en Sassi no deben superar 5 V y en Montanari (PTC) 2,5 V.',
  },
  freno: {
    name: 'Freno electromagnético', role: 'Seguridad · normalmente cerrado', icon: 'octagon', doc: 'manual-sassi-es',
    desc: 'Freno de zapatas con tambor sobre el eje rápido: dos zapatas con forro de fricción apretadas por resortes.',
    fn: 'Sin tensión, el resorte cierra las zapatas sobre el tambor y sujeta la cabina. Con el electroimán alimentado, las zapatas se abren y el eje gira.',
    data: 'Forro mínimo: 2,5 mm (Sassi) o 2 mm (FAY 30 y Montanari). En M50P: Intorq BFK454-10, 205 V DC, 33 W; en M50N: Warner 5UV005A75P2, 24 V DC, 20 W.',
    tip: 'Ante un corte de corriente el freno se cierra solo: por eso es un componente de seguridad.',
  },
  volante: {
    name: 'Volante de maniobra', role: 'Accionamiento manual', icon: 'life-buoy', doc: 'manual-sassi-es',
    desc: 'Volante manual (naranja en el FAY 30, amarillo en el Penta) acoplado al eje rápido o lento.',
    fn: 'Permite girar la máquina a mano para engrasar la corona antes del primer arranque o para nivelar la cabina en una emergencia.',
    data: 'Para moverlo hay que abrir antes las zapatas con la palanca de freno; en el Penta/Penta 830 el primer arranque se hace con una vuelta completa de volante.',
    tip: 'No se usa nunca para mover la cabina si los paracaídas están activados.',
  },
};

// Matices por modelo (nombre, texto o datos propios)
export const PART_OVERRIDES = {
  m50p: {
    tornillo: {
      name: 'Piñón de ataque', role: 'Eje rápido · etapa paralela', doc: 'ficha-m50',
      desc: 'En el M50 la reducción se hace con un piñón de dientes rectos solidario al eje del motor, no con un tornillo sinfín.',
      fn: 'Engrana con la corona para reducir las 1.500 rpm del motor a 1/53 o 1/41 vueltas por minuto en el eje lento.',
      data: 'Relaciones 1/53 y 1/41 · par 210 Nm · rendimiento 0,56–0,57 a 1500 rpm.',
      tip: 'Es un montacargas: la ficha del M50 no debe usarse para ascensores de pasajeros.',
    },
    polea: {
      name: 'Polea 1:1', doc: 'ficha-m50',
      data: 'Instalación 1:1 con VVVF y motor de 4 polos (1500 rpm): Ø250 → 0,37 m/s y 274 kg de carga descompensada.',
    },
  },
  m50n: {
    tambor: { doc: 'ficha-m50' },
    polea: { name: 'Tambor de enrollamiento' },
    tornillo: {
      name: 'Piñón de ataque', role: 'Eje rápido · etapa paralela', doc: 'ficha-m50',
      desc: 'Piñón de dientes rectos que engrana con la corona; en el M50 la reducción no es por tornillo sinfín.',
      fn: 'Transmite el giro del motor a la corona con relación 1/53 o 1/41 y par de 210 Nm.',
      data: 'Con tambor Ø215 mm y 1/53: 0,32 m/s y 146 kg de fuerza de tiro (1,1 kW a 1500 rpm).',
      tip: 'Con 0,75 kW y 1000 rpm baja a 0,21 m/s y 139 kg.',
    },
  },
  fay30: {
    polea: { name: 'Polea de tracción', desc: 'Polea de fundición pintada en crema con 4 gargantas torneadas, característica de los FAY clásicos.', tip: 'La correa de izado del reductor se pasa bajo las zapatas de freno y por detrás de la tapa de rodamiento, con una cadena de seguridad.' },
    volante: { doc: 'ficha-fay30', desc: 'Volante de maniobra naranja de 5 radios, acoplado al eje lento.' },
  },
  lince: {
    polea: { name: 'Polea de eje vertical', desc: 'Polea plana montada horizontalmente sobre la carcasa: el Lince es un reductor compacto para máquinas sin cuarto de máquinas.', tip: 'Al girar alrededor del eje vertical, la polea queda arriba y deja el reductor muy cerca del hueco.' },
    freno: { name: 'Freno de zapata sobre tambor', desc: 'Dos zapatas curvas abrazando un tambor bajo la polea, con electroimán y palanca de liberación con bola roja.' },
    motor: { name: 'Motor con ventilador frontal', desc: 'Motor integrado en la carcasa; el ventilador y su rejilla quedan en la cara frontal.' },
  },
};

export function getPartInfo(modelId, partId) {
  const base = PART_INFO[partId];
  if (!base) return { name: partId, role: '', desc: '', fn: '', data: '', tip: '', icon: 'box', doc: '' };
  return { ...base, ...(PART_OVERRIDES[modelId] && PART_OVERRIDES[modelId][partId] || {}) };
}

// ---------------------------------------------------------------------------
// Hotspots (marcadores mk_* incrustados en cada GLB)
// ---------------------------------------------------------------------------
export const HOTSPOT_BASE = {
  mk_placa: { piece: 'carcasa', priority: 0, title: 'Placa de características', text: 'Modelo, número de serie y relación de reducción. Sassi pide el número de serie para cualquier repuesto; Montanari lo llama número de matrícula y va punzonado en la carcasa.', doc: 'manual-sassi-es' },
  mk_nivel: { piece: 'carcasa', priority: 0, title: 'Mirilla de nivel', text: 'El aceite debe llegar a la mitad de la mirilla. Etiqueta verde = aceite mineral; etiqueta roja = aceite sintético. Nunca se mezclan.', doc: 'manual-sassi-es' },
  mk_llenado: { piece: 'carcasa', priority: 0, title: 'Tapón de llenado', text: 'Boca de llenado. En las pruebas de puesta en marcha de Sassi se deja abierto para comprobar que no sale humo. En Penta solo se usa el tapón de carga: no tocar el tapón rojo de desahogo.', doc: 'manual-sassi-es' },
  mk_vaciado: { piece: 'carcasa', priority: 0, title: 'Tapón de vaciado', text: 'En la base del cárter. Con la máquina parada se desenrosca y se deja salir todo el aceite.', doc: 'manual-sassi-es' },
  mk_carcasa: { piece: 'carcasa', priority: 0, title: 'Carcasa', text: 'Cárter de fundición: aloja el sinfín y la corona, contiene el aceite y se ancla al bastidor.', doc: 'manual-sassi-es' },
  mk_polea: { piece: 'polea', priority: 1, title: 'Polea de tracción', text: 'Recibe el giro lento del eje de la corona y guía los cables en sus gargantas.', doc: 'manual-sassi-es' },
  mk_polea2: { piece: 'polea2', priority: 1, title: 'Polea de desvío', text: 'Segunda polea del S58, sujeta al pedestal lateral de la bancada.', doc: 'catalogo-sassi' },
  mk_tambor: { piece: 'tambor', priority: 1, title: 'Tambor de enrollamiento', text: 'Tambor Ø215 mm de una garganta para cuerda de Ø6 mm; 19 m de recorrido.', doc: 'ficha-m50' },
  mk_corona: { piece: 'corona', priority: 1, title: 'Corona', text: 'Rueda de bronce que engrana con el sinfín: una vuelta del sinfín avanza un solo diente.', doc: 'manual-sassi-es' },
  mk_tornillo: { piece: 'tornillo', priority: 1, title: 'Tornillo sinfín', text: 'Eje rápido unido al motor; gira muchas vueltas por cada vuelta de la corona.', doc: 'manual-sassi-es' },
  mk_motor: { piece: 'motor', priority: 1, title: 'Motor eléctrico', text: 'Trifásico de 4/16 o 6/24 polos, o regulado con VVVF.', doc: 'ficha-s38' },
  mk_cuadro: { piece: 'motor', priority: 0, title: 'Caja de bornes', text: 'Conexiones del motor, del ventilador (220 V monofásico) y de los termistores (bornes 5 y 6; máx. 5 V en Sassi, 2,5 V en PTC Montanari).', doc: 'manual-sassi-es' },
  mk_freno: { piece: 'freno', priority: 1, title: 'Freno electromagnético', text: 'Normalmente cerrado: sin tensión, los resortes aprietan las zapatas contra el tambor y sujetan la carga.', doc: 'manual-sassi-es' },
  mk_zapata: { piece: 'freno', priority: 0, title: 'Zapatas de frenado', text: 'Forro de fricción: se sustituye por debajo de 2,5 mm (Sassi) o 2 mm (FAY 30 y Montanari).', doc: 'manual-sassi-es' },
  mk_palanca: { piece: 'freno', priority: 0, title: 'Palanca de liberación manual', text: 'Abre las zapatas a mano durante la maniobra de emergencia con el volante. Lleva una bola roja para identificarla.', doc: 'manual-sassi-es' },
  mk_ventilador: { piece: 'motor', priority: 0, title: 'Ventilador de refrigeración', text: 'Refrigera el motor; se alimenta a 220 V monofásicos (bornes 1 y 2 en Sassi).', doc: 'manual-sassi-es' },
  mk_volante: { piece: 'volante', priority: 1, title: 'Volante de maniobra', text: 'Mueve el reductor a mano con el freno abierto: engrase previo o maniobra de emergencia.', doc: 'manual-sassi-es' },
};

// Overrides de hotspots por modelo (título/texto/pieza propios)
export const HOTSPOT_OVERRIDES = {
  m50p: {
    mk_tornillo: { title: 'Piñón de ataque', text: 'En el M50 la reducción es por piñón y corona (ejes paralelos), no por tornillo sinfín.', doc: 'ficha-m50' },
    mk_polea: { title: 'Polea 1:1', text: 'Polea para instalación 1:1 con VVVF; el montacargas no lleva contrapeso.', doc: 'ficha-m50' },
  },
  m50n: {
    mk_tornillo: { title: 'Piñón de ataque', text: 'En el M50 la reducción es por piñón y corona (ejes paralelos), no por tornillo sinfín.', doc: 'ficha-m50' },
  },
  lince: {
    mk_placa: { piece: 'carcasa' },
    mk_polea: { title: 'Polea de eje vertical', text: 'Polea horizontal montada sobre la carcasa: el Lince es un reductor compacto sin cuarto de máquinas.', doc: 'ficha-lince' },
    mk_ventilador: { title: 'Rejilla y ventilador frontal', text: 'El ventilador ocupa la cara frontal de la carcasa y refrigera el motor integrado.', doc: 'ficha-lince' },
    mk_palanca: { doc: 'manual-sassi-es' },
  },
  fay30: {
    mk_volante: { title: 'Volante de maniobra', text: 'Volante naranja de 5 radios acoplado al eje lento.', doc: 'ficha-fay30' },
    mk_polea: { title: 'Polea de tracción (crema)', text: 'Polea de 4 gargantas, pintada en crema, con su cubierta lateral.', doc: 'ficha-fay30' },
  },
  penta: {
    mk_volante: { title: 'Volante de maniobra', text: 'Volante amarillo del Penta; para el primer arranque se da una vuelta completa a la polea con él.', doc: 'manual-montanari' },
    mk_motor: { title: 'Motor sobre la tapa', text: 'Motor acoplado en la parte superior del Penta. El manual Montanari cubre Penta (3 L de aceite) y Penta 830 (6 L).', doc: 'manual-montanari' },
  },
  penta830: {
    mk_volante: { title: 'Volante de maniobra', text: 'Volante amarillo; el Penta 830 pesa 400 kg y lleva 6 L de aceite.', doc: 'manual-montanari' },
    mk_placa: { doc: 'manual-montanari' },
  },
};

export function getHotspot(modelId, mkName) {
  const base = HOTSPOT_BASE[mkName];
  if (!base) return { piece: 'carcasa', priority: 0, title: mkName.replace('mk_', ''), text: '', doc: '' };
  const ov = (HOTSPOT_OVERRIDES[modelId] && HOTSPOT_OVERRIDES[modelId][mkName]) || {};
  return { ...base, ...ov };
}
