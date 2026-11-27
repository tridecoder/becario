// SALA `vestibulo` — ARTE Y GEOMETRÍA (REDISEÑO P1, docs/GUIA_REDISENO.md §3, §4, §10, §11).
// Vestíbulo nocturno de elincontable.es (planta 0). De izquierda a derecha:
//   ENTRADA   (x 0-152)   mármol claro: puerta de la calle (noche / amanecer), organigrama, cuadro de llaves, ficus.
//   CONTROL   (x 154-218) pizarra con franja de seguridad: mostrador BAJO de Celestino, Ibex, altavoz, cartel colgado.
//   TORNOS    (diagonal)  tres bancadas de acero con alas de cristal; el carril de atrás es el de Bruno.
//   NÚCLEO    (x 224-320) moqueta roja detrás de los tornos: ascensor «0» + escalera que sube (kit.nucleo, FL = 94).
// Profundidad: fondo (paredes y lo que cuelga), plano medio (mostrador, ficus, paraguas, torno, cartel de suelo, fardo) y
// primer plano (bancada delantera de tornos, poste y cordón). Los estados se dibujan por el ESTADO del objeto
// (`puerta_calle`: noche | amanecer; `cuadro_plazas`: normal | tachado) o por el flag que la lógica pone ANTES de la
// línea que lo comenta (`torno_abierto`, `foto_en_organigrama`, `planta_empujada_n`).
import { nucleoGeom } from '../../lib/edificio.js';
import { vestibuloLimpia } from './lib-vestibulo-limpia.js';

const W = 320, FL = 94;
/** [N1] [N12] el cartel de temporada sobre los tornos: una pancarta de tela gastada colgada de dos cordeles, «FELICES
 *  FIESTAS» en letras de fieltro y, debajo, el año tachado y reescrito cuatro veces (cuatro cifras tachadas y una a boli). */
export const CARTEL_FF = { x: 176, y: 4, w: 64, h: 13 };
const N = nucleoGeom('vestibulo', FL);

const isDawn = (view) => !!(view && view.objState && view.objState('puerta_calle') === 'amanecer');

// ------------------------------------------------------------------ geometría de los tornos (diagonal)
const BX = (y) => 216 + (y - 97) * 0.6;           // eje de la línea de tornos en el suelo (x en función de la profundidad)
const BANK = [{ y: 106, d: 5, L: 24, H: 20 }, { y: 124, d: 6, L: 27, H: 22 }, { y: 146, d: 7, L: 30, H: 24 }];

// ------------------------------------------------------------------ puerta de la calle (objeto con ESTADO: noche | amanecer)
const DOOR = { x: 4, y: 28, w: 36, h: 66 };

// ------------------------------------------------------------------ organigrama (frame fijo; la foto en VACANTE es el estado)
const ORG = { x: 51, y: 28, w: 54, h: 62 };
const VAC = { x: ORG.x + 15, y: ORG.y + 49 };

// ------------------------------------------------------------------ cuadro de llaves + línea de sucesión
const CUA = { x: 110, y: 28, w: 24, h: 36 };

// ------------------------------------------------------------------ logo de letras metálicas (pared de la entrada)
const LOGO = { text: 'elincontable.es', cx: 90, y: 14 };

// ------------------------------------------------------------------ mostrador BAJO de Celestino (objeto sorted: tapa de la cintura abajo)
const CT = { x: 158, w: 50, y: 84 };

// (el fardo de periódicos, la caja de Íñigo, el cruasán de Ramírez y el periódico de Maripaz se han ido al mesón del
// epílogo con él: content/rooms/art/meson.art.js, [N14])

