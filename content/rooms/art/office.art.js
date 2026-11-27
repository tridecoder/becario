// SALA `office` — en pantalla «VENDING» (orden de dirección 1). ARTE Y GEOMETRÍA (rediseño, docs/GUIA_REDISENO.md §4,
// §10). Biblia §3.3 + adenda §8bis. La sala del café, sin más: una sola salida, el arco a la Redacción (orden 2: la Redacción de
// papel ya no se alcanza desde aquí; la Secretaría de Custodia se mudó a la Redacción, orden 3). De izquierda a derecha:
// el ARCO ABIERTO a la Redacción, sin hoja (placa «1 REDACCIÓN ◄ / REDACCIÓN WEB»; por él se ve el vestíbulo de planta), nevera con su cartel, la MÁQUINA DE VENDING (la que da
// nombre a la sala: le queda una bolsa de pipas), pilastra, GERTRUDIS grande (66 px) en el centro y sin nada delante,
// pilastra, tablón (hilo del yogur, porra, hoja de firmas) sobre la encimera con la COLA DE NUEVE TUPPERS ante el
// microondas y el fregadero, y en el rincón la fuente de agua que gotea (de ahí el cartel de «suelo mojado» del primer
// plano). En el plano medio, una mesa alta rompe el suelo vacío; el walkbox la rodea.
import { rect } from '../../../engine/draw.js';
import * as kit from '../../lib/kit.js';
import { officeLimpia } from './lib-office-limpia.js';

const W = 320;
const FL = 94; // línea pared / suelo

// geometría de los elementos (compartida por el dibujo y el layout)
const VENDING = { x: 88, y: 22, w: 42, h: 72 };      // la máquina de vending (donde estaba el ventanuco de Custodia)
const GER_AT = [164, 96, 'down'];                      // pies de Gertrudis (máquina de 66 px: escala 1,5)
const MESA = { x: 214, y: 111, w: 36 };                // mesa alta: tablero y patas hasta y 134
const MESA_ZY = 136;

// ------------------------------------------------------------------ fluorescente que parpadea (animate: detrás de los actores)
function flicker(t) {
  const c = (t || 0) % 6400;
  if (c > 4000 && c < 4070) return 0;
  if (c > 4150 && c < 4200) return 0.3;
  if (c > 4260 && c < 4300) return 0;
  if (c > 5600 && c < 5640) return 0.5;
  return 1;
}

// ------------------------------------------------------------------ geometría
const layout = {
  office_a_pecera: { rect: [4, 12, 36, 84], walkTo: [28, 108], face: 'left' },
  nevera: { rect: [44, 32, 40, 62], walkTo: [64, 108], face: 'up' },
  maquina_vending: { rect: [VENDING.x, VENDING.y, VENDING.w, VENDING.h], walkTo: [109, 108], face: 'up' },
  microondas: { rect: [201, 48, 55, 24], walkTo: [226, 108], face: 'up' },
  tablon: { rect: [199, 18, 20, 30], walkTo: [208, 108], face: 'up' },
  porra_plazas: { rect: [219, 23, 19, 18], walkTo: [224, 108], face: 'up', priority: 1 },
  hoja_firmas: { rect: [241, 20, 14, 24], walkTo: [246, 108], face: 'up', priority: 1 },
  cartel_cortado: { rect: [219, 78, 55, 14], walkTo: [250, 108], face: 'up' },
  fregadero: { rect: [257, 52, 21, 25], walkTo: [267, 108], face: 'up' },
  // mueble de plano medio: tapa lo que queda detrás de su tablero y se rodea por el walkbox (sin hotspot)
  mesa_alta: { rect: [MESA.x - 12, MESA.y - 4, MESA.w + 12, 28], layer: 'sorted', zy: MESA_ZY, prop: true, cache: true, cachePad: 4 },
  // Gertrudis: máquina de 66 px (escala 1,5 desde onEnter). Bruno le habla desde la izquierda, nunca delante (taparía el
  // LCD). Gervasio (Acto III) se planta DELANTE de ella: su cabeza queda por debajo del LCD.
  gertrudis: { at: GER_AT, walkTo: [134, 110], face: 'right' },
  gervasio_acta: { at: [170, 119, 'up'], walkTo: [136, 128], face: 'right' },
  // [P3] plan §4.4: uno de Mercados, escondido al final de la cola del microondas (junto a la fuente, sin tapar hotspots)
  mercados_1: { at: [292, 106, 'left'], walkTo: [266, 120], face: 'right' },   // [integrador] desde un lado (≥ 24 px)
  // [P3] el táper que suelta al huir: rueda hasta Bruno (9×6 px en el suelo)
  taper_suelo: { rect: [255, 124, 13, 9], walkTo: [278, 132], face: 'left' },
};

// plan §4.1: piloto rojo de 2×2 y «EN DIRECTO» en microfuente sobre el LCD (office_emision = 1); con 2, el LCD se apaga
// un instante (el parpadeo de dos veces al entrar en directo). Gertrudis: pies en GER_AT, 44 px de sprite a escala 1,5.
function drawEmision(g, view, t) {
  const e = Number(view.flag('office_emision')) || 0;
  if (!e) return;
  const s = 1.5, top = GER_AT[1] - 43 * s, x0 = GER_AT[0] - 17 * s;
  if (e === 2) { rect(g, Math.round(x0 + 5 * s), Math.round(top + 6 * s), Math.round(24 * s), Math.round(9 * s), '#020604'); return; }
  const on = Math.floor((t || 0) / 400) % 2 === 0;
  const ty = Math.round(top + 1);                       // sobre el calientatazas, justo encima del LCD (bajo los globos)
  rect(g, GER_AT[0] - 25, ty - 1, 50, 7, '#08060e');
  rect(g, GER_AT[0] - 23, ty + 1, 2, 2, on ? '#ff3020' : '#601810');
  kit.micro(g, 'EN DIRECTO', GER_AT[0] + 3, ty, '#ff5040', { align: 'center', registrar: false });
}

const ART = {
  room: 'office',
  width: W,
  rediseno: true,
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // suelo con forma: franja de atrás, bloque izquierdo, bloque derecho y franja delantera rodean la mesa alta y el cartel
  walkboxes: [
    { id: 'fondo', poly: [[6, 101], [314, 101], [316, 111], [4, 111]] },
    { id: 'izq', poly: [[2, 108], [210, 108], [210, 142], [2, 142]] },
    { id: 'der', poly: [[256, 108], [316, 108], [316, 124], [288, 124], [288, 142], [256, 142]] },
    { id: 'frente', poly: [[2, 134], [290, 134], [290, 142], [2, 142]] },
  ],
  entries: { pecera: [30, 112, 'right'] },
  layout,
  overlay(g, view, t) { drawEmision(g, view, t); },
  // el parpadeo oscurece la sala un instante (los actores, solo el 22 %)
  penumbra(view, t) {
    const f = flicker(t);
    if (f >= 0.9) return null;
    return { color: '#080614', alpha: 0.28 * (1 - f), spots: [] };
  },
};

export default officeLimpia(ART, { W, FL, VENDING, GER_AT, MESA });
