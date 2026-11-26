// SALA `meson` — el reservado del MESÓN LA BOBINA, pegado a la rotativa. NAVIDAD · tanda 4 ([N14] [N17]; docs/
// GUION_PROPUESTA_LIMPIO.md, «Final y epílogo»). Solo sale en el epílogo (sábado, 0:50): no tiene salidas ni hotspots,
// la escena la mueve content/escenas/final.js. Decorado pequeño, del tamaño del Vending (320 px).
// De izquierda a derecha: la pared del mesón «de siempre de la casa» con las fotos de sus comidas, la VENTANA a la nave de
// la Benita (encendida: el papel corre), más fotos (la de la «Comida de verano, 1998», junto a la puerta) y la PUERTA de la
// calle. Delante, la MESA PARA CUARENTA: treinta y ocho servicios sin tocar, el de Brais (fila de atrás, el último) y el de
// Bruno, en la cabecera de la derecha; el menú, el roscón (entero / cortado), y lo que se va dejando: el fardo de
// periódicos (en el suelo), el jamón de Ramírez y la bandeja de croquetas de Pilar.
// Decorado de temporada DECADENTE (content/rooms/art/lib-navidad.js): espumillón pelado en la viga, una bola sola, un copo
// de papel en el cristal. Nada religioso, ni villancicos, ni titulares.
import {
  PAL, mix, shade, rect, hline, vline, frameRect, line, px, poly, ellipse, paint, gradV, gradH, hash2, ditherPick,
  ditherOverlay, glow, vignette, shadowEllipse, floorTiles, door, lightCone,
} from '../../../engine/draw.js';
import { drawText } from '../../../engine/font.js';
import { espumillon, bola, copoPapel, roscon } from './lib-navidad.js';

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

// ------------------------------------------------------------------ fondo
function paredes(g) {
  // techo de vigas oscuras
  gradV(g, 0, 0, W, 12, [PAL.wood[0], PAL.wood[1], PAL.wood[2]]);
  for (let x = 0; x < W; x += 22) vline(g, x, 0, 12, PAL.wood[0]);
  rect(g, 0, 10, W, 4, PAL.wood[2]); hline(g, 0, 10, W, PAL.wood[4]); hline(g, 0, 13, W, PAL.wood[0]);    // la viga
  // pared encalada, con años de humo
  const cal = [mix(PAL.paper[5], PAL.gold[5], 0.25), mix(PAL.paper[4], PAL.gold[4], 0.25), mix(PAL.paper[3], PAL.wood[5], 0.35)];
  paint(g, 0, 14, W, 44, (xx, yy) => {
    const t = 0.15 + (yy - 14) / 44 * 0.45 + (hash2(xx >> 2, yy >> 2, 3) - 0.5) * 0.25;
    return ditherPick(xx, yy, cal, Math.max(0, Math.min(1, t)));
  });
  paint(g, 0, 14, W, 10, (xx, yy) => (hash2(xx, yy, 21) < 0.45 * (1 - (yy - 14) / 10) ? cal[2] : null));   // humo bajo la viga
  // listón de madera y zócalo de azulejos (azul y blanco, alguno roto o que falta)
  rect(g, 0, 58, W, 3, PAL.wood[3]); hline(g, 0, 58, W, PAL.wood[5]); hline(g, 0, 60, W, PAL.wood[1]);
  for (let ty = 61; ty < FL - 3; ty += 7) for (let tx = 0; tx < W; tx += 7) {
    const h = hash2(tx, ty, 5);
    if (h < 0.04) { rect(g, tx, ty, 7, 7, PAL.paper[1]); continue; }                      // el que falta
    rect(g, tx, ty, 7, 7, h < 0.5 ? PAL.paper[6] : PAL.paper[5]);
    hline(g, tx, ty, 7, PAL.paper[3]); vline(g, tx, ty, 7, PAL.paper[3]);
    const c = h < 0.75 ? PAL.blue[4] : PAL.blue[3];
    px(g, tx + 3, ty + 3, c); px(g, tx + 2, ty + 3, c); px(g, tx + 4, ty + 3, c); px(g, tx + 3, ty + 2, c); px(g, tx + 3, ty + 4, c);
    px(g, tx + 1, ty + 1, PAL.blue[5]); px(g, tx + 5, ty + 5, PAL.blue[5]);
    if (h > 0.93) line(g, tx + 1, ty + 6, tx + 6, ty + 1, PAL.paper[2]);                     // grieta
  }
  rect(g, 0, FL - 3, W, 3, PAL.wood[1]); hline(g, 0, FL - 3, W, PAL.wood[3]);                 // rodapié
  // suelo de barro cocido
  floorTiles(g, { x: 0, y: FL, w: W, h: 144 - FL, vpx: 170, vpy: 26, tile: 18, rowPx: 8, colors: ['#9a5236', '#82432c'], colors3: '#a85e3e', grout: '#4a2418', far: PAL.wood[0], fade: 0.5 });
  ditherOverlay(g, 0, FL, W, 4, PAL.ink[0], 0.5);
}

