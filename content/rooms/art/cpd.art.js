// SALA `cpd` — ARTE Y GEOMETRÍA (REDISEÑO P1, docs/GUIA_REDISENO.md §3, §4, §10, §11).
// Sótano −1 de elincontable.es, en luz azul fría. De izquierda a derecha:
//   NÚCLEO         (x 0-96)    terrazo; caja de escalera CERRADA («SOLO EVACUACIÓN», no hay escalera en la planta −1) y el
//                              ascensor «−1» (kit.nucleo, FL = 94); placa «−1 SISTEMAS».
//   PASILLO FRÍO   (x 96-226)  falso suelo técnico, armarios 24-27 con la luz azul; carro de consola exento en el plano medio,
//                              rejilla del suelo, ventilador con cuña de papel; rótulo de zona «SISTEMAS» colgado.
//   PUESTO DE PACO (x 226-320) moqueta gris, mampara «SISTEMAS» con las llaves, mesa con el contador de tickets; Paco SENTADO.
// Profundidad: fondo (racks y pared), plano medio (carro, ventilador, atril del libro, mesa de Paco, papel continuo, rejilla)
// y primer plano (bobina de cable). El armario 27 y el papel continuo se dibujan por su ESTADO (§11).
import { PAL, rect, hline, vline, line } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { nucleoGeom } from '../../lib/edificio.js';
import { cpdLimpia, planoRegleteroLimpio, primerPlanoRubenLimpio, planoRedaccionOscurasLimpio } from './lib-cpd-limpia.js';

const W = 320, FL = 94;
const N = nucleoGeom('cpd', FL);
// armarios 24-27 (pasillo frío) y 28-30 (detrás de la mesa de Paco); el 22 y el 23 ya no caben junto al núcleo
const CABS = [
  { n: 24, x: 102, w: 21 }, { n: 25, x: 125, w: 21 }, { n: 26, x: 148, w: 20 }, { n: 27, x: 170, w: 32 },
  { n: 28, x: 242, w: 24 }, { n: 29, x: 268, w: 24 }, { n: 30, x: 294, w: 24 },
];
const C27 = CABS.find(c => c.n === 27);

const CNT = { x: 238, y: 30, w: 68, h: 19 };

/** [N2] Las catorce cajas de roscón, vacías y aplastadas, apiladas junto al 27 (Actos I-II; en el Acto III se recogen). */
export const CAJAS = { x: 149, y: 90 };
/** [P12] [P14] La silla 112 de Eventos: plegable, granate como las de la Sala Polivalente, con su cruz de cinta pegada a
 *  las patas (la pista visible de la 112). (x, fy) = esquina izquierda de las patas, en el suelo del armario. */
export function sillaPlegable(g, x, fy, k = 1) {
  const S = (n) => Math.round(n * k);
  const seat = fy - S(10), top = fy - S(24);
  // patas en X (cromadas) y la cruz de cinta gris que las envuelve
  line(g, x + S(1), seat, x + S(9), fy, PAL.metal[5]); line(g, x + S(9), seat, x + S(1), fy, PAL.metal[4]);
  line(g, x, fy, x + S(10), fy, '#b8b8b2');
  rect(g, x + S(2), fy - S(4), S(7), Math.max(1, S(2)), '#c8c8c0'); rect(g, x + S(4), fy - S(6), Math.max(1, S(2)), S(6), '#c8c8c0');
  // asiento y respaldo
  rect(g, x, seat - 1, S(11), Math.max(2, S(2)), PAL.red[1]); hline(g, x, seat - 1, S(11), PAL.red[3]);
  vline(g, x + 1, top, seat - top, PAL.metal[4]); vline(g, x + S(9), top, seat - top, PAL.metal[3]);
  rect(g, x + 1, top, S(9), S(7), PAL.red[2]); hline(g, x + 1, top, S(9), PAL.red[4]); hline(g, x + 2, top + 1, S(6), PAL.red[3]);
  if (k >= 2) kit.micro(g, '112', x + 1 + S(4.5), top + S(2), PAL.paper[7], { align: 'center' });   // en el primer plano se lee
}

