// SALA `meson` — el reservado del MESÓN LA BOBINA, pegado a la rotativa. NAVIDAD · tanda 4 ([N14] [N17]; docs/
// GUION_PROPUESTA_LIMPIO.md, «Final y epílogo»). Solo sale en el epílogo (sábado, 0:50): no tiene salidas ni hotspots,
// la escena la mueve content/escenas/final.js. Decorado pequeño, del tamaño del Vending (320 px).
// De izquierda a derecha: la pared del mesón «de siempre de la casa» con las fotos de sus comidas, la VENTANA a la nave de
// la Benita (encendida: el papel corre), más fotos (la de la «Comida de verano, 1998», junto a la puerta) y la PUERTA de la
// calle. Delante, la MESA PARA CUARENTA: treinta y ocho servicios sin tocar, el de Brais (fila de atrás, el último) y el de
// Bruno, en la cabecera de la derecha; el menú, el roscón (entero / cortado), y lo que se va dejando: el fardo de
// periódicos (en el suelo), el jamón de Ramírez y la bandeja de croquetas de Pilar.
// Decorado de temporada DECADENTE (content/rooms/art/lib-limpio.js): espumillón pelado en la viga, una bola sola, un copo
// de papel en el cristal. Nada religioso, ni villancicos, ni titulares.
import { rect, hline, vline, ellipse } from '../../../engine/draw.js';
import { drawText } from '../../../engine/font.js';
import { roscon } from './lib-limpio.js';
import { mesonLimpia, jamonLimpio, bandejaLimpia, fardoLimpio, foto98Limpia, detalleHabaLimpio } from './lib-meson-limpia.js';

const W = 320;
const FL = 92;                                        // línea pared / suelo
const VENT = { x: 104, y: 16, w: 100, h: 42 };        // la ventana a la nave de la rotativa
const PUERTA = { x: 288, y: 30, w: 26, h: 62 };       // la puerta de la calle
export const FOTO_98 = { x: 258, y: 24, w: 20, h: 15 };   // «Comida de verano, 1998»
const MESA = { x0: 34, x1: 246, y0: 96, y1: 110, faldon: 118 };   // tablero (de atrás a delante) y el mantel que cuelga
const MESA_ZY = 119;
// los servicios: fila de atrás (19: 18 sin tocar y el de Brais, el último) y de delante (20 sin tocar); Bruno, en la
// cabecera. 18 + 20 = 38 sin tocar.
const ATRAS = Array.from({ length: 19 }, (_, i) => Math.round(43 + i * 10.3));
const DELANTE = Array.from({ length: 20 }, (_, i) => Math.round(40 + i * 9.6));
const Y_ATRAS = 99, Y_DELANTE = 106;
const CABECERA = { x: 240, y: 103 };
export const ROSCON = { x: 205, y: 100, w: 14 };

// las piezas sueltas de la escena (content/escenas/final.js), en planos de color: lib-meson-limpia.js
export { jamonLimpio as jamon, bandejaLimpia as bandeja, fardoLimpio as fardo, detalleHabaLimpio as detalleHaba };
export const FARDO = { x: 252, y: 141 };

// ------------------------------------------------------------------ planos detalle (coordenadas de pantalla, r = marco)
const K = { ink: '#1c120e', marco: '#6a3e22', marcoSh: '#4a2a16', laton: '#e2b444', latonSh: '#a37e1e', papel: '#fbf8ee',
  rojo: '#cc2c20', rojoSh: '#8a1a14', cielo: '#9ac0d8', parra: '#5a8a3a', parraSh: '#3e6a2a', suelo: '#c8a878', mantel: '#f4eedc',
  piel: '#e8b48c', palido: '#f6e8dc', taper: '#cfd8dc', azul: '#3a64b0', naranja: '#ff7a52', naranjaSh: '#c84a2a' };