// la nave de la Benita, por la ventana: luz de sodio, los cilindros y la banda de papel (lo que corre va en animate)
function ventana(g) {
  const { x, y, w, h } = VENT;
  rect(g, x - 3, y - 3, w + 6, h + 6, PAL.wood[1]); frameRect(g, x - 2, y - 2, w + 4, h + 4, PAL.wood[3]);
  gradV(g, x, y, w, h, ['#2a1a10', '#4a3018', '#6a4420', '#8a5a28']);
  glow(g, x + w * 0.5, y + 4, w * 0.6, 12, '#f0b050', 0.35, 4);                              // lámparas de la nave
  for (const lx of [x + 18, x + 50, x + 82]) { rect(g, lx - 4, y + 1, 9, 2, PAL.metal[2]); hline(g, lx - 3, y + 3, 7, '#ffd890'); }
  // la rotativa: cuerpos grises con sus cilindros, de lado
  for (let i = 0; i < 4; i++) {
    const bx = x + 4 + i * 24, by = y + 16;
    rect(g, bx, by, 20, h - 18, PAL.metal[2]); hline(g, bx, by, 20, PAL.metal[4]); vline(g, bx + 19, by, h - 18, PAL.metal[1]);
    ellipse(g, bx + 6, by + 8, 4, 4, PAL.metal[4]); ellipse(g, bx + 6, by + 8, 2, 2, PAL.metal[1]);
    ellipse(g, bx + 14, by + 16, 4, 4, PAL.metal[4]); ellipse(g, bx + 14, by + 16, 2, 2, PAL.metal[1]);
    rect(g, bx + 2, by + h - 22, 16, 2, PAL.red[2]);                                         // la franja roja de la máquina
  }
  rect(g, x, y + h - 3, w, 3, '#3a2410');                                                   // suelo de la nave
  // marco: travesaños, el alféizar y un copo de papel pegado (le falta un brazo)
  for (const mx of [x + 33, x + 66]) rect(g, mx, y, 2, h, PAL.wood[2]);
  rect(g, x, y + 19, w, 1, PAL.wood[2]);
  rect(g, x - 4, y + h + 2, w + 8, 3, PAL.wood[4]); hline(g, x - 4, y + h + 2, w + 8, PAL.wood[6]);
  glow(g, x + w * 0.5, y + h * 0.6, w * 0.55, h * 0.5, '#ffc870', 0.18, 4);   // la nave, encendida
  copoPapel(g, x + 25, y + 9); copoPapel(g, x + 88, y + 30, PAL.paper[6]);
}

/** Una foto enmarcada de una comida de la casa (sepia, una fila de cabezas sobre un mantel). */
function fotoComida(g, x, y, w, h, seed) {
  rect(g, x - 2, y - 2, w + 4, h + 4, PAL.wood[1]); frameRect(g, x - 1, y - 1, w + 2, h + 2, PAL.wood[4]);
  gradV(g, x, y, w, h, [mix(PAL.paper[3], PAL.wood[5], 0.4), mix(PAL.paper[2], PAL.wood[4], 0.4)]);
  const n = Math.max(2, Math.floor(w / 4));
  for (let i = 0; i < n; i++) {
    const cx = x + 2 + i * ((w - 4) / (n - 1 || 1)), cy = y + h - 7 - Math.round(hash2(i, seed) * 2);
    rect(g, Math.round(cx) - 1, cy, 2, 2, PAL.wood[2]); rect(g, Math.round(cx) - 1, cy + 2, 3, 3, PAL.wood[3]);
  }
  rect(g, x + 1, y + h - 3, w - 2, 2, PAL.paper[5]);                                         // el mantel
  ditherOverlay(g, x, y, w, h, PAL.wood[5], 0.15);
}
function fotos(g) {
  fotoComida(g, 14, 22, 18, 13, 1); fotoComida(g, 38, 20, 14, 11, 2); fotoComida(g, 58, 24, 22, 15, 3);
  fotoComida(g, 22, 42, 16, 11, 4); fotoComida(g, 46, 38, 24, 14, 5); fotoComida(g, 78, 42, 14, 10, 6);
  fotoComida(g, 214, 22, 16, 12, 7); fotoComida(g, 236, 20, 14, 11, 8); fotoComida(g, 220, 40, 22, 14, 9);
  fotoComida(g, 250, 44, 14, 10, 10);
  // la puntilla y el hueco de la «Comida de verano, 1998» (la foto es un objeto: la descuelga Íñigo)
  const f = FOTO_98;
  px(g, f.x + (f.w >> 1), f.y - 4, PAL.metal[5]); line(g, f.x + 3, f.y - 1, f.x + (f.w >> 1), f.y - 4, PAL.paper[2]); line(g, f.x + f.w - 4, f.y - 1, f.x + (f.w >> 1), f.y - 4, PAL.paper[2]);
  rect(g, f.x - 1, f.y - 1, f.w + 2, f.h + 2, mix(PAL.paper[5], PAL.gold[5], 0.3));         // la cal más clara, donde estaba
}