/** [P14] La máquina de bocadillos del sótano, junto al ascensor (decorado; la cita la llamada de los atunes de
 *  Evaristo): roja, con el cristal de las espirales vacías y la última fila, la del atún, también vacía. 15×34. */
export const MAQUINA = { x: 35, y: 64, w: 14, h: 30 };

// ------------------------------------------------------------------ mesa de Paco (plano medio, tapa de la cintura abajo al sentado)
const MESA = { x: 240, y: 84, w: 62 };

// ------------------------------------------------------------------ [PC] E5 §2.2.4 el REGLETERO (id `regleta_r3`)
// Tablero de 42×20 atornillado al pie de los armarios 24-25: cinco regletas horizontales con su brida y su piloto. La R-3
// lleva un pósit amarillo de Paco que le tapa la etiqueta; la R-5, etiqueta roja. De la R-3 sube el cable gris a la
// Redacción (la pantalla de métricas). A 320×200 las etiquetas no se leen: el plano detalle (`planoRegletero`) las enseña.
// `REGLETERO.off` (1-5, 0 = ninguna): la regleta que Bruno tiene desenchufada en ese segundo (lo pone cpd.js; no se guarda).
export const REGLETERO = { off: 0 };
const REG = { x: 104, y: 75, w: 42, h: 20 };

/** Plano detalle del regletero (api.detalle): cinco regletas con sus etiquetas legibles en la fuente del juego.
 *  r = { x, y, w, h } en pantalla; o.r3 = la R-3 encendida; REGLETERO.off = la que está desenchufada en ese segundo. */
export function planoRegletero(g, r, t, o = {}) {
  planoRegleteroLimpio(g, r, t, o, REGLETERO);
}

// ------------------------------------------------------------------ [P1] primer plano de Rubén en su nido (plan §4.6)
/** Plano detalle de 160×100 (api.detalle): Rubén de pie dentro del armario 27, entre cables, con la cara verde del monitor.
 *  `r` = { x, y, w, h } en coordenadas de pantalla; t = ms desde que se abrió (parpadeo y boca). */
export function primerPlanoRuben(g, r, t) {
  primerPlanoRubenLimpio(g, r, t);
}

// ------------------------------------------------------------------ [PC] E6 §2.1 «MIENTRAS, EN LA REDACCIÓN»
/** Plano detalle de la Redacción a oscuras (api.detalle, ≈ 244×98) mientras la R-3 está desenchufada: arriba, la pantalla
 *  de métricas apagada; a la izquierda, el monitor de Yoli (único foco de luz) con su silueta delante; a la derecha, el cono
 *  de la linterna de Anselmo, que cruza hacia el monitor (1 px cada 60 ms). Sin texto hablado dentro del dibujo.
 *  `c` = { pub }: con `pub`, el monitor dice «PUBLICADO» en verde y parpadea cada 400 ms. */
export function planoRedaccionOscuras(g, r, t, c = {}) {
  planoRedaccionOscurasLimpio(g, r, t, c);
}