/** La foto de la pared, de cerca: «Comida de verano, 1998». Al fondo, de pie, un chico pálido con un táper. */
export function detalleFoto(g, r) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, K.ink); rect(g, x + 1, y + 1, w - 2, h - 2, K.marco); rect(g, x + w - 4, y + 1, 3, h - 2, K.marcoSh);
  const ix = x + 6, iy = y + 6, iw = w - 12, ih = h - 22;
  rect(g, ix - 1, iy - 1, iw + 2, ih + 2, K.ink);
  rect(g, ix, iy, iw, ih, K.cielo); rect(g, ix, iy + ih - 20, iw, 20, K.suelo);                  // cielo de verano y el patio
  for (let i = 0; i < 7; i++) ellipse(g, ix + 10 + i * (iw - 20) / 6, iy + 7 + (i % 2) * 2, 9, 5, i % 2 ? K.parraSh : K.parra);   // la parra
  // la mesa larga al sol, con los de la casa sentados (camisas de colores lisos)
  const cols = ['#3a64b0', '#cc2c20', '#f3ead0', '#3a8a46', '#e2b444', '#7a2cc8', '#8c5631', '#2a8ab0'];
  for (let i = 0; i < 8; i++) {
    const px0 = Math.round(ix + 12 + i * ((iw - 56) / 7));
    rect(g, px0 - 3, iy + ih - 25, 7, 9, cols[i]);
    ellipse(g, px0, iy + ih - 28, 3, 3, K.piel);
    rect(g, px0 - 3, iy + ih - 31, 7, 2, ['#4a2e1c', '#9a9ca4', '#2a1a12', '#d4d4da'][i % 4]);
  }
  rect(g, ix + 5, iy + ih - 17, iw - 38, 7, K.ink); rect(g, ix + 6, iy + ih - 16, iw - 40, 5, K.mantel);
  // al fondo, de pie, un chico pálido con un táper (muy flaco, camisa grande)
  const bx = ix + iw - 20, by = iy + ih - 5;
  rect(g, bx - 3, by - 22, 7, 16, K.mantel); rect(g, bx - 2, by - 6, 2, 6, '#6a6c74'); rect(g, bx + 1, by - 6, 2, 6, '#6a6c74');
  ellipse(g, bx, by - 26, 3, 4, K.palido); rect(g, bx - 3, by - 30, 6, 2, '#4a2e1c');
  rect(g, bx + 3, by - 16, 7, 5, K.ink); rect(g, bx + 4, by - 15, 5, 3, K.taper); hline(g, bx + 4, by - 15, 5, K.azul);   // el táper
  // la plaquita del marco
  rect(g, x + 19, y + h - 15, w - 38, 12, K.ink); rect(g, x + 20, y + h - 14, w - 40, 10, K.laton);
  drawText(g, 'Comida de verano, 1998', x + (w >> 1), y + h - 15, K.ink, { outline: null, align: 'center' });
}

/** El menú de la cena, de cerca. Con `faldon` (Maripaz lo patrocinó): el faldón de Siestatón, debajo del postre. */
export function detalleMenu(g, r, faldon) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, K.ink); rect(g, x + 1, y + 1, w - 2, h - 2, K.papel);
  rect(g, x + 3, y + 3, w - 6, 2, K.rojo); rect(g, x + 3, y + h - 5, w - 6, 2, K.rojo);
  drawText(g, 'CENA DE NAVIDAD', x + (w >> 1), y + 10, K.rojoSh, { outline: null, align: 'center' });
  rect(g, x + 24, y + 29, w - 48, 1, K.latonSh);
  for (let i = 0; i < 4; i++) { const lw = 50 + ((i * 17) % 30); rect(g, x + ((w - lw) >> 1), y + 35 + i * 6, lw, 2, '#b4ac98'); }   // los platos
  roscon(g, x + (w >> 1) - 7, y + 62, 14);                                                     // el postre
  if (faldon) {
    const fy = y + h - 27;
    rect(g, x + 5, fy - 1, w - 10, 22, K.ink); rect(g, x + 6, fy, w - 12, 20, K.naranja); rect(g, x + 6, fy + 17, w - 12, 3, K.naranjaSh);
    rect(g, x + 10, fy + 7, 15, 6, K.ink); rect(g, x + 11, fy + 8, 13, 4, K.papel); rect(g, x + 11, fy + 6, 5, 3, '#8ec4ff');   // un colchón con su almohada
    drawText(g, 'COLCHONES', x + 28, fy - 2, K.papel, { outline: null });
    drawText(g, 'SIESTATÓN', x + 28, fy + 7, K.papel, { outline: null, bold: true });
  }
}