// sillas de la fila de atrás: el respaldo de escalera asoma por encima de la mesa (Brais ocupa la última)
function sillasAtras(g) {
  ATRAS.forEach((sx, i) => {
    if (i === ATRAS.length - 1) return;
    const x = sx - 3, y = 84;
    vline(g, x, y, 13, PAL.wood[2]); vline(g, x + 6, y, 13, PAL.wood[2]);
    hline(g, x, y, 7, PAL.wood[4]); hline(g, x + 1, y + 4, 5, PAL.wood[3]); hline(g, x + 1, y + 8, 5, PAL.wood[3]);
  });
  // la silla de la cabecera (la de Bruno; luego, la de Ramírez): de perfil, mirando a la mesa
  const cx = 256, cy = 98;
  rect(g, cx + 4, cy - 12, 2, 22, PAL.wood[3]); vline(g, cx + 4, cy - 12, 22, PAL.wood[5]);
  rect(g, cx - 6, cy + 8, 12, 2, PAL.wood[4]);
  vline(g, cx - 5, cy + 10, 10, PAL.wood[2]); vline(g, cx + 4, cy + 10, 10, PAL.wood[2]);
}

function puerta(g, abierta) {
  const { x, y, w, h } = PUERTA;
  door(g, x, y, w, h, { glass: !abierta, open: abierta, ramp: PAL.wood, frame: PAL.wood, knob: 'left',
    glassRamp: [PAL.night[1], PAL.night[2], PAL.night[3], PAL.night[4]] });
  if (abierta) for (let i = 0; i < 5; i++) px(g, x + 6 + i * 3, y + 10 + (i * 7) % 30, PAL.night[5]);   // la noche, y la lluvia
}

function lamparas(g) {
  for (const lx of [92, 196]) {
    vline(g, lx, 14, 10, PAL.ink[2]);
    poly(g, [[lx - 6, 30], [lx + 6, 30], [lx + 3, 24], [lx - 3, 24]], PAL.wood[3]);
    hline(g, lx - 6, 30, 13, PAL.wood[5]); rect(g, lx - 1, 31, 3, 1, '#ffe8a8');
  }
}

function paintBackground(g) {
  rect(g, 0, 0, W, 144, PAL.ink[1]);
  paredes(g);
  ventana(g);
  fotos(g);
  lamparas(g);
  sillasAtras(g);
  // decorado de temporada (decadente): espumillón pelado en la viga, una bola sola
  espumillon(g, 8, 150, 14, { sag: 5, seed: 31, gaps: 0.3 });
  espumillon(g, 170, 284, 14, { sag: 4, seed: 32, gaps: 0.35, col: PAL.red });
  bola(g, 236, 15, PAL.gold, 4);
  // luz caliente de las lámparas sobre la pared y la mesa
  glow(g, 92, 46, 70, 26, '#ffd890', 0.08, 5);
  glow(g, 196, 46, 70, 26, '#ffd890', 0.08, 5);
  vignette(g, W, 144, 0.5);
}

