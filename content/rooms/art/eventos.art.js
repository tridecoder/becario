// SALA `eventos` — La Sala Polivalente (Eventos, planta 2). Arte y geometría. Adenda §13 (sala propia de Eventos).
// 512×144 con scroll. De izquierda a derecha: doble puerta ENTORNADA al Ecosistema (la misma de ojos de buey que se ve desde Marketing; por la rendija, luz lila) · PHOTOCALL con su
// truss, la pared de logos con el hueco «ESPACIO PREMIUM PARA TU CARA», alfombra roja, postes y cordón de terciopelo ·
// aro de luz · flight cases · ESCENARIO (telón negro, pancarta «BIENVENIDOS A» con cinta, cuenta atrás clavada en
// 00:05:00, gong, micro de pie y atril; desde el Acto II, el pulsador rojo del brindis) con las FILAS DE SILLAS delante
// (ciento once en perspectiva; una con el folio «RESERVADO»; [P12] en la punta de la fila de atrás, la cruz vacía de la
// 112) · altavoces · mesa de sonido con el
// cargador de walkies · [P12] la trituradora del rider (desde el Acto II) · mesa de acreditaciones (cajas de lanyards, el
// álbum) · catering con las croquetas bajo campana
// («21:30»). Arriba, de lado a lado, la barra de focos: conos de luz con trama, brillo de lente y dos focos que
// parpadean (el tres del photocall y el del atril). Cruces de cinta americana por todo el suelo.
// Paleta: ciruela oscuro y terciopelo negro, moqueta azul noche, oro de foco, rojo alfombra, cromo de truss.
import { PAL, rect, hline, vline } from '../../../engine/draw.js';
import { eventosLimpia } from './lib-eventos-limpia.js';

const W = 512;
const FL = 98;                                        // línea de suelo

// --------------------------------------------------------------------------------------------- geometría de las sillas
const AISLE_X = 275;                                  // pasillo central, delante del escenario
const ROWS = [{ y: 105, s: 0.74 }, { y: 112, s: 0.81 }, { y: 120, s: 0.9 }, { y: 129, s: 1 }];
const PER_SIDE = 7;
/** centro x de la silla i (0 = junto al pasillo) del lado side (-1 izquierda, +1 derecha) en la fila r */
function chairX(r, side, i) {
  const { s } = ROWS[r];
  return Math.round(AISLE_X + side * (7 * s + (i + 0.5) * 12 * s));
}
const RES = { r: 3, side: -1, i: 0 };                 // la silla del «RESERVADO»: primera fila, junto al pasillo
const RES_X = chairX(RES.r, RES.side, RES.i);
// [P12] la 112 que falta: su cruz de cinta, vacía, en la fila de atrás (la más cercana), en la punta derecha
const CRUZ = { r: 3, side: 1, i: PER_SIDE - 1 };
const CRUZ_X = chairX(CRUZ.r, CRUZ.side, CRUZ.i), CRUZ_Y = ROWS[CRUZ.r].y;
// [P12] la trituradora del rider (desde el Acto II), en el suelo, junto a la mesa de acreditaciones (la de Pilar)
const TRIT = { x: 438, y: 108, w: 14, h: 17 };   // [P15] t4: más arriba, el álbum de la boca pisa la mesa (geo R2)

