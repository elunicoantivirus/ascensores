// ---------------------------------------------------------------------------
// machines.js — Las 7 máquinas del aula (9 modelos 3D) con datos verificados
// en los PDF de MAQUINAS/. Cada fila de especificaciones indica su documento.
// ---------------------------------------------------------------------------
export const MACHINES = [
  // ======================================================================= S38
  {
    id: 's38', brandId: 'sassi', brand: 'Alberto Sassi', name: 'S38 · S38-S', short: 'S38',
    models: ['s38'], model: 's38',
    tagline: 'El reductor de tornillo sinfín de referencia de Sassi: 3.000 kg en el S38 y 3.300 kg en el S38-S.',
    intro: 'Reductor de tornillo sinfín con polea de tracción y freno electromagnético sobre el eje rápido. Es el modelo más ligero de la gama Sassi del aula y la mejor puerta de entrada para entender la anatomía de un reductor de ascensor: polea a un lado, motor al otro y corona de bronce dentro del cárter.',
    tags: ['Tornillo sinfín', '3.000 / 3.300 kg', 'Aceite 3,5 L', 'Radio corona 130 mm'],
    quick: [
      { label: 'Carga estática', value: '3.000 / 3.300 kg' },
      { label: 'Relaciones', value: '1/71 · 1/55 · 1/45 · 2/57' },
      { label: 'Velocidad', value: '0,39–1,93 m/s' },
      { label: 'Aceite', value: '3,5 L' },
    ],
    specs: [
      {
        title: 'Datos de la ficha', doc: 'ficha-s38', rows: [
          ['Carga estática máxima', '3.000 kg (S38) · 3.300 kg (S38-S)', 'ficha-s38'],
          ['Relaciones de reducción', '1/71 · 1/55 · 1/45 · 2/57', 'ficha-s38'],
          ['Potencia con motor 4/16 polos', '4,0–5,5 kW', 'ficha-s38'],
          ['Potencia con motor 6/24 polos', '2,9–3,3 kW', 'ficha-s38'],
          ['Potencia con VVVF y 4 polos', '3,3–7,3 kW', 'ficha-s38'],
          ['Momento de inercia J', '0,010 kgm²', 'ficha-s38'],
          ['Capacidad de aceite', '3,5 L', 'ficha-s38'],
          ['Velocidad', '0,39–1,93 m/s', 'catalogo-sassi'],
          ['Polea', 'Ø360–700 mm (máx. Ø700)', 'catalogo-sassi'],
        ],
      },
      {
        title: 'Cotas del plano S38 (mm) · PDF p. 1', doc: 'plano-s38', rows: [
          ['Plano', '«Layout Ingombri ed interassi fori di fissaggio argano S38» · A3 1:6 · 01/06/17, rev. 23/03/2017 · ruta: «S38 con corpo rinforzato (figurino)»', 'plano-s38'],
          ['Planta · base y taladros', 'Base 320 × 280 mm · entre taladros 260 × 240 mm · 4 taladros Ø25 mm («Ø25 n°4 fori»)', 'plano-s38'],
          ['Planta · polea y conjunto', 'Ancho de polea 75 mm · polea de referencia Ø400 mm · longitud total 746 mm', 'plano-s38'],
          ['Alzado lateral · conjunto', 'Longitud 665 mm · altura total 677 mm · polea representada Ø520 mm', 'plano-s38'],
          ['Alzado lateral · cuerpo', '380 mm de altura del cuerpo · 318 mm del eje al extremo superior · 290 mm del eje a la base · 43 mm de patas · 60 mm de saliente inferior', 'plano-s38'],
          ['Alzado frontal', 'Ancho de la vista 448 mm · altura total 779 mm · 189,5 mm · 160 mm · patas de 12 mm y 40 mm', 'plano-s38'],
        ],
      },
      {
        title: 'Cotas del plano S38-S (mm) · PDF p. 1', doc: 'plano-s38s', rows: [
          ['Plano', 'Cajetín «Tipo macchina S38S» · 16/11/15 · F. Gioffredi', 'plano-s38s'],
          ['Planta · base y taladros', 'Base 320 × 280 mm · entre taladros 260 × 240 mm · 4 taladros Ø24,8 mm («Ø24,8 n°4 holes») · 60 mm del borde a la línea de taladros', 'plano-s38s'],
          ['Planta · polea y conjunto', 'Longitud total 746 mm · polea Ø400 mm · ancho de polea 105 mm', 'plano-s38s'],
          ['Alzado frontal · conjunto', 'Ancho 533 mm · altura total 779 mm · 297 mm por encima del eje · 380 mm del eje a la base', 'plano-s38s'],
          ['Alzado frontal · cuerpo y patas', 'Cotas verticales 130 mm y 160 mm · patas de 43 mm de altura · cotas horizontales 95 mm, 204,5 mm y 299 mm · patas de 12 mm y 39 mm', 'plano-s38s'],
          ['Vista lateral', '318 mm de la parte superior del freno al eje · 484 mm · polea máxima Ø700 mm («Ø700 max»)', 'plano-s38s'],
        ],
      },
      {
        title: 'Manipulación y mantenimiento', doc: 'manual-sassi-es', rows: [
          ['Peso con motor y sin polea', '192 kg (S38, motor 5,5 kW) · 199 kg (S38-S, motor 5,5 kW)', 'manual-sassi-es'],
          ['Radio de la corona (para medir el juego)', '130 mm', 'manual-sassi-es'],
          ['Juego radial sinfín-corona máximo', '0,3 mm · revisar cada 3.000 h o al menos 1 vez al año', 'manual-sassi-es'],
          ['Espesor mínimo del forro de zapatas', '2,5 mm', 'manual-sassi-es'],
          ['Cojinete de soporte del eje lento', 'Engrasado de por vida (sin mantenimiento)', 'manual-sassi-es'],
          ['Suministro de aceite', 'Se suministra con el aceite incluido en el cárter', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Izado y colocación en bastidor (PDF pp. 9–10)', doc: 'manual-sassi-es', rows: [
          ['Conjunto de izado', 'Dos correas con dos argollas unidas en alto a un mismo punto + una cadena de gancho como tercer vínculo (S38/S38-S y S48/S48-S)', 'manual-sassi-es'],
          ['Colocación de las correas', 'Parte posterior: bajo la tapa posterior de rodamiento. Parte delantera: bajo las zapatas de freno, más allá de los tornillos de fijación del vástago, por el lado del volante', 'manual-sassi-es'],
          ['Longitudes (tabla del manual)', 'Correa con dos argollas (1) L = 102 mm · cadena de gancho L = 44 mm · correa con dos argollas (2) L = 90 mm', 'manual-sassi-es'],
          ['Características de la correa', 'Ancho 50 mm · carga máxima lineal 1.000 kg · carga máxima oblicua 600 kg · coeficiente de seguridad 6 · poliéster 100 %', 'manual-sassi-es'],
          ['Equilibrio y eje prolongado', 'Regular la longitud de las dos correas para un izado horizontal equilibrado; con eje prolongado, usar una prolongación para anclar a la silleta de la polea', 'manual-sassi-es'],
          ['Conservación', 'Mantener los reductores en lugares limpios y bien protegidos de cuerpos extraños, polvo y humedad (nota al pie de la tabla de pesos)', 'manual-sassi-es'],
          ['Colocación en 3 apoyos', 'Mantener el eje lento horizontal cuando la polea trabaja en tracción, compensando las deformaciones del bastidor. Los puntos 1 y 2 (los más cercanos a la polea) soportan y comparten la carga; el punto 3 solo nivela y no recibe esfuerzo', 'manual-sassi-es'],
          ['Punto 1 y holgura previa', 'Si hay luz entre la pata y la UPN (p. ej. 0,5 mm), suplementar con chapas. Sujetar el punto 1 con 2 tornillos', 'manual-sassi-es'],
          ['Punto 2', 'Comprobar ≈0,2 mm de holgura sobre la UPN (grosor de una hoja de papel) o que se mueve a mano sin esfuerzo y sin exceso de holgura; después sujetar con 2 tornillos', 'manual-sassi-es'],
          ['Punto 3', 'Verificar (y suplementar si hace falta) después de fijar 1 y 2; sujetar con 2 tornillos con una fuerza más suave que en 1 y 2', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Conexión eléctrica y termocontacto (PDF pp. 14–17)', doc: 'manual-sassi-es', rows: [
          ['Alimentación y motores', 'Red trifásica L1, L2, L3. Esquemas para motores AC2/AC2VV (dos velocidades, estrella o triángulo) y AC1/AC1VVVF (una polaridad, estrella o triángulo-estrella)', 'manual-sassi-es'],
          ['Ventilador', '220 V monofásico en los bornes 1 y 2 (si el motor lo lleva); en AC1, condensador del ventilador suplementario en los bornes 3 y 4', 'manual-sassi-es'],
          ['Bornes de velocidad', 'AC2/AC2VV: baja 1U1, 1V1, 1W1 (centro estrella 1U2, 1V2, 1W2) y alta 2U1, 2V1, 2W1 (centro estrella 2U2, 2V2, 2W2). AC1/AC1VVVF: U1, V1, W1 (centro estrella U2, V2, W2) o U1-W2, V1-U2, W1-V2 en triángulo-estrella', 'manual-sassi-es'],
          ['Termistores y termocontacto', 'Termistores del motor en los bornes 5 y 6, con amplificador especial entre cuadro de maniobra y bornes (sin él no hay protección térmica). El esquema incluye el termocontacto (230 V CA, 1 A)', 'manual-sassi-es'],
          ['Amplificador', 'Alimentación 180–245 V · 40–60 Hz · contacto de cambio 6 A, 220–380 V · tensión máxima en bornes 5 y 6: 5 V (superarla quema el termistor)', 'manual-sassi-es'],
          ['Freno', 'Conectar el freno comprobando que la tensión de entrada coincide con la indicada en la etiqueta del electroimán', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Declaración de incorporación · cuasi máquina (PDF p. 8)', doc: 'manual-sassi-es', rows: [
          ['Modelos incluidos', 'S38, S38-S, S48, S48-S y S58-S (reductores con y sin motor específicos para ascensores y montacargas)', 'manual-sassi-es'],
          ['Fabricante', 'ALBERTO SASSI ESPAÑA S.L. · Polígono Industrial de Guarnizo, parcela 83 A · 39611 Guarnizo (Cantabria), España', 'manual-sassi-es'],
          ['Directivas y expediente', '2014/33/UE (ascensores) · 2014/30/UE (compatibilidad electromagnética) · 2006/42/CE (máquinas), con documentación técnica conforme al Anexo VII B', 'manual-sassi-es'],
          ['Normas del reductor y del freno', 'Reductor: EN 81-20 y EN 81-50 (prevalece el certificado de calidad del equipo con su nº de serie). Freno electromagnético: EN 81-20, EN 81-50, EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Normas del motor', 'Asíncrono trifásico de 1 o 2 polaridades: EN 60034-1, EN 60034-2, EN 60034-5, EN 60034-8, EN 60204-1, EN 60034-9 y EN 60034-14 (vibraciones/ruido) y normas CEM EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Condición de uso', 'La cuasi máquina solo se incorpora a otra maquinaria (conjunto final); el conjunto no puede ponerse en marcha mientras no cumpla la Directiva 2006/42/CE y las normas correspondientes. El fabricante transmitirá por vía electrónica la información pertinente a las autoridades nacionales si lo solicitan', 'manual-sassi-es'],
        ],
      },
    ],
    notes: [
      'Se suministra con aceite en el cárter; aun así hay que comprobar que llega a la mitad de la mirilla antes de arrancar.',
      'Existe la variante de eje prolongado (450 o 600 mm entre centros, 2.300 kg) y la instalación 1:1 sin contrapeso a 0,63 m/s con regulación VF (catálogo, p. 6).',
      'El freno DF es un accesorio de seguridad opcional para este modelo.',
      'Las cotas de los planos S38 y S38-S son las de los planos originales (mm); el modelo 3D no se ha reescalado a esas medidas y sigue siendo esquemático.',
      'La declaración de incorporación del manual (PDF p. 8) incluye al S38 y al S38-S; para el izado, el manual asigna correas de 102 mm y 90 mm más una cadena de 44 mm.',
    ],
    docs: ['ficha-s38', 'plano-s38', 'plano-s38s', 'manual-sassi-es', 'catalogo-sassi'],
    variants: [{ model: 's38', label: 'S38 / S38-S', sub: '3.000 / 3.300 kg · 3,5 L' }],
    chooser: { loadKg: 3000, loadText: '3.000 kg (S38) / 3.300 kg (S38-S)' },
  },
  // ======================================================================= S48
  {
    id: 's48', brandId: 'sassi', brand: 'Alberto Sassi', name: 'S48 · S48-S', short: 'S48',
    models: ['s48'], model: 's48',
    tagline: 'El escalón intermedio de Sassi: 3.100 y 3.400 kg con relaciones 1/60, 1/47, 2/71 y 3/56.',
    intro: 'Mismo esquema que el S38 (sinfín, corona, polea, freno sobre el eje rápido y motor por detrás) pero con cárter y corona más grandes. En el aula no hay ficha independiente del S48: todos sus datos vienen del catálogo y del manual común S38/S48/S58, y sus proporciones del plano S48_dq.',
    tags: ['Tornillo sinfín', '3.100 / 3.400 kg', 'Aceite 3,6 L', 'Radio corona 140 mm'],
    quick: [
      { label: 'Carga estática', value: '3.100 / 3.400 kg' },
      { label: 'Relaciones', value: '1/60 · 1/47 · 2/71 · 3/56' },
      { label: 'Velocidad', value: '0,52–2,94 m/s' },
      { label: 'Aceite', value: '3,6 L' },
    ],
    specs: [
      {
        title: 'Datos del catálogo', doc: 'catalogo-sassi', rows: [
          ['Carga estática máxima', '3.100 kg (S48) · 3.400 kg (S48-S)', 'catalogo-sassi'],
          ['Relaciones de reducción', '1/60 · 1/47 · 2/71 · 3/56', 'catalogo-sassi'],
          ['Potencia con motor 4/16 polos', '3,5–7,3 kW', 'catalogo-sassi'],
          ['Potencia con motor 6/24 polos', '2,9–4,0 kW', 'catalogo-sassi'],
          ['Potencia con VVVF y 4 polos', '3,3–11,4 kW', 'catalogo-sassi'],
          ['Momento de inercia J', '0,011 kgm²', 'catalogo-sassi'],
          ['Capacidad de aceite', '3,6 L', 'catalogo-sassi'],
          ['Velocidad', '0,52–2,94 m/s', 'catalogo-sassi'],
        ],
      },
      {
        title: 'Manipulación y mantenimiento', doc: 'manual-sassi-es', rows: [
          ['Peso con motor y sin polea', '243 kg (S48, motor 7,3 kW) · 252 kg (S48-S, motor 7,3 kW)', 'manual-sassi-es'],
          ['Radio de la corona (para medir el juego)', '140 mm', 'manual-sassi-es'],
          ['Juego radial sinfín-corona máximo', '0,3 mm · revisar cada 3.000 h o al menos 1 vez al año', 'manual-sassi-es'],
          ['Espesor mínimo del forro de zapatas', '2,5 mm', 'manual-sassi-es'],
          ['Suministro de aceite', 'Se suministra con el aceite incluido en el cárter', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Cotas del plano S48 (mm) · PDF p. 1', doc: 'plano-s48', rows: [
          ['Plano', '«S48 Dimensional layout and distances fixing holes» · A3 1:6 · 08/10/14, rev. 23/03/2017 · FG · ruta: «S48 - (S38 ingrandito con int. fori MF48) (2016)\\Studio S48 (S38 ingrandito) int. fori MF48»', 'plano-s48'],
          ['Planta · base y taladros', 'Base 390 × 280 mm · entre taladros 330 × 230 mm · 4 taladros Ø25 mm («Ø25 4 holes»)', 'plano-s48'],
          ['Planta · polea y conjunto', 'Polea Ø400 mm · ancho de polea L = 75 o 105 mm («Sheave L=75/105») · longitud total 872 mm', 'plano-s48'],
          ['Alzado · conjunto', 'Altura total 687 mm · longitud 790 mm · ancho de la vista 465 mm · 312 mm y 300 mm respecto al eje · 160 mm del eje a la base', 'plano-s48'],
          ['Alzado · patas y cota A', 'Patas de 43 mm y 60 mm · 45 mm · cota A = 198,5 mm con polea L = 75 mm / 205,5 mm con polea L = 105 mm', 'plano-s48'],
        ],
      },
      {
        title: 'Izado y colocación en bastidor (PDF pp. 9–10)', doc: 'manual-sassi-es', rows: [
          ['Conjunto de izado', 'Dos correas con dos argollas unidas en alto a un mismo punto + una cadena de gancho como tercer vínculo (S38/S38-S y S48/S48-S)', 'manual-sassi-es'],
          ['Colocación de las correas', 'Parte posterior: bajo la tapa posterior de rodamiento. Parte delantera: bajo las zapatas de freno, más allá de los tornillos de fijación del vástago, por el lado del volante', 'manual-sassi-es'],
          ['Longitudes (tabla del manual)', 'Correa con dos argollas (1) L = 102 mm · cadena de gancho L = 44 mm · correa con dos argollas (2) L = 90 mm', 'manual-sassi-es'],
          ['Características de la correa', 'Ancho 50 mm · carga máxima lineal 1.000 kg · carga máxima oblicua 600 kg · coeficiente de seguridad 6 · poliéster 100 %', 'manual-sassi-es'],
          ['Equilibrio y eje prolongado', 'Regular la longitud de las dos correas para un izado horizontal equilibrado; con eje prolongado, usar una prolongación para anclar a la silleta de la polea', 'manual-sassi-es'],
          ['Colocación en 3 apoyos', 'Mantener el eje lento horizontal cuando la polea trabaja en tracción, compensando las deformaciones del bastidor. Los puntos 1 y 2 (los más cercanos a la polea) soportan y comparten la carga; el punto 3 solo nivela y no recibe esfuerzo', 'manual-sassi-es'],
          ['Punto 1 y holgura previa', 'Si hay luz entre la pata y la UPN (p. ej. 0,5 mm), suplementar con chapas. Sujetar el punto 1 con 2 tornillos', 'manual-sassi-es'],
          ['Punto 2', 'Comprobar ≈0,2 mm de holgura sobre la UPN (grosor de una hoja de papel) o que se mueve a mano sin esfuerzo y sin exceso de holgura; después sujetar con 2 tornillos', 'manual-sassi-es'],
          ['Punto 3', 'Verificar (y suplementar si hace falta) después de fijar 1 y 2; sujetar con 2 tornillos con una fuerza más suave que en 1 y 2', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Conexión eléctrica y termocontacto (PDF pp. 14–17)', doc: 'manual-sassi-es', rows: [
          ['Alimentación y motores', 'Red trifásica L1, L2, L3. Esquemas para motores AC2/AC2VV (dos velocidades, estrella o triángulo) y AC1/AC1VVVF (una polaridad, estrella o triángulo-estrella)', 'manual-sassi-es'],
          ['Ventilador', '220 V monofásico en los bornes 1 y 2 (si el motor lo lleva); en AC1, condensador del ventilador suplementario en los bornes 3 y 4', 'manual-sassi-es'],
          ['Bornes de velocidad', 'AC2/AC2VV: baja 1U1, 1V1, 1W1 (centro estrella 1U2, 1V2, 1W2) y alta 2U1, 2V1, 2W1 (centro estrella 2U2, 2V2, 2W2). AC1/AC1VVVF: U1, V1, W1 (centro estrella U2, V2, W2) o U1-W2, V1-U2, W1-V2 en triángulo-estrella', 'manual-sassi-es'],
          ['Termistores y termocontacto', 'Termistores del motor en los bornes 5 y 6, con amplificador especial entre cuadro de maniobra y bornes (sin él no hay protección térmica). El esquema incluye el termocontacto (230 V CA, 1 A)', 'manual-sassi-es'],
          ['Amplificador', 'Alimentación 180–245 V · 40–60 Hz · contacto de cambio 6 A, 220–380 V · tensión máxima en bornes 5 y 6: 5 V (superarla quema el termistor)', 'manual-sassi-es'],
          ['Freno', 'Conectar el freno comprobando que la tensión de entrada coincide con la indicada en la etiqueta del electroimán', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Declaración de incorporación · cuasi máquina (PDF p. 8)', doc: 'manual-sassi-es', rows: [
          ['Modelos incluidos', 'S38, S38-S, S48, S48-S y S58-S (reductores con y sin motor específicos para ascensores y montacargas)', 'manual-sassi-es'],
          ['Fabricante', 'ALBERTO SASSI ESPAÑA S.L. · Polígono Industrial de Guarnizo, parcela 83 A · 39611 Guarnizo (Cantabria), España', 'manual-sassi-es'],
          ['Directivas y expediente', '2014/33/UE (ascensores) · 2014/30/UE (compatibilidad electromagnética) · 2006/42/CE (máquinas), con documentación técnica conforme al Anexo VII B', 'manual-sassi-es'],
          ['Normas del reductor y del freno', 'Reductor: EN 81-20 y EN 81-50 (prevalece el certificado de calidad del equipo con su nº de serie). Freno electromagnético: EN 81-20, EN 81-50, EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Normas del motor', 'Asíncrono trifásico de 1 o 2 polaridades: EN 60034-1, EN 60034-2, EN 60034-5, EN 60034-8, EN 60204-1, EN 60034-9 y EN 60034-14 (vibraciones/ruido) y normas CEM EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Condición de uso', 'La cuasi máquina solo se incorpora a otra maquinaria (conjunto final); el conjunto no puede ponerse en marcha mientras no cumpla la Directiva 2006/42/CE y las normas correspondientes. El fabricante transmitirá por vía electrónica la información pertinente a las autoridades nacionales si lo solicitan', 'manual-sassi-es'],
        ],
      },
    ],
    notes: [
      'El catálogo remite también al freno DF opcional y a la variante con tambor de enrollamiento del S58, no del S48.',
      'La ficha propia del S48 no está entre los 13 PDF: el detalle de velocidades por polea solo aparece en el catálogo.',
      'Las cotas del plano S48 son las del plano original (mm); el modelo 3D sigue siendo esquemático y no se ha reescalado a esas medidas.',
      'La declaración de incorporación del manual (PDF p. 8) incluye al S48 y al S48-S; el izado les asigna las mismas correas de 102 mm y 90 mm y la cadena de 44 mm que al S38.',
    ],
    docs: ['catalogo-sassi', 'manual-sassi-es', 'plano-s48'],
    variants: [{ model: 's48', label: 'S48 / S48-S', sub: '3.100 / 3.400 kg · 3,6 L' }],
    chooser: { loadKg: 3100, loadText: '3.100 kg (S48) / 3.400 kg (S48-S)' },
  },
  // ======================================================================= S58
  {
    id: 's58', brandId: 'sassi', brand: 'Alberto Sassi', name: 'S58 · S58-S', short: 'S58',
    models: ['s58'], model: 's58',
    tagline: 'El tope de gama de tornillo sinfín de Sassi: 4.000 kg, hasta 19,1 kW en VVVF y polea de desvío.',
    intro: 'El S58 es el reductor Sassi más grande del aula. Monta dos poleas (tracción y desvío), corona de mayor diámetro y puede entregar hasta 19,1 kW con regulación vectorial. Existe además la variante S58 con tambor de enrollamiento para instalaciones de 2 cables paralelos sin contrapeso.',
    tags: ['Tornillo sinfín', '4.000 kg', 'Aceite 5,5 L', 'Hasta 19,1 kW VVVF'],
    quick: [
      { label: 'Carga estática', value: '4.000 kg' },
      { label: 'Relaciones', value: '1/61 · 1/49 · 1/39 · 2/53 · 3/47' },
      { label: 'Velocidad', value: '0,51–3,49 m/s' },
      { label: 'Aceite', value: '5,5 L' },
    ],
    specs: [
      {
        title: 'Datos de la ficha', doc: 'ficha-s58', rows: [
          ['Carga estática máxima', '4.000 kg', 'ficha-s58'],
          ['Relaciones de reducción', '1/61 · 1/49 · 1/39 · 2/53 · 3/47', 'ficha-s58'],
          ['Potencia con motor 4/16 polos', '4,0–11,0 kW', 'ficha-s58'],
          ['Potencia con motor 6/24 polos', '2,9–6,6 kW', 'ficha-s58'],
          ['Potencia con VVVF y 4 polos', '3,3–19,1 kW', 'ficha-s58'],
          ['Momento de inercia J', '0,030 kgm²', 'ficha-s58'],
          ['Capacidad de aceite', '5,5 L', 'ficha-s58'],
          ['Velocidad', '0,51–3,49 m/s', 'ficha-s58'],
          ['Polea', 'Ø400–700 mm (máx. Ø700)', 'ficha-s58'],
        ],
      },
      {
        title: 'Manipulación y mantenimiento', doc: 'manual-sassi-es', rows: [
          ['Peso con motor y sin polea', '281 kg (S58-S, motor 7,3 kW)', 'manual-sassi-es'],
          ['Radio de la corona (para medir el juego)', '160 mm', 'manual-sassi-es'],
          ['Juego radial sinfín-corona máximo', '0,3 mm · revisar cada 3.000 h o al menos 1 vez al año', 'manual-sassi-es'],
          ['Espesor mínimo del forro de zapatas', '2,5 mm', 'manual-sassi-es'],
          ['Suministro de aceite', 'El S58-S debe llenarse de aceite antes de la puesta en marcha', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Variante S58 con tambor (catálogo p. 7)', doc: 'catalogo-sassi', rows: [
          ['Aplicación', 'Instalación sin contrapeso con 2 cables paralelos', 'catalogo-sassi'],
          ['Carga en cabina', '225, 320 o 400 kg (según configuración)', 'catalogo-sassi'],
          ['Tambores', 'Ø400 y Ø520 mm', 'catalogo-sassi'],
          ['Relación / potencia', 'S58 1/49 · 7,3 / 9,2 / 11 kW', 'catalogo-sassi'],
          ['Recorrido máximo', '20,5–30 m según Ø de cable (2×8 a 2×13 mm)', 'catalogo-sassi'],
        ],
      },
      {
        title: 'Izado y colocación en bastidor (PDF pp. 9–10)', doc: 'manual-sassi-es', rows: [
          ['Conjunto de izado (S58-S)', 'Dos correas con dos argollas unidas en alto a un mismo punto. La tabla no asigna cadena de gancho al S58-S (guion en esa columna)', 'manual-sassi-es'],
          ['Colocación de las correas', 'Parte posterior: bajo la tapa posterior de rodamiento. Parte delantera: bajo las zapatas de freno, más allá de los tornillos de fijación del vástago, por el lado del volante', 'manual-sassi-es'],
          ['Longitudes (tabla del manual)', 'Correa con dos argollas (1) L = 100 mm · correa con dos argollas (2) L = 100 mm', 'manual-sassi-es'],
          ['Características de la correa', 'Ancho 50 mm · carga máxima lineal 1.000 kg · carga máxima oblicua 600 kg · coeficiente de seguridad 6 · poliéster 100 %', 'manual-sassi-es'],
          ['Equilibrio y eje prolongado', 'Regular la longitud de las dos correas para un izado horizontal equilibrado; con eje prolongado, usar una prolongación para anclar a la silleta de la polea', 'manual-sassi-es'],
          ['Conservación', 'Mantener los reductores en lugares limpios y bien protegidos de cuerpos extraños, polvo y humedad (nota al pie de la tabla de pesos)', 'manual-sassi-es'],
          ['Colocación en 3 apoyos', 'Mantener el eje lento horizontal cuando la polea trabaja en tracción, compensando las deformaciones del bastidor. Los puntos 1 y 2 (los más cercanos a la polea) soportan y comparten la carga; el punto 3 solo nivela y no recibe esfuerzo', 'manual-sassi-es'],
          ['Punto 1 y holgura previa', 'Si hay luz entre la pata y la UPN (p. ej. 0,5 mm), suplementar con chapas. Sujetar el punto 1 con 2 tornillos', 'manual-sassi-es'],
          ['Punto 2', 'Comprobar ≈0,2 mm de holgura sobre la UPN (grosor de una hoja de papel) o que se mueve a mano sin esfuerzo y sin exceso de holgura; después sujetar con 2 tornillos', 'manual-sassi-es'],
          ['Punto 3', 'Verificar (y suplementar si hace falta) después de fijar 1 y 2; sujetar con 2 tornillos con una fuerza más suave que en 1 y 2', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Conexión eléctrica y termocontacto (PDF pp. 14–17)', doc: 'manual-sassi-es', rows: [
          ['Alimentación y motores', 'Red trifásica L1, L2, L3. Esquemas para motores AC2/AC2VV (dos velocidades, estrella o triángulo) y AC1/AC1VVVF (una polaridad, estrella o triángulo-estrella)', 'manual-sassi-es'],
          ['Ventilador', '220 V monofásico en los bornes 1 y 2 (si el motor lo lleva); en AC1, condensador del ventilador suplementario en los bornes 3 y 4', 'manual-sassi-es'],
          ['Bornes de velocidad', 'AC2/AC2VV: baja 1U1, 1V1, 1W1 (centro estrella 1U2, 1V2, 1W2) y alta 2U1, 2V1, 2W1 (centro estrella 2U2, 2V2, 2W2). AC1/AC1VVVF: U1, V1, W1 (centro estrella U2, V2, W2) o U1-W2, V1-U2, W1-V2 en triángulo-estrella', 'manual-sassi-es'],
          ['Termistores y termocontacto', 'Termistores del motor en los bornes 5 y 6, con amplificador especial entre cuadro de maniobra y bornes (sin él no hay protección térmica). El esquema incluye el termocontacto (230 V CA, 1 A)', 'manual-sassi-es'],
          ['Amplificador', 'Alimentación 180–245 V · 40–60 Hz · contacto de cambio 6 A, 220–380 V · tensión máxima en bornes 5 y 6: 5 V (superarla quema el termistor)', 'manual-sassi-es'],
          ['Freno', 'Conectar el freno comprobando que la tensión de entrada coincide con la indicada en la etiqueta del electroimán', 'manual-sassi-es'],
        ],
      },
      {
        title: 'Declaración de incorporación · cuasi máquina (PDF p. 8)', doc: 'manual-sassi-es', rows: [
          ['Modelos incluidos', 'S38, S38-S, S48, S48-S y S58-S (reductores con y sin motor específicos para ascensores y montacargas)', 'manual-sassi-es'],
          ['Alcance en la gama S58', 'La declaración nombra al S58-S; el S58 sin sufijo no figura en ella (la portada del manual también dice S-58S)', 'manual-sassi-es'],
          ['Fabricante', 'ALBERTO SASSI ESPAÑA S.L. · Polígono Industrial de Guarnizo, parcela 83 A · 39611 Guarnizo (Cantabria), España', 'manual-sassi-es'],
          ['Directivas y expediente', '2014/33/UE (ascensores) · 2014/30/UE (compatibilidad electromagnética) · 2006/42/CE (máquinas), con documentación técnica conforme al Anexo VII B', 'manual-sassi-es'],
          ['Normas del reductor y del freno', 'Reductor: EN 81-20 y EN 81-50 (prevalece el certificado de calidad del equipo con su nº de serie). Freno electromagnético: EN 81-20, EN 81-50, EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Normas del motor', 'Asíncrono trifásico de 1 o 2 polaridades: EN 60034-1, EN 60034-2, EN 60034-5, EN 60034-8, EN 60204-1, EN 60034-9 y EN 60034-14 (vibraciones/ruido) y normas CEM EN 12015, EN 12016, EN 61000-6-3, EN 55011 y EN 55014', 'manual-sassi-es'],
          ['Condición de uso', 'La cuasi máquina solo se incorpora a otra maquinaria (conjunto final); el conjunto no puede ponerse en marcha mientras no cumpla la Directiva 2006/42/CE y las normas correspondientes. El fabricante transmitirá por vía electrónica la información pertinente a las autoridades nacionales si lo solicitan', 'manual-sassi-es'],
        ],
      },
    ],
    notes: [
      'A diferencia de S38 y S48, el S58-S se entrega sin aceite: hay que llenarlo antes de la puesta en marcha.',
      'El S58 del aula lleva una polea de desvío adicional sobre pedestal, tal como aparece en la pág. 7 del catálogo.',
      'La declaración de incorporación del manual (PDF p. 8) incluye al S58-S, no al S58; en la tabla de izado el S58-S usa dos correas de 100 mm y no lleva cadena de gancho.',
    ],
    docs: ['ficha-s58', 'catalogo-sassi', 'catalogo-sassi-arollamiento', 'manual-sassi-es'],
    variants: [{ model: 's58', label: 'S58 / S58-S', sub: '4.000 kg · 5,5 L · doble polea' }],
    chooser: { loadKg: 4000, loadText: '4.000 kg' },
  },
  // ======================================================================= LINCE
  {
    id: 'lince', brandId: 'sassi', brand: 'Alberto Sassi', name: 'Lince', short: 'Lince',
    models: ['lince'], model: 'lince',
    tagline: 'Compacto y de eje vertical: 2.500 kg con solo 2,5 L de aceite y polea horizontal.',
    intro: 'El Lince rompe el esquema de los S38/S48/S58: la polea va montada horizontalmente sobre la carcasa (eje vertical), el motor y su ventilador quedan en el frontal y el freno de zapata abraza un tambor bajo la polea. Es un reductor pensado para instalaciones compactas.',
    tags: ['Eje vertical', '2.500 kg', 'Aceite 2,5 L', '1/37 y 1/49'],
    quick: [
      { label: 'Carga estática', value: '2.500 kg' },
      { label: 'Relaciones', value: '1/37 · 1/49' },
      { label: 'Velocidad', value: '0,58–1,27 m/s' },
      { label: 'Aceite', value: '2,5 L' },
    ],
    specs: [
      {
        title: 'Datos de la ficha', doc: 'ficha-lince', rows: [
          ['Carga estática máxima', '2.500 kg', 'ficha-lince'],
          ['Relaciones de reducción', '1/37 · 1/49', 'ficha-lince'],
          ['Potencia con motor 4/16 polos', '3,5–4,8 kW', 'ficha-lince'],
          ['Potencia con VVVF y 4 polos', '2,2–5,1 kW', 'ficha-lince'],
          ['Momento de inercia J', '0,011 kgm²', 'ficha-lince'],
          ['Capacidad de aceite', '2,5 L', 'ficha-lince'],
          ['Velocidad', '0,58–1,27 m/s (motor 4/16 polos, 50 Hz)', 'ficha-lince'],
          ['Poleas en tabla', 'Ø360–600 mm', 'ficha-lince'],
        ],
      },
    ],
    notes: [
      'La ficha del Lince no indica peso ni par nominal: no lo inventamos; si lo necesitas, consulta la placa del equipo.',
      'La versión OM (en turco) es la misma ficha: sirve para practicar con documentación multilingüe.',
    ],
    docs: ['ficha-lince', 'ficha-lince-om'],
    variants: [{ model: 'lince', label: 'Lince', sub: '2.500 kg · 2,5 L · polea de eje vertical' }],
    chooser: { loadKg: 2500, loadText: '2.500 kg' },
  },
  // ======================================================================= FAY 30
  {
    id: 'fay30', brandId: 'faymesa', brand: 'FAYMESA', name: 'FAY 30 · FAY 30 S', short: 'FAY 30',
    models: ['fay30'], model: 'fay30',
    tagline: 'El clásico de FAYMESA que llegó en caja: volante naranja, polea crema y un manual escaneado.',
    intro: 'Reductor de tornillo sinfín de aspecto clásico: cárter de fundición azul, polea color crema con cuatro gargantas, volante de maniobra naranja de cinco radios y freno sobre el eje rápido. Los datos documentados vienen de su manual escaneado (16 PDF con dos páginas impresas cada uno): normas, repuestos y embalaje, izado, alineación sobre bastidor, lubricación, puesta en marcha, instalación eléctrica, regulación del freno, maniobra manual de emergencia, controles periódicos, tacodinamo/encoder y esquema de dos velocidades.',
    tags: ['Tornillo sinfín', 'Aceite 2,5 L', 'Volante naranja', 'Manual escaneado'],
    quick: [
      { label: 'Aceite', value: '2,5 L' },
      { label: 'Peso (FAY 30)', value: '206–228 kg' },
      { label: 'Pares ISO 8.8', value: 'M10–M24' },
      { label: 'Carga nominal', value: 'No indicada' },
    ],
    specs: [
      {
        title: 'Lubricación y mantenimiento', doc: 'ficha-fay30', rows: [
          ['Capacidad de aceite', '2,5 L (hasta la mirilla del indicador de nivel)', 'ficha-fay30'],
          ['Primer cambio de aceite', '350 h (mineral) · 700 h (sintético)', 'ficha-fay30'],
          ['Cambios posteriores', 'Cada 12–18 meses (mineral) · 24–36 meses (sintético)', 'ficha-fay30'],
          ['Sustitución de zapatas', '2 mm de espesor en el punto de mayor desgaste (el control periódico habla de ~1,5 o 2 mm)', 'ficha-fay30'],
          ['Cojinete de soporte del eje lento', 'Engrasado de por vida', 'ficha-fay30'],
          ['Aceites minerales de la tabla (p. 14)', 'Castrol Alpha SP 220 (16,5) · Gulf EP Lubricant HD 220 (16,7) · Esso Spartan EP 220 (15,1) · Shell Omala Oil 220 (15,0) · Mobil Mobilgear 630 (15,8) · Agip Blasia 220 (18) · BP Energol GR-XP 220 (16). Valores de viscosidad a 50 °C en la unidad impresa «[E]»', 'ficha-fay30'],
        ],
      },
      {
        title: 'Pesos y pares de apriete', doc: 'ficha-fay30', rows: [
          ['Peso FAY 30 (con motor estándar, sin polea)', '206 kg (HP 4,8–5,5) · 215 kg (HP 6,7) · 228 kg (HP 7,5)', 'ficha-fay30'],
          ['Peso FAY 30 S (con motor estándar, sin polea)', '213 kg (HP 4,8–5,5) · 222 kg (HP 6,7) · 235 kg (HP 7) — el manual imprime «HP 7»', 'ficha-fay30'],
          ['Pares ISO 8.8 (rosca métrica de paso grueso)', 'M10 50,1 · M12 84,8 · M14 135 · M16 205 · M18 283 Nm', 'ficha-fay30'],
          ['Pares ISO 8.8 (cont.)', 'M20 400 · M22 532 · M24 691 Nm', 'ficha-fay30'],
        ],
      },
      {
        title: 'Correa de izado y eslingas (PDF pp. 8–9 y 24–25)', doc: 'ficha-fay30', rows: [
          ['Correa', 'Ancho 50 mm · carga máxima lineal 1.000 kg · carga máxima oblicua 600 kg · coeficiente de seguridad 6 · poliéster 100 %', 'ficha-fay30'],
          ['Herramientas para FAY 30 / FAY 30 S', 'Correa con dos argollas L = 100 · cadena de gancho L = 113 · correa con dos argollas L = 102 · herramienta nº 1. El manual imprime «LAS LONGITUDINES "L" ESTAN EN cm»', 'ficha-fay30'],
          ['Embarque', 'Dos correas unidas en alto a un mismo ojo central. En la parte anterior, la correa va bajo el empuje; la segunda correa pasa bajo las zapatas de freno, más allá de los tornillos de fijación del vástago, por la parte del volante', 'ficha-fay30'],
          ['Tercer vínculo', 'Cadena fijada al mismo enganche de elevación; su extremo se ancla a uno de los ojales del cubo de la polea para equilibrar la máquina en sentido transversal', 'ficha-fay30'],
          ['Eje lento especial', 'Usar una prolongación para permitir el anclaje al cubo de la polea', 'ficha-fay30'],
          ['Equilibrio', 'Regular la longitud de las dos correas para que el reductor quede equilibrado horizontalmente: un desequilibrio acentuado puede hacer deslizar las correas', 'ficha-fay30'],
          ['Conservación (nota de la p. 8)', 'Tener las máquinas en lugares limpios y bien protegidas de cuerpos extraños y polvo', 'ficha-fay30'],
        ],
      },
      {
        title: 'Información general y normas (PDF pp. 1–4)', doc: 'ficha-fay30', rows: [
          ['Documento', '«MANUAL DEL REDUCTOR FAY 30 / FAY 30 S» · FAYMESA · licencia Alberto Sassi S.p.A. (cubierta)', 'ficha-fay30'],
          ['Alcance', 'Reductor con motor; el manual cita la norma europea EN 81-1:1998', 'ficha-fay30'],
          ['Motor', 'Asíncrono trifásico de 1 o 2 polaridades. Normas constructivas: IEC 34-1, IEC 34-2, IEC 34-5, CEI 2-3, CEI 2-8, CEI 44-5, EN 60204-1, CEI 2-16 y EN 60034-5', 'ficha-fay30'],
          ['Vibraciones y ruido', 'Vibraciones: IEC 34-14 y CEI 2-23 · Ruido: IEC 34-9 y CEI EN 60034-9', 'ficha-fay30'],
          ['Compatibilidad electromagnética', 'EN 12015, EN 12016, EN 50081:1991, EN 55011:1991 y EN 55014:1991', 'ficha-fay30'],
          ['Freno electromagnético', 'Norma EN 81-1:1998 y las mismas normas de compatibilidad electromagnética', 'ficha-fay30'],
        ],
      },
      {
        title: 'Repuestos, chapas y embalaje (PDF pp. 5–8)', doc: 'ficha-fay30', rows: [
          ['Repuestos', 'Indicar siempre el tipo de reductor y el número de serie (impreso en una chapa y grabado en el cuerpo). Operaciones por técnicos especializados en ascensores; no desarmar los componentes (anula la garantía); consultar el catálogo general FAYMESA para las limitaciones', 'ficha-fay30'],
          ['Chapas de identificación', 'Número de serie (se envía con la documentación; etiqueta con flechas hacia arriba y abajo), chapa del motor eléctrico, chapa del fabricante con el tipo de reductor y chapa con la lista de aceites recomendados. Número y posición varían según la configuración', 'ficha-fay30'],
          ['Leyendas de la máquina', '«VOLANTE» · «VENTILADOR»', 'ficha-fay30'],
          ['Embalaje', 'Pallet con 3 maderas longitudinales y 2 travesaños (hasta 4 tablas en ejecuciones especiales); se maneja con elevador de horcas o transpallet. Cajas de cartón no apilables; caja de madera compensada fenólica con bisagras para transporte marítimo', 'ficha-fay30'],
          ['Apilado', 'Como máximo una caja sobre otra igual', 'ficha-fay30'],
          ['Apertura de la caja de madera', 'Quitar las puntas; herramienta de tubo a 90° con extremo afilado y corte en V; martillear y girar hasta que la punta salga por el corte en V', 'ficha-fay30'],
        ],
      },
      {
        title: 'Alineación sobre bastidor · casos A–E (PDF pp. 9–13)', doc: 'ficha-fay30', rows: [
          ['Práctica estándar', 'Mantener el eje lento perfectamente horizontal cuando la polea trabaja en tracción, compensando las deformaciones estructurales del bastidor', 'ficha-fay30'],
          ['Caso A · soporte externo, tracción descendente', 'Holgura > 0,5 mm entre bastidor y soporte (si no, levantar el reductor con calzos). Comparador a cero; calzos hasta lectura ascendente de ~0,03–0,05 mm; apretar los tornillos del soporte externo a tope; lectura final ascendente de ~0–0,05 mm (si no, añadir calzos). Remite a la «tabla de la página 23» para el par', 'ficha-fay30'],
          ['Caso B · soporte externo, tracción ascendente', 'Holgura > 0,5 mm; menos calzos que en A, dejando un residual de ~0,1 mm; tras apretar, el indicador debe mostrar un movimiento descendente de ~0,03–0,05 mm (diagrama «−0,030÷0,050 mm»)', 'ficha-fay30'],
          ['Caso C · soporte intermedio, tracción descendente', 'Holgura > 0,5 mm; calzos hasta un movimiento ascendente de ~0,03–0,08 mm (diagrama «+0,030÷0,080 mm»); tras apretar, el texto dice «movimiento descendente de aproximadamente 0,03 ÷ 0,08 mm» (literal; posible errata del original)', 'ficha-fay30'],
          ['Caso D · soporte intermedio, tracción ascendente', 'Holgura > 0,5 mm; menos calzos que en C, con residual de ~0,1 mm; tras apretar, movimiento descendente de ~0,03–0,08 mm (diagrama «+0,030÷0,080 mm»)', 'ficha-fay30'],
          ['Caso E · soporte intermedio, tracción ascendente', 'Holgura > 0,5 mm (bajar el reductor si hace falta); calzos sin aplastar; lectura 0; tras la separación, cambio de altura ≈ ±0,04 mm (diagrama «÷−0,04 mm» y «0,5 mm»)', 'ficha-fay30'],
        ],
      },
      {
        title: 'Puesta en marcha, aceite y engrase (PDF pp. 14–15)', doc: 'ficha-fay30', rows: [
          ['Llenado', '2,5 L hasta la mirilla del indicador de nivel; tapón de llenado, indicador de nivel y tapón de vaciado', 'ficha-fay30'],
          ['Prueba previa', 'Dar una vuelta completa a la polea con el volante; primer movimiento sin cables; colocar los cables, equilibrar la carga y comprobar las rpm del motor en ambos sentidos (si difieren, el soporte exterior no está nivelado)', 'ficha-fay30'],
          ['Secuencia de rodaje', '15–30 min con el 60 % de la carga y sin tapón de llenado (humo = anomalía) → 75 % media hora → 100 % → 25 % → 0 %. Si sale humo, parar y llamar a FAYMESA', 'ficha-fay30'],
          ['Conversión mineral → sintético (7 pasos)', 'Vaciar; aclarar con queroseno 2–3 veces a alta velocidad; llenar con sintético; girar 10 min en ambos sentidos a alta velocidad con el tapón abierto; vaciar; rellenar con sintético nuevo; colocar cables y 2/3 de la carga útil y, en los primeros 10 min, hacer recorridos cortos de máximo 2 plantas alternando subida y bajada con el tapón abierto', 'ficha-fay30'],
        ],
      },
      {
        title: 'Instalación eléctrica AC2 / AC1 (PDF pp. 16–19)', doc: 'ficha-fay30', rows: [
          ['Alimentación y motores', 'Red trifásica L1, L2, L3. Esquemas para AC2/AC2VV (estrella y triángulo) y AC1/AC1VVVF (estrella y triángulo-estrella)', 'ficha-fay30'],
          ['Ventilador', '220 V monofásico, 50/60 Hz, en los bornes 1 y 2; en AC1, condensador del ventilador suplementario en los bornes 3 y 4', 'ficha-fay30'],
          ['Bornes AC2 / AC2VV', 'Baja velocidad: 1U1, 1V1, 1W1 (centro estrella 1U2, 1V2, 1W2). Alta velocidad: 2U1, 2V1, 2W1 (centro estrella 2U2, 2V2, 2W2)', 'ficha-fay30'],
          ['Bornes AC1 / AC1VVVF', 'U1, V1, W1 (centro estrella U2, V2, W2) o montaje triángulo-estrella. Bornes 5 y 6 para los termistores; 7–10 para el freno', 'ficha-fay30'],
          ['Termistores, termocontacto y amplificador', 'Termistores en los bornes 5 y 6; el esquema incluye el termocontacto del motor (220 V CA, 1 A) y el amplificador de control entre el cuadro de maniobra y los bornes (alimentación 180–245 V, 40–60 Hz, contacto de cambio 6 A, 220–380 V). Tensión máxima en bornes 5 y 6: 5 V', 'ficha-fay30'],
          ['Tabla del termistor', '300 Ω y ≈ 4 kΩ (AC2) · 200–800 Ω y ≈ 4 kΩ (AC1); umbral impreso T < 145 °C en ambas filas (escaneo de baja calidad)', 'ficha-fay30'],
          ['Freno', 'Conectar el freno comprobando que la tensión de entrada coincide con la estampada en la etiqueta del electroimán', 'ficha-fay30'],
          ['Leyendas del esquema', '«Termocontacto del motor» · «Accionamiento del ventilador» · «Conexión del freno en serie»', 'ficha-fay30'],
        ],
      },
      {
        title: 'Regulación y ajuste del freno (PDF pp. 20–21)', doc: 'ficha-fay30', rows: [
          ['Regulación con el sistema EN SUSPENSIÓN', 'En marcha y con el electroimán bajo tensión: soltar la tuerca de bloqueo 31 y el tornillo de regulación 30 hasta que no se note contacto del material frenante con el tambor; enroscar 30 hasta eliminar el contacto; cerrar 31; repetir en la segunda mordaza', 'ficha-fay30'],
          ['Precarga de muelles', 'Si hace falta, regular la precarga de los muelles 32 con la tuerca de seguridad 6 (subir o bajar la compresión hasta el recorrido deseado) y cerrar 6. Es un error aumentar solo la precarga: hay que seguir todo el procedimiento de regulación', 'ficha-fay30'],
          ['Sustitución de mordazas', 'Cuando el material frenante alcance 2 mm de espesor en el punto de mayor desgaste', 'ficha-fay30'],
          ['Ajuste con el sistema EN APOYO', 'Comprobar que el freno bloquea; si no, desenroscar la tuerca 31 y los tornillos 30 unos 4 mm alejando las cabezas de golpe 13; aflojar las tuercas 6 dejando las arandelas 33 contra los muelles 32; enroscar 30 dando a las cabezas 13 un recorrido de 1 mm hacia el centro y cerrar 31', 'ficha-fay30'],
          ['Control de la luz (punto B)', 'Con el electroimán bajo tensión, comprobar que el material frenante no toca el tambor y que la luz en el punto B es de 0,5/0,8 mm. Si no, regular el pivote 36: aflojar tuercas 34 y tornillos 35, quitar tornillos 38, enlace del pivote 37 y arandelas Belleville 39; juntar las mordazas al tambor; remontar; enroscar 30 con 1 mm de recorrido y regular el muelle 32', 'ficha-fay30'],
        ],
      },
      {
        title: 'Maniobra manual de emergencia y controles periódicos (PDF pp. 22–23)', doc: 'ficha-fay30', rows: [
          ['Maniobra manual de emergencia (personal autorizado)', '1) Desconectar el interruptor general en la sala de máquinas. 2) Empuñar el volante «B». 3) Abrir las zapatas 41 con la palanca «A» y mover el volante B hasta el piso más cercano, nivelando con la marca de referencia de los cables. 4) Soltar la palanca «A». Nunca reducir la tensión del muelle de freno para facilitar la maniobra', 'ficha-fay30'],
          ['Radio de corona sobre polea (Tabla 1)', '1/71 → 105 mm · 1/55 → 105,5 mm · 1/45 → 101,5 mm · 2/57 → 104,5 mm', 'ficha-fay30'],
          ['Aceite', 'Comprobar nivel y viscosidad cada 6 meses', 'ficha-fay30'],
          ['Material frenante', 'Controlar el desgaste cada 4–6 meses; sustituir con ~1,5 o 2 mm en el punto de máximo desgaste', 'ficha-fay30'],
          ['Juego tornillo-corona', 'Cada 3.000 h o al menos 1 vez al año: máximo 0,3 mm si Ø polea > 560 mm y 0,5 mm si Ø polea ≤ 560 mm. Si se supera, contactar con FAYMESA', 'ficha-fay30'],
          ['Método de medición del juego', 'Quitar los cables; comparador sobre la carcasa tocando la polea en el radio de corona desde el eje lento, con el freno cerrado; mover la polea a izquierda y derecha', 'ficha-fay30'],
        ],
      },
      {
        title: 'Tuerca redonda de registro y pares (PDF pp. 24–25)', doc: 'ficha-fay30', rows: [
          ['«Tuerca redonda de registro sobre cojinete de empuje»', 'Fijación de la tuerca de seguridad «A» a 160 Nm', 'ficha-fay30'],
          ['Cojinete de empuje', 'Su extracción e instalación remite al manual de extracción FAY 30 / FAY 30 S', 'ficha-fay30'],
          ['«Tuerca de bloqueo tornillo sinfín tipo GUK»', '160 Nm', 'ficha-fay30'],
          ['Anillo OR del eje lento', 'No debe cambiarse de posición: es el repuesto del retén interior', 'ficha-fay30'],
          ['Notas del manual', 'No extraer el eje sin autorización de FAYMESA; lengüeta de bloqueo de los casquillos del eje lento; foto «ELEMENTO DE PROLONGACIÓN»', 'ficha-fay30'],
        ],
      },
      {
        title: 'Tacodinamo y encoder (PDF pp. 26–27)', doc: 'ficha-fay30', rows: [
          ['Tacodinamo · suministro (reductores predispuestos)', 'Si no se acopla el dinamo, se entrega la brida de soporte: soporte 4, tapón superior 3, cubierta anterior 15, eje 8 y juntas 9 con espaciador 13 premontadas ejerciendo ligera presión. El acoplamiento flexible 2 solo se suministra si el cliente lo pide', 'ficha-fay30'],
          ['Montaje del tacodinamo', 'Quitar la cubierta 15; introducir el eje del dinamo en el acoplamiento elástico 2 y centrar el dinamo en la brida/soporte 4; girar el dinamo hasta alinear los agujeros con el soporte 4; colocar los tornillos 1 con arandelas y apretar las tuercas; quitar el tapón 3, introducir por el agujero la llave suministrada y apretar los tornillos 14 del acoplamiento flexible 2 al eje del dinamo; reponer el tapón 3', 'ficha-fay30'],
          ['Encoder · suministro (reductores predispuestos)', 'Sin encoder se envía el acoplamiento flexible completo: soporte 4, tapón 3, cubierta anterior 21, eje 9 y junta 8 con espaciador 12. El acoplamiento flexible 2 puede no enviarse según el pedido; arandela 13 y bolsa con tornillos fijadores 14 en el soporte', 'ficha-fay30'],
          ['Montaje del encoder', 'Quitar la cubierta 21; sacar el soporte 4 (tornillos 5); colocar el encoder en el soporte 4 con la arandela 13 y los tornillos 14 al cuerpo del encoder; introducir el eje del encoder en el acoplamiento flexible 2, centrar la brida y atornillar 5 gradual y simétricamente; quitar el tapón 3, introducir la llave 16 y apretar los tornillos 15 que fijan el acoplamiento flexible 2 al eje del encoder; reponer el tapón 3', 'ficha-fay30'],
        ],
      },
      {
        title: 'Esquema eléctrico de dos velocidades (PDF p. 28)', doc: 'ficha-fay30', rows: [
          ['Componentes', 'IG interruptor general · T1 transformador 380/VF · TF interruptor del freno · TA interruptor de alta velocidad · TB interruptor de baja velocidad · VF tensión del freno · TMA interruptor marcha adelante · TMI interruptor marcha inversa · V1 puente de diodos · BF bobina del freno', 'ficha-fay30'],
          ['Red y motores', 'Red 380 V 3~ · motores M1A y M1B', 'ficha-fay30'],
          ['Condensador', 'C1* 2,2 µF 250 Vac ×2 · «CONDUCTO C1: ARCOTRONICS - SERIE 1,47 MKT 2.2uF 250Vac x2»', 'ficha-fay30'],
          ['Notas del plano', 'Condensador introducido para la conformidad con el límite de ruido; derechos reservados y datos no vinculantes', 'ficha-fay30'],
        ],
      },
    ],
    notes: [
      'El manual escaneado NO indica carga nominal, velocidad ni relación de reducción. Cualquier cifra de ese tipo hay que tomarla de la placa del equipo.',
      'La correa de izado se coloca con dos estrobos y una cadena de seguridad; el reductor debe quedar equilibrado horizontalmente.',
      'Discrepancias del escaneo: la p. 9 remite a la «tabla de la página 23» para el par de apriete, pero la tabla ISO 8.8 está impresa en la p. 25; en la p. 8 las longitudes L se imprimen en cm (el manual Sassi las da en mm); el peso de 235 kg del FAY 30 S figura con «HP 7», no con 7,5.',
      'Los términos «tacodinamo» y «tuerca redonda de registro», y el esquema eléctrico de dos velocidades, están en el manual FAY 30 (pp. 24–28); el manual Sassi no usa esos nombres.',
    ],
    docs: ['ficha-fay30'],
    variants: [{ model: 'fay30', label: 'FAY 30 / FAY 30 S', sub: '2,5 L · volante naranja' }],
    chooser: { loadKg: null, loadText: 'No indicada en el manual (consultar placa)' },
  },
  // ======================================================================= M50
  {
    id: 'm50', brandId: 'montanari', brand: 'Montanari', name: 'M50P · M50N', short: 'M50',
    models: ['m50p', 'm50n'], model: 'm50p',
    tagline: 'El pequeño de Montanari para montacargas: 55 kg, 1 L de aceite y dos variantes, polea o tambor.',
    intro: 'El M50 es un reductor de servicio ligero para montacargas (no para ascensores de pasajeros): 750 kg de carga estática, reducción en dos etapas por piñón y corona, y freno de mordazas frontal. La variante M50P lleva polea 1:1; la M50N lleva tambor de enrollamiento de Ø215 mm. Su ficha es la principal fuente de fuerzas de tiro y velocidades del aula.',
    tags: ['Montacargas', '750 kg', 'Aceite 1,0 L', '55 kg', '1/53 y 1/41'],
    quick: [
      { label: 'Carga estática', value: '750 kg' },
      { label: 'Relaciones', value: '1/53 · 1/41' },
      { label: 'Aceite', value: '1,0 L' },
      { label: 'Peso', value: '55 kg' },
    ],
    specs: [
      {
        title: 'Datos generales', doc: 'ficha-m50', rows: [
          ['Carga estática', '750 kg', 'ficha-m50'],
          ['Capacidad de aceite', '1,0 L', 'ficha-m50'],
          ['Peso del reductor', '55 kg', 'ficha-m50'],
          ['Relaciones', '1/53 · 1/41', 'ficha-m50'],
          ['Par', '210 Nm', 'ficha-m50'],
          ['Rendimiento a 1500 rpm', '0,56 (1/53) · 0,57 (1/41)', 'ficha-m50'],
          ['Rendimiento a 1000 rpm', '0,50 (1/53) · 0,53 (1/41)', 'ficha-m50'],
          ['Freno M50P', 'Intorq BFK454-10 · 205 V DC · 33 W', 'ficha-m50'],
          ['Freno M50N', 'Warner 5UV005A75P2 · 24 V DC · 20 W', 'ficha-m50'],
        ],
      },
      {
        title: 'Tambor estándar (M50N)', doc: 'ficha-m50', rows: [
          ['Diámetro / gargantas', 'Ø215 mm · 1 garganta', 'ficha-m50'],
          ['Cuerda', 'Ø6 mm', 'ficha-m50'],
          ['Recorrido', '19 m', 'ficha-m50'],
          ['Fuerza de tiro 1/53', '0,32 m/s · 146 kg (1,1 kW, 1500 rpm) · 0,21 m/s · 139 kg (0,75 kW, 1000 rpm)', 'ficha-m50'],
          ['Fuerza de tiro 1/41', '0,41 m/s · 119 kg (1,1 kW, 1500 rpm) · 0,27 m/s · 115 kg (0,75 kW, 1000 rpm)', 'ficha-m50'],
        ],
      },
      {
        title: 'Polea 1:1 con VVVF (4 polos, 1500 rpm)', doc: 'ficha-m50', rows: [
          ['1/53 · Ø250 mm', '0,37 m/s · 274 kg', 'ficha-m50'],
          ['1/53 · Ø320 mm', '0,47 m/s · 214 kg', 'ficha-m50'],
          ['1/53 · Ø370 mm', '0,55 m/s · 185 kg', 'ficha-m50'],
          ['1/41 · Ø250 mm', '0,48 m/s · 222 kg', 'ficha-m50'],
          ['1/41 · Ø320 mm', '0,61 m/s · 174 kg', 'ficha-m50'],
          ['1/41 · Ø370 mm', '0,71 m/s · 150 kg', 'ficha-m50'],
        ],
      },
      {
        title: 'Polea 1:1 con VVVF (6 polos)', doc: 'ficha-m50', rows: [
          ['1/53 · Ø250 / 320 / 370 mm', '0,25 m/s · 258 kg · 0,32 m/s · 202 kg · 0,37 m/s · 174 kg', 'ficha-m50'],
          ['1/41 · Ø250 / 320 / 370 mm', '0,32 m/s · 212 kg · 0,41 m/s · 165 kg · 0,47 m/s · 143 kg', 'ficha-m50'],
        ],
      },
      {
        title: 'Mantenimiento (manual Montanari)', doc: 'manual-montanari', rows: [
          ['Holgura sinfín-corona admisible (M50P)', 'De 1,3 a 19 mm', 'manual-montanari'],
          ['Espesor mínimo de mordazas', '2 mm', 'manual-montanari'],
          ['Peso máximo de transporte (TAB. 6)', 'M50P 55 kg', 'manual-montanari'],
          ['Régimen de trabajo', 'Intermitencia 50 % con carga máx. y carreras menores de 45 s', 'manual-montanari'],
        ],
      },
    ],
    notes: [
      'Uso exclusivo en montacargas (service lift): la ficha lo repite en todos los idiomas.',
      'La ficha llama “tornillo” a la etapa de ataque, pero el manual 3D del aula representa un piñón y corona porque el M50 reduce con ejes paralelos.',
    ],
    docs: ['ficha-m50', 'manual-montanari'],
    variants: [
      { model: 'm50p', label: 'M50P', sub: 'Con polea 1:1' },
      { model: 'm50n', label: 'M50N', sub: 'Con tambor Ø215 mm' },
    ],
    chooser: { loadKg: 750, loadText: '750 kg · solo montacargas' },
  },
  // ======================================================================= PENTA
  {
    id: 'penta', brandId: 'montanari', brand: 'Montanari', name: 'Penta · Penta 830', short: 'Penta',
    models: ['penta', 'penta830'], model: 'penta',
    tagline: 'Los robustos de Montanari: Penta (250 kg, 3 L) y Penta 830 (400 kg, 6 L), con volante amarillo y motor sobre la tapa.',
    intro: 'Familia pesada de Montanari. El Penta y el Penta 830 se montan en tres posiciones (1: horizontal, 2 y 3: verticales), llevan el motor sobre la tapa, volante de maniobra amarillo a la derecha y freno de mordazas con resortes. Su lubricación es particular: no tienen medidor de nivel; se llenan por el tapón de carga con una cantidad exacta (3 L el Penta, 6 L el Penta 830).',
    tags: ['Montanari', 'Penta 3 L · 830 6 L', '250 / 400 kg', 'Hasta Ø700 de polea'],
    quick: [
      { label: 'Peso', value: '250 / 400 kg' },
      { label: 'Aceite', value: '3 L / 6 L' },
      { label: 'Relaciones (830)', value: '1/50 · 1/43 · 1/37 · 2/50…' },
      { label: 'Polea máxima', value: 'Ø700 mm' },
    ],
    specs: [
      {
        title: 'Pesos y lubricación', doc: 'manual-montanari', rows: [
          ['Peso máximo (TAB. 6)', 'Penta 250 kg · Penta 830 400 kg', 'manual-montanari'],
          ['Aceite', '3 L (Penta) · 6 L (Penta 830); sin medidor de nivel', 'manual-montanari'],
          ['Tipo de aceite', 'Sintético ISO VG 220: Shell Omala S4 WE 220-320 · Mobil SHC 630 (índice de viscosidad 151)', 'manual-montanari'],
          ['Llenado', 'Solo por el tapón de carga; no desenroscar el tapón rojo de desahogo', 'manual-montanari'],
          ['Primer cambio', '350 h (mineral) · 700 h (sintético); después cada 12–18 o 24–36 meses', 'manual-montanari'],
        ],
      },
      {
        title: 'Relaciones y polea (Penta 830)', doc: 'manual-montanari', rows: [
          ['Relaciones documentadas', '1/50 · 1/43 · 1/37 · 2/50 · 2/41 · 3/43 · 4/37 · 1/60', 'manual-montanari'],
          ['Polea de tracción', 'Hasta Ø700 mm como máximo', 'manual-montanari'],
          ['Posiciones de montaje', 'Pos. 1 (horizontal), Pos. 2 y Pos. 3 (verticales), con cotas en el manual', 'manual-montanari'],
          ['Holgura sinfín-corona admisible (Penta)', 'De 2,5 a 40 mm', 'manual-montanari'],
          ['Holgura sinfín-corona admisible (Penta 830)', '1/60: 3,5–40 mm · resto de relaciones: 2,5–40 mm', 'manual-montanari'],
        ],
      },
      {
        title: 'Freno, marcha y primer arranque', doc: 'manual-montanari', rows: [
          ['Regulación del freno de mordazas', 'Abrir con la menor carrera posible; espacio mínimo entre mordaza y polea freno', 'manual-montanari'],
          ['Resortes', 'Se regulan según la carga (EN 81-20, 5.9.2.2.2.1 y 6.3.1)', 'manual-montanari'],
          ['Espesor mínimo de mordazas', '2 mm', 'manual-montanari'],
          ['Primer arranque', 'Una vuelta completa de la polea con el volante; 4–5 carreras con 1/2, 1/4, vacía, 3/4 y llena', 'manual-montanari'],
          ['Encoder', 'Opcional (marcado “Encoder optional” en las cotas)', 'manual-montanari'],
        ],
      },
    ],
    notes: [
      'La carga nominal del Penta / Penta 830 no figura en la parte en español del manual: no se inventa. Se indica como “no indicada”.',
      'Las versiones Penta con bancada alta o baja y protección de polea aparecen en las figuras 10 del manual.',
      'Cumple EN 81-1 / EN 81-20 como órgano de elevación; no debe usarse para elevar la cabina a mano si los paracaídas están activados.',
    ],
    docs: ['manual-montanari'],
    variants: [
      { model: 'penta', label: 'Penta', sub: '250 kg · 3 L de aceite' },
      { model: 'penta830', label: 'Penta 830', sub: '400 kg · 6 L de aceite' },
    ],
    chooser: { loadKg: null, loadText: 'No indicada en el manual (consultar placa)' },
  },
];

export const MACHINE_BY_ID = Object.fromEntries(MACHINES.map(m => [m.id, m]));