// ------------------------------------------------------------------ la mesa para cuarenta (mueble de plano medio)
function plato(g, x, y, usado) {
  ellipse(g, x, y, 3.4, 1.4, PAL.paper[7]); hline(g, x - 2, y, 5, PAL.paper[5]);
  if (usado) { px(g, x - 1, y, PAL.wood[5]); px(g, x + 1, y - 1, PAL.wood[4]); px(g, x + 2, y, PAL.red[4]); }   // migas y una guinda
}
function copa(g, x, y, mediada) {
  vline(g, x, y - 1, 2, PAL.metal[6]); rect(g, x - 1, y - 4, 3, 3, PAL.metal[7]); px(g, x, y - 3, mediada ? PAL.red[3] : PAL.metal[5]);
}
function servilleta(g, x, y, arrugada) {
  if (arrugada) { rect(g, x, y - 1, 3, 2, PAL.paper[5]); px(g, x + 1, y - 2, PAL.paper[6]); return; }
  px(g, x, y, PAL.paper[7]); hline(g, x, y + 1, 2, PAL.paper[6]); hline(g, x, y + 2, 3, PAL.paper[6]);           // doblada en pico
}
function drawMesa(g) {
  const { x0, x1, y0, y1, faldon } = MESA;
  shadowEllipse(g, (x0 + x1) >> 1, faldon + 1, (x1 - x0) >> 1, 3, 0.55);
  // tablero con el mantel blanco (un poco amarillo: lo lavan desde 1987)
  paint(g, x0, y0, x1 - x0, y1 - y0, (xx, yy) => ditherPick(xx, yy, [PAL.paper[6], PAL.paper[5], PAL.paper[4]], 0.15 + (yy - y0) / (y1 - y0) * 0.5));
  hline(g, x0, y0, x1 - x0, PAL.paper[7]);
  // el mantel que cuelga por delante, con sus pliegues
  paint(g, x0 - 1, y1, x1 - x0 + 2, faldon - y1, (xx, yy) => {
    const pl = (xx - x0) % 16;
    return pl === 0 ? PAL.paper[3] : ditherPick(xx, yy, [PAL.paper[5], PAL.paper[4], PAL.paper[3]], 0.2 + (yy - y1) / (faldon - y1) * 0.6 + (pl < 3 ? 0.2 : 0));
  });
  hline(g, x0 - 1, y1, x1 - x0 + 2, PAL.paper[7]);
  hline(g, x0 - 1, faldon - 1, x1 - x0 + 2, PAL.paper[2]);
  // la cabecera (el lado corto de la derecha)
  rect(g, x1, y0, 2, faldon - y0, PAL.paper[3]);
  // treinta y ocho servicios sin tocar…
  ATRAS.forEach((x, i) => { if (i < ATRAS.length - 1) { plato(g, x, Y_ATRAS, false); copa(g, x + 4, Y_ATRAS, false); servilleta(g, x - 5, Y_ATRAS - 1, false); } });
  DELANTE.forEach((x) => { plato(g, x, Y_DELANTE, false); copa(g, x + 4, Y_DELANTE, false); servilleta(g, x - 5, Y_DELANTE - 1, false); });
  // …y dos usados: el de Brais (fila de atrás, el último) y el de Bruno (cabecera)
  const xb = ATRAS[ATRAS.length - 1];
  plato(g, xb, Y_ATRAS, true); copa(g, xb + 4, Y_ATRAS, true); servilleta(g, xb - 6, Y_ATRAS, true);
  rect(g, xb - 8, Y_ATRAS + 1, 4, 2, PAL.metal[5]); hline(g, xb - 8, Y_ATRAS + 1, 4, PAL.metal[7]);              // la lata de atún, vacía
  plato(g, CABECERA.x, CABECERA.y, true); copa(g, CABECERA.x - 1, CABECERA.y - 3, true); servilleta(g, CABECERA.x - 1, CABECERA.y + 3, true);
}

// el menú, de pie junto a la cabecera (con el faldón de Siestatón debajo del postre si Maripaz lo patrocinó)
function drawMenuMesa(g, view) {
  const x = 226, y = 94;
  rect(g, x, y, 8, 11, PAL.paper[7]); frameRect(g, x, y, 8, 11, PAL.paper[3]);
  hline(g, x + 2, y + 2, 4, PAL.ink[2]);
  for (let i = 0; i < 3; i++) hline(g, x + 2, y + 4 + i * 2, 3 + (i % 2), PAL.paper[2]);
  if (view && view.flag && view.flag('cena_patrocinada')) { rect(g, x + 1, y + 8, 6, 2, '#ff7a52'); px(g, x + 2, y + 8, PAL.paper[7]); }
  vline(g, x + 8, y + 2, 9, PAL.paper[3]);                                                     // el pie de cartón
}

function drawRoscon(g, view) {
  const { x, y, w } = ROSCON;
  shadowEllipse(g, x + (w >> 1), y + 4, (w >> 1) + 1, 1.5, 0.5);
  ellipse(g, x + (w >> 1), y + 4, (w >> 1) + 2, 1.6, PAL.paper[7]);                          // la bandeja de cartón
  roscon(g, x, y, w);
  if (view.state === 'cortado') {
    rect(g, x + w - 5, y, 4, 4, PAL.paper[6]); px(g, x + w - 5, y + 3, PAL.paper[5]);       // le falta un trozo
    vline(g, x + w - 6, y, 4, PAL.wood[3]);                                                  // el corte, con la miga
    px(g, x + w - 6, y + 1, PAL.paper[6]);
  }
}