// ------------------------------------------------------------------ lo que llevan en la mano (api.sostener), en planos
/** La caja de cartón de Íñigo: pósits, la matriz y el portátil; con `foto`, la de 1998 asomando. */
export function drawCajaInigo(g, x, y, s, dir, foto = false) {
  const bw = 14, bh = 10, bx = Math.round(x - bw / 2), by = Math.round(y - bh + 2);
  rect(g, bx + 1, by - 4, 5, 4, '#f2e27a'); rect(g, bx + 2, by - 6, 4, 3, '#f2a0c8');          // pósits
  rect(g, bx + 7, by - 5, 6, 5, K.ink); rect(g, bx + 8, by - 4, 4, 3, '#9a9ca4');            // portátil
  if (foto) { rect(g, bx + 4, by - 8, 6, 5, K.ink); rect(g, bx + 5, by - 7, 4, 3, K.cielo); }
  rect(g, bx, by, bw, bh, K.ink); rect(g, bx + 1, by + 1, bw - 2, bh - 2, '#c8944c'); rect(g, bx + 1, by + bh - 3, bw - 2, 2, '#a87430');
  rect(g, bx + 4, by + 3, 6, 2, '#8a5c2c');                                                   // el asa
}
/** La foto de 1998 en la mano de Íñigo, recién descolgada. */
export function drawFotoEnMano(g, x, y) { foto98Limpia(g, Math.round(x - 4), Math.round(y - 8), 8, 6); }
/** El cruasán mordido de Ramírez. */
export function drawCruasan(g, x, y) {
  const cx = Math.round(x), cy = Math.round(y);
  ellipse(g, cx, cy, 5, 3, K.ink); ellipse(g, cx, cy, 4, 2, '#d8944c');
  rect(g, cx + 2, cy - 2, 3, 2, '#1c1828');                                                 // el mordisco
}
/** El periódico de Maripaz, abierto por la página 7; con `banner`, el anuncio a rotulador entre dos líneas. */
export function drawPeriodicoMaripaz(g, x, y, s, dir, banner = false) {
  const w = 13, h = 9, bx = Math.round(x - (dir === 'left' ? w - 3 : 3)), by = Math.round(y - h + 3);
  rect(g, bx, by, w, h, K.ink); rect(g, bx + 1, by + 1, w - 2, h - 2, '#ece4cc'); vline(g, bx + (w >> 1), by + 1, h - 2, '#c8bea0');
  hline(g, bx + 1, by + 2, 5, K.ink);
  for (let i = 0; i < 2; i++) { hline(g, bx + 1, by + 4 + i * 2, 5, '#9a907a'); hline(g, bx + 7, by + 3 + i * 2, 5, '#9a907a'); }
  if (banner) { rect(g, bx + 1, by + 5, 5, 2, '#FF8A60'); vline(g, bx + w, by - 2, 4, K.rojo); }
}
/** Celestino llega cargado: el fardo al hombro y, bajo el otro brazo, el jamón de la pila de Ramírez. */
export function drawCargaCelestino(g, x, y, s, dir) {
  const d = dir === 'left' ? -1 : 1;
  jamonLimpio(g, Math.round(x - 2 * d), Math.round(y + 1), d);
  const fx = Math.round(x - 7 * d), fy = Math.round(y - 15);                                // al hombro
  rect(g, fx - 9, fy - 7, 18, 10, K.ink); rect(g, fx - 8, fy - 6, 16, 8, '#ece4cc'); rect(g, fx - 8, fy - 1, 16, 1, '#c8bea0');
  vline(g, fx, fy - 7, 10, '#8c5631');
}
/** Pilar, con la bandeja de croquetas a dos manos. */
export function drawBandejaPilar(g, x, y) { bandejaLimpia(g, Math.round(x - 8), Math.round(y - 3), false); }
/** Un periódico doblado bajo el brazo de Bruno. */
export function drawPeriodicoBruno(g, x, y) {
  const bx = Math.round(x - 5), by = Math.round(y - 2);
  rect(g, bx, by, 10, 5, K.ink); rect(g, bx + 1, by + 1, 8, 3, '#ece4cc'); hline(g, bx + 1, by + 1, 4, K.ink);
}