// ------------------------------------------------------------------ geometría
const layout = {
  ascensor_cpd: { rect: N.ascensor.rect, walkTo: N.ascensor.walkTo, face: 'up' },            // núcleo del kit (FL = 94)
  armarios: { rect: [102, 28, 66, 46], walkTo: [128, 108], face: 'up', priority: -1 },   // [I2] hasta el regletero de E5 (sin solape, geo R2)
  // [P12] el armario deja libre su cuarto de abajo a la izquierda (la silla plegable del nido; geo R2: solapes ≤ 30 %):
  // la caja llega hasta la pegatina y el dibujo sigue siendo el mismo
  armario_27: { rect: [170, 28, 32, 44], walkTo: [186, 110], face: 'up', priority: 1 },
  // [P15] tanda 4: el tercio de abajo del armario 27 (la rendija del papel), clicable cuando no está la silla delante
  armario_27_bajo: { rect: [170, 72, 32, 22], walkTo: [186, 110], face: 'up', priority: 1 },
  // [P12] la silla plegable del nido (la 112 de Eventos): la dibuja el armario abierto; aquí, solo su caja
  silla_armario: { rect: [171, 66, 13, 25], walkTo: [176, 110], face: 'up', priority: 3 },
  papel_continuo: {
    rect: [176, 94, 32, 38], walkTo: [190, 111], face: 'up', priority: 2,
  },
  ventilador: { rect: [203, 30, 22, 70], walkTo: [214, 112], face: 'up' },
  libro_visitas: { rect: [225, 62, 16, 38], walkTo: [232, 112], face: 'up', cache: true },
  contador_tickets: { rect: [238, 30, 68, 19], walkTo: [272, 112], face: 'up' },
  registro_tickets: {
    rect: [240, 74, 31, 10], walkTo: [250, 114], face: 'up', priority: 1,
    layer: 'sorted', zy: 103, prop: true, 
  },
  cementerio_ratones: { rect: [299, 86, 19, 18], walkTo: [306, 112], face: 'up', cache: true },
  // [P14] la máquina de bocadillos, junto al ascensor, delante de la persiana de evacuación (decorado con Mirar)
  maquina_bocadillos: { rect: [MAQUINA.x - 1, MAQUINA.y - 1, MAQUINA.w + 2, MAQUINA.h + 1], walkTo: [44, 110], face: 'up', cache: true },
  // [PC] E5: el regletero (paso 21), al pie de los armarios 24-25; Bruno se pone a su izquierda para no taparlo
  regleta_r3: { rect: [REG.x - 1, REG.y - 1, REG.w + 2, REG.h + 2], walkTo: [96, 108], face: 'right', priority: 2,
    },
  rejilla_cpd: { rect: [112, 121, 36, 15], walkTo: [130, 116], face: 'down', cache: true },
  // [N2] las cajas de roscón vacías, junto al 27 (entre el regletero y el armario; Actos I-II)
  cajas_roscon: { rect: [147, 72, 22, 19], walkTo: [134, 110], face: 'right', priority: 1 },
  carro_kvm: { rect: [144, 90, 28, 36], layer: 'sorted', zy: 125, prop: true },
  // Paco, SENTADO tras su mesa (la mesa le tapa de la cintura abajo); Bruno le habla desde la izquierda, de perfil
  paco_ticket: { at: [277, 96, 'down'], pose: 'sentado', walkTo: [246, 126], face: 'right' },
  // Rubén: `dentro` = de pie dentro del armario abierto (escena 7.3); luego sale y se queda delante del nido. Bruno le habla desde la derecha.
  ruben: { at: [186, 106, 'down'], walkTo: [214, 118], face: 'left', positions: { dentro: { at: [187, 93, 'down'] } } },
};

const ART = {
  room: 'cpd',
  rediseno: true,
  width: W,
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // el suelo rodea el carro de consola (exento): se pasa por delante, por los lados y por la franja de detrás
  walkboxes: [
    { id: 'tras', poly: [[24, 100], [316, 100], [318, 113], [22, 113]] },
    { id: 'izq', poly: [[24, 112], [143, 112], [143, 142], [22, 142]] },
    { id: 'der', poly: [[172, 112], [318, 112], [318, 142], [172, 142]] },
    { id: 'delante', poly: [[22, 129], [318, 129], [318, 142], [22, 142]] },
  ],
  entries: { vestibulo: N.ascensor.entrada, ascensor: N.ascensor.entrada },
  layout,
};

export default cpdLimpia(ART, { W, FL, CABS, C27, CNT, MESA, REG, MAQUINA, CAJAS, REGLETERO });