/** El jamón de Ramírez, tumbado en la mesa (el de su pila del Vestíbulo: lazo rojo y pezuña). */
export function jamon(g, jx, jy, dir = 1) {
  shadowEllipse(g, jx + 7 * dir, jy + 2, 8, 1.5, 0.5);
  for (let i = 0; i < 14; i++) {
    const h = Math.max(1, Math.round(3.4 * Math.sin(Math.PI * Math.min(1, (i + 2) / 13))));
    const xx = jx + i * dir;
    vline(g, xx, jy - h + 2, h + 1, i < 3 ? PAL.wood[2] : ditherPick(xx, jy, [PAL.wood[3], PAL.wood[4], PAL.red[3]], 0.3 + i / 30));
  }
  hline(g, dir > 0 ? jx + 4 : jx - 11, jy - 1, 8, PAL.wood[5]);
  px(g, jx - dir, jy + 1, PAL.wood[1]); px(g, jx - 2 * dir, jy + 1, PAL.wood[1]);
  vline(g, jx + 8 * dir, jy - 2, 4, PAL.red[5]); px(g, jx + 7 * dir, jy - 3, PAL.red[5]); px(g, jx + 9 * dir, jy - 3, PAL.red[5]);
}
function drawJamon(g, view) {
  if (view.state === 'cabecera') jamon(g, 244, 101, -1);                                       // Ramírez se lo acerca
  else jamon(g, 160, 103, 1);
}

/** La bandeja de croquetas del brindis: todas menos una, con el hueco tapado con cinta americana. */
export function bandeja(g, x, y, conSombra = true) {
  if (conSombra) shadowEllipse(g, x + 8, y + 4, 10, 1.5, 0.5);
  rect(g, x, y, 17, 4, PAL.metal[5]); hline(g, x, y, 17, PAL.metal[7]); hline(g, x, y + 3, 17, PAL.metal[3]);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
    const cx = x + 2 + c * 3, cy = y + r * 2;
    if (r === 0 && c === 3) { rect(g, cx - 1, cy - 1, 3, 2, PAL.metal[4]); hline(g, cx - 1, cy - 1, 3, PAL.metal[6]); continue; }   // la cinta
    rect(g, cx, cy - 1, 2, 2, PAL.wood[5]); px(g, cx, cy - 1, PAL.gold[5]);
  }
}
function drawCroquetas(g) { bandeja(g, 140, 103); }

/** El fardo de periódicos en el suelo, atado con cordel (Maripaz le da con el mazo). */
export function fardo(g, x, y) {
  shadowEllipse(g, x + 9, y + 1, 11, 2, 0.6);
  for (let i = 0; i < 5; i++) {
    const yy = y - (i + 1) * 2;
    rect(g, x + (i % 2), yy, 18, 2, i % 2 ? PAL.paper[4] : PAL.paper[5]);
    hline(g, x + (i % 2), yy + 1, 18, PAL.paper[2]);
  }
  rect(g, x + 1, y - 10, 16, 2, '#f8f2de');
  hline(g, x + 3, y - 10, 8, PAL.ink[2]); px(g, x + 13, y - 10, PAL.red[4]); px(g, x + 14, y - 10, PAL.red[4]);
  vline(g, x + 8, y - 10, 10, PAL.wood[3]); hline(g, x + 1, y - 5, 17, PAL.wood[3]);
}
export const FARDO = { x: 252, y: 141 };

// la «Comida de verano, 1998», colgada (la descuelga Íñigo: el hueco más claro de la cal queda en el fondo)
function drawFoto98(g) { const f = FOTO_98; foto98(g, f.x, f.y, f.w, f.h); }
function foto98(g, x, y, w, h) {
  rect(g, x - 2, y - 2, w + 4, h + 4, PAL.wood[2]); frameRect(g, x - 1, y - 1, w + 2, h + 2, PAL.gold[3]);
  gradV(g, x, y, w, h, ['#9ab8c8', '#b8c8a0', '#8a9a60']);                                    // verano: cielo y parra
  rect(g, x + 1, y + h - 5, w - 2, 3, PAL.paper[6]);                                         // la mesa, al sol
  for (let i = 0; i < 5; i++) { const cx = x + 2 + i * 4; rect(g, cx, y + h - 8, 2, 3, PAL.wood[3]); px(g, cx, y + h - 9, PAL.skin[4]); }
  rect(g, x + w - 4, y + 2, 2, 6, PAL.paper[6]); px(g, x + w - 4, y + 1, PAL.skin[6]);        // al fondo, de pie, el chico pálido
  rect(g, x + w - 6, y + 5, 2, 1, '#cfd8dc');                                               // con su táper
  ditherOverlay(g, x, y, w, h, PAL.wood[6], 0.12);
}

// ------------------------------------------------------------------ lo que se mueve
function animateMeson(g, view, t) {
  // la banda de papel corre por la rotativa (la Benita tira): rayas que avanzan
  const T = t || 0, { x, y, w, h } = VENT;
  const by = y + 22;
  for (let i = 0; i < w; i++) {
    const yy = by + Math.round((i / w) * 6);
    g.fillStyle = ((i + Math.floor(T / 60)) % 9) < 2 ? '#d8d0b8' : '#f4eedc';
    g.fillRect(x + i, yy, 1, 2);
  }
  if (Math.floor(T / 500) % 2 === 0) { g.fillStyle = '#ff4030'; g.fillRect(x + w - 8, y + h - 8, 2, 2); }   // el piloto de la nave
}