// ------------------------------------------------------------------ geometría
const layout = {
  puerta_calle: {
    rect: [4, 25, 40, 71], walkTo: [30, 110], face: 'left',
  },
  organigrama: { rect: [49, 26, 58, 34], walkTo: [78, 108], face: 'up' },
  rama_diseno: { rect: [49, 60, 58, 32], walkTo: [80, 108], face: 'up' },
  cuadro_plazas: {
    rect: [108, 26, 28, 62], walkTo: [122, 108], face: 'up',
  },
  planta_plastico: { rect: [135, 52, 24, 49], walkTo: [147, 110], face: 'up', priority: 1, layer: 'sorted', zy: 101, cache: true },
  pantalla_ibex: { rect: [158, 18, 40, 30], walkTo: [181, 112], face: 'up' },
  altavoz_ibex: { rect: [196, 20, 20, 24], walkTo: [200, 110], face: 'up', priority: 1, cache: true },
  buzon_sugerencias: { rect: [181, 70, 14, 15], walkTo: [186, 112], face: 'up', priority: 1 },
  radio_celestino: {
    rect: [194, 72, 16, 13], walkTo: [201, 112], face: 'up', priority: 1,
    layer: 'sorted', zy: 104, prop: true, cache: true, cachePad: 64,      // el mostrador tapa las piernas de Celestino: se pinta siempre
  },
  // la línea de tornos: el hotspot cubre el carril de Bruno y la bancada central; Bruno se acerca por el lado de la calle
  torno: {
    poly: [[204, 76], [238, 76], [250, 124], [212, 124]], walkTo: [207, 114], face: 'right',
    layer: 'sorted', zy: 124, 
  },
  torno_luces: { rect: [196, 72, 60, 48], layer: 'back', prop: true },
  // [N1] [N12] el cartel «FELICES FIESTAS», colgado del techo sobre los tornos (encima del ascensor y del altavoz: sin solapes)
  cartel_fiestas: { rect: [CARTEL_FF.x, CARTEL_FF.y, CARTEL_FF.w, CARTEL_FF.h + 3], walkTo: [214, 110], face: 'up', cache: true },
  torno_bancada: { rect: [226, 108, 36, 36], layer: 'sorted', zy: 145, prop: true },
  paraguero: { rect: [43, 70, 18, 32], layer: 'sorted', zy: 103, prop: true, cache: true },
  cartel_suelo: { rect: [86, 94, 20, 20], layer: 'sorted', zy: 113, prop: true, cache: true },
  // [N12] la pila de regalos de Ramírez, en el mostrador, delante de Celestino (crece en el Acto II)
  pila_regalos: { rect: [156, 60, 15, 25], walkTo: [148, 112], face: 'up', priority: 2, layer: 'sorted', zy: 105 },
  logo_pared: { rect: [50, 13, 80, 17], walkTo: [74, 108], face: 'up' },
  // el NÚCLEO del kit: coordenadas del contrato (nucleoGeom, FL = 94)
  ascensor_vestibulo: { rect: N.ascensor.rect, walkTo: N.ascensor.walkTo, face: 'up' },
  vestibulo_a_redaccion: { rect: N.escaleras.sube.rect, walkTo: N.escaleras.sube.walkTo, face: N.escaleras.sube.face },
  // Celestino, tras su mostrador bajo (de cintura arriba); Bruno le habla desde la izquierda, de perfil
  celestino: { at: [170, 97, 'down'], walkTo: [138, 122], face: 'right' },
  evaristo_salvedad: { at: [196, 113, 'left'], walkTo: [186, 118], face: 'right' },
};

const ART = {
  room: 'vestibulo',
  rediseno: true,
  width: W,
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // `entrada` (lado de la calle) y `interior` (núcleo) solo se unen por el carril del torno, y solo con el torno abierto
  // (walkbox condicional). La entrada rodea el cartel de suelo mojado y el poste del primer plano.
  walkboxes: [
    { id: 'entrada', poly: [[6, 104], [86, 104], [86, 114], [106, 114], [106, 104], [206, 104], [229, 142], [24, 142], [24, 126], [2, 126], [2, 110]] },
    { id: 'interior', poly: [[234, 104], [314, 104], [318, 142], [257, 142]] },
    { id: 'paso_torno', when: 'torno_abierto', poly: [[198, 107], [242, 107], [247, 117], [200, 117]] },
  ],
  entries: { inicio: [38, 118, 'right'], pecera: N.escaleras.sube.entrada, cpd: N.ascensor.entrada, ascensor: N.ascensor.entrada },
  layout,
  dynamic: true,
};

export default vestibuloLimpia(ART, { W, FL, BX, BANK, DOOR, ORG, VAC, CUA, CT, CARTEL_FF, LOGO, isDawn });