const layout = {
  eventos_a_ecosistema: { rect: [2, 26, 34, 72], walkTo: [20, 116], face: 'left' },
  photocall: { rect: [44, 20, 103, 78], walkTo: [94, 116], face: 'up' },
  aro_luz: { rect: [150, 34, 22, 64], walkTo: [160, 112], face: 'up' },
  flight_cases: { rect: [176, 58, 28, 40], walkTo: [184, 106], face: 'up' },
  // `focos`: el hotspot ya no es una franja de 444×22 en la zona de globos: es el foco PAR que parpadea (el «tres» del
  // photocall, el de la cena de Navidad), con su propia silueta
  focos: { rect: [113, 3, 20, 20], walkTo: [140, 110], face: 'up' },
  cuenta_atras: { rect: [246, 17, 58, 19], walkTo: [276, 136], face: 'up', priority: 1 },
  pancarta_evento: { rect: [240, 38, 82, 15], walkTo: [280, 136], face: 'up' },
  gong: { rect: [204, 42, 34, 44], walkTo: [186, 106], face: 'right' },
  atril: { rect: [320, 50, 22, 36], walkTo: [330, 136], face: 'up' },
  // las filas de sillas: el bloque (hasta el respaldo de la primera fila); la del «RESERVADO» y la torcida tienen su caja
  sillas_evento: { poly: [[206, 92], [344, 92], [360, 118], [190, 118]], walkTo: [276, 136], face: 'up' },
  silla_reservado: { rect: [RES_X - 19, 114, 38, 17], walkTo: [RES_X, 136], face: 'up', priority: 1 },
  // [P12] la cruz vacía de la 112 (última fila, la más cercana, a la derecha); sustituye a la silla torcida de Comercial
  cruz_112: { rect: [CRUZ_X - 8, 117, 16, 15], walkTo: [CRUZ_X + 2, 137], face: 'up', priority: 2 },
  // [P12] desde el Acto II: el pulsador rojo del brindis (junto al atril) y la trituradora del rider (junto a la mesa)
  pulsador_rojo: { rect: [310, 60, 13, 23], walkTo: [318, 136], face: 'up', priority: 2 },
  trituradora: { rect: [TRIT.x - 1, TRIT.y - 1, TRIT.w + 2, TRIT.h + 1], walkTo: [TRIT.x - 8, 116], face: 'right', priority: 1,
    layer: 'sorted', zy: TRIT.y + TRIT.h },
  album_trituradora: { rect: [TRIT.x - 5, TRIT.y - 12, 25, 13], walkTo: [TRIT.x - 8, 116], face: 'right', priority: 3,
    layer: 'sorted', zy: TRIT.y + TRIT.h + 1 },
  mesa_sonido: { rect: [386, 62, 40, 36], walkTo: [406, 108], face: 'up' },
  mesa_acreditaciones: { rect: [432, 76, 52, 22], walkTo: [456, 108], face: 'up' },
  cajas_lanyards: { rect: [436, 55, 22, 21], walkTo: [447, 108], face: 'up', priority: 1 },
  // el álbum de P14a: 20×11 con «FOTOS» y canto vivo (antes 15×8)
  album_eventos_hotspot: { rect: [460, 62, 25, 14], walkTo: [470, 108], face: 'up', priority: 2 },
  catering_croquetas: { rect: [486, 58, 24, 40], walkTo: [496, 110], face: 'up' },
  marcas_cinta: { rect: [154, 127, 26, 11], walkTo: [167, 138], face: 'down' },
  // Pilar Escaleta, en la alfombra roja, delante de su photocall (la pared blanca detrás la recorta)
  pilar_escaleta: { at: [128, 124, 'left'], walkTo: [104, 127], face: 'right' },
};

/** Dígito de siete segmentos (5×9). */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function seg7(g, x, y, d, on, off) {
  const s = SEG[d] || '';
  const S = { a: [x + 1, y, 3, 1], b: [x + 4, y + 1, 1, 3], c: [x + 4, y + 5, 1, 3], d: [x + 1, y + 8, 3, 1], e: [x, y + 5, 1, 3], f: [x, y + 1, 1, 3], g: [x + 1, y + 4, 3, 1] };
  for (const [k, r] of Object.entries(S)) rect(g, r[0], r[1], r[2], r[3], s.includes(k) ? on : off);
}
export function drawCountdown(g, text, colon = true) {
  const x = 247, y = 18, w = 56, h = 17;
  rect(g, x - 1, y - 1, w + 2, h + 2, PAL.metal[3]); rect(g, x, y, w, h, PAL.ink[0]);
  hline(g, x - 1, y - 1, w + 2, PAL.metal[5]);
  let cx = x + 4;
  for (const ch of text) {
    if (ch === ':') { if (colon) { rect(g, cx, y + 6, 1, 1, PAL.red[6]); rect(g, cx, y + 10, 1, 1, PAL.red[6]); } cx += 3; continue; }
    seg7(g, cx, y + 4, ch, '#ff3a28', '#2a0c0c');
    cx += 7;
  }
  vline(g, x + 10, y - 3, 2, PAL.metal[4]); vline(g, x + w - 11, y - 3, 2, PAL.metal[4]);
}

const ART = {
  room: 'eventos',
  width: W,
  rediseno: true,
  dynamic: true,                                       // [P12] la pancarta, la lista y la cruz de la 112 cambian con la noche
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // el bloque de sillas no se pisa: se rodea por la izquierda (photocall), por delante (pasillo de cinta) y por la derecha
  walkboxes: [{ id: 'suelo', poly: [[6, 102], [194, 102], [176, 131], [370, 131], [388, 102], [506, 102], [510, 142], [2, 142]] }],
  entries: { ecosistema: [30, 118, 'right'] },
  layout,
};
export default eventosLimpia(ART, { W, FL, AISLE_X, ROWS, PER_SIDE, chairX, RES, CRUZ, CRUZ_X, CRUZ_Y, TRIT, drawCountdown });