// ------------------------------------------------------------------ planos detalle (coordenadas de pantalla, r = marco)
/** El trozo de Bruno, en su plato: el haba. */
export function detalleHaba(g, r) {
  const { x, y, w, h } = r;
  gradV(g, x, y, w, h, [PAL.paper[6], PAL.paper[5], PAL.paper[4]]);                          // el mantel
  for (let i = 0; i < w; i += 6) vline(g, x + i, y, h, mix(PAL.paper[5], PAL.paper[4], 0.5));
  const cx = x + (w >> 1), cy = y + (h >> 1) + 4;
  ellipse(g, cx, cy, 44, 18, PAL.paper[7]); ellipse(g, cx, cy, 34, 13, PAL.paper[6]); ellipse(g, cx, cy, 44, 18, (xx, yy, d) => (d > 0.93 ? PAL.paper[3] : null));
  // el trozo de roscón: corteza dorada con azúcar y fruta, la miga y, dentro, el haba
  poly(g, [[cx - 26, cy + 4], [cx + 22, cy + 6], [cx + 18, cy - 10], [cx - 20, cy - 14]], PAL.wood[5]);
  poly(g, [[cx - 22, cy - 2], [cx + 18, cy], [cx + 16, cy - 8], [cx - 18, cy - 11]], '#f2dca0');   // la miga
  for (let i = 0; i < 8; i++) px(g, cx - 18 + i * 5, cy - 13 + (i % 2), PAL.paper[7]);
  rect(g, cx - 12, cy - 15, 4, 2, PAL.red[4]); rect(g, cx + 6, cy - 14, 4, 2, PAL.leaf[5]); rect(g, cx - 2, cy - 15, 3, 2, PAL.gold[5]);
  ellipse(g, cx + 3, cy - 4, 5, 3, '#7a4a28'); ellipse(g, cx + 2, cy - 5, 3, 1.5, '#a86a3a'); px(g, cx + 5, cy - 3, PAL.wood[1]);   // el haba
  // la mano de Bruno, con la manga del abrigo, que ya va a esconderla
  rect(g, x + w - 30, y + h - 18, 30, 18, '#4a5a46'); hline(g, x + w - 30, y + h - 18, 30, shade('#4a5a46', 0.25));
  ellipse(g, x + w - 34, y + h - 12, 8, 6, '#e8b48c'); rect(g, x + w - 46, y + h - 14, 10, 3, '#e8b48c');
}

/** La foto de la pared, de cerca: «Comida de verano, 1998». Al fondo, de pie, un chico pálido con un táper. */
export function detalleFoto(g, r) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, PAL.wood[2]); frameRect(g, x + 2, y + 2, w - 4, h - 4, PAL.gold[3]); frameRect(g, x + 4, y + 4, w - 8, h - 8, PAL.wood[1]);
  const ix = x + 6, iy = y + 6, iw = w - 12, ih = h - 22;
  gradV(g, ix, iy, iw, ih, ['#8ab0c8', '#a8c0b8', '#9aae7a', '#7a8c52']);                     // cielo de verano y la parra
  for (let i = 0; i < 9; i++) ellipse(g, ix + 8 + i * (iw - 16) / 8, iy + 8 + (i % 3), 7, 4, i % 2 ? '#5a7a3a' : '#6a8a42');
  // la mesa larga al sol, con los de la casa sentados
  rect(g, ix + 6, iy + ih - 16, iw - 40, 6, PAL.paper[7]); hline(g, ix + 6, iy + ih - 10, iw - 40, PAL.paper[3]);
  for (let i = 0; i < 8; i++) {
    const px0 = ix + 12 + i * ((iw - 56) / 7);
    rect(g, px0 - 3, iy + ih - 24, 7, 8, [PAL.blue[4], PAL.red[4], PAL.paper[5], PAL.leaf[4], PAL.gold[4], PAL.blue[5], PAL.wood[4], PAL.purple[4]][i]);
    ellipse(g, px0, iy + ih - 27, 3, 3, PAL.skin[4 + (i % 2)]);
    rect(g, px0 - 3, iy + ih - 30, 6, 2, [PAL.wood[2], PAL.metal[5], PAL.wood[1], PAL.paper[4]][i % 4]);
  }
  // al fondo, de pie, un chico pálido con un táper (muy flaco, camisa grande)
  const bx = ix + iw - 22, by = iy + ih - 6;
  rect(g, bx - 3, by - 22, 7, 16, PAL.paper[6]); rect(g, bx - 2, by - 6, 2, 6, PAL.metal[3]); rect(g, bx + 1, by - 6, 2, 6, PAL.metal[3]);
  ellipse(g, bx, by - 26, 3, 4, '#f4e4d4'); rect(g, bx - 3, by - 30, 6, 2, PAL.wood[1]);
  rect(g, bx + 3, by - 15, 6, 4, '#cfd8dc'); hline(g, bx + 3, by - 15, 6, '#3a7ac8');           // el táper
  ditherOverlay(g, ix, iy, iw, ih, PAL.wood[6], 0.1);
  // la plaquita del marco
  rect(g, x + 20, y + h - 14, w - 40, 10, PAL.gold[4]); frameRect(g, x + 20, y + h - 14, w - 40, 10, PAL.gold[2]);
  drawText(g, 'Comida de verano, 1998', x + (w >> 1), y + h - 15, PAL.ink[1], { outline: null, align: 'center' });
}

