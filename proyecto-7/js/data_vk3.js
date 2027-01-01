// Manual del pesacargas VK-3 (Micelect, revisado en abril de 2002).
// 8 páginas escaneadas sin capa de texto: transcripción directa de las imágenes
// (5 1 MNUAL PESACARGAS.pdf, pp. 1–8). Cada bloque cita la página del manual.

export const VK3_MANUAL = {
  source: '5 1 MNUAL PESACARGAS.pdf · Manual VK-3 (Micelect, rev. abril de 2002)',
  rev: 'Revisado en abril de 2002',

  panel: {
    leds: [
      ['AL-C', 'Alarma de carga completa'],
      ['AL-S', 'Alarma de sobrecarga'],
      ['AUX', 'Alarma auxiliar'],
    ],
    display: 'Display de 4 dígitos de 7 segmentos',
    keys: [
      ['MENU', 'Recorre los parámetros del menú y confirma/almacena'],
      ['→', 'Entra a modificar el parámetro y fija el dígito'],
      ['↑', 'Incrementa el valor del dígito / muestra el contenido'],
    ],
    terminals: ['EXC +', 'EXC −', 'IN +', 'IN −', 'MALLA'],
    relays: [
      ['AL-C', 'Bornes 1-2-3 (conmutación: 1 común, 2 y 3)'],
      ['AL-S', 'Bornes 4-5-6'],
      ['AUX', 'Bornes 7-8-9'],
    ],
    cabin: 'Salida display de cabina MB-D (bornes con pictograma de cabina)',
    power: ['220~ (alimentación 220 V alterna)', 'HOLD (entrada de bloqueo de medición)'],
    source: '5 1 MNUAL PESACARGAS.pdf · p. 1 (fotografía del equipo)',
  },

  dims: {
    cols: ['Cota', 'Valor (mm)'],
    rows: [
      ['Ancho total', 153],
      ['Entre ejes de montaje', 139],
      ['Ancho de caja', 72],
      ['Ancho total con pestañas', 86],
      ['Fondo', 42],
      ['Fondo con carril', 41],
      ['Pestaña de fijación', 11],
      ['Taladro de fijación', 'Ø3,5'],
      ['Alto', 35],
    ],
    note: 'Cotas del plano de la página 1: ancho total 153 mm, 139 mm entre ejes, caja 72 mm (86 mm con pestañas), fondo 42 mm (41 mm con carril), pestaña 11 mm, taladro Ø3,5 mm y 35 mm.',
    source: '5 1 MNUAL PESACARGAS.pdf · p. 1',
  },

  wiring: {
    cell: ['Rojo', 'Negro', 'Verde', 'Blanco', 'Malla'],
    rows: [
      ['Célula de carga', 'Rojo, negro, verde y blanco (EXC+/EXC−/IN+/IN−) + malla'],
      ['Alimentación', '220~ (230 V alterna, 50–60 Hz, 60 mA)'],
      ['HOLD', '24–220 V alterna o continua: bloquea la medición mientras el ascensor está en marcha'],
      ['Relés AL-C / AL-S / AUX', 'Contactos conmutados libres de tensión en bornes 1-2-3, 4-5-6 y 7-8-9'],
      ['Display de cabina', 'Salida para LED/zumbador (CC 7,5 V máx., 75 mA) o display progresivo MB-D a dos hilos sin polaridad'],
    ],
    hold: 'Con el ascensor en marcha la medida del peso no es buena: HOLD bloquea la medición; el display de cabina parpadea y los relés y el display conservan su estado hasta desactivar HOLD, lo que debe ocurrir después de detenerse el ascensor.',
    source: '5 1 MNUAL PESACARGAS.pdf · pp. 1–2',
  },

  cabinDisplay: [
    ['a) Salida intermitente (LED)', 'Ante sobrecarga, salida intermitente con polaridad para LED y zumbador. Corriente continua 7,5 V máx., 75 mA.'],
    ['b) Display progresivo MB-D', 'Display progresivo de cabina MB-D a dos hilos, sin polaridad: se enciende hasta la cabeza con AL-C y avisa óptica y sonoramente con AL-S.'],
  ],

  keysHelp: [
    ['MENU', 'Recorre cíclicamente los parámetros del menú. Para volver al peso se pulsa hasta el final del ciclo o se mantiene pulsada 2 s.'],
    ['→', 'Entra a modificar el parámetro seleccionado.'],
    ['↑', 'Muestra el contenido del parámetro.'],
    ['CLAV', 'Parpadea cuando pide la clave; si la clave es 0 el acceso queda libre hasta el modo de bajo consumo.'],
  ],

  menuTree: [
    'Peso (display normal)',
    'MENU → CLAV (solo si la clave es distinta de 0)',
    'AL C (alarma de completo)',
    'AL S (alarma de sobrecarga)',
    'AL A (alarma auxiliar)',
    'CErO (puesta a cero con cabina vacía)',
    'PESO (ajuste con peso conocido en cabina)',
    'CELL (ajuste de células de transmisión directa, modelo TCE)',
    'CAdE (compensación de cadena)',
    'ConF (configuración de salida de display y estado de relés)',
    'CLAV (clave de acceso)',
    '→ vuelta al peso',
  ],

  paramEdit: [
    'Elegir el parámetro con MENU.',
    'Pulsar → para entrar: el dígito de la izquierda queda intermitente.',
    'Fijar el valor con → (pasa al siguiente dígito) y ↑ (cambia el dígito).',
    'Pulsar MENU dos veces: la primera recoge el valor (display intermitente durante 10 s); la segunda confirma y almacena.',
    'Si no se pulsa MENU la segunda vez antes de terminar la intermitencia, la operación no se almacena y el display vuelve al parámetro.',
  ],

  calibration: {
    normal: [
      'CErO con la cabina vacía: pulsar → y después MENU mientras parpadea para confirmar; el display hace una cuenta atrás y pasa a mostrar PESO.',
      'Si no se pulsa MENU antes de 10 s, no se almacena y el display vuelve a CErO.',
      'PESO con un peso conocido dentro de la cabina: pulsar → (recomendado un mínimo del 50 % de la carga completa).',
      'Fijar el valor con → y ↑ y pulsar MENU dos veces para grabar; cuenta atrás y el display pasa a CELL.',
      'Si no se pulsa MENU la segunda vez antes de terminar la intermitencia, no se almacena y vuelve a mostrar PESO.',
    ],
    tce: [
      'El modelo TCE (células de transmisión directa) no necesita introducir un peso conocido en la cabina.',
      'Realizar el cero igual que en la calibración normal.',
      'Entrar en CELL con → y asignar con → y ↑ el valor de carga de la célula: viene en el extremo del cable y es su valor de calibración de fábrica.',
      'Pulsar MENU dos veces para grabar; cuenta atrás y el display pasa al siguiente parámetro (CAdE).',
    ],
  },

  alarms: {
    rows: [
      ['AL C', 'Completo', 'Carga a partir de la cual el ascensor está completo. Al superarla cambia de estado el relé de completo y el display de cabina MB-D se enciende hasta la cabeza.'],
      ['AL S', 'Sobrecarga', 'Carga a partir de la cual el ascensor está en sobrecarga. Al superarla cambia el relé de sobrecarga y el display de cabina MB-D lo indica óptica y sonoramente; en caso de conectar un LED a la salida, se enciende intermitentemente.'],
      ['AL A', 'Auxiliar', 'Carga a partir de la cual cambia el relé auxiliar. No tiene función específica: puede programarse con cualquier valor para encender una lámpara, activar un zumbador, detectar una carga mínima, etc.'],
    ],
    note: 'Las alarmas se ajustan solo con el teclado, sin ningún peso, siguiendo el apartado 4 (modificación de un parámetro).',
    source: '5 1 MNUAL PESACARGAS.pdf · p. 4 (apartado 7)',
  },

  aux: {
    cade: 'CAdE: compensación de cadena. Permite compensar la diferencia de peso entre plantas producida por la cadena. Se introduce el peso aproximado de la cadena, con un máximo permitido de 50 kg; si se pone a cero, la compensación queda anulada.',
    conf: {
      cols: ['Configuración', 'Estado de los relés', 'Salida de display de cabina'],
      rows: [
        ['ConF = 0', 'ON', 'Activación intermitente (LED)'],
        ['ConF = 1', 'ON', 'Activación progresiva (MB-D)'],
        ['ConF = 2', 'OFF', 'Activación intermitente (LED)'],
        ['ConF = 3', 'OFF', 'Activación progresiva (MB-D)'],
      ],
    },
    clav: [
      'Protege los parámetros frente a modificaciones. El equipo sale de fábrica con la clave 0000, que permite el acceso libre a la modificación de parámetros.',
      'Con otra clave distinta de 0000, el acceso a la modificación queda protegido.',
      'Al entrar en los menús, CLAV parpadea pidiendo la clave; con → (mientras CLAV parpadea) aparece un número que se sustituye por la clave correcta.',
      'Si se olvida la clave, apuntar el número que aparece y llamar al proveedor: indicará la clave correcta.',
    ],
    source: '5 1 MNUAL PESACARGAS.pdf · p. 5 (apartado 8)',
  },

  lowPower: {
    why: 'El display es lo que más consume y no está visible, por eso existe un modo de bajo consumo en el que se apaga presentando un segmento rotativo para indicar que sigue funcionando.',
    enter: [
      'Al conectar el equipo a la red presenta el peso durante 3 minutos; si no se toca ninguna tecla pasa automáticamente a bajo consumo.',
      'Al pasar una hora desde la última pulsación de una tecla.',
      'Mientras presenta el peso, pulsando la tecla ↑ durante dos segundos.',
    ],
    exit: 'Para salir del modo de bajo consumo hay que pulsar una tecla.',
    source: '5 1 MNUAL PESACARGAS.pdf · p. 5 (apartado 9)',
  },

  power: {
    cols: ['Característica', 'Valor'],
    rows: [
      ['Alimentación', '220 V, 60 mA, 50–60 Hz'],
      ['Fusible', '100 mA'],
      ['Tensión de salida para display de cabina (LED/zumbador)', 'CC 7,5 V máx., 75 mA'],
    ],
    source: '5 1 MNUAL PESACARGAS.pdf · p. 6 (apartado 10)',
  },

  fuse: 'Fusible de 100 mA. Para cambiarlo: desconectar el equipo, retirar los 5 tornillos de la tapa trasera y localizar el portafusibles vertical de bayoneta situado junto al transformador.',
  fuseSource: '5 1 MNUAL PESACARGAS.pdf · p. 6 (apartado 11)',

  errors: {
    cols: ['Mensaje', 'Significado (manual, apartado 12)'],
    rows: [
      ['Err1', 'Célula mal conectada, averiada o cable cortado.'],
      ['Err2', 'Desbordamiento negativo, o célula en sentido contrario / mal conectada.'],
      ['Err3', 'Desbordamiento positivo (peso superior al nominal).'],
      ['Err4', 'Polaridad cambiada al ajustar el peso: revisar la conexión y repetir cero (CErO) y peso (PESO).'],
      ['Err5', 'Salida de display de cabina en cortocircuito: localizar y eliminar el cortocircuito, apagar el VK-3 y volver a conectarlo.'],
    ],
    note: 'Ante un error se activan todas las alarmas y el ascensor queda bloqueado.',
    source: '5 1 MNUAL PESACARGAS.pdf · p. 7 (apartado 12)',
  },

  quickGuide: [
    'MENU busca el parámetro; → accede a él.',
    '→ y ↑ modifican el valor.',
    'MENU dos veces guarda el valor.',
    'Configurar en orden: AL C, AL S, AL A (si se usa), CErO con el ascensor vacío (→ y MENU, cuenta atrás) y PESO con una carga ≥ 50 % del completo y el valor introducido. Primero el cero y después el peso.',
  ],
  quickGuideSource: '5 1 MNUAL PESACARGAS.pdf · p. 7 (apartado 13)',

  notes: [
    'El valor PESO no puede verse (solo se modifica).',
    'Con la tecla CLAV se muestra la versión del programa.',
  ],
  notesSource: '5 1 MNUAL PESACARGAS.pdf · p. 3',
};