// ------------------------------------------------------------------ geometría
const layout = {
  // muebles y atrezzo (sin hotspot: el mesón es una cinemática)
  mesa: { rect: [MESA.x0, MESA.y0, MESA.x1 - MESA.x0 + 2, MESA.faldon - MESA.y0], layer: 'sorted', zy: MESA_ZY, cache: true, cachePad: 4 },
  menu_cena: { rect: [224, 92, 12, 14], layer: 'sorted', zy: MESA_ZY + 0.2 },
  roscon_cena: { rect: [ROSCON.x - 2, ROSCON.y - 2, ROSCON.w + 4, 8], layer: 'sorted', zy: MESA_ZY + 0.2 },
  jamon_ramirez: { rect: [150, 96, 100, 10], layer: 'sorted', zy: MESA_ZY + 0.3 },
  croquetas: { rect: [138, 99, 22, 8], layer: 'sorted', zy: MESA_ZY + 0.3 },
  fardo_periodicos: { rect: [FARDO.x - 2, FARDO.y - 12, 22, 14], layer: 'sorted', zy: FARDO.y + 1 },
  foto_1998: { rect: [FOTO_98.x - 2, FOTO_98.y - 4, FOTO_98.w + 4, FOTO_98.h + 6], layer: 'back' },
  puerta_calle: { rect: [PUERTA.x - 3, PUERTA.y - 3, PUERTA.w + 6, PUERTA.h + 3], layer: 'back' },
};

/** Sitios del reparto del epílogo (los usa content/escenas/final.js). La puerta está a la derecha; quien entra se para a
 *  la derecha de Bruno (`visita`), de cara a él; Celestino, a su izquierda. Bruno, en la cabecera (sentado) y luego de pie
 *  delante de la mesa; Brais, en la fila de atrás, mirando por la ventana. */
export const SITIOS = {
  puerta: [300, 104, 'left'],
  bruno_sentado: [254, 121, 'left'],
  bruno: [244, 131, 'left'],
  ruben: [ATRAS[ATRAS.length - 1] + 1, 101, 'left'],
  visita: [280, 128, 'left'],
  celestino: [214, 129, 'right'],
  foto: [FOTO_98.x + 10, 112, 'up'],
  croquetas: [134, 125, 'up'],
  ramirez: [254, 121, 'left'],
};

const ART = {
  room: 'meson',
  width: W,
  rediseno: true,
  scale: { yFar: 96, far: 0.84, yNear: 142, near: 1.0 },
  // el suelo: delante de la mesa, y la franja de la derecha (de la puerta a la cabecera)
  walkboxes: [
    { id: 'delante', poly: [[4, 122], [252, 122], [252, 142], [4, 142]] },
    { id: 'derecha', poly: [[248, 100], [316, 100], [318, 142], [248, 142]] },
  ],
  entries: { inicio: [SITIOS.bruno_sentado[0], SITIOS.bruno_sentado[1], 'left'] },
  layout,
};
export default mesonLimpia(ART, { W, FL, VENT, PUERTA, FOTO_98, MESA, ATRAS, DELANTE, Y_ATRAS, Y_DELANTE, CABECERA, ROSCON, FARDO });