/** El menú de la cena, de cerca. Con `faldon` (Maripaz lo patrocinó): el faldón de Siestatón, debajo del postre. */
export function detalleMenu(g, r, faldon) {
  const { x, y, w, h } = r;
  rect(g, x, y, w, h, PAL.paper[7]); frameRect(g, x + 2, y + 2, w - 4, h - 4, PAL.red[3]); frameRect(g, x + 4, y + 4, w - 8, h - 8, PAL.gold[4]);
  drawText(g, 'CENA DE NAVIDAD', x + (w >> 1), y + 12, PAL.red[3], { outline: null, align: 'center' });
  hline(g, x + 24, y + 31, w - 48, PAL.gold[3]);
  for (let i = 0; i < 4; i++) { const lw = 50 + ((i * 17) % 30); hline(g, x + (w - lw >> 1), y + 37 + i * 6, lw, PAL.paper[2]); hline(g, x + (w - lw >> 1) + 4, y + 39 + i * 6, lw - 8, PAL.paper[4]); }
  roscon(g, x + (w >> 1) - 7, y + 63, 14);                                                     // el postre
  if (faldon) {
    const fy = y + h - 26;
    rect(g, x + 6, fy, w - 12, 20, '#ff7a52'); hline(g, x + 6, fy, w - 12, '#ffa880'); hline(g, x + 6, fy + 19, w - 12, '#c84a2a');
    rect(g, x + 10, fy + 8, 14, 5, PAL.paper[7]); rect(g, x + 10, fy + 6, 5, 3, PAL.blue[6]);    // un colchón con su almohada
    drawText(g, 'COLCHONES', x + 28, fy - 2, PAL.paper[7], { outline: null });
    drawText(g, 'SIESTATÓN', x + 28, fy + 7, PAL.paper[7], { outline: null, bold: true });
  }
}

// ------------------------------------------------------------------ lo que llevan en la mano (api.sostener)
/** La caja de cartón de Íñigo: pósits, la matriz y el portátil; con `foto`, la de 1998 asomando. */
export function drawCajaInigo(g, x, y, s, dir, foto = false) {
  const bw = 14, bh = 10, bx = Math.round(x - bw / 2), by = Math.round(y - bh + 2);
  rect(g, bx, by, bw, bh, '#c8944c'); hline(g, bx, by, bw, '#e8b86c'); vline(g, bx, by, bh, '#e8b86c'); vline(g, bx + bw - 1, by, bh, '#8a5c2c'); hline(g, bx, by + bh - 1, bw, '#8a5c2c');
  rect(g, bx + 4, by + 3, 6, 2, '#a87430');                                                   // el asa
  rect(g, bx + 1, by - 4, 5, 4, '#f2e27a'); rect(g, bx + 2, by - 6, 4, 3, '#f2a0c8');          // pósits
  rect(g, bx + 7, by - 5, 6, 5, PAL.metal[5]); frameRect(g, bx + 7, by - 5, 6, 5, PAL.metal[2]);   // portátil
  if (foto) { rect(g, bx + 4, by - 8, 6, 5, PAL.wood[2]); rect(g, bx + 5, by - 7, 4, 3, '#a8c0b8'); }
}
/** La foto de 1998 en la mano de Íñigo, recién descolgada. */
export function drawFotoEnMano(g, x, y) { foto98(g, Math.round(x - 4), Math.round(y - 8), 8, 6); }
/** El cruasán mordido de Ramírez. */
export function drawCruasan(g, x, y) {
  const cx = Math.round(x), cy = Math.round(y);
  ellipse(g, cx, cy, 4, 2, '#c8843c'); ellipse(g, cx - 1, cy - 1, 3, 1, '#e8b060');
  px(g, cx - 3, cy + 1, '#a86a2c'); px(g, cx + 3, cy + 1, '#a86a2c');
  rect(g, cx + 2, cy - 2, 2, 2, '#1c1828');                                                 // el mordisco
}
/** El periódico de Maripaz, abierto por la página 7; con `banner`, el anuncio a rotulador entre dos líneas. */
export function drawPeriodicoMaripaz(g, x, y, s, dir, banner = false) {
  const w = 13, h = 9, bx = Math.round(x - (dir === 'left' ? w - 3 : 3)), by = Math.round(y - h + 3);
  rect(g, bx, by, w, h, '#ece4cc'); vline(g, bx + (w >> 1), by, h, '#c8bea0');
  frameRect(g, bx, by, w, h, '#a89c80');
  hline(g, bx + 1, by + 1, 5, PAL.ink[1]); hline(g, bx + 1, by + 2, 4, PAL.ink[2]);
  for (let i = 0; i < 3; i++) { hline(g, bx + 1, by + 4 + i * 2, 5, '#9a907a'); hline(g, bx + 7, by + 2 + i * 2, 5, '#9a907a'); }
  if (banner) {
    rect(g, bx + 1, by + 5, 5, 1, '#FF8A60'); px(g, bx + 1, by + 5, '#d0402a'); px(g, bx + 5, by + 5, '#d0402a');
    vline(g, bx + w, by - 2, 4, '#d0402a'); px(g, bx + w, by + 2, PAL.ink[1]);
  }
}
/** Celestino llega cargado: el fardo al hombro y, bajo el otro brazo, el jamón de la pila de Ramírez. */
export function drawCargaCelestino(g, x, y, s, dir) {
  const d = dir === 'left' ? -1 : 1;
  jamon(g, Math.round(x - 2 * d), Math.round(y + 1), d);
  const fx = Math.round(x - 7 * d), fy = Math.round(y - 15);                                // al hombro
  for (let i = 0; i < 4; i++) { rect(g, fx + (i % 2) - 8, fy - i * 2, 16, 2, i % 2 ? PAL.paper[4] : PAL.paper[5]); hline(g, fx + (i % 2) - 8, fy - i * 2 + 1, 16, PAL.paper[2]); }
  vline(g, fx, fy - 7, 9, PAL.wood[3]);
}
/** Pilar, con la bandeja de croquetas a dos manos. */
export function drawBandejaPilar(g, x, y) { bandeja(g, Math.round(x - 8), Math.round(y - 3), false); }
/** Un periódico doblado bajo el brazo de Bruno. */
export function drawPeriodicoBruno(g, x, y) {
  const bx = Math.round(x - 5), by = Math.round(y - 2);
  rect(g, bx, by, 10, 4, '#ece4cc'); hline(g, bx, by, 10, '#f8f2de'); hline(g, bx + 1, by + 1, 5, PAL.ink[2]); hline(g, bx, by + 3, 10, '#a89c80');
}

// ------------------------------------------------------------------ geometría
const layout = {
  // muebles y atrezzo (sin hotspot: el mesón es una cinemática)
  mesa: { rect: [MESA.x0, MESA.y0, MESA.x1 - MESA.x0 + 2, MESA.faldon - MESA.y0], layer: 'sorted', zy: MESA_ZY, cache: true, cachePad: 4, draw: (g) => drawMesa(g) },
  menu_cena: { rect: [224, 92, 12, 14], layer: 'sorted', zy: MESA_ZY + 0.2, draw: (g, v) => drawMenuMesa(g, v) },
  roscon_cena: { rect: [ROSCON.x - 2, ROSCON.y - 2, ROSCON.w + 4, 8], layer: 'sorted', zy: MESA_ZY + 0.2, sprites: { entero: (g, v) => drawRoscon(g, v), cortado: (g, v) => drawRoscon(g, v), default: (g, v) => drawRoscon(g, v) } },
  jamon_ramirez: { rect: [150, 96, 100, 10], layer: 'sorted', zy: MESA_ZY + 0.3, sprites: { mesa: (g, v) => drawJamon(g, v), cabecera: (g, v) => drawJamon(g, v), default: (g, v) => drawJamon(g, v) } },
  croquetas: { rect: [138, 99, 22, 8], layer: 'sorted', zy: MESA_ZY + 0.3, draw: (g) => drawCroquetas(g) },
  fardo_periodicos: { rect: [FARDO.x - 2, FARDO.y - 12, 22, 14], layer: 'sorted', zy: FARDO.y + 1, draw: (g) => fardo(g, FARDO.x, FARDO.y) },
  foto_1998: { rect: [FOTO_98.x - 2, FOTO_98.y - 4, FOTO_98.w + 4, FOTO_98.h + 6], layer: 'back', draw: (g) => drawFoto98(g) },
  puerta_calle: { rect: [PUERTA.x - 3, PUERTA.y - 3, PUERTA.w + 6, PUERTA.h + 3], layer: 'back', sprites: { cerrada: (g) => puerta(g, false), abierta: (g) => puerta(g, true), default: (g) => puerta(g, false) } },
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

export default {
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
  draw(g) { paintBackground(g); },
  animate(g, view, t) { animateMeson(g, view, t); },
};
